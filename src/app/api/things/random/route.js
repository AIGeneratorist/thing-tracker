import {getRandomThing} from "@/db/things.js";
import {dbResultToResponse, transformThingForAPI} from "@/utils/utils.js";

export const GET = async () => {
	const dbRes = await getRandomThing();
	return dbResultToResponse(dbRes, {format: transformThingForAPI});
};
