import { formatRupiah } from "#/shared/lib/format";
import { formatWhen } from "#/shared/lib/shop-time";
import type { Order } from "../../api/types";
import { useAdvanceOrder } from "../../hooks/useAdminActions";
import { nextSteps } from "../../lib/order-flow";
import { Button } from "../ui/Button";
import { ErrorNote } from "../ui/State";

export function ProgressPanel({ order }: { order: Order }) {
	const advance = useAdvanceOrder();
	const steps = nextSteps(order);

	return (
		<div className="grid gap-3 border-t border-line p-4">
			<dl className="grid gap-2 text-inst-body sm:grid-cols-2">
				<div className="flex items-baseline gap-2">
					<dt className="text-muted">Final price</dt>
					<dd className="tabular-nums text-ink">
						{order.finalPrice === null
							? "Not set"
							: formatRupiah(order.finalPrice)}
					</dd>
				</div>
				<div className="flex items-baseline gap-2">
					<dt className="text-muted">Ready</dt>
					<dd className="tabular-nums text-ink">
						{order.readyAt === null ? "Not set" : formatWhen(order.readyAt)}
					</dd>
				</div>
			</dl>

			{order.staffNote ? (
				<p className="rounded-full bg-inst-ground px-3 py-2 text-inst-footnote text-muted">
					{order.staffNote}
				</p>
			) : null}

			{advance.error ? <ErrorNote message={advance.error.message} /> : null}

			{steps.length > 0 ? (
				<div className="flex flex-wrap gap-2">
					{steps.map((step) => (
						<Button
							key={step.status}
							onClick={() =>
								advance.mutate({ ref: order.ref, status: step.status })
							}
							disabled={advance.isPending}
						>
							{advance.isPending ? "Saving" : step.label}
						</Button>
					))}
				</div>
			) : (
				<p className="text-inst-footnote text-muted">
					{order.status === "collected" || order.status === "delivered"
						? "Handed over. Nothing left to do."
						: "This order is closed."}
				</p>
			)}
		</div>
	);
}
