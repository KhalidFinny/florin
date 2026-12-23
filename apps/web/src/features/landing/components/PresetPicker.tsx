import type { Preset } from "#/shared/domain/catalogue";
import { PresetChip } from "./PresetChip";

export function PresetPicker({
	presets,
	active,
	onSelect,
}: {
	presets: Preset[];
	active: Preset;
	onSelect: (index: number) => void;
}) {
	return (
		<ul
			className="flex flex-wrap justify-center gap-2"
			aria-label="Bunches to preview"
		>
			{presets.slice(0, 6).map((preset, index) => (
				<li key={preset.id}>
					<PresetChip
						preset={preset}
						active={preset.id === active.id}
						onSelect={() => onSelect(index)}
					/>
				</li>
			))}
		</ul>
	);
}
