import { ChevronDown, CircleCheck, Magnifier, Xmark } from "@gravity-ui/icons";
import { AnimatePresence, m } from "motion/react";
import {
	type KeyboardEvent as ReactKeyboardEvent,
	useId,
	useMemo,
	useRef,
	useState,
} from "react";
import { transitions } from "../motion/presets";
import type { Topic } from "../services/syllabus";
import Skeleton from "./Skeleton";

type TopicSubtopicNavProps = {
	topics: Topic[];
	activeTopicCode: string;
	activeSubtopicCode: string;
	expandedTopicCode: string;
	completedSubtopicCodes: readonly string[];
	onToggleTopic: (topicCode: string) => void;
	onSelectSubtopic: (topicCode: string, subtopicCode: string) => void;
	isLoading?: boolean;
};

type VisibleTopic = {
	topic: Topic;
	topicIndex: number;
	subtopics: Topic["subtopics"];
};

function plural(count: number, noun: string): string {
	return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

export default function TopicSubtopicNav({
	topics,
	activeTopicCode,
	activeSubtopicCode,
	expandedTopicCode,
	completedSubtopicCodes,
	onToggleTopic,
	onSelectSubtopic,
	isLoading = false,
}: TopicSubtopicNavProps) {
	const [query, setQuery] = useState("");
	const [collapsedSearchCodes, setCollapsedSearchCodes] = useState<string[]>(
		[],
	);
	const inputRef = useRef<HTMLInputElement>(null);
	const listRef = useRef<HTMLDivElement>(null);
	const baseId = useId();

	const normalizedQuery = query.trim().toLowerCase();
	const isSearching = normalizedQuery.length > 0;
	const totalSubtopics = topics.reduce(
		(sum, topic) => sum + topic.subtopics.length,
		0,
	);
	const completedSet = useMemo(
		() => new Set(completedSubtopicCodes),
		[completedSubtopicCodes],
	);

	const visibleTopics = useMemo<VisibleTopic[]>(() => {
		return topics.flatMap((topic, topicIndex) => {
			if (!normalizedQuery) {
				return [
					{
						topic,
						topicIndex,
						subtopics: topic.subtopics,
					},
				];
			}

			const topicMatches = topic.topic_name
				.toLowerCase()
				.includes(normalizedQuery);
			const matchingSubtopics = topic.subtopics.filter((subtopic) =>
				subtopic.subtopic_name.toLowerCase().includes(normalizedQuery),
			);

			if (!topicMatches && matchingSubtopics.length === 0) {
				return [];
			}

			return [
				{
					topic,
					topicIndex,
					subtopics: topicMatches ? topic.subtopics : matchingSubtopics,
				},
			];
		});
	}, [topics, normalizedQuery]);

	const handleToggleTopic = (topicCode: string) => {
		if (isSearching) {
			setCollapsedSearchCodes((current) =>
				current.includes(topicCode)
					? current.filter((code) => code !== topicCode)
					: [...current, topicCode],
			);
			return;
		}
		onToggleTopic(topicCode);
	};

	const handleSelectSubtopic = (topicCode: string, subtopicCode: string) => {
		onSelectSubtopic(topicCode, subtopicCode);
		if (isSearching) {
			setQuery("");
			setCollapsedSearchCodes([]);
		}
	};

	const clearSearch = () => {
		setQuery("");
		setCollapsedSearchCodes([]);
		inputRef.current?.focus();
	};

	const handleQueryChange = (value: string) => {
		setQuery(value);
		setCollapsedSearchCodes((current) => (current.length ? [] : current));
	};

	const handleItemKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
		if (
			event.key !== "ArrowDown" &&
			event.key !== "ArrowUp" &&
			event.key !== "Home" &&
			event.key !== "End"
		) {
			return;
		}

		const items = Array.from(
			listRef.current?.querySelectorAll<HTMLButtonElement>(
				'[data-syllabus-nav-item="true"]',
			) ?? [],
		);
		const currentIndex = items.indexOf(event.currentTarget);
		if (currentIndex === -1) return;

		event.preventDefault();

		let nextIndex = currentIndex;
		if (event.key === "ArrowDown") {
			nextIndex = Math.min(currentIndex + 1, items.length - 1);
		} else if (event.key === "ArrowUp") {
			nextIndex = Math.max(currentIndex - 1, 0);
		} else if (event.key === "Home") {
			nextIndex = 0;
		} else if (event.key === "End") {
			nextIndex = items.length - 1;
		}

		items[nextIndex]?.focus();
	};

	const handleSearchKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
		if (event.key === "Escape" && query) {
			event.preventDefault();
			clearSearch();
			return;
		}

		if (event.key === "ArrowDown") {
			const firstItem = listRef.current?.querySelector<HTMLButtonElement>(
				'[data-syllabus-nav-item="true"]',
			);
			if (firstItem) {
				event.preventDefault();
				firstItem.focus();
			}
		}
	};

	return (
		<aside
			aria-label="Topics and subtopics"
			className="flex max-h-[calc(100dvh-12rem)] flex-col gap-gutter-md rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-lg shadow-cartoon"
		>
			<div className="flex shrink-0 items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-sm">
				<h2 className="min-w-0 shrink-0 font-headline text-title-md text-light-on-surface">
					Topics &amp; Subtopics
				</h2>
				<span className="shrink-0 font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
					{isLoading ? "Loading…" : plural(totalSubtopics, "subtopic")}
				</span>
			</div>

			<div className="shrink-0">
				<div className="relative">
					<Magnifier
						className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-light-on-surface-variant"
						aria-hidden="true"
					/>
					<input
						ref={inputRef}
						type="search"
						value={query}
						disabled={isLoading}
						onChange={(event) => handleQueryChange(event.target.value)}
						onKeyDown={handleSearchKeyDown}
						placeholder="Search topics or subtopics"
						aria-label="Search topics and subtopics"
						className="w-full rounded-md border-2 border-light-on-surface bg-light-surface-container-lowest py-2 pl-9 pr-9 font-label text-label-md text-light-on-surface shadow-cartoon-sm transition duration-150 ease-out placeholder:text-light-on-surface-variant/70 hover:bg-light-surface-container-low focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary disabled:cursor-not-allowed disabled:opacity-60 [&::-webkit-search-cancel-button]:appearance-none"
					/>
					{query ? (
						<button
							type="button"
							onClick={clearSearch}
							aria-label="Clear search"
							className="absolute right-2 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-light-on-surface-variant transition-colors duration-150 ease-out hover:bg-light-surface-container hover:text-light-on-surface"
						>
							<Xmark className="h-4 w-4" aria-hidden="true" />
						</button>
					) : null}
				</div>
			</div>

			<div
				ref={listRef}
				className="min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1"
			>
				{isLoading ? (
					<div className="flex flex-col gap-gutter-sm">
						{["topic-1", "topic-2", "topic-3"].map((key) => (
							<div
								key={key}
								className="flex items-center gap-3 rounded-lg border-2 border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm shadow-cartoon-sm"
							>
								<Skeleton className="h-4 w-5 rounded bg-light-surface-container" />
								<Skeleton className="h-4 flex-1 rounded bg-light-surface-container" />
								<Skeleton className="h-4 w-12 rounded bg-light-surface-container" />
							</div>
						))}
					</div>
				) : visibleTopics.length ? (
					<ul className="flex flex-col gap-gutter-sm">
						{visibleTopics.map(({ topic, topicIndex, subtopics }) => {
							const isSearchCollapsed =
								isSearching && collapsedSearchCodes.includes(topic.topic_code);
							const isExpanded = isSearching
								? !isSearchCollapsed
								: expandedTopicCode === topic.topic_code;
							const isTopicActive = topic.topic_code === activeTopicCode;
							const panelId = `${baseId}-panel-${topic.id}`;
							const buttonId = `${baseId}-button-${topic.id}`;

							return (
								<li
									key={topic.topic_code}
									className="min-w-0 overflow-hidden rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest"
								>
									<h3 className="m-0">
										<button
											id={buttonId}
											type="button"
											data-syllabus-nav-item="true"
											aria-expanded={isExpanded}
											aria-controls={panelId}
											onKeyDown={handleItemKeyDown}
											onClick={() => handleToggleTopic(topic.topic_code)}
											className={`flex w-full items-center gap-3 px-gutter-md py-gutter-sm text-left transition-colors duration-150 ease-out focus-visible:[outline-offset:-2px] ${
												isTopicActive
													? "bg-light-surface-variant"
													: "bg-light-surface-container-low hover:bg-light-surface-container"
											}`}
										>
											<span className="w-5 shrink-0 font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
												{String(topicIndex + 1).padStart(2, "0")}
											</span>
											<span className="min-w-0 flex-1 text-pretty font-headline text-label-lg leading-snug text-light-on-surface">
												{topic.topic_name}
											</span>
											<span className="shrink-0 whitespace-nowrap font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
												{topic.subtopics.length}
												<span className="hidden sm:inline">
													{" "}
													{topic.subtopics.length === 1
														? "subtopic"
														: "subtopics"}
												</span>
												<span className="sr-only">
													{" "}
													{plural(topic.subtopics.length, "subtopic")}
												</span>
											</span>
											<m.span
												animate={{ rotate: isExpanded ? 180 : 0 }}
												transition={transitions.micro}
												className="inline-flex shrink-0 text-light-on-surface-variant"
												aria-hidden="true"
											>
												<ChevronDown className="h-5 w-5" />
											</m.span>
										</button>
									</h3>

									<AnimatePresence initial={false}>
										{isExpanded ? (
											<m.div
												key="subtopic-list"
												id={panelId}
												role="region"
												aria-labelledby={buttonId}
												initial={{ height: 0, opacity: 0 }}
												animate={{ height: "auto", opacity: 1 }}
												exit={{ height: 0, opacity: 0 }}
												transition={transitions.component}
												className="overflow-hidden"
											>
												{subtopics.length ? (
													<ul className="flex flex-col gap-gutter-xs border-t border-light-outline-variant p-gutter-xs">
														{subtopics.map((subtopic) => {
															const isSelected =
																topic.topic_code === activeTopicCode &&
																subtopic.subtopic_code === activeSubtopicCode;
															const isCompleted = completedSet.has(
																subtopic.subtopic_code,
															);

															return (
																<li
																	key={subtopic.subtopic_code}
																	className="min-w-0"
																>
																	<button
																		type="button"
																		data-syllabus-nav-item="true"
																		aria-current={
																			isSelected ? "true" : undefined
																		}
																		onKeyDown={handleItemKeyDown}
																		onClick={() =>
																			handleSelectSubtopic(
																				topic.topic_code,
																				subtopic.subtopic_code,
																			)
																		}
																		className={`flex w-full items-center gap-gutter-sm rounded-md py-gutter-sm pl-10 pr-gutter-sm text-left font-label text-label-md leading-snug transition-colors duration-150 ease-out focus-visible:[outline-offset:-2px] ${
																			isSelected
																				? "bg-light-primary text-light-on-primary"
																				: "text-light-on-surface hover:bg-light-surface-container-low"
																		}`}
																	>
																		<span className="min-w-0 flex-1 text-pretty">
																			{subtopic.subtopic_name}
																		</span>
																		{isCompleted ? (
																			<span
																				className="inline-flex shrink-0 items-center"
																				title="Completed"
																			>
																				<CircleCheck
																					className={`h-4 w-4 ${
																						isSelected
																							? "text-light-on-primary"
																							: "text-success"
																					}`}
																					aria-hidden="true"
																				/>
																				<span className="sr-only">
																					Completed
																				</span>
																			</span>
																		) : null}
																	</button>
																</li>
															);
														})}
													</ul>
												) : (
													<p className="border-t border-light-outline-variant px-gutter-md py-gutter-sm pl-12 font-body text-body-sm text-light-on-surface-variant">
														No subtopics available for this topic yet.
													</p>
												)}
											</m.div>
										) : null}
									</AnimatePresence>
								</li>
							);
						})}
					</ul>
				) : isSearching ? (
					<div className="flex flex-col items-start gap-gutter-sm rounded-lg border-2 border-light-outline-variant bg-light-surface-container-low p-gutter-md">
						<p className="text-pretty font-body text-body-sm text-light-on-surface-variant">
							No topics or subtopics match{" "}
							<span className="font-medium text-light-on-surface">
								“{query.trim()}”
							</span>
							.
						</p>
						<button
							type="button"
							onClick={clearSearch}
							className="font-label text-label-sm text-light-primary transition-colors duration-150 ease-out hover:text-light-primary-container"
						>
							Clear search
						</button>
					</div>
				) : (
					<p className="rounded-lg border-2 border-light-outline-variant bg-light-surface-container-low p-gutter-md font-body text-body-sm text-light-on-surface-variant">
						No topics are available for this subject yet.
					</p>
				)}
			</div>
		</aside>
	);
}
