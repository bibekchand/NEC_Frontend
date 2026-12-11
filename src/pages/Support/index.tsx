import {
	ArrowRight,
	ChevronDown,
	ChevronUp,
	Envelope,
	Headphones,
	Magnifier,
	MapPin,
	PencilToLine,
	Xmark,
} from "@gravity-ui/icons";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import bankingQr from "../../assets/pages/support/banking-qr.png";
import esewaQr from "../../assets/pages/support/esewa-qr.png";
import supportCorgi from "../../assets/pages/support/support-corgi.png";
import VolunteerActivismIcon from "../../components/icons/VolunteerActivismIcon";

const faqs = [
	{
		q: "Is Er. License Prep really free, and how is it hosted?",
		a: "Yes! Every subject, subtopic, and KaTeX explanation is 100% free. The frontend is hosted on Vercel's free tier and backend services run on Render's free tier, with optional donations via eSewa or Fonepay helping cover domain and maintenance costs.",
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

const metaTextClass = "font-mono text-mono-sm";
const iconClass = "h-5 w-5 shrink-0";

export default function Support() {
	const [query, setQuery] = useState("");
	const [openFaqIndex, setOpenFaqIndex] = useState(0);
	const [previewQr, setPreviewQr] = useState<"esewa" | "banking" | null>(null);

	useEffect(() => {
		if (!previewQr) return;
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") setPreviewQr(null);
		};
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		window.addEventListener("keydown", handleKeyDown);
		return () => {
			document.body.style.overflow = previousOverflow;
			window.removeEventListener("keydown", handleKeyDown);
		};
	}, [previewQr]);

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
		<main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-gutter-xl px-page-margin py-section">
			<section className="flex flex-col gap-gutter-xl md:flex-row md:items-center md:justify-between">
				<div className="flex max-w-xl flex-col gap-gutter-sm">
					<span className="inline-flex items-center self-start gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-label text-label-sm text-light-primary-container shadow-cartoon-sm">
						Support Us &amp; Help Center
					</span>
					<h1 className="text-balance font-display text-display-lg-mobile text-light-on-surface md:text-display-lg">
						Keep Er. License Prep free for every engineer
					</h1>
					<p className="text-pretty font-body text-body-lg text-light-on-surface-variant">
						Everything here is 100% free and hosted on Vercel &amp; Render free
						tiers. Donate via eSewa or Mobile Banking to support server costs,
						or browse our FAQs below.
					</p>
				</div>
				<div className="flex shrink-0 justify-center md:justify-end">
					<img
						src={supportCorgi}
						alt="Er. License Prep mascot holding a blue heart beside a coffee mug"
						className="aspect-[4/3] w-64 select-none object-contain"
					/>
				</div>
			</section>

			<section
				id="support-us"
				aria-labelledby="support-us-heading"
				className="flex flex-col gap-gutter-md"
			>
				<div className="flex flex-col gap-gutter-sm sm:flex-row sm:items-end sm:justify-between">
					<div className="flex flex-col gap-gutter-xs">
						<h2
							id="support-us-heading"
							className="font-headline text-headline-md text-light-on-surface"
						>
							Support Us via QR
						</h2>
						<p className="font-body text-body-sm text-light-on-surface-variant">
							Every contribution helps keep NEC syllabus notes, KaTeX
							derivations, and practice sets free for students across Nepal.
						</p>
					</div>
					<span className="inline-flex items-center gap-gutter-xs self-start rounded-full border border-success bg-success-container px-gutter-sm py-gutter-xs font-label text-label-sm text-on-success-container sm:self-auto">
						<VolunteerActivismIcon className="h-4 w-4" />
						<span>100% Free &amp; Community Supported</span>
					</span>
				</div>

				<div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2">
					<article className="flex flex-col items-center gap-gutter-lg rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-xl shadow-cartoon sm:flex-row">
						<button
							type="button"
							onClick={() => setPreviewQr("esewa")}
							aria-label="Enlarge eSewa QR code"
							title="Click to enlarge"
							className="shrink-0 cursor-zoom-in rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-sm shadow-cartoon-sm transition-transform duration-[120ms] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
						>
							<img
								src={esewaQr}
								alt="eSewa QR code for Bibek Chand"
								className="block h-36 w-36 object-contain"
							/>
						</button>
						<div className="flex flex-col gap-gutter-xs text-center sm:text-left">
							<div className="flex items-center justify-center gap-gutter-xs sm:justify-start">
								<span
									className="h-2.5 w-2.5 rounded-full bg-accent-green"
									aria-hidden="true"
								/>
								<span className="font-label text-label-sm text-success">
									Digital Wallet · Nepal
								</span>
							</div>
							<h3 className="font-headline text-title-md text-light-on-surface">
								eSewa QR
							</h3>
							<p className="text-pretty font-body text-body-sm text-light-on-surface-variant">
								Scan with your eSewa app to send any amount directly.
							</p>
							<div className="flex flex-col gap-0.5 pt-gutter-xs">
								<span className={`${metaTextClass} text-light-on-surface`}>
									Account: Bibek Chand
								</span>
								<span
									className={`${metaTextClass} text-light-on-surface-variant`}
								>
									eSewa ID: 9745610252
								</span>
							</div>
						</div>
					</article>

					<article className="flex flex-col items-center gap-gutter-lg rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-xl shadow-cartoon sm:flex-row">
						<button
							type="button"
							onClick={() => setPreviewQr("banking")}
							aria-label="Enlarge banking QR code"
							title="Click to enlarge"
							className="shrink-0 cursor-zoom-in rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-sm shadow-cartoon-sm transition-transform duration-[120ms] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
						>
							<img
								src={bankingQr}
								alt="Prime Commercial Bank QR code for Bibek Chand"
								className="block h-36 w-36 object-contain"
							/>
						</button>
						<div className="flex flex-col gap-gutter-xs text-center sm:text-left">
							<div className="flex items-center justify-center gap-gutter-xs sm:justify-start">
								<span
									className="h-2.5 w-2.5 rounded-full bg-light-primary"
									aria-hidden="true"
								/>
								<span className="font-label text-label-sm text-light-primary-container">
									Fonepay · Mobile Banking
								</span>
							</div>
							<h3 className="font-headline text-title-md text-light-on-surface">
								Banking QR
							</h3>
							<p className="text-pretty font-body text-body-sm text-light-on-surface-variant">
								Scan with any Nepali mobile banking app via Fonepay QR.
							</p>
							<div className="flex flex-col gap-0.5 pt-gutter-xs">
								<span className={`${metaTextClass} text-light-on-surface`}>
									Account: Bibek Chand
								</span>
								<span
									className={`${metaTextClass} text-light-on-surface-variant`}
								>
									Prime Commercial Bank Ltd.
								</span>
							</div>
						</div>
					</article>
				</div>
			</section>

			<section
				aria-labelledby="quick-help-heading"
				className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2"
			>
				<article className="flex h-full flex-col justify-between gap-gutter-md rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-lg shadow-cartoon">
					<div className="flex flex-col gap-gutter-sm">
						<div className="flex items-center gap-gutter-sm">
							<PencilToLine
								className={`${iconClass} text-light-primary`}
								aria-hidden="true"
							/>
							<h2
								id="quick-help-heading"
								className="font-headline text-title-md text-light-on-surface"
							>
								Report a Question or Typo
							</h2>
						</div>
						<p className="text-pretty font-body text-body-md text-light-on-surface-variant">
							Spotted an error in a derivation, KaTeX formula, or answer key?
							Send us a note with the subject code and we will verify it within
							24 hours.
						</p>
					</div>
					<div>
						<Link
							to="/contact"
							className="inline-flex items-center justify-center gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface shadow-cartoon-sm transition-all duration-[120ms] hover:bg-light-surface-container-low active:translate-y-[1px] active:shadow-none"
						>
							<span>Open Contact Form</span>
							<ArrowRight className="h-4 w-4" aria-hidden="true" />
						</Link>
					</div>
				</article>

				<article className="flex h-full flex-col justify-between gap-gutter-md rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-lg shadow-cartoon">
					<div className="flex flex-col gap-gutter-sm">
						<div className="flex items-center gap-gutter-sm">
							<Headphones
								className={`${iconClass} text-accent-orange`}
								aria-hidden="true"
							/>
							<h2 className="font-headline text-title-md text-light-on-surface">
								Direct Support
							</h2>
						</div>
						<p className="text-pretty font-body text-body-md text-light-on-surface-variant">
							Reach out directly for syllabus requests, feedback on subtopic
							practice, or platform support.
						</p>
					</div>
					<div className="flex flex-col gap-gutter-xs border-t border-light-outline-variant pt-gutter-sm">
						<a
							href="mailto:bibekchand843@gmail.com"
							className="flex items-center gap-gutter-sm"
						>
							<Envelope
								className="h-4 w-4 shrink-0 text-light-primary"
								aria-hidden="true"
							/>
							<span className="font-mono text-mono-sm text-light-on-surface">
								bibekchand843@gmail.com
							</span>
						</a>
						<div className="flex items-center gap-gutter-sm">
							<MapPin
								className="h-4 w-4 shrink-0 text-light-primary"
								aria-hidden="true"
							/>
							<span className="font-body text-body-sm text-light-on-surface-variant">
								Dhapakhel - 24, Lalitpur, Nepal
							</span>
						</div>
					</div>
				</article>
			</section>

			<section
				aria-labelledby="faq-heading"
				className="flex flex-col gap-gutter-md"
			>
				<div className="flex flex-wrap items-center justify-between gap-gutter-md">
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
							placeholder="Search support topics..."
							aria-label="Search support topics"
							value={query}
							onChange={(event) => setQuery(event.target.value)}
							className="w-full rounded-md border-2 border-light-on-surface bg-light-surface-container-lowest py-gutter-xs pr-gutter-sm pl-8 font-body text-body-sm text-light-on-surface shadow-cartoon-sm placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
						/>
					</div>
				</div>

				<div className="flex flex-col gap-gutter-sm">
					{visibleFaqs.length === 0 ? (
						<div className="rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-xl text-center">
							<p className="font-body text-body-md text-light-on-surface-variant">
								No support topics match &quot;{query}&quot;.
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
										className="flex w-full items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md text-left transition-colors duration-[120ms] hover:bg-light-surface-container-low"
									>
										<span className="font-headline text-label-lg text-light-on-surface">
											{faq.q}
										</span>
										{isOpen ? (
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
									{isOpen ? (
										<div className="border-t border-light-outline-variant px-gutter-lg pt-gutter-xs pb-gutter-md font-body text-body-md text-light-on-surface-variant">
											<span className="text-pretty">{faq.a}</span>
										</div>
									) : null}
								</div>
							);
						})
					)}
				</div>
			</section>

			{previewQr ? (
				<div className="fixed inset-0 z-50 flex items-center justify-center p-page-margin">
					<button
						type="button"
						aria-label="Close QR preview"
						onClick={() => setPreviewQr(null)}
						className="absolute inset-0 cursor-default bg-light-on-surface/60 backdrop-blur-sm"
					/>
					<div
						role="dialog"
						aria-modal="true"
						aria-label={
							previewQr === "esewa"
								? "Enlarged eSewa QR code"
								: "Enlarged banking QR code"
						}
						className="relative flex w-full max-w-sm flex-col items-center gap-gutter-md rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-lg shadow-cartoon"
					>
						<div className="flex w-full items-center justify-between gap-gutter-sm">
							<h2 className="font-headline text-title-md text-light-on-surface">
								{previewQr === "esewa" ? "eSewa QR" : "Banking QR"}
							</h2>
							<button
								type="button"
								onClick={() => setPreviewQr(null)}
								aria-label="Close QR preview"
								className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-light-on-surface bg-light-surface-container-low text-light-on-surface transition-colors duration-[120ms] hover:bg-light-surface-variant focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
							>
								<Xmark className="h-4 w-4" aria-hidden="true" />
							</button>
						</div>
						<div className="w-full rounded-lg border-2 border-light-on-surface bg-white p-gutter-sm shadow-cartoon-sm">
							<img
								src={previewQr === "esewa" ? esewaQr : bankingQr}
								alt={
									previewQr === "esewa"
										? "eSewa QR code for Bibek Chand"
										: "Prime Commercial Bank QR code for Bibek Chand"
								}
								className="block h-auto w-full object-contain"
							/>
						</div>
						<p className="text-center font-body text-body-sm text-light-on-surface-variant">
							{previewQr === "esewa"
								? "Scan with your eSewa app to send any amount directly."
								: "Scan with any Nepali mobile banking app via Fonepay QR."}
						</p>
					</div>
				</div>
			) : null}
		</main>
	);
}
