import { useAutoAnimate } from "@formkit/auto-animate/react";
import {
	ArrowUpRight,
	ChevronDown,
	CloudCheck,
	Comment,
	Function as FunctionIcon,
	Hierarchy,
	Magnifier,
	SealCheck,
} from "@gravity-ui/icons";
import { AnimatePresence, m } from "motion/react";
import { useState } from "react";
import { Link } from "react-router";
import aboutCorgi from "../../assets/pages/about/about-corgi.png";
import VolunteerActivismIcon from "../../components/icons/VolunteerActivismIcon";
import { Reveal } from "../../components/motion/Reveal";
import Tidbits from "../../components/Tidbits";
import { autoAnimateOptions, transitions } from "../../motion/presets";

const sources = [
	{ label: "All About Circuits", href: "https://www.allaboutcircuits.com/" },
	{ label: "Electrical4U", href: "https://www.electrical4u.com/" },
	{ label: "Examveda", href: "https://www.examveda.com/" },
	{ label: "IndiaBIX", href: "https://www.indiabix.com/" },
	{
		label: "Electronics Tutorials",
		href: "https://www.electronics-tutorials.ws/",
	},
	{ label: "GATE Overflow", href: "https://gateoverflow.in/" },
	{ label: "Sanfoundry", href: "https://www.sanfoundry.com/" },
	{ label: "GeeksforGeeks", href: "https://www.geeksforgeeks.org/" },
	{ label: "Testbook", href: "https://testbook.com/" },
	{ label: "TutorialsPoint", href: "https://www.tutorialspoint.com/" },
	{ label: "Circuit Digest", href: "https://circuitdigest.com/" },
	{ label: "NPTEL", href: "https://nptel.ac.in/" },
	{ label: "MIT OpenCourseWare", href: "https://ocw.mit.edu/" },
	{ label: "Way2ECE", href: "https://www.way2ece.com/" },
];

const faqs = [
	{
		q: "Is Er. License Prep really free, and how is it hosted?",
		a: "Yes! Every subject, subtopic, and KaTeX explanation is 100% free. The frontend is hosted on Vercel's and backend services run on Render's, with optional donations via eSewa or Fonepay helping cover domain and maintenance costs.",
	},
	{
		q: "How are the practice questions aligned with the NEC License Exam syllabus?",
		a: "Every subject and topic on Er. License Prep maps directly to the Nepal Engineering Council (NEC) bachelor's licensing examination syllabus across Electronics, Computer, Civil, and Electrical Engineering.",
	},
	{
		q: "Where can I view the official NEC Council syllabus PDF?",
		a: "Open the Syllabus page from the top navigation bar (or click View Full Syllabus on Home), select your engineering discipline, and use the Open Official PDF button or direct nec.gov.np syllabus link.",
	},
	{
		q: "How does Topic & Subtopic Practice work?",
		a: "Inside Practice, you can expand any topic in the left sidebar to pick a specific subtopic, answer its MCQs with instant KaTeX explanations and collapsible study notes, and view a subtopic summary when you finish.",
	},
	{
		q: "How do I report an incorrect answer or formula typo?",
		a: "Use the Contact Us page or email bibekchand843@gmail.com with the subject code (for example, EX-652) and question text. Corrections are reviewed and updated within 24 hours.",
	},
	{
		q: "Are my practice scores saved across sessions?",
		a: "Scores and progress are tracked live during your active study session for each subtopic so you can reset a subtopic anytime and retry missed questions.",
	},
];

const chipClass =
	"inline-flex items-center gap-gutter-xs rounded-md border border-light-on-surface bg-light-surface-container-low px-gutter-sm py-gutter-xs font-mono text-mono-sm text-light-on-surface";

export default function About() {
	const [query, setQuery] = useState("");
	const [openFaqIndex, setOpenFaqIndex] = useState(0);
	const [faqListRef] = useAutoAnimate<HTMLDivElement>(autoAnimateOptions);

	const normalizedQuery = query.trim().toLowerCase();
	const visibleFaqs = faqs
		.map((faq, idx) => ({ ...faq, idx }))
		.filter(
			(faq) =>
				!normalizedQuery ||
				faq.q.toLowerCase().includes(normalizedQuery) ||
				faq.a.toLowerCase().includes(normalizedQuery),
		);

	return (
		<main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-gutter-lg px-page-margin py-gutter-lg">
			<section className="relative flex max-w-2xl flex-col gap-gutter-sm">
				<Tidbits className="right-0 -top-3 hidden h-14 w-20 sm:block" />
				<Tidbits className="-left-20 -top-3 hidden h-14 w-20 -scale-x-100 xl:block" />
				<span className="inline-flex items-center self-start gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-label text-label-sm text-light-primary-container shadow-cartoon-sm">
					About Our Platform
				</span>
				<h1 className="text-balance font-display text-display-lg-mobile text-light-on-surface md:text-display-lg">
					Calm, structured prep for NEC license candidates
				</h1>
				<p className="text-pretty font-body text-body-lg text-light-on-surface-variant">
					Engineering License Preparation turns the Nepal Engineering Council
					syllabus into focused, topic-by-topic MCQ practice with clear
					derivations and concise study notes.
				</p>
			</section>

			<Reveal>
				<section
					aria-labelledby="approach-heading"
					className="grid grid-cols-1 items-center gap-gutter-lg md:grid-cols-12"
				>
					<div className="md:col-span-5">
						<img
							src={aboutCorgi}
							alt="Mascot puppy drafting at an engineering desk with books and compass"
							className="aspect-[4/3] w-full select-none rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest object-cover shadow-cartoon"
						/>
					</div>
					<div className="flex flex-col gap-gutter-sm md:col-span-7">
						<h2
							id="approach-heading"
							className="font-headline text-headline-lg text-light-on-surface"
						>
							Built around how engineers actually study
						</h2>
						<p className="text-pretty font-body text-body-md text-light-on-surface-variant">
							Instead of endless, unorganized question dumps, every problem is
							mapped to your bachelor&apos;s engineering stream, subject, and
							official syllabus topic—so you can strengthen weak areas one
							concept at a time.
						</p>

						<div className="grid grid-cols-1 gap-3 pt-gutter-xs sm:grid-cols-2">
							<article className="flex flex-col gap-gutter-xs rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-md shadow-cartoon transition-transform duration-200 ease-out hover:-translate-y-0.5">
								<Hierarchy
									className="h-5 w-5 text-light-primary"
									aria-hidden="true"
								/>
								<h3 className="font-headline text-label-lg text-light-on-surface">
									Syllabus Hierarchy
								</h3>
								<p className="font-body text-body-sm text-light-on-surface-variant">
									Filter cleanly by Discipline, Subject, and Topic across
									Electronics, Computer, Civil, and Electrical streams.
								</p>
							</article>

							<article className="flex flex-col gap-gutter-xs rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-md shadow-cartoon transition-transform duration-200 ease-out hover:-translate-y-0.5">
								<FunctionIcon
									className="h-5 w-5 text-accent-orange"
									aria-hidden="true"
								/>
								<h3 className="font-headline text-label-lg text-light-on-surface">
									KaTeX &amp; Study Notes
								</h3>
								<p className="font-body text-body-sm text-light-on-surface-variant">
									Instant answer explanations paired with collapsible,
									formula-rich study notes for fast revision.
								</p>
							</article>
						</div>
					</div>
				</section>
			</Reveal>

			<Reveal>
				<section aria-labelledby="hosting-heading">
					<article className="flex flex-col justify-between gap-gutter-sm rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-lg shadow-cartoon">
						<div className="flex flex-col gap-gutter-sm">
							<div className="flex items-center gap-gutter-sm">
								<CloudCheck
									className="h-5 w-5 shrink-0 text-light-primary"
									aria-hidden="true"
								/>
								<h2
									id="hosting-heading"
									className="font-headline text-headline-md text-light-on-surface"
								>
									100% Free &amp; Open Access
								</h2>
							</div>
							<p className="text-pretty font-body text-body-md text-light-on-surface-variant">
								This project is completely free for every NEC license
								candidate—no paywalls, no subscriptions, and no locked topics.
								The frontend is built with{" "}
								<strong className="font-semibold text-light-on-surface">
									React
								</strong>{" "}
								and hosted on{" "}
								<strong className="font-semibold text-light-on-surface">
									Vercel
								</strong>
								, while the backend is built with{" "}
								<strong className="font-semibold text-light-on-surface">
									FastAPI
								</strong>{" "}
								and hosted on{" "}
								<strong className="font-semibold text-light-on-surface">
									Render
								</strong>
								.
							</p>
							<p className="text-pretty font-body text-body-sm text-light-on-surface-variant">
								If Er. License Prep helps you prepare for your exam, we warmly
								accept voluntary donations to help cover domain renewals, server
								uptime, and new question sets.
							</p>
						</div>
						<div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
							<span className={chipClass}>
								<svg
									className="h-4 w-4 shrink-0"
									viewBox="0 0 24 24"
									fill="none"
									aria-hidden="true"
								>
									<circle cx="12" cy="12" r="2.2" fill="#0075DE" />
									<ellipse
										cx="12"
										cy="12"
										rx="10"
										ry="4"
										stroke="#0075DE"
										strokeWidth="1.6"
									/>
									<ellipse
										cx="12"
										cy="12"
										rx="10"
										ry="4"
										transform="rotate(60 12 12)"
										stroke="#0075DE"
										strokeWidth="1.6"
									/>
									<ellipse
										cx="12"
										cy="12"
										rx="10"
										ry="4"
										transform="rotate(120 12 12)"
										stroke="#0075DE"
										strokeWidth="1.6"
									/>
								</svg>
								<span>React</span>
							</span>
							<span className={chipClass}>
								<svg
									className="h-4 w-4 shrink-0"
									viewBox="0 0 24 24"
									fill="none"
									aria-hidden="true"
								>
									<circle cx="12" cy="12" r="10" fill="#009688" />
									<path
										d="M13 6.5L7.5 13h4l-1 4.5L16.5 11h-4l.5-4.5z"
										fill="#FFFFFF"
									/>
								</svg>
								<span>FastAPI</span>
							</span>
							<span className={chipClass}>
								<svg
									className="h-3.5 w-3.5 shrink-0"
									viewBox="0 0 24 24"
									fill="none"
									aria-hidden="true"
								>
									<path d="M12 3L22 20H2L12 3Z" fill="#111110" />
								</svg>
								<span>Vercel</span>
							</span>
							<span className={chipClass}>
								<svg
									className="h-4 w-4 shrink-0"
									viewBox="0 0 24 24"
									fill="none"
									aria-hidden="true"
								>
									<path
										d="M17.5 4H6.5A2.5 2.5 0 0 0 4 6.5v11A2.5 2.5 0 0 0 6.5 20H12v-5.5a3.5 3.5 0 1 1 3.5-3.5H20V6.5A2.5 2.5 0 0 0 17.5 4Z"
										fill="#111110"
									/>
								</svg>
								<span>Render</span>
							</span>
							<Link
								to="/support"
								className="ml-auto inline-flex items-center justify-center gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-primary px-gutter-md py-gutter-xs font-label text-label-md text-light-on-primary shadow-cartoon-primary transition-all duration-150 ease-out hover:bg-light-primary-container active:translate-y-[2px] active:scale-[0.98] active:shadow-none"
							>
								<VolunteerActivismIcon className="h-4 w-4" />
								<span>Support Us</span>
							</Link>
						</div>
					</article>
				</section>
			</Reveal>

			<Reveal>
				<section aria-labelledby="sources-heading">
					<article className="flex flex-col gap-gutter-sm rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-lg shadow-cartoon">
						<div className="flex flex-col gap-gutter-xs">
							<div className="flex items-center gap-gutter-sm">
								<SealCheck
									className="h-5 w-5 shrink-0 text-light-primary"
									aria-hidden="true"
								/>
								<h2
									id="sources-heading"
									className="font-headline text-headline-md text-light-on-surface"
								>
									Verified MCQ Sources
								</h2>
							</div>
							<p className="text-pretty font-body text-body-md text-light-on-surface-variant">
								Every MCQ is carefully chosen to follow the question patterns
								and difficulty levels of the model questions provided by the
								Nepal Engineering Council, and is pulled directly from one of
								these established engineering and exam preparation sources:
							</p>
						</div>

						<div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2 lg:grid-cols-3">
							{sources.map((source) => (
								<a
									key={source.label}
									href={source.href}
									target="_blank"
									rel="noopener noreferrer"
									className="group flex items-center justify-between gap-gutter-sm rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-md py-gutter-sm shadow-cartoon-sm transition-all duration-150 ease-out hover:bg-light-surface-container-low active:scale-[0.995]"
								>
									<span className="font-label text-label-md text-light-on-surface">
										{source.label}
									</span>
									<ArrowUpRight
										className="h-4 w-4 shrink-0 text-light-on-surface-variant transition-all duration-150 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-light-primary"
										aria-hidden="true"
									/>
								</a>
							))}
						</div>

						<div className="flex flex-col justify-between gap-gutter-sm border-t border-light-outline-variant pt-gutter-sm sm:flex-row sm:items-center">
							<p className="text-pretty font-body text-body-sm text-light-on-surface-variant">
								Some questions or answer keys may occasionally contain
								mistakes—help us keep the question bank accurate by sharing
								feedback.
							</p>
							<Link
								to="/contact"
								className="inline-flex shrink-0 items-center justify-center gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-surface-container-low px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-surface shadow-cartoon-sm transition-all duration-150 ease-out hover:bg-light-surface-variant active:translate-y-[1px] active:scale-[0.98] active:shadow-none"
							>
								<Comment
									className="h-4 w-4 text-light-primary"
									aria-hidden="true"
								/>
								<span>Send Feedback</span>
							</Link>
						</div>
					</article>
				</section>
			</Reveal>

			<Reveal>
				<section aria-labelledby="faq-heading" className="flex flex-col gap-3">
					<div className="flex flex-wrap items-center justify-between gap-gutter-sm">
						<h2
							id="faq-heading"
							className="font-headline text-headline-md text-light-on-surface"
						>
							Frequently Asked Questions
						</h2>
						<div className="relative w-full sm:w-72">
							<Magnifier
								className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-light-on-surface-variant"
								aria-hidden="true"
							/>
							<input
								id="faq-search"
								type="search"
								placeholder="Search questions..."
								aria-label="Search frequently asked questions"
								value={query}
								onChange={(event) => setQuery(event.target.value)}
								className="w-full rounded-md border-2 border-light-on-surface bg-light-surface-container-lowest py-gutter-xs pr-gutter-sm pl-8 font-body text-body-sm text-light-on-surface shadow-cartoon-sm transition duration-150 ease-out placeholder:text-light-on-surface-variant hover:bg-light-surface-container-low focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
							/>
						</div>
					</div>

					<div ref={faqListRef} className="flex flex-col gap-gutter-sm">
						{visibleFaqs.length === 0 ? (
							<div className="rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-lg text-center">
								<p className="font-body text-body-md text-light-on-surface-variant">
									No questions match &quot;{query}&quot;.
								</p>
							</div>
						) : (
							visibleFaqs.map((faq) => {
								const isOpen = faq.idx === openFaqIndex;
								return (
									<div
										key={faq.idx}
										className="overflow-hidden rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest shadow-cartoon-sm"
									>
										<button
											type="button"
											aria-expanded={isOpen}
											onClick={() => setOpenFaqIndex(isOpen ? -1 : faq.idx)}
											className="flex w-full items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm text-left transition-colors duration-150 ease-out hover:bg-light-surface-container-low"
										>
											<span className="font-headline text-label-lg text-light-on-surface">
												{faq.q}
											</span>
											<m.span
												animate={{ rotate: isOpen ? 180 : 0 }}
												transition={transitions.micro}
												className="inline-flex shrink-0 text-light-on-surface-variant"
												aria-hidden="true"
											>
												<ChevronDown className="h-5 w-5" />
											</m.span>
										</button>
										<AnimatePresence initial={false}>
											{isOpen ? (
												<m.div
													key="answer"
													initial={{ height: 0, opacity: 0 }}
													animate={{ height: "auto", opacity: 1 }}
													exit={{ height: 0, opacity: 0 }}
													transition={transitions.component}
													className="overflow-hidden"
												>
													<div className="border-t border-light-outline-variant px-gutter-md pt-gutter-xs pb-gutter-sm font-body text-body-md text-light-on-surface-variant">
														<span className="text-pretty">{faq.a}</span>
													</div>
												</m.div>
											) : null}
										</AnimatePresence>
									</div>
								);
							})
						)}
					</div>
				</section>
			</Reveal>
		</main>
	);
}
