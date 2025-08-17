import {deleteThing, getThing, updateThing} from "@/db/things.js";
import {dbResultToResponse} from "@/utils/utils.js";

export const GET = async (req, {params}) => {
	const {id} = await params;
	const dbRes = await getThing(id);
	return dbResultToResponse(dbRes, {
		format(data) {
			return {
				...data.toJSON(),
				type: data.type?.toJSON() || null
			};
		}
	});
};

export const PATCH = async (req, {params}) => {
	const {id} = await params;

	let body;
	try {
		body = await req.json();
	} catch (err) {
		return Response.json({error: `Invalid request body: ${err}`}, {status: 400});
	}

	const dbRes = await updateThing(id, body);
	return dbResultToResponse(dbRes);
};

export const DELETE = async (req, {params}) => {
	const {id} = await params;
	const dbRes = await deleteThing(id);
	return dbResultToResponse(dbRes);
};
