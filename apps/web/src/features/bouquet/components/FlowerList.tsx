import { stemPhoto } from "#/features/landing/lib/photos";
import type { Species } from "#/shared/domain/catalogue";
import { formatRupiah } from "#/shared/lib/format";
import { StockCard } from "./StockCard";

/** Every stem the shop has, in the order it sits in the cooler. */
export function FlowerList({
	species,
	counts,
	onPick,
}: {
	species: Species[];
	counts: Record<string, number>;
	onPick: (item: Species) => void;
}) {
	return (
		<div className="grid gap-4">
			{species.map((item) => {
				const count = counts[item.id] ?? 0;
				const soldOut = item.sellable === 0;
				const ceiling =
					item.unitType === "bunch"
						? item.sellable * item.stemsPerUnit
						: item.sellable;

				return (
					<StockCard
						key={item.id}
						name={item.name}
						photo={stemPhoto(item.id)}
						dragId={item.id}
						priceLabel={formatRupiah(item.pricePerUnit)}
						stateLabel={soldOut ? "sold out" : "in stock"}
						count={count}
						soldOut={soldOut || count >= ceiling}
						onPick={() => onPick(item)}
					/>
				);
			})}
		</div>
	);
}
