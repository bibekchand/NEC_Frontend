import type { Transition, Variants } from "motion/react";

export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_IN_OUT: [number, number, number, number] = [0.4, 0, 0.2, 1];

export const motionDurations = {
	micro: 0.14,
	button: 0.16,
	component: 0.24,
	page: 0.28,
	modal: 0.22,
	exit: 0.14,
	stagger: 0.045,
} as const;

export const transitions = {
	micro: { duration: motionDurations.micro, ease: EASE_OUT },
	button: { duration: motionDurations.button, ease: EASE_OUT },
	component: { duration: motionDurations.component, ease: EASE_OUT },
	state: { duration: motionDurations.component, ease: EASE_IN_OUT },
	page: { duration: motionDurations.page, ease: EASE_OUT },
	exit: { duration: motionDurations.exit, ease: EASE_IN_OUT },
	modal: { duration: motionDurations.modal, ease: EASE_OUT },
} satisfies Record<string, Transition>;

export const navigationLockMs = 180;

export const autoAnimateOptions = {
	duration: 220,
	easing: "cubic-bezier(0.22, 1, 0.36, 1)",
} as const;

export const fadeInVariants: Variants = {
	hidden: { opacity: 0 },
	visible: {
		opacity: 1,
		transition: { duration: motionDurations.component, ease: EASE_OUT },
	},
};

export const fadeUpVariants: Variants = {
	hidden: { opacity: 0, y: 10 },
	visible: {
		opacity: 1,
		y: 0,
		transition: transitions.component,
	},
};

export const staggerContainerVariants: Variants = {
	hidden: {},
	visible: {
		transition: {
			staggerChildren: motionDurations.stagger,
			delayChildren: 0.03,
		},
	},
};

export const pageVariants: Variants = {
	initial: { opacity: 0, y: 6 },
	animate: { opacity: 1, y: 0, transition: transitions.page },
	exit: { opacity: 0, y: -4, transition: transitions.exit },
};

export const questionSlideVariants: Variants = {
	enter: (direction: number) => ({
		opacity: 0,
		x: direction >= 0 ? 18 : -18,
	}),
	center: {
		opacity: 1,
		x: 0,
		transition: transitions.component,
	},
	exit: (direction: number) => ({
		opacity: 0,
		x: direction >= 0 ? -14 : 14,
		transition: transitions.exit,
	}),
};

export const summaryCardVariants: Variants = {
	initial: { opacity: 0, y: 12, scale: 0.99 },
	animate: {
		opacity: 1,
		y: 0,
		scale: 1,
		transition: transitions.component,
	},
	exit: { opacity: 0, y: -6, transition: transitions.exit },
};

export const feedbackCardVariants: Variants = {
	initial: { opacity: 0, y: 8 },
	animate: { opacity: 1, y: 0, transition: transitions.component },
	exit: { opacity: 0, y: -4, transition: transitions.exit },
};

export const modalOverlayVariants: Variants = {
	initial: { opacity: 0 },
	animate: { opacity: 1, transition: transitions.micro },
	exit: { opacity: 0, transition: transitions.exit },
};

export const modalPanelVariants: Variants = {
	initial: { opacity: 0, scale: 0.96, y: 8 },
	animate: { opacity: 1, scale: 1, y: 0, transition: transitions.modal },
	exit: { opacity: 0, scale: 0.97, y: 4, transition: transitions.exit },
};
