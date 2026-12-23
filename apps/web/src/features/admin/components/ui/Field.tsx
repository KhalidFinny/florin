import type { ReactNode } from "react";

export const inputBase =
	"min-h-11 w-full rounded-full border px-3 text-inst-body focus:border-forest";

export const inputClass = `${inputBase} border-line bg-white text-ink placeholder:text-muted`;

export function Field({
	id,
	label,
	hint,
	children,
}: {
	id: string;
	label: string;
	hint?: string;
	children: ReactNode;
}) {
	return (
		<div className="grid gap-1">
			<label
				htmlFor={id}
				className="text-inst-footnote font-semibold text-muted"
			>
				{label}
			</label>
			{children}
			{hint ? (
				<span className="text-inst-caption text-muted">{hint}</span>
			) : null}
		</div>
	);
}
