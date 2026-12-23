import { createServerFn } from "@tanstack/react-start";
import { apiBase } from "#/shared/api/catalogue";
import type { Slot } from "#/shared/domain/catalogue";

export type OrderRequest = {
	buyerName: string;
	phone: string;
	note?: string;
	fulfilment: "pickup" | "delivery";
	slots: Slot[];
	/** The collection window the buyer chose, as its start time. */
	pickupFrom?: number;
};

export type OrderReceipt = {
	ref: string;
	accessToken: string;
	estimate: number;
	pickupFrom: number;
	pickupTo: number;
	heldUntil: number;
	afterHours: boolean;
};

export const placeOrder = createServerFn({ method: "POST" })
	.validator((data: OrderRequest) => data)
	.handler(async ({ data }): Promise<OrderReceipt> => {
		const response = await fetch(`${apiBase()}/api/orders`, {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify(data),
		});

		if (!response.ok) {
			const detail = (await response.json().catch(() => null)) as {
				error?: string;
			} | null;
			throw new Error(detail?.error ?? `order failed: ${response.status}`);
		}

		const body = (await response.json()) as OrderReceipt;
		return {
			ref: body.ref,
			accessToken: body.accessToken,
			estimate: body.estimate,
			pickupFrom: body.pickupFrom,
			pickupTo: body.pickupTo,
			heldUntil: body.heldUntil,
			afterHours: body.afterHours,
		};
	});
