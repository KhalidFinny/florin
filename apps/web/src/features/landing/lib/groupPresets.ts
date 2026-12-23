import type { Preset } from "#/shared/domain/catalogue";

export type Group = {
	key: string;
	label: string;
	match: (stems: number) => boolean;
};

export const PRESET_GROUPS: Group[] = [
	{ key: "twelve", label: "Twelve stems", match: (stems) => stems >= 12 },
	{
		key: "six",
		label: "Six stems",
		match: (stems) => stems >= 6 && stems < 12,
	},
	{ key: "few", label: "Three stems and fewer", match: (stems) => stems < 6 },
];

export function groupPresets(
	presets: Preset[],
): { group: Group; presets: Preset[] }[] {
	return PRESET_GROUPS.map((group) => ({
		group,
		presets: presets.filter((preset) => group.match(preset.slots.length)),
	})).filter((entry) => entry.presets.length > 0);
}
