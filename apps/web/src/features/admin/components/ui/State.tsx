export function Empty({ title, note }: { title: string; note: string }) {
	return (
		<div className="px-4 py-10 text-center">
			<p className="text-inst-headline text-ink">{title}</p>
			<p className="mx-auto mt-1 max-w-[44ch] text-inst-footnote text-muted">
				{note}
			</p>
		</div>
	);
}

export function Loading({ label = "Loading" }: { label?: string }) {
	return <p className="px-4 py-8 text-inst-footnote text-muted">{label}</p>;
}

export function ErrorNote({ message }: { message: string }) {
	return (
		<p
			role="alert"
			className="m-4 rounded-full bg-inst-destructive-tint px-3 py-2 text-inst-footnote text-inst-destructive"
		>
			{message}
		</p>
	);
}
