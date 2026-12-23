import { useState } from "react";
import { stemPhoto } from "#/features/landing/lib/photos";
import type { Species } from "#/shared/domain/catalogue";
import { formatRupiah } from "#/shared/lib/format";

type Props = {
	species: Species[];
	counts: Record<string, number>;
	onPick: (item: Species) => void;
};

function ceilingFor(item: Species): number {
	return item.unitType === "bunch"
		? item.sellable * item.stemsPerUnit
		: item.sellable;
}

/**
 * Pick from the photographs, the way a buyer picks from the bucket in the shop. Clicking a
 * bloom sends a copy of it to the vase; the 3D stem then grows where it lands.
 */
export function PhotoPicker({ species, counts, onPick }: Props) {
	const [flying, setFlying] = useState<
		{ id: number; src: string; from: DOMRect; to: DOMRect }[]
	>([]);

	function grab(item: Species, event: React.MouseEvent<HTMLButtonElement>) {
		const count = counts[item.id] ?? 0;
		if (item.sellable === 0 || count >= ceilingFor(item)) return;

		const photo = stemPhoto(item.id);
		const host = document.querySelector("[data-bouquet-host]");
		if (photo && host) {
			const from = event.currentTarget.getBoundingClientRect();
			const to = host.getBoundingClientRect();
			setFlying((current) => [
				...current,
				{ id: Date.now() + Math.random(), src: photo, from, to },
			]);
		}

		onPick(item);
	}

	return (
		<div>
			<div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
				{species.map((item) => {
					const count = counts[item.id] ?? 0;
					const photo = stemPhoto(item.id);
					const soldOut = item.sellable === 0;
					const full = count >= ceilingFor(item);

					return (
						<button
							key={item.id}
							type="button"
							onClick={(event) => grab(item, event)}
							disabled={soldOut || full}
							aria-label={`Add ${item.name} to the bouquet`}
							className="group relative block text-left disabled:cursor-not-allowed"
						>
							<span className="relative block aspect-[4/5] overflow-hidden rounded-lg bg-paper-deep ring-1 ring-line/70 transition-transform duration-200 group-enabled:group-active:scale-[0.96]">
								{photo ? (
									<img
										src={photo}
										alt=""
										loading="lazy"
										className="h-full w-full object-cover transition-transform duration-500 group-enabled:group-hover:scale-[1.04]"
									/>
								) : null}

								{count > 0 ? (
									<span className="absolute right-2 top-2 grid h-7 min-w-7 place-items-center rounded-full bg-green px-1.5 text-[0.75rem] font-medium tabular-nums text-paper">
										{count}
									</span>
								) : null}

								{soldOut ? (
									<span className="absolute inset-0 grid place-items-center bg-paper/70 font-serif text-[0.875rem] text-green">
										Sold out
									</span>
								) : null}

								{!soldOut && !full ? (
									<span className="pointer-events-none absolute inset-x-2 bottom-2 flex items-center justify-center gap-1.5 rounded-full bg-paper/90 py-1 text-[0.75rem] font-medium text-green opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
										Pick one
									</span>
								) : null}
							</span>

							<span className="mt-2 flex items-baseline justify-between gap-2">
								<span className="font-serif text-[0.9375rem] leading-tight text-green">
									{item.name}
								</span>
								<span className="shrink-0 tabular-nums text-[0.75rem] text-ink">
									{formatRupiah(item.pricePerUnit)}
								</span>
							</span>
							<span className="mt-0.5 flex items-baseline justify-between gap-2 text-[0.75rem] text-muted">
								<span>
									{item.unitType === "bunch"
										? `bunch of ${item.stemsPerUnit}`
										: "single stem"}
								</span>
								<span className={soldOut ? "text-terra" : ""}>
									{soldOut ? "Sold out" : `${item.sellable} left`}
								</span>
							</span>
						</button>
					);
				})}
			</div>

			{/* The plucked bloom crossing the page to the vase. */}
			{flying.map((flight) => (
				<span
					key={flight.id}
					aria-hidden="true"
					className="pluck-fly pointer-events-none fixed z-50 block overflow-hidden rounded-lg"
					style={{
						left: flight.from.left,
						top: flight.from.top,
						width: flight.from.width,
						height: flight.from.height,
						["--dx" as string]: `${flight.to.left + flight.to.width / 2 - (flight.from.left + flight.from.width / 2)}px`,
						["--dy" as string]: `${flight.to.top + flight.to.height / 2 - (flight.from.top + flight.from.height / 2)}px`,
					}}
					onAnimationEnd={() =>
						setFlying((current) =>
							current.filter((entry) => entry.id !== flight.id),
						)
					}
				>
					<img src={flight.src} alt="" className="h-full w-full object-cover" />
				</span>
			))}
		</div>
	);
}
