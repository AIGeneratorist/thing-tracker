module.exports = {
	/**
	 * @param db {import("mongodb").Db}
	 * @returns {Promise<void>}
	 */
	async up(db) {
		await db.createCollection("types");
	},

	/**
	 * @param db {import("mongodb").Db}
	 * @returns {Promise<void>}
	 */
	async down(db) {
		await db.dropCollection("types");
	}
};
