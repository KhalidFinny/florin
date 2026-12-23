const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = ["image/png", "image/jpeg"];

export type PhotoPayload =
	| { ok: true; contentType: string; base64: string }
	| { ok: false; message: string };

function toBase64(file: File): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
		reader.onerror = () => reject(reader.error);
		reader.readAsDataURL(file);
	});
}

export async function readPhoto(file: File): Promise<PhotoPayload> {
	if (!ALLOWED.includes(file.type))
		return { ok: false, message: "Send a PNG or JPEG." };
	if (file.size > MAX_BYTES)
		return { ok: false, message: "Keep it under 5 MB." };

	return { ok: true, contentType: file.type, base64: await toBase64(file) };
}
