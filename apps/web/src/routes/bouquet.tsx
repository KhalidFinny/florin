import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Composer } from "#/features/bouquet/components/Composer";
import { CatalogueError } from "#/features/landing/components/CatalogueError";
import { SiteHeader } from "#/features/landing/components/SiteHeader";
import { catalogueQuery } from "#/shared/api/catalogue";

export const Route = createFileRoute("/bouquet")({
	loader: async ({ context }) => {
		await context.queryClient.ensureQueryData(catalogueQuery);
	},
	component: BouquetPage,
	errorComponent: CatalogueError,
});

function BouquetPage() {
	const { data } = useSuspenseQuery(catalogueQuery);

	return (
		<div className="relative min-h-svh overflow-clip">
			<SiteHeader />
			<main className="relative">
				<Composer species={data.species} shop={data.shop} />
			</main>
		</div>
	);
}
