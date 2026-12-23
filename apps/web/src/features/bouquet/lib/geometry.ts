export const SIZE = 620;
export const CENTRE = SIZE / 2;

export type Point = { x: number; y: number; ring: number };

// Deterministic pseudo random, so server and browser draw the same arrangement.
export function seeded(n: number): number {
	const x = Math.sin(n * 127.1) * 43758.5453;
	return x - Math.floor(x);
}

export function shift(hex: string, amount: number): string {
	const value = Number.parseInt(hex.slice(1), 16);
	const channels = [(value >> 16) & 255, (value >> 8) & 255, value & 255].map(
		(channel) => Math.max(0, Math.min(255, channel + amount)),
	);
	return `#${channels.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

export function layout(count: number): Point[] {
	const points: Point[] = [];

	if (count <= 8) {
		const radius = count === 1 ? 0 : 150;
		for (let i = 0; i < count; i++) {
			const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
			points.push({
				x: CENTRE + Math.cos(angle) * radius,
				y: CENTRE + Math.sin(angle) * radius,
				ring: 0,
			});
		}
		return points;
	}

	const outer = 8;
	const inner = count - outer;
	for (let i = 0; i < outer; i++) {
		const angle = (i / outer) * Math.PI * 2 - Math.PI / 2;
		points.push({
			x: CENTRE + Math.cos(angle) * 188,
			y: CENTRE + Math.sin(angle) * 188,
			ring: 0,
		});
	}
	for (let i = 0; i < inner; i++) {
		const angle = (i / inner) * Math.PI * 2 - Math.PI / 2 + Math.PI / inner;
		points.push({
			x: CENTRE + Math.cos(angle) * 92,
			y: CENTRE + Math.sin(angle) * 92,
			ring: 1,
		});
	}
	return points;
}

export function flowerRadius(count: number): number {
	return count <= 2 ? 86 : count <= 4 ? 72 : count <= 8 ? 62 : 56;
}

export function leafRing(
	count: number,
	base: number,
): { x: number; y: number; index: number }[] {
	const spread = count <= 8 ? (count === 1 ? 0 : 150) : 188;
	const radius = Math.min(250, spread + base * (count <= 8 ? 0.75 : 1.1));

	return Array.from({ length: 32 }, (_, index) => {
		const angle = (index / 32) * Math.PI * 2 + 0.16;
		const distance = radius + seeded(index) * 7;
		return {
			x: CENTRE + Math.cos(angle) * distance,
			y: CENTRE + Math.sin(angle) * distance,
			index,
		};
	});
}
