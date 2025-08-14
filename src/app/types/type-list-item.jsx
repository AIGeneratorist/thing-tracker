export default function TypeListItem({type}) {
	return (
		<li className="type-list-item">
			<div className="type-name">{type.name}</div>
		</li>
	);
}
