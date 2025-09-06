import {searchThings} from "@/db/things.js";
import {dbResultToResponse, transformThingForAPI} from "@/utils/utils.js";

export const GET = async (req, {params}) => {
	const {query} = await params;

	const dbRes = await searchThings(query, {
		page: req.nextUrl.searchParams.get("page"),
		limit: req.nextUrl.searchParams.get("limit"),
		sort: req.nextUrl.searchParams.get("sort")
	});

	return dbResultToResponse(dbRes, {
		format(data) {
			return {
				...data,
				results: data.results.map(transformThingForAPI)
			};
		}
	});
};
