/** Stock stand-ins until the shop photographs its own stock, keyed by preset and species id. */
const BUNCH: Record<string, string> = {
	"sunday-bunch": "/bunches/sunday-bunch.jpg",
	"quiet-white": "/bunches/quiet-white.jpg",
	"warm-afternoon": "/bunches/warm-afternoon.jpg",
	"red-dozen": "/bunches/red-dozen.jpg",
	"blush-half": "/bunches/blush-half.jpg",
	"market-mix": "/bunches/market-mix.jpg",
	"peach-light": "/bunches/peach-light.jpg",
	"just-one": "/bunches/just-one.jpg",
	"three-of-each": "/bunches/three-of-each.jpg",
	"half-dozen": "/bunches/half-dozen.jpg",
	"green-and-white": "/bunches/green-and-white.jpg",
	"deep-red": "/bunches/deep-red.jpg",
};

const STEM: Record<string, string> = {
	rose: "/stems/rose.jpg",
	lily: "/stems/lily.jpg",
	gerbera: "/stems/gerbera.jpg",
	carnation: "/stems/carnation.jpg",
};

export function bunchPhoto(presetId: string): string | null {
	return BUNCH[presetId] ?? null;
}

export function stemPhoto(speciesId: string): string | null {
	return STEM[speciesId] ?? null;
}
