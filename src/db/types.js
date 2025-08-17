"use server";

import {Things, Types} from "@/db/db.js";
import {convertToSlug, parseQueryParams} from "@/utils/utils.js";

export async function getOrAddType(name) {
	if (!name) {
		return {error: "Missing name", status: 400};
	}

	try {
		const typeWithName = await Types.findOne({name});
		if (!typeWithName) {
			const rawSlug = convertToSlug(name) || "type";
			const typeWithSlug = await Types.findOne({slug: rawSlug});

			const type = await Types.insertOne({
				name,
				slug: typeWithSlug ? `${rawSlug}-${Date.now()}` : rawSlug
			});
			return {data: type};
		}

		return {data: typeWithName};
	} catch (err) {
		return {error: `Server error: ${err}`, status: 500};
	}
}

export async function getTypes(options) {
	const parseRes = parseQueryParams(options, Types);
	if (parseRes.error) {
		return {error: parseRes.error, status: 400};
	}

	try {
		const [results, count] = await Promise.all([
			Types.find(
				{},
				null,
				{...parseRes.data, sort: [parseRes.data.sort]}
			),
			Types.countDocuments()
		]);
		return {data: {results, count}};
	} catch (err) {
		return {error: `Server error: ${err}`, status: 500};
	}
}

export async function getType(slug, options) {
	const parseRes = parseQueryParams(options, Things);
	if (parseRes.error) {
		return {error: parseRes.error, status: 400};
	}

	try {
		const type = await Types.findOne({slug});
		if (!type) {
			return {error: "Type not found", status: 404};
		}

		const [rawResults, count] = await Promise.all([
			Things.find(
				{typeId: type._id},
				null,
				{...parseRes.data, sort: [parseRes.data.sort]}
			),
			Things.countDocuments({typeId: type._id})
		]);

		const results = rawResults.map(r => {
			const thing = new Things(r);
			thing.type = r.type ? new Types(r.type) : null;
			return thing;
		});

		return {data: {type, results, count}};
	} catch (err) {
		return {error: `Server error: ${err}`, status: 500};
	}
}

export async function deleteType(slug) {
	try {
		const {deletedCount} = await Types.deleteOne({slug});
		if (deletedCount == 0) {
			return {error: "Type not found", status: 404};
		}
		return {error: null};
	} catch (err) {
		return {error: `Server error: ${err}`, status: 500};
	}
}
