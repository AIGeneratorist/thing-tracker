import Link from "next/link";
import ErrorFallback from "@/components/error-fallback.jsx";
import Paginator from "@/components/paginator.jsx";
import SearchBox from "@/components/search-box.jsx";
import ViewOptions from "@/components/view-options.jsx";
import {getThings} from "@/db/things.js";
import ThingAddForm from "../../thing-add-form.jsx";
import ThingListItem from "../../thing-list-item.jsx";

const sorts = [
	{name: "Name (A-Z)", value: "nameAsc"},
	{name: "Name (Z-A)", value: "nameDesc"},
	{name: "Newest", value: "_idDesc"},
	{name: "Oldest", value: "_idAsc"}
];

export default async function ThingsPageView({params, searchParams}) {
	const {page} = await params;
	const {sort, limit} = await searchParams;

	const parsedPage = parseInt(page);
	const parsedLimit = limit && parseInt(limit);

	const dbRes = await getThings({page: parsedPage, sort, limit: parsedLimit});
	let dbOutput;
	if (dbRes.error) {
		dbOutput = <ErrorFallback message={`Failed to fetch things: ${dbRes.error}`} />;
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
				<Paginator page={parsedPage} count={count} limit={parsedLimit} prefix="/" />
			</>
		);
	}

	return (
		<>
			<h1>Thing Tracker</h1>
			<SearchBox />

			<p>You can view types <Link href="/types">here</Link>.</p>

			{dbOutput}

			<h2>View Options</h2>
			<ViewOptions sorts={sorts} sort={sort} limit={parsedLimit} prefix="/" />

			<h2>Add New Thing</h2>
			<ThingAddForm />
		</>
	);
}
