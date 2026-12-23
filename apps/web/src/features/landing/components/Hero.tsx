import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Bouquet3D, SHOP_TUNE } from "#/features/bouquet/components/Bouquet3D";
import type { Preset } from "#/shared/domain/catalogue";
import { buttonClass } from "#/shared/ui/Button";
import { OCCASIONS } from "../lib/occasions";
import { OccasionRail } from "./OccasionRail";
import { PresetMeta } from "./PresetChip";
import { PresetPicker } from "./PresetPicker";
import { ShopClosed } from "./ShopClosed";

type Props = {
	presets: Preset[];
	shown: Preset[];
	occasionId: string | null;
	onOccasion: (id: string) => void;
};

export function Hero({ presets, shown, occasionId, onOccasion }: Props) {
	const [index, setIndex] = useState(0);
	const active = shown[Math.min(index, shown.length - 1)] ?? presets[0];

	if (!active) return <ShopClosed />;

	const occasion = OCCASIONS.find((item) => item.id === occasionId);

	return (
		<section
			aria-label="Bouquets from this morning's stock"
			className="relative z-10 mx-auto grid min-h-[calc(100svh-4.9rem)] max-w-[1600px] content-center gap-3 grid-rows-[auto_auto_auto] lg:gap-10 px-5 pb-6 pt-4 sm:px-10 sm:pt-6"
		>
			<h1 className="hero-line relative z-10 text-center font-display text-green">
				Composed before you arrive.
			</h1>

			{/* The bouquet keeps the middle third; the rails live in the gutters either side. The
			    rails are out of flow on desktop, so the bouquet box owns this row's height. */}
			<div className="relative z-0 flex h-auto flex-col items-center lg:h-[clamp(17rem,44vh,29rem)]">
				<div className="min-h-[15rem] w-full max-w-[40rem] flex-1 sm:min-h-[19rem]">
					<Bouquet3D
						slots={active.slots}
						label={`${active.name}, ${active.slots.length} stems`}
						tune={SHOP_TUNE}
					/>
				</div>

				<div className="mt-4 w-full lg:absolute lg:inset-0 lg:mt-0">
					<OccasionRail active={occasionId} onSelect={onOccasion} />
				</div>
			</div>

			<div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
				{occasion ? (
					<p className="text-small text-muted">
						{shown.length} {shown.length === 1 ? "bunch" : "bunches"}.{" "}
						{occasion.phrase}.
					</p>
				) : null}
				<PresetPicker presets={shown} active={active} onSelect={setIndex} />
				<div className="flex items-baseline gap-2 border-line pl-5 sm:border-l">
					<PresetMeta preset={active} />
				</div>
				<Link to="/bouquet" className={buttonClass("loud", "md")}>
					Build your own
				</Link>
			</div>
		</section>
	);
}
