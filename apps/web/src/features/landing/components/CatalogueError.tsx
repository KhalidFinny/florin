import type { ErrorComponentProps } from "@tanstack/react-router";
import { Button } from "#/shared/ui/Button";
import { Container } from "#/shared/ui/Section";
import { CONTACT } from "../lib/nav";
import { SiteHeader } from "./SiteHeader";

export function CatalogueError({ reset }: ErrorComponentProps) {
	return (
		<div id="top">
			<SiteHeader />
			<Container className="py-24">
				<h1 className="font-serif text-[1.75rem] leading-tight text-green">
					The shop list did not load.
				</h1>
				<p className="mt-4 max-w-[40ch] text-muted">
					That is on us, not on your connection. Call {CONTACT.phone} and we
					will take the order by hand.
				</p>
				<Button onClick={reset} className="mt-8">
					Try again
				</Button>
			</Container>
		</div>
	);
}
