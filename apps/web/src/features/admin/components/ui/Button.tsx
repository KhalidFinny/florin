import type { ButtonHTMLAttributes } from "react";
import { cn } from "#/shared/lib/cn";

export type AdminButtonVariant = "primary" | "quiet" | "destructive";

const VARIANT: Record<AdminButtonVariant, string> = {
	primary: "bg-forest text-cream hover:bg-forest-deep",
	quiet: "bg-inst-fill text-ink hover:bg-inst-tint",
	destructive:
		"bg-inst-destructive-tint text-inst-destructive hover:bg-inst-destructive hover:text-cream",
};

export function Button({
	variant = "primary",
	className,
	...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: AdminButtonVariant }) {
	return (
		<button
			type="button"
			className={cn(
				"inline-flex min-h-11 items-center justify-center rounded-full px-4 text-inst-body font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
				VARIANT[variant],
				className,
			)}
			{...props}
		/>
	);
}
