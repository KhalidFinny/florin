import type { CSSProperties } from "react";

/**
 * Wrapping, ribbon and extras for the builder. These are the shop's own materials, not live
 * stock: the florist always has paper and ribbon in, so nothing here is counted or held.
 * Extras are the only priced items.
 */
export type Material = {
	id: string;
	name: string;
	note: string;
	price: number | null;
	/** Papers only: the colour behind the swatch. */
	color?: string;
	pattern?: "speckle" | "stripe";
};

export const PAPERS: Material[] = [
	{ id: "kraft", name: "Kraft", note: "plain", price: null, color: "#d8cdbb" },
	{
		id: "ivory",
		name: "Ivory",
		note: "speckled",
		price: null,
		color: "#f0e9dd",
		pattern: "speckle",
	},
	{
		id: "blush",
		name: "Blush",
		note: "striped",
		price: null,
		color: "#e8c9c9",
		pattern: "stripe",
	},
	{ id: "sage", name: "Sage", note: "plain", price: null, color: "#cbd2c2" },
];

export const RIBBONS: Material[] = [
	{
		id: "oxblood",
		name: "Oxblood",
		note: "satin",
		price: null,
		color: "#4d1611",
	},
	{
		id: "dusty",
		name: "Dusty rose",
		note: "satin",
		price: null,
		color: "#aa6f75",
	},
	{
		id: "ivory-ribbon",
		name: "Ivory",
		note: "silk",
		price: null,
		color: "#e8e2d6",
	},
	{
		id: "sage-ribbon",
		name: "Sage",
		note: "satin",
		price: null,
		color: "#8aa486",
	},
];

export const EXTRAS: Material[] = [
	{ id: "none", name: "Nothing", note: "just the flowers", price: 0 },
	{ id: "card", name: "Card", note: "handwritten message", price: 10_000 },
	{ id: "doll", name: "Little doll", note: "a small plush", price: 45_000 },
];

const PATTERN: Record<NonNullable<Material["pattern"]>, string> = {
	speckle:
		"radial-gradient(circle at 30% 35%, rgba(86,71,64,.18) 1px, transparent 1.6px)",
	stripe:
		"repeating-linear-gradient(90deg, rgba(86,71,64,.13) 0 7px, transparent 7px 18px)",
};

/** A material as a surface, so the swatch in the drawer and the wrap on the bunch agree. */
export function materialSurface(item: Material | null): CSSProperties {
	return {
		backgroundColor: item?.color ?? "#e4e2de",
		backgroundImage: item?.pattern ? PATTERN[item.pattern] : undefined,
		backgroundSize: item?.pattern === "speckle" ? "16px 16px" : undefined,
	};
}

export function findMaterial(
	list: Material[],
	id: string | null,
): Material | undefined {
	return list.find((item) => item.id === id) ?? undefined;
}
