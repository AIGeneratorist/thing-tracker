"use client";

import {useState} from "react";

export default function ThingEditForm({thing}) {
	const [inputData, setInputData] = useState({
		name: thing.name,
		type: thing.type || "",
		description: thing.description || "",
		favorited: thing.favorited || false,
		comments: thing.comments || ""
	});
	const [props, setProps] = useState(
		Object.entries(thing.props).map(([prop, value], i) => {
			return {id: i, name: prop, value};
		})
	);
	const [nextPropId, setNextPropId] = useState(Object.keys(thing.props).length);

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

		const res = await fetch(`http://localhost:3000/api/things/${thing._id}`, {
			method: "PATCH",
			headers: {
				"Content-Type": "application/json"
			},
			body: JSON.stringify({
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
			})
		});

		if (!res.ok) {
			throw new Error("Failed to edit thing");
		}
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
			<label htmlFor="input-name">Name:</label>{" "}
			<input
				type="text"
				name="name"
				value={inputData.name}
				autoComplete="off"
				id="input-name"
				onChange={ev => setInputData({...inputData, name: ev.target.value})}
			/><br />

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

			<button type="submit">Save</button>
		</form>
	);
}
