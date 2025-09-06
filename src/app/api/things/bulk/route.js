import {addThingsFromAPI, deleteThings, updateThings} from "@/db/things.js";
import {dbResultToResponse} from "@/utils/utils.js";

export const POST = async req => {
	let body;
	try {
		body = await req.json();
	} catch (err) {
		return Response.json({error: `Invalid request body: ${err}`}, {status: 400});
	}

	const {names, data = {}} = body;
	if (!names) {
		return Response.json({error: "Missing property \"names\""}, {status: 400});
	}
	if (!Array.isArray(names)) {
		return Response.json({error: "Property \"names\" must be an array"}, {status: 400});
	}
	if (names.length == 0) {
		return Response.json({error: "Property \"names\" cannot be empty"}, {status: 400});
	}

	const dbRes = await addThingsFromAPI(names, data);
	return dbResultToResponse(dbRes);
};

export const PATCH = async req => {
	let body;
	try {
		body = await req.json();
	} catch (err) {
		return Response.json({error: `Invalid request body: ${err}`}, {status: 400});
	}

	const {ids, data} = body;
	if (!ids) {
		return Response.json({error: "Missing property \"ids\""}, {status: 400});
	}
	if (!Array.isArray(ids)) {
		return Response.json({error: "Property \"ids\" must be an array"}, {status: 400});
	}
	if (ids.length == 0) {
		return Response.json({error: "Property \"ids\" cannot be empty"}, {status: 400});
	}

	if (!data) {
		return Response.json({error: "Missing property \"data\""}, {status: 400});
	}

	const dbRes = await updateThings(ids, data);
	return dbResultToResponse(dbRes);
};

export const DELETE = async req => {
	let ids;
	try {
		ids = await req.json();
	} catch (err) {
		return Response.json({error: `Invalid request body: ${err}`}, {status: 400});
	}

	if (!Array.isArray(ids)) {
		return Response.json({error: "Request body must be an array"}, {status: 400});
	}
	if (ids.length == 0) {
		return Response.json({error: "Request body cannot be empty"}, {status: 400});
	}

	const dbRes = await deleteThings(ids);
	return dbResultToResponse(dbRes);
};
