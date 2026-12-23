import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { formatRupiah } from "#/shared/lib/format";
import { adminOrdersQuery, adminOverviewQuery } from "../../api/queries";
import { Panel, PanelHead } from "../ui/Panel";
import { Stat } from "../ui/Stat";
import { Empty, ErrorNote, Loading } from "../ui/State";

export function OverviewView() {
	const navigate = useNavigate();
	const overview = useQuery(adminOverviewQuery);
	const waiting = useQuery(adminOrdersQuery("requested"));

	if (overview.isPending) return <Loading label="Reading the shop" />;
	if (overview.error) return <ErrorNote message={overview.error.message} />;

	const { money, pending, statusCounts, stock } = overview.data;

	return (
		<div className="grid gap-4">
			<div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
				<Stat
					label="Needs confirming"
					value={String(pending.count)}
					note={
						pending.count > 0
							? `${formatRupiah(pending.value)} estimated`
							: "Nothing waiting"
					}
					tone={pending.count > 0 ? "warn" : "plain"}
				/>
				<Stat
					label="Today"
					value={formatRupiah(money.today.revenue)}
					note={`${money.today.orders} ${money.today.orders === 1 ? "order" : "orders"} confirmed`}
				/>
				<Stat
					label="Ready to hand over"
					value={String(statusCounts.ready)}
					note={
						statusCounts.ready > 0
							? "Waiting for the buyer"
							: "Nothing on the bench"
					}
				/>
				<Stat
					label="Running low"
					value={String(stock.low.length)}
					note={
						stock.low.length > 0
							? "Three or fewer left"
							: "Every species is stocked"
					}
					tone={stock.low.length > 0 ? "warn" : "plain"}
				/>
			</div>

			<div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-start">
				<Panel>
					<PanelHead
						title="Waiting on you"
						note={pending.count > 0 ? `${pending.count} new` : undefined}
					/>
					{waiting.isPending ? (
						<Loading label="Reading requests" />
					) : waiting.error ? (
						<ErrorNote message={waiting.error.message} />
					) : waiting.data.length === 0 ? (
						<Empty
							title="Nothing has come in"
							note="A bouquet lands here the moment a buyer sends it."
						/>
					) : (
						<ul>
							{waiting.data.map((order) => (
								<li key={order.ref}>
									<button
										type="button"
										onClick={() =>
											navigate({
												to: "/admin",
												search: { view: "requests", ref: order.ref },
											})
										}
										className="flex min-h-14 w-full items-center gap-3 border-b border-line px-4 py-2 text-left transition-colors last:border-0 hover:bg-inst-ground"
									>
										<span className="min-w-0 flex-1">
											<span className="block truncate text-inst-body text-ink">
												{order.buyerName}
											</span>
											<span className="block text-inst-footnote text-muted">
												{order.slots} stems, {order.fulfilment}
											</span>
										</span>
										<span className="shrink-0 text-inst-footnote tabular-nums text-ink">
											{formatRupiah(order.estimate)}
										</span>
									</button>
								</li>
							))}
						</ul>
					)}
				</Panel>

				<Panel>
					<PanelHead
						title="Running low"
						note={
							stock.low.length > 0 ? `${stock.low.length} species` : undefined
						}
					/>
					{stock.low.length === 0 ? (
						<Empty
							title="Stock is fine"
							note="No species is down to three units or fewer."
						/>
					) : (
						<ul>
							{stock.low.map((item) => (
								<li
									key={item.id}
									className="flex min-h-12 items-center gap-3 border-b border-line px-4 py-2 last:border-0"
								>
									<span className="min-w-0 flex-1 truncate text-inst-body text-ink">
										{item.name}
									</span>
									<span className="shrink-0 text-inst-footnote tabular-nums text-inst-warn-ink">
										{item.unitsInStock}{" "}
										{item.unitType === "bunch" ? "bunches" : "stems"} left
									</span>
								</li>
							))}
						</ul>
					)}
				</Panel>
			</div>
		</div>
	);
}
