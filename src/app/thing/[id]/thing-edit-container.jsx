"use client";

import {useState} from "react";
import ThingEditForm from "./thing-edit-form.jsx";

export default function ThingEditContainer({thing}) {
	const [isOpen, setOpen] = useState(false);
	return (
		<>
			<button onClick={() => setOpen(!isOpen)}>Edit</button>
			{isOpen && (
				<ThingEditForm thing={thing} />
			)}
		</>
	);
}
