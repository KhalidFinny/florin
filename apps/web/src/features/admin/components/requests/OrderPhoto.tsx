import { useRef } from "react";
import type { Order } from "../../api/types";
import { useUploadOrderPhoto } from "../../hooks/useAdminActions";
import { ErrorNote } from "../ui/State";

const MAX_BYTES = 5 * 1024 * 1024;

/** The finished bunch, photographed before the buyer arrives. Closes the gap between the
 * design they composed and the flowers they collect. */
export function OrderPhoto({ order }: { order: Order }) {
	const input = useRef<HTMLInputElement>(null);
	const upload = useUploadOrderPhoto();

	async function pick(file: File) {
		if (file.size > MAX_BYTES) return;
		const buffer = await file.arrayBuffer();
		const bytes = new Uint8Array(buffer);
		let binary = "";
		for (const byte of bytes) binary += String.fromCharCode(byte);
		upload.mutate({
			ref: order.ref,
			contentType: file.type === "image/png" ? "image/png" : "image/jpeg",
			base64: btoa(binary),
		});
	}

	return (
		<div className="grid gap-2 border-t border-line p-4">
			<p className="text-inst-footnote font-semibold text-muted">
				{order.photoUrl ? "Photo sent to the buyer" : "Photo for the buyer"}
			</p>

			{order.photoUrl ? (
				<img
					src={order.photoUrl}
					alt="The finished bunch"
					className="w-full max-w-[240px] rounded-full border border-line object-cover"
				/>
			) : null}

			{upload.error ? <ErrorNote message={upload.error.message} /> : null}

			<input
				ref={input}
				type="file"
				accept="image/jpeg,image/png"
				className="sr-only"
				onChange={(event) => {
					const file = event.target.files?.[0];
					if (file) void pick(file);
					event.target.value = "";
				}}
			/>

			<button
				type="button"
				onClick={() => input.current?.click()}
				disabled={upload.isPending}
				className="min-h-11 w-fit rounded-full border border-line bg-inst-fill px-3 text-inst-footnote font-semibold text-ink transition-colors hover:bg-inst-ground disabled:opacity-50"
			>
				{upload.isPending
					? "Sending"
					: order.photoUrl
						? "Replace the photo"
						: "Attach a photo"}
			</button>
			<p className="text-inst-footnote text-muted">
				Under 5 MB, JPEG or PNG. The buyer sees it on their tracking page.
			</p>
		</div>
	);
}
