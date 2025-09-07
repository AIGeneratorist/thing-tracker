"use client";

import {useState} from "react";
import {toast} from "react-toastify";
import {addThingsFromClient} from "@/db/things.js";

export default function ThingAddForm() {
	const [names, setNames] = useState("");
	const [inputData, setInputData] = useState({
		type: "",
		description: "",
		favorited: false,
		comments: ""
	});
	const [props, setProps] = useState([]);
	const [nextPropId, setNextPropId] = useState(0);

	async function handlePropAdd() {
		setProps([
			...props,
			{id: nextPropId, name: "", value: ""}
		]);
		setNextPropId(nextPropId + 1);
	}

	async function handlePropChange(propId, name, value) {
		setProps(
			props.map(prop => {
				return prop.id == propId ? {id: prop.id, name, value} : prop;
			})
		);
	}

	async function handlePropRemove(propId) {
		setProps(props.filter(prop => prop.id != propId));
	}

	async function handleSubmit(ev) {
		ev.preventDefault();

		const parsedNames = [];
		for (const name of names.split("\n")) {
			const trimmedName = name.trim();
			if (trimmedName.length > 0) {
				parsedNames.push(trimmedName);
			}
		}
		if (parsedNames.length == 0) {
			toast.error("No thing names provided");
			return;
		}

		const dbRes = await addThingsFromClient(parsedNames, {
			...inputData,
			type: inputData.type || null,
			description: inputData.description || null,
			comments: inputData.comments || null,
			props: props
				.filter(prop => prop.name != "" && prop.value != "")
				.reduce((acc, prop) => {
					acc[prop.name] = prop.value;
					return acc;
				}, {})
		});

		if (dbRes.error) {
			toast.error(`Failed to add things: ${dbRes.error}`);
			return;
		}

		setNames("");
		setInputData({
			type: "",
			description: "",
			favorited: false,
			comments: ""
		});
		setProps([]);

		toast.success(`${dbRes.data.length} thing(s) added successfully`);
	}

	const propInputSets = props.map(({id, name, value}) => (
		<div key={id}>
			<input
				type="text"
				name={`input-prop-${id}-name`}
				value={name}
				onChange={ev => handlePropChange(id, ev.target.value, value)}
			/>
			<input
				type="text"
				name={`input-prop-${id}-value`}
				value={value}
				onChange={ev => handlePropChange(id, name, ev.target.value)}
			/>
			<button onClick={() => handlePropRemove(id)}>&times;</button>
		</div>
	));

	return (
		<form onSubmit={handleSubmit}>
			<label htmlFor="input-names">Names:</label><br />
			<textarea
				name="names"
				value={names}
				rows="10"
				cols="50"
				id="input-names"
				onChange={ev => setNames(ev.target.value)}
			></textarea><br />

			<label htmlFor="input-type">Type:</label>{" "}
			<input
				type="text"
				name="type"
				value={inputData.type}
				id="input-type"
				onChange={ev => setInputData({...inputData, type: ev.target.value})}
			/><br />

			<label htmlFor="input-description">Description:</label>{" "}
			<input
				type="text"
				name="description"
				value={inputData.description}
				autoComplete="off"
				id="input-description"
				onChange={ev => setInputData({...inputData, description: ev.target.value})}
			/><br />

			<label htmlFor="chk-favorited">Favorite:</label>{" "}
			<input
				type="checkbox"
				name="favorited"
				checked={inputData.favorited}
				id="chk-favorited"
				onChange={ev => setInputData({...inputData, favorited: ev.target.checked})}
			/><br />

			<label htmlFor="ta-comments">Comments:</label>{" "}
			<textarea
				name="comments"
				value={inputData.comments}
				id="ta-comments"
				onChange={ev => setInputData({...inputData, comments: ev.target.value})}
			></textarea><br />

			Properties:
			{propInputSets}<br />
			<button type="button" onClick={handlePropAdd}>Add Property</button><br />

			<button type="submit">Add</button>
		</form>
	);
}
