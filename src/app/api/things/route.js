import {addThingFromAPI, getThings} from "@/db/things.js";
import {dbResultToResponse} from "@/utils/utils.js";

export const GET = async req => {
	const dbRes = await getThings({
		page: req.nextUrl.searchParams.get("page"),
		limit: req.nextUrl.searchParams.get("limit"),
		sort: req.nextUrl.searchParams.get("sort")
	});

	return dbResultToResponse(dbRes, {
		format(data) {
			return {
				...data,
				results: data.results.map(r => {
					return {
						...r.toJSON(),
						type: r.type?.toJSON() || null
					};
				})
			};
		}
	});
};

export const POST = async req => {
	let body;
	try {
		body = await req.json();
	} catch (err) {
		return Response.json({error: `Invalid request body: ${err}`}, {status: 400});
	}

	const dbRes = await addThingFromAPI(body);
	return dbResultToResponse(dbRes);
};
