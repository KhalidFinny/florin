import { useState } from "react";
import { formatRupiah } from "#/shared/lib/format";
import {
	fromJakartaInput,
	nextHalfHour,
	toJakartaInput,
} from "#/shared/lib/shop-time";
import type { Order } from "../../api/types";
import { useConfirmOrder } from "../../hooks/useAdminActions";
import { Button } from "../ui/Button";
import { Field, inputClass } from "../ui/Field";
import { ErrorNote } from "../ui/State";
import { RejectForm } from "./RejectForm";

export function ConfirmForm({ order }: { order: Order }) {
	const [price, setPrice] = useState(String(order.estimate));
	// A buyer who chose a window already said when they can come, so start from it.
	const [readyAt, setReadyAt] = useState(() =>
		toJakartaInput(
			order.pickupFrom ?? nextHalfHour(Date.now() + 2 * 3_600_000),
		),
	);
	const [note, setNote] = useState("");
	const confirm = useConfirmOrder();

	const finalPrice = Number(price.replace(/\D/g, ""));
	const readyAtMs = fromJakartaInput(readyAt);
	const valid =
		Number.isFinite(finalPrice) && finalPrice > 0 && Number.isFinite(readyAtMs);

	return (
		<form
			onSubmit={(event) => {
				event.preventDefault();
				if (!valid) return;
				confirm.mutate({
					ref: order.ref,
					finalPrice,
					readyAt: readyAtMs,
					staffNote: note.trim() || undefined,
				});
			}}
			className="grid gap-4 border-t border-line p-4"
		>
			<div className="grid gap-3 sm:grid-cols-2">
				<Field
					id="final-price"
					label="Final price"
					hint={`Shown as ${formatRupiah(Number.isFinite(finalPrice) ? finalPrice : 0)}`}
				>
					<input
						id="final-price"
						value={price}
						onChange={(event) => setPrice(event.target.value)}
						inputMode="numeric"
						className={inputClass}
						suppressHydrationWarning
						required
					/>
				</Field>
				<Field
					id="ready-at"
					label="Ready at, Jakarta time"
					hint="Two hours from now at the earliest."
				>
					<input
						id="ready-at"
						type="datetime-local"
						value={readyAt}
						onChange={(event) => setReadyAt(event.target.value)}
						className={inputClass}
						suppressHydrationWarning
						required
					/>
				</Field>
			</div>

			<Field
				id="buyer-note"
				label="Note to the buyer"
				hint="Optional. Only used if you need to explain something."
			>
				<input
					id="buyer-note"
					value={note}
					onChange={(event) => setNote(event.target.value)}
					className={inputClass}
					maxLength={500}
				/>
			</Field>

			{confirm.error ? <ErrorNote message={confirm.error.message} /> : null}

			<div className="flex flex-wrap gap-2">
				<Button type="submit" disabled={!valid || confirm.isPending}>
					{confirm.isPending ? "Confirming" : "Confirm and send price"}
				</Button>
			</div>

			<RejectForm order={order} />
		</form>
	);
}
