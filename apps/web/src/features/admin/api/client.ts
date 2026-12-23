import { apiBase } from "#/shared/api/catalogue";
import { readToken } from "./session";

export async function callAdmin<T>(
	path: string,
	init?: RequestInit,
): Promise<T> {
	const token = await readToken();
	if (!token) throw new Error("Sign in to continue.");

	const response = await fetch(`${apiBase()}/api/admin${path}`, {
		...init,
		headers: {
			authorization: `Bearer ${token}`,
			...(init?.body ? { "content-type": "application/json" } : {}),
			...init?.headers,
		},
	});

	if (!response.ok) {
		const body = (await response.json().catch(() => null)) as {
			error?: string;
		} | null;
		throw new Error(body?.error ?? `The shop API answered ${response.status}.`);
	}

	return (await response.json()) as T;
}
