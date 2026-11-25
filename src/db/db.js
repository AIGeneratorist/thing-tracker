import mongoose from "mongoose";
import config from "../../config.json" with {type: "json"};

const dbHost = config.mongodbHost || "localhost";
const dbPort = config.mongodbPort || 27017;

// This is necessary when using Fast Refresh
// See https://github.com/Automattic/mongoose/issues/7918
delete mongoose.connection.models["Thing"];
delete mongoose.connection.models["Type"];

const SchemaTypes = mongoose.Schema.Types;

export const Things = mongoose.model(
	"Thing",
	new mongoose.Schema(
		{
			name: {
				type: SchemaTypes.String,
				default: "(Unknown name)",
				required: true
			},
			typeId: {
				type: SchemaTypes.ObjectId,
				default: null
			},
			description: {
				type: SchemaTypes.String,
				default: null
			},
			favorited: {
				type: SchemaTypes.Boolean,
				default: false
			},
			comments: {
				type: SchemaTypes.String,
				default: null
			},
			props: {
				type: SchemaTypes.Mixed,
				default: {},
				required: true,
				validate: {
					validator: v => v.toString() == "[object Object]",
					message: props => `${props.value} is not an object`
				}
			}
		},
		// See https://github.com/Automattic/mongoose/issues/8505
		{minimize: false}
	)
);

export const Types = mongoose.model(
	"Type",
	new mongoose.Schema({
		// Names are case-sensitive
		name: {
			type: SchemaTypes.String,
			required: true
		},
		slug: {
			type: SchemaTypes.String,
			required: true,
			validate: /^[0-9a-z]+(?:-[0-9a-z]+)*$/
		}
	})
);

Things.specialSorts = [
	{
		name: "type",
		getOptions(direction) {
			return {
				sort: [["type.name", direction]]
			};
		}
	}
];
Things.specialSearchOperators = [
	{
		name: "type",
		getOptions(keywords) {
			return {
				match: {"type.0.name": keywords}
			};
		}
	}
];

Types.specialSorts = [
	{
		name: "thingCount",
		required: true,
		getOptions() {
			return {
				lookup: {
					from: "things",
					localField: "_id",
					foreignField: "typeId",
					as: "things"
				},
				lookupSet: {
					count: {
						$size: "$things"
					}
				},
				sort: [
					["count", -1],
					["_id", 1]
				],
				unset: [
					"things",
					"count"
				]
			};
		}
	},
	{
		name: "recentlyUsed",
		getOptions() {
			return {
				lookup: {
					from: "things",
					localField: "_id",
					foreignField: "typeId",
					as: "things"
				},
				lookupSet: {
					lastUsed: {
						$max: "$things._id"
					}
				},
				sort: [
					["lastUsed", -1],
					["_id", 1]
				],
				unset: [
					"things",
					"lastUsed"
				]
			};
		}
	}
];

await mongoose.connect(`mongodb://${dbHost}:${dbPort}`, {
	dbName: config.mongodbDatabase
});
