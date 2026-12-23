import type { Slot } from "#/shared/domain/catalogue";

export type OrderStatus =
	| "requested"
	| "confirmed"
	| "rejected"
	| "ready"
	| "collected"
	| "delivered"
	| "cancelled";

export type Fulfilment = "pickup" | "delivery";

export type OrderRow = {
	ref: string;
	buyerName: string;
	phone: string;
	status: OrderStatus;
	fulfilment: Fulfilment;
	estimate: number;
	finalPrice: number | null;
	slots: number;
	createdAt: number;
	afterHours: boolean;
	pickupFrom: number | null;
	pickupTo: number | null;
	heldUntil: number | null;
	hasPhoto: boolean;
};

export type OrderLine = {
	id: string;
	orderId: string;
	speciesId: string;
	speciesName: string;
	stems: number;
	units: number;
	unitPrice: number;
	amount: number;
};

export type Order = {
	ref: string;
	buyerName: string;
	phone: string;
	note: string | null;
	status: OrderStatus;
	fulfilment: Fulfilment;
	slots: Slot[];
	estimate: number;
	finalPrice: number | null;
	readyAt: number | null;
	pickupFrom: number | null;
	pickupTo: number | null;
	heldUntil: number | null;
	afterHours: boolean;
	photoUrl: string | null;
	staffNote: string | null;
	createdAt: number;
	lines: OrderLine[];
};

export type Period = { revenue: number; orders: number };

export type Overview = {
	money: {
		today: Period;
		week: Period;
		month: Period;
		all: Period;
		average: number;
	};
	pending: { count: number; value: number };
	statusCounts: Record<OrderStatus, number>;
	days: { day: string; revenue: number; orders: number }[];
	stock: {
		value: number;
		species: number;
		low: {
			id: string;
			name: string;
			unitsInStock: number;
			unitType: "stem" | "bunch";
		}[];
	};
};
