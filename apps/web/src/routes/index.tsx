import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { BunchGallerySection } from "#/features/landing/components/BunchGallerySection";
import { CatalogueError } from "#/features/landing/components/CatalogueError";
import { ComposeSection } from "#/features/landing/components/ComposeSection";
import { FeaturedSection } from "#/features/landing/components/FeaturedSection";
import { Hero } from "#/features/landing/components/Hero";
import { SiteHeader } from "#/features/landing/components/SiteHeader";
import { StemsSection } from "#/features/landing/components/StemsSection";
import { WordmarkBackdrop } from "#/features/landing/components/WordmarkBackdrop";
import { useOccasion } from "#/features/landing/hooks/useOccasion";
import { catalogueQuery } from "#/shared/api/catalogue";

export const Route = createFileRoute("/")({
	loader: async ({ context }) => {
		await context.queryClient.ensureQueryData(catalogueQuery);
	},
	component: Home,
	errorComponent: CatalogueError,
});

function Home() {
	const { data } = useSuspenseQuery(catalogueQuery);
	const { occasionId, shown, toggle } = useOccasion(data.presets);

	return (
		<div id="top" className="relative overflow-clip">
			<WordmarkBackdrop />
			<SiteHeader />
			<main className="relative">
				<Hero
					presets={data.presets}
					shown={shown}
					occasionId={occasionId}
					onOccasion={toggle}
				/>
				<BunchGallerySection presets={data.presets} />
				<StemsSection species={data.species} />
				<ComposeSection />
				<FeaturedSection
					presets={shown}
					total={data.presets.length}
					occasionId={occasionId}
					onOccasion={toggle}
				/>
				<BunchGallerySection presets={data.presets} />
				<StemsSection species={data.species} />
				<ComposeSection />
			</main>
		</div>
	);
}
