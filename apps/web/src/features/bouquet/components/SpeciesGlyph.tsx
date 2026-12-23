import { FALLBACK_TONE, SPECIES_TONES } from "../lib/palette";

export function SpeciesGlyph({ speciesId }: { speciesId: string }) {
	const tone = SPECIES_TONES[speciesId] ?? FALLBACK_TONE;

	return (
		<svg
			viewBox="0 0 40 40"
			aria-hidden="true"
			focusable="false"
			className="block h-full w-full"
		>
			<circle cx="20" cy="20" r="19.4" fill="#F6ECCE" />
			<g fill={tone.petal} stroke={tone.edge} strokeWidth="1.2">
				<ellipse cx="20" cy="9" rx="6.4" ry="8.2" />
				<ellipse cx="20" cy="31" rx="6.4" ry="8.2" />
				<ellipse cx="9" cy="20" rx="8.2" ry="6.4" />
				<ellipse cx="31" cy="20" rx="8.2" ry="6.4" />
				<ellipse cx="12" cy="12" rx="5.6" ry="5.6" />
				<ellipse cx="28" cy="28" rx="5.6" ry="5.6" />
				<ellipse cx="28" cy="12" rx="5.6" ry="5.6" />
				<ellipse cx="12" cy="28" rx="5.6" ry="5.6" />
			</g>
			<circle cx="20" cy="20" r="5" fill={tone.centre} />
		</svg>
	);
}
