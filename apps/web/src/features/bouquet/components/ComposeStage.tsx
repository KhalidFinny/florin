import type { Slot } from "#/shared/domain/catalogue";
import { type Material, materialSurface } from "../lib/materials";
import { Bouquet3D, SHOP_TUNE } from "./Bouquet3D";

// A fresh object here would remount the scene on every render, which is what emptied the
// stage when the step changed. One shared tuning object keeps the bunch alive.
const COMPOSE_TUNE = { ...SHOP_TUNE, vase: false, ground: false, pad: 0.74 };

export const STEPS = [
	{ id: "flowers", label: "Flowers" },
	{ id: "wrap", label: "Wrap" },
	{ id: "ribbon", label: "Ribbon" },
	{ id: "extras", label: "Extras" },
	{ id: "details", label: "Details" },
] as const;

export type StepId = (typeof STEPS)[number]["id"];

/** The floating bunch, with the step markers along the top and no pot under it. */
export function ComposeStage({
	slots,
	step,
	reached,
	onStep,
	paper,
	ribbonColor,
}: {
	slots: Slot[];
	step: StepId;
	reached: number;
	onStep: (step: StepId) => void;
	paper: Material | null;
	ribbonColor?: string;
}) {
	return (
		<div className="relative min-h-[22rem] lg:min-h-[32rem]">
			<ol
				aria-label="Build steps"
				className="absolute inset-x-0 top-3 z-10 mx-auto flex w-fit justify-center gap-2 rounded-full bg-paper p-1.5"
			>
				{STEPS.map((item, index) => {
					const active = item.id === step;
					const done = index < reached;
					return (
						<li key={item.id}>
							<button
								type="button"
								onClick={() => (done || active ? onStep(item.id) : undefined)}
								aria-current={active ? "step" : undefined}
								aria-label={`${index + 1}. ${item.label}`}
								disabled={!done && !active}
								className={`grid h-7 w-7 place-items-center rounded-full text-[0.75rem] font-medium transition-colors ${
									active
										? "bg-terra text-paper"
										: done
											? "bg-green-tint text-green"
											: "bg-card text-muted ring-1 ring-line"
								} disabled:cursor-not-allowed`}
							>
								{index + 1}
							</button>
						</li>
					);
				})}
			</ol>

			<div data-bouquet-host className="absolute inset-0">
				<Bouquet3D
					slots={slots}
					label={
						slots.length
							? `${slots.length} stems composed so far`
							: "Nothing picked yet"
					}
					tune={COMPOSE_TUNE}
				/>
			</div>

			{/* The paper cone, over the stems, so the lower half of them is wrapped away. */}
			{paper ? (
				<span
					aria-hidden="true"
					className="absolute bottom-[15%] left-1/2 h-[23%] w-[20%] -translate-x-1/2 shadow-[0_16px_22px_-16px_rgba(86,71,64,.4)]"
					style={{
						...materialSurface(paper),
						clipPath: "polygon(0 0, 100% 0, 62% 100%, 38% 100%)",
					}}
				/>
			) : null}

			{ribbonColor ? (
				<span
					aria-hidden="true"
					className="absolute bottom-[26%] left-1/2 h-1.5 w-[13%] -translate-x-1/2 rounded-full"
					style={{ backgroundColor: ribbonColor }}
				/>
			) : null}

			{slots.length === 0 ? (
				<p className="absolute inset-x-0 bottom-[14%] text-center text-[0.75rem] text-muted">
					Drag a flower in from the right
				</p>
			) : null}
		</div>
	);
}
