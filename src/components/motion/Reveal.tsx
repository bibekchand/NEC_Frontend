import { m } from "motion/react";
import type { ReactNode } from "react";
import { fadeUpVariants, staggerContainerVariants } from "../../motion/presets";

type RevealProps = {
	children: ReactNode;
	className?: string;
};

export function Reveal({ children, className }: RevealProps) {
	return (
		<m.div
			className={className}
			initial="hidden"
			whileInView="visible"
			viewport={{ once: true, amount: 0.08 }}
			variants={fadeUpVariants}
		>
			{children}
		</m.div>
	);
}

export function Stagger({ children, className }: RevealProps) {
	return (
		<m.div
			className={className}
			initial="hidden"
			whileInView="visible"
			viewport={{ once: true, amount: 0.08 }}
			variants={staggerContainerVariants}
		>
			{children}
		</m.div>
	);
}

export function StaggerItem({ children, className }: RevealProps) {
	return (
		<m.div className={className} variants={fadeUpVariants}>
			{children}
		</m.div>
	);
}
