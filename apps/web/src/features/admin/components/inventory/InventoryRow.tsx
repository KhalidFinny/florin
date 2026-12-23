import type { Species } from "#/shared/domain/catalogue";
import { formatRupiah } from "#/shared/lib/format";
import { PhotoCell } from "./PhotoCell";
import { StockCell } from "./StockCell";

export function InventoryRow({ item }: { item: Species }) {
	const unit =
		item.unitType === "bunch"
			? `Bunch of ${item.stemsPerUnit}, ${formatRupiah(item.pricePerUnit)} each`
			: `${formatRupiah(item.pricePerUnit)} per stem`;

	return (
		<li className="grid gap-3 border-b border-line px-4 py-3 last:border-0 lg:grid-cols-[minmax(0,1fr)_210px_140px_200px] lg:items-center lg:gap-5">
			<div className="min-w-0">
				<p className="truncate text-inst-body text-ink">{item.name}</p>
				<p className="text-inst-footnote text-muted">{unit}</p>
			</div>

			<StockCell item={item} />

			<div className="flex items-baseline gap-2 lg:block lg:text-right">
				<span className="text-inst-footnote text-muted lg:hidden">Value</span>
				<span className="text-inst-body tabular-nums text-ink">
					{formatRupiah(item.unitsInStock * item.pricePerUnit)}
				</span>
			</div>

			<PhotoCell item={item} />
		</li>
	);
}
