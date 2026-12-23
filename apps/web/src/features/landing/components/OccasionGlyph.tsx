type Props = { occasion: string };

/**
 * One object per occasion, drawn on a 24 grid at a weight that survives 22px. Each is a
 * different silhouette so the rail is scannable: a gift box, two roses, a note, a bud,
 * a lily, a wrapped bunch.
 */
export function OccasionGlyph({ occasion }: Props) {
	const line = {
		fill: "none",
		stroke: "currentColor",
		strokeWidth: 1.8,
		strokeLinecap: "round" as const,
		strokeLinejoin: "round" as const,
	};

	return (
		<svg
			viewBox="0 0 24 24"
			aria-hidden="true"
			focusable="false"
			className="block h-[1.4rem] w-[1.4rem]"
		>
			{occasion === "birthday" && (
				<g {...line}>
					<rect x="3.5" y="10" width="17" height="10.5" rx="1.4" />
					<path d="M3.5 14h17" />
					<path d="M12 10v10.5" />
					<path d="M12 10c-1.2-3.4-4.4-4-5.2-2.2-.7 1.6 1.6 2.6 5.2 2.2Z" />
					<path d="M12 10c1.2-3.4 4.4-4 5.2-2.2.7 1.6-1.6 2.6-5.2 2.2Z" />
				</g>
			)}
			{occasion === "anniversary" && (
				<g {...line}>
					<path d="M9.5 21v-6.5" />
					<path d="M15 21v-7" />
					<path d="M9.5 8.5c0-2 1.3-3.4 3-3.4s3 1.4 3 3.4c0 2-1.3 3.6-3 3.6s-3-1.6-3-3.6Z" />
					<path d="M12.5 8.4c0-1 .6-1.7 1.5-1.7s1.5.7 1.5 1.7-.6 1.8-1.5 1.8-1.5-.8-1.5-1.8Z" />
					<path d="M5.5 13.5c0-1.7 1.1-2.9 2.6-2.9s2.6 1.2 2.6 2.9-1.1 3-2.6 3-2.6-1.3-2.6-3Z" />
					<path d="M6.8 21v-4.6" />
				</g>
			)}
			{occasion === "thank-you" && (
				<g {...line}>
					<path d="M20.5 5.5v13.5H3.5V5.5Z" />
					<path d="m3.5 6 8.5 7 8.5-7" />
				</g>
			)}
			{occasion === "just-because" && (
				<g {...line}>
					<path d="M12 21V12" />
					<circle cx="12" cy="7.6" r="4.4" />
					<circle cx="12" cy="7.6" r="1.5" />
					<path d="M12 12c-2.4.6-3.8-.4-3.8-1.8" />
					<path d="M9 16.5c-2.2.2-3.6-1-3.6-2.4" />
					<path d="M7 21h10" />
				</g>
			)}
			{occasion === "sympathy" && (
				<g {...line}>
					<path d="M12 21V11" />
					<path d="M12 11c-1.4-1.6-2-3.4-2-5.2C10 3.4 10.9 2 12 2s2 1.4 2 3.8c0 1.8-.6 3.6-2 5.2Z" />
					<path d="M12 4.2v4.6" />
					<path d="M12 15c2.4.4 3.8-.6 3.8-2" />
					<path d="M12 18c-2.4.4-3.8-.6-3.8-2" />
				</g>
			)}
			{occasion === "congratulations" && (
				<g {...line}>
					<path d="M12 20.5c-4-2-5.6-5.6-5.6-8.6 0-2.6 2-4.4 5.6-4.4s5.6 1.8 5.6 4.4c0 3-1.6 6.6-5.6 8.6Z" />
					<path d="M12 7.5C12 4.6 13.4 3 15.6 2.4" />
					<path d="M12 7.5C12 4.6 10.6 3 8.4 2.4" />
					<path d="M9.4 17.4 12 19l2.6-1.6" />
				</g>
			)}
		</svg>
	);
}
