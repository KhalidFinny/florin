import type { Preset } from "#/shared/domain/catalogue";
import { OCCASIONS } from "../lib/occasions";
import { FeaturedCard } from "./FeaturedCard";
import { OccasionChip } from "./OccasionChip";

const TEASER = 6;

type Props = {
	presets: Preset[];
	total: number;
	occasionId: string | null;
	onOccasion: (id: string) => void;
};

/**
 * The shop window: every bunch the occasion filter allows, on a rail that rolls on its own.
 * Nothing is "picked for you" — buyers have no accounts, so the only signal is the occasion
 * they chose, and the copy says exactly that.
 */
export function FeaturedSection({
	presets,
	total,
	occasionId,
	onOccasion,
}: Props) {
	const occasion = OCCASIONS.find((item) => item.id === occasionId);
	const rolling = presets.slice(0, TEASER);

	return (
		<section id="featured" className="relative z-10 bg-paper pt-20">
			<div className="mx-auto max-w-[1600px] px-5 sm:px-10">
				<div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b border-line pb-4">
					<div>
						<h2 className="font-serif text-[clamp(1.5rem,2.2vw,2rem)] leading-tight tracking-[-0.02em] text-green">
							{occasion ? occasion.phrase : "A few to start with"}
						</h2>
						{occasion ? (
							<p className="mt-1 text-small text-muted">
								{presets.length} of the {total} bunches the shop can make today
							</p>
						) : null}
					</div>

					<ul
						className="flex flex-wrap gap-2"
						aria-label="Filter the showcase by occasion"
					>
						{OCCASIONS.map((item) => (
							<li key={item.id}>
								<OccasionChip
									occasion={item}
									selected={item.id === occasionId}
									onSelect={() => onOccasion(item.id)}
									size="sm"
								/>
							</li>
						))}
					</ul>
				</div>
			</div>

			{presets.length > 0 ? (
				<div className="rail mt-8 -mx-5 sm:-mx-10">
					<div
						className="rail-track"
						style={{ animationDuration: `${rolling.length * 7}s` }}
					>
						{[0, 1].map((copy) => (
							<ul key={copy} className="rail-group" aria-hidden={copy === 1}>
								{rolling.map((preset) => (
									<li key={preset.id}>
										<FeaturedCard preset={preset} />
									</li>
								))}
							</ul>
						))}
					</div>
				</div>
			) : (
				<p className="mx-auto max-w-[1600px] px-5 pt-8 text-small text-muted sm:px-10">
					Nothing for that today. Try another occasion.
				</p>
			)}
		</section>
	);
}
