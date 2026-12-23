import { createServerFn } from "@tanstack/react-start";
import { callAdmin } from "./client";
import type { Order, OrderRow, OrderStatus } from "./types";

export const getAdminOrders = createServerFn({ method: "GET" })
	.validator((data: { status?: OrderStatus }) => data)
	.handler(async ({ data }): Promise<OrderRow[]> => {
		const query = data.status ? `?status=${data.status}` : "";
		return callAdmin<OrderRow[]>(`/orders${query}`);
	});

export const getAdminOrder = createServerFn({ method: "GET" })
	.validator((data: { ref: string }) => data)
	.handler(
		async ({ data }): Promise<Order> =>
			callAdmin<Order>(`/orders/${encodeURIComponent(data.ref)}`),
	);

export const confirmOrder = createServerFn({ method: "POST" })
	.validator(
		(data: {
			ref: string;
			finalPrice: number;
			readyAt: number;
			staffNote?: string;
		}) => data,
	)
	.handler(async ({ data }) =>
		callAdmin<{ ref: string; status: "confirmed" }>(
			`/orders/${encodeURIComponent(data.ref)}/confirm`,
			{
				method: "POST",
				body: JSON.stringify({
					finalPrice: data.finalPrice,
					readyAt: data.readyAt,
					staffNote: data.staffNote,
				}),
			},
		),
	);

export const rejectOrder = createServerFn({ method: "POST" })
	.validator(
		(data: { ref: string; staffNote: string; substituteSpeciesId?: string }) =>
			data,
	)
	.handler(async ({ data }) =>
		callAdmin<{ ref: string; status: "rejected" }>(
			`/orders/${encodeURIComponent(data.ref)}/reject`,
			{
				method: "POST",
				body: JSON.stringify({
					staffNote: data.staffNote,
					substituteSpeciesId: data.substituteSpeciesId,
				}),
			},
		),
	);

export const setOrderStatus = createServerFn({ method: "POST" })
	.validator(
		(data: {
			ref: string;
			status: "ready" | "collected" | "delivered" | "cancelled";
			staffNote?: string;
		}) => data,
	)
	.handler(async ({ data }) =>
		callAdmin<{ ref: string; status: OrderStatus }>(
			`/orders/${encodeURIComponent(data.ref)}/status`,
			{
				method: "POST",
				body: JSON.stringify({
					status: data.status,
					staffNote: data.staffNote,
				}),
			},
		),
	);
