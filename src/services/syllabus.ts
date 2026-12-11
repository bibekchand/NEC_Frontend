import api from "../api/axios";

export type SubTopic = {
	id: number;
	subtopic_code: string;
	subtopic_name: string;
	topic_id: number;
};

export type Topic = {
	id: number;
	topic_code: string;
	topic_name: string;
	subject_id: number;
	subtopics: SubTopic[];
};

export type Subject = {
	id: number;
	subject_code: string;
	subject_name: string;
	syllabus_id: number;
	topics: Topic[];
};

export type Syllabus = {
	id: number;
	syllabus_code: string;
	syllabus_name: string;
	pdf_link?: string | null;
};

export type Mcq = {
	id: number;
	question: string;
	option_a: string | null;
	option_b: string | null;
	option_c: string | null;
	option_d: string | null;
	answer: string;
	explanation: string | null;
	note?: string | null;
};

export type SubTopicWithMcqs = SubTopic & {
	mcqs: Mcq[];
};

export type TopicWithMcqs = Omit<Topic, "subtopics"> & {
	subtopics: SubTopicWithMcqs[];
};

export type SyllabusPdfLink = {
	syllabus_code: string;
	pdf_link: string;
};

export async function getSyllabus(): Promise<Syllabus[]> {
	const { data } = await api.get<Syllabus[]>("/syllabus");
	return data;
}

export async function getSyllabusPdfLink(
	syllabusCode: string,
): Promise<string | null> {
	try {
		const { data } = await api.get<SyllabusPdfLink>(
			`/syllabus/${encodeURIComponent(syllabusCode)}/pdf-link`,
		);
		return data.pdf_link;
	} catch {
		return null;
	}
}

export async function getSubjects(syllabusCode: string): Promise<Subject[]> {
	const { data } = await api.get<Subject[]>(
		`/syllabus/${encodeURIComponent(syllabusCode)}/subjects`,
	);
	return data;
}

export async function getSubjectTopics(
	subjectCode: string,
): Promise<TopicWithMcqs[]> {
	const { data } = await api.get<TopicWithMcqs[]>(
		`/subject/${encodeURIComponent(subjectCode)}/topics`,
	);
	return data;
}

export async function getSubjectTopicsAndSubtopics(
	subjectCode: string,
): Promise<Topic[]> {
	const { data } = await api.get<Topic[]>(
		`/subject/${encodeURIComponent(subjectCode)}/topics-subtopics`,
	);
	return data;
}

export async function getMcqsBySubtopic(subtopicCode: string): Promise<Mcq[]> {
	const { data } = await api.get<Mcq[]>(
		`/mcq/subtopic-code/${encodeURIComponent(subtopicCode)}`,
	);
	return data;
}
