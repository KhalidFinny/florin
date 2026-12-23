import type { OrderStatus } from "../../api/types";
import { STATUS_LABEL, STATUS_TONE } from "../../lib/status";

export function StatusChip({ status }: { status: OrderStatus }) {
	return (
		<span
			className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-inst-caption font-semibold ${STATUS_TONE[status]}`}
		>
			<span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
			{STATUS_LABEL[status]}
		</span>
	);
}
