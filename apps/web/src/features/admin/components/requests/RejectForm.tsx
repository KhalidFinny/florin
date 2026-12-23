import { useState } from "react";
import type { Order } from "../../api/types";
import { useRejectOrder } from "../../hooks/useAdminActions";
import { Button } from "../ui/Button";
import { Field, inputClass } from "../ui/Field";
import { ErrorNote } from "../ui/State";

export function RejectForm({ order }: { order: Order }) {
	const [open, setOpen] = useState(false);
	const [note, setNote] = useState("");
	const reject = useRejectOrder();

	if (!open) {
		return (
			<div className="border-t border-line pt-3">
				<Button variant="quiet" onClick={() => setOpen(true)}>
					Cannot make it
				</Button>
			</div>
		);
	}

	return (
		<div className="grid gap-3 border-t border-line pt-3">
			<Field
				id="reject-note"
				label="Why not"
				hint="The buyer sees this, so say what you can offer instead."
			>
				<textarea
					id="reject-note"
					value={note}
					onChange={(event) => setNote(event.target.value)}
					rows={3}
					maxLength={500}
					className={`${inputClass} py-2`}
					required
				/>
			</Field>
			{reject.error ? <ErrorNote message={reject.error.message} /> : null}
			<div className="flex flex-wrap gap-2">
				<Button
					variant="destructive"
					onClick={() =>
						reject.mutate({ ref: order.ref, staffNote: note.trim() })
					}
					disabled={note.trim().length === 0 || reject.isPending}
				>
					{reject.isPending ? "Refusing" : "Refuse this order"}
				</Button>
				<Button
					variant="quiet"
					onClick={() => setOpen(false)}
					disabled={reject.isPending}
				>
					Keep it open
				</Button>
			</div>
		</div>
	);
}
