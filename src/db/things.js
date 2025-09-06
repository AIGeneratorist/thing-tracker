"use server";

import {BSON, ObjectId} from "mongodb";
import mongoose from "mongoose";
import {Things, Types} from "@/db/db.js";
import {getOrAddType} from "@/db/types.js";
import {parseQueryParams, parseSearchQuery} from "@/utils/utils.js";

export async function addThing(data) {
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
		const thing = await Things.insertOne({
			...data,
			typeId: type?._id || data.typeId || null
		});
		thing.type = type;

		return {data: thing};
	} catch (err) {
		if (err instanceof mongoose.Error.ValidationError) {
			return {error: err.message, status: 400};
		}
		return {error: `Server error: ${err}`, status: 500};
	}
}

export async function getThings(options) {
	const parseRes = parseQueryParams(options, Things);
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
		const [rawResults, count] = await Promise.all([
			Things.aggregate(aggregationPipeline),
			Things.countDocuments()
		]);

		const results = rawResults.map(r => {
			const thing = new Things(r);
			thing.type = r.type ? new Types(r.type) : null;
			return thing;
		});

		return {data: {results, count}};
	} catch (err) {
		return {error: `Server error: ${err}`, status: 500};
	}
}

export async function getThing(id) {
	try {
		const aggregationResult = await Things.aggregate([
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
		]);

		const rawThing = aggregationResult[0];
		if (!rawThing) {
			return {error: "Thing not found", status: 404};
		}

		const thing = new Things(rawThing);
		thing.type = rawThing.type ? new Types(rawThing.type) : null;

		return {data: thing};
	} catch (err) {
		if (err instanceof BSON.BSONError) {
			return {error: "Invalid ID", status: 404};
		}
		return {error: `Server error: ${err}`, status: 500};
	}
}

export async function getRandomThing() {
	try {
		const aggregationResult = await Things.aggregate([
			{
				$sample: {
					size: 1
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
		]);

		const rawThing = aggregationResult[0];
		if (!rawThing) {
			return {error: "No things found", status: 404};
		}

		const thing = new Things(rawThing);
		thing.type = rawThing.type ? new Types(rawThing.type) : null;

		return {data: thing};
	} catch (err) {
		return {error: `Server error: ${err}`, status: 500};
	}
}

export async function searchThings(query, options) {
	const {filters, defaultFilterWords} = parseSearchQuery(query, Things);
	if (Object.keys(filters).length == 0 && defaultFilterWords.length == 0) {
		return {data: {results: [], count: 0}};
	}

	const parseRes = parseQueryParams(options, Things);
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
		const [rawResults, count] = await Promise.all([
			Things.aggregate(aggregationPipeline),
			Things.countDocuments(filterOptions)
		]);

		const results = rawResults.map(r => {
			const thing = new Things(r);
			thing.type = r.type ? new Types(r.type) : null;
			return thing;
		});

		return {data: {results, count}};
	} catch (err) {
		return {error: `Server error: ${err}`, status: 500};
	}
}

export async function updateThing(id, data) {
	try {
		const thing = await Things.findOne({_id: new ObjectId(id)});
		if (!thing) {
			return {error: "Thing not found", status: 404};
		}

		if (data.type) {
			const typeRes = await getOrAddType(data.type);
			if (typeRes.error) {
				return typeRes;
			}
			thing.typeId = typeRes.data._id;
		} else if (data.type === null) {
			thing.typeId = null;
		}

		for (const key in data) {
			if (key != "type") {
				thing[key] = data[key];
			}
		}

		if (!thing.isModified()) {
			return {error: "No validated changes detected or invalid field name(s)", status: 400};
		}

		await thing.save();

		return {error: null};
	} catch (err) {
		if (err instanceof BSON.BSONError) {
			return {error: "Invalid ID", status: 404};
		}
		if (err instanceof mongoose.Error.ValidationError) {
			return {error: err.message, status: 400};
		}
		return {error: `Server error: ${err}`, status: 500};
	}
}

export async function deleteThing(id) {
	try {
		const {deletedCount} = await Things.deleteOne({_id: new ObjectId(id)});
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
			...dbRes.data.toJSON(),
			_id: dbRes.data._id.toString(),
			typeId: dbRes.data.type?._id.toString() || null,
			type: dbRes.data.type ?
				{...dbRes.data.type.toJSON(), _id: dbRes.data.type._id.toString()} :
				null
		}
	};
}

export async function getRandomThingFromClient() {
	const dbRes = await getRandomThing();
	if (dbRes.error) {
		return dbRes;
	}

	return {
		data: {
			...dbRes.data.toJSON(),
			_id: dbRes.data._id.toString(),
			typeId: dbRes.data.type?._id.toString() || null,
			type: dbRes.data.type ?
				{...dbRes.data.type.toJSON(), _id: dbRes.data.type._id.toString()} :
				null
		}
	};
}

// Functions for API
export async function addThingFromAPI(data) {
	const dbRes = await addThing(data);
	if (dbRes.error) {
		return dbRes;
	}

	return {
		data: {
			...dbRes.data.toJSON(),
			type: dbRes.data.type
		}
	};
}
