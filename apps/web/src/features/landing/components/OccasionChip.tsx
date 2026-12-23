import { cn } from "#/shared/lib/cn";
import type { Occasion } from "../lib/occasions";
import { OccasionGlyph } from "./OccasionGlyph";

type Props = {
	occasion: Occasion;
	selected: boolean;
	onSelect: () => void;
	size?: "sm" | "lg";
};

/** One occasion pill. The hero rail and the showcase both use this, so the shape exists once. */
export function OccasionChip({
	occasion,
	selected,
	onSelect,
	size = "lg",
}: Props) {
	return (
		<button
			type="button"
			onClick={onSelect}
			aria-pressed={selected}
			className={cn(
				"group inline-flex items-center rounded-full border transition-all",
				size === "lg"
					? "min-h-12 gap-3 px-4 text-[0.9375rem] lg:min-h-[3.5rem] lg:py-2.5 lg:pl-3 lg:pr-6"
					: "min-h-10 gap-2 px-3 text-small",
				selected
					? "border-terra bg-terra text-paper"
					: "border-green bg-paper text-green hover:-translate-y-0.5 hover:border-terra hover:text-terra",
			)}
		>
			<span
				className={cn(
					"grid shrink-0 place-items-center rounded-full transition-colors",
					size === "lg" ? "size-10" : "size-7",
					selected ? "bg-paper/25 text-paper" : "bg-terra-soft text-green",
				)}
			>
				<OccasionGlyph occasion={occasion.id} />
			</span>
			<span className="whitespace-nowrap">{occasion.label}</span>
		</button>
	);
}
