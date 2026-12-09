import {
	Compass,
	Cpu,
	Function as FunctionIcon,
	Power,
	Puzzle,
	Terminal,
} from "@gravity-ui/icons";
import type { ComponentType, SVGProps } from "react";

type DisciplineVisual = {
	dotClass: string;
	Icon: ComponentType<SVGProps<SVGSVGElement>>;
};

const DISCIPLINE_VISUALS: DisciplineVisual[] = [
	{ dotClass: "bg-accent-sky", Icon: Cpu },
	{ dotClass: "bg-accent-purple", Icon: Terminal },
	{ dotClass: "bg-accent-orange", Icon: Power },
	{ dotClass: "bg-accent-teal", Icon: Compass },
	{ dotClass: "bg-accent-pink", Icon: Puzzle },
	{ dotClass: "bg-accent-green", Icon: FunctionIcon },
];

const VISUAL_INDEX_BY_CODE: Record<string, number> = {
	AEiE: 0,
	ACtE: 1,
};

export function getDisciplineVisual(
	syllabusCode: string,
	index: number,
): DisciplineVisual {
	const visualIndex =
		VISUAL_INDEX_BY_CODE[syllabusCode] ?? index % DISCIPLINE_VISUALS.length;
	return DISCIPLINE_VISUALS[visualIndex] ?? DISCIPLINE_VISUALS[0];
}
