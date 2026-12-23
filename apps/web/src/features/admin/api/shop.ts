import { createServerFn } from "@tanstack/react-start";
import type { Species } from "#/shared/domain/catalogue";
import { callAdmin } from "./client";
import type { Overview } from "./types";

export const getAdminOverview = createServerFn({ method: "GET" }).handler(
	async (): Promise<Overview> => callAdmin<Overview>("/overview"),
);

export const getAdminSpecies = createServerFn({ method: "GET" }).handler(
	async (): Promise<Species[]> => callAdmin<Species[]>("/species"),
);

export const setSpeciesStock = createServerFn({ method: "POST" })
	.validator((data: { id: string; unitsInStock: number }) => data)
	.handler(async ({ data }) =>
		callAdmin<{ id: string; unitsInStock: number }>(
			`/species/${encodeURIComponent(data.id)}/stock`,
			{
				method: "PATCH",
				body: JSON.stringify({ unitsInStock: data.unitsInStock }),
			},
		),
	);

export const uploadSpeciesPhoto = createServerFn({ method: "POST" })
	.validator(
		(data: { id: string; contentType: string; base64: string }) => data,
	)
	.handler(async ({ data }) => {
		const bytes = Uint8Array.from(atob(data.base64), (char) =>
			char.charCodeAt(0),
		);
		return callAdmin<{ id: string; photoUrl: string }>(
			`/species/${encodeURIComponent(data.id)}/photo`,
			{
				method: "PUT",
				headers: { "content-type": data.contentType },
				body: bytes,
			},
		);
	});

export const uploadOrderPhoto = createServerFn({ method: "POST" })
	.validator(
		(data: { ref: string; contentType: string; base64: string }) => data,
	)
	.handler(async ({ data }) => {
		const bytes = Uint8Array.from(atob(data.base64), (char) =>
			char.charCodeAt(0),
		);
		return callAdmin<{ ref: string; photoUrl: string }>(
			`/orders/${encodeURIComponent(data.ref)}/photo`,
			{
				method: "PUT",
				headers: { "content-type": data.contentType },
				body: bytes,
			},
		);
	});
