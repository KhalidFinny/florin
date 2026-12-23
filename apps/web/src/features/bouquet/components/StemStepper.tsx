import { stemPhoto } from "#/features/landing/lib/photos";
import type { Species } from "#/shared/domain/catalogue";
import { formatRupiah } from "#/shared/lib/format";

type Props = {
	item: Species;
	count: number;
	onAdd: (delta: number) => void;
};

export function StemStepper({ item, count, onAdd }: Props) {
	const photo = stemPhoto(item.id);
	const soldOut = item.sellable === 0;
	const ceiling =
		item.unitType === "bunch"
			? item.sellable * item.stemsPerUnit
			: item.sellable;

	return (
		<li className="flex items-center gap-4 border-b border-line py-3">
			<span className="h-14 w-14 shrink-0 overflow-hidden rounded-full bg-paper-deep ring-1 ring-line/70">
				{photo ? (
					<img
						src={photo}
						alt=""
						loading="lazy"
						className="h-full w-full object-cover"
					/>
				) : null}
			</span>

			<span className="min-w-0 flex-1">
				<span className="flex items-center gap-2">
					<span className="font-serif text-[1rem] leading-tight text-green">
						{item.name}
					</span>
					{!item.verified ? (
						<span
							className="inline-flex items-center gap-1 text-[0.6875rem] text-muted"
							title="The florist has not counted this recently, so it is subject to confirmation."
						>
							<span
								aria-hidden="true"
								className="h-1.5 w-1.5 rounded-full bg-terra"
							/>
							confirm
						</span>
					) : null}
				</span>
				<span className="block text-[0.75rem] text-muted">
					{item.unitType === "bunch"
						? `bunch of ${item.stemsPerUnit}`
						: "single stem"}{" "}
					· {formatRupiah(item.pricePerUnit)}
				</span>
			</span>

			<span className="flex shrink-0 items-center gap-1">
				<button
					type="button"
					onClick={() => onAdd(-1)}
					disabled={count === 0}
					aria-label={`One less ${item.name}`}
					className="grid h-9 w-9 place-items-center rounded-full border border-green text-green transition-colors hover:bg-green hover:text-paper disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-green"
				>
					−
				</button>
				<span className="w-8 text-center tabular-nums text-[0.9375rem] text-ink">
					{count}
				</span>
				<button
					type="button"
					onClick={() => onAdd(1)}
					disabled={soldOut || count >= ceiling}
					aria-label={`One more ${item.name}`}
					className="grid h-9 w-9 place-items-center rounded-full border border-green text-green transition-colors hover:bg-green hover:text-paper disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-green"
				>
					+
				</button>
			</span>
		</li>
	);
}
