export const PAPER = "#FAF1C0";
export const PAPER_INNER = "#FDF8E1";
export const LEAF = ["#4A6B54", "#38513F", "#5C7F63"] as const;
export const FILLER = ["#F2A7B3", "#FFF9E9", "#EF7149"] as const;
export const FILLER_EDGE = "#F3BCC5";

export type SpeciesTone = { petal: string; centre: string; edge: string };

export const SPECIES_TONES: Record<string, SpeciesTone> = {
	rose: { petal: "#C2545A", centre: "#FFF8F4", edge: "#A8434A" },
	lily: { petal: "#E093A6", centre: "#8E5A69", edge: "#7F4E5C" },
	gerbera: { petal: "#EF7149", centre: "#FFF8F4", edge: "#CE5C39" },
	carnation: { petal: "#F2A7B3", centre: "#FFF8F4", edge: "#D07F8C" },
};

export const FALLBACK_TONE: SpeciesTone = {
	petal: "#1E4130",
	centre: "#FFF9E9",
	edge: "#12291D",
};
