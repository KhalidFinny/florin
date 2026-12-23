import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import type { Catalogue } from "#/shared/domain/catalogue";

export function apiBase(): string {
	return process.env.API_URL ?? "http://localhost:8787";
}

export const getCatalogue = createServerFn({ method: "GET" }).handler(
	async (): Promise<Catalogue> => {
		const response = await fetch(`${apiBase()}/api/catalogue`, {
			headers: { accept: "application/json" },
		});

		if (!response.ok) {
			throw new Error(`catalogue request failed: ${response.status}`);
		}

		return (await response.json()) as Catalogue;
	},
);

export const catalogueQuery = queryOptions({
	queryKey: ["catalogue"],
	queryFn: () => getCatalogue(),
	staleTime: 30_000,
});
