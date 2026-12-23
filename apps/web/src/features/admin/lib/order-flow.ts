import type { Order } from "../api/types";

export type NextStep = {
	status: "ready" | "collected" | "delivered";
	label: string;
};

export function nextSteps(order: Order): NextStep[] {
	if (order.status === "confirmed")
		return [{ status: "ready", label: "Mark ready" }];
	if (order.status !== "ready") return [];
	return order.fulfilment === "pickup"
		? [{ status: "collected", label: "Collected" }]
		: [{ status: "delivered", label: "Delivered" }];
}

export const COMMITTED_STATUSES: Order["status"][] = [
	"confirmed",
	"ready",
	"collected",
	"delivered",
];
