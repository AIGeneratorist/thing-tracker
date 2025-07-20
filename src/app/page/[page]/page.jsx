import Paginator from "@/components/paginator.jsx";
import SearchBox from "@/components/search-box.jsx";
import ViewOptions from "@/components/view-options.jsx";
import ThingAddForm from "../../thing-add-form.jsx";
import ThingListItem from "../../thing-list-item.jsx";

const sorts = [
	{name: "Name (A-Z)", value: "nameAsc"},
	{name: "Name (Z-A)", value: "nameDesc"},
	{name: "Type (A-Z)", value: "typeAsc"},
	{name: "Type (Z-A)", value: "typeDesc"},
	{name: "Newest", value: "_idDesc"},
	{name: "Oldest", value: "_idAsc"}
];

async function getThings(page, {sort = "_idDesc", limit = 25}) {
	const res = await fetch(`http://localhost:3000/api/things?page=${page}&sort=${sort}&limit=${limit}`);
	if (!res.ok) {
		throw new Error("Failed to fetch things");
	}
	return res.json();
}

export default async function ThingsPageView({params, searchParams}) {
	const {page} = await params;
	const {sort, limit} = await searchParams;

	const parsedPage = parseInt(page);
	const parsedLimit = limit && parseInt(limit);

	const res = await getThings(parsedPage, {sort, limit: parsedLimit});
	const things = res.results;
	const count = res.count;

	return (
		<>
			<h1>Thing Tracker</h1>
			<SearchBox />

			<ul className="thing-list">
				{things.map(thing => (
					<ThingListItem thing={thing} key={thing._id} />
				))}
			</ul>
			<Paginator page={parsedPage} count={count} limit={parsedLimit} prefix="/" />

			<h2>View Options</h2>
			<ViewOptions sorts={sorts} sort={sort} limit={parsedLimit} prefix="/" />

			<h2>Add New Thing</h2>
			<ThingAddForm />
		</>
	);
}
