import { m } from "motion/react";
import type { ReactNode } from "react";
import { pageVariants } from "../../motion/presets";

type PageTransitionProps = {
	children: ReactNode;
	className?: string;
};

export default function PageTransition({
	children,
	className,
}: PageTransitionProps) {
	return (
		<m.div
			className={className}
			variants={pageVariants}
			initial="initial"
			animate="animate"
			exit="exit"
		>
			{children}
		</m.div>
	);
}
