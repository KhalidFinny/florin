import { cn } from "#/shared/lib/cn";

export function Stat({
	label,
	value,
	note,
	tone = "plain",
}: {
	label: string;
	value: string;
	note?: string;
	tone?: "plain" | "warn";
}) {
	const warn = tone === "warn";

	return (
		<div
			className={cn(
				"rounded-full border border-line p-4",
				warn ? "border-inst-warn-ink/25 bg-inst-warn-tint" : "bg-white",
			)}
		>
			<p
				className={cn(
					"text-inst-footnote",
					warn ? "text-inst-warn-ink" : "text-muted",
				)}
			>
				{label}
			</p>
			<p
				className={cn(
					"mt-1 text-inst-title-2 tabular-nums",
					warn ? "text-inst-warn-ink" : "text-ink",
				)}
			>
				{value}
			</p>
			{note ? (
				<p
					className={cn(
						"mt-1 text-inst-footnote",
						warn ? "text-inst-warn-ink" : "text-muted",
					)}
				>
					{note}
				</p>
			) : null}
		</div>
	);
}
