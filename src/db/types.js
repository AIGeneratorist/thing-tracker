"use server";

import {thingsCollection, thingsSchema, typesCollection, typesSchema} from "@/db/db.js";
import {convertToSlug, parseQueryParams} from "@/utils/utils.js";

export async function getOrAddType(name) {
	if (!name) {
		return {error: "Missing name", status: 400};
	}

	try {
		const typeWithName = await typesCollection.findOne({name});
		if (!typeWithName) {
			const rawSlug = convertToSlug(name) || "type";
			const typeWithSlug = await typesCollection.findOne({slug: rawSlug});

			const typeData = {
				name,
				slug: typeWithSlug ? `${rawSlug}-${Date.now()}` : rawSlug
			};
			const {insertedId} = await typesCollection.insertOne(typeData);

			return {data: {...typeData, _id: insertedId}};
		}

		return {data: typeWithName};
	} catch (err) {
		return {error: `Server error: ${err}`, status: 500};
	}
}

export async function getTypes(options) {
	const parseRes = parseQueryParams(options, typesSchema);
	if (parseRes.error) {
		return {error: parseRes.error, status: 400};
	}

	try {
		const [results, count] = await Promise.all([
			typesCollection.find({}, parseRes.data).toArray(),
			typesCollection.countDocuments()
		]);
		return {data: {results, count}};
	} catch (err) {
		return {error: `Server error: ${err}`, status: 500};
	}
}

export async function getType(slug, options) {
	const parseRes = parseQueryParams(options, thingsSchema);
	if (parseRes.error) {
		return {error: parseRes.error, status: 400};
	}

	try {
		const type = await typesCollection.findOne({slug});
		if (!type) {
			return {error: "Type not found", status: 404};
		}

		const [results, count] = await Promise.all([
			thingsCollection.find({typeId: type._id}, parseRes.data).toArray(),
			thingsCollection.countDocuments({typeId: type._id})
		]);

		return {data: {type, results, count}};
	} catch (err) {
		return {error: `Server error: ${err}`, status: 500};
	}
}

export async function deleteType(slug) {
	try {
		const {deletedCount} = await typesCollection.deleteOne({slug});
		if (deletedCount == 0) {
			return {error: "Type not found", status: 404};
		}
		return {error: null};
	} catch (err) {
		return {error: `Server error: ${err}`, status: 500};
	}
}
