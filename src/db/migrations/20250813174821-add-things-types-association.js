module.exports = {
	/**
	 * @param db {import("mongodb").Db}
	 * @param client {import("mongodb").MongoClient}
	 * @returns {Promise<void>}
	 */
	async up(db, client) {
		const thingsCollection = db.collection("things");
		const typesCollection = db.collection("types");

		const typeNames = await thingsCollection.distinct(
			"type",
			{type: {$ne: null}}
		);
		const existingTypes = await typesCollection.find(
			{name: {$in: typeNames}},
			{projection: {name: 1}}
		)
			.toArray();
		const uniqueTypes = typeNames.filter(type => {
			return !existingTypes.some(et => et.name == type);
		});

		const typeData = uniqueTypes.map(type => {
			return {
				name: type,
				slug: type.toLowerCase().replace(/[^0-9a-z]+/g, "-").replace(/^-|-$/g, "") || "type"
			};
		});

		const typesWithExistingSlugs = await typesCollection.find(
			{
				slug: {
					$in: typeData.map(td => td.slug)
				}
			},
			{projection: {slug: 1}}
		)
			.toArray();
		const existingSlugs = typesWithExistingSlugs.map(type => type.slug);

		let slugNum = Date.now();
		for (const td of typeData) {
			if (existingSlugs.includes(td.slug)) {
				td.slug += "-" + slugNum++;
			}
			existingSlugs.push(td.slug);
		}

		const session = client.startSession();
		try {
			await session.withTransaction(async () => {
				if (typeData.length > 0) {
					await typesCollection.insertMany(typeData, {session});
				}

				await thingsCollection.updateMany(
					{type: null},
					{
						$set: {typeId: null},
						$unset: {type: 1}
					},
					{session}
				);

				for await (const type of typesCollection.find({}, {session})) {
					await thingsCollection.updateMany(
						{type: type.name},
						{
							$set: {typeId: type._id},
							$unset: {type: 1}
						},
						{session}
					);
				}
			});
		} finally {
			await session.endSession();
		}
	},

	/**
	 * @param db {import("mongodb").Db}
	 * @param client {import("mongodb").MongoClient}
	 * @returns {Promise<void>}
	 */
	async down(db, client) {
		const thingsCollection = db.collection("things");
		const typesCollection = db.collection("types");

		const typeIds = await thingsCollection.distinct("typeId");
		const types = await typesCollection.find({}).toArray();

		const session = client.startSession();
		try {
			await session.withTransaction(async () => {
				for (const typeId of typeIds) {
					const type = types.find(type => type._id.equals(typeId));
					const typeName = type?.name || null;
					await thingsCollection.updateMany(
						{typeId},
						{
							$set: {type: typeName},
							$unset: {typeId: 1}
						},
						{session}
					);
				}
			});
		} finally {
			await session.endSession();
		}
	}
};
