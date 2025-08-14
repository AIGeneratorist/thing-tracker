import Link from "next/link";
import Paginator from "@/components/paginator.jsx";
import SearchBox from "@/components/search-box.jsx";
import ViewOptions from "@/components/view-options.jsx";
import {getThings} from "@/db/things.js";
import ThingAddForm from "./thing-add-form.jsx";
import ThingListItem from "./thing-list-item.jsx";

const sorts = [
	{name: "Name (A-Z)", value: "nameAsc"},
	{name: "Name (Z-A)", value: "nameDesc"},
	{name: "Type (A-Z)", value: "typeAsc"},
	{name: "Type (Z-A)", value: "typeDesc"},
	{name: "Newest", value: "_idDesc"},
	{name: "Oldest", value: "_idAsc"}
];

export default async function Home({searchParams}) {
	const {sort, limit} = await searchParams;

	const parsedLimit = limit && parseInt(limit);

	const dbRes = await getThings({sort, limit: parsedLimit});
	if (dbRes.error) {
		throw new Error("Failed to fetch things");
	}

	const things = dbRes.data.results;
	const count = dbRes.data.count;

	return (
		<>
			<h1>Thing Tracker</h1>
			<SearchBox />

			<p>You can view types <Link href="/types">here</Link>.</p>

			<ul className="thing-list">
				{things.map(thing => (
					<ThingListItem thing={thing} key={thing._id} />
				))}
			</ul>
			<Paginator count={count} limit={parsedLimit} prefix="/" />

			<h2>View Options</h2>
			<ViewOptions sorts={sorts} sort={sort} limit={parsedLimit} prefix="/" />

			<h2>Add New Thing</h2>
			<ThingAddForm />
		</>
	);
}
