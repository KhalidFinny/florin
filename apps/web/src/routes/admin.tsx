import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
	adminOverviewQuery,
	adminSessionQuery,
} from "#/features/admin/api/queries";
import { AdminError } from "#/features/admin/components/AdminError";
import {
	AdminShell,
	type AdminView,
} from "#/features/admin/components/AdminShell";
import { LoginScreen } from "#/features/admin/components/login/LoginScreen";
import { InventoryView } from "#/features/admin/components/views/InventoryView";
import { MoneyView } from "#/features/admin/components/views/MoneyView";
import { OverviewView } from "#/features/admin/components/views/OverviewView";
import { RequestsView } from "#/features/admin/components/views/RequestsView";

const VIEWS: AdminView[] = ["overview", "requests", "inventory", "money"];

export const Route = createFileRoute("/admin")({
	head: () => ({
		meta: [
			{ title: "Florin admin" },
			{ name: "robots", content: "noindex, nofollow" },
		],
	}),
	validateSearch: (search: Record<string, unknown>) => ({
		view: VIEWS.includes(search.view as AdminView)
			? (search.view as AdminView)
			: ("overview" as AdminView),
		ref:
			typeof search.ref === "string" && search.ref.length > 0
				? search.ref
				: undefined,
	}),
	loader: async ({ context }) => {
		const session =
			await context.queryClient.ensureQueryData(adminSessionQuery);
		if (session.authed)
			await context.queryClient.ensureQueryData(adminOverviewQuery);
	},
	component: AdminPage,
	errorComponent: AdminError,
});

function AdminPage() {
	const { view, ref } = Route.useSearch();
	const session = useQuery(adminSessionQuery);
	const overview = useQuery({
		...adminOverviewQuery,
		enabled: session.data?.authed === true,
	});

	if (session.isPending) {
		return (
			<div className="grid min-h-svh place-items-center bg-inst-ground">
				<p className="text-inst-footnote text-muted">Opening the shop</p>
			</div>
		);
	}

	if (!session.data?.authed) return <LoginScreen />;

	return (
		<AdminShell view={view} pending={overview.data?.pending.count ?? 0}>
			{view === "overview" ? <OverviewView /> : null}
			{view === "requests" ? <RequestsView selectedRef={ref} /> : null}
			{view === "inventory" ? <InventoryView /> : null}
			{view === "money" ? <MoneyView /> : null}
		</AdminShell>
	);
}
