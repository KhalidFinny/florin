import { Link } from "@tanstack/react-router";
import { buttonClass } from "#/shared/ui/Button";
import { Container } from "#/shared/ui/Section";
import { NAV_LINKS } from "../lib/nav";

export function SiteHeader() {
	return (
		<header className="z-20 border-b border-line/80 bg-paper/85 backdrop-blur-sm md:sticky md:top-0">
			<Container className="flex flex-wrap items-center gap-x-8 gap-y-3 py-3.5 md:flex-nowrap">
				<a
					href="#top"
					className="font-serif text-[1.25rem] tracking-[-0.01em] text-green"
				>
					Florin
				</a>

				<nav
					aria-label="Sections"
					className="order-3 w-full md:order-none md:ml-auto md:w-auto"
				>
					<ul className="flex justify-between gap-4 text-[0.75rem] text-ink md:justify-end md:gap-8 md:text-small">
						{NAV_LINKS.map((link) => (
							<li key={link.href}>
								<a
									href={link.href}
									className="border-b border-transparent pb-0.5 transition-colors hover:border-green hover:text-green"
								>
									{link.label}
								</a>
							</li>
						))}
					</ul>
				</nav>

				<Link
					to="/bouquet"
					className={buttonClass("loud", "sm", "ml-auto md:ml-0")}
				>
					Build a bouquet
				</Link>
			</Container>
		</header>
	);
}
