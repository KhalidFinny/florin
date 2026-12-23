import { useEffect, useRef } from "react";

/**
 * The brand name held behind the hero: one faint Florin centred in the paper, drifting a
 * little against the pointer so the ground has depth without any scenery.
 */
export function WordmarkBackdrop() {
	const mark = useRef<HTMLSpanElement>(null);

	useEffect(() => {
		const element = mark.current;
		if (!element) return;

		const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
		let pointerX = 0;
		let pointerY = 0;
		let currentX = 0;
		let currentY = 0;
		let frame = 0;

		function apply(): void {
			if (!element) return;
			element.style.transform = `translate3d(${(currentX * 18).toFixed(2)}px,${(currentY * 12).toFixed(2)}px,0)`;
			frame = 0;
		}

		function tick(): void {
			currentX += (pointerX - currentX) * 0.07;
			currentY += (pointerY - currentY) * 0.07;
			if (!frame) frame = requestAnimationFrame(apply);
		}

		function onMove(event: PointerEvent): void {
			if (reduced.matches) return;
			pointerX = (event.clientX / window.innerWidth - 0.5) * -2;
			pointerY = (event.clientY / window.innerHeight - 0.5) * -2;
			tick();
		}

		window.addEventListener("pointermove", onMove);
		return () => {
			window.removeEventListener("pointermove", onMove);
			if (frame) cancelAnimationFrame(frame);
		};
	}, []);

	return (
		<div
			aria-hidden="true"
			className="pointer-events-none absolute inset-x-0 top-0 z-0 grid h-[calc(100svh-4.9rem)] place-items-center overflow-hidden pb-[6vh]"
		>
			<span
				ref={mark}
				className="select-none whitespace-nowrap font-latin text-[34vw] italic leading-[0.8] tracking-[-0.01em] text-green opacity-[0.07] sm:text-[26vw]"
			>
				Florin
			</span>
		</div>
	);
}
