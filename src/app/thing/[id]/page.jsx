import Link from "next/link";
import ThingDeleteContainer from "./thing-delete-container.jsx";
import ThingEditContainer from "./thing-edit-container.jsx";

async function getThing(id) {
	const res = await fetch(`http://localhost:3000/api/things/${id}`);
	if (!res.ok) {
		throw new Error("Failed to fetch thing");
	}
	return res.json();
}

export default async function ThingView({params}) {
	const {id} = await params;
	const thing = await getThing(id);
	return (
		<>
			<div><Link href="/">&larr; Back</Link></div>

			<h1>View Thing</h1>

			<p>{thing.name}</p>

			<p>ID: {thing._id}</p>
			<p>Type: {thing.type || <i>Unknown type</i>}</p>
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
