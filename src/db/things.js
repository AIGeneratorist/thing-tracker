"use server";

import {BSON, ObjectId} from "mongodb";
import {thingsCollection, thingsSchema} from "@/db/db.js";
import {parseInputWithSchema, parseQueryParams, parseSearchQuery} from "@/utils/utils.js";

export async function addThing(data) {
	if (!data.name) {
		return {error: "Missing name", status: 400};
	}

	try {
		const thingData = parseInputWithSchema(data, thingsSchema);
		const insertData = await thingsCollection.insertOne(thingData);
		return {data: insertData};
	} catch (err) {
		return {error: `Server error: ${err}`, status: 500};
	}
}

export async function getThings(options) {
	const parseRes = parseQueryParams(options, thingsSchema);
	if (parseRes.error) {
		return {error: parseRes.error, status: 400};
	}

	try {
		const [results, count] = await Promise.all([
			thingsCollection.find({}, parseRes.data).toArray(),
			thingsCollection.countDocuments()
		]);
		return {data: {results, count}};
	} catch (err) {
		return {error: `Server error: ${err}`, status: 500};
	}
}

export async function getThing(id) {
	try {
		const thing = await thingsCollection.findOne({_id: new ObjectId(id)});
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

	try {
		const [results, count] = await Promise.all([
			thingsCollection.find(filterOptions, parseRes.data).toArray(),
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
			return {error: "Invalid ID", status: 404};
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
			insertedId: dbRes.data.insertedId.toString()
		}
	};
}
