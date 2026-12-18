import { useAutoAnimate } from "@formkit/auto-animate/react";
import {
	ArrowLeft,
	ArrowRightFromSquare,
	ArrowRotateRight,
	BookOpen,
	Books,
	CircleCheck,
	CircleExclamation,
	CirclePlus,
	CloudArrowUpIn,
	Envelope,
	FileArrowUp,
	FileCode,
	FolderTree,
	MagicWand,
	Magnifier,
	TrashBin,
} from "@gravity-ui/icons";
import { AnimatePresence, m } from "motion/react";
import {
	type ComponentType,
	type FormEvent,
	type ReactNode,
	type SVGProps,
	useCallback,
	useEffect,
	useState,
} from "react";
import { Link, useNavigate } from "react-router";
import api from "../../api/axios";
import necPrepLogo from "../../assets/common/nec-prep-logo.png";
import Skeleton from "../../components/Skeleton";
import Tidbits from "../../components/Tidbits";
import { autoAnimateOptions, transitions } from "../../motion/presets";
import type { Subject } from "../../services/syllabus";

type TabKey =
	| "mcqs"
	| "syllabus"
	| "subjects"
	| "topics"
	| "lookup"
	| "messages";
type StatusType = "success" | "error";
type Status = { type: StatusType; message: string } | null;
type LookupState = { code: string; title: string; subjects: Subject[] };
type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;
type ContactMessageRecord = {
	id: number;
	name: string;
	email: string;
	message: string;
	is_read: boolean;
	created_at: string;
};

const SAMPLE_MCQS = {
	mcqs: [
		{
			subtopic_id: 1,
			question:
				"For an amplitude-modulated wave with modulation index 0.8, what percentage of total transmitted power is carried by the sidebands?",
			option_a: "24.24%",
			option_b: "33.33%",
			option_c: "50.00%",
			option_d: "75.76%",
			answer: "option_a",
			explanation:
				"Sideband power fraction is m^2 / (2 + m^2) = 0.64 / 2.64 = 24.24%.",
		},
		{
			subtopic_id: 2,
			question:
				"Which transform is primarily used to analyze discrete-time LTI systems in the complex frequency domain?",
			option_a: "Laplace Transform",
			option_b: "Z-Transform",
			option_c: "Hilbert Transform",
			option_d: "Wavelet Transform",
			answer: "option_b",
			explanation:
				"The Z-transform maps discrete-time sequences into the complex z-plane for stability and frequency analysis.",
		},
	],
};

const TABS: { key: TabKey; label: string; icon: IconComponent }[] = [
	{ key: "mcqs", label: "Add MCQs", icon: FileCode },
	{ key: "syllabus", label: "Syllabus", icon: BookOpen },
	{ key: "subjects", label: "Subjects", icon: Books },
	{ key: "topics", label: "Topics & Subtopics", icon: FolderTree },
	{ key: "lookup", label: "Lookup by Code", icon: Magnifier },
	{ key: "messages", label: "Messages", icon: Envelope },
];

function formatContactDate(value: string): string {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return value;
	return date.toLocaleString(undefined, {
		dateStyle: "medium",
		timeStyle: "short",
	});
}

function getMcqCount(parsed: unknown): number {
	if (
		parsed &&
		typeof parsed === "object" &&
		"mcqs" in parsed &&
		Array.isArray((parsed as { mcqs: unknown[] }).mcqs)
	) {
		return (parsed as { mcqs: unknown[] }).mcqs.length;
	}
	if (Array.isArray(parsed)) return parsed.length;
	return 1;
}

function getErrorMessage(err: unknown, fallback: string): string {
	const detail = (err as { response?: { data?: { detail?: string } } })
		?.response?.data?.detail;
	if (typeof detail === "string" && detail) return detail;
	const message = (err as Error)?.message;
	if (typeof message === "string" && message) return message;
	return fallback;
}

function readField(form: HTMLFormElement, name: string): string {
	const field = form.elements.namedItem(name) as HTMLInputElement | null;
	return field?.value.trim() ?? "";
}

async function fetchSyllabusStructure(code: string): Promise<LookupState> {
	const syllabusCode = code.trim();
	const [subjectsRes, syllabusRes] = await Promise.all([
		api.get<Subject[]>(
			`/syllabus/${encodeURIComponent(syllabusCode)}/subjects`,
		),
		api.get<{ syllabus_code: string; syllabus_name: string }[]>("/syllabus"),
	]);
	const syllabus = syllabusRes.data.find(
		(item) => item.syllabus_code === syllabusCode,
	);
	return {
		code: syllabusCode,
		title: syllabus?.syllabus_name ?? syllabusCode,
		subjects: subjectsRes.data,
	};
}

function StatusBanner({
	status,
	className = "",
}: {
	status: Status;
	className?: string;
}) {
	const success = status?.type === "success";
	return (
		<AnimatePresence initial={false}>
			{status ? (
				<m.div
					key={`${status.type}-${status.message}`}
					role={success ? "status" : "alert"}
					initial={{ opacity: 0, y: -4, height: 0 }}
					animate={{ opacity: 1, y: 0, height: "auto" }}
					exit={{ opacity: 0, y: -4, height: 0 }}
					transition={transitions.component}
					className={`overflow-hidden ${className}`}
				>
					<div
						className={`rounded-md border-2 px-gutter-md py-gutter-sm flex items-center gap-gutter-sm ${
							success
								? "border-success bg-success-container text-on-success-container"
								: "border-light-error bg-light-error-container text-light-on-error-container"
						}`}
					>
						{success ? (
							<CircleCheck width={18} height={18} className="shrink-0" />
						) : (
							<CircleExclamation width={18} height={18} className="shrink-0" />
						)}
						<span className="font-body text-body-sm">{status.message}</span>
					</div>
				</m.div>
			) : null}
		</AnimatePresence>
	);
}

function EndpointBadge({
	children,
	danger = false,
}: {
	children: ReactNode;
	danger?: boolean;
}) {
	return (
		<span
			className={`px-gutter-xs py-0.5 rounded-xs font-mono text-mono-sm font-bold ${
				danger
					? "bg-light-error-container text-light-on-error-container"
					: "bg-light-surface-variant text-light-primary-container"
			}`}
		>
			{children}
		</span>
	);
}

function Field({
	id,
	label,
	placeholder,
	tone = "primary",
	mono = false,
	type = "text",
	required = true,
}: {
	id: string;
	label: string;
	placeholder: string;
	tone?: "primary" | "danger";
	mono?: boolean;
	type?: string;
	required?: boolean;
}) {
	const focusClasses =
		tone === "danger"
			? "focus:border-light-error focus:ring-light-error"
			: "focus:border-light-primary focus:ring-light-primary";
	return (
		<div>
			<label
				htmlFor={id}
				className="block font-label text-label-sm text-light-on-surface mb-gutter-xs"
			>
				{label}
			</label>
			<input
				id={id}
				name={id}
				type={type}
				required={required}
				placeholder={placeholder}
				className={`w-full rounded-md border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-sm py-gutter-xs text-light-on-surface placeholder:text-light-on-surface-variant ${focusClasses} ${
					mono ? "font-mono text-mono-sm" : "font-body text-body-sm"
				}`}
			/>
		</div>
	);
}

function SubmitButton({
	icon: Icon,
	children,
	danger = false,
}: {
	icon: IconComponent;
	children: ReactNode;
	danger?: boolean;
}) {
	return (
		<button
			type="submit"
			className={`mt-gutter-xs self-end inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full border-2 border-light-on-surface font-label text-label-md transition-all duration-150 ease-out active:translate-y-[1px] active:scale-[0.98] ${
				danger
					? "bg-light-error text-light-on-error shadow-cartoon-sm hover:opacity-90"
					: "bg-light-primary text-light-on-primary shadow-cartoon-primary hover:bg-light-primary-container"
			}`}
		>
			<Icon width={18} height={18} aria-hidden="true" />
			<span>{children}</span>
		</button>
	);
}

function PanelCard({
	title,
	endpoint,
	danger = false,
	onSubmit,
	className = "",
	children,
}: {
	title: string;
	endpoint: string;
	danger?: boolean;
	onSubmit: (e: FormEvent<HTMLFormElement>) => void;
	className?: string;
	children: ReactNode;
}) {
	return (
		<form
			onSubmit={onSubmit}
			className={`bg-light-surface-container-lowest border-2 border-light-on-surface rounded-xl shadow-cartoon p-gutter-xl flex flex-col gap-gutter-md ${className}`}
		>
			<div className="flex flex-wrap items-center justify-between gap-gutter-sm">
				<h2 className="font-headline text-title-md text-light-on-surface">
					{title}
				</h2>
				<EndpointBadge danger={danger}>{endpoint}</EndpointBadge>
			</div>
			{children}
		</form>
	);
}

export default function AdminDashboard() {
	const navigate = useNavigate();
	const [activeTab, setActiveTab] = useState<TabKey>("mcqs");

	// MCQ state
	const [mcqJson, setMcqJson] = useState("");
	const [mcqStatus, setMcqStatus] = useState<Status>(null);
	const [mcqLoading, setMcqLoading] = useState(false);

	// CRUD panel status
	const [syllabusStatus, setSyllabusStatus] = useState<Status>(null);
	const [subjectStatus, setSubjectStatus] = useState<Status>(null);
	const [topicStatus, setTopicStatus] = useState<Status>(null);

	// Lookup state
	const [lookupCode, setLookupCode] = useState("");
	const [lookup, setLookup] = useState<LookupState | null>(null);
	const [lookupError, setLookupError] = useState<string | null>(null);
	const [lookupLoading, setLookupLoading] = useState(false);

	// Contact messages state
	const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
	const [messagesStatus, setMessagesStatus] = useState<Status>(null);
	const [messagesLoading, setMessagesLoading] = useState(false);
	const [messageActionId, setMessageActionId] = useState<number | null>(null);
	const [messagesListRef] = useAutoAnimate<HTMLDivElement>(autoAnimateOptions);

	const loadMessages = useCallback(async () => {
		setMessagesLoading(true);
		setMessagesStatus(null);
		try {
			const { data } = await api.get<ContactMessageRecord[]>("/contact");
			setMessages(data);
		} catch (err: unknown) {
			setMessagesStatus({
				type: "error",
				message: getErrorMessage(err, "Failed to load contact messages."),
			});
		} finally {
			setMessagesLoading(false);
		}
	}, []);

	useEffect(() => {
		if (activeTab === "messages") {
			void loadMessages();
		}
	}, [activeTab, loadMessages]);

	async function handleToggleMessageRead(message: ContactMessageRecord) {
		setMessageActionId(message.id);
		try {
			const { data } = await api.patch<ContactMessageRecord>(
				`/contact/${message.id}`,
				{ is_read: !message.is_read },
			);
			setMessages((current) =>
				current.map((item) => (item.id === message.id ? data : item)),
			);
		} catch (err: unknown) {
			setMessagesStatus({
				type: "error",
				message: getErrorMessage(err, "Failed to update the message."),
			});
		} finally {
			setMessageActionId(null);
		}
	}

	async function handleDeleteMessage(message: ContactMessageRecord) {
		const confirmed = window.confirm(
			`Delete the message from ${message.name}? This cannot be undone.`,
		);
		if (!confirmed) return;
		setMessageActionId(message.id);
		try {
			await api.delete(`/contact/${message.id}`);
			setMessages((current) =>
				current.filter((item) => item.id !== message.id),
			);
			setMessagesStatus({
				type: "success",
				message: "Message deleted.",
			});
		} catch (err: unknown) {
			setMessagesStatus({
				type: "error",
				message: getErrorMessage(err, "Failed to delete the message."),
			});
		} finally {
			setMessageActionId(null);
		}
	}

	function handleSignOut() {
		localStorage.removeItem("token");
		navigate("/admin");
	}

	async function handleMcqSubmit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const raw = mcqJson.trim();
		if (!raw) {
			setMcqStatus({
				type: "error",
				message: "Please paste an MCQ JSON payload before sending.",
			});
			return;
		}
		let parsed: unknown;
		try {
			parsed = JSON.parse(raw);
		} catch (err) {
			setMcqStatus({
				type: "error",
				message: `Cannot send invalid JSON: ${(err as Error).message}`,
			});
			return;
		}
		const count = getMcqCount(parsed);
		if (count === 0) {
			setMcqStatus({
				type: "error",
				message: "MCQs list is empty. Add at least one MCQ object.",
			});
			return;
		}
		setMcqLoading(true);
		try {
			await api.post("/mcq/bulk", parsed);
			setMcqStatus({
				type: "success",
				message: `Sent ${count} MCQ${count === 1 ? "" : "s"} to POST /mcq/bulk.`,
			});
		} catch (err: unknown) {
			setMcqStatus({
				type: "error",
				message: getErrorMessage(err, "Failed to send MCQs. Please try again."),
			});
		} finally {
			setMcqLoading(false);
		}
	}

	async function handleAddSyllabus(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const form = e.currentTarget;
		const code = readField(form, "add-syllabus-code");
		const name = readField(form, "add-syllabus-name");
		if (!code || !name) return;
		try {
			await api.post("/syllabus", {
				syllabus_code: code,
				syllabus_name: name,
				pdf_link: null,
			});
			setSyllabusStatus({
				type: "success",
				message: `Added syllabus ${code} (${name}).`,
			});
			form.reset();
		} catch (err: unknown) {
			setSyllabusStatus({
				type: "error",
				message: getErrorMessage(err, "Failed to add syllabus."),
			});
		}
	}

	async function handleDeleteSyllabus(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const form = e.currentTarget;
		const code = readField(form, "delete-syllabus-code");
		if (!code) return;
		try {
			await api.delete(`/syllabus/${encodeURIComponent(code)}`);
			setSyllabusStatus({
				type: "success",
				message: `Deleted syllabus ${code}.`,
			});
			form.reset();
		} catch (err: unknown) {
			setSyllabusStatus({
				type: "error",
				message: getErrorMessage(err, "Failed to delete syllabus."),
			});
		}
	}

	async function handleAddPdfLink(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const form = e.currentTarget;
		const code = readField(form, "pdf-syllabus-code");
		const url = readField(form, "pdf-syllabus-url");
		if (!code || !url) return;
		try {
			await api.patch(`/syllabus/${encodeURIComponent(code)}/pdf-link`, null, {
				params: { pdf_link: url },
			});
			setSyllabusStatus({
				type: "success",
				message: `Saved PDF link for syllabus ${code}.`,
			});
			form.reset();
		} catch (err: unknown) {
			setSyllabusStatus({
				type: "error",
				message: getErrorMessage(err, "Failed to save PDF link."),
			});
		}
	}

	async function handleAddSubject(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const form = e.currentTarget;
		const syllabusCode = readField(form, "add-subject-syllabus-code");
		const code = readField(form, "add-subject-code");
		if (!syllabusCode || !code) return;
		try {
			await api.post(
				`/syllabus/${encodeURIComponent(syllabusCode)}/subjects/${encodeURIComponent(code)}`,
			);
			setSubjectStatus({
				type: "success",
				message: `Added subject ${code} under ${syllabusCode}.`,
			});
			form.reset();
		} catch (err: unknown) {
			setSubjectStatus({
				type: "error",
				message: getErrorMessage(err, "Failed to add subject."),
			});
		}
	}

	async function handleDeleteSubject(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const form = e.currentTarget;
		const code = readField(form, "delete-subject-code");
		if (!code) return;
		try {
			await api.delete(`/subject/${encodeURIComponent(code)}`);
			setSubjectStatus({
				type: "success",
				message: `Deleted subject ${code}.`,
			});
			form.reset();
		} catch (err: unknown) {
			setSubjectStatus({
				type: "error",
				message: getErrorMessage(err, "Failed to delete subject."),
			});
		}
	}

	async function handleAddTopic(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const form = e.currentTarget;
		const subjectCode = readField(form, "add-topic-subject-code");
		const code = readField(form, "add-topic-code");
		const name = readField(form, "add-topic-name");
		if (!subjectCode || !code || !name) return;
		try {
			const { data } =
				await api.get<{ id: number; subject_code: string }[]>("/subject");
			const subject = data.find((item) => item.subject_code === subjectCode);
			if (!subject) {
				setTopicStatus({
					type: "error",
					message: `Subject code ${subjectCode} not found.`,
				});
				return;
			}
			await api.post("/topic", {
				topic_code: code,
				topic_name: name,
				subject_id: subject.id,
			});
			setTopicStatus({
				type: "success",
				message: `Added topic ${code} (${name}) under ${subjectCode}.`,
			});
			form.reset();
		} catch (err: unknown) {
			setTopicStatus({
				type: "error",
				message: getErrorMessage(err, "Failed to add topic."),
			});
		}
	}

	async function handleDeleteTopic(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const form = e.currentTarget;
		const code = readField(form, "delete-topic-code");
		if (!code) return;
		try {
			await api.delete(`/topic/${encodeURIComponent(code)}`);
			setTopicStatus({
				type: "success",
				message: `Deleted topic ${code}.`,
			});
			form.reset();
		} catch (err: unknown) {
			setTopicStatus({
				type: "error",
				message: getErrorMessage(err, "Failed to delete topic."),
			});
		}
	}

	async function handleAddSubtopic(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const form = e.currentTarget;
		const topicCode = readField(form, "add-subtopic-topic-code");
		const code = readField(form, "add-subtopic-code");
		const name = readField(form, "add-subtopic-name");
		if (!topicCode || !code || !name) return;
		try {
			const { data } =
				await api.get<{ id: number; topic_code: string }[]>("/topic");
			const topic = data.find((item) => item.topic_code === topicCode);
			if (!topic) {
				setTopicStatus({
					type: "error",
					message: `Topic code ${topicCode} not found.`,
				});
				return;
			}
			await api.post("/subtopic", {
				subtopic_code: code,
				subtopic_name: name,
				topic_id: topic.id,
			});
			setTopicStatus({
				type: "success",
				message: `Added subtopic ${code} (${name}) under ${topicCode}.`,
			});
			form.reset();
		} catch (err: unknown) {
			setTopicStatus({
				type: "error",
				message: getErrorMessage(err, "Failed to add subtopic."),
			});
		}
	}

	async function handleDeleteSubtopic(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const form = e.currentTarget;
		const code = readField(form, "delete-subtopic-code");
		if (!code) return;
		try {
			await api.delete(`/subtopic/${encodeURIComponent(code)}`);
			setTopicStatus({
				type: "success",
				message: `Deleted subtopic ${code}.`,
			});
			form.reset();
		} catch (err: unknown) {
			setTopicStatus({
				type: "error",
				message: getErrorMessage(err, "Failed to delete subtopic."),
			});
		}
	}

	async function handleLookup(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const code = lookupCode.trim();
		if (!code) {
			setLookup(null);
			setLookupError("Please enter a syllabus code.");
			return;
		}
		setLookupLoading(true);
		setLookupError(null);
		try {
			const result = await fetchSyllabusStructure(code);
			setLookup(result);
		} catch (err: unknown) {
			setLookup(null);
			setLookupError(
				getErrorMessage(err, "Failed to fetch syllabus structure."),
			);
		} finally {
			setLookupLoading(false);
		}
	}

	const lookupSubjectCount = lookup?.subjects.length ?? 0;
	const unreadMessageCount = messages.filter(
		(message) => !message.is_read,
	).length;

	return (
		<div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body antialiased selection:bg-light-surface-variant selection:text-light-on-surface">
			<header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b-2 border-light-on-surface">
				<div className="max-w-5xl mx-auto px-page-margin h-16 flex items-center justify-between gap-gutter-md">
					<div className="flex items-center gap-gutter-sm">
						<img
							src={necPrepLogo}
							alt="Er. License Prep icon"
							className="w-10 h-10 object-contain shrink-0 mix-blend-multiply"
						/>
						<span className="font-brand text-headline-md text-light-on-surface">
							Er. License Prep
						</span>
						<span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-light-surface-variant border-2 border-light-on-surface font-label text-label-sm text-light-primary-container">
							Admin
						</span>
					</div>

					<div className="flex items-center gap-gutter-sm">
						<button
							type="button"
							onClick={handleSignOut}
							className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-md border-2 border-light-on-surface shadow-cartoon-sm bg-light-surface-container-lowest font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low transition-all duration-150 ease-out active:translate-y-[1px] active:scale-[0.97] active:shadow-none"
						>
							<ArrowRightFromSquare width={18} height={18} aria-hidden="true" />
							<span>Sign Out</span>
						</button>
						<Link
							to="/syllabus"
							className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-md border-2 border-light-on-surface shadow-cartoon-sm bg-light-surface-container-lowest font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low transition-all duration-150 ease-out active:translate-y-[1px] active:scale-[0.97] active:shadow-none"
						>
							<ArrowLeft width={18} height={18} aria-hidden="true" />
							<span>Back to Site</span>
						</Link>
					</div>
				</div>
			</header>

			<main className="flex-1 w-full max-w-4xl mx-auto px-page-margin py-section flex flex-col gap-gutter-lg">
				<section className="relative flex flex-col gap-gutter-md">
					<Tidbits className="right-2 top-0 hidden h-14 w-20 sm:block" />
					<div className="flex flex-col gap-gutter-xs">
						<h1 className="font-display text-display-lg text-light-on-surface text-balance">
							Admin Dashboard
						</h1>
						<p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
							Upload MCQ JSON batches, manage syllabi, subjects, topics, and
							subtopics by code, or inspect a syllabus structure.
						</p>
					</div>

					<div
						role="tablist"
						aria-label="Admin sections"
						className="flex flex-wrap items-center gap-gutter-sm"
					>
						{TABS.map((tab) => {
							const Icon = tab.icon;
							const active = activeTab === tab.key;
							return (
								<m.button
									key={tab.key}
									type="button"
									role="tab"
									aria-selected={active}
									onClick={() => setActiveTab(tab.key)}
									whileTap={{ scale: 0.96 }}
									transition={transitions.micro}
									className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full border-2 border-light-on-surface font-label text-label-md transition-colors duration-200 ease-out ${
										active
											? "shadow-cartoon-primary bg-light-primary text-light-on-primary"
											: "shadow-cartoon-sm bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low"
									}`}
								>
									<Icon
										width={18}
										height={18}
										className={active ? "" : "text-light-primary"}
										aria-hidden="true"
									/>
									<span>{tab.label}</span>
								</m.button>
							);
						})}
					</div>
				</section>

				<AnimatePresence mode="wait" initial={false}>
					{activeTab === "mcqs" && (
						<m.section
							key="panel-mcqs"
							id="panel-mcqs"
							role="tabpanel"
							initial={{ opacity: 0, y: 6 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -4 }}
							transition={transitions.component}
							className="flex flex-col gap-gutter-md"
						>
							<form
								onSubmit={handleMcqSubmit}
								className="bg-light-surface-container-lowest border-2 border-light-on-surface rounded-xl shadow-cartoon p-gutter-xl flex flex-col gap-gutter-md"
							>
								<div className="flex flex-wrap items-center justify-between gap-gutter-sm">
									<label
										htmlFor="mcq-json-input"
										className="font-headline text-title-md text-light-on-surface"
									>
										MCQ JSON Payload
									</label>

									<div className="flex flex-wrap items-center gap-gutter-sm">
										<button
											type="button"
											onClick={() => {
												setMcqJson(JSON.stringify(SAMPLE_MCQS, null, 2));
												setMcqStatus({
													type: "success",
													message:
														"Loaded 2 sample MCQs. Ready to send to backend.",
												});
											}}
											className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-md border-2 border-light-on-surface shadow-cartoon-sm bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low transition-all duration-150 ease-out active:translate-y-[1px] active:scale-[0.98]"
										>
											<FileCode
												width={16}
												height={16}
												className="text-light-primary"
												aria-hidden="true"
											/>
											<span>Load Sample</span>
										</button>

										<button
											type="button"
											onClick={() => {
												const raw = mcqJson.trim();
												if (!raw) {
													setMcqStatus({
														type: "error",
														message: "Paste JSON before formatting.",
													});
													return;
												}
												try {
													const parsed = JSON.parse(raw);
													setMcqJson(JSON.stringify(parsed, null, 2));
													const count = getMcqCount(parsed);
													setMcqStatus({
														type: "success",
														message: `Valid JSON formatted (${count} MCQ${count === 1 ? "" : "s"}).`,
													});
												} catch (err) {
													setMcqStatus({
														type: "error",
														message: `Invalid JSON: ${(err as Error).message}`,
													});
												}
											}}
											className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-md border-2 border-light-on-surface shadow-cartoon-sm bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low transition-all duration-150 ease-out active:translate-y-[1px] active:scale-[0.98]"
										>
											<MagicWand
												width={16}
												height={16}
												className="text-light-primary"
												aria-hidden="true"
											/>
											<span>Format JSON</span>
										</button>

										<button
											type="button"
											onClick={() => {
												setMcqJson("");
												setMcqStatus(null);
											}}
											className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-md border-2 border-light-on-surface shadow-cartoon-sm bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low transition-all duration-150 ease-out active:translate-y-[1px] active:scale-[0.98]"
										>
											<TrashBin width={16} height={16} aria-hidden="true" />
											<span>Clear</span>
										</button>
									</div>
								</div>

								<textarea
									id="mcq-json-input"
									rows={15}
									spellCheck={false}
									value={mcqJson}
									onChange={(e) => setMcqJson(e.target.value)}
									placeholder={
										'{\n  "mcqs": [\n    {\n      "subtopic_id": 0,\n      "question": "string",\n      "option_a": "string",\n      "option_b": "string",\n      "option_c": "string",\n      "option_d": "string",\n      "answer": "string",\n      "explanation": "string"\n    }\n  ]\n}'
									}
									className="w-full rounded-md border-2 border-light-on-surface bg-light-surface-container-low p-gutter-md font-mono text-mono-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-light-primary"
								/>

								<StatusBanner status={mcqStatus} />

								<div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-xs border-t border-light-outline-variant">
									<span className="inline-flex items-center gap-gutter-xs font-mono text-mono-sm text-light-on-surface-variant">
										<EndpointBadge>POST</EndpointBadge>
										<span>/mcq/bulk</span>
									</span>

									<button
										type="submit"
										disabled={mcqLoading}
										className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary border-2 border-light-on-surface shadow-cartoon-primary font-label text-label-md transition-all duration-150 ease-out active:scale-[0.98] hover:bg-light-primary-container active:translate-y-[2px] active:shadow-none disabled:opacity-60"
									>
										<span>{mcqLoading ? "Sending..." : "Send to Backend"}</span>
										<CloudArrowUpIn width={18} height={18} aria-hidden="true" />
									</button>
								</div>
							</form>
						</m.section>
					)}

					{activeTab === "syllabus" && (
						<m.section
							key="panel-syllabus"
							id="panel-syllabus"
							role="tabpanel"
							initial={{ opacity: 0, y: 6 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -4 }}
							transition={transitions.component}
							className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-start"
						>
							<PanelCard
								title="Add Syllabus"
								endpoint="POST /syllabus"
								onSubmit={handleAddSyllabus}
							>
								<Field
									id="add-syllabus-code"
									label="Syllabus Code"
									placeholder="e.g. AEiE"
									mono
								/>
								<Field
									id="add-syllabus-name"
									label="Discipline / Syllabus Title"
									placeholder="e.g. Electronics & Communication"
								/>
								<SubmitButton icon={CirclePlus}>Add Syllabus</SubmitButton>
							</PanelCard>

							<PanelCard
								title="Delete Syllabus"
								endpoint="DELETE /syllabus/{code}"
								danger
								onSubmit={handleDeleteSyllabus}
							>
								<p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
									Remove an existing syllabus and its linked structure by
									entering its syllabus code.
								</p>
								<Field
									id="delete-syllabus-code"
									label="Syllabus Code"
									placeholder="e.g. AEiE"
									mono
									tone="danger"
								/>
								<SubmitButton icon={TrashBin} danger>
									Delete Syllabus
								</SubmitButton>
							</PanelCard>

							<PanelCard
								title="Add Syllabus PDF Link"
								endpoint="PATCH /syllabus/{code}/pdf-link"
								onSubmit={handleAddPdfLink}
								className="md:col-span-2"
							>
								<div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-end">
									<Field
										id="pdf-syllabus-code"
										label="Syllabus Code"
										placeholder="e.g. AEiE"
										mono
									/>
									<div className="md:col-span-2">
										<Field
											id="pdf-syllabus-url"
											label="Official Syllabus PDF URL"
											placeholder="https://nec.gov.np/uploads/syllabus/AEiE.pdf"
											mono
											type="url"
										/>
									</div>
								</div>
								<SubmitButton icon={FileArrowUp}>Save PDF Link</SubmitButton>
							</PanelCard>

							<StatusBanner status={syllabusStatus} className="md:col-span-2" />
						</m.section>
					)}

					{activeTab === "subjects" && (
						<m.section
							key="panel-subjects"
							id="panel-subjects"
							role="tabpanel"
							initial={{ opacity: 0, y: 6 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -4 }}
							transition={transitions.component}
							className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-start"
						>
							<PanelCard
								title="Add Subject"
								endpoint="POST /syllabus/{syllabus_code}/subjects/{subject_code}"
								onSubmit={handleAddSubject}
							>
								<Field
									id="add-subject-syllabus-code"
									label="Parent Syllabus Code"
									placeholder="e.g. AEiE"
									mono
								/>
								<Field
									id="add-subject-code"
									label="Subject Code"
									placeholder="e.g. AALL10"
									mono
								/>
								<SubmitButton icon={CirclePlus}>Add Subject</SubmitButton>
							</PanelCard>

							<PanelCard
								title="Delete Subject"
								endpoint="DELETE /subject/{code}"
								danger
								onSubmit={handleDeleteSubject}
							>
								<p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
									Delete a subject and its nested topics using its subject code.
								</p>
								<Field
									id="delete-subject-code"
									label="Subject Code"
									placeholder="e.g. AALL10"
									mono
									tone="danger"
								/>
								<SubmitButton icon={TrashBin} danger>
									Delete Subject
								</SubmitButton>
							</PanelCard>

							<StatusBanner status={subjectStatus} className="md:col-span-2" />
						</m.section>
					)}

					{activeTab === "topics" && (
						<m.section
							key="panel-topics"
							id="panel-topics"
							role="tabpanel"
							initial={{ opacity: 0, y: 6 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -4 }}
							transition={transitions.component}
							className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-start"
						>
							<PanelCard
								title="Add Topic"
								endpoint="POST /topic"
								onSubmit={handleAddTopic}
							>
								<Field
									id="add-topic-subject-code"
									label="Parent Subject Code"
									placeholder="e.g. AALL10"
									mono
								/>
								<Field
									id="add-topic-code"
									label="Topic Code"
									placeholder="e.g. AALL1001"
									mono
								/>
								<Field
									id="add-topic-name"
									label="Topic Title"
									placeholder="e.g. Amplitude Modulation"
								/>
								<SubmitButton icon={CirclePlus}>Add Topic</SubmitButton>
							</PanelCard>

							<PanelCard
								title="Delete Topic"
								endpoint="DELETE /topic/{code}"
								danger
								onSubmit={handleDeleteTopic}
							>
								<Field
									id="delete-topic-code"
									label="Topic Code"
									placeholder="e.g. AALL1001"
									mono
									tone="danger"
								/>
								<SubmitButton icon={TrashBin} danger>
									Delete Topic
								</SubmitButton>
							</PanelCard>

							<PanelCard
								title="Add Subtopic"
								endpoint="POST /subtopic"
								onSubmit={handleAddSubtopic}
							>
								<Field
									id="add-subtopic-topic-code"
									label="Parent Topic Code"
									placeholder="e.g. AALL1001"
									mono
								/>
								<Field
									id="add-subtopic-code"
									label="Subtopic Code"
									placeholder="e.g. AALL1001-01"
									mono
								/>
								<Field
									id="add-subtopic-name"
									label="Subtopic Title"
									placeholder="e.g. DSB-SC & SSB Modulation"
								/>
								<SubmitButton icon={CirclePlus}>Add Subtopic</SubmitButton>
							</PanelCard>

							<PanelCard
								title="Delete Subtopic"
								endpoint="DELETE /subtopic/{code}"
								danger
								onSubmit={handleDeleteSubtopic}
							>
								<Field
									id="delete-subtopic-code"
									label="Subtopic Code"
									placeholder="e.g. AALL1001-01"
									mono
									tone="danger"
								/>
								<SubmitButton icon={TrashBin} danger>
									Delete Subtopic
								</SubmitButton>
							</PanelCard>

							<StatusBanner status={topicStatus} className="md:col-span-2" />
						</m.section>
					)}

					{activeTab === "lookup" && (
						<m.section
							key="panel-lookup"
							id="panel-lookup"
							role="tabpanel"
							initial={{ opacity: 0, y: 6 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -4 }}
							transition={transitions.component}
							className="flex flex-col gap-gutter-lg"
						>
							<form
								onSubmit={handleLookup}
								className="bg-light-surface-container-lowest border-2 border-light-on-surface rounded-xl shadow-cartoon p-gutter-xl flex flex-col gap-gutter-md"
							>
								<div className="flex flex-wrap items-center justify-between gap-gutter-sm">
									<h2 className="font-headline text-title-md text-light-on-surface">
										Get Subjects & Topics by Syllabus Code
									</h2>
									<EndpointBadge>
										GET /syllabus/{"{code}"}/subjects
									</EndpointBadge>
								</div>

								<div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-gutter-md">
									<div className="flex-1">
										<label
											htmlFor="lookup-syllabus-code"
											className="block font-label text-label-sm text-light-on-surface mb-gutter-xs"
										>
											Syllabus Code
										</label>
										<input
											id="lookup-syllabus-code"
											type="text"
											required
											value={lookupCode}
											onChange={(e) => setLookupCode(e.target.value)}
											placeholder="e.g. AEiE"
											className="w-full rounded-md border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-mono text-mono-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-light-primary"
										/>
									</div>

									<button
										type="submit"
										disabled={lookupLoading}
										className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-xs rounded-full bg-light-primary text-light-on-primary border-2 border-light-on-surface shadow-cartoon-primary font-label text-label-md hover:bg-light-primary-container transition-all duration-150 ease-out active:translate-y-[1px] active:scale-[0.98] disabled:opacity-60"
									>
										<Magnifier width={18} height={18} aria-hidden="true" />
										<span>
											{lookupLoading ? "Fetching..." : "Fetch Structure"}
										</span>
									</button>
								</div>
							</form>

							{(lookup || lookupError) && (
								<div className="bg-light-surface-container-lowest border-2 border-light-on-surface rounded-xl shadow-cartoon p-gutter-xl flex flex-col gap-gutter-md">
									<div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
										<div>
											<span className="font-mono text-mono-sm text-light-primary-container font-bold">
												{lookup?.code ?? lookupCode.trim()}
											</span>
											<h3 className="font-headline text-title-md text-light-on-surface">
												{lookup?.title ??
													(lookupError
														? "Syllabus not found"
														: "Loading structure...")}
											</h3>
										</div>
										<span className="px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container border border-light-outline-variant font-mono text-mono-sm text-light-on-surface-variant">
											{lookupSubjectCount} Subject
											{lookupSubjectCount === 1 ? "" : "s"}
										</span>
									</div>

									{lookupError ? (
										<p className="font-body text-body-sm text-light-on-surface-variant">
											{lookupError}
										</p>
									) : lookup && lookup.subjects.length === 0 ? (
										<p className="font-body text-body-sm text-light-on-surface-variant">
											No subjects have been added to this syllabus yet.
										</p>
									) : (
										<div className="flex flex-col gap-gutter-md">
											{lookup?.subjects.map((subject) => (
												<div
													key={subject.id}
													className="rounded-lg border-2 border-light-on-surface bg-light-surface-container-low p-gutter-md flex flex-col gap-gutter-sm"
												>
													<div className="flex items-center justify-between gap-gutter-sm">
														<span className="font-headline text-title-md text-light-on-surface">
															{subject.subject_name}
														</span>
														<span className="px-gutter-sm py-0.5 rounded-xs bg-light-surface-variant font-mono text-mono-sm text-light-primary-container font-bold">
															{subject.subject_code}
														</span>
													</div>

													{subject.topics.length === 0 ? (
														<p className="font-body text-body-sm text-light-on-surface-variant">
															No topics added yet.
														</p>
													) : (
														subject.topics.map((topic) => (
															<div
																key={topic.id}
																className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-sm flex flex-col gap-gutter-xs"
															>
																<div className="flex items-center justify-between gap-gutter-sm">
																	<span className="font-label text-label-md text-light-on-surface">
																		{topic.topic_name}
																	</span>
																	<span className="font-mono text-mono-sm text-light-on-surface-variant">
																		{topic.topic_code}
																	</span>
																</div>
																<div className="flex flex-wrap gap-gutter-xs">
																	{topic.subtopics.length === 0 ? (
																		<span className="font-body text-body-sm text-light-on-surface-variant">
																			No subtopics
																		</span>
																	) : (
																		topic.subtopics.map((subtopic) => (
																			<span
																				key={subtopic.id}
																				className="inline-flex items-center gap-gutter-xs px-gutter-sm py-0.5 rounded-full bg-light-surface-container border border-light-outline-variant font-mono text-mono-sm text-light-on-surface-variant"
																			>
																				{subtopic.subtopic_code} ·{" "}
																				{subtopic.subtopic_name}
																			</span>
																		))
																	)}
																</div>
															</div>
														))
													)}
												</div>
											))}
										</div>
									)}
								</div>
							)}
						</m.section>
					)}

					{activeTab === "messages" && (
						<m.section
							key="panel-messages"
							id="panel-messages"
							role="tabpanel"
							initial={{ opacity: 0, y: 6 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -4 }}
							transition={transitions.component}
							className="flex flex-col gap-gutter-lg"
						>
							<div className="bg-light-surface-container-lowest border-2 border-light-on-surface rounded-xl shadow-cartoon p-gutter-xl flex flex-col gap-gutter-md">
								<div className="flex flex-wrap items-start justify-between gap-gutter-md">
									<div className="flex flex-col gap-gutter-xs">
										<h2 className="font-headline text-title-md text-light-on-surface">
											Contact Messages
										</h2>
										<p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
											Messages submitted through the public contact form.
										</p>
									</div>
									<div className="flex flex-wrap items-center gap-gutter-sm">
										<span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-surface-variant border border-light-outline-variant font-mono text-mono-sm text-light-primary-container">
											{unreadMessageCount} unread · {messages.length} total
										</span>
										<button
											type="button"
											onClick={() => void loadMessages()}
											disabled={messagesLoading}
											className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-md border-2 border-light-on-surface shadow-cartoon-sm bg-light-surface-container-lowest font-label text-label-md text-light-on-surface transition-all duration-150 ease-out hover:bg-light-surface-container-low active:translate-y-[1px] active:scale-[0.97] active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
										>
											<m.span
												animate={
													messagesLoading ? { rotate: 360 } : { rotate: 0 }
												}
												transition={
													messagesLoading
														? {
																duration: 0.8,
																repeat: Number.POSITIVE_INFINITY,
																ease: "linear",
															}
														: transitions.micro
												}
												className="inline-flex"
												aria-hidden="true"
											>
												<ArrowRotateRight width={18} height={18} />
											</m.span>
											<span>
												{messagesLoading ? "Refreshing..." : "Refresh"}
											</span>
										</button>
									</div>
								</div>

								<StatusBanner status={messagesStatus} />

								{messagesLoading && messages.length === 0 ? (
									<div className="flex flex-col gap-gutter-md">
										{["message-1", "message-2"].map((key) => (
											<Skeleton
												key={key}
												className="h-32 rounded-lg border-2 border-light-outline-variant bg-light-surface-container-low"
											/>
										))}
									</div>
								) : messages.length === 0 ? (
									<p className="font-body text-body-sm text-light-on-surface-variant">
										No messages yet. New contact form submissions will appear
										here.
									</p>
								) : (
									<div
										ref={messagesListRef}
										className="flex flex-col gap-gutter-md"
									>
										{messages.map((message) => {
											const busy = messageActionId === message.id;
											return (
												<article
													key={message.id}
													className={`rounded-lg border-2 p-gutter-md flex flex-col gap-gutter-sm transition-colors duration-200 ease-out ${
														message.is_read
															? "border-light-on-surface bg-light-surface-container-low"
															: "border-light-primary bg-light-surface-container"
													}`}
												>
													<header className="flex flex-wrap items-start justify-between gap-gutter-sm">
														<div className="flex min-w-0 flex-col gap-gutter-xs">
															<div className="flex flex-wrap items-center gap-gutter-sm">
																<span className="font-headline text-title-md text-light-on-surface">
																	{message.name}
																</span>
																{!message.is_read && (
																	<span className="inline-flex items-center px-gutter-xs py-0.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm">
																		New
																	</span>
																)}
															</div>
															<a
																href={`mailto:${message.email}`}
																className="font-mono text-mono-sm text-light-primary-container hover:underline"
															>
																{message.email}
															</a>
														</div>
														<span className="font-body text-body-sm text-light-on-surface-variant">
															{formatContactDate(message.created_at)}
														</span>
													</header>

													<p className="whitespace-pre-wrap font-body text-body-sm text-light-on-surface">
														{message.message}
													</p>

													<div className="flex flex-wrap items-center justify-end gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant">
														<button
															type="button"
															onClick={() =>
																void handleToggleMessageRead(message)
															}
															disabled={busy}
															className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-md border-2 border-light-on-surface shadow-cartoon-sm bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface transition-all duration-150 ease-out hover:bg-light-surface-container-low active:translate-y-[1px] active:scale-[0.97] active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
														>
															<Envelope
																width={16}
																height={16}
																aria-hidden="true"
															/>
															<span>
																{message.is_read ? "Mark unread" : "Mark read"}
															</span>
														</button>
														<button
															type="button"
															onClick={() => void handleDeleteMessage(message)}
															disabled={busy}
															className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-md border-2 border-light-on-surface shadow-cartoon-sm bg-light-error text-light-on-error font-label text-label-sm transition-all duration-150 ease-out hover:opacity-90 active:translate-y-[1px] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60"
														>
															<TrashBin
																width={16}
																height={16}
																aria-hidden="true"
															/>
															<span>{busy ? "Working..." : "Delete"}</span>
														</button>
													</div>
												</article>
											);
										})}
									</div>
								)}
							</div>
						</m.section>
					)}
				</AnimatePresence>
			</main>
		</div>
	);
}
