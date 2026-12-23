import type { ReactNode } from "react";
import { cn } from "#/shared/lib/cn";

export function Panel({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<section
			className={cn("rounded-full border border-line bg-white", className)}
		>
			{children}
		</section>
	);
}

export function PanelHead({
	title,
	note,
	children,
}: {
	title: string;
	note?: string;
	children?: ReactNode;
}) {
	return (
		<header className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1 border-b border-line px-4 py-2">
			<h2 className="text-inst-headline text-ink">{title}</h2>
			{note ? (
				<span className="text-inst-footnote tabular-nums text-muted">
					{note}
				</span>
			) : null}
			{children ? (
				<div className="ml-auto flex items-center gap-2">{children}</div>
			) : null}
		</header>
	);
}
