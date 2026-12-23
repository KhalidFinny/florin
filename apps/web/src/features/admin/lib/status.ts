import type { OrderStatus } from "../api/types";

export const STATUS_LABEL: Record<OrderStatus, string> = {
	requested: "New",
	confirmed: "Confirmed",
	rejected: "Refused",
	ready: "Ready",
	collected: "Collected",
	delivered: "Delivered",
	cancelled: "Cancelled",
};

export const STATUS_TONE: Record<OrderStatus, string> = {
	requested: "bg-inst-warn-tint text-inst-warn-ink",
	confirmed: "bg-forest text-cream",
	rejected: "bg-inst-destructive-tint text-inst-destructive",
	ready: "bg-inst-tint text-forest",
	collected: "bg-inst-fill text-muted",
	delivered: "bg-inst-fill text-muted",
	cancelled: "bg-inst-fill text-muted",
};
