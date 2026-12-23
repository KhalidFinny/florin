import { useState } from "react";
import { useAdminLogin } from "../../hooks/useAdminLogin";
import { Button } from "../ui/Button";
import { Field, inputClass } from "../ui/Field";

export function LoginScreen() {
	const [password, setPassword] = useState("");
	const { error, pending, submit } = useAdminLogin();

	return (
		<div className="inst-ground grid min-h-svh place-items-center bg-inst-ground px-4 py-12 text-ink">
			<div className="w-full max-w-[360px]">
				<p className="font-display text-[1.375rem] leading-none text-forest">
					Florin
				</p>
				<p className="mt-2 text-inst-footnote text-muted">Shop admin</p>

				<div className="mt-6 rounded-full border border-line bg-white p-5">
					<form
						onSubmit={async (event) => {
							event.preventDefault();
							const ok = await submit(password);
							if (ok) setPassword("");
						}}
						className="grid gap-4"
					>
						<Field
							id="shop-password"
							label="Shop password"
							hint="One password for the whole shop."
						>
							<input
								id="shop-password"
								type="password"
								value={password}
								onChange={(event) => setPassword(event.target.value)}
								autoComplete="current-password"
								className={inputClass}
								required
							/>
						</Field>

						{error ? (
							<p
								role="alert"
								className="text-inst-footnote text-inst-destructive"
							>
								{error}
							</p>
						) : null}

						<Button type="submit" disabled={pending}>
							{pending ? "Checking" : "Sign in"}
						</Button>
					</form>
				</div>
			</div>
		</div>
	);
}
