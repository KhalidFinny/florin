import type { Preset } from "#/shared/domain/catalogue";
import { formatRupiah } from "#/shared/lib/format";

export function PresetChip({
	preset,
	active,
	onSelect,
}: {
	preset: Preset;
	active: boolean;
	onSelect: () => void;
}) {
	return (
		<button
			type="button"
			onClick={onSelect}
			aria-pressed={active}
			className={`inline-flex min-h-10 items-center rounded-full border px-3.5 text-small transition-colors ${
				active
					? "border-terra bg-terra text-paper"
					: "border-green bg-paper text-green hover:border-terra hover:text-terra"
			}`}
		>
			{preset.name}
		</button>
	);
}

export function PresetMeta({ preset }: { preset: Preset }) {
	return (
		<p className="text-small text-muted">
			<span className="tabular-nums font-medium text-ink">
				{formatRupiah(preset.price)}
			</span>
			{" · "}
			{preset.slots.length} stems · {preset.note}
		</p>
	);
}
