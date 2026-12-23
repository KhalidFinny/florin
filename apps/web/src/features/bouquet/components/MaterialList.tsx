import { formatRupiah } from "#/shared/lib/format";
import { type Material, materialSurface } from "../lib/materials";
import { StockCard } from "./StockCard";

/** Paper, ribbon and extras share one shape: name, a swatch, and whether it costs anything. */
export function MaterialList({
	items,
	selected,
	onPick,
}: {
	items: Material[];
	selected: string | null;
	onPick: (item: Material) => void;
}) {
	return (
		<div className="grid gap-4">
			{items.map((item) => (
				<StockCard
					key={item.id}
					name={item.name}
					surface={materialSurface(item)}
					label={item.color ? undefined : item.note}
					dragId={item.id}
					priceLabel={
						item.price === null
							? "included"
							: item.price === 0
								? "no charge"
								: formatRupiah(item.price)
					}
					stateLabel={
						selected === item.id
							? "chosen"
							: item.color
								? item.note
								: "optional"
					}
					onPick={() => onPick(item)}
				/>
			))}
		</div>
	);
}
