import type { UseQueryResult } from "@tanstack/react-query";
import { formatShopClock, formatWindow } from "#/shared/lib/shop-time";
import type { OrderRow } from "../../api/types";
import { Panel, PanelHead } from "../ui/Panel";
import { Empty, ErrorNote, Loading } from "../ui/State";
import { StatusChip } from "../ui/StatusChip";
import type { RequestFilter } from "../views/RequestsView";

const FILTERS: { id: RequestFilter; label: string }[] = [
	{ id: "all", label: "All" },
	{ id: "requested", label: "New" },
	{ id: "confirmed", label: "Confirmed" },
	{ id: "ready", label: "Ready" },
];

export function RequestList({
	orders,
	filter,
	onFilter,
	current,
	onSelect,
}: {
	orders: UseQueryResult<OrderRow[], Error>;
	filter: RequestFilter;
	onFilter: (filter: RequestFilter) => void;
	current?: string;
	onSelect: (ref: string) => void;
}) {
	return (
		<Panel>
			<PanelHead
				title="Requests"
				note={orders.data ? String(orders.data.length) : undefined}
			/>
			<div className="flex flex-wrap gap-1.5 border-b border-line px-3 py-2">
				{FILTERS.map((item) => (
					<button
						key={item.id}
						type="button"
						onClick={() => onFilter(item.id)}
						aria-pressed={filter === item.id}
						className={`min-h-11 rounded-full px-3.5 text-inst-footnote font-semibold transition-colors ${
							filter === item.id
								? "bg-forest text-cream"
								: "bg-inst-fill text-muted hover:text-ink"
						}`}
					>
						{item.label}
					</button>
				))}
			</div>

			{orders.isPending ? (
				<Loading label="Reading the queue" />
			) : orders.error ? (
				<ErrorNote message={orders.error.message} />
			) : orders.data.length === 0 ? (
				<Empty
					title={
						filter === "all" ? "Nothing has come in" : "Nothing in this filter"
					}
					note={
						filter === "all"
							? "A bouquet lands here the moment a buyer sends it."
							: "Try All to see every order the shop has taken."
					}
				/>
			) : (
				<ul className="max-h-[38svh] overflow-auto lg:max-h-[calc(100svh-13rem)]">
					{orders.data.map((order) => (
						<li key={order.ref}>
							<button
								type="button"
								onClick={() => onSelect(order.ref)}
								aria-current={order.ref === current ? "true" : undefined}
								className={`flex min-h-14 w-full items-center gap-3 border-b border-line px-4 py-2 text-left transition-colors last:border-0 ${
									order.ref === current
										? "bg-inst-tint"
										: "hover:bg-inst-ground"
								}`}
							>
								<span className="min-w-0 flex-1">
									<span className="flex items-center gap-2">
										<span className="truncate text-inst-body text-ink">
											{order.buyerName}
										</span>
										{order.afterHours ? (
											<span className="shrink-0 rounded-full bg-inst-fill px-2 py-0.5 text-[0.6875rem] font-semibold text-muted">
												overnight
											</span>
										) : null}
									</span>
									<span className="block text-inst-footnote text-muted">
										{order.slots} stems, {order.fulfilment}
										{order.afterHours
											? ` · arrived ${formatShopClock(order.createdAt)}, shop shut`
											: ""}
									</span>
									{order.pickupFrom && order.pickupTo ? (
										<span className="block text-inst-footnote text-muted">
											Wants {formatWindow(order.pickupFrom, order.pickupTo)}
											{order.heldUntil ? " · stems held" : ""}
										</span>
									) : null}
								</span>
								<StatusChip status={order.status} />
							</button>
						</li>
					))}
				</ul>
			)}
		</Panel>
	);
}
