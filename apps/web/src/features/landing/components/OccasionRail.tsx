import { cn } from "#/shared/lib/cn";
import { OCCASIONS } from "../lib/occasions";
import { OccasionChip } from "./OccasionChip";

type Props = {
	active: string | null;
	onSelect: (id: string) => void;
};

/**
 * The occasion rail. Two lists so the desktop can float them either side of the bouquet;
 * below that breakpoint both flow into one wrapped row, from the same markup.
 */
export function OccasionRail({ active, onSelect }: Props) {
	const half = Math.ceil(OCCASIONS.length / 2);

	const list = (items: typeof OCCASIONS, side: "left" | "right") => (
		<ul
			className={cn(
				"flex flex-wrap justify-center gap-2",
				side === "left"
					? "lg:pointer-events-auto lg:absolute lg:left-0 lg:top-1/2 lg:-translate-y-1/2 lg:flex-col lg:items-start lg:gap-2.5"
					: "lg:pointer-events-auto lg:absolute lg:right-0 lg:top-1/2 lg:-translate-y-1/2 lg:flex-col lg:items-end lg:gap-2.5",
			)}
		>
			{items.map((occasion) => (
				<li key={occasion.id}>
					<OccasionChip
						occasion={occasion}
						selected={occasion.id === active}
						onSelect={() => onSelect(occasion.id)}
					/>
				</li>
			))}
		</ul>
	);

	return (
		<nav
			aria-label="Shop by occasion"
			className="flex flex-wrap justify-center gap-2 lg:pointer-events-none lg:absolute lg:inset-0"
		>
			{list(OCCASIONS.slice(0, half), "left")}
			{list(OCCASIONS.slice(half), "right")}
		</nav>
	);
}
