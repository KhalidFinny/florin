import { formatRupiah } from "#/shared/lib/format";
import type { Overview } from "../../api/types";

type Day = Overview["days"][number];

export function RevenueChart({ days, peak }: { days: Day[]; peak: number }) {
	return (
		<div className="px-4 pb-4 pt-3">
			<svg
				viewBox={`0 0 ${days.length * 20} 120`}
				preserveAspectRatio="none"
				role="img"
				aria-label={`Daily takings for the last ${days.length} days, highest ${formatRupiah(peak)}`}
				className="h-[132px] w-full text-forest"
			>
				{days.map((day, index) => {
					const height = Math.max(2, (day.revenue / peak) * 112);
					return (
						<rect
							key={day.day}
							x={index * 20 + 4}
							y={120 - height}
							width={12}
							height={height}
							fill="currentColor"
							opacity={day.revenue === 0 ? 0.18 : 1}
						/>
					);
				})}
			</svg>
			<div className="mt-1 flex">
				{days.map((day, index) => (
					<span
						key={day.day}
						className={`flex-1 text-center text-inst-caption tabular-nums ${
							index === days.length - 1
								? "font-semibold text-ink"
								: "text-muted"
						}`}
					>
						{day.day.slice(8)}
					</span>
				))}
			</div>
		</div>
	);
}
