import { useAutoAnimate } from "@formkit/auto-animate/react";
import { ArrowRight, BookOpen, Magnifier } from "@gravity-ui/icons";
import { useQueries, useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import syllabusHeroCorgi from "../../assets/pages/home/syllabus-hero-corgi.png";
import { Reveal } from "../../components/motion/Reveal";
import Skeleton from "../../components/Skeleton";
import Tidbits from "../../components/Tidbits";
import { getDisciplineVisual } from "../../constants/disciplineVisuals";
import { queryKeys } from "../../constants/queryKeys";
import { autoAnimateOptions } from "../../motion/presets";
import type { Subject } from "../../services/syllabus";
import { getSubjects, getSyllabus } from "../../services/syllabus";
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

type SubjectsEntry = {
	data?: Subject[];
	loading: boolean;
	error?: string;
	refetch?: () => void;
};

function topicMatches(query: string, topicName: string, subjectName: string) {
	if (!query) return true;
	const q = query.toLowerCase();
	return (
		topicName.toLowerCase().includes(q) || subjectName.toLowerCase().includes(q)
	);
}

function subtopicLabel(count: number) {
	return `${count} ${count === 1 ? "subtopic" : "subtopics"}`;
}

function DisciplineCardSkeleton() {
	return (
		<Skeleton className="flex h-full flex-col justify-between gap-gutter-md rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-lg shadow-cartoon-sm">
			<div className="flex w-full items-center justify-between gap-gutter-sm">
				<div className="h-3 w-16 rounded-full bg-light-surface-container-high" />
				<div className="h-5 w-5 rounded-sm bg-light-surface-container-high" />
			</div>
			<div className="flex flex-col gap-gutter-xs">
				<div className="h-4 w-3/4 rounded-full bg-light-surface-container-high" />
				<div className="h-3 w-1/2 rounded-full bg-light-surface-container" />
			</div>
		</Skeleton>
	);
}

function SubjectCardSkeleton() {
	return (
		<Skeleton className="flex h-full flex-col gap-gutter-md rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-lg shadow-cartoon">
			<div className="flex items-start justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-sm">
				<div className="flex flex-col gap-gutter-xs">
					<div className="h-3 w-16 rounded-full bg-light-surface-container-high" />
					<div className="h-4 w-48 rounded-full bg-light-surface-container-high" />
				</div>
				<div className="h-3 w-14 rounded-full bg-light-surface-container" />
			</div>
			<div className="flex flex-col gap-gutter-sm">
				{["row-1", "row-2", "row-3"].map((key) => (
					<div
						key={key}
						className="flex items-center justify-between gap-gutter-md"
					>
						<div className="h-3.5 w-2/3 rounded-full bg-light-surface-container" />
						<div className="h-3 w-16 rounded-full bg-light-surface-container" />
					</div>
				))}
			</div>
		</Skeleton>
	);
}

export default function Home() {
	const selectedSyllabusCode = useSelectionStore((s) => s.selectedSyllabusCode);
	const setSelectedSyllabusCode = useSelectionStore(
		(s) => s.setSelectedSyllabusCode,
	);
	const [activeSyllabusCode, setActiveSyllabusCode] =
		useState(selectedSyllabusCode);
	const [disciplineSearchQuery, setDisciplineSearchQuery] = useState("");
	const [topicSearchQuery, setTopicSearchQuery] = useState("");
	const [disciplineGridRef] =
		useAutoAnimate<HTMLDivElement>(autoAnimateOptions);
	const [subjectGridRef] = useAutoAnimate<HTMLDivElement>(autoAnimateOptions);

	const syllabusQuery = useQuery({
		queryKey: queryKeys.syllabus.all(),
		queryFn: getSyllabus,
		staleTime: 30 * 60 * 1000,
	});

	const syllabi = useMemo(
		() => sortSyllabi(syllabusQuery.data ?? []),
		[syllabusQuery.data],
	);

	const subjectQueries = useQueries({
		queries: syllabi.map((syllabus) => ({
			queryKey: queryKeys.syllabus.subjects(syllabus.syllabus_code),
			queryFn: () => getSubjects(syllabus.syllabus_code),
			staleTime: 30 * 60 * 1000,
			enabled: syllabi.length > 0,
		})),
	});

	const subjectsByCode = useMemo<Record<string, SubjectsEntry>>(() => {
		const map: Record<string, SubjectsEntry> = {};
		syllabi.forEach((syllabus, index) => {
			const query = subjectQueries[index];
			map[syllabus.syllabus_code] = {
				data: query?.data as Subject[] | undefined,
				loading: query?.isPending ?? false,
				error:
					query?.isError && !query?.data
						? "Could not load subjects for this discipline."
						: undefined,
				refetch: query?.refetch,
			};
		});
		return map;
	}, [syllabi, subjectQueries]);

	useEffect(() => {
		if (syllabi.length === 0) return;
		const storedCode = useSelectionStore.getState().selectedSyllabusCode;
		const nextCode =
			(storedCode && syllabi.some((s) => s.syllabus_code === storedCode)
				? storedCode
				: syllabi.find((s) => s.syllabus_code === DEFAULT_SYLLABUS_CODE)
						?.syllabus_code) ??
			syllabi[0]?.syllabus_code ??
			"";
		setActiveSyllabusCode((current) => {
			if (current && syllabi.some((s) => s.syllabus_code === current)) {
				return current;
			}
			return nextCode;
		});
		if (!storedCode || !syllabi.some((s) => s.syllabus_code === storedCode)) {
			setSelectedSyllabusCode(nextCode);
		}
	}, [syllabi, setSelectedSyllabusCode]);

	const filteredSyllabi = useMemo(() => {
		const q = disciplineSearchQuery.trim().toLowerCase();
		if (!q) return syllabi;

		return syllabi.filter((syllabus) => {
			const subjects = subjectsByCode[syllabus.syllabus_code]?.data ?? [];
			return (
				syllabus.syllabus_name.toLowerCase().includes(q) ||
				syllabus.syllabus_code.toLowerCase().includes(q) ||
				subjects.some((subject) =>
					subject.subject_name.toLowerCase().includes(q),
				)
			);
		});
	}, [disciplineSearchQuery, syllabi, subjectsByCode]);

	const activeSyllabus =
		filteredSyllabi.find(
			(syllabus) => syllabus.syllabus_code === activeSyllabusCode,
		) ??
		filteredSyllabi[0] ??
		syllabi.find((syllabus) => syllabus.syllabus_code === activeSyllabusCode) ??
		syllabi[0];

	const activeCode = activeSyllabus?.syllabus_code;
	const activeEntry = activeCode ? subjectsByCode[activeCode] : undefined;
	const activeVisual = activeSyllabus
		? getDisciplineVisual(
				activeSyllabus.syllabus_code,
				syllabi.indexOf(activeSyllabus),
			)
		: undefined;

	const visibleSubjects = useMemo(() => {
		const q = topicSearchQuery.trim();
		const subjects = activeEntry?.data ?? [];
		if (!q) return subjects;

		return subjects
			.map((subject) => ({
				...subject,
				topics: subject.topics.filter((topic) =>
					topicMatches(q, topic.topic_name, subject.subject_name),
				),
			}))
			.filter((subject) => subject.topics.length > 0);
	}, [activeEntry, topicSearchQuery]);

	const syllabusStatus = syllabusQuery.isPending
		? "loading"
		: syllabusQuery.isError && !syllabusQuery.data
			? "error"
			: "ready";

	const isSubjectsLoading =
		syllabusStatus === "loading" ||
		(Boolean(activeCode) &&
			(!activeEntry || (activeEntry.loading && !activeEntry.data)));

	return (
		<main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-gutter-xl px-page-margin py-section">
			<section className="relative flex flex-col gap-gutter-xl md:flex-row md:items-center md:justify-between">
				<Tidbits className="right-2 -top-6 hidden h-14 w-20 sm:block" />
				<div className="flex max-w-xl flex-col gap-gutter-sm">
					<span className="inline-flex items-center gap-gutter-xs self-start rounded-full border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-label text-label-sm text-light-primary-container shadow-cartoon-sm">
						Nepal Engineering Council · License Exam
					</span>
					<h1 className="text-balance font-display text-display-lg-mobile text-light-on-surface md:text-display-lg">
						Choose your engineering discipline
					</h1>
					<p className="text-pretty font-body text-body-lg text-light-on-surface-variant">
						Select your bachelor&apos;s engineering stream, then pick a syllabus
						subject and topic to practice MCQs with KaTeX derivations and study
						notes.
					</p>
				</div>

				<div className="flex shrink-0 justify-center md:justify-end">
					<img
						src={syllabusHeroCorgi}
						alt="Engineering License Preparation mascot drafting on a blueprint"
						className="aspect-[4/3] w-72 select-none object-contain md:w-80"
					/>
				</div>
			</section>

			<section
				aria-labelledby="disciplines-heading"
				className="flex flex-col gap-gutter-md"
			>
				<div className="flex flex-col gap-gutter-md">
					<h2
						id="disciplines-heading"
						className="font-headline text-headline-md text-light-on-surface"
					>
						1. Engineering Discipline
					</h2>

					<div className="relative w-full sm:w-64">
						<Magnifier
							className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-light-on-surface-variant"
							aria-hidden="true"
						/>
						<input
							id="discipline-search"
							type="search"
							placeholder="Search engineering fields..."
							aria-label="Search engineering fields"
							value={disciplineSearchQuery}
							onChange={(event) => setDisciplineSearchQuery(event.target.value)}
							className="w-full rounded-md border-2 border-light-on-surface bg-light-surface-container-lowest py-gutter-xs pr-gutter-sm pl-8 font-body text-body-sm text-light-on-surface shadow-cartoon-sm transition duration-150 ease-out placeholder:text-light-on-surface-variant hover:bg-light-surface-container-low focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
						/>
					</div>
				</div>

				<div
					ref={disciplineGridRef}
					className="grid grid-cols-1 items-stretch gap-gutter-md sm:grid-cols-2 lg:grid-cols-4"
				>
					{syllabusStatus === "loading" ? (
						[
							"discipline-1",
							"discipline-2",
							"discipline-3",
							"discipline-4",
						].map((key) => <DisciplineCardSkeleton key={key} />)
					) : syllabusStatus === "error" ? (
						<div className="col-span-full flex flex-col items-center gap-gutter-sm rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl text-center">
							<p className="font-body text-body-md text-light-on-surface-variant">
								Could not load the engineering disciplines. Check that the
								backend is running and try again.
							</p>
							<button
								type="button"
								onClick={() => void syllabusQuery.refetch()}
								className="inline-flex items-center gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-surface shadow-cartoon-sm transition-all duration-150 ease-out hover:bg-light-surface-container-low active:translate-y-[1px] active:scale-[0.98] active:shadow-none"
							>
								Try again
							</button>
						</div>
					) : filteredSyllabi.length === 0 ? (
						<div className="col-span-full flex flex-col items-center gap-gutter-sm rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl text-center">
							<p className="font-body text-body-md text-light-on-surface-variant">
								No engineering fields match &quot;{disciplineSearchQuery}&quot;.
							</p>
							<button
								type="button"
								onClick={() => setDisciplineSearchQuery("")}
								className="inline-flex items-center gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-surface shadow-cartoon-sm transition-all duration-150 ease-out hover:bg-light-surface-container-low active:translate-y-[1px] active:scale-[0.98] active:shadow-none"
							>
								Clear search
							</button>
						</div>
					) : (
						filteredSyllabi.map((syllabus) => {
							const isSelected = syllabus.syllabus_code === activeCode;
							const visual = getDisciplineVisual(
								syllabus.syllabus_code,
								syllabi.indexOf(syllabus),
							);
							const Icon = visual.Icon;
							const entry = subjectsByCode[syllabus.syllabus_code];
							const meta = entry?.data
								? `${entry.data.length} subjects · ${entry.data.reduce(
										(sum, subject) => sum + subject.topics.length,
										0,
									)} topics`
								: entry?.error
									? "Subjects unavailable"
									: "Loading syllabus…";

							return (
								<button
									key={syllabus.syllabus_code}
									type="button"
									onClick={() => {
										setActiveSyllabusCode(syllabus.syllabus_code);
										setSelectedSyllabusCode(syllabus.syllabus_code);
									}}
									className={
										isSelected
											? "flex h-full cursor-pointer flex-col justify-between gap-gutter-md rounded-xl border-2 border-light-primary bg-light-surface-container-lowest p-gutter-lg text-left shadow-cartoon-primary transition-all duration-200 ease-out hover:-translate-y-[1px] active:translate-y-[1px] active:scale-[0.995]"
											: "flex h-full cursor-pointer flex-col justify-between gap-gutter-md rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-lg text-left shadow-cartoon transition-all duration-200 ease-out hover:-translate-y-[2px] hover:bg-light-surface-container-low active:translate-y-[1px] active:scale-[0.995]"
									}
								>
									<div className="flex w-full items-center justify-between gap-gutter-sm">
										<span className="inline-flex items-center gap-gutter-xs">
											<span
												className={`h-2.5 w-2.5 rounded-full ${visual.dotClass}`}
												aria-hidden="true"
											/>
											<span className="font-mono text-mono-sm text-light-on-surface-variant">
												{syllabus.syllabus_code}
											</span>
										</span>
										<Icon
											className={`h-5 w-5 ${
												isSelected
													? "text-light-primary"
													: "text-light-on-surface-variant"
											}`}
											aria-hidden="true"
										/>
									</div>
									<div>
										<h3 className="font-headline text-label-lg text-light-on-surface">
											{syllabus.syllabus_name}
										</h3>
										<p className="mt-gutter-xs font-body text-body-sm text-light-on-surface-variant">
											{meta}
										</p>
									</div>
								</button>
							);
						})
					)}
				</div>
			</section>

			<Reveal>
				<section
					aria-labelledby="subjects-heading"
					className="flex flex-col gap-gutter-md"
				>
					<div className="flex flex-col gap-gutter-md">
						<div className="flex flex-wrap items-center gap-gutter-sm">
							<h2
								id="subjects-heading"
								className="font-headline text-headline-md text-light-on-surface"
							>
								2. Subjects &amp; Syllabus Topics
							</h2>
							<span className="inline-flex max-w-full items-center rounded-full bg-light-surface-variant px-gutter-sm py-gutter-xs font-label text-label-sm text-light-primary-container">
								{activeSyllabus?.syllabus_name ?? "Select a discipline"}
							</span>
						</div>

						<div className="flex w-full flex-wrap items-center gap-gutter-sm">
							<Link
								to={`/syllabus${activeCode ? `?discipline=${encodeURIComponent(activeCode)}` : ""}`}
								className="group inline-flex shrink-0 items-center justify-center gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface shadow-cartoon-sm transition-all duration-150 ease-out hover:bg-light-surface-container-low active:translate-y-[1px] active:scale-[0.98] active:shadow-none"
							>
								<BookOpen
									className="h-4 w-4 text-light-primary-container"
									aria-hidden="true"
								/>
								<span>View Full Syllabus</span>
							</Link>

							<div className="relative w-full sm:w-64">
								<Magnifier
									className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-light-on-surface-variant"
									aria-hidden="true"
								/>
								<input
									id="topic-search"
									type="search"
									placeholder="Filter subjects or topics..."
									aria-label="Filter subjects or topics"
									value={topicSearchQuery}
									onChange={(event) => setTopicSearchQuery(event.target.value)}
									className="w-full rounded-md border-2 border-light-on-surface bg-light-surface-container-lowest py-gutter-xs pr-gutter-sm pl-8 font-body text-body-sm text-light-on-surface shadow-cartoon-sm transition duration-150 ease-out placeholder:text-light-on-surface-variant hover:bg-light-surface-container-low focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
								/>
							</div>
						</div>
					</div>

					<div
						ref={subjectGridRef}
						className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2"
					>
						{syllabusStatus === "error" ? (
							<div className="col-span-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl text-center">
								<p className="font-body text-body-md text-light-on-surface-variant">
									Subjects will appear once the engineering disciplines load.
								</p>
							</div>
						) : isSubjectsLoading ? (
							["subject-1", "subject-2"].map((key) => (
								<SubjectCardSkeleton key={key} />
							))
						) : activeEntry?.error ? (
							<div className="col-span-full flex flex-col items-center gap-gutter-sm rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl text-center">
								<p className="font-body text-body-md text-light-on-surface-variant">
									{activeEntry.error}
								</p>
								<button
									type="button"
									onClick={() => void activeEntry.refetch?.()}
									className="inline-flex items-center gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-surface shadow-cartoon-sm transition-all duration-150 ease-out hover:bg-light-surface-container-low active:translate-y-[1px] active:scale-[0.98] active:shadow-none"
								>
									Try again
								</button>
							</div>
						) : visibleSubjects.length === 0 ? (
							<div className="col-span-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl text-center">
								<p className="font-body text-body-md text-light-on-surface-variant">
									{topicSearchQuery.trim()
										? `No syllabus topics match "${topicSearchQuery}".`
										: "No subjects are available for this discipline yet."}
								</p>
							</div>
						) : (
							visibleSubjects.map((subject) => (
								<article
									key={`${activeCode}-${subject.subject_code}`}
									className="flex h-full flex-col gap-gutter-md rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-lg shadow-cartoon transition-transform duration-200 ease-out hover:-translate-y-0.5"
								>
									<header className="flex items-start justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-sm">
										<div>
											<span className="font-mono text-mono-sm text-light-on-surface-variant">
												{subject.subject_code}
											</span>
											<h3 className="font-headline text-label-lg text-light-on-surface">
												{subject.subject_name}
											</h3>
										</div>
										<span className="shrink-0 font-mono text-mono-sm text-light-on-surface-variant">
											{subject.topics.length} topics
										</span>
									</header>

									<div className="flex flex-col gap-gutter-xs">
										{subject.topics.map((topic) => (
											<Link
												key={topic.topic_code}
												to={`/practice?discipline=${encodeURIComponent(
													activeCode ?? "",
												)}&subject=${encodeURIComponent(
													subject.subject_code,
												)}&topic=${encodeURIComponent(topic.topic_code)}`}
												className="group flex cursor-pointer items-center justify-between gap-gutter-md rounded-sm px-gutter-sm py-gutter-sm transition-all duration-150 ease-out hover:bg-light-surface-container-low active:scale-[0.995]"
											>
												<div className="flex min-w-0 items-center gap-gutter-sm">
													<span
														className={`h-1.5 w-1.5 shrink-0 rounded-full ${
															activeVisual?.dotClass ?? "bg-light-primary"
														}`}
														aria-hidden="true"
													/>
													<span className="font-body text-body-md text-light-on-surface transition-colors duration-150 ease-out group-hover:text-light-primary">
														{topic.topic_name}
													</span>
												</div>
												<div className="flex shrink-0 items-center gap-gutter-sm">
													<span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
														{subtopicLabel(topic.subtopics.length)}
													</span>
													<ArrowRight
														className="h-4 w-4 text-light-on-surface-variant transition-all duration-150 ease-out group-hover:translate-x-0.5 group-hover:text-light-primary"
														aria-hidden="true"
													/>
												</div>
											</Link>
										))}
									</div>
								</article>
							))
						)}
					</div>
				</section>
			</Reveal>
		</main>
	);
}
