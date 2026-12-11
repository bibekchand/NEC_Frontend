import { ArrowLeft, ArrowRight, Magnifier } from "@gravity-ui/icons";
import { useQueries, useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { getDisciplineVisual } from "../../constants/disciplineVisuals";
import { queryKeys } from "../../constants/queryKeys";
import type {
    Subject,
    Syllabus as SyllabusType,
} from "../../services/syllabus";
import {
    getSubjects,
    getSyllabus,
    getSyllabusPdfLink,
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

function plural(count: number, singular: string, pluralForm = `${singular}s`) {
    return `${count} ${count === 1 ? singular : pluralForm}`;
}

function PdfIcon({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            <path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7l-5-5Z" />
            <path d="M14 2v5h5" />
            <path d="M8 16v-4h1.5a1.25 1.25 0 0 1 0 2.5H8" />
            <path d="M13 12h.8a1.8 1.8 0 1 1 0 3.6H13V12Z" />
        </svg>
    );
}

function SyllabusSkeleton() {
    return (
        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-gutter-xl px-page-margin py-section">
            <div className="flex flex-col gap-gutter-sm">
                <div className="h-4 w-28 animate-pulse rounded-full bg-light-surface-container" />
                <div className="h-10 w-2/3 animate-pulse rounded-full bg-light-surface-container" />
                <div className="h-4 w-full max-w-2xl animate-pulse rounded-full bg-light-surface-container" />
            </div>
            <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 lg:grid-cols-4">
                {["a", "b", "c", "d"].map((key) => (
                    <div
                        key={key}
                        className="h-32 animate-pulse rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest shadow-cartoon-sm"
                    />
                ))}
            </div>
            <div className="h-28 animate-pulse rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest shadow-cartoon" />
        </main>
    );
}

function SyllabusError({ onRetry }: { onRetry: () => void }) {
    return (
        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-gutter-xl px-page-margin py-section">
            <div className="flex flex-col items-center gap-gutter-sm rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-xl text-center shadow-cartoon">
                <p className="font-body text-body-md text-light-on-surface-variant">
                    Could not load the syllabus. Check that the backend is running and try
                    again.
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

type SyllabusContentData = {
    syllabi: SyllabusType[];
    subjectsByCode: Record<string, Subject[]>;
    pdfLinksByCode: Record<string, string | null>;
    initialDisciplineCode: string;
};

function SyllabusContent({ data }: { data: SyllabusContentData }) {
    const selectedSyllabusCode = useSelectionStore((s) => s.selectedSyllabusCode);
    const setSelectedSyllabusCode = useSelectionStore(
        (s) => s.setSelectedSyllabusCode,
    );
    const [activeCode, setActiveCode] = useState(() => {
        const preferred =
            data.initialDisciplineCode ||
            selectedSyllabusCode ||
            DEFAULT_SYLLABUS_CODE;
        return data.syllabi.some((s) => s.syllabus_code === preferred)
            ? preferred
            : (data.syllabi[0]?.syllabus_code ?? "");
    });
    const [queryText, setQueryText] = useState("");

    const activeSyllabus =
        data.syllabi.find((syllabus) => syllabus.syllabus_code === activeCode) ??
        data.syllabi[0];
    const activeSubjects = activeSyllabus
        ? (data.subjectsByCode[activeSyllabus.syllabus_code] ?? [])
        : [];
    const activeVisual = activeSyllabus
        ? getDisciplineVisual(
            activeSyllabus.syllabus_code,
            data.syllabi.indexOf(activeSyllabus),
        )
        : undefined;

    const totalTopics = activeSubjects.reduce(
        (sum, subject) => sum + subject.topics.length,
        0,
    );
    const totalSubtopics = activeSubjects.reduce(
        (sum, subject) =>
            sum +
            subject.topics.reduce(
                (topicSum, topic) => topicSum + topic.subtopics.length,
                0,
            ),
        0,
    );

    const filteredSubjects = useMemo(() => {
        const q = queryText.trim().toLowerCase();
        if (!q) return activeSubjects;

        return activeSubjects
            .map((subject) => {
                const subjectMatch =
                    subject.subject_name.toLowerCase().includes(q) ||
                    subject.subject_code.toLowerCase().includes(q);
                const matchingTopics = subjectMatch
                    ? subject.topics
                    : subject.topics.filter(
                        (topic) =>
                            topic.topic_name.toLowerCase().includes(q) ||
                            topic.topic_code.toLowerCase().includes(q) ||
                            topic.subtopics.some((subtopic) =>
                                subtopic.subtopic_name.toLowerCase().includes(q),
                            ),
                    );

                return { ...subject, topics: matchingTopics };
            })
            .filter((subject) => subject.topics.length > 0);
    }, [activeSubjects, queryText]);

    const visibleSubjectCount = filteredSubjects.length;

    return (
        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-gutter-xl px-page-margin py-section">
            <section className="flex flex-col gap-gutter-sm">
                <Link
                    to="/"
                    className="inline-flex items-center gap-gutter-xs self-start font-label text-label-md text-light-primary-container transition-colors duration-[120ms] hover:text-light-primary"
                >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Back to Home</span>
                </Link>

                <div className="flex flex-col gap-gutter-md md:flex-row md:items-end md:justify-between">
                    <div className="flex max-w-2xl flex-col gap-gutter-xs">
                        <h1 className="text-balance font-display text-display-lg-mobile text-light-on-surface md:text-display-lg">
                            Full NEC Syllabus
                        </h1>
                        <p className="text-pretty font-body text-body-lg text-light-on-surface-variant">
                            Select an engineering discipline to view the complete
                            subject-by-subject curriculum, topic codes, subtopics, and
                            practice coverage.
                        </p>
                    </div>

                    <div className="relative w-full shrink-0 md:w-72">
                        <Magnifier
                            className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-light-on-surface-variant"
                            aria-hidden="true"
                        />
                        <input
                            id="full-syllabus-search"
                            type="search"
                            placeholder="Search subjects or topics..."
                            aria-label="Search subjects or topics"
                            value={queryText}
                            onChange={(event) => setQueryText(event.target.value)}
                            className="w-full rounded-md border-2 border-light-on-surface bg-light-surface-container-lowest py-gutter-xs pr-gutter-sm pl-8 font-body text-body-sm text-light-on-surface shadow-cartoon-sm placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                        />
                    </div>
                </div>
            </section>

            <section
                aria-labelledby="discipline-select-heading"
                className="flex flex-col gap-gutter-md"
            >
                <h2
                    id="discipline-select-heading"
                    className="font-headline text-headline-md text-light-on-surface"
                >
                    Select Engineering Discipline
                </h2>
                <div className="grid grid-cols-1 items-stretch gap-gutter-md sm:grid-cols-2 lg:grid-cols-4">
                    {data.syllabi.map((syllabus) => {
                        const isSelected = syllabus.syllabus_code === activeCode;
                        const visual = getDisciplineVisual(
                            syllabus.syllabus_code,
                            data.syllabi.indexOf(syllabus),
                        );
                        const Icon = visual.Icon;
                        const subjects = data.subjectsByCode[syllabus.syllabus_code] ?? [];
                        const topicCount = subjects.reduce(
                            (sum, subject) => sum + subject.topics.length,
                            0,
                        );

                        return (
                            <button
                                key={syllabus.syllabus_code}
                                type="button"
                                onClick={() => {
                                    setActiveCode(syllabus.syllabus_code);
                                    setSelectedSyllabusCode(syllabus.syllabus_code);
                                }}
                                className={
                                    isSelected
                                        ? "flex h-full flex-col justify-between gap-gutter-md rounded-xl border-2 border-light-primary bg-light-surface-container-lowest p-gutter-lg text-left shadow-cartoon-primary transition-all duration-[120ms]"
                                        : "flex h-full flex-col justify-between gap-gutter-md rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-lg text-left shadow-cartoon transition-all duration-[120ms] hover:-translate-y-[1px] hover:bg-light-surface-container-low active:translate-y-[1px]"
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
                                        className={`h-5 w-5 ${isSelected ? "text-light-primary" : "text-light-on-surface-variant"}`}
                                        aria-hidden="true"
                                    />
                                </div>
                                <div>
                                    <h3 className="font-headline text-label-lg text-light-on-surface">
                                        {syllabus.syllabus_name}
                                    </h3>
                                    <p className="mt-gutter-xs font-body text-body-sm text-light-on-surface-variant">
                                        {subjects.length} subjects · {topicCount} topics
                                    </p>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </section>

            <section className="flex flex-col gap-gutter-md rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-lg shadow-cartoon sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-start gap-gutter-md">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border-2 border-light-on-surface bg-light-surface-variant text-light-primary">
                        {activeVisual ? (
                            <activeVisual.Icon className="h-5 w-5" aria-hidden="true" />
                        ) : null}
                    </span>
                    <div className="flex min-w-0 flex-col gap-gutter-xs">
                        <div className="flex flex-wrap items-center gap-gutter-sm">
                            <span className="rounded-md bg-light-surface-variant px-gutter-sm py-0.5 font-mono text-mono-sm text-light-primary-container">
                                {activeSyllabus?.syllabus_code ?? "—"}
                            </span>
                            <h3 className="font-headline text-title-md text-light-on-surface">
                                {activeSyllabus?.syllabus_name ?? "Syllabus"}
                            </h3>
                        </div>
                        <p className="font-body text-body-sm tabular-nums text-light-on-surface-variant">
                            {activeSubjects.length} core subjects · {totalTopics} syllabus
                            topics · {totalSubtopics} subtopics
                        </p>
                        {activeSyllabus &&
                            data.pdfLinksByCode[activeSyllabus.syllabus_code] ? (
                            <div className="flex flex-wrap items-center gap-gutter-xs pt-0.5"></div>
                        ) : null}
                    </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-gutter-sm">
                    {activeSyllabus &&
                        data.pdfLinksByCode[activeSyllabus.syllabus_code] ? (
                        <a
                            href={data.pdfLinksByCode[activeSyllabus.syllabus_code] ?? "#"}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-lg py-gutter-sm font-label text-label-lg text-light-on-surface shadow-cartoon transition-all duration-[120ms] hover:bg-light-surface-container-low active:translate-y-[2px] active:shadow-none"
                        >
                            <PdfIcon className="h-5 w-5 text-light-primary-container" />
                            <span>Open Official PDF</span>
                        </a>
                    ) : null}
                    <Link
                        to={`/practice?discipline=${encodeURIComponent(activeSyllabus?.syllabus_code ?? "")}`}
                        className="inline-flex items-center justify-center gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-primary px-gutter-lg py-gutter-sm font-label text-label-lg text-light-on-primary shadow-cartoon-primary transition-all duration-[120ms] hover:bg-light-primary-container active:translate-y-[2px] active:shadow-none"
                    >
                        <span>Practice Stream</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                </div>
            </section>

            <section
                aria-labelledby="curriculum-heading"
                className="flex flex-col gap-gutter-lg"
            >
                <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                    <h2
                        id="curriculum-heading"
                        className="font-headline text-headline-md text-light-on-surface"
                    >
                        Complete Subject &amp; Topic Breakdown
                    </h2>
                    <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
                        {plural(visibleSubjectCount, "subject")}
                    </span>
                </div>

                <div className="flex flex-col gap-gutter-lg">
                    {visibleSubjectCount === 0 ? (
                        <div className="flex flex-col items-center gap-gutter-sm rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-xl text-center shadow-cartoon">
                            <p className="font-body text-body-md text-light-on-surface-variant">
                                {queryText.trim()
                                    ? `No subjects or topics match "${queryText}" in ${activeSyllabus?.syllabus_name ?? "this syllabus"}.`
                                    : "No subjects are available for this discipline yet."}
                            </p>
                            {queryText.trim() ? (
                                <button
                                    type="button"
                                    onClick={() => setQueryText("")}
                                    className="inline-flex items-center gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-surface shadow-cartoon-sm transition-colors hover:bg-light-surface-container-low"
                                >
                                    Clear search
                                </button>
                            ) : null}
                        </div>
                    ) : (
                        filteredSubjects.map((subject) => {
                            const subjectSubtopics = subject.topics.reduce(
                                (sum, topic) => sum + topic.subtopics.length,
                                0,
                            );

                            return (
                                <article
                                    key={`${activeSyllabus?.syllabus_code}-${subject.subject_code}`}
                                    className="flex flex-col gap-gutter-md rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-lg shadow-cartoon"
                                >
                                    <header className="flex flex-col gap-gutter-sm border-b border-light-outline-variant pb-gutter-sm sm:flex-row sm:items-center sm:justify-between">
                                        <div className="flex flex-wrap items-center gap-gutter-sm">
                                            <span className="rounded-md bg-light-surface-variant px-gutter-sm py-0.5 font-mono text-mono-sm text-light-primary-container">
                                                {subject.subject_code}
                                            </span>
                                            <h3 className="font-headline text-title-md text-light-on-surface">
                                                {subject.subject_name}
                                            </h3>
                                        </div>
                                        <span className="shrink-0 font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
                                            {plural(subject.topics.length, "topic")} ·{" "}
                                            {subjectSubtopics} subtopics
                                        </span>
                                    </header>

                                    <div className="flex flex-col divide-y divide-light-outline-variant">
                                        {subject.topics.map((topic) => (
                                            <div
                                                key={topic.topic_code}
                                                className="flex flex-col gap-gutter-md py-gutter-md first:pt-gutter-xs last:pb-0 md:flex-row md:items-center md:justify-between"
                                            >
                                                <div className="flex min-w-0 flex-col gap-gutter-xs">
                                                    <div className="flex flex-wrap items-center gap-gutter-sm">
                                                        <span className="rounded-sm bg-light-surface-container px-gutter-sm py-0.5 font-mono text-mono-sm text-light-on-surface-variant">
                                                            {topic.topic_code}
                                                        </span>
                                                        <h4 className="font-headline text-label-lg text-light-on-surface">
                                                            {topic.topic_name}
                                                        </h4>
                                                    </div>
                                                    <p className="text-pretty font-body text-body-sm text-light-on-surface-variant">
                                                        {topic.subtopics.length > 0
                                                            ? topic.subtopics
                                                                .map((subtopic) => subtopic.subtopic_name)
                                                                .join(", ")
                                                            : "No subtopics listed yet."}
                                                    </p>
                                                </div>

                                                <div className="flex shrink-0 items-center gap-gutter-md">
                                                    <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
                                                        {plural(topic.subtopics.length, "subtopic")}
                                                    </span>
                                                    <Link
                                                        to={`/practice?discipline=${encodeURIComponent(activeSyllabus?.syllabus_code ?? "")}&subject=${encodeURIComponent(subject.subject_code)}&topic=${encodeURIComponent(topic.topic_code)}`}
                                                        className="inline-flex items-center gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-surface shadow-cartoon-sm transition-colors duration-[120ms] hover:bg-light-surface-container-low"
                                                    >
                                                        <span>Practice</span>
                                                        <ArrowRight
                                                            className="h-4 w-4"
                                                            aria-hidden="true"
                                                        />
                                                    </Link>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </article>
                            );
                        })
                    )}
                </div>
            </section>
        </main>
    );
}

export default function Syllabus() {
    const [searchParams] = useSearchParams();
    const disciplineParam = searchParams.get("discipline") ?? "";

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

    const pdfQueries = useQueries({
        queries: syllabi.map((syllabus) => ({
            queryKey: queryKeys.syllabus.pdfLink(syllabus.syllabus_code),
            queryFn: () => getSyllabusPdfLink(syllabus.syllabus_code),
            staleTime: 30 * 60 * 1000,
            enabled: syllabi.length > 0,
        })),
    });

    const subjectsReady =
        syllabi.length === 0 || subjectQueries.length === syllabi.length;
    const pdfReady = syllabi.length === 0 || pdfQueries.length === syllabi.length;

    const hasCachedData =
        Boolean(syllabusQuery.data) &&
        (syllabi.length === 0 ||
            (subjectsReady &&
                pdfReady &&
                subjectQueries.every((q) => q.data !== undefined) &&
                pdfQueries.every((q) => q.data !== undefined)));

    const isInitialLoading =
        !hasCachedData &&
        (syllabusQuery.isPending ||
            (syllabi.length > 0 &&
                (subjectQueries.some((q) => q.isPending) ||
                    pdfQueries.some((q) => q.isPending))));

    const hasInitialError =
        !hasCachedData &&
        (syllabusQuery.isError ||
            subjectQueries.some((q) => q.isError) ||
            pdfQueries.some((q) => q.isError));

    if (isInitialLoading) return <SyllabusSkeleton />;

    if (hasInitialError || !syllabusQuery.data) {
        return (
            <SyllabusError
                onRetry={() => {
                    void syllabusQuery.refetch();
                    for (const q of subjectQueries) void q.refetch();
                    for (const q of pdfQueries) void q.refetch();
                }}
            />
        );
    }

    const subjectsByCode: Record<string, Subject[]> = {};
    const pdfLinksByCode: Record<string, string | null> = {};
    syllabi.forEach((syllabus, index) => {
        subjectsByCode[syllabus.syllabus_code] =
            (subjectQueries[index]?.data as Subject[] | undefined) ?? [];
        pdfLinksByCode[syllabus.syllabus_code] =
            (pdfQueries[index]?.data as string | null | undefined) ??
            syllabus.pdf_link ??
            null;
    });

    const storedCode = useSelectionStore.getState().selectedSyllabusCode;
    const initialDisciplineCode =
        (disciplineParam &&
            syllabi.find((syllabus) => syllabus.syllabus_code === disciplineParam)
                ?.syllabus_code) ||
        (storedCode &&
            syllabi.find((syllabus) => syllabus.syllabus_code === storedCode)
                ?.syllabus_code) ||
        syllabi.find((syllabus) => syllabus.syllabus_code === DEFAULT_SYLLABUS_CODE)
            ?.syllabus_code ||
        syllabi[0]?.syllabus_code ||
        "";

    return (
        <SyllabusContent
            key={`${initialDisciplineCode}:${syllabi.map((s) => s.syllabus_code).join(",")}`}
            data={{
                syllabi,
                subjectsByCode,
                pdfLinksByCode,
                initialDisciplineCode,
            }}
        />
    );
}
