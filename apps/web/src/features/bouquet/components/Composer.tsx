import { Link } from "@tanstack/react-router";
import type { ShopState, Species } from "#/shared/domain/catalogue";
import { formatRupiah } from "#/shared/lib/format";
import { formatWindow } from "#/shared/lib/shop-time";
import { ButtonLink } from "#/shared/ui/Button";
import { useComposer } from "../hooks/useComposer";
import { EXTRAS, PAPERS, RIBBONS } from "../lib/materials";
import { ComposerForm } from "./ComposerForm";
import { ComposeStage, STEPS, type StepId } from "./ComposeStage";
import { FlowerList } from "./FlowerList";
import { MaterialList } from "./MaterialList";

const HEAD: Record<StepId, string> = {
	flowers: "Flowers in stock",
	wrap: "Wrapping paper",
	ribbon: "Ribbon",
	extras: "A little extra",
	details: "Who and when",
};

const NEXT: Record<StepId, string | null> = {
	flowers: "Wrap it",
	wrap: "Tie it",
	ribbon: "Add an extra",
	extras: "Continue",
	details: null,
};

export function Composer({
	species,
	shop,
}: {
	species: Species[];
	shop: ShopState;
}) {
	const composer = useComposer(species, shop);
	const { counts, slots, estimate, shortage, receipt, step, reached } =
		composer;

	if (receipt) {
		return (
			<div className="mx-auto max-w-[46rem] px-5 py-20 sm:px-10">
				<p className="text-[0.75rem] font-medium uppercase tracking-[0.08em] text-teal">
					{receipt.afterHours ? "Held until we open" : "Sent"}
				</p>
				<h1 className="mt-3 font-serif text-[clamp(1.75rem,4vw,2.75rem)] leading-[1.05] tracking-[-0.03em] text-green">
					{receipt.afterHours ? "Held for you." : "The florist has it."}
				</h1>
				<p className="mt-4 max-w-[48ch] text-[0.9375rem] leading-relaxed text-muted">
					Your stems are set aside and your reference is{" "}
					<strong className="text-ink">{receipt.ref}</strong>. Collect{" "}
					{formatWindow(receipt.pickupFrom, receipt.pickupTo)}. The estimate is{" "}
					{formatRupiah(receipt.estimate)}; the florist confirms the final price
					before anything is cut.
				</p>
				<div className="mt-8 flex flex-wrap items-center gap-3">
					<Link
						to="/order/$ref"
						params={{ ref: receipt.ref }}
						search={{ token: receipt.accessToken }}
						className="inline-flex min-h-12 items-center justify-center rounded-full border border-green bg-green px-6 text-paper transition-colors hover:border-terra hover:bg-terra"
					>
						Track this order
					</Link>
					<ButtonLink href="/" variant="outline">
						Back to the shop
					</ButtonLink>
				</div>
			</div>
		);
	}

	const onDetails = step === "details";
	const guarded =
		(step === "wrap" && !composer.paper) ||
		(step === "ribbon" && !composer.ribbon);

	return (
		<div className="mx-auto max-w-[1600px] px-5 pb-16 sm:px-10">
			<div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start lg:gap-14">
				<section
					aria-label="Bouquet stage"
					onDragOver={(event) => {
						event.preventDefault();
						composer.setOver(true);
					}}
					onDragLeave={() => composer.setOver(false)}
					onDrop={(event) => {
						event.preventDefault();
						composer.dropOnStage(event.dataTransfer.getData("text/plain"));
					}}
					className={`rounded-lg transition-colors ${composer.over ? "bg-green-tint/60" : ""}`}
				>
					<ComposeStage
						slots={slots}
						step={step}
						reached={reached}
						onStep={composer.go}
						paper={composer.paper}
						ribbonColor={composer.ribbon?.color}
					/>
				</section>

				<aside
					className={`flex flex-col gap-3 border border-line bg-card p-3 ${
						onDetails ? "" : "h-[min(88svh,46rem)]"
					}`}
				>
					<div className="flex shrink-0 items-baseline justify-between gap-2">
						<p className="text-[0.6875rem] font-medium uppercase tracking-[0.1em] text-muted">
							{HEAD[step]}
						</p>
						{onDetails ? null : (
							<span className="text-[0.6875rem] text-muted">scroll</span>
						)}
					</div>

					<div className="min-h-0 flex-1 overflow-y-auto pr-1">
						{step === "flowers" ? (
							<FlowerList
								species={species}
								counts={counts}
								onPick={(item) => composer.add(item, 1)}
							/>
						) : step === "wrap" ? (
							<MaterialList
								items={PAPERS}
								selected={composer.paper?.id ?? null}
								onPick={(item) => composer.setPaper(item)}
							/>
						) : step === "ribbon" ? (
							<MaterialList
								items={RIBBONS}
								selected={composer.ribbon?.id ?? null}
								onPick={(item) => composer.setRibbon(item)}
							/>
						) : step === "extras" ? (
							<MaterialList
								items={EXTRAS}
								selected={composer.extra?.id ?? null}
								onPick={(item) => composer.setExtra(item)}
							/>
						) : (
							<ComposerForm
								details={composer.details}
								onField={composer.setField}
								shop={shop}
								windows={shop.windows}
								chosen={composer.chosen}
								onWindow={composer.setWindowFrom}
								canSubmit={composer.canSubmit}
								pending={composer.pending}
								error={composer.error}
								onSubmit={composer.submit}
							/>
						)}
					</div>

					<div className="flex shrink-0 items-baseline justify-between gap-2 border-t border-line pt-3">
						<span className="text-[0.75rem] text-muted">
							{slots.length} {slots.length === 1 ? "stem" : "stems"}
							{composer.paper ? `, ${composer.paper.name.toLowerCase()}` : ""}
						</span>
						<span className="font-serif text-[1.125rem] tabular-nums text-green">
							{formatRupiah(estimate)}
						</span>
					</div>

					{NEXT[step] ? (
						<button
							type="button"
							onClick={() =>
								composer.go(STEPS[STEPS.findIndex((s) => s.id === step) + 1].id)
							}
							disabled={slots.length === 0 || shortage.length > 0 || guarded}
							className="min-h-11 shrink-0 rounded-full bg-terra px-5 text-[0.875rem] font-medium text-paper transition-opacity disabled:opacity-40"
						>
							{NEXT[step]}
						</button>
					) : null}

					{shortage.length > 0 ? (
						<p role="alert" className="shrink-0 text-[0.75rem] text-terra">
							The shop is short of{" "}
							{shortage.map((entry) => entry.name).join(", ")}.
						</p>
					) : null}
				</aside>
			</div>

			<p className="mt-6 max-w-[52ch] text-[0.75rem] leading-relaxed text-muted">
				A design preview, not a photograph. The florist matches this look with
				the stems that are freshest that morning.
			</p>
		</div>
	);
}
