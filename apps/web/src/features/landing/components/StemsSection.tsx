import type { Species } from "#/shared/domain/catalogue";
import { formatRupiah } from "#/shared/lib/format";
import { formatShopClock } from "#/shared/lib/shop-time";
import { stemPhoto } from "../lib/photos";

function unitLabel(item: Species): string {
	return item.unitType === "bunch"
		? `bunch of ${item.stemsPerUnit}`
		: "single stem";
}

function stockLabel(item: Species): string {
	if (item.sellable === 0) return "Sold out";
	return `${item.sellable} left`;
}

/** What the shop actually has this morning, as photographs rather than a price list. */
export function StemsSection({ species }: { species: Species[] }) {
	const updated = species.reduce(
		(latest, item) => Math.max(latest, item.updatedAt),
		0,
	);

	return (
		<section id="stems" className="relative z-10 bg-paper px-5 pt-24 sm:px-10">
			<div className="mx-auto max-w-[1600px]">
				<div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
					<div>
						<h2 className="font-serif text-[clamp(1.5rem,2.2vw,2rem)] leading-tight tracking-[-0.02em] text-green">
							In the shop today
						</h2>
					</div>
					{updated ? (
						<span className="tabular-nums text-small text-teal">
							Updated {formatShopClock(updated)}
						</span>
					) : null}
				</div>

				<ul className="mt-8 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
					{species.map((item) => {
						const photo = stemPhoto(item.id);
						const soldOut = item.sellable === 0;

						return (
							<li key={item.id} className="group">
								<div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-paper-deep ring-1 ring-line/70">
									{photo ? (
										<img
											src={photo}
											alt={item.name}
											loading="lazy"
											className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
										/>
									) : null}
									{soldOut ? (
										<span className="absolute inset-0 grid place-items-center bg-paper/70 font-serif text-[0.9375rem] text-green">
											Sold out
										</span>
									) : null}
								</div>
								<div className="mt-3 flex items-baseline justify-between gap-3">
									<span className="font-serif text-[1.0625rem] leading-tight text-green">
										{item.name}
									</span>
									<span className="shrink-0 tabular-nums text-small text-ink">
										{formatRupiah(item.pricePerUnit)}
									</span>
								</div>
								<span className="mt-0.5 flex items-baseline justify-between gap-3 text-[0.75rem] text-muted">
									<span className="flex items-center gap-1.5">
										{unitLabel(item)}
										{!item.verified ? (
											<span
												className="inline-flex items-center gap-1"
												title="The florist has not counted this recently, so it is subject to confirmation."
											>
												<span
													aria-hidden="true"
													className="h-1.5 w-1.5 rounded-full bg-terra"
												/>
												confirm
											</span>
										) : null}
									</span>
									<span className={soldOut ? "text-terra" : ""}>
										{stockLabel(item)}
									</span>
								</span>
							</li>
						);
					})}
				</ul>
			</div>
		</section>
	);
}
