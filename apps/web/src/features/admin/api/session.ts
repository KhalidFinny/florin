import { createServerFn } from "@tanstack/react-start";
import { apiBase } from "#/shared/api/catalogue";

const COOKIE = "florin_admin";
const MAX_AGE_SECONDS = 60 * 60 * 12;

export async function readToken(): Promise<string | null> {
	const { getCookie } = await import("@tanstack/react-start/server");
	return getCookie(COOKIE) ?? null;
}

async function writeToken(token: string): Promise<void> {
	const { setCookie, getRequestUrl } = await import(
		"@tanstack/react-start/server"
	);
	setCookie(COOKIE, token, {
		httpOnly: true,
		sameSite: "lax",
		path: "/",
		maxAge: MAX_AGE_SECONDS,
		secure: getRequestUrl().protocol === "https:",
	});
}

async function checkToken(token: string): Promise<Response> {
	return fetch(`${apiBase()}/api/admin/orders?status=requested`, {
		headers: { authorization: `Bearer ${token}` },
	});
}

export const adminLogin = createServerFn({ method: "POST" })
	.validator((data: { password: string }) => data)
	.handler(async ({ data }): Promise<{ authed: boolean; error?: string }> => {
		const password = data.password.trim();
		if (!password) return { authed: false, error: "Enter the shop password." };

		const response = await checkToken(password);
		if (response.status === 401)
			return { authed: false, error: "That password is not right." };
		if (!response.ok)
			return {
				authed: false,
				error: "The shop API did not answer. Try again.",
			};

		await writeToken(password);
		return { authed: true };
	});

export const adminLogout = createServerFn({ method: "POST" }).handler(
	async () => {
		const { deleteCookie } = await import("@tanstack/react-start/server");
		deleteCookie(COOKIE, { path: "/" });
		return { authed: false };
	},
);

export const getAdminSession = createServerFn({ method: "GET" }).handler(
	async (): Promise<{ authed: boolean }> => {
		const token = await readToken();
		if (!token) return { authed: false };

		const response = await checkToken(token);
		return { authed: response.ok };
	},
);
