import { CENTRE, seeded } from "../lib/geometry";
import { FILLER, FILLER_EDGE } from "../lib/palette";

type Berry = { key: string; cx: number; cy: number; r: number; fill: string };

const OUTER: Berry[] = Array.from({ length: 16 }, (_, index) => {
	const angle = (index / 16) * Math.PI * 2 + 0.34;
	const radius = 138 + seeded(index + 60) * 16;
	return {
		key: `outer-${index}`,
		cx: CENTRE + Math.cos(angle) * radius,
		cy: CENTRE + Math.sin(angle) * radius,
		r: 13 + seeded(index + 61) * 5,
		fill: FILLER[index % FILLER.length],
	};
});

const INNER: Berry[] = Array.from({ length: 7 }, (_, index) => {
	const angle = (index / 7) * Math.PI * 2 + 0.9;
	const radius = 58 + seeded(index + 80) * 12;
	return {
		key: `inner-${index}`,
		cx: CENTRE + Math.cos(angle) * radius,
		cy: CENTRE + Math.sin(angle) * radius,
		r: 12 + seeded(index + 81) * 5,
		fill: FILLER[index % 2],
	};
});

export function BouquetFiller() {
	return (
		<g>
			{[...OUTER, ...INNER].map((berry) => (
				<circle
					key={berry.key}
					cx={berry.cx}
					cy={berry.cy}
					r={berry.r}
					fill={berry.fill}
					stroke={FILLER_EDGE}
					strokeWidth={1}
				/>
			))}
		</g>
	);
}
