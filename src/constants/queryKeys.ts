export const queryKeys = {
	syllabus: {
		all: () => ["syllabus"] as const,
		pdfLink: (syllabusCode: string) =>
			["syllabus", syllabusCode, "pdf-link"] as const,
		subjects: (syllabusCode: string) =>
			["syllabus", syllabusCode, "subjects"] as const,
	},
	subjects: {
		topicsAndSubtopics: (subjectCode: string) =>
			["subjects", subjectCode, "topics-subtopics"] as const,
		topics: (subjectCode: string) =>
			["subjects", subjectCode, "topics"] as const,
	},
	mcqs: {
		bySubtopic: (subtopicCode: string) =>
			["mcqs", "subtopic", subtopicCode] as const,
	},
} as const;
