module.exports = {
	/**
	 * @param db {import("mongodb").Db}
	 * @returns {Promise<void>}
	 */
	async up(db) {
		await db.createCollection("things");
	},

	/**
	 * @param db {import("mongodb").Db}
	 * @returns {Promise<void>}
	 */
	async down(db) {
		await db.dropCollection("things");
	}
};
