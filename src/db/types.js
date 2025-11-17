"use server";

import {Things, Types} from "@/db/db.js";
import {convertToSlug, errorToDbResult, parseQueryParams} from "@/utils/utils.js";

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
		return errorToDbResult(err);
	}
}

export async function getOrAddTypes(types) {
	if (!Array.isArray(types)) {
		return {error: "Types must be an array", status: 400};
	}

	const typeSet = new Set(types);
	typeSet.delete("");

	const parsedInputTypeNames = [...typeSet];

	try {
		const existingTypes = await Types.find({
			name: {$in: parsedInputTypeNames}
		});
		const uniqueTypeNames = parsedInputTypeNames.filter(typeName => {
			return !existingTypes.some(et => et.name == typeName);
		});
		const typeData = uniqueTypeNames.map(typeName => {
			return {
				name: typeName,
				slug: convertToSlug(typeName) || "type"
			};
		});

		const typesWithExistingSlugs = await Types.find({
			slug: {$in: typeData.map(td => td.slug)}
		});
		const existingSlugs = typesWithExistingSlugs.map(type => type.slug);

		let slugNum = Date.now();
		for (const td of typeData) {
			if (existingSlugs.includes(td.slug)) {
				td.slug += "-" + slugNum++;
			}
			existingSlugs.push(td.slug);
		}

		const newTypes = await Types.insertMany(typeData);

		return {
			data: [...existingTypes, ...newTypes]
		};
	} catch (err) {
		return errorToDbResult(err);
	}
}

export async function getTypes(options) {
	const parseRes = parseQueryParams(options, Types);
	if (parseRes.error) {
		return {error: parseRes.error, status: 400};
	}

	const aggregationPipeline = [];

	if (parseRes.data.lookup) {
		aggregationPipeline.push({
			$lookup: {
				from: "things",
				localField: "_id",
				foreignField: "typeId",
				as: "things"
			}
		});
		if (parseRes.data.lookupSet) {
			aggregationPipeline.push({$set: parseRes.data.lookupSet});
		}
	}

	if (parseRes.data.group) {
		aggregationPipeline.push({$group: parseRes.data.group});
	}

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

	if (parseRes.data.unset) {
		aggregationPipeline.push({
			$unset: parseRes.data.unset
		});
	}

	try {
		const [results, count] = await Promise.all([
			Types.aggregate(aggregationPipeline),
			Types.countDocuments()
		]);
		return {data: {results, count}};
	} catch (err) {
		return errorToDbResult(err);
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
		return errorToDbResult(err);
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
