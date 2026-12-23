import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { adminOrderQuery, adminOrdersQuery } from "../../api/queries";
import type { OrderStatus } from "../../api/types";
import { RequestDetail } from "../requests/RequestDetail";
import { RequestList } from "../requests/RequestList";
import { Panel } from "../ui/Panel";
import { Empty, ErrorNote, Loading } from "../ui/State";

export type RequestFilter = "all" | OrderStatus;

export function RequestsView({ selectedRef }: { selectedRef?: string }) {
	const navigate = useNavigate();
	const [filter, setFilter] = useState<RequestFilter>("all");

	const orders = useQuery(
		adminOrdersQuery(filter === "all" ? undefined : filter),
	);
	const current = selectedRef ?? orders.data?.[0]?.ref;
	const detail = useQuery({
		...adminOrderQuery(current ?? "none"),
		enabled: Boolean(current),
	});

	return (
		<div className="grid gap-4 lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start">
			<RequestList
				orders={orders}
				filter={filter}
				onFilter={setFilter}
				current={current}
				onSelect={(ref) =>
					navigate({ to: "/admin", search: { view: "requests", ref } })
				}
			/>

			<Panel>
				{!current ? (
					<Empty
						title="No order selected"
						note="Pick a request on the left to see the bouquet and confirm it."
					/>
				) : detail.isPending ? (
					<Loading label="Reading the order" />
				) : detail.error ? (
					<ErrorNote message={detail.error.message} />
				) : (
					<RequestDetail order={detail.data} />
				)}
			</Panel>
		</div>
	);
}
