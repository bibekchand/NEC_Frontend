import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

const POINTER_SELECTOR =
	"[data-cursor='pointer'], button, a, select, summary, [role='button'], [role='tab']";

const TIDBIT_COLORS = [
	"#0075DE",
	"#FACC15",
	"#FF64C8",
	"#1AAE39",
	"#DD5B00",
	"#62AEF0",
];

function tidbitMarkup(shape: string, color: string) {
	if (shape === "star") {
		return `<svg width="14" height="14" viewBox="0 0 16 16"><path d="M8 1L10 6L15 8L10 10L8 15L6 10L1 8L6 6Z" fill="${color}" stroke="#111110" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
	}
	if (shape === "plus") {
		return `<svg width="12" height="12" viewBox="0 0 12 12"><path d="M6 1V11M1 6H11" stroke="#111110" stroke-width="3.6" stroke-linecap="round"/><path d="M6 1V11M1 6H11" stroke="${color}" stroke-width="2" stroke-linecap="round"/></svg>`;
	}
	if (shape === "spark") {
		return `<svg width="12" height="12" viewBox="0 0 12 12"><path d="M2 10L10 2" stroke="#111110" stroke-width="3.4" stroke-linecap="round"/><path d="M2 10L10 2" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/></svg>`;
	}
	return `<svg width="10" height="10" viewBox="0 0 10 10"><circle cx="5" cy="5" r="3.5" fill="${color}" stroke="#111110" stroke-width="1.6"/></svg>`;
}

function spawnTidbits(x: number, y: number, spawned: Set<HTMLElement>) {
	const ring = document.createElement("div");
	ring.className = "tidbit-ring";
	ring.style.left = `${x}px`;
	ring.style.top = `${y}px`;
	document.body.appendChild(ring);
	spawned.add(ring);
	window.setTimeout(() => {
		ring.remove();
		spawned.delete(ring);
	}, 440);

	const shapes = ["star", "dot", "plus", "spark"];
	const count = 7;

	for (let i = 0; i < count; i++) {
		const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.45 - 0.22);
		const dist = 26 + Math.random() * 28;
		const tx = Math.cos(angle) * dist;
		const ty = Math.sin(angle) * dist;
		const rot = `${Math.round(Math.random() * 140 - 70)}deg`;
		const color = TIDBIT_COLORS[i % TIDBIT_COLORS.length];
		const shape = shapes[i % shapes.length];

		const el = document.createElement("div");
		el.className = "tidbit-particle";
		el.style.left = `${x}px`;
		el.style.top = `${y}px`;
		el.style.setProperty("--tx", `${tx.toFixed(1)}px`);
		el.style.setProperty("--ty", `${ty.toFixed(1)}px`);
		el.style.setProperty("--rot", rot);
		el.style.setProperty("--dur", `${420 + Math.round(Math.random() * 160)}ms`);
		el.innerHTML = tidbitMarkup(shape, color);

		document.body.appendChild(el);
		spawned.add(el);
		window.setTimeout(() => {
			el.remove();
			spawned.delete(el);
		}, 600);
	}
}

export default function CustomCursor() {
	const prefersReducedMotion = useReducedMotion();
	const cursorRef = useRef<HTMLDivElement>(null);
	const [enabled, setEnabled] = useState(false);

	useEffect(() => {
		const finePointerQuery = window.matchMedia(
			"(hover: hover) and (pointer: fine)",
		);
		const sync = () => {
			setEnabled(!prefersReducedMotion && finePointerQuery.matches);
		};
		sync();
		finePointerQuery.addEventListener("change", sync);
		return () => finePointerQuery.removeEventListener("change", sync);
	}, [prefersReducedMotion]);

	useEffect(() => {
		const cursor = cursorRef.current;
		if (!cursor) return;

		const root = document.documentElement;

		if (!enabled) {
			root.classList.remove("has-custom-cursor");
			cursor.style.opacity = "0";
			cursor.classList.remove("is-hover", "is-clicking");
			return;
		}

		root.classList.add("has-custom-cursor");

		let isHovering = false;
		let isClicking = false;
		const spawned = new Set<HTMLElement>();

		const syncVisual = () => {
			cursor.classList.toggle("is-hover", isHovering && !isClicking);
			cursor.classList.toggle("is-clicking", isClicking);
		};

		const handlePointerMove = (event: PointerEvent) => {
			if (event.pointerType === "touch") return;
			cursor.style.opacity = "1";
			cursor.style.transform = `translate(${event.clientX - 5}px, ${event.clientY - 3}px)`;
			const target = event.target;
			isHovering =
				target instanceof Element && Boolean(target.closest(POINTER_SELECTOR));
			syncVisual();
		};

		const handlePointerLeave = () => {
			cursor.style.opacity = "0";
			isClicking = false;
			isHovering = false;
			syncVisual();
		};

		const handlePointerDown = (event: PointerEvent) => {
			if (event.pointerType === "touch" || event.button !== 0) return;
			cursor.style.opacity = "1";
			cursor.style.transform = `translate(${event.clientX - 5}px, ${event.clientY - 3}px)`;
			isClicking = true;
			syncVisual();
			spawnTidbits(event.clientX, event.clientY, spawned);
		};

		const handlePointerUp = () => {
			if (!isClicking) return;
			isClicking = false;
			syncVisual();
		};

		window.addEventListener("pointermove", handlePointerMove, {
			passive: true,
		});
		window.addEventListener("pointerdown", handlePointerDown, {
			passive: true,
		});
		window.addEventListener("pointerup", handlePointerUp, { passive: true });
		window.addEventListener("pointercancel", handlePointerUp, {
			passive: true,
		});
		window.addEventListener("blur", handlePointerLeave);
		root.addEventListener("pointerleave", handlePointerLeave);

		return () => {
			root.classList.remove("has-custom-cursor");
			cursor.style.opacity = "0";
			cursor.classList.remove("is-hover", "is-clicking");
			window.removeEventListener("pointermove", handlePointerMove);
			window.removeEventListener("pointerdown", handlePointerDown);
			window.removeEventListener("pointerup", handlePointerUp);
			window.removeEventListener("pointercancel", handlePointerUp);
			window.removeEventListener("blur", handlePointerLeave);
			root.removeEventListener("pointerleave", handlePointerLeave);
			for (const node of spawned) node.remove();
			spawned.clear();
		};
	}, [enabled]);

	return (
		<div
			ref={cursorRef}
			id="custom-cursor"
			className="site-cursor"
			style={{ opacity: 0 }}
			aria-hidden="true"
		>
			<div className="site-cursor-inner">
				<svg
					className="site-cursor-default"
					width="28"
					height="30"
					viewBox="0 0 28 30"
					fill="none"
					aria-hidden="true"
				>
					<path
						d="M5 3L24 14.5L14.5 17L10.5 26L5 3Z"
						fill="#111110"
						transform="translate(2, 2)"
					/>
					<path
						d="M5 3L24 14.5L14.5 17L10.5 26L5 3Z"
						fill="#FFFFFF"
						stroke="#111110"
						strokeWidth="2.5"
						strokeLinejoin="round"
					/>
					<path
						d="M8.5 8.5L16.5 13.5L12 14.8L10.2 19L8.5 8.5Z"
						fill="#0075DE"
					/>
				</svg>

				<svg
					className="site-cursor-hover"
					width="30"
					height="30"
					viewBox="0 0 30 30"
					fill="none"
					aria-hidden="true"
				>
					<path
						d="M12 4C12 2.9 12.9 2 14 2C15.1 2 16 2.9 16 4V12.5C16.7 12.2 17.5 12.2 18.2 12.6C18.9 12.3 19.8 12.4 20.5 12.9C21.3 12.7 22.3 13.1 22.8 13.9C23.2 14.6 23.2 15.6 23.1 17.2C22.9 20.8 21.2 25 16.8 25H13.5C10.5 25 8.5 22.8 7.4 20.2L5.6 16C5.2 15 5.7 13.9 6.7 13.5C7.6 13.1 8.7 13.5 9.2 14.4L10.8 17.2V4H12Z"
						fill="#111110"
						transform="translate(1.5, 1.5)"
					/>
					<path
						d="M12 4C12 2.9 12.9 2 14 2C15.1 2 16 2.9 16 4V12.5C16.7 12.2 17.5 12.2 18.2 12.6C18.9 12.3 19.8 12.4 20.5 12.9C21.3 12.7 22.3 13.1 22.8 13.9C23.2 14.6 23.2 15.6 23.1 17.2C22.9 20.8 21.2 25 16.8 25H13.5C10.5 25 8.5 22.8 7.4 20.2L5.6 16C5.2 15 5.7 13.9 6.7 13.5C7.6 13.1 8.7 13.5 9.2 14.4L10.8 17.2V4H12Z"
						fill="#FFFFFF"
						stroke="#111110"
						strokeWidth="2.2"
						strokeLinejoin="round"
					/>
					<circle cx="14" cy="4.5" r="1.5" fill="#0075DE" />
				</svg>

				<svg
					className="site-cursor-click"
					width="30"
					height="30"
					viewBox="0 0 30 30"
					fill="none"
					aria-hidden="true"
				>
					<path
						d="M7 4L25 14L15.5 16.8L12 26L7 4Z"
						fill="#111110"
						transform="translate(1.5, 1.5)"
					/>
					<path
						d="M7 4L25 14L15.5 16.8L12 26L7 4Z"
						fill="#0075DE"
						stroke="#111110"
						strokeWidth="2.4"
						strokeLinejoin="round"
					/>
					<circle
						cx="7"
						cy="4"
						r="3.5"
						fill="#FACC15"
						stroke="#111110"
						strokeWidth="1.8"
					/>
				</svg>
			</div>
		</div>
	);
}
