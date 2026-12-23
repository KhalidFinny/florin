import { useState } from "react";
import type { Preset } from "#/shared/domain/catalogue";
import { presetsForOccasion } from "../lib/occasions";

/**
 * The one piece of page state shared by the hero and the showcase: which occasion the visitor
 * is shopping for. Nothing is remembered beyond the session, because buyers have no accounts.
 */
export function useOccasion(presets: Preset[]) {
	const [occasionId, setOccasionId] = useState<string | null>(null);

	return {
		occasionId,
		shown: presetsForOccasion(presets, occasionId),
		toggle: (next: string) =>
			setOccasionId((current) => (current === next ? null : next)),
		clear: () => setOccasionId(null),
	};
}
