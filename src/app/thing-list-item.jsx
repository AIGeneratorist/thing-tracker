import Link from "next/link";

export default function ThingListItem({thing, type}) {
	const descriptionStr = thing.description && thing.description.length > 50 ?
		`${thing.description.slice(0, 50)}...` :
		thing.description;
	const commentStr = thing.comments && thing.comments.length > 50 ?
		`${thing.comments.slice(0, 50)}...` :
		thing.comments;

	const customPropElems = Object.entries(thing.props).map(([prop, value]) => {
		const valueStr = value && value.length > 50 ? `${value.slice(0, 50)}...` : value;
		return (
			<li key={prop}>
				{prop}: {valueStr}
			</li>
		);
	});

	return (
		<li className="thing-list-item">
			<div className="thing-name">
				<Link href={`/thing/${thing._id}`}>{thing.name}</Link>
			</div>
			<ul className="thing-props">
				<li>Type: {type?.name || thing.type?.name || <i>Unknown</i>}</li>
				{thing.description && <li>Description: {descriptionStr}</li>}
				{thing.favorited && <li>Favorited</li>}
				{thing.comments && <li>Comments: {commentStr}</li>}
			</ul>
			{customPropElems.length > 0 && (
				<ul className="thing-props">
					Props:{" "}
					{customPropElems}
				</ul>
			)}
		</li>
	);
}
