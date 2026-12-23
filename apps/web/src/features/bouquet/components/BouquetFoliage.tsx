import { CENTRE, leafRing } from "../lib/geometry";
import { LEAF } from "../lib/palette";

export function BouquetFoliage({
	count,
	base,
}: {
	count: number;
	base: number;
}) {
	return (
		<g>
			{leafRing(count, base).map((leaf) => (
				<ellipse
					key={leaf.index}
					cx={leaf.x}
					cy={leaf.y}
					rx={44}
					ry={16}
					transform={`rotate(${(Math.atan2(leaf.y - CENTRE, leaf.x - CENTRE) * 180) / Math.PI} ${leaf.x} ${leaf.y})`}
					fill={LEAF[leaf.index % LEAF.length]}
				/>
			))}
		</g>
	);
}
