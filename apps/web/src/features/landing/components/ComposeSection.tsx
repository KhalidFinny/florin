import { Link } from "@tanstack/react-router";
import { buttonClass } from "#/shared/ui/Button";

/** The last door in the story: nothing on the shelf is quite it, so build it yourself. */
export function ComposeSection() {
	return (
		<section id="compose" className="relative z-10 px-5 pt-24 sm:px-10">
			<div className="mx-auto max-w-[1600px]">
				<div className="grid items-center gap-8 rounded-full border border-line bg-paper-deep px-10 py-10 sm:px-14 md:grid-cols-[1.4fr_1fr] md:gap-16">
					<div>
						<h2 className="font-serif text-[clamp(1.5rem,2.6vw,2.25rem)] leading-[1.1] tracking-[-0.025em] text-green">
							Nothing here quite it?
						</h2>
					</div>

					<div className="flex flex-col items-start gap-2 md:items-end">
						<Link to="/bouquet" className={buttonClass("loud", "md")}>
							Compose your own
						</Link>
						<span className="text-[0.75rem] text-muted">
							From Rp 15.000 a stem
						</span>
					</div>
				</div>
			</div>
		</section>
	);
}
