import {
	ArrowUpRight,
	CloudCheck,
	Comment,
	Function as FunctionIcon,
	Hierarchy,
	SealCheck,
} from "@gravity-ui/icons";
import { Link } from "react-router";
import aboutCorgi from "../../assets/pages/about/about-corgi.png";
import VolunteerActivismIcon from "../../components/icons/VolunteerActivismIcon";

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

const chipClass =
	"inline-flex items-center gap-gutter-xs rounded-md border border-light-on-surface bg-light-surface-container-low px-gutter-sm py-gutter-xs font-mono text-mono-sm text-light-on-surface";

export default function About() {
	return (
		<main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-gutter-xl px-page-margin py-section">
			<section className="flex max-w-2xl flex-col gap-gutter-sm">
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

			<section
				aria-labelledby="approach-heading"
				className="grid grid-cols-1 items-center gap-gutter-xl md:grid-cols-12"
			>
				<div className="md:col-span-5">
					<img
						src={aboutCorgi}
						alt="Mascot puppy drafting at an engineering desk with books and compass"
						className="aspect-[4/3] w-full select-none rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest object-cover shadow-cartoon"
					/>
				</div>
				<div className="flex flex-col gap-gutter-md md:col-span-7">
					<h2
						id="approach-heading"
						className="font-headline text-headline-lg text-light-on-surface"
					>
						Built around how engineers actually study
					</h2>
					<p className="text-pretty font-body text-body-md text-light-on-surface-variant">
						Instead of endless, unorganized question dumps, every problem is
						mapped to your bachelor&apos;s engineering stream, subject, and
						official syllabus topic—so you can strengthen weak areas one concept
						at a time.
					</p>

					<div className="grid grid-cols-1 gap-gutter-md pt-gutter-xs sm:grid-cols-2">
						<article className="flex flex-col gap-gutter-xs rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-lg shadow-cartoon">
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

						<article className="flex flex-col gap-gutter-xs rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-lg shadow-cartoon">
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

			<section aria-labelledby="hosting-heading">
				<article className="flex flex-col justify-between gap-gutter-md rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-xl shadow-cartoon">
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
							This project is completely free for every NEC license candidate—no
							paywalls, no subscriptions, and no locked topics. The frontend is
							built with{" "}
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
							className="ml-auto inline-flex items-center justify-center gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-primary px-gutter-md py-gutter-xs font-label text-label-md text-light-on-primary shadow-cartoon-primary transition-all duration-[120ms] hover:bg-light-primary-container active:translate-y-[2px] active:shadow-none"
						>
							<VolunteerActivismIcon className="h-4 w-4" />
							<span>Support Us</span>
						</Link>
					</div>
				</article>
			</section>

			<section aria-labelledby="sources-heading">
				<article className="flex flex-col gap-gutter-md rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-xl shadow-cartoon">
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
							Every MCQ is carefully chosen to follow the question patterns and
							difficulty levels of the model questions provided by the Nepal
							Engineering Council, and is pulled directly from one of these
							established engineering and exam preparation sources:
						</p>
					</div>

					<div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2 lg:grid-cols-3">
						{sources.map((source) => (
							<a
								key={source.label}
								href={source.href}
								target="_blank"
								rel="noopener noreferrer"
								className="group flex items-center justify-between gap-gutter-sm rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-md py-gutter-sm shadow-cartoon-sm transition-colors duration-[120ms] hover:bg-light-surface-container-low"
							>
								<span className="font-label text-label-md text-light-on-surface">
									{source.label}
								</span>
								<ArrowUpRight
									className="h-4 w-4 shrink-0 text-light-on-surface-variant transition-colors duration-[120ms] group-hover:text-light-primary"
									aria-hidden="true"
								/>
							</a>
						))}
					</div>

					<div className="flex flex-col justify-between gap-gutter-sm border-t border-light-outline-variant pt-gutter-md sm:flex-row sm:items-center">
						<p className="text-pretty font-body text-body-sm text-light-on-surface-variant">
							Some questions or answer keys may occasionally contain
							mistakes—help us keep the question bank accurate by sharing
							feedback.
						</p>
						<Link
							to="/contact"
							className="inline-flex shrink-0 items-center justify-center gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-surface-container-low px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-surface shadow-cartoon-sm transition-colors duration-[120ms] hover:bg-light-surface-variant"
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
		</main>
	);
}
