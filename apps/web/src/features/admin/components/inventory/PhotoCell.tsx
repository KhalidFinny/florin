import { useState } from "react";
import { SpeciesGlyph } from "#/features/bouquet/components/SpeciesGlyph";
import type { Species } from "#/shared/domain/catalogue";
import { useUploadPhoto } from "../../hooks/useAdminActions";
import { readPhoto } from "../../lib/photo";

export function PhotoCell({ item }: { item: Species }) {
	const [error, setError] = useState<string | null>(null);
	const upload = useUploadPhoto();

	async function handleFile(file: File | undefined) {
		if (!file) return;
		setError(null);

		const payload = await readPhoto(file);
		if (!payload.ok) {
			setError(payload.message);
			return;
		}

		upload.mutate({
			id: item.id,
			contentType: payload.contentType,
			base64: payload.base64,
		});
	}

	return (
		<div className="grid gap-1">
			<div className="flex items-center gap-2">
				<span className="size-10 shrink-0 overflow-hidden rounded-full bg-lemon-soft">
					{item.photoUrl ? (
						<img
							src={item.photoUrl}
							alt={item.name}
							className="size-full object-cover"
						/>
					) : (
						<SpeciesGlyph speciesId={item.id} />
					)}
				</span>
				<label className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-inst-fill px-3 text-inst-footnote font-semibold text-ink transition-colors hover:bg-inst-tint has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-forest">
					{upload.isPending ? "Uploading" : "Replace photo"}
					<input
						type="file"
						accept="image/png,image/jpeg"
						className="sr-only"
						disabled={upload.isPending}
						onChange={(event) => handleFile(event.target.files?.[0])}
					/>
				</label>
			</div>
			{error ? (
				<p role="alert" className="text-inst-caption text-inst-destructive">
					{error}
				</p>
			) : upload.error ? (
				<p role="alert" className="text-inst-caption text-inst-destructive">
					{upload.error.message}
				</p>
			) : null}
		</div>
	);
}
