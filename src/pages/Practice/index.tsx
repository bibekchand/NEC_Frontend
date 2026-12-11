import {
	ArrowLeft,
	ArrowRight,
	ArrowRotateLeft,
	Bulb,
	ChevronDown,
	ChevronUp,
	CircleCheck,
	CircleInfo,
	CircleXmark,
} from "@gravity-ui/icons";
import { useQueries, useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import summaryMascot from "../../assets/pages/practice/topic-practice-corgi.png";
import MathText from "../../components/MathText";
import { getDisciplineVisual } from "../../constants/disciplineVisuals";
import { queryKeys } from "../../constants/queryKeys";
import type { Mcq, Subject, Syllabus } from "../../services/syllabus";
import {
	getMcqsBySubtopic,
	getSubjects,
	getSubjectTopicsAndSubtopics,
	getSyllabus,
} from "../../services/syllabus";
import {
	DEFAULT_SYLLABUS_CODE,
	useSelectionStore,
} from "../../stores/selection";

type OptionKey = "A" | "B" | "C" | "D";

function sortSyllabi<T extends { syllabus_code: string }>(items: T[]): T[] {
	return [...items].sort((a, b) => {
		if (a.syllabus_code === DEFAULT_SYLLABUS_CODE) return -1;
		if (b.syllabus_code === DEFAULT_SYLLABUS_CODE) return 1;
		return 0;
	});
}

function plural(count: number, noun: string): string {
	return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

function optionEntries(question: Mcq): { letter: OptionKey; text: string }[] {
	return [
		{ letter: "A", text: question.option_a ?? "" },
		{ letter: "B", text: question.option_b ?? "" },
		{ letter: "C", text: question.option_c ?? "" },
		{ letter: "D", text: question.option_d ?? "" },
	];
}

type AnswerState = {
	selected: OptionKey;
	correct: boolean;
};

function PracticeSkeleton() {
	return (
		<main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-gutter-lg px-page-margin py-gutter-xl">
			<div className="h-6 w-36 animate-pulse rounded bg-light-surface-container" />
			<div className="flex flex-col gap-gutter-sm">
				<div className="h-7 w-48 animate-pulse rounded bg-light-surface-container" />
				<div className="h-10 w-full max-w-md animate-pulse rounded bg-light-surface-container" />
			</div>
			<div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-12">
				<div className="h-[520px] animate-pulse rounded-xl border-2 border-light-outline-variant bg-light-surface-container-low lg:col-span-5" />
				<div className="flex flex-col gap-gutter-lg lg:col-span-7">
					<div className="h-24 animate-pulse rounded-xl border-2 border-light-outline-variant bg-light-surface-container-low" />
					<div className="h-[420px] animate-pulse rounded-xl border-2 border-light-outline-variant bg-light-surface-container-low" />
				</div>
			</div>
		</main>
	);
}

function PracticeError({ onRetry }: { onRetry: () => void }) {
	return (
		<main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center gap-gutter-md px-page-margin py-gutter-xl text-center">
			<p className="font-headline text-title-md text-light-on-surface">
				Could not load practice questions.
			</p>
			<p className="max-w-prose font-body text-body-md text-light-on-surface-variant">
				Check that the backend is running and try again.
			</p>
			<button
				type="button"
				onClick={onRetry}
				className="inline-flex items-center justify-center rounded-full border-2 border-light-on-surface bg-light-primary px-gutter-lg py-gutter-sm font-label text-label-md text-light-on-primary shadow-cartoon-primary transition-all duration-[120ms] hover:bg-light-primary-container active:translate-y-[2px] active:shadow-none"
			>
				Try again
			</button>
		</main>
	);
}

type PracticeContentProps = {
	syllabi: Syllabus[];
	subjects: Subject[];
	activeSyllabusCode: string;
	initialSubjectCode: string;
	initialTopicCode: string;
};

function PracticeContent({
	syllabi,
	subjects,
	activeSyllabusCode,
	initialSubjectCode,
	initialTopicCode,
}: PracticeContentProps) {
	const [activeSubjectCode, setActiveSubjectCode] =
		useState(initialSubjectCode);
	const [activeTopicCode, setActiveTopicCode] = useState(initialTopicCode);
	const [activeSubtopicCode, setActiveSubtopicCode] = useState("");
	const [expandedTopicCodes, setExpandedTopicCodes] = useState<string[]>(
		initialTopicCode ? [initialTopicCode] : [],
	);
	const [questionIndex, setQuestionIndex] = useState(0);
	const [answers, setAnswers] = useState<Record<string, AnswerState>>({});
	const [isShowingSummary, setIsShowingSummary] = useState(false);
	const [showNote, setShowNote] = useState(false);
	const didInitTopicRef = useRef(false);

	const activeSyllabus =
		syllabi.find((syllabus) => syllabus.syllabus_code === activeSyllabusCode) ??
		syllabi[0];
	const activeVisual = getDisciplineVisual(
		activeSyllabus?.syllabus_code,
		activeSyllabus ? syllabi.indexOf(activeSyllabus) : 0,
	);
	const activeSubject =
		subjects.find((subject) => subject.subject_code === activeSubjectCode) ??
		subjects[0];

	const topicsQuery = useQuery({
		queryKey: queryKeys.subjects.topicsAndSubtopics(
			activeSubject?.subject_code ?? "",
		),
		queryFn: () =>
			getSubjectTopicsAndSubtopics(activeSubject?.subject_code ?? ""),
		enabled: Boolean(activeSubject?.subject_code),
		staleTime: 30 * 60 * 1000,
	});

	const topics = topicsQuery.data ?? [];

	// Initialize/sync topic + subtopic when topics load or subject changes.
	useEffect(() => {
		if (!topics.length) return;

		const topicExists = topics.some((t) => t.topic_code === activeTopicCode);
		const nextTopic = topicExists
			? topics.find((t) => t.topic_code === activeTopicCode)
			: topics[0];
		const nextTopicCode = nextTopic?.topic_code ?? "";
		const subtopicExists = nextTopic?.subtopics.some(
			(s) => s.subtopic_code === activeSubtopicCode,
		);
		const nextSubtopicCode = subtopicExists
			? activeSubtopicCode
			: (nextTopic?.subtopics[0]?.subtopic_code ?? "");

		if (!didInitTopicRef.current) {
			// First load: honor initialTopicCode if present.
			const initialTopic =
				topics.find((t) => t.topic_code === initialTopicCode) ?? topics[0];
			const initialTopicCodeResolved = initialTopic?.topic_code ?? "";
			const initialSubtopicCodeResolved =
				initialTopic?.subtopics[0]?.subtopic_code ?? "";
			setActiveTopicCode(initialTopicCodeResolved);
			setActiveSubtopicCode(initialSubtopicCodeResolved);
			setExpandedTopicCodes(
				initialTopicCodeResolved ? [initialTopicCodeResolved] : [],
			);
			didInitTopicRef.current = true;
			return;
		}

		if (nextTopicCode !== activeTopicCode) {
			setActiveTopicCode(nextTopicCode);
		}
		if (nextSubtopicCode !== activeSubtopicCode) {
			setActiveSubtopicCode(nextSubtopicCode);
		}
		setExpandedTopicCodes((current) => {
			if (nextTopicCode && !current.includes(nextTopicCode)) {
				return [...current, nextTopicCode];
			}
			return current;
		});
	}, [topics, activeTopicCode, activeSubtopicCode, initialTopicCode]);

	// When subject changes, reset topic init so we pick first topic of new subject.
	const prevSubjectRef = useRef(activeSubjectCode);
	useEffect(() => {
		if (prevSubjectRef.current !== activeSubjectCode) {
			prevSubjectRef.current = activeSubjectCode;
			didInitTopicRef.current = true; // treat as initialized; we'll pick first topic below
			setActiveTopicCode("");
			setActiveSubtopicCode("");
			setExpandedTopicCodes([]);
			setQuestionIndex(0);
			setAnswers({});
			setIsShowingSummary(false);
			setShowNote(false);
		}
	}, [activeSubjectCode]);

	// When topics arrive for a subject and no topic selected, select first.
	useEffect(() => {
		if (!topics.length) return;
		if (!activeTopicCode) {
			const first = topics[0];
			setActiveTopicCode(first.topic_code);
			setActiveSubtopicCode(first.subtopics[0]?.subtopic_code ?? "");
			setExpandedTopicCodes(first.topic_code ? [first.topic_code] : []);
		}
	}, [topics, activeTopicCode]);

	const activeTopic =
		topics.find((topic) => topic.topic_code === activeTopicCode) ?? topics[0];
	const activeSubtopic =
		activeTopic?.subtopics.find(
			(subtopic) => subtopic.subtopic_code === activeSubtopicCode,
		) ?? activeTopic?.subtopics[0];

	const mcqsQuery = useQuery({
		queryKey: queryKeys.mcqs.bySubtopic(activeSubtopic?.subtopic_code ?? ""),
		queryFn: () => getMcqsBySubtopic(activeSubtopic?.subtopic_code ?? ""),
		enabled: Boolean(activeSubtopic?.subtopic_code),
		staleTime: 10 * 60 * 1000,
	});

	const questions = (mcqsQuery.data ?? []) as Mcq[];
	const questionsLoading = mcqsQuery.isPending && !mcqsQuery.data;
	const questionsError = mcqsQuery.isError && !mcqsQuery.data;

	const safeQuestionIndex =
		questions.length === 0 ? 0 : Math.min(questionIndex, questions.length - 1);
	const currentQuestion = questions[safeQuestionIndex];
	const totalSubtopics = topics.reduce(
		(sum, topic) => sum + topic.subtopics.length,
		0,
	);

	const answerKeyPrefix = `${activeSubject?.subject_code ?? ""}:${
		activeTopic?.topic_code ?? ""
	}:${activeSubtopic?.subtopic_code ?? ""}`;
	const currentAnswer = answers[`${answerKeyPrefix}:${safeQuestionIndex}`];
	const answeredValues = Object.values(answers);
	const correctCount = answeredValues.filter((a) => a.correct).length;

	const toggleTopic = (topicCode: string) => {
		setExpandedTopicCodes((current) =>
			current.includes(topicCode)
				? current.filter((code) => code !== topicCode)
				: [...current, topicCode],
		);
	};

	const selectSubtopic = (topicCode: string, subtopicCode: string) => {
		setActiveTopicCode(topicCode);
		setActiveSubtopicCode(subtopicCode);
		setExpandedTopicCodes((current) =>
			current.includes(topicCode) ? current : [...current, topicCode],
		);
		setQuestionIndex(0);
		setIsShowingSummary(false);
		setShowNote(false);
	};

	const changeSubject = (subjectCode: string) => {
		setActiveSubjectCode(subjectCode);
	};

	const selectOption = (letter: OptionKey) => {
		if (!currentQuestion) return;
		const key = `${answerKeyPrefix}:${safeQuestionIndex}`;
		setAnswers((current) => ({
			...current,
			[key]: { selected: letter, correct: letter === currentQuestion.answer },
		}));
		setShowNote(false);
	};

	const resetSubtopic = () => {
		const prefix = `${answerKeyPrefix}:`;
		setAnswers((current) => {
			const next = { ...current };
			for (const key of Object.keys(next)) {
				if (key.startsWith(prefix)) delete next[key];
			}
			return next;
		});
		setQuestionIndex(0);
		setIsShowingSummary(false);
		setShowNote(false);
	};

	const goToPreviousQuestion = () => {
		if (safeQuestionIndex > 0) {
			setQuestionIndex(safeQuestionIndex - 1);
			setIsShowingSummary(false);
			setShowNote(false);
		}
	};

	const goToNextSubtopic = () => {
		const flattened = topics.flatMap((topic) =>
			topic.subtopics.map((subtopic) => ({
				topicCode: topic.topic_code,
				subtopicCode: subtopic.subtopic_code,
			})),
		);
		if (flattened.length === 0) return;

		const currentFlatIndex = flattened.findIndex(
			(item) =>
				item.topicCode === activeTopic?.topic_code &&
				item.subtopicCode === activeSubtopic?.subtopic_code,
		);
		const nextSubtopic = flattened[(currentFlatIndex + 1) % flattened.length];
		if (!nextSubtopic) return;

		setActiveTopicCode(nextSubtopic.topicCode);
		setActiveSubtopicCode(nextSubtopic.subtopicCode);
		setExpandedTopicCodes((current) =>
			current.includes(nextSubtopic.topicCode)
				? current
				: [...current, nextSubtopic.topicCode],
		);
		setQuestionIndex(0);
		setIsShowingSummary(false);
		setShowNote(false);
	};

	const goToNextQuestion = () => {
		if (safeQuestionIndex < questions.length - 1) {
			setQuestionIndex(safeQuestionIndex + 1);
			setShowNote(false);
			return;
		}
		setIsShowingSummary(true);
		setShowNote(false);
	};

	const openQuestionFromSummary = (index: number) => {
		setQuestionIndex(index);
		setIsShowingSummary(false);
		setShowNote(false);
	};

	const retryQuestions = () => {
		void mcqsQuery.refetch();
	};

	const isAnswered = Boolean(currentAnswer);
	const isLastQuestion =
		questions.length > 0 && safeQuestionIndex === questions.length - 1;
	const questionNumber = String(safeQuestionIndex + 1).padStart(2, "0");
	const questionTotal = String(questions.length).padStart(2, "0");
	const progressPercent =
		questions.length > 0
			? Math.round(((safeQuestionIndex + 1) / questions.length) * 100)
			: 0;

	const subtopicAnswers = questions.map(
		(_, index) => answers[`${answerKeyPrefix}:${index}`],
	);
	const answeredCount = subtopicAnswers.filter(Boolean).length;
	const subtopicCorrectCount = subtopicAnswers.filter((a) => a?.correct).length;
	const accuracy =
		questions.length > 0
			? Math.round((subtopicCorrectCount / questions.length) * 100)
			: 0;
	const toReview = questions.length - subtopicCorrectCount;
	const options = currentQuestion ? optionEntries(currentQuestion) : [];

	const topicsLoading = topicsQuery.isPending && !topicsQuery.data;

	return (
		<main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-gutter-lg px-page-margin py-gutter-xl">
			<section className="flex flex-col gap-gutter-sm">
				<Link
					to="/"
					className="inline-flex items-center gap-gutter-xs self-start font-label text-label-md text-light-primary-container transition-colors duration-[120ms] hover:text-light-primary"
				>
					<ArrowLeft className="h-4 w-4" aria-hidden="true" />
					<span>Back to Home</span>
				</Link>

				<div className="flex flex-col gap-gutter-md md:flex-row md:items-center md:justify-between">
					<div className="flex flex-col gap-gutter-xs">
						<div className="flex flex-wrap items-center gap-gutter-sm">
							<span className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-variant px-gutter-sm py-gutter-xs font-label text-label-sm text-light-primary-container">
								<span
									className={`h-2 w-2 rounded-full ${activeVisual?.dotClass ?? "bg-accent-sky"}`}
									aria-hidden="true"
								/>
								<span>
									{activeSyllabus?.syllabus_name ?? "Engineering License Prep"}
								</span>
							</span>
							<span className="inline-flex items-center rounded-md border border-light-on-surface bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-mono text-mono-sm text-light-on-surface">
								{activeSubject?.subject_code ?? "—"}
							</span>
						</div>
						<h1 className="text-balance font-display text-headline-lg text-light-on-surface">
							{activeSubject?.subject_name ?? "Topic Practice"}
						</h1>
					</div>

					<div className="flex shrink-0 flex-wrap items-center gap-gutter-sm">
						<div className="inline-flex items-center gap-gutter-sm rounded-full border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-md py-gutter-xs shadow-cartoon-sm">
							<span className="font-mono text-mono-sm tabular-nums text-light-on-surface">
								{correctCount} / {answeredValues.length} correct
							</span>
						</div>
						<label
							htmlFor="subject-switcher"
							className="shrink-0 font-label text-label-sm text-light-on-surface-variant"
						>
							Subject:
						</label>
						<select
							id="subject-switcher"
							value={activeSubject?.subject_code ?? ""}
							onChange={(event) => {
								changeSubject(event.target.value);
							}}
							disabled={subjects.length === 0 || topicsQuery.isFetching}
							className="rounded-md border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-label text-label-md text-light-on-surface shadow-cartoon-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary disabled:cursor-not-allowed disabled:opacity-60"
						>
							{subjects.map((subject) => (
								<option key={subject.subject_code} value={subject.subject_code}>
									{subject.subject_code} · {subject.subject_name}
								</option>
							))}
						</select>
					</div>
				</div>
			</section>

			<section className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-12">
				<aside
					aria-label="Topics and subtopics"
					className="flex flex-col gap-gutter-md rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-lg shadow-cartoon lg:col-span-5"
				>
					<div className="flex items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-sm">
						<h2 className="shrink-0 font-headline text-title-md text-light-on-surface">
							Topics &amp; Subtopics
						</h2>
						<span className="shrink-0 font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
							{plural(totalSubtopics, "subtopic")}
						</span>
					</div>

					<div className="flex flex-col gap-gutter-sm">
						{topicsLoading ? (
							<p className="font-body text-body-sm text-light-on-surface-variant">
								Loading topics…
							</p>
						) : topics.length ? (
							topics.map((topic, topicIndex) => {
								const isExpanded = expandedTopicCodes.includes(
									topic.topic_code,
								);
								const isTopicActive =
									topic.topic_code === activeTopic?.topic_code;

								return (
									<div
										key={topic.topic_code}
										className="overflow-hidden rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest"
									>
										<button
											type="button"
											onClick={() => toggleTopic(topic.topic_code)}
											className={`flex w-full items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm text-left transition-colors duration-[120ms] ${
												isTopicActive
													? "bg-light-surface-variant"
													: "bg-light-surface-container-low hover:bg-light-surface-container"
											}`}
										>
											<div className="flex min-w-0 flex-col">
												<span className="font-mono text-mono-sm text-light-on-surface-variant">
													Topic {topicIndex + 1} ·{" "}
													{plural(topic.subtopics.length, "subtopic")}
												</span>
												<span className="font-headline text-label-lg text-light-on-surface">
													{topic.topic_name}
												</span>
											</div>
											{isExpanded ? (
												<ChevronUp
													className="h-5 w-5 shrink-0 text-light-on-surface-variant"
													aria-hidden="true"
												/>
											) : (
												<ChevronDown
													className="h-5 w-5 shrink-0 text-light-on-surface-variant"
													aria-hidden="true"
												/>
											)}
										</button>

										{isExpanded ? (
											<div className="flex flex-col gap-gutter-xs border-t border-light-outline-variant bg-light-surface-container-lowest p-gutter-xs">
												{topic.subtopics.length ? (
													topic.subtopics.map((subtopic) => {
														const isSubActive =
															topic.topic_code === activeTopic?.topic_code &&
															subtopic.subtopic_code ===
																activeSubtopic?.subtopic_code;

														return (
															<button
																key={subtopic.subtopic_code}
																type="button"
																onClick={() =>
																	selectSubtopic(
																		topic.topic_code,
																		subtopic.subtopic_code,
																	)
																}
																className={`flex w-full items-center justify-between gap-gutter-sm rounded-md px-gutter-sm py-gutter-sm text-left transition-colors duration-[120ms] ${
																	isSubActive
																		? "bg-light-primary text-light-on-primary"
																		: "text-light-on-surface hover:bg-light-surface-container-low"
																}`}
															>
																<span
																	className={`font-label text-label-md ${
																		isSubActive
																			? "text-light-on-primary"
																			: "text-light-on-surface"
																	}`}
																>
																	{subtopic.subtopic_name}
																</span>
																{isSubActive && questionsLoading ? (
																	<span
																		className={`shrink-0 font-mono text-mono-sm tabular-nums ${
																			isSubActive
																				? "text-light-on-primary"
																				: "text-light-on-surface-variant"
																		}`}
																	>
																		…
																	</span>
																) : null}
															</button>
														);
													})
												) : (
													<p className="px-gutter-sm py-gutter-sm font-body text-body-sm text-light-on-surface-variant">
														No subtopics available for this topic yet.
													</p>
												)}
											</div>
										) : null}
									</div>
								);
							})
						) : (
							<p className="font-body text-body-sm text-light-on-surface-variant">
								No topics are available for this subject yet.
							</p>
						)}
					</div>
				</aside>

				<div className="flex flex-col gap-gutter-lg lg:col-span-7">
					<div className="overflow-hidden rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest shadow-cartoon-sm">
						<div className="flex flex-col gap-gutter-sm px-gutter-lg py-gutter-md sm:flex-row sm:items-center sm:justify-between">
							<div className="flex flex-col gap-gutter-xs">
								<span className="font-label text-label-sm text-light-on-surface-variant">
									Topic: {activeTopic?.topic_name ?? "—"}
								</span>
								<h2 className="font-headline text-title-md text-light-on-surface">
									{activeSubtopic?.subtopic_name ?? "Select a subtopic"}
								</h2>
							</div>
							<div className="flex shrink-0 items-center gap-gutter-sm">
								<span className="inline-flex items-center rounded-full bg-light-surface-variant px-gutter-md py-gutter-xs font-mono text-mono-sm tabular-nums text-light-primary-container">
									{isShowingSummary
										? "Summary"
										: questionsLoading
											? "Loading…"
											: questions.length > 0
												? `Q ${questionNumber} / ${questionTotal}`
												: "No questions"}
								</span>
							</div>
						</div>
						<div className="h-1.5 w-full bg-light-surface-container">
							<div
								className="h-full bg-light-primary transition-all duration-[220ms] ease-out"
								style={{
									width: `${isShowingSummary ? 100 : progressPercent}%`,
								}}
							/>
						</div>
					</div>

					{!isShowingSummary ? (
						<>
							<article className="flex flex-col gap-gutter-lg rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-xl shadow-cartoon">
								<div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-sm">
									<div className="flex flex-wrap items-center gap-gutter-xs">
										{questionsLoading ? (
											<span className="font-mono text-mono-sm text-light-on-surface-variant">
												Loading questions…
											</span>
										) : (
											questions.map((mcq, index) => {
												const key = `${answerKeyPrefix}:${index}`;
												const answer = answers[key];
												const isCurrent = index === safeQuestionIndex;
												const pillClass = isCurrent
													? "border-light-primary bg-light-primary text-light-on-primary"
													: answer?.correct
														? "border-success bg-success-container text-on-success-container"
														: answer
															? "border-light-error bg-light-error-container text-light-on-error-container"
															: "border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:border-light-on-surface";

												return (
													<button
														key={mcq.id}
														type="button"
														onClick={() => {
															setQuestionIndex(index);
															setShowNote(false);
														}}
														className={`h-8 w-8 rounded-md border-2 font-mono text-mono-sm tabular-nums transition-colors duration-[120ms] ${pillClass}`}
														aria-label={`Go to question ${index + 1}`}
													>
														{index + 1}
													</button>
												);
											})
										)}
									</div>
									<button
										type="button"
										onClick={resetSubtopic}
										disabled={questions.length === 0}
										className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-on-surface-variant transition-colors hover:text-light-on-surface disabled:cursor-not-allowed disabled:opacity-50"
									>
										<ArrowRotateLeft className="h-4 w-4" aria-hidden="true" />
										<span>Reset subtopic</span>
									</button>
								</div>

								{questionsLoading ? (
									<div className="flex flex-col gap-gutter-md">
										<div className="h-5 w-4/5 animate-pulse rounded bg-light-surface-container" />
										<div className="h-5 w-2/3 animate-pulse rounded bg-light-surface-container" />
										<div className="mt-gutter-sm flex flex-col gap-gutter-md">
											{["a", "b", "c", "d"].map((k) => (
												<div
													key={k}
													className="h-14 animate-pulse rounded-lg border-2 border-light-outline-variant bg-light-surface-container-low"
												/>
											))}
										</div>
									</div>
								) : questionsError ? (
									<div className="flex flex-col items-start gap-gutter-sm rounded-lg border-2 border-light-outline-variant bg-light-surface-container-low p-gutter-lg">
										<p className="font-body text-body-md text-light-on-surface">
											Could not load questions for this subtopic.
										</p>
										<button
											type="button"
											onClick={retryQuestions}
											className="inline-flex items-center justify-center rounded-full border-2 border-light-on-surface bg-light-primary px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-primary shadow-cartoon-sm transition-all duration-[120ms] hover:bg-light-primary-container active:translate-y-[1px] active:shadow-none"
										>
											Try again
										</button>
									</div>
								) : currentQuestion ? (
									<MathText
										text={currentQuestion.question}
										className="block text-pretty font-body text-body-lg text-light-on-surface"
									/>
								) : (
									<p className="font-body text-body-lg text-light-on-surface-variant">
										No questions are available for this subtopic yet. Pick
										another subtopic from the list on the left.
									</p>
								)}

								{!questionsLoading && !questionsError ? (
									<fieldset className="flex flex-col gap-gutter-md">
										<legend className="sr-only">Answer options</legend>
										{options.map((option) => {
											const isCorrectOption =
												currentQuestion &&
												option.letter === currentQuestion.answer;
											const isSelectedOption =
												currentAnswer?.selected === option.letter;
											const rowClass = !isAnswered
												? "border-light-on-surface bg-light-surface-container-lowest shadow-cartoon-sm hover:bg-light-surface-container-low"
												: isCorrectOption
													? "border-success bg-success-container"
													: isSelectedOption
														? "border-light-error bg-light-error-container"
														: "border-light-outline-variant bg-light-surface-container-lowest opacity-70";
											const badgeClass = !isAnswered
												? "border-light-outline-variant bg-light-surface-container text-light-on-surface"
												: isCorrectOption
													? "border-on-success-container bg-success text-on-success"
													: isSelectedOption
														? "border-light-on-error-container bg-light-error text-light-on-error"
														: "border-light-outline-variant bg-light-surface-container text-light-on-surface-variant";

											return (
												<button
													key={option.letter}
													type="button"
													aria-pressed={isSelectedOption}
													onClick={() => selectOption(option.letter)}
													className={`flex w-full items-center gap-gutter-md rounded-lg border-2 p-gutter-md text-left transition-all duration-[120ms] ${rowClass}`}
												>
													<span
														className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border font-mono text-mono-md ${badgeClass}`}
													>
														{option.letter}
													</span>
													<MathText
														text={option.text}
														className="flex-1 text-pretty font-body text-body-md text-light-on-surface"
													/>
												</button>
											);
										})}
									</fieldset>
								) : null}

								<footer className="flex items-center justify-between gap-gutter-md border-t border-light-outline-variant pt-gutter-md">
									<button
										type="button"
										onClick={goToPreviousQuestion}
										disabled={safeQuestionIndex === 0 || questions.length === 0}
										className="inline-flex items-center justify-center gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-lg py-gutter-sm font-label text-label-md text-light-on-surface shadow-cartoon-sm transition-all duration-[120ms] hover:bg-light-surface-container-low active:translate-y-[1px] active:shadow-none disabled:cursor-not-allowed disabled:border-light-outline-variant disabled:bg-light-surface-container disabled:text-light-on-surface-variant disabled:shadow-none"
									>
										<ArrowLeft className="h-4 w-4" aria-hidden="true" />
										<span>Previous</span>
									</button>

									<button
										type="button"
										onClick={goToNextQuestion}
										disabled={questions.length === 0}
										className="inline-flex items-center justify-center gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-primary px-gutter-lg py-gutter-sm font-label text-label-md text-light-on-primary shadow-cartoon-primary transition-all duration-[120ms] hover:bg-light-primary-container active:translate-y-[2px] active:shadow-none disabled:cursor-not-allowed disabled:border-light-outline-variant disabled:bg-light-surface-container disabled:text-light-on-surface-variant disabled:shadow-none"
									>
										<span>
											{isLastQuestion ? "Finish Subtopic" : "Next Question"}
										</span>
										<ArrowRight className="h-4 w-4" aria-hidden="true" />
									</button>
								</footer>
							</article>

							{currentAnswer && currentQuestion ? (
								<section
									className="flex flex-col gap-gutter-md"
									aria-live="polite"
								>
									<article className="flex flex-col gap-gutter-sm rounded-xl border-2 border-light-on-surface bg-light-surface-container-low p-gutter-lg shadow-cartoon">
										<header className="flex flex-wrap items-center justify-between gap-gutter-md">
											<div className="flex items-center gap-gutter-sm">
												{currentAnswer.correct ? (
													<CircleCheck
														className="h-5 w-5 text-success"
														aria-hidden="true"
													/>
												) : (
													<CircleInfo
														className="h-5 w-5 text-light-error"
														aria-hidden="true"
													/>
												)}
												<h3 className="font-headline text-title-md text-light-on-surface">
													{currentAnswer.correct
														? "Correct!"
														: "Review Explanation"}
												</h3>
											</div>
											<div className="flex items-center gap-gutter-sm">
												<span className="inline-flex items-center rounded-md border border-on-success-container bg-success-container px-gutter-sm py-gutter-xs font-mono text-mono-sm text-on-success-container">
													Answer: {currentQuestion.answer}
												</span>
												{currentQuestion.note?.trim() ? (
													<button
														type="button"
														onClick={() => setShowNote((v) => !v)}
														className="inline-flex items-center gap-gutter-xs rounded-md border border-light-on-surface bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-label text-label-sm text-light-on-surface transition-colors hover:bg-light-surface-container"
													>
														<Bulb
															className="h-4 w-4 text-accent-orange"
															aria-hidden="true"
														/>
														<span>{showNote ? "Hide Note" : "Show Note"}</span>
													</button>
												) : null}
											</div>
										</header>
										<MathText
											text={
												currentQuestion.explanation?.trim() ||
												"No explanation is available for this question yet."
											}
											className="block text-pretty font-body text-body-md text-light-on-surface"
										/>
										{showNote && currentQuestion.note?.trim() ? (
											<div className="mt-gutter-xs border-t border-light-outline-variant pt-gutter-sm">
												<MathText
													text={currentQuestion.note}
													className="block text-pretty font-body text-body-sm text-light-on-surface"
												/>
											</div>
										) : null}
									</article>
								</section>
							) : null}
						</>
					) : (
						<article className="flex flex-col gap-gutter-lg rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-xl shadow-cartoon">
							<div className="flex flex-col gap-gutter-lg border-b border-light-outline-variant pb-gutter-md sm:flex-row sm:items-center sm:justify-between">
								<div className="flex flex-1 flex-col gap-gutter-xs">
									<span className="inline-flex items-center self-start rounded-full bg-light-surface-variant px-gutter-sm py-gutter-xs font-label text-label-sm text-light-primary-container">
										Subtopic Summary
									</span>
									<h2 className="text-balance font-display text-headline-lg text-light-on-surface">
										{activeSubtopic?.subtopic_name ?? "Subtopic"}
									</h2>
									<p className="text-pretty font-body text-body-md text-light-on-surface-variant">
										Nice work finishing this subtopic. Review your score or
										click any question below to revisit it.
									</p>
								</div>
								<div className="flex shrink-0 justify-center">
									<img
										src={summaryMascot}
										alt="Er. License Prep mascot reviewing subtopic summary"
										className="aspect-[4/3] w-32 select-none object-contain mix-blend-multiply"
									/>
								</div>
							</div>

							<div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-3">
								<div className="flex flex-col gap-gutter-xs rounded-lg border-2 border-light-on-surface bg-light-surface-container-low p-gutter-md">
									<span className="font-label text-label-sm text-light-on-surface-variant">
										Score
									</span>
									<span className="font-display text-headline-md tabular-nums text-light-on-surface">
										{subtopicCorrectCount} / {questions.length}
									</span>
								</div>
								<div className="flex flex-col gap-gutter-xs rounded-lg border-2 border-light-on-surface bg-success-container p-gutter-md">
									<span className="font-label text-label-sm text-on-success-container">
										Accuracy
									</span>
									<span className="font-display text-headline-md tabular-nums text-on-success-container">
										{accuracy}%
									</span>
								</div>
								<div className="flex flex-col gap-gutter-xs rounded-lg border-2 border-light-on-surface bg-light-surface-container-low p-gutter-md">
									<span className="font-label text-label-sm text-light-on-surface-variant">
										Answered
									</span>
									<span className="font-display text-headline-md tabular-nums text-light-on-surface">
										{answeredCount} / {questions.length}
									</span>
								</div>
							</div>

							<div className="flex flex-col gap-gutter-sm">
								<div className="flex items-center justify-between gap-gutter-md">
									<h3 className="font-headline text-title-md text-light-on-surface">
										Question Breakdown
									</h3>
									<span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
										{subtopicCorrectCount} correct · {toReview} to review
									</span>
								</div>
								<div className="flex flex-col gap-gutter-sm">
									{questions.map((mcq, index) => {
										const answer = subtopicAnswers[index];
										const isCorrect = Boolean(answer?.correct);
										const isAnsweredRow = Boolean(answer);
										const rowClass = isCorrect
											? "border-light-outline-variant hover:border-light-on-surface hover:bg-light-surface-container-low"
											: isAnsweredRow
												? "border-light-error bg-light-error-container/30 hover:bg-light-error-container/50"
												: "border-light-outline-variant bg-light-surface-container-low hover:border-light-on-surface";
										const numClass = isCorrect
											? "bg-success text-on-success"
											: isAnsweredRow
												? "bg-light-error text-light-on-error"
												: "border border-light-outline-variant bg-light-surface-container text-light-on-surface-variant";

										return (
											<button
												key={mcq.id}
												type="button"
												onClick={() => openQuestionFromSummary(index)}
												className={`flex w-full items-center justify-between gap-gutter-md rounded-xl border-2 p-gutter-md text-left transition-colors duration-[120ms] ${rowClass}`}
											>
												<div className="flex min-w-0 items-center gap-gutter-md">
													<span
														className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md font-mono text-mono-sm ${numClass}`}
													>
														Q{index + 1}
													</span>
													<MathText
														text={mcq.question}
														className="min-w-0 flex-1 text-pretty font-body text-body-md text-light-on-surface"
													/>
												</div>
												{isCorrect ? (
													<span className="inline-flex shrink-0 items-center gap-gutter-xs rounded-md border border-success bg-success-container px-gutter-sm py-gutter-xs font-mono text-mono-sm text-on-success-container">
														<CircleCheck
															className="h-4 w-4"
															aria-hidden="true"
														/>
														<span>{mcq.answer} · Correct</span>
													</span>
												) : isAnsweredRow ? (
													<span className="inline-flex shrink-0 items-center gap-gutter-xs rounded-md border border-light-error bg-light-error-container px-gutter-sm py-gutter-xs font-mono text-mono-sm text-light-on-error-container">
														<CircleXmark
															className="h-4 w-4"
															aria-hidden="true"
														/>
														<span>
															Picked {answer?.selected} · Ans {mcq.answer}
														</span>
													</span>
												) : (
													<span className="inline-flex shrink-0 items-center gap-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-mono text-mono-sm text-light-on-surface-variant">
														<span>Unanswered</span>
													</span>
												)}
											</button>
										);
									})}
								</div>
							</div>

							<footer className="flex flex-wrap items-center justify-between gap-gutter-md border-t border-light-outline-variant pt-gutter-md">
								<button
									type="button"
									onClick={resetSubtopic}
									className="inline-flex items-center justify-center gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-lg py-gutter-sm font-label text-label-md text-light-on-surface shadow-cartoon-sm transition-all duration-[120ms] hover:bg-light-surface-container-low active:translate-y-[1px] active:shadow-none"
								>
									<ArrowRotateLeft className="h-4 w-4" aria-hidden="true" />
									<span>Retry Subtopic</span>
								</button>

								<button
									type="button"
									onClick={goToNextSubtopic}
									className="inline-flex items-center justify-center gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-primary px-gutter-lg py-gutter-sm font-label text-label-md text-light-on-primary shadow-cartoon-primary transition-all duration-[120ms] hover:bg-light-primary-container active:translate-y-[2px] active:shadow-none"
								>
									<span>Next Subtopic</span>
									<ArrowRight className="h-4 w-4" aria-hidden="true" />
								</button>
							</footer>
						</article>
					)}
				</div>
			</section>
		</main>
	);
}

export default function Practice() {
	const [searchParams] = useSearchParams();
	const disciplineParam = searchParams.get("discipline") ?? "";
	const subjectParam = searchParams.get("subject") ?? "";
	const topicParam = searchParams.get("topic") ?? "";

	const syllabusQuery = useQuery({
		queryKey: queryKeys.syllabus.all(),
		queryFn: getSyllabus,
		staleTime: 30 * 60 * 1000,
	});

	const syllabi = sortSyllabi(syllabusQuery.data ?? []);

	const subjectQueries = useQueries({
		queries: syllabi.map((syllabus) => ({
			queryKey: queryKeys.syllabus.subjects(syllabus.syllabus_code),
			queryFn: () => getSubjects(syllabus.syllabus_code),
			staleTime: 30 * 60 * 1000,
			enabled: syllabi.length > 0,
		})),
	});

	const allSubjectsLoaded =
		syllabi.length > 0 &&
		subjectQueries.length === syllabi.length &&
		subjectQueries.every((q) => q.data !== undefined);

	const isInitialLoading =
		syllabusQuery.isPending || (syllabi.length > 0 && !allSubjectsLoaded);

	const hasInitialError =
		(syllabusQuery.isError && !syllabusQuery.data) ||
		(syllabi.length > 0 &&
			subjectQueries.some((q) => q.isError && !q.data) &&
			!allSubjectsLoaded);

	if (isInitialLoading) return <PracticeSkeleton />;

	if (hasInitialError || !syllabusQuery.data) {
		return (
			<PracticeError
				onRetry={() => {
					void syllabusQuery.refetch();
					for (const q of subjectQueries) void q.refetch();
				}}
			/>
		);
	}

	const storedCode = useSelectionStore.getState().selectedSyllabusCode;
	const chosenSyllabus =
		syllabi.find((syllabus) => syllabus.syllabus_code === disciplineParam) ??
		syllabi.find((syllabus) => syllabus.syllabus_code === storedCode) ??
		syllabi.find(
			(syllabus) => syllabus.syllabus_code === DEFAULT_SYLLABUS_CODE,
		) ??
		syllabi[0] ??
		null;

	const chosenSyllabusIndex = chosenSyllabus
		? syllabi.findIndex(
				(syllabus) => syllabus.syllabus_code === chosenSyllabus.syllabus_code,
			)
		: -1;
	const subjects =
		chosenSyllabusIndex >= 0
			? ((subjectQueries[chosenSyllabusIndex]?.data as Subject[] | undefined) ??
				[])
			: [];
	const chosenSubject =
		subjects.find((subject) => subject.subject_code === subjectParam) ??
		subjects[0] ??
		null;

	return (
		<PracticeContent
			key={`${chosenSyllabus?.syllabus_code ?? ""}:${chosenSubject?.subject_code ?? ""}:${topicParam}`}
			syllabi={syllabi}
			subjects={subjects}
			activeSyllabusCode={chosenSyllabus?.syllabus_code ?? ""}
			initialSubjectCode={chosenSubject?.subject_code ?? ""}
			initialTopicCode={topicParam}
		/>
	);
}
