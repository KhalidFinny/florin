import { CONTACT } from "../lib/nav";

export function ShopClosed() {
	return (
		<section className="mx-auto flex min-h-[calc(100svh-4.5rem)] max-w-[1600px] items-center px-5 sm:px-8">
			<p className="text-muted">
				No bunches are in the shop today. Call {CONTACT.phone}.
			</p>
		</section>
	);
}
