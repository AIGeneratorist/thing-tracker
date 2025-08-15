"use server";

import {BSON, ObjectId} from "mongodb";
import {thingsCollection, thingsSchema} from "@/db/db.js";
import {getOrAddType} from "@/db/types.js";
import {parseInputWithSchema, parseQueryParams, parseSearchQuery} from "@/utils/utils.js";

export async function addThing(data) {
	if (!data.name) {
		return {error: "Missing name", status: 400};
	}

	let type;
	if (data.type) {
		const typeRes = await getOrAddType(data.type);
		if (typeRes.error) {
			return typeRes;
		}
		type = typeRes.data;
	} else {
		type = null;
	}

	try {
		const thingData = parseInputWithSchema(data, thingsSchema);
		thingData.typeId = type?._id ||
			(data.typeId ? new ObjectId(data.typeId) : null);

		const insertData = await thingsCollection.insertOne(thingData);

		return {data: {...insertData, type}};
	} catch (err) {
		if (err instanceof BSON.BSONError) {
			return {error: "Invalid type ID", status: 400};
		}
		return {error: `Server error: ${err}`, status: 500};
	}
}

export async function getThings(options) {
	const parseRes = parseQueryParams(options, thingsSchema);
	if (parseRes.error) {
		return {error: parseRes.error, status: 400};
	}

	const aggregationPipeline = [
		{
			$lookup: {
				from: "types",
				localField: "typeId",
				foreignField: "_id",
				as: "type"
			}
		},
		{
			$set: {
				type: {
					$ifNull: [
						{$first: "$type"},
						null
					]
				}
			}
		}
	];
	if (parseRes.data.sort) {
		aggregationPipeline.push({
			$sort: Object.fromEntries(parseRes.data.sort)
		});
	}
	if (parseRes.data.skip) {
		aggregationPipeline.push({
			$skip: parseRes.data.skip
		});
	}
	if (parseRes.data.limit) {
		aggregationPipeline.push({
			$limit: parseRes.data.limit
		});
	}

	try {
		const [results, count] = await Promise.all([
			thingsCollection.aggregate(aggregationPipeline).toArray(),
			thingsCollection.countDocuments()
		]);
		return {data: {results, count}};
	} catch (err) {
		return {error: `Server error: ${err}`, status: 500};
	}
}

export async function getThing(id) {
	try {
		const thing = await thingsCollection.aggregate([
			{
				$match: {
					_id: new ObjectId(id)
				}
			},
			{
				$lookup: {
					from: "types",
					localField: "typeId",
					foreignField: "_id",
					as: "type"
				}
			},
			{
				$set: {
					type: {
						$ifNull: [
							{$first: "$type"},
							null
						]
					}
				}
			}
		])
			.next();

		if (!thing) {
			return {error: "Thing not found", status: 404};
		}

		return {data: thing};
	} catch (err) {
		if (err instanceof BSON.BSONError) {
			return {error: "Invalid ID", status: 404};
		}
		return {error: `Server error: ${err}`, status: 500};
	}
}

export async function searchThings(query, options) {
	const {filters, defaultFilterWords} = parseSearchQuery(query, thingsSchema);
	if (Object.keys(filters).length == 0 && defaultFilterWords.length == 0) {
		return {data: {results: [], count: 0}};
	}

	const parseRes = parseQueryParams(options, thingsSchema);
	if (parseRes.error) {
		return {error: parseRes.error, status: 400};
	}

	const filterOptions = {
		...filters,
		name: {
			$regex: new RegExp(defaultFilterWords.join(" "), "i")
		}
	};

	const aggregationPipeline = [
		{
			$match: filterOptions
		},
		{
			$lookup: {
				from: "types",
				localField: "typeId",
				foreignField: "_id",
				as: "type"
			}
		},
		{
			$set: {
				type: {
					$ifNull: [
						{$first: "$type"},
						null
					]
				}
			}
		}
	];
	if (parseRes.data.sort) {
		aggregationPipeline.push({
			$sort: Object.fromEntries(parseRes.data.sort)
		});
	}
	if (parseRes.data.skip) {
		aggregationPipeline.push({
			$skip: parseRes.data.skip
		});
	}
	if (parseRes.data.limit) {
		aggregationPipeline.push({
			$limit: parseRes.data.limit
		});
	}

	try {
		const [results, count] = await Promise.all([
			thingsCollection.aggregate(aggregationPipeline).toArray(),
			thingsCollection.countDocuments(filterOptions)
		]);
		return {data: {results, count}};
	} catch (err) {
		return {error: `Server error: ${err}`, status: 500};
	}
}

export async function updateThing(id, data) {
	if (!data.name && data.name !== undefined) {
		return {error: "Missing name", status: 400};
	}

	try {
		const newFields = parseInputWithSchema(data, thingsSchema, false);

		if (data.type) {
			const typeRes = await getOrAddType(data.type);
			if (typeRes.error) {
				return typeRes;
			}
			newFields.typeId = typeRes.data._id;
		} else if (data.type === null) {
			newFields.typeId = null;
		} else if (data.typeId) {
			newFields.typeId = new ObjectId(data.typeId);
		}

		if (Object.keys(newFields).length == 0) {
			return {error: "Invalid field name(s)", status: 400};
		}

		const {matchedCount} = await thingsCollection.updateOne(
			{_id: new ObjectId(id)},
			{$set: newFields}
		);
		if (matchedCount == 0) {
			return {error: "Thing not found", status: 404};
		}

		return {error: null};
	} catch (err) {
		if (err instanceof BSON.BSONError) {
			return {error: "Invalid thing or type ID", status: 404};
		}
		return {error: `Server error: ${err}`, status: 500};
	}
}

export async function deleteThing(id) {
	try {
		const {deletedCount} = await thingsCollection.deleteOne({_id: new ObjectId(id)});
		if (deletedCount == 0) {
			return {error: "Thing not found", status: 404};
		}
		return {error: null};
	} catch (err) {
		if (err instanceof BSON.BSONError) {
			return {error: "Invalid ID", status: 404};
		}
		return {error: `Server error: ${err}`, status: 500};
	}
}

// Functions for client
export async function addThingFromClient(data) {
	const dbRes = await addThing(data);
	if (dbRes.error) {
		return dbRes;
	}

	return {
		data: {
			...dbRes.data,
			insertedId: dbRes.data.insertedId.toString(),
			type: dbRes.data.type ?
				{...dbRes.data.type, _id: dbRes.data.type._id.toString()} :
				null
		}
	};
}
