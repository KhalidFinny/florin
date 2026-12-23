import type { ErrorComponentProps } from "@tanstack/react-router";
import { Button } from "./ui/Button";

export function AdminError({ error, reset }: ErrorComponentProps) {
	const message =
		error instanceof Error ? error.message : "Something went wrong.";

	return (
		<div className="grid min-h-svh place-items-center bg-inst-ground px-4 text-ink">
			<div className="w-full max-w-[420px] text-center">
				<h1 className="text-inst-title-3 text-ink">The admin did not load</h1>
				<p className="mt-2 text-inst-body text-muted">{message}</p>
				<Button onClick={reset} className="mt-4">
					Try again
				</Button>
			</div>
		</div>
	);
}
