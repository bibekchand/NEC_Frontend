import {
	ArrowLeft,
	ArrowRight,
	ArrowRotateLeft,
	Bulb,
	CircleCheck,
	CircleInfo,
	CircleXmark,
} from "@gravity-ui/icons";
import { useQueries, useQuery } from "@tanstack/react-query";
import { AnimatePresence, m } from "motion/react";
import {
	type ReactNode,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { useSearchParams } from "react-router";
import summaryMascot from "../../assets/pages/practice/topic-practice-corgi.png";
import MathText from "../../components/MathText";
import AnimatedNumber from "../../components/motion/AnimatedNumber";
import Skeleton from "../../components/Skeleton";
import Tidbits from "../../components/Tidbits";
import TopicSubtopicNav from "../../components/TopicSubtopicNav";
import { queryKeys } from "../../constants/queryKeys";
import {
	fadeInVariants,
	fadeUpVariants,
	feedbackCardVariants,
	navigationLockMs,
	questionSlideVariants,
	staggerContainerVariants,
	summaryCardVariants,
	transitions,
} from "../../motion/presets";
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
		<main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-gutter-md px-page-margin py-gutter-lg">
			<div className="grid grid-cols-1 items-start gap-gutter-md lg:grid-cols-12">
				<div className="flex flex-col gap-gutter-md lg:col-span-6">
					<div className="flex flex-col gap-gutter-sm">
						<Skeleton className="h-6 w-40 rounded-full bg-light-surface-container" />
						<Skeleton className="h-8 w-56 rounded-md bg-light-surface-container" />
					</div>
					<Skeleton className="h-[520px] rounded-xl border-2 border-light-outline-variant bg-light-surface-container-low" />
				</div>
				<div className="flex flex-col gap-gutter-md lg:col-span-6">
					<Skeleton className="h-20 rounded-xl border-2 border-light-outline-variant bg-light-surface-container-low" />
					<Skeleton className="h-[420px] rounded-xl border-2 border-light-outline-variant bg-light-surface-container-low" />
				</div>
			</div>
		</main>
	);
}

function PracticeError({ onRetry }: { onRetry: () => void }) {
	return (
		<main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center gap-gutter-md px-page-margin py-gutter-lg text-center">
			<p className="font-headline text-title-md text-light-on-surface">
				Could not load practice questions.
			</p>
			<p className="max-w-prose font-body text-body-md text-light-on-surface-variant">
				Check that the backend is running and try again.
			</p>
			<button
				type="button"
				onClick={onRetry}
				className="inline-flex items-center justify-center rounded-full border-2 border-light-on-surface bg-light-primary px-gutter-md py-gutter-xs font-label text-label-md text-light-on-primary shadow-cartoon-primary transition-all duration-150 ease-out hover:bg-light-primary-container active:translate-y-[2px] active:scale-[0.98] active:shadow-none"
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
	const [expandedTopicCode, setExpandedTopicCode] = useState(initialTopicCode);
	const [completedSubtopicCodes, setCompletedSubtopicCodes] = useState<
		string[]
	>([]);
	const [questionIndex, setQuestionIndex] = useState(0);
	const [answers, setAnswers] = useState<Record<string, AnswerState>>({});
	const [isShowingSummary, setIsShowingSummary] = useState(false);
	const [showNote, setShowNote] = useState(false);
	const [pendingOption, setPendingOption] = useState<OptionKey | null>(null);
	const [questionDirection, setQuestionDirection] = useState<1 | -1>(1);
	const didInitTopicRef = useRef(false);
	const navLockRef = useRef(false);
	const navLockTimeoutRef = useRef<number | null>(null);

	const lockQuestionNavigation = () => {
		navLockRef.current = true;
		if (navLockTimeoutRef.current !== null) {
			window.clearTimeout(navLockTimeoutRef.current);
		}
		navLockTimeoutRef.current = window.setTimeout(() => {
			navLockRef.current = false;
			navLockTimeoutRef.current = null;
		}, navigationLockMs);
	};

	const resetQuestionNavigationLock = useCallback(() => {
		navLockRef.current = false;
		if (navLockTimeoutRef.current !== null) {
			window.clearTimeout(navLockTimeoutRef.current);
			navLockTimeoutRef.current = null;
		}
	}, []);

	useEffect(() => {
		return () => {
			if (navLockTimeoutRef.current !== null) {
				window.clearTimeout(navLockTimeoutRef.current);
			}
		};
	}, []);

	const activeSyllabus =
		syllabi.find((syllabus) => syllabus.syllabus_code === activeSyllabusCode) ??
		syllabi[0];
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
			setExpandedTopicCode(initialTopicCodeResolved);
			didInitTopicRef.current = true;
			return;
		}

		if (nextTopicCode !== activeTopicCode) {
			setActiveTopicCode(nextTopicCode);
			setExpandedTopicCode(nextTopicCode);
		}
		if (nextSubtopicCode !== activeSubtopicCode) {
			setActiveSubtopicCode(nextSubtopicCode);
		}
	}, [topics, activeTopicCode, activeSubtopicCode, initialTopicCode]);

	// When subject changes, reset topic init so we pick first topic of new subject.
	const prevSubjectRef = useRef(activeSubjectCode);
	useEffect(() => {
		if (prevSubjectRef.current !== activeSubjectCode) {
			prevSubjectRef.current = activeSubjectCode;
			didInitTopicRef.current = true; // treat as initialized; we'll pick first topic below
			setActiveTopicCode("");
			setActiveSubtopicCode("");
			setExpandedTopicCode("");
			setCompletedSubtopicCodes([]);
			setQuestionIndex(0);
			setAnswers({});
			setIsShowingSummary(false);
			setShowNote(false);
			setQuestionDirection(1);
			navLockRef.current = false;
			if (navLockTimeoutRef.current !== null) {
				window.clearTimeout(navLockTimeoutRef.current);
				navLockTimeoutRef.current = null;
			}
		}
	}, [activeSubjectCode]);

	// When topics arrive for a subject and no topic selected, select first.
	useEffect(() => {
		if (!topics.length) return;
		if (!activeTopicCode) {
			const first = topics[0];
			setActiveTopicCode(first.topic_code);
			setActiveSubtopicCode(first.subtopics[0]?.subtopic_code ?? "");
			setExpandedTopicCode(first.topic_code ?? "");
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

	const answerKeyPrefix = `${activeSubject?.subject_code ?? ""}:${
		activeTopic?.topic_code ?? ""
	}:${activeSubtopic?.subtopic_code ?? ""}`;
	const currentAnswer = answers[`${answerKeyPrefix}:${safeQuestionIndex}`];

	// Mark a subtopic complete once all its questions are answered or its summary is reached.
	useEffect(() => {
		const subjectCode = activeSubject?.subject_code ?? "";
		const topicCode = activeTopic?.topic_code ?? "";
		const subtopicCode = activeSubtopic?.subtopic_code ?? "";
		if (!subjectCode || !topicCode || !subtopicCode || questions.length === 0) {
			return;
		}

		const prefix = `${subjectCode}:${topicCode}:${subtopicCode}:`;
		const allAnswered = questions.every((_, index) =>
			Boolean(answers[`${prefix}${index}`]),
		);
		if (!isShowingSummary && !allAnswered) return;

		setCompletedSubtopicCodes((current) =>
			current.includes(subtopicCode) ? current : [...current, subtopicCode],
		);
	}, [
		activeSubject?.subject_code,
		activeTopic?.topic_code,
		activeSubtopic?.subtopic_code,
		questions,
		answers,
		isShowingSummary,
	]);

	const toggleTopic = (topicCode: string) => {
		setExpandedTopicCode((current) => (current === topicCode ? "" : topicCode));
	};

	const selectSubtopic = (topicCode: string, subtopicCode: string) => {
		setActiveTopicCode(topicCode);
		setActiveSubtopicCode(subtopicCode);
		setExpandedTopicCode(topicCode);
		setQuestionIndex(0);
		setIsShowingSummary(false);
		setShowNote(false);
		setPendingOption(null);
		setQuestionDirection(1);
		resetQuestionNavigationLock();
	};

	const changeSubject = (subjectCode: string) => {
		setPendingOption(null);
		setActiveSubjectCode(subjectCode);
	};

	const selectOption = useCallback(
		(letter: OptionKey) => {
			if (!currentQuestion) return;
			const key = `${answerKeyPrefix}:${safeQuestionIndex}`;
			setAnswers((current) => ({
				...current,
				[key]: { selected: letter, correct: letter === currentQuestion.answer },
			}));
			setPendingOption(null);
			setShowNote(false);
		},
		[answerKeyPrefix, currentQuestion, safeQuestionIndex],
	);

	const resetSubtopic = () => {
		const prefix = `${answerKeyPrefix}:`;
		setAnswers((current) => {
			const next = { ...current };
			for (const key of Object.keys(next)) {
				if (key.startsWith(prefix)) delete next[key];
			}
			return next;
		});
		setCompletedSubtopicCodes((current) =>
			current.filter((code) => code !== activeSubtopic?.subtopic_code),
		);
		setQuestionIndex(0);
		setIsShowingSummary(false);
		setShowNote(false);
		setPendingOption(null);
		setQuestionDirection(1);
		resetQuestionNavigationLock();
	};

	const goToQuestion = (index: number) => {
		if (index === safeQuestionIndex || navLockRef.current) return;
		lockQuestionNavigation();
		setQuestionDirection(index > safeQuestionIndex ? 1 : -1);
		setQuestionIndex(index);
		setShowNote(false);
		setPendingOption(null);
	};

	const goToPreviousQuestion = () => {
		if (navLockRef.current) return;
		if (safeQuestionIndex > 0) {
			lockQuestionNavigation();
			setQuestionDirection(-1);
			setQuestionIndex(safeQuestionIndex - 1);
			setIsShowingSummary(false);
			setShowNote(false);
			setPendingOption(null);
		}
	};

	const currentTopicCode = activeTopic?.topic_code;
	const currentSubtopicCode = activeSubtopic?.subtopic_code;
	const goToNextSubtopic = useCallback(() => {
		const flattened = topics.flatMap((topic) =>
			topic.subtopics.map((subtopic) => ({
				topicCode: topic.topic_code,
				subtopicCode: subtopic.subtopic_code,
			})),
		);
		if (flattened.length === 0) return;

		const currentFlatIndex = flattened.findIndex(
			(item) =>
				item.topicCode === currentTopicCode &&
				item.subtopicCode === currentSubtopicCode,
		);
		const nextSubtopic = flattened[(currentFlatIndex + 1) % flattened.length];
		if (!nextSubtopic) return;

		setActiveTopicCode(nextSubtopic.topicCode);
		setActiveSubtopicCode(nextSubtopic.subtopicCode);
		setExpandedTopicCode(nextSubtopic.topicCode);
		setQuestionIndex(0);
		setIsShowingSummary(false);
		setShowNote(false);
		setPendingOption(null);
		setQuestionDirection(1);
		resetQuestionNavigationLock();
	}, [
		currentSubtopicCode,
		currentTopicCode,
		resetQuestionNavigationLock,
		topics,
	]);

	const goToNextQuestion = () => {
		if (navLockRef.current) return;
		lockQuestionNavigation();
		setQuestionDirection(1);
		setPendingOption(null);
		if (safeQuestionIndex < questions.length - 1) {
			setQuestionIndex(safeQuestionIndex + 1);
			setShowNote(false);
			return;
		}
		setIsShowingSummary(true);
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
	const progressScale = isShowingSummary ? 1 : progressPercent / 100;
	const counterText = isShowingSummary
		? "Summary"
		: questionsLoading
			? "Loading…"
			: questions.length > 0
				? `Q ${questionNumber} / ${questionTotal}`
				: "No questions";
	const currentQuestionKey = currentQuestion
		? `${answerKeyPrefix}:${currentQuestion.id ?? safeQuestionIndex}`
		: "";

	const subtopicAnswers = questions.map(
		(_, index) => answers[`${answerKeyPrefix}:${index}`],
	);
	const answeredCount = subtopicAnswers.filter(Boolean).length;
	const subtopicCorrectCount = subtopicAnswers.filter((a) => a?.correct).length;
	const accuracy =
		questions.length > 0
			? Math.round((subtopicCorrectCount / questions.length) * 100)
			: 0;
	const options = useMemo(
		() => (currentQuestion ? optionEntries(currentQuestion) : []),
		[currentQuestion],
	);

	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			if (
				event.defaultPrevented ||
				event.metaKey ||
				event.ctrlKey ||
				event.altKey
			) {
				return;
			}

			const target = event.target;
			if (
				target instanceof HTMLElement &&
				(target.isContentEditable ||
					target.closest("input, textarea, select, [contenteditable='true']"))
			) {
				return;
			}

			if (event.key === "ArrowRight") {
				if (topics.length > 0) {
					event.preventDefault();
					goToNextSubtopic();
				}
				return;
			}

			if (isShowingSummary || !currentQuestion || isAnswered) return;

			const letter = event.key.toUpperCase();
			if (
				letter === "A" ||
				letter === "B" ||
				letter === "C" ||
				letter === "D"
			) {
				if (!options.some((option) => option.letter === letter)) return;
				event.preventDefault();
				if (!event.repeat) setPendingOption(letter);
				return;
			}

			if (event.key === "Enter" && pendingOption) {
				event.preventDefault();
				selectOption(pendingOption);
			}
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [
		currentQuestion,
		goToNextSubtopic,
		isAnswered,
		isShowingSummary,
		options,
		pendingOption,
		selectOption,
		topics,
	]);

	const topicsLoading = topicsQuery.isPending && !topicsQuery.data;

	return (
		<main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-gutter-md px-page-margin py-gutter-lg">
			<section className="grid grid-cols-1 items-start gap-gutter-md lg:grid-cols-12">
				<div className="flex flex-col gap-gutter-md lg:col-span-6">
					<section className="relative flex flex-col gap-gutter-sm">
						<Tidbits className="right-4 top-0 hidden h-12 w-20 md:block" />
						<Tidbits className="-left-20 top-0 hidden h-12 w-20 -scale-x-100 xl:block" />
						<p className="text-pretty font-label text-label-sm text-light-on-surface-variant">
							{activeSyllabus?.syllabus_name ?? "Engineering License Prep"}
						</p>

						<div className="flex flex-wrap items-center gap-gutter-sm">
							<select
								id="subject-switcher"
								aria-label="Subject"
								value={activeSubject?.subject_code ?? ""}
								onChange={(event) => {
									changeSubject(event.target.value);
								}}
								disabled={subjects.length === 0 || topicsQuery.isFetching}
								className="min-w-0 max-w-full rounded-md border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-label text-label-md text-light-on-surface shadow-cartoon-sm transition duration-150 ease-out hover:bg-light-surface-container-low focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
							>
								{subjects.map((subject) => (
									<option
										key={subject.subject_code}
										value={subject.subject_code}
									>
										{subject.subject_code} · {subject.subject_name}
									</option>
								))}
							</select>
						</div>
					</section>

					<TopicSubtopicNav
						topics={topics}
						activeTopicCode={activeTopic?.topic_code ?? activeTopicCode}
						activeSubtopicCode={
							activeSubtopic?.subtopic_code ?? activeSubtopicCode
						}
						expandedTopicCode={expandedTopicCode}
						completedSubtopicCodes={completedSubtopicCodes}
						onToggleTopic={toggleTopic}
						onSelectSubtopic={selectSubtopic}
						isLoading={topicsLoading}
					/>
				</div>

				<div
					className={`flex flex-col lg:col-span-6 ${
						isAnswered ? "gap-gutter-sm" : "gap-gutter-md"
					}`}
				>
					<div className="overflow-hidden rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest shadow-cartoon-sm">
						<div
							className={`flex flex-col gap-gutter-sm transition-all duration-200 ease-out sm:flex-row sm:items-center sm:justify-between ${
								isAnswered
									? "px-gutter-md py-gutter-sm"
									: "px-gutter-md py-gutter-sm"
							}`}
						>
							<div className="flex min-w-0 flex-col gap-0.5">
								<span className="font-label text-label-sm text-light-on-surface-variant">
									Topic: {activeTopic?.topic_name ?? "—"}
								</span>
								<AnimatePresence mode="wait" initial={false}>
									<m.h2
										key={activeSubtopic?.subtopic_code ?? "no-subtopic"}
										initial={{ opacity: 0, y: 3 }}
										animate={{ opacity: 1, y: 0 }}
										exit={{ opacity: 0, y: -3 }}
										transition={transitions.micro}
										className="font-headline text-label-lg text-light-on-surface"
									>
										{activeSubtopic?.subtopic_name ?? "Select a subtopic"}
									</m.h2>
								</AnimatePresence>
							</div>
							<div className="flex shrink-0 items-center gap-gutter-sm">
								<span className="inline-flex items-center overflow-hidden rounded-full bg-light-surface-variant px-gutter-sm py-0.5 font-mono text-mono-sm tabular-nums text-light-primary-container">
									<AnimatePresence mode="popLayout" initial={false}>
										<m.span
											key={counterText}
											initial={{ opacity: 0, y: 4 }}
											animate={{ opacity: 1, y: 0 }}
											exit={{ opacity: 0, y: -4 }}
											transition={transitions.micro}
											className="inline-block"
										>
											{counterText}
										</m.span>
									</AnimatePresence>
								</span>
							</div>
						</div>
						<div
							role="progressbar"
							aria-label="Question progress"
							aria-valuemin={0}
							aria-valuemax={100}
							aria-valuenow={isShowingSummary ? 100 : progressPercent}
							className="h-1 w-full overflow-hidden bg-light-surface-container"
						>
							<m.div
								className="h-full origin-left bg-light-primary"
								initial={{ scaleX: 0 }}
								animate={{ scaleX: progressScale }}
								transition={transitions.component}
							/>
						</div>
					</div>

					<AnimatePresence mode="wait" initial={false}>
						{!isShowingSummary ? (
							<m.div
								key="quiz"
								initial={{ opacity: 0, y: 6 }}
								animate={{ opacity: 1, y: 0 }}
								exit={{ opacity: 0, y: -6 }}
								transition={transitions.component}
								className={`flex flex-col ${
									isAnswered ? "gap-gutter-sm" : "gap-gutter-md"
								}`}
							>
								<article
									className={`flex flex-col rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest shadow-cartoon transition-all duration-200 ease-out ${
										isAnswered
											? "gap-gutter-sm p-gutter-md"
											: "gap-gutter-md p-gutter-md"
									}`}
								>
									<div
										className={`flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant ${
											isAnswered ? "pb-gutter-xs" : "pb-gutter-sm"
										}`}
									>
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
														<m.button
															key={mcq.id}
															type="button"
															onClick={() => goToQuestion(index)}
															whileHover={{ y: -1 }}
															whileTap={{ scale: 0.92 }}
															transition={transitions.micro}
															className={`h-6 w-6 rounded-md border font-mono text-mono-sm tabular-nums transition-colors duration-200 ease-out ${pillClass}`}
															aria-label={`Go to question ${index + 1}`}
															aria-current={isCurrent ? "step" : undefined}
														>
															{index + 1}
														</m.button>
													);
												})
											)}
										</div>
										<button
											type="button"
											onClick={resetSubtopic}
											disabled={questions.length === 0}
											className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-on-surface-variant transition-all duration-150 ease-out hover:text-light-on-surface active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
										>
											<ArrowRotateLeft
												className="h-3.5 w-3.5"
												aria-hidden="true"
											/>
											<span>Reset subtopic</span>
										</button>
									</div>

									<div
										className={
											isAnswered ? "min-h-0" : "min-h-[16rem] sm:min-h-[17rem]"
										}
									>
										<AnimatePresence
											mode="wait"
											initial={false}
											custom={questionDirection}
										>
											{questionsLoading ? (
												<m.div
													key="questions-loading"
													custom={questionDirection}
													variants={questionSlideVariants}
													initial="enter"
													animate="center"
													exit="exit"
													className="flex flex-col gap-gutter-md"
												>
													<Skeleton className="h-5 w-4/5 rounded bg-light-surface-container" />
													<Skeleton className="h-5 w-2/3 rounded bg-light-surface-container" />
													<div className="mt-gutter-sm flex flex-col gap-gutter-md">
														{["a", "b", "c", "d"].map((k) => (
															<Skeleton
																key={k}
																className="h-14 rounded-lg border-2 border-light-outline-variant bg-light-surface-container-low"
															/>
														))}
													</div>
												</m.div>
											) : questionsError ? (
												<m.div
													key="questions-error"
													custom={questionDirection}
													variants={questionSlideVariants}
													initial="enter"
													animate="center"
													exit="exit"
													className="flex flex-col items-start gap-gutter-sm rounded-lg border-2 border-light-outline-variant bg-light-surface-container-low p-gutter-md"
												>
													<p className="font-body text-body-md text-light-on-surface">
														Could not load questions for this subtopic.
													</p>
													<button
														type="button"
														onClick={retryQuestions}
														className="inline-flex items-center justify-center rounded-full border-2 border-light-on-surface bg-light-primary px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-primary shadow-cartoon-sm transition-all duration-150 ease-out hover:bg-light-primary-container active:translate-y-[1px] active:scale-[0.98] active:shadow-none"
													>
														Try again
													</button>
												</m.div>
											) : currentQuestion ? (
												<m.div
													key={currentQuestionKey}
													custom={questionDirection}
													variants={questionSlideVariants}
													initial="enter"
													animate="center"
													exit="exit"
													className={`flex flex-col ${
														isAnswered ? "gap-gutter-sm" : "gap-gutter-md"
													}`}
												>
													<MathText
														text={currentQuestion.question}
														className={`block text-pretty font-body text-light-on-surface ${
															isAnswered ? "text-body-sm" : "text-body-md"
														}`}
													/>

													<fieldset
														className={`flex flex-col ${
															isAnswered ? "gap-gutter-xs" : "gap-gutter-sm"
														}`}
													>
														<legend className="sr-only">Answer options</legend>
														{options.map((option) => {
															const isCorrectOption =
																currentQuestion &&
																option.letter === currentQuestion.answer;
															const isSelectedOption =
																currentAnswer?.selected === option.letter;
															const isPendingOption =
																pendingOption === option.letter && !isAnswered;
															const rowClass = !isAnswered
																? isPendingOption
																	? "border-light-primary bg-light-surface-variant shadow-cartoon-primary"
																	: "border-light-on-surface bg-light-surface-container-lowest shadow-cartoon-sm hover:border-light-primary hover:bg-light-surface-container-low"
																: isCorrectOption
																	? "border-success bg-success-container"
																	: isSelectedOption
																		? "border-light-error bg-light-error-container"
																		: "border-light-outline-variant bg-light-surface-container-lowest opacity-70";
															const badgeClass = !isAnswered
																? isPendingOption
																	? "border-light-primary bg-light-primary text-light-on-primary"
																	: "border-light-outline-variant bg-light-surface-container text-light-on-surface"
																: isCorrectOption
																	? "border-on-success-container bg-success text-on-success"
																	: isSelectedOption
																		? "border-light-on-error-container bg-light-error text-light-on-error"
																		: "border-light-outline-variant bg-light-surface-container text-light-on-surface-variant";

															return (
																<m.button
																	key={option.letter}
																	type="button"
																	aria-pressed={
																		isSelectedOption || isPendingOption
																	}
																	aria-keyshortcuts={option.letter}
																	onClick={() => selectOption(option.letter)}
																	whileTap={{ scale: 0.995 }}
																	transition={transitions.micro}
																	className={`flex w-full items-center gap-gutter-sm rounded-lg border-2 text-left transition duration-200 ease-out ${
																		isAnswered
																			? "px-gutter-sm py-gutter-xs"
																			: "p-gutter-sm"
																	} ${rowClass}`}
																>
																	<span
																		className={`inline-flex shrink-0 items-center justify-center rounded-sm border font-mono text-mono-sm transition-colors duration-200 ease-out ${
																			isAnswered ? "h-5 w-5" : "h-6 w-6"
																		} ${badgeClass}`}
																	>
																		{option.letter}
																	</span>
																	<MathText
																		text={option.text}
																		className="flex-1 text-pretty font-body text-body-sm text-light-on-surface"
																	/>
																	{isAnswered && isCorrectOption ? (
																		<m.span
																			key={`correct-${option.letter}`}
																			initial={{ opacity: 0, scale: 0.8 }}
																			animate={{ opacity: 1, scale: 1 }}
																			transition={transitions.button}
																			className="inline-flex shrink-0 items-center justify-center"
																		>
																			<CircleCheck
																				className="h-4 w-4 text-success"
																				aria-hidden="true"
																			/>
																			<span className="sr-only">
																				Correct answer
																			</span>
																		</m.span>
																	) : isAnswered && isSelectedOption ? (
																		<m.span
																			key={`incorrect-${option.letter}`}
																			initial={{ opacity: 0, scale: 0.8 }}
																			animate={{ opacity: 1, scale: 1 }}
																			transition={transitions.button}
																			className="inline-flex shrink-0 items-center justify-center"
																		>
																			<CircleXmark
																				className="h-4 w-4 text-light-error"
																				aria-hidden="true"
																			/>
																			<span className="sr-only">
																				Your answer, incorrect
																			</span>
																		</m.span>
																	) : null}
																</m.button>
															);
														})}
													</fieldset>

													{!isAnswered ? (
														<p
															className="flex flex-wrap items-center gap-x-2 gap-y-1 font-label text-label-sm text-light-on-surface-variant"
															aria-live="polite"
														>
															{pendingOption ? (
																<span className="font-medium text-light-primary-container">
																	Option {pendingOption} selected — press Enter
																	to confirm.
																</span>
															) : (
																<span>
																	Press A–D to select an answer, then Enter to
																	confirm.
																</span>
															)}
															<span className="inline-flex items-center gap-1">
																<kbd className="rounded border border-light-outline-variant bg-light-surface-container px-1.5 font-mono text-mono-sm text-light-on-surface">
																	→
																</kbd>
																next subtopic
															</span>
														</p>
													) : null}
												</m.div>
											) : (
												<m.div
													key="no-questions"
													custom={questionDirection}
													variants={questionSlideVariants}
													initial="enter"
													animate="center"
													exit="exit"
												>
													<p className="font-body text-body-sm text-light-on-surface-variant">
														No questions are available for this subtopic yet.
														Pick another subtopic from the list on the left.
													</p>
												</m.div>
											)}
										</AnimatePresence>
									</div>

									<footer
										className={`flex items-center justify-between gap-gutter-sm border-t border-light-outline-variant ${
											isAnswered ? "pt-gutter-xs" : "pt-gutter-sm"
										}`}
									>
										<button
											type="button"
											onClick={goToPreviousQuestion}
											disabled={
												safeQuestionIndex === 0 || questions.length === 0
											}
											className="inline-flex items-center justify-center gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-surface shadow-cartoon-sm transition-all duration-150 ease-out hover:bg-light-surface-container-low active:translate-y-[1px] active:scale-[0.98] active:shadow-none disabled:cursor-not-allowed disabled:border-light-outline-variant disabled:bg-light-surface-container disabled:text-light-on-surface-variant disabled:shadow-none"
										>
											<ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
											<span>Previous</span>
										</button>

										<button
											type="button"
											onClick={goToNextQuestion}
											disabled={questions.length === 0}
											className="inline-flex items-center justify-center gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-primary px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-primary shadow-cartoon-primary transition-all duration-150 ease-out hover:bg-light-primary-container active:translate-y-[2px] active:scale-[0.98] active:shadow-none disabled:cursor-not-allowed disabled:border-light-outline-variant disabled:bg-light-surface-container disabled:text-light-on-surface-variant disabled:shadow-none"
										>
											<span>
												{isLastQuestion ? "Finish Subtopic" : "Next Question"}
											</span>
											<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
										</button>
									</footer>
								</article>

								<AnimatePresence initial={false}>
									{currentAnswer && currentQuestion ? (
										<m.section
											key={`feedback-${currentQuestionKey}`}
											variants={feedbackCardVariants}
											initial="initial"
											animate="animate"
											exit="exit"
											className="flex flex-col gap-gutter-sm"
											aria-live="polite"
										>
											<article className="flex flex-col gap-gutter-xs rounded-xl border-2 border-light-on-surface bg-light-surface-container-low p-gutter-md shadow-cartoon">
												<header className="flex flex-wrap items-center justify-between gap-gutter-sm">
													<div className="flex items-center gap-gutter-sm">
														<m.span
															key={
																currentAnswer.correct ? "correct" : "incorrect"
															}
															initial={{ opacity: 0, scale: 0.75 }}
															animate={{ opacity: 1, scale: 1 }}
															transition={transitions.button}
															className="inline-flex items-center justify-center"
														>
															{currentAnswer.correct ? (
																<CircleCheck
																	className="h-4 w-4 text-success"
																	aria-hidden="true"
																/>
															) : (
																<CircleInfo
																	className="h-4 w-4 text-light-error"
																	aria-hidden="true"
																/>
															)}
														</m.span>
														<h3 className="font-headline text-label-lg text-light-on-surface">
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
																className="inline-flex items-center gap-gutter-xs rounded-md border border-light-on-surface bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-label text-label-sm text-light-on-surface transition-all duration-150 ease-out hover:bg-light-surface-container active:scale-[0.97]"
															>
																<Bulb
																	className="h-3.5 w-3.5 text-accent-orange"
																	aria-hidden="true"
																/>
																<span>
																	{showNote ? "Hide Note" : "Show Note"}
																</span>
															</button>
														) : null}
													</div>
												</header>
												<MathText
													text={
														currentQuestion.explanation?.trim() ||
														"No explanation is available for this question yet."
													}
													className="block text-pretty font-body text-body-sm text-light-on-surface"
												/>
												<AnimatePresence initial={false}>
													{showNote && currentQuestion.note?.trim() ? (
														<m.div
															key="note"
															initial={{ opacity: 0, y: -4 }}
															animate={{ opacity: 1, y: 0 }}
															exit={{ opacity: 0, y: -4 }}
															transition={transitions.micro}
															className="mt-gutter-xs border-t border-light-outline-variant pt-gutter-sm"
														>
															<MathText
																text={currentQuestion.note}
																className="block text-pretty font-body text-body-sm text-light-on-surface"
															/>
														</m.div>
													) : null}
												</AnimatePresence>
											</article>
										</m.section>
									) : null}
								</AnimatePresence>
							</m.div>
						) : (
							<m.article
								key="summary"
								variants={summaryCardVariants}
								initial="initial"
								animate="animate"
								exit="exit"
								className="flex flex-col gap-gutter-md rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-md shadow-cartoon"
							>
								<div className="flex items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-sm">
									<div className="flex min-w-0 flex-1 flex-col gap-gutter-xs">
										<span className="inline-flex items-center self-start rounded-full bg-light-surface-variant px-gutter-sm py-0.5 font-label text-label-sm text-light-primary-container">
											Subtopic Summary
										</span>
										<h2 className="text-balance font-display text-title-md text-light-on-surface">
											{activeSubtopic?.subtopic_name ?? "Subtopic"}
										</h2>
										<p className="text-pretty font-body text-body-sm text-light-on-surface-variant">
											Nice work finishing this subtopic. Review your score, then
											retry or continue to the next subtopic.
										</p>
									</div>
									<img
										src={summaryMascot}
										alt="Er. License Prep mascot reviewing subtopic summary"
										className="aspect-[4/3] w-16 shrink-0 select-none object-contain mix-blend-multiply sm:w-20"
									/>
								</div>

								<m.div
									className="grid grid-cols-3 gap-gutter-sm"
									variants={staggerContainerVariants}
									initial="hidden"
									animate="visible"
								>
									<m.div
										variants={fadeUpVariants}
										className="flex flex-col gap-0.5 rounded-lg border-2 border-light-on-surface bg-light-surface-container-low px-gutter-sm py-gutter-xs"
									>
										<span className="font-label text-label-sm text-light-on-surface-variant">
											Score
										</span>
										<span className="font-display text-title-md tabular-nums text-light-on-surface">
											<AnimatedNumber value={subtopicCorrectCount} /> /{" "}
											{questions.length}
										</span>
									</m.div>
									<m.div
										variants={fadeUpVariants}
										className="flex flex-col gap-0.5 rounded-lg border-2 border-light-on-surface bg-success-container px-gutter-sm py-gutter-xs"
									>
										<span className="font-label text-label-sm text-on-success-container">
											Accuracy
										</span>
										<span className="font-display text-title-md tabular-nums text-on-success-container">
											<AnimatedNumber value={accuracy} suffix="%" />
										</span>
									</m.div>
									<m.div
										variants={fadeUpVariants}
										className="flex flex-col gap-0.5 rounded-lg border-2 border-light-on-surface bg-light-surface-container-low px-gutter-sm py-gutter-xs"
									>
										<span className="font-label text-label-sm text-light-on-surface-variant">
											Answered
										</span>
										<span className="font-display text-title-md tabular-nums text-light-on-surface">
											<AnimatedNumber value={answeredCount} /> /{" "}
											{questions.length}
										</span>
									</m.div>
								</m.div>

								<footer className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-light-outline-variant pt-gutter-sm">
									<button
										type="button"
										onClick={resetSubtopic}
										className="inline-flex items-center justify-center gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-surface shadow-cartoon-sm transition-all duration-150 ease-out hover:bg-light-surface-container-low active:translate-y-[1px] active:scale-[0.98] active:shadow-none"
									>
										<ArrowRotateLeft
											className="h-3.5 w-3.5"
											aria-hidden="true"
										/>
										<span>Retry Subtopic</span>
									</button>

									<button
										type="button"
										onClick={goToNextSubtopic}
										className="inline-flex items-center justify-center gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-primary px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-primary shadow-cartoon-primary transition-all duration-150 ease-out hover:bg-light-primary-container active:translate-y-[2px] active:scale-[0.98] active:shadow-none"
									>
										<span>Next Subtopic</span>
										<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
									</button>
								</footer>
							</m.article>
						)}
					</AnimatePresence>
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

	let content: ReactNode;

	if (isInitialLoading) {
		content = (
			<m.div
				key="practice-loading"
				variants={fadeInVariants}
				initial="hidden"
				animate="visible"
				exit={{ opacity: 0, transition: transitions.exit }}
				className="flex flex-1 flex-col"
			>
				<PracticeSkeleton />
			</m.div>
		);
	} else if (hasInitialError || !syllabusQuery.data) {
		content = (
			<m.div
				key="practice-error"
				variants={fadeInVariants}
				initial="hidden"
				animate="visible"
				exit={{ opacity: 0, transition: transitions.exit }}
				className="flex flex-1 flex-col"
			>
				<PracticeError
					onRetry={() => {
						void syllabusQuery.refetch();
						for (const q of subjectQueries) void q.refetch();
					}}
				/>
			</m.div>
		);
	} else {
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
				? ((subjectQueries[chosenSyllabusIndex]?.data as
						| Subject[]
						| undefined) ?? [])
				: [];
		const chosenSubject =
			subjects.find((subject) => subject.subject_code === subjectParam) ??
			subjects[0] ??
			null;

		content = (
			<m.div
				key="practice-content"
				variants={fadeInVariants}
				initial="hidden"
				animate="visible"
				exit={{ opacity: 0, transition: transitions.exit }}
				className="flex flex-1 flex-col"
			>
				<PracticeContent
					key={`${chosenSyllabus?.syllabus_code ?? ""}:${chosenSubject?.subject_code ?? ""}:${topicParam}`}
					syllabi={syllabi}
					subjects={subjects}
					activeSyllabusCode={chosenSyllabus?.syllabus_code ?? ""}
					initialSubjectCode={chosenSubject?.subject_code ?? ""}
					initialTopicCode={topicParam}
				/>
			</m.div>
		);
	}

	return (
		<AnimatePresence mode="wait" initial={false}>
			{content}
		</AnimatePresence>
	);
}
