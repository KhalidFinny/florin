import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";
import { cn } from "#/shared/lib/cn";

export type ButtonVariant = "loud" | "outline";
export type ButtonSize = "md" | "sm";

const VARIANT: Record<ButtonVariant, string> = {
	loud: "border border-terra bg-terra text-paper hover:border-green-deep hover:bg-green-deep",
	outline:
		"border border-green bg-transparent text-green hover:bg-green hover:text-paper",
};

const SIZE: Record<ButtonSize, string> = {
	md: "min-h-12 px-6",
	sm: "min-h-10 px-4 text-small",
};

export function buttonClass(
	variant: ButtonVariant = "loud",
	size: ButtonSize = "md",
	extra?: string,
): string {
	return cn(
		"inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors",
		VARIANT[variant],
		SIZE[size],
		extra,
	);
}

export function ButtonLink({
	variant,
	size,
	className,
	...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & {
	variant?: ButtonVariant;
	size?: ButtonSize;
}) {
	return <a className={buttonClass(variant, size, className)} {...props} />;
}

export function Button({
	variant,
	size,
	className,
	...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
	variant?: ButtonVariant;
	size?: ButtonSize;
}) {
	return (
		<button
			type="button"
			className={buttonClass(variant, size, className)}
			{...props}
		/>
	);
}
