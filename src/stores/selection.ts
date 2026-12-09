import { create } from "zustand";
import { persist } from "zustand/middleware";

type SelectionState = {
	selectedSyllabusCode: string;
	setSelectedSyllabusCode: (code: string) => void;
};

export const DEFAULT_SYLLABUS_CODE = "AEiE";

export const useSelectionStore = create<SelectionState>()(
	persist(
		(set) => ({
			selectedSyllabusCode: DEFAULT_SYLLABUS_CODE,
			setSelectedSyllabusCode: (code) => set({ selectedSyllabusCode: code }),
		}),
		{ name: "nec-selection" },
	),
);
