import Link from "next/link";
import ErrorFallback from "@/components/error-fallback.jsx";
import Paginator from "@/components/paginator.jsx";
import ViewOptions from "@/components/view-options.jsx";
import {getType} from "@/db/types.js";
import ThingListItem from "../../thing-list-item.jsx";

const sorts = [
	{name: "Name (A-Z)", value: "nameAsc"},
	{name: "Name (Z-A)", value: "nameDesc"},
	{name: "Newest", value: "_idDesc"},
	{name: "Oldest", value: "_idAsc"}
];

export default async function TypeView({params, searchParams}) {
	const {slug} = await params;
	const {sort, limit} = await searchParams;

	const parsedLimit = limit && parseInt(limit);
	const prefix = `/type/${slug}`;

	const dbRes = await getType(slug, {sort, limit: parsedLimit});
	if (dbRes.error) {
		return (
			<>
				<div><Link href="/types">&larr; Back</Link></div>
				<h1>View Type</h1>
				<ErrorFallback message={`Failed to fetch type: ${dbRes.error}`} />
			</>
		);
	}

	const type = dbRes.data.type;
	const things = dbRes.data.results;
	const count = dbRes.data.count;

	return (
		<>
			<div><Link href="/types">&larr; Back</Link></div>

			<h1>Type: {type.name}</h1>

			<p>ID: {type._id.toString()}</p>
			<p>Slug: {type.slug}</p>

			<h2>Things</h2>
			<ul className="thing-list">
				{things.map(thing => (
					<ThingListItem thing={thing} type={type} key={thing._id} />
				))}
			</ul>
			<Paginator count={count} limit={parsedLimit} prefix={prefix} />

			<h2>View Options</h2>
			<ViewOptions sorts={sorts} sort={sort} limit={parsedLimit} prefix={prefix} />
		</>
	);
}
