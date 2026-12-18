import {
	ArrowUpRight,
	Briefcase,
	Camera,
	Envelope,
	Globe,
	MapPin,
	PaperPlane,
} from "@gravity-ui/icons";
import { AnimatePresence, m } from "motion/react";
import { type FormEvent, useState } from "react";
import api from "../../api/axios";
import contactMascot from "../../assets/pages/contact/contact-mascot.png";
import { Reveal } from "../../components/motion/Reveal";
import Tidbits from "../../components/Tidbits";
import { transitions } from "../../motion/presets";

const fieldClass =
	"w-full rounded-md border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-body text-body-sm text-light-on-surface transition duration-150 ease-out placeholder:text-light-on-surface-variant hover:bg-light-surface-container-low focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary";
const labelClass =
	"mb-gutter-xs block font-label text-label-sm text-light-on-surface";

const connectLinks = [
	{
		label: "bibekchand843@gmail.com",
		href: "mailto:bibekchand843@gmail.com",
		Icon: Envelope,
		iconClass: "text-light-primary",
		mono: true,
		external: false,
	},
	{
		label: "LinkedIn · /in/bibekchand843",
		href: "https://www.linkedin.com/in/bibekchand843/",
		Icon: Briefcase,
		iconClass: "text-light-primary",
		mono: false,
		external: true,
	},
	{
		label: "Instagram · @crap_momo",
		href: "https://www.instagram.com/crap_momo/",
		Icon: Camera,
		iconClass: "text-accent-orange",
		mono: false,
		external: true,
	},
	{
		label: "Facebook · /bibek.chand.927",
		href: "https://www.facebook.com/bibek.chand.927",
		Icon: Globe,
		iconClass: "text-light-primary",
		mono: false,
		external: true,
	},
];

export default function Contact() {
	const [status, setStatus] = useState<{
		type: "success" | "error";
		message: string;
	} | null>(null);
	const [sending, setSending] = useState(false);

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const form = event.currentTarget;
		const formData = new FormData(form);
		const name = String(formData.get("name") ?? "").trim();
		const email = String(formData.get("email") ?? "").trim();
		const message = String(formData.get("message") ?? "").trim();

		if (!name || !email || !message) {
			setStatus({
				type: "error",
				message: "Please fill in every field before sending.",
			});
			return;
		}

		setSending(true);
		setStatus(null);
		try {
			await api.post("/contact", { name, email, message });
			form.reset();
			setStatus({
				type: "success",
				message: "Message sent! We will reply soon.",
			});
		} catch (err: unknown) {
			const detail = (err as { response?: { data?: { detail?: unknown } } })
				?.response?.data?.detail;
			const fallbackMessage =
				typeof detail === "string"
					? detail
					: "Could not send your message. Please try again.";
			setStatus({ type: "error", message: fallbackMessage });
		} finally {
			setSending(false);
		}
	};

	return (
		<main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-gutter-lg px-page-margin py-gutter-lg">
			<section className="relative flex max-w-2xl flex-col gap-gutter-sm">
				<Tidbits className="right-0 -top-3 hidden h-14 w-20 sm:block" />
				<Tidbits className="-left-20 -top-3 hidden h-14 w-20 -scale-x-100 xl:block" />
				<span className="inline-flex items-center self-start gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-label text-label-sm text-light-primary-container shadow-cartoon-sm">
					Contact Us
				</span>
				<h1 className="text-balance font-display text-display-lg-mobile text-light-on-surface md:text-display-lg">
					Get in touch with our team
				</h1>
				<p className="text-pretty font-body text-body-lg text-light-on-surface-variant">
					Spot a typo in a derivation, want to suggest a new NEC syllabus topic,
					or need help with your practice sets? Drop us a note below.
				</p>
			</section>

			<Reveal>
				<section className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-12">
					<div className="flex flex-col gap-gutter-md md:col-span-7">
						<form
							onSubmit={handleSubmit}
							className="flex flex-col gap-gutter-sm rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-lg shadow-cartoon"
						>
							<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
								<div>
									<label htmlFor="contact-name" className={labelClass}>
										Your Name
									</label>
									<input
										id="contact-name"
										name="name"
										type="text"
										required
										maxLength={120}
										placeholder="Ram Shah"
										className={fieldClass}
									/>
								</div>
								<div>
									<label htmlFor="contact-email" className={labelClass}>
										Email Address
									</label>
									<input
										id="contact-email"
										name="email"
										type="email"
										required
										maxLength={255}
										placeholder="ram@example.edu.np"
										className={fieldClass}
									/>
								</div>
							</div>

							<div>
								<label htmlFor="contact-message" className={labelClass}>
									Message
								</label>
								<textarea
									id="contact-message"
									name="message"
									rows={4}
									required
									maxLength={5000}
									placeholder="Share question feedback, syllabus requests, or anything else..."
									className={fieldClass}
								/>
							</div>

							<div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-xs">
								<AnimatePresence mode="wait" initial={false}>
									{status ? (
										<m.span
											key={`${status.type}-${status.message}`}
											role="status"
											aria-live="polite"
											initial={{ opacity: 0, y: 4 }}
											animate={{ opacity: 1, y: 0 }}
											exit={{ opacity: 0, y: -4 }}
											transition={transitions.micro}
											className={
												status.type === "success"
													? "font-body text-body-sm text-success"
													: "font-body text-body-sm text-light-error"
											}
										>
											{status.message}
										</m.span>
									) : null}
								</AnimatePresence>
								<button
									type="submit"
									disabled={sending}
									className="ml-auto inline-flex items-center justify-center gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-primary px-gutter-md py-gutter-xs font-label text-label-md text-light-on-primary shadow-cartoon-primary transition-all duration-150 ease-out hover:bg-light-primary-container active:translate-y-[2px] active:scale-[0.98] active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
								>
									<span>{sending ? "Sending..." : "Send Message"}</span>
									<m.span
										animate={
											sending
												? { x: [0, 3, -2, 3, 0], y: [0, -2, 0, -2, 0] }
												: { x: 0, y: 0 }
										}
										transition={
											sending
												? { duration: 0.9, repeat: Number.POSITIVE_INFINITY }
												: transitions.micro
										}
										className="inline-flex"
										aria-hidden="true"
									>
										<PaperPlane className="h-4 w-4" />
									</m.span>
								</button>
							</div>
						</form>

						<section
							aria-labelledby="connect-heading"
							className="flex flex-col gap-gutter-sm rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-lg shadow-cartoon"
						>
							<div className="flex flex-col gap-gutter-xs">
								<span className="inline-flex items-center self-start rounded-full bg-light-surface-variant px-gutter-sm py-gutter-xs font-label text-label-sm text-light-primary-container">
									Developer
								</span>
								<h2
									id="connect-heading"
									className="font-headline text-headline-md text-light-on-surface"
								>
									Connect with Bibek Chand
								</h2>
								<p className="text-pretty font-body text-body-sm text-light-on-surface-variant">
									Reach out directly for collaborations, bug reports, or NEC
									syllabus suggestions.
								</p>
							</div>

							<div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
								{connectLinks.map((link) => (
									<a
										key={link.href}
										href={link.href}
										target={link.external ? "_blank" : undefined}
										rel={link.external ? "noopener noreferrer" : undefined}
										className="group flex items-center justify-between gap-gutter-sm rounded-lg border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-md py-1.5 shadow-cartoon-sm transition-all duration-150 ease-out hover:bg-light-surface-container-low active:scale-[0.995]"
									>
										<div className="flex min-w-0 items-center gap-gutter-sm">
											<link.Icon
												className={`h-4 w-4 shrink-0 ${link.iconClass}`}
												aria-hidden="true"
											/>
											<span
												className={`truncate text-light-on-surface ${
													link.mono
														? "font-mono text-mono-sm"
														: "font-label text-label-md"
												}`}
											>
												{link.label}
											</span>
										</div>
										<ArrowUpRight
											className="h-4 w-4 shrink-0 text-light-on-surface-variant transition-all duration-150 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-light-primary"
											aria-hidden="true"
										/>
									</a>
								))}
							</div>
						</section>
					</div>

					<aside className="flex flex-col overflow-hidden rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest shadow-cartoon md:col-span-5">
						<img
							src={contactMascot}
							alt="Happy mascot puppy celebrating with a pencil"
							className="aspect-[4/3] w-full select-none border-b-2 border-light-on-surface bg-light-surface-container-low object-cover"
						/>
						<div className="flex flex-1 flex-col justify-between gap-gutter-sm p-gutter-lg">
							<div className="flex flex-col gap-gutter-sm">
								<h2 className="font-headline text-title-md text-light-on-surface">
									Direct Support
								</h2>
								<p className="font-body text-body-sm text-light-on-surface-variant">
									We review every syllabus correction and question suggestion
									within 24 hours.
								</p>
							</div>
							<div className="flex flex-col gap-gutter-sm border-t border-light-outline-variant pt-gutter-sm">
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
						</div>
					</aside>
				</section>
			</Reveal>
		</main>
	);
}
