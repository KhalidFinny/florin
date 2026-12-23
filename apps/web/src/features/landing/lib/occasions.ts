import type { Preset } from "#/shared/domain/catalogue";

export type Occasion = {
	id: string;
	label: string;
	/** How the occasion reads in a sentence: "For a birthday", "With sympathy". */
	phrase: string;
	presetIds: string[];
};

/**
 * How the shop groups its bunches for a gift. This is an editorial grouping over the same
 * presets the florist already stocks, not a second catalogue: every id here exists in the
 * seed, and a preset can belong to more than one occasion.
 */
export const OCCASIONS: Occasion[] = [
	{
		id: "birthday",
		phrase: "For a birthday",
		label: "Birthday",
		presetIds: [
			"sunday-bunch",
			"warm-afternoon",
			"red-dozen",
			"peach-light",
			"market-mix",
			"half-dozen",
		],
	},
	{
		id: "anniversary",
		phrase: "For an anniversary",
		label: "Anniversary",
		presetIds: ["red-dozen", "deep-red", "blush-half"],
	},
	{
		id: "thank-you",
		phrase: "To say thank you",
		label: "Thank you",
		presetIds: [
			"sunday-bunch",
			"warm-afternoon",
			"peach-light",
			"three-of-each",
		],
	},
	{
		id: "just-because",
		phrase: "Just because",
		label: "Just because",
		presetIds: [
			"sunday-bunch",
			"blush-half",
			"market-mix",
			"just-one",
			"half-dozen",
		],
	},
	{
		id: "sympathy",
		phrase: "With sympathy",
		label: "Sympathy",
		presetIds: ["quiet-white", "green-and-white"],
	},
	{
		id: "congratulations",
		phrase: "To say well done",
		label: "Well done",
		presetIds: ["three-of-each", "green-and-white", "quiet-white"],
	},
];

export function presetsForOccasion(
	presets: Preset[],
	occasionId: string | null,
): Preset[] {
	if (!occasionId) return presets;

	const occasion = OCCASIONS.find((item) => item.id === occasionId);
	if (!occasion) return presets;

	const chosen = presets.filter((preset) =>
		occasion.presetIds.includes(preset.id),
	);
	return chosen.length > 0 ? chosen : presets;
}
