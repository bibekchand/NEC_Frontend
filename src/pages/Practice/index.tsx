import {
	ArrowLeft,
	ArrowRight,
	ArrowRotateLeft,
	ChevronDown,
	ChevronUp,
	CircleCheck,
	CircleInfo,
} from "@gravity-ui/icons";
import { Suspense, useState } from "react";
import type { LoaderFunctionArgs } from "react-router";
import {
	Await,
	Link,
	useAsyncValue,
	useLoaderData,
	useNavigate,
	useNavigation,
} from "react-router";
import MathText from "../../components/MathText";
import { getDisciplineVisual } from "../../constants/disciplineVisuals";
import type { Mcq, TopicWithMcqs } from "../../services/syllabus";
import {
	getSubjects,
	getSubjectTopics,
	getSyllabus,
} from "../../services/syllabus";
import {
	DEFAULT_SYLLABUS_CODE,
	useSelectionStore,
} from "../../stores/selection";

function sortSyllabi<T extends { syllabus_code: string }>(items: T[]): T[] {
	return [...items].sort((a, b) => {
		if (a.syllabus_code === DEFAULT_SYLLABUS_CODE) return -1;
		if (b.syllabus_code === DEFAULT_SYLLABUS_CODE) return 1;
		return 0;
	});
}

type AnswerState = {
	selected: string;
	correct: boolean;
};

function plural(count: number, singular: string, pluralForm = `${singular}s`) {
	return `${count} ${count === 1 ? singular : pluralForm}`;
}

function getOptions(mcq: Mcq) {
	return [
		{ letter: "A", text: mcq.option_a },
		{ letter: "B", text: mcq.option_b },
		{ letter: "C", text: mcq.option_c },
		{ letter: "D", text: mcq.option_d },
	].filter((option): option is { letter: string; text: string } =>
		Boolean(option.text?.trim()),
	);
}

type PracticeLoaderData =
	| {
			ok: true;
			syllabi: Awaited<ReturnType<typeof getSyllabus>>;
			subjects: Awaited<ReturnType<typeof getSubjects>>;
			topics: TopicWithMcqs[];
			activeSyllabusCode: string;
			activeSubjectCode: string;
			initialTopicCode: string;
			initialSubtopicCode: string;
	  }
	| { ok: false };

async function loadPracticeData(
	disciplineParam: string,
	subjectParam: string,
	topicParam: string,
): Promise<PracticeLoaderData> {
	try {
		const syllabi = sortSyllabi(await getSyllabus());
		const subjectLists = await Promise.all(
			syllabi.map((syllabus) => getSubjects(syllabus.syllabus_code)),
		);

		const storedCode = useSelectionStore.getState().selectedSyllabusCode;
		const requestedIndex = syllabi.findIndex(
			(syllabus) => syllabus.syllabus_code === disciplineParam,
		);
		const storedIndex = syllabi.findIndex(
			(syllabus) => syllabus.syllabus_code === storedCode,
		);
		const defaultIndex = syllabi.findIndex(
			(syllabus) => syllabus.syllabus_code === DEFAULT_SYLLABUS_CODE,
		);
		const candidateIndexes = syllabi.map((_, index) => index);
		const orderedIndexes = [
			...(requestedIndex >= 0 ? [requestedIndex] : []),
			...(storedIndex >= 0 ? [storedIndex] : []),
			...(defaultIndex >= 0 ? [defaultIndex] : []),
			...candidateIndexes,
		].filter((index, pos, arr) => arr.indexOf(index) === pos);
		const chosenIndex =
			orderedIndexes.find((index) => (subjectLists[index]?.length ?? 0) > 0) ??
			(requestedIndex >= 0 ? requestedIndex : 0);

		const chosenSyllabus = syllabi[chosenIndex];
		const subjects = subjectLists[chosenIndex] ?? [];
		const chosenSubject =
			subjects.find((subject) => subject.subject_code === subjectParam) ??
			subjects[0];

		const topics = chosenSubject
			? await getSubjectTopics(chosenSubject.subject_code)
			: [];
		const chosenTopic =
			topics.find((topic) => topic.topic_code === topicParam) ?? topics[0];

		return {
			ok: true,
			syllabi,
			subjects,
			topics,
			activeSyllabusCode: chosenSyllabus?.syllabus_code ?? "",
			activeSubjectCode: chosenSubject?.subject_code ?? "",
			initialTopicCode: chosenTopic?.topic_code ?? "",
			initialSubtopicCode: chosenTopic?.subtopics[0]?.subtopic_code ?? "",
		};
	} catch {
		return { ok: false };
	}
}

export function loader({ request }: LoaderFunctionArgs) {
	const url = new URL(request.url);
	const disciplineParam = url.searchParams.get("discipline") ?? "";
	const subjectParam = url.searchParams.get("subject") ?? "";
	const topicParam = url.searchParams.get("topic") ?? "";

	return { data: loadPracticeData(disciplineParam, subjectParam, topicParam) };
}

function PracticeSkeleton() {
	return (
		<main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-gutter-lg px-page-margin py-gutter-xl">
			<div className="flex flex-col gap-gutter-sm">
				<div className="h-4 w-28 animate-pulse rounded-full bg-light-surface-container" />
				<div className="h-7 w-2/3 animate-pulse rounded-full bg-light-surface-container" />
			</div>
			<div className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-12">
				<div className="h-[28rem] animate-pulse rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest shadow-cartoon lg:col-span-5" />
				<div className="h-[28rem] animate-pulse rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest shadow-cartoon lg:col-span-7" />
			</div>
		</main>
	);
}

function PracticeError({ onRetry }: { onRetry: () => void }) {
	return (
		<main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-gutter-lg px-page-margin py-gutter-xl">
			<div className="flex flex-col items-center gap-gutter-sm rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-xl text-center shadow-cartoon">
				<p className="font-body text-body-md text-light-on-surface-variant">
					Could not load practice content. Check that the backend is running and
					try again.
				</p>
				<button
					type="button"
					onClick={onRetry}
					className="inline-flex items-center gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-surface shadow-cartoon-sm transition-colors hover:bg-light-surface-container-low"
				>
					Try again
				</button>
			</div>
		</main>
	);
}

type PracticeData = Extract<PracticeLoaderData, { ok: true }>;

function PracticeContent({ data }: { data: PracticeData }) {
	const navigate = useNavigate();
	const navigation = useNavigation();

	const [activeTopicCode, setActiveTopicCode] = useState(data.initialTopicCode);
	const [activeSubtopicCode, setActiveSubtopicCode] = useState(
		data.initialSubtopicCode,
	);
	const [expandedTopicCodes, setExpandedTopicCodes] = useState<string[]>(
		data.initialTopicCode ? [data.initialTopicCode] : [],
	);
	const [questionIndex, setQuestionIndex] = useState(0);
	const [answers, setAnswers] = useState<Record<string, AnswerState>>({});

	const topics: TopicWithMcqs[] = data.topics;
	const activeSyllabus =
		data.syllabi.find(
			(syllabus) => syllabus.syllabus_code === data.activeSyllabusCode,
		) ?? data.syllabi[0];
	const activeVisual = activeSyllabus
		? getDisciplineVisual(
				activeSyllabus.syllabus_code,
				data.syllabi.indexOf(activeSyllabus),
			)
		: undefined;
	const activeSubject =
		data.subjects.find(
			(subject) => subject.subject_code === data.activeSubjectCode,
		) ?? data.subjects[0];
	const activeTopic =
		topics.find((topic) => topic.topic_code === activeTopicCode) ?? topics[0];
	const activeSubtopic =
		activeTopic?.subtopics.find(
			(subtopic) => subtopic.subtopic_code === activeSubtopicCode,
		) ?? activeTopic?.subtopics[0];
	const questions = activeSubtopic?.mcqs ?? [];
	const safeQuestionIndex =
		questions.length === 0 ? 0 : Math.min(questionIndex, questions.length - 1);
	const currentQuestion = questions[safeQuestionIndex];
	const options = currentQuestion ? getOptions(currentQuestion) : [];
	const totalSubtopics = topics.reduce(
		(sum, topic) => sum + topic.subtopics.length,
		0,
	);

	const answerKeyPrefix = `${activeSubject?.subject_code ?? ""}:${
		activeTopic?.topic_code ?? ""
	}:${activeSubtopic?.subtopic_code ?? ""}`;
	const currentAnswerKey = `${answerKeyPrefix}:${safeQuestionIndex}`;
	const currentAnswer = currentQuestion ? answers[currentAnswerKey] : undefined;

	const answeredValues = Object.values(answers);
	const correctCount = answeredValues.filter((answer) => answer.correct).length;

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
	};

	const changeSubject = (subjectCode: string) => {
		const params = new URLSearchParams();
		if (data.activeSyllabusCode) {
			params.set("discipline", data.activeSyllabusCode);
		}
		params.set("subject", subjectCode);
		navigate(`/practice?${params.toString()}`);
	};

	const selectOption = (letter: string) => {
		if (!currentQuestion) return;

		setAnswers((current) => ({
			...current,
			[currentAnswerKey]: {
				selected: letter,
				correct: letter === currentQuestion.answer,
			},
		}));
	};

	const resetSubtopic = () => {
		setAnswers((current) =>
			Object.fromEntries(
				Object.entries(current).filter(
					([key]) => !key.startsWith(`${answerKeyPrefix}:`),
				),
			),
		);
		setQuestionIndex(0);
	};

	const goToPreviousQuestion = () => {
		if (safeQuestionIndex > 0) {
			setQuestionIndex(safeQuestionIndex - 1);
		}
	};

	const goToNextQuestion = () => {
		if (safeQuestionIndex < questions.length - 1) {
			setQuestionIndex(safeQuestionIndex + 1);
			return;
		}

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
	};

	const isNavigatingPractice =
		navigation.state !== "idle" &&
		navigation.location?.pathname === "/practice";

	if (isNavigatingPractice) {
		return <PracticeSkeleton />;
	}

	const isAnswered = Boolean(currentAnswer);
	const isLastQuestion =
		questions.length > 0 && safeQuestionIndex === questions.length - 1;
	const questionNumber = String(safeQuestionIndex + 1).padStart(2, "0");
	const questionTotal = String(questions.length).padStart(2, "0");
	const progressPercent =
		questions.length > 0
			? Math.round(((safeQuestionIndex + 1) / questions.length) * 100)
			: 0;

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
							onChange={(event) => changeSubject(event.target.value)}
							disabled={data.subjects.length === 0}
							className="rounded-md border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-label text-label-md text-light-on-surface shadow-cartoon-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary disabled:cursor-not-allowed disabled:opacity-60"
						>
							{data.subjects.map((subject) => (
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
						{topics.length ? (
							topics.map((topic) => {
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
													{topic.topic_code} ·{" "}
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
														const questionCount = subtopic.mcqs.length;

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
																<span
																	className={`shrink-0 font-mono text-mono-sm tabular-nums ${
																		isSubActive
																			? "text-light-on-primary"
																			: "text-light-on-surface-variant"
																	}`}
																>
																	{plural(questionCount, "Q")}
																</span>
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
									Topic:{" "}
									{activeTopic
										? `${activeTopic.topic_code} · ${activeTopic.topic_name}`
										: "—"}
								</span>
								<h2 className="font-headline text-title-md text-light-on-surface">
									{activeSubtopic
										? `${activeSubtopic.subtopic_code} · ${activeSubtopic.subtopic_name}`
										: "Select a subtopic"}
								</h2>
							</div>
							<div className="flex shrink-0 items-center gap-gutter-sm">
								<span className="inline-flex items-center rounded-full bg-light-surface-variant px-gutter-md py-gutter-xs font-mono text-mono-sm tabular-nums text-light-primary-container">
									{questions.length > 0
										? `Q ${questionNumber} / ${questionTotal}`
										: "No questions"}
								</span>
							</div>
						</div>
						<div className="h-1.5 w-full bg-light-surface-container">
							<div
								className="h-full bg-light-primary transition-all duration-[220ms] ease-out"
								style={{ width: `${progressPercent}%` }}
							/>
						</div>
					</div>

					<article className="flex flex-col gap-gutter-lg rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-xl shadow-cartoon">
						<div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-sm">
							<div className="flex flex-wrap items-center gap-gutter-xs">
								{questions.map((mcq, index) => {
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
											onClick={() => setQuestionIndex(index)}
											className={`h-8 w-8 rounded-md border-2 font-mono text-mono-sm tabular-nums transition-colors duration-[120ms] ${pillClass}`}
											aria-label={`Go to question ${index + 1}`}
										>
											{index + 1}
										</button>
									);
								})}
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

						{currentQuestion ? (
							<MathText
								text={currentQuestion.question}
								className="block text-pretty font-body text-body-lg text-light-on-surface"
							/>
						) : (
							<p className="font-body text-body-lg text-light-on-surface-variant">
								No questions are available for this subtopic yet. Pick another
								subtopic from the list on the left.
							</p>
						)}

						<fieldset className="flex flex-col gap-gutter-md">
							<legend className="sr-only">Answer options</legend>
							{options.map((option) => {
								const isCorrectOption =
									currentQuestion && option.letter === currentQuestion.answer;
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
									{isLastQuestion ? "Next Subtopic" : "Next Question"}
								</span>
								<ArrowRight className="h-4 w-4" aria-hidden="true" />
							</button>
						</footer>
					</article>

					{currentAnswer && currentQuestion ? (
						<section className="flex flex-col gap-gutter-md" aria-live="polite">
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
									<span className="inline-flex items-center rounded-md border border-on-success-container bg-success-container px-gutter-sm py-gutter-xs font-mono text-mono-sm text-on-success-container">
										Answer: {currentQuestion.answer}
									</span>
								</header>
								<MathText
									text={
										currentQuestion.explanation?.trim() ||
										"No explanation is available for this question yet."
									}
									className="block text-pretty font-body text-body-md text-light-on-surface"
								/>
							</article>
						</section>
					) : null}
				</div>
			</section>
		</main>
	);
}

function PracticeResolved() {
	const data = useAsyncValue() as PracticeLoaderData;
	if (!data.ok) {
		return <PracticeError onRetry={() => window.location.reload()} />;
	}
	return (
		<PracticeContent
			key={`${data.activeSyllabusCode}:${data.activeSubjectCode}`}
			data={data}
		/>
	);
}

export default function Practice() {
	const { data } = useLoaderData() as { data: Promise<PracticeLoaderData> };

	return (
		<Suspense fallback={<PracticeSkeleton />}>
			<Await
				resolve={data}
				errorElement={
					<PracticeError onRetry={() => window.location.reload()} />
				}
			>
				<PracticeResolved />
			</Await>
		</Suspense>
	);
}
