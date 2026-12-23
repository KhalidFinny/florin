import type { Slot } from "#/shared/domain/catalogue";
import { rose, SHAPES } from "../lib/flowers";
import { CENTRE, flowerRadius, layout, SIZE, seeded } from "../lib/geometry";
import { PAPER, PAPER_INNER } from "../lib/palette";
import { BouquetFiller } from "./BouquetFiller";
import { BouquetFoliage } from "./BouquetFoliage";

export function Bouquet({ slots, label }: { slots: Slot[]; label: string }) {
	const points = layout(slots.length);
	const base = flowerRadius(slots.length);

	const flowers = slots.slice(0, points.length).map((slot, index) => {
		const point = points[index];
		const shape = SHAPES[slot.speciesId] ?? rose;
		const radius = point.ring === 0 ? base : base * 0.86;
		return (
			<g key={`${slot.speciesId}-${point.x}-${point.y}`}>
				{shape(point.x, point.y, radius, slot.color, seeded(index + 3) * 6)}
			</g>
		);
	});

	return (
		<svg
			viewBox={`0 0 ${SIZE} ${SIZE}`}
			role="img"
			aria-label={label}
			className="block h-auto w-full"
		>
			<circle cx={CENTRE} cy={CENTRE} r={286} fill={PAPER} />
			<circle cx={CENTRE} cy={CENTRE} r={262} fill={PAPER_INNER} />
			<BouquetFoliage count={slots.length} base={base} />
			{slots.length >= 8 ? <BouquetFiller /> : null}
			<g>{flowers}</g>
		</svg>
	);
}
