"use client";

import Link from "next/link";
import {useState} from "react";
import {toast} from "react-toastify";
import {getRandomThingFromClient} from "@/db/things.js";
import ThingListItem from "../thing-list-item.jsx";

export default function ThingRandomizer() {
	const [thing, setThing] = useState(null);

	async function handleRefresh() {
		setThing(null);

		const dbRes = await getRandomThingFromClient();
		if (dbRes.error) {
			toast.error(`Failed to fetch random thing: ${dbRes.error}`);
		} else {
			setThing(dbRes.data);
		}
	}

	return (
		<>
			<div><Link href="/">&larr; Back</Link></div>

			<h1>Thing Randomizer</h1>
			<ul className="thing-list">
				{thing && <ThingListItem thing={thing} />}
			</ul>

			<button onClick={handleRefresh}>Refresh</button>
		</>
	);
}
