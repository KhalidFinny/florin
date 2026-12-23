import { createServerFn } from "@tanstack/react-start";
import { apiBase } from "#/shared/api/catalogue";

export type TrackedOrder = {
	ref: string;
	status:
		| "requested"
		| "confirmed"
		| "rejected"
		| "ready"
		| "collected"
		| "delivered"
		| "cancelled";
	fulfilment: "pickup" | "delivery";
	note: string | null;
	estimate: number;
	finalPrice: number | null;
	readyAt: number | null;
	pickupFrom: number | null;
	pickupTo: number | null;
	afterHours: boolean;
	photoUrl: string | null;
	staffNote: string | null;
	createdAt: number;
	lines: {
		speciesName: string;
		stems: number;
		units: number;
		amount: number;
	}[];
};

/** Buyers read their own order with the token from the receipt, never the reference alone. */
export const getOrder = createServerFn({ method: "GET" })
	.validator((data: { ref: string; token: string }) => data)
	.handler(async ({ data }): Promise<TrackedOrder | null> => {
		const response = await fetch(
			`${apiBase()}/api/orders/${encodeURIComponent(data.ref)}?token=${encodeURIComponent(data.token)}`,
			{ headers: { accept: "application/json" } },
		);

		if (response.status === 404 || response.status === 401) return null;
		if (!response.ok)
			throw new Error(`order request failed: ${response.status}`);

		return (await response.json()) as TrackedOrder;
	});
