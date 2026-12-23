import type { CSSProperties } from "react";

type Props = {
	name: string;
	priceLabel: string;
	stateLabel: string;
	photo?: string | null;
	surface?: CSSProperties;
	label?: string;
	count?: number;
	soldOut?: boolean;
	dragId?: string;
	onPick: () => void;
};

/**
 * One thing the buyer can grab: price and stock above, the thing itself, its name below.
 * A sold-out item stays visible but greyed, so the shop still reads as stocked with it.
 */
export function StockCard({
	name,
	priceLabel,
	stateLabel,
	photo,
	surface,
	label,
	count = 0,
	soldOut = false,
	dragId,
	onPick,
}: Props) {
	return (
		<button
			type="button"
			onClick={onPick}
			disabled={soldOut}
			aria-label={`Add ${name}`}
			draggable={Boolean(dragId) && !soldOut}
			onDragStart={(event) => {
				if (!dragId) return;
				event.dataTransfer.setData("text/plain", dragId);
				event.dataTransfer.effectAllowed = "copy";
			}}
			className="group block w-full cursor-grab text-left disabled:cursor-not-allowed"
		>
			<span className="flex items-baseline justify-between gap-2">
				<span
					className={`font-serif text-[0.75rem] tabular-nums ${soldOut ? "text-muted" : "text-green"}`}
				>
					{priceLabel}
				</span>
				<span
					className={`flex shrink-0 items-center gap-1 text-[0.6875rem] ${soldOut ? "text-terra" : "text-muted"}`}
				>
					<span
						aria-hidden="true"
						className={`h-1.5 w-1.5 rounded-full ${soldOut ? "bg-terra" : "bg-green"}`}
					/>
					{stateLabel}
				</span>
			</span>

			<span className="relative mt-1.5 block aspect-[2/3] overflow-hidden rounded-lg bg-paper-deep ring-1 ring-line/60">
				{photo ? (
					<img
						src={photo}
						alt=""
						loading="lazy"
						draggable={false}
						className={`h-full w-full object-cover transition-transform duration-500 group-enabled:group-hover:scale-[1.03] ${soldOut ? "opacity-45 grayscale" : ""}`}
					/>
				) : (
					<span className="block h-full w-full" style={surface} />
				)}

				{label ? (
					<span className="absolute inset-0 grid place-items-center px-6 text-center font-serif text-[0.875rem] leading-snug text-green/70">
						{label}
					</span>
				) : null}

				{count > 0 ? (
					<span className="absolute right-2 top-2 grid h-6 min-w-6 place-items-center rounded-full bg-green px-1 text-[0.6875rem] tabular-nums text-paper">
						{count}
					</span>
				) : null}
			</span>

			<span
				className={`mt-2 block font-serif text-[0.875rem] leading-tight ${soldOut ? "text-muted" : "text-green"}`}
			>
				{name}
			</span>
		</button>
	);
}
