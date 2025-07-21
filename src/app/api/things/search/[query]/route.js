import {thingsCollection, thingsSchema} from "@/db/db.js";
import {parseQueryParams, parseSearchQuery} from "@/utils/utils.js";

export const GET = async (req, {params}) => {
	const {query} = await params;
	const {filters, defaultFilterWords} = parseSearchQuery(query, thingsSchema);
	if (Object.keys(filters).length == 0 && defaultFilterWords.length == 0) {
		return Response.json({results: [], count: 0});
	}

	const parseRes = parseQueryParams(req, thingsSchema);
	if (parseRes.error) {
		return Response.json(parseRes, {status: 400});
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
		return Response.json({results, count});
	} catch (err) {
		return Response.json({error: `Server error: ${err}`}, {status: 500});
	}
};
