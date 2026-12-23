import { useQuery } from "@tanstack/react-query";
import { formatRupiah } from "#/shared/lib/format";
import { adminOverviewQuery, adminSpeciesQuery } from "../../api/queries";
import { InventoryRow } from "../inventory/InventoryRow";
import { Panel, PanelHead } from "../ui/Panel";
import { Empty, ErrorNote, Loading } from "../ui/State";

export function InventoryView() {
	const species = useQuery(adminSpeciesQuery);
	const overview = useQuery(adminOverviewQuery);

	return (
		<Panel>
			<PanelHead
				title="Inventory"
				note={
					overview.data
						? `${formatRupiah(overview.data.stock.value)} on the shelf`
						: undefined
				}
			/>

			{species.isPending ? (
				<Loading label="Reading stock" />
			) : species.error ? (
				<ErrorNote message={species.error.message} />
			) : species.data.length === 0 ? (
				<Empty
					title="No species yet"
					note="Seed the shop database and the stock list appears here."
				/>
			) : (
				<>
					<div className="hidden grid-cols-[minmax(0,1fr)_210px_140px_200px] gap-5 border-b border-line bg-inst-ground px-4 py-2 text-inst-footnote font-semibold text-muted lg:grid">
						<span>Species</span>
						<span>Stock</span>
						<span className="text-right">Value</span>
						<span>Photo</span>
					</div>
					<ul>
						{species.data.map((item) => (
							<InventoryRow key={item.id} item={item} />
						))}
					</ul>
				</>
			)}
		</Panel>
	);
}
