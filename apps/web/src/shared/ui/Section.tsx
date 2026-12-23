import type { ReactNode } from "react";
import { cn } from "#/shared/lib/cn";

export function Container({
	className,
	children,
}: {
	className?: string;
	children: ReactNode;
}) {
	return (
		<div className={cn("mx-auto max-w-[1600px] px-5 sm:px-8", className)}>
			{children}
		</div>
	);
}

export function Section({
	id,
	className,
	children,
}: {
	id?: string;
	className?: string;
	children: ReactNode;
}) {
	return (
		<section
			id={id}
			className={cn(
				"mx-auto max-w-[1600px] scroll-mt-0 px-5 pt-16 sm:px-8 md:scroll-mt-[4.5rem]",
				className,
			)}
		>
			{children}
		</section>
	);
}

export function SectionHead({
	title,
	aside,
}: {
	title: string;
	aside?: string;
}) {
	return (
		<div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
			<h2 className="font-serif text-[1.5rem] tracking-[-0.02em] text-green">
				{title}
			</h2>
			{aside ? (
				<span className="tabular-nums text-small text-teal">{aside}</span>
			) : null}
		</div>
	);
}
