import Link from "next/link";

export default function TypeListItem({type}) {
	return (
		<li className="type-list-item">
			<div className="type-name">
				<Link href={`/type/${type.slug}`}>{type.name}</Link>
			</div>
		</li>
	);
}
