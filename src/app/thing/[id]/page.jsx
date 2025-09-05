import Link from "next/link";
import ErrorFallback from "@/components/error-fallback.jsx";
import {getThing} from "@/db/things.js";
import ThingDeleteContainer from "./thing-delete-container.jsx";
import ThingEditContainer from "./thing-edit-container.jsx";

export default async function ThingView({params}) {
	const {id} = await params;

	const dbRes = await getThing(id);
	if (dbRes.error) {
		return (
			<>
				<div><Link href="/">&larr; Back</Link></div>
				<h1>View Thing</h1>
				<ErrorFallback message={`Failed to fetch thing: ${dbRes.error}`} />
			</>
		);
	}

	// The DB object cannot be sent directly to the client, so transforming is required
	const dbThing = dbRes.data;
	const thing = {
		...dbThing.toJSON(),
		_id: dbThing._id.toString(),
		typeId: dbThing.type?._id.toString() || null,
		type: dbThing.type ?
			{...dbThing.type.toJSON(), _id: dbThing.type._id.toString()} :
			null
	};

	return (
		<>
			<div><Link href="/">&larr; Back</Link></div>

			<h1>View Thing</h1>

			<p>{thing.name}</p>

			<p>ID: {thing._id}</p>
			<p>
				Type:{" "}
				{thing.type ? (
					<Link href={`/type/${thing.type.slug}`}>{thing.type.name}</Link>
				) : (
					<i>Unknown type</i>
				)}
			</p>
			<p>Description: {thing.description || <i>No description</i>}</p>
			<p>Favorite: {thing.favorited ? "Yes" : "No"}</p>
			<p>Comments: {thing.comments || <i>No comments</i>}</p>
			<p>Properties:</p>
			{Object.keys(thing.props).length > 0 ? (
				<ul>
					{Object.entries(thing.props).map(([prop, value]) => (
						<li key={prop}>
							{prop}: {value}
						</li>
					))}
				</ul>
			) : (
				<p><i>No properties</i></p>
			)}

			<h2>Manage Thing</h2>
			<ThingEditContainer thing={thing} /><br />
			<ThingDeleteContainer thingId={thing._id} />
		</>
	);
}
