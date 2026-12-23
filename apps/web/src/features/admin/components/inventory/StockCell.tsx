import { useState } from "react";
import type { Species } from "#/shared/domain/catalogue";
import { useSetStock } from "../../hooks/useAdminActions";
import { Button } from "../ui/Button";
import { inputBase } from "../ui/Field";

const LOW_STOCK = 3;

export function StockCell({ item }: { item: Species }) {
	const [value, setValue] = useState(String(item.unitsInStock));
	const [saved, setSaved] = useState(false);
	const save = useSetStock();

	const units = Number(value.replace(/\D/g, ""));
	const dirty = Number.isFinite(units) && units !== item.unitsInStock;
	const low = item.unitsInStock <= LOW_STOCK;

	return (
		<div className="grid gap-1">
			<div className="flex items-center gap-2">
				<span className="text-inst-footnote text-muted lg:hidden">Stock</span>
				<input
					value={value}
					onChange={(event) => {
						setValue(event.target.value);
						setSaved(false);
					}}
					inputMode="numeric"
					aria-label={`${item.name} units in stock`}
					className={`${inputBase} max-w-[88px] px-2 text-right tabular-nums ${
						low
							? "border-inst-warn-ink/40 bg-inst-warn-tint text-inst-warn-ink"
							: "border-line bg-white text-ink"
					}`}
				/>
				<Button
					variant="quiet"
					onClick={() =>
						save.mutate(
							{ id: item.id, unitsInStock: units },
							{
								onSuccess: () => setSaved(true),
							},
						)
					}
					disabled={!dirty || save.isPending}
					className="px-3"
				>
					{save.isPending ? "Saving" : "Save"}
				</Button>
			</div>
			{save.error ? (
				<p role="alert" className="text-inst-caption text-inst-destructive">
					{save.error.message}
				</p>
			) : saved && !dirty ? (
				<p className="text-inst-caption text-muted">Saved</p>
			) : low ? (
				<p className="text-inst-caption text-inst-warn-ink">
					Three or fewer left
				</p>
			) : null}
		</div>
	);
}
