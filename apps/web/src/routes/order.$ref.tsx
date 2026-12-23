import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { getOrder } from "#/features/bouquet/api/tracking";
import { SiteHeader } from "#/features/landing/components/SiteHeader";
import { formatRupiah } from "#/shared/lib/format";
import { formatWhen, formatWindow } from "#/shared/lib/shop-time";

export const Route = createFileRoute("/order/$ref")({
	validateSearch: (search: Record<string, unknown>) => ({
		token: typeof search.token === "string" ? search.token : "",
	}),
	loaderDeps: ({ search }) => ({ token: search.token }),
	loader: async ({ context, params, deps }) => {
		const order = await context.queryClient.ensureQueryData({
			queryKey: ["order", params.ref, deps.token],
			queryFn: () => getOrder({ data: { ref: params.ref, token: deps.token } }),
		});
		return { order };
	},
	component: TrackOrder,
});

const HEADLINE: Record<string, string> = {
	requested: "Waiting for the florist",
	confirmed: "Confirmed",
	ready: "Ready to collect",
	collected: "Collected",
	delivered: "Delivered",
	rejected: "Not possible",
	cancelled: "Cancelled",
};

function TrackOrder() {
	const { ref } = Route.useParams();
	const { token } = Route.useSearch();
	const { data } = useSuspenseQuery({
		queryKey: ["order", ref, token],
		queryFn: () => getOrder({ data: { ref, token } }),
	});
	const order = data;

	if (!order) {
		return (
			<div className="relative min-h-svh">
				<SiteHeader />
				<main className="mx-auto max-w-[46rem] px-5 py-24 sm:px-10">
					<h1 className="font-serif text-[2rem] leading-tight text-green">
						That order is not here.
					</h1>
					<p className="mt-3 text-muted">
						The link may have expired, or it belongs to a different shop.
					</p>
					<Link
						to="/"
						className="mt-6 inline-block text-small text-green underline underline-offset-4"
					>
						Back to the shop
					</Link>
				</main>
			</div>
		);
	}

	return (
		<div className="relative min-h-svh">
			<SiteHeader />
			<main className="mx-auto max-w-[46rem] px-5 py-16 sm:px-10">
				<p className="text-[0.75rem] font-medium uppercase tracking-[0.08em] text-teal">
					{order.ref}
				</p>
				<h1 className="mt-3 font-serif text-[clamp(1.75rem,4vw,2.75rem)] leading-[1.05] tracking-[-0.03em] text-green">
					{HEADLINE[order.status] ?? order.status}
				</h1>

				{order.status === "requested" ? (
					<p className="mt-4 max-w-[48ch] text-[0.9375rem] leading-relaxed text-muted">
						{order.afterHours
							? "The shop is shut. Your stems are held and this is first in the queue when we open."
							: "The florist has your request and will confirm the final price and a time."}
					</p>
				) : null}

				{order.photoUrl ? (
					<figure className="mt-8">
						<img
							src={order.photoUrl}
							alt="Your finished bunch"
							className="max-h-[26rem] w-full rounded-lg border border-line bg-paper-deep object-cover sm:max-w-[22rem]"
						/>
						<figcaption className="mt-2 text-[0.75rem] text-muted">
							Here is your bunch.
						</figcaption>
					</figure>
				) : null}

				<dl className="mt-8 grid gap-3 border-t border-line pt-5 text-[0.9375rem] sm:grid-cols-2">
					<div>
						<dt className="text-[0.75rem] uppercase tracking-[0.08em] text-muted">
							Collect
						</dt>
						<dd className="mt-0.5 text-ink">
							{order.pickupFrom && order.pickupTo
								? formatWindow(order.pickupFrom, order.pickupTo)
								: "To be arranged"}
						</dd>
					</div>
					<div>
						<dt className="text-[0.75rem] uppercase tracking-[0.08em] text-muted">
							{order.finalPrice === null ? "Estimate" : "Final price"}
						</dt>
						<dd className="mt-0.5 tabular-nums text-ink">
							{formatRupiah(order.finalPrice ?? order.estimate)}
						</dd>
					</div>
					{order.readyAt ? (
						<div>
							<dt className="text-[0.75rem] uppercase tracking-[0.08em] text-muted">
								Ready
							</dt>
							<dd className="mt-0.5 text-ink">{formatWhen(order.readyAt)}</dd>
						</div>
					) : null}
					<div>
						<dt className="text-[0.75rem] uppercase tracking-[0.08em] text-muted">
							Placed
						</dt>
						<dd className="mt-0.5 text-ink">{formatWhen(order.createdAt)}</dd>
					</div>
				</dl>

				<ul className="mt-6 border-t border-line">
					{order.lines.map((line) => (
						<li
							key={line.speciesName}
							className="flex items-baseline justify-between gap-4 border-b border-line py-2.5 text-[0.9375rem]"
						>
							<span className="text-ink">
								{line.speciesName}
								<span className="ml-2 text-[0.75rem] text-muted">
									{line.stems} stems
								</span>
							</span>
							<span className="tabular-nums text-ink">
								{formatRupiah(line.amount)}
							</span>
						</li>
					))}
				</ul>

				{order.staffNote ? (
					<p className="mt-6 rounded-full border border-teal bg-green-tint px-5 py-2.5 text-small leading-relaxed text-ink">
						{order.staffNote}
					</p>
				) : null}

				<p className="mt-6 text-[0.75rem] text-muted">
					A design preview is a design, not a photograph. The florist matches
					the look with the stems that are freshest that morning.
				</p>
			</main>
		</div>
	);
}
