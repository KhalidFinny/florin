// Every date is pinned to Jakarta time: the server renders in UTC and the client may be
// anywhere, so relying on the local zone would make the two disagree on first paint.

const OFFSET_MS = 7 * 60 * 60 * 1000;
const HALF_HOUR_MS = 30 * 60 * 1000;

const WHEN = new Intl.DateTimeFormat("en-GB", {
	day: "numeric",
	month: "short",
	hour: "2-digit",
	minute: "2-digit",
	timeZone: "Asia/Jakarta",
});

const CLOCK = new Intl.DateTimeFormat("id-ID", {
	hour: "2-digit",
	minute: "2-digit",
	timeZone: "Asia/Jakarta",
});

export function formatWhen(epochMs: number): string {
	return WHEN.format(epochMs);
}

const WEEKDAY = new Intl.DateTimeFormat("en-GB", {
	weekday: "long",
	timeZone: "Asia/Jakarta",
});

export function formatShopClock(epochMs: number): string {
	return CLOCK.format(epochMs);
}

export function nextHalfHour(epochMs: number): number {
	return Math.ceil(epochMs / HALF_HOUR_MS) * HALF_HOUR_MS;
}

export function toJakartaInput(epochMs: number): string {
	const shifted = new Date(epochMs + OFFSET_MS);
	const pad = (value: number) => String(value).padStart(2, "0");
	const day = `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}`;
	return `${day}T${pad(shifted.getUTCHours())}:${pad(shifted.getUTCMinutes())}`;
}

export function fromJakartaInput(value: string): number {
	return Date.parse(`${value}:00+07:00`);
}

/** "Tuesday at 08:00", for telling someone when the shop opens. */
export function formatOpensAt(epochMs: number): string {
	return `${WEEKDAY.format(epochMs)} at ${CLOCK.format(epochMs)}`;
}

/** "Tuesday 08:00 to 10:00", for a collection window. */
export function formatWindow(from: number, to: number): string {
	return `${WEEKDAY.format(from)} ${CLOCK.format(from)} to ${CLOCK.format(to)}`;
}
