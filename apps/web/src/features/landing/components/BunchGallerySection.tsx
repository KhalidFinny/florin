import type { Preset } from "#/shared/domain/catalogue";
import { formatRupiah } from "#/shared/lib/format";
import { bunchPhoto } from "../lib/photos";

/** The whole shelf, still: every bunch the shop can make today, at its price. */
export function BunchGallerySection({ presets }: { presets: Preset[] }) {
	return (
		<section
			id="bunches"
			className="relative z-10 bg-paper px-5 pt-24 sm:px-10"
		>
			<div className="mx-auto max-w-[1600px]">
				<div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
					<div>
						<h2 className="font-serif text-[clamp(1.5rem,2.2vw,2rem)] leading-tight tracking-[-0.02em] text-green">
							Every bunch we can make
						</h2>
					</div>
					<span className="tabular-nums text-small text-teal">
						{presets.length} today
					</span>
				</div>

				<ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
					{presets.map((preset) => {
						const photo = bunchPhoto(preset.id);

						return (
							<li key={preset.id} className="group">
								<div className="aspect-[4/5] overflow-hidden rounded-lg bg-paper-deep ring-1 ring-line/70">
									{photo ? (
										<img
											src={photo}
											alt={`${preset.name}, ${preset.slots.length} stems`}
											loading="lazy"
											className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
										/>
									) : null}
								</div>
								<div className="mt-3 flex items-baseline justify-between gap-3">
									<span className="font-serif text-[1.0625rem] leading-tight text-green">
										{preset.name}
									</span>
									<span className="shrink-0 tabular-nums text-small text-ink">
										{formatRupiah(preset.price)}
									</span>
								</div>
								<span className="mt-0.5 block truncate text-[0.75rem] text-muted">
									{preset.note} · {preset.slots.length} stems
								</span>
							</li>
						);
					})}
				</ul>
			</div>
		</section>
	);
}
