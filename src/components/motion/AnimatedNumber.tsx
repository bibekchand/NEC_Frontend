import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { EASE_OUT } from "../../motion/presets";

type AnimatedNumberProps = {
	value: number;
	duration?: number;
	suffix?: string;
	className?: string;
};

export default function AnimatedNumber({
	value,
	duration = 0.55,
	suffix = "",
	className,
}: AnimatedNumberProps) {
	const prefersReducedMotion = useReducedMotion();
	const numberRef = useRef<HTMLSpanElement>(null);

	useEffect(() => {
		const node = numberRef.current;
		if (!node) return;

		if (prefersReducedMotion) {
			node.textContent = `${value}${suffix}`;
			return;
		}

		const controls = animate(0, value, {
			duration,
			ease: EASE_OUT,
			onUpdate: (latest) => {
				node.textContent = `${Math.round(latest)}${suffix}`;
			},
		});
		return () => controls.stop();
	}, [duration, prefersReducedMotion, suffix, value]);

	return (
		<>
			<span ref={numberRef} className={className} aria-hidden="true">
				{prefersReducedMotion ? `${value}${suffix}` : `0${suffix}`}
			</span>
			<span className="sr-only">
				{value}
				{suffix}
			</span>
		</>
	);
}
