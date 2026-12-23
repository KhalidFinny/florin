import { useQuery } from "@tanstack/react-query";
import { formatRupiah } from "#/shared/lib/format";
import { formatWhen } from "#/shared/lib/shop-time";
import { adminOrdersQuery, adminOverviewQuery } from "../../api/queries";
import { COMMITTED_STATUSES } from "../../lib/order-flow";
import { RevenueChart } from "../money/RevenueChart";
import { SummaryFact } from "../money/SummaryFact";
import { Panel, PanelHead } from "../ui/Panel";
import { Stat } from "../ui/Stat";
import { Empty, ErrorNote, Loading } from "../ui/State";

const RECENT = 8;

export function MoneyView() {
	const overview = useQuery(adminOverviewQuery);
	const orders = useQuery(adminOrdersQuery());

	if (overview.isPending) return <Loading label="Adding up the takings" />;
	if (overview.error) return <ErrorNote message={overview.error.message} />;

	const { money, pending, stock, days } = overview.data;
	const takings = (orders.data ?? [])
		.filter((order) => COMMITTED_STATUSES.includes(order.status))
		.slice(0, RECENT);
	const peak = Math.max(...days.map((day) => day.revenue), 1);
	const fortnight = days.reduce((sum, day) => sum + day.revenue, 0);
	const anything = money.all.orders > 0;

	return (
		<div className="grid gap-4">
			<div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
				<Stat
					label="Today"
					value={formatRupiah(money.today.revenue)}
					note={`${money.today.orders} orders`}
				/>
				<Stat
					label="Last 7 days"
					value={formatRupiah(money.week.revenue)}
					note={`${money.week.orders} orders`}
				/>
				<Stat
					label="Last 30 days"
					value={formatRupiah(money.month.revenue)}
					note={`${money.month.orders} orders`}
				/>
				<Stat
					label="All time"
					value={formatRupiah(money.all.revenue)}
					note={`${money.all.orders} orders`}
				/>
			</div>

			<Panel>
				<PanelHead
					title="Last 14 days"
					note={anything ? formatRupiah(fortnight) : undefined}
				/>
				{anything ? (
					<RevenueChart days={days} peak={peak} />
				) : (
					<Empty
						title="No takings yet"
						note="A bar appears for each day once the first order is confirmed."
					/>
				)}
			</Panel>

			<div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
				<Panel>
					<PanelHead title="What it adds up to" />
					<dl className="grid gap-0">
						<SummaryFact
							label="Average order"
							value={formatRupiah(money.average)}
						/>
						<SummaryFact
							label="Outstanding requests"
							value={formatRupiah(pending.value)}
							note={`${pending.count} not confirmed`}
						/>
						<SummaryFact
							label="Stock on the shelf"
							value={formatRupiah(stock.value)}
							note={`${stock.species} species`}
						/>
					</dl>
				</Panel>

				<Panel>
					<PanelHead title="Recent takings" />
					{orders.isPending ? (
						<Loading label="Reading orders" />
					) : orders.error ? (
						<ErrorNote message={orders.error.message} />
					) : takings.length === 0 ? (
						<Empty
							title="Nothing confirmed yet"
							note="Orders show here once you confirm a price."
						/>
					) : (
						<ul>
							{takings.map((order) => (
								<li
									key={order.ref}
									className="flex min-h-12 items-center gap-3 border-b border-line px-4 py-2 last:border-0"
								>
									<span className="min-w-0 flex-1">
										<span className="block truncate text-inst-body text-ink">
											{order.buyerName}
										</span>
										<span className="block text-inst-footnote text-muted">
											{order.ref}, {formatWhen(order.createdAt)}
										</span>
									</span>
									<span className="shrink-0 text-inst-body tabular-nums text-ink">
										{formatRupiah(order.finalPrice ?? order.estimate)}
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
