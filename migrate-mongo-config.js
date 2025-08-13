const config = require("./config.json");

const dbHost = config.mongodbHost || "localhost";
const dbPort = config.mongodbPort || 27017;

module.exports = {
	mongodb: {
		url: `mongodb://${dbHost}:${dbPort}`,
		databaseName: config.mongodbDatabase
	},
	migrationsDir: "src/db/migrations",
	changelogCollectionName: "changelog",
	lockCollectionName: "changelog_lock",
	lockTtl: 0,
	migrationFileExtension: ".js",
	useFileHash: false,
	moduleSystem: "commonjs"
};
