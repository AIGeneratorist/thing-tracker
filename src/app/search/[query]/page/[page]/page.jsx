import Link from "next/link";
import ErrorFallback from "@/components/error-fallback.jsx";
import Paginator from "@/components/paginator.jsx";
import SearchBox from "@/components/search-box.jsx";
import ViewOptions from "@/components/view-options.jsx";
import {searchThings} from "@/db/things.js";
import ThingListItem from "../../../../thing-list-item.jsx";

const sorts = [
	{name: "Name (A-Z)", value: "nameAsc"},
	{name: "Name (Z-A)", value: "nameDesc"},
	{name: "Type (A-Z)", value: "typeAsc"},
	{name: "Type (Z-A)", value: "typeDesc"},
	{name: "Newest", value: "_idDesc"},
	{name: "Oldest", value: "_idAsc"}
];

export default async function ThingSearchPageView({params, searchParams}) {
	const {query, page} = await params;
	const {sort, limit} = await searchParams;

	const parsedQuery = decodeURIComponent(query);
	const parsedPage = parseInt(page);
	const parsedLimit = limit && parseInt(limit);
	const prefix = `/search/${query}`;

	const dbRes = await searchThings(parsedQuery, {page: parsedPage, sort, limit: parsedLimit});
	let dbOutput;
	if (dbRes.error) {
		dbOutput = <ErrorFallback message={`Failed to search things: ${dbRes.error}`} />;
	} else {
		const things = dbRes.data.results;
		const count = dbRes.data.count;
		dbOutput = (
			<>
				<ul className="thing-list">
					{things.map(thing => (
						<ThingListItem thing={thing} key={thing._id} />
					))}
				</ul>
				<Paginator page={parsedPage} count={count} limit={parsedLimit} prefix={prefix} />
			</>
		);
	}

	return (
		<>
			<div><Link href="/">&larr; Back</Link></div>

			<h1>Search: {parsedQuery}</h1>
			<SearchBox query={parsedQuery} />

			{dbOutput}

			<h2>View Options</h2>
			<ViewOptions sorts={sorts} sort={sort} limit={parsedLimit} prefix={prefix} />
		</>
	);
}
