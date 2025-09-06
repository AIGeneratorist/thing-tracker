import {getRandomThing} from "@/db/things.js";
import {dbResultToResponse} from "@/utils/utils.js";

export const GET = async () => {
	const dbRes = await getRandomThing();
	return dbResultToResponse(dbRes, {
		format(data) {
			return {
				...data.toJSON(),
				type: data.type?.toJSON() || null
			};
		}
	});
};
