import { queryOptions, useQueryClient } from "@tanstack/react-query";
import { getAdminOrder, getAdminOrders } from "./orders";
import { getAdminSession } from "./session";
import { getAdminOverview, getAdminSpecies } from "./shop";
import type { OrderStatus } from "./types";

export const adminSessionQuery = queryOptions({
	queryKey: ["admin", "session"],
	queryFn: () => getAdminSession(),
	staleTime: 5 * 60_000,
});

export const adminOverviewQuery = queryOptions({
	queryKey: ["admin", "overview"],
	queryFn: () => getAdminOverview(),
	staleTime: 10_000,
});

export const adminOrdersQuery = (status?: OrderStatus) =>
	queryOptions({
		queryKey: ["admin", "orders", status ?? "all"],
		queryFn: () => getAdminOrders({ data: { status } }),
		staleTime: 10_000,
	});

export const adminOrderQuery = (ref: string) =>
	queryOptions({
		queryKey: ["admin", "order", ref],
		queryFn: () => getAdminOrder({ data: { ref } }),
		staleTime: 10_000,
	});

export const adminSpeciesQuery = queryOptions({
	queryKey: ["admin", "species"],
	queryFn: () => getAdminSpecies(),
	staleTime: 10_000,
});

export function useAdminRefresh() {
	const queryClient = useQueryClient();
	return () => queryClient.invalidateQueries({ queryKey: ["admin"] });
}
