export function SummaryFact({
	label,
	value,
	note,
}: {
	label: string;
	value: string;
	note?: string;
}) {
	return (
		<div className="flex items-baseline gap-3 border-b border-line px-4 py-3 last:border-0">
			<dt className="min-w-0 flex-1 text-inst-body text-muted">
				{label}
				{note ? (
					<span className="block text-inst-caption text-muted">{note}</span>
				) : null}
			</dt>
			<dd className="shrink-0 text-inst-headline tabular-nums text-ink">
				{value}
			</dd>
		</div>
	);
}
