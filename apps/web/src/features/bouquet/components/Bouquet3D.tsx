import { useEffect, useRef, useState } from "react";
import type { Slot } from "#/shared/domain/catalogue";
import { mountBouquet, type SceneTune } from "../lib/scene";

/** One shared tuning object: a fresh literal would remount the scene on every render. */
export const SHOP_TUNE: SceneTune = {
	pad: 0.98,
	bloom: 1.16,
	height: 1.04,
	spread: 0.44,
};

type Props = {
	slots: Slot[];
	label: string;
	tune?: SceneTune;
};

/** Client only: WebGL cannot be server rendered, so nothing is emitted until hydration. */
export function Bouquet3D({ slots, label, tune }: Props) {
	const host = useRef<HTMLDivElement>(null);
	const [mounted, setMounted] = useState(false);
	const scene = useRef<ReturnType<typeof mountBouquet> | null>(null);
	const first = useRef(slots);

	useEffect(() => setMounted(true), []);

	useEffect(() => {
		if (!mounted || !host.current) return;
		scene.current = mountBouquet(host.current, first.current, tune);
		return () => {
			scene.current?.dispose();
			scene.current = null;
		};
	}, [mounted, tune]);

	useEffect(() => {
		scene.current?.setSlots(slots);
	}, [slots]);

	if (!mounted) {
		return <div className="h-full w-full" aria-hidden="true" />;
	}

	return (
		<div ref={host} role="img" aria-label={label} className="h-full w-full" />
	);
}
