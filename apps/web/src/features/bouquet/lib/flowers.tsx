import type { ReactNode } from "react";
import { shift } from "./geometry";

type Shape = (
	x: number,
	y: number,
	r: number,
	color: string,
	spin: number,
) => ReactNode;

const rose: Shape = (x, y, r, color, spin) => {
	const petals: ReactNode[] = [];
	for (let layer = 4; layer >= 0; layer--) {
		const radius = r * (0.34 + layer * 0.16);
		const count = 5 + layer;
		const shade = layer % 2 === 0 ? color : shift(color, -12);
		for (let i = 0; i < count; i++) {
			const angle = (i / count) * Math.PI * 2 + layer * 0.7 + spin;
			const px = x + Math.cos(angle) * radius * 0.5;
			const py = y + Math.sin(angle) * radius * 0.5;
			petals.push(
				<ellipse
					key={`${layer}-${i}`}
					cx={px}
					cy={py}
					rx={radius * 0.5}
					ry={radius * 0.38}
					transform={`rotate(${(angle * 180) / Math.PI} ${px} ${py})`}
					fill={shade}
				/>,
			);
		}
	}
	return (
		<>
			{petals}
			<circle cx={x} cy={y} r={r * 0.19} fill={shift(color, -24)} />
		</>
	);
};

const gerbera: Shape = (x, y, r, color, spin) => {
	const petals: ReactNode[] = [];
	const count = 22;
	for (let i = 0; i < count; i++) {
		const angle = (i / count) * Math.PI * 2 + spin;
		const px = x + Math.cos(angle) * r * 0.58;
		const py = y + Math.sin(angle) * r * 0.58;
		petals.push(
			<ellipse
				key={i}
				cx={px}
				cy={py}
				rx={r * 0.38}
				ry={r * 0.13}
				transform={`rotate(${(angle * 180) / Math.PI} ${px} ${py})`}
				fill={i % 2 ? color : shift(color, -9)}
			/>,
		);
	}
	return (
		<>
			{petals}
			<circle cx={x} cy={y} r={r * 0.3} fill={shift(color, -32)} />
			<circle cx={x} cy={y} r={r * 0.15} fill={shift(color, -52)} />
		</>
	);
};

const lily: Shape = (x, y, r, color, spin) => {
	const petals: ReactNode[] = [];
	for (let i = 0; i < 6; i++) {
		const angle = (i / 6) * Math.PI * 2 + spin;
		const px = x + Math.cos(angle) * r * 0.5;
		const py = y + Math.sin(angle) * r * 0.5;
		petals.push(
			<ellipse
				key={i}
				cx={px}
				cy={py}
				rx={r * 0.5}
				ry={r * 0.2}
				transform={`rotate(${(angle * 180) / Math.PI} ${px} ${py})`}
				fill={i % 2 ? color : shift(color, -7)}
			/>,
		);
	}
	return (
		<g stroke={shift(color, -46)} strokeWidth={2}>
			{petals}
			<circle cx={x} cy={y} r={r * 0.14} fill={shift(color, -20)} />
		</g>
	);
};

const carnation: Shape = (x, y, r, color, spin) => {
	const petals: ReactNode[] = [];
	const count = 14;
	for (let i = 0; i < count; i++) {
		const angle = (i / count) * Math.PI * 2 + spin;
		const px = x + Math.cos(angle) * r * 0.42;
		const py = y + Math.sin(angle) * r * 0.42;
		petals.push(
			<circle
				key={i}
				cx={px}
				cy={py}
				r={r * 0.34}
				fill={i % 2 ? color : shift(color, -10)}
			/>,
		);
	}
	return (
		<>
			{petals}
			<circle cx={x} cy={y} r={r * 0.26} fill={shift(color, -22)} />
		</>
	);
};

export const SHAPES: Record<string, Shape> = { rose, gerbera, lily, carnation };
export { rose };
