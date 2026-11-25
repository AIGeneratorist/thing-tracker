import Link from "next/link";
import ErrorFallback from "@/components/error-fallback.jsx";
import Paginator from "@/components/paginator.jsx";
import ViewOptions from "@/components/view-options.jsx";
import {getTypes} from "@/db/types.js";
import TypeListItem from "../../type-list-item.jsx";

const sorts = [
	{name: "Name (A-Z)", value: "nameAsc"},
	{name: "Name (Z-A)", value: "nameDesc"},
	{name: "Newest", value: "_idDesc"},
	{name: "Oldest", value: "_idAsc"},
	{name: "Slug (A-Z)", value: "slugAsc"},
	{name: "Slug (Z-A)", value: "slugDesc"},
	{name: "Most Used", value: "thingCount"},
	{name: "Recently Used", value: "recentlyUsed"}
];

export default async function TypesPageView({params, searchParams}) {
	const {page} = await params;
	const {sort, limit} = await searchParams;

	const parsedPage = parseInt(page);
	const parsedLimit = limit && parseInt(limit);

	const dbRes = await getTypes({page: parsedPage, sort, limit: parsedLimit});
	let dbOutput;
	if (dbRes.error) {
		dbOutput = <ErrorFallback message={`Failed to fetch types: ${dbRes.error}`} />;
	} else {
		const types = dbRes.data.results;
		const count = dbRes.data.count;
		dbOutput = (
			<>
				<ul className="type-list">
					{types.map(type => (
						<TypeListItem type={type} key={type._id} />
					))}
				</ul>
				<Paginator page={parsedPage} count={count} limit={parsedLimit} prefix="/types" />
			</>
		);
	}

	return (
		<>
			<div><Link href="/">&larr; Back</Link></div>

			<h1>Types</h1>
			{dbOutput}

			<h2>View Options</h2>
			<ViewOptions sorts={sorts} sort={sort} limit={parsedLimit} prefix="/types" />
		</>
	);
}
