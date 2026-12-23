import { Bouquet } from "#/features/bouquet/components/Bouquet";
import { formatRupiah } from "#/shared/lib/format";
import { formatWhen } from "#/shared/lib/shop-time";
import type { Order } from "../../api/types";
import { StatusChip } from "../ui/StatusChip";
import { ConfirmForm } from "./ConfirmForm";
import { OrderPhoto } from "./OrderPhoto";
import { ProgressPanel } from "./ProgressPanel";

export function RequestDetail({ order }: { order: Order }) {
	return (
		<>
			<div className="flex flex-wrap items-start gap-3 border-b border-line p-4">
				<div className="min-w-0 flex-1">
					<h2 className="text-inst-title-2 text-ink">{order.buyerName}</h2>
					<p className="mt-1 text-inst-footnote text-muted">
						<a
							href={`tel:${order.phone}`}
							className="text-forest underline decoration-line underline-offset-2"
						>
							{order.phone}
						</a>
						{", "}
						{order.fulfilment === "pickup" ? "Pickup" : "Delivery"}
						{", asked "}
						{formatWhen(order.createdAt)}
					</p>
				</div>
				<StatusChip status={order.status} />
			</div>

			<div className="grid gap-4 p-4 lg:grid-cols-[minmax(0,280px)_minmax(0,1fr)]">
				<div className="rounded-full bg-lemon-soft p-3">
					<Bouquet
						slots={order.slots}
						label={`The bouquet for ${order.buyerName}`}
					/>
				</div>

				<div className="grid content-start gap-3">
					{order.note ? (
						<blockquote className="rounded-full bg-inst-ground px-3 py-2 text-inst-body text-ink">
							{order.note}
						</blockquote>
					) : null}

					<dl className="grid gap-2 text-inst-body">
						{order.lines.map((line) => (
							<div
								key={line.id}
								className="flex items-baseline gap-3 border-b border-line pb-2 last:border-0"
							>
								<dt className="flex-1 text-muted">
									{line.speciesName}, {line.stems} stems
								</dt>
								<dd className="shrink-0 tabular-nums text-ink">
									{formatRupiah(line.amount)}
								</dd>
							</div>
						))}
						<div className="flex items-baseline gap-3 pt-1">
							<dt className="flex-1 font-semibold text-ink">Estimate sent</dt>
							<dd className="shrink-0 text-inst-headline tabular-nums text-ink">
								{formatRupiah(order.estimate)}
							</dd>
						</div>
					</dl>
				</div>
			</div>

			{order.status === "requested" ? (
				<ConfirmForm key={order.ref} order={order} />
			) : (
				<>
					<ProgressPanel key={order.ref} order={order} />
					{order.status === "confirmed" || order.status === "ready" ? (
						<OrderPhoto order={order} />
					) : null}
				</>
			)}
		</>
	);
}
