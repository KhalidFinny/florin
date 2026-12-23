import type { Preset } from "#/shared/domain/catalogue";
import { formatRupiah } from "#/shared/lib/format";
import { bunchPhoto } from "../lib/photos";

/** One bunch in the rail: a framed photo with the price slip laid on it. */
export function FeaturedCard({ preset }: { preset: Preset }) {
	const photo = bunchPhoto(preset.id);

	return (
		<figure className="group relative m-0 w-[15rem] shrink-0 pb-6 sm:w-[17rem]">
			<div className="rounded-sm bg-card p-3 pb-10 shadow-[0_20px_32px_-26px_rgba(40,79,72,0.65)] ring-1 ring-line/70">
				<div className="aspect-[4/5] overflow-hidden rounded-sm bg-paper-deep">
					{photo ? (
						<img
							src={photo}
							alt={`${preset.name}, ${preset.slots.length} stems`}
							loading="lazy"
							className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
						/>
					) : null}
				</div>
			</div>

			<figcaption className="absolute bottom-3 left-3 rounded-sm border border-line bg-card px-3 py-2 shadow-[0_14px_24px_-20px_rgba(40,79,72,0.8)] transition-transform duration-300 group-hover:-translate-y-0.5">
				<span className="block font-serif text-[0.875rem] leading-tight text-green">
					{preset.name}
				</span>
				<span className="mt-0.5 block text-[0.75rem] text-muted">
					{preset.note}
				</span>
				<span className="mt-1 block tabular-nums text-[0.8125rem] text-ink">
					{formatRupiah(preset.price)}
				</span>
			</figcaption>
		</figure>
	);
}
