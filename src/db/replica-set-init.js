const {MongoClient} = require("mongodb");
const config = require("../../config.json");

const dbHost = config.mongodbHost || "localhost";
const dbPort = config.mongodbPort || 27017;

if (!config.mongodbReplicaSet) {
	throw new Error("Missing property \"mongodbReplicaSet\" in config.json");
}

const client = new MongoClient(`mongodb://${dbHost}:${dbPort}`, {directConnection: true});
const db = client.db();
const admin = db.admin();

admin.command({
	replSetInitiate: {
		_id: config.mongodbReplicaSet,
		members: [{
			_id: 0,
			host: `${dbHost}:${dbPort}`
		}]
	}
})
	.then(() => {
		console.log("Replica set initialized");
		process.exit(0);
	})
	.catch(err => {
		console.error(err);
		process.exit(1);
	});
