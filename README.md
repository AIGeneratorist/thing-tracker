# Thing Tracker

A full-stack application in Next.js and MongoDB that keeps track of various things.

## Installation

1. Install Node.js, [MongoDB](https://mongodb.com), and Git if necessary
2. Clone this repository by running `git clone https://github.com/AIGeneratorist/thing-tracker.git`
3. Navigate to the repository's root directory by running `cd thing-tracker`
4. Install dependencies by running `npm install`
5. Create a file `config.json` with the following content, while changing values as necessary:

```json
{
	"mongodbHost": "localhost",
	"mongodbPort": 27017,
	"mongodbDatabase": "main",
	"mongodbReplicaSet": "rs0"
}
```

6. Go to the MongoDB server configuration file and set the `replSetName` setting to the value of `mongodbReplicaSet`, like this:

```yaml
replication:
	replSetName: rs0
```

7. Set up the replica set by running `npm run db:init:repl-set`
8. Apply database migrations by running `npx migrate-mongo up`

## Usage

1. Navigate to the repository's root directory
2. Start the Next.js development server by running `npm run dev`
3. Go to `http://localhost:3000`

## Updating

1. Get the latest changes by running `git pull`
2. Apply new database migrations by running `npx migrate-mongo up`
