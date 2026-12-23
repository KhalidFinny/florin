import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { adminLogin } from "../api/session";

export function useAdminLogin() {
	const queryClient = useQueryClient();
	const [error, setError] = useState<string | null>(null);

	const login = useMutation({
		mutationFn: (password: string) => adminLogin({ data: { password } }),
	});

	async function submit(password: string) {
		setError(null);
		const result = await login.mutateAsync(password);

		if (!result.authed) {
			setError(result.error ?? "That password is not right.");
			return false;
		}

		await queryClient.invalidateQueries({ queryKey: ["admin"] });
		return true;
	}

	return { error, pending: login.isPending, submit };
}
