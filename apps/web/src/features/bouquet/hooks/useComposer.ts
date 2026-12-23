import { useMemo, useState } from "react";
import type { ShopState, Slot, Species } from "#/shared/domain/catalogue";
import { type OrderReceipt, placeOrder } from "../api/orders";
import type { StepId } from "../components/ComposeStage";
import type { Material } from "../lib/materials";
import { EXTRAS, findMaterial, PAPERS, RIBBONS } from "../lib/materials";

export type Counts = Record<string, number>;
export type Fulfilment = "pickup" | "delivery";

export type Details = {
	buyerName: string;
	phone: string;
	note: string;
	fulfilment: Fulfilment;
};

const EMPTY: Details = {
	buyerName: "",
	phone: "",
	note: "",
	fulfilment: "pickup",
};

/** A bunch species bills in whole bunches; a stem species bills per stem. */
function unitsFor(item: Species, stems: number): number {
	return item.unitType === "bunch"
		? Math.ceil(stems / item.stemsPerUnit)
		: stems;
}

export function useComposer(species: Species[], shop: ShopState) {
	const [counts, setCounts] = useState<Counts>({});
	const [details, setDetails] = useState<Details>(EMPTY);
	const [windowFrom, setWindowFrom] = useState<number | null>(
		shop.windows[0]?.from ?? null,
	);
	const [pending, setPending] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
	const [step, setStep] = useState<StepId>("flowers");
	const [reached, setReached] = useState(0);
	const [paper, setPaper] = useState<Material | null>(null);
	const [ribbon, setRibbon] = useState<Material | null>(null);
	const [extra, setExtra] = useState<Material | null>(null);
	const [over, setOver] = useState(false);

	function go(next: StepId) {
		setStep(next);
		setReached((current) => Math.max(current, stepIndex(next)));
	}

	const slots = useMemo<Slot[]>(() => {
		const list: Slot[] = [];
		for (const item of species) {
			const count = counts[item.id] ?? 0;
			for (let index = 0; index < count; index++) {
				list.push({
					speciesId: item.id,
					color: item.colors[index % item.colors.length] ?? "#FFF8F4",
				});
			}
		}
		return list;
	}, [counts, species]);

	const estimate = useMemo(
		() =>
			species.reduce((total, item) => {
				const count = counts[item.id] ?? 0;
				return total + unitsFor(item, count) * item.pricePerUnit;
			}, 0) + (extra?.price ?? 0),
		[counts, species, extra],
	);

	const shortage = useMemo(
		() =>
			species
				.map((item) => {
					const count = counts[item.id] ?? 0;
					const units = unitsFor(item, count);
					return { name: item.name, over: units - item.sellable };
				})
				.filter((entry) => entry.over > 0),
		[counts, species],
	);

	function add(item: Species, delta: number) {
		setReceipt(null);
		setCounts((current) => {
			const next = Math.max(0, (current[item.id] ?? 0) + delta);
			return { ...current, [item.id]: next };
		});
	}

	function setField<K extends keyof Details>(key: K, value: Details[K]) {
		setDetails((current) => ({ ...current, [key]: value }));
	}

	/** A card dragged out of the drawer and dropped on the stage: a stem, or a material. */
	function dropOnStage(id: string) {
		setOver(false);
		if (step === "flowers") {
			const item = species.find((entry) => entry.id === id);
			if (item) add(item, 1);
			return;
		}
		if (step === "details") return;
		const material = findMaterial(
			step === "wrap" ? PAPERS : step === "ribbon" ? RIBBONS : EXTRAS,
			id,
		);
		if (!material) return;
		if (step === "wrap") setPaper(material);
		else if (step === "ribbon") setRibbon(material);
		else setExtra(material);
	}

	const chosen =
		shop.windows.find((window) => window.from === windowFrom) ??
		shop.windows[0];

	const canSubmit =
		slots.length > 0 &&
		shortage.length === 0 &&
		Boolean(chosen) &&
		details.buyerName.trim().length > 0 &&
		details.phone.trim().length >= 6 &&
		!pending;

	async function submit() {
		if (!canSubmit || !chosen) return;
		setPending(true);
		setError(null);
		try {
			const result = await placeOrder({
				data: {
					buyerName: details.buyerName.trim(),
					phone: details.phone.trim(),
					note: materialsNote(details.note, paper, ribbon, extra),
					fulfilment: details.fulfilment,
					slots,
					pickupFrom: chosen.from,
				},
			});
			setReceipt(result);
			setCounts({});
			setDetails(EMPTY);
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : "Could not send it");
		} finally {
			setPending(false);
		}
	}

	return {
		step,
		reached,
		go,
		paper,
		setPaper,
		ribbon,
		setRibbon,
		extra,
		setExtra,
		over,
		setOver,
		dropOnStage,
		counts,
		slots,
		details,
		estimate,
		shortage,
		pending,
		error,
		receipt,
		canSubmit,
		chosen,
		windowFrom,
		setWindowFrom,
		add,
		setField,
		submit,
		reset: () => {
			setReceipt(null);
			go("flowers");
		},
	};
}

const STEP_ORDER: StepId[] = ["flowers", "wrap", "ribbon", "extras", "details"];

function stepIndex(step: StepId): number {
	return STEP_ORDER.indexOf(step);
}

/** The wrap, ribbon and extras ride along in the note until the order table carries them. */
function materialsNote(
	note: string,
	paper: Material | null,
	ribbon: Material | null,
	extra: Material | null,
): string | undefined {
	const parts = [
		paper ? `${paper.name} wrap` : null,
		ribbon ? `${ribbon.name} ribbon` : null,
		extra && extra.price !== 0 ? extra.name : null,
	].filter((part): part is string => Boolean(part));

	const body = [note.trim(), parts.join(", ")].filter(Boolean).join(". ");
	return body || undefined;
}
