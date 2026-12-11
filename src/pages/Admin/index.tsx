import {
	ArrowLeft,
	ArrowRightFromSquare,
	ArrowUpToLine,
	Eye,
	EyeSlash,
	FileCode,
	Key,
	MagicWand,
	TrashBin,
} from "@gravity-ui/icons";
import { useState } from "react";
import { Link } from "react-router";
import api from "../../api/axios";
import necPrepLogo from "../../assets/common/nec-prep-logo.png";

type StatusType = "success" | "error";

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

export default function AdminPage() {
	const [isLoggedIn, setIsLoggedIn] = useState(
		() => !!localStorage.getItem("token"),
	);
	const [loginUsername, setLoginUsername] = useState("");
	const [loginPassword, setLoginPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [loginError, setLoginError] = useState<string | null>(null);
	const [loginLoading, setLoginLoading] = useState(false);

	const [mcqJson, setMcqJson] = useState("");
	const [statusType, setStatusType] = useState<StatusType | null>(null);
	const [statusMessage, setStatusMessage] = useState("");
	const [submitLoading, setSubmitLoading] = useState(false);

	function showStatus(type: StatusType, message: string) {
		setStatusType(type);
		setStatusMessage(message);
	}

	function handleSignOut() {
		localStorage.removeItem("token");
		setIsLoggedIn(false);
		setMcqJson("");
		setStatusType(null);
		setStatusMessage("");
	}

	async function handleLoginSubmit(e: React.FormEvent) {
		e.preventDefault();
		const email = loginUsername.trim();
		const password = loginPassword.trim();
		if (!email || !password) {
			setLoginError("Please enter both username and password.");
			return;
		}
		setLoginError(null);
		setLoginLoading(true);
		try {
			// OAuth2 password flow (FastAPI style): form-urlencoded
			const form = new URLSearchParams();
			form.append("grant_type", "password");
			form.append("username", email);
			form.append("password", password);
			form.append("scope", "");
			form.append("client_id", "string");
			form.append("client_secret", "string");
			const res = await api.post("/token", form, {
				headers: { "Content-Type": "application/x-www-form-urlencoded" },
			});
			const token = res?.data?.access_token;
			if (!token) {
				setLoginError("Login succeeded but no token was returned.");
				return;
			}
			localStorage.setItem("token", token);
			setIsLoggedIn(true);
		} catch (err: unknown) {
			const msg =
				(err as { response?: { data?: { detail?: string } } })?.response?.data
					?.detail ||
				(err as Error)?.message ||
				"Login failed. Please try again.";
			setLoginError(
				typeof msg === "string" ? msg : "Login failed. Please try again.",
			);
		} finally {
			setLoginLoading(false);
		}
	}

	function handleLoadSample() {
		setMcqJson(JSON.stringify(SAMPLE_MCQS, null, 2));
		showStatus("success", "Loaded 2 sample MCQs. Ready to send to backend.");
	}

	function handleFormatJson() {
		const raw = mcqJson.trim();
		if (!raw) {
			showStatus("error", "Paste JSON before formatting.");
			return;
		}
		try {
			const parsed = JSON.parse(raw);
			setMcqJson(JSON.stringify(parsed, null, 2));
			const count = getMcqCount(parsed);
			showStatus(
				"success",
				`Valid JSON formatted (${count} MCQ${count === 1 ? "" : "s"}).`,
			);
		} catch (err) {
			showStatus("error", `Invalid JSON: ${(err as Error).message}`);
		}
	}

	function handleClearJson() {
		setMcqJson("");
		setStatusType(null);
		setStatusMessage("");
	}

	async function handleSubmitMcq(e: React.FormEvent) {
		e.preventDefault();
		const raw = mcqJson.trim();
		if (!raw) {
			showStatus("error", "Please paste an MCQ JSON payload before sending.");
			return;
		}
		let parsed: unknown;
		try {
			parsed = JSON.parse(raw);
		} catch (err) {
			showStatus(
				"error",
				`Cannot send invalid JSON: ${(err as Error).message}`,
			);
			return;
		}
		const count = getMcqCount(parsed);
		if (count === 0) {
			showStatus("error", "MCQs list is empty. Add at least one MCQ object.");
			return;
		}
		setSubmitLoading(true);
		try {
			// User specified endpoint: POST http://localhost:8000/mcq/bulk with body { mcqs: [...] }
			await api.post("/mcq/bulk", parsed);
			showStatus(
				"success",
				`Sent ${count} MCQ${count === 1 ? "" : "s"} to POST /mcq/bulk.`,
			);
		} catch (err: unknown) {
			const msg =
				(err as { response?: { data?: { detail?: string } } })?.response?.data
					?.detail ||
				(err as Error)?.message ||
				"Failed to send MCQs. Please try again.";
			showStatus(
				"error",
				typeof msg === "string"
					? msg
					: "Failed to send MCQs. Please try again.",
			);
		} finally {
			setSubmitLoading(false);
		}
	}

	return (
		<div className="min-h-[calc(100vh-64px)] flex flex-col bg-light-surface text-light-on-surface font-body antialiased">
			{/* Minimal Admin Top Bar */}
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
						{isLoggedIn && (
							<button
								type="button"
								onClick={handleSignOut}
								className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-md border-2 border-light-on-surface shadow-cartoon-sm bg-light-surface-container-lowest font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change"
							>
								<ArrowRightFromSquare
									className="text-label-lg"
									width={18}
									height={18}
									aria-hidden="true"
								/>
								<span>Sign Out</span>
							</button>
						)}
						<Link
							to="/syllabus"
							className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-md border-2 border-light-on-surface shadow-cartoon-sm bg-light-surface-container-lowest font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change"
						>
							<ArrowLeft
								className="text-label-lg"
								width={18}
								height={18}
								aria-hidden="true"
							/>
							<span>Back to Site</span>
						</Link>
					</div>
				</div>
			</header>

			{/* Main Content */}
			<main className="flex-1 w-full max-w-5xl mx-auto px-page-margin py-section flex flex-col justify-center">
				{!isLoggedIn ? (
					/* Login View */
					<section className="w-full max-w-md mx-auto">
						<div className="bg-light-surface-container-lowest border-2 border-light-on-surface rounded-xl shadow-cartoon p-gutter-xl flex flex-col gap-gutter-lg">
							<div className="flex flex-col items-center text-center gap-gutter-sm">
								<div className="w-16 h-16 rounded-xl bg-light-surface-variant border-2 border-light-on-surface shadow-cartoon-sm flex items-center justify-center p-gutter-xs">
									<img
										src={necPrepLogo}
										alt="Er. License Prep Admin"
										className="w-12 h-12 object-contain mix-blend-multiply"
									/>
								</div>
								<div className="flex flex-col gap-gutter-xs">
									<h1 className="font-display text-headline-lg text-light-on-surface text-balance">
										Admin Sign In
									</h1>
									<p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
										Sign in to upload and manage NEC MCQ JSON batches.
									</p>
								</div>
							</div>

							<form
								onSubmit={handleLoginSubmit}
								className="flex flex-col gap-gutter-md"
							>
								<div>
									<label
										htmlFor="login-username"
										className="block font-label text-label-sm text-light-on-surface mb-gutter-xs"
									>
										Username
									</label>
									<input
										id="login-username"
										type="text"
										required
										value={loginUsername}
										onChange={(e) => setLoginUsername(e.target.value)}
										placeholder="Enter username"
										className="w-full rounded-md border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-light-primary"
									/>
								</div>

								<div>
									<label
										htmlFor="login-password"
										className="block font-label text-label-sm text-light-on-surface mb-gutter-xs"
									>
										Password
									</label>
									<div className="relative">
										<input
											id="login-password"
											type={showPassword ? "text" : "password"}
											required
											value={loginPassword}
											onChange={(e) => setLoginPassword(e.target.value)}
											placeholder="Enter your password"
											className="w-full rounded-md border-2 border-light-on-surface bg-light-surface-container-lowest px-gutter-sm py-gutter-xs pr-10 font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-light-primary"
										/>
										<button
											type="button"
											aria-label="Toggle password visibility"
											onClick={() => setShowPassword((v) => !v)}
											className="absolute inset-y-0 right-0 px-gutter-sm flex items-center text-light-on-surface-variant hover:text-light-on-surface"
										>
											{showPassword ? (
												<EyeSlash width={18} height={18} aria-hidden="true" />
											) : (
												<Eye width={18} height={18} aria-hidden="true" />
											)}
										</button>
									</div>
								</div>

								{loginError && (
									<div className="rounded-md border-2 border-light-error bg-light-error-container px-gutter-sm py-gutter-xs font-body text-body-sm text-light-on-error-container">
										{loginError}
									</div>
								)}

								<button
									type="submit"
									disabled={loginLoading}
									className="w-full mt-gutter-xs inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary border-2 border-light-on-surface shadow-cartoon-primary font-label text-label-lg transition-all duration-state-change hover:bg-light-primary-container active:translate-y-[2px] active:shadow-none disabled:opacity-60"
								>
									<span>{loginLoading ? "Signing In..." : "Sign In"}</span>
									<Key width={18} height={18} aria-hidden="true" />
								</button>
							</form>
						</div>
					</section>
				) : (
					/* Admin View (Uploader) */
					<section className="w-full max-w-3xl mx-auto flex flex-col gap-gutter-lg">
						<div className="flex flex-col gap-gutter-xs">
							<h1 className="font-display text-display-lg text-light-on-surface text-balance">
								Add MCQs via JSON
							</h1>
							<p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
								Paste your MCQ JSON array below, validate the format, and send
								it directly to the backend.
							</p>
						</div>

						<form
							onSubmit={handleSubmitMcq}
							className="bg-light-surface-container-lowest border-2 border-light-on-surface rounded-xl shadow-cartoon p-gutter-xl flex flex-col gap-gutter-md"
						>
							{/* Toolbar */}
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
										onClick={handleLoadSample}
										className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-md border-2 border-light-on-surface shadow-cartoon-sm bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change"
									>
										<FileCode
											className="text-label-md text-light-primary"
											width={16}
											height={16}
											aria-hidden="true"
										/>
										<span>Load Sample</span>
									</button>
									<button
										type="button"
										onClick={handleFormatJson}
										className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-md border-2 border-light-on-surface shadow-cartoon-sm bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change"
									>
										<MagicWand
											className="text-label-md text-light-primary"
											width={16}
											height={16}
											aria-hidden="true"
										/>
										<span>Format JSON</span>
									</button>
									<button
										type="button"
										onClick={handleClearJson}
										className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-md border-2 border-light-on-surface shadow-cartoon-sm bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change"
									>
										<TrashBin width={16} height={16} aria-hidden="true" />
										<span>Clear</span>
									</button>
								</div>
							</div>

							<textarea
								id="mcq-json-input"
								rows={14}
								spellCheck={false}
								value={mcqJson}
								onChange={(e) => setMcqJson(e.target.value)}
								placeholder={`{\n  "mcqs": [\n    {\n      "subtopic_id": 0,\n      "question": "string",\n      "option_a": "string",\n      "option_b": "string",\n      "option_c": "string",\n      "option_d": "string",\n      "answer": "string",\n      "explanation": "string"\n    }\n  ]\n}`}
								className="w-full rounded-md border-2 border-light-on-surface bg-light-surface-container-low p-gutter-md font-mono text-mono-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-light-primary"
							/>

							{statusType && (
								<div
									className={`rounded-md border-2 px-gutter-md py-gutter-sm flex items-center gap-gutter-sm ${
										statusType === "success"
											? "border-success bg-success-container text-on-success-container"
											: "border-light-error bg-light-error-container text-light-on-error-container"
									}`}
								>
									<span className="text-label-lg shrink-0" aria-hidden="true">
										{statusType === "success" ? "✓" : "!"}
									</span>
									<span className="font-body text-body-sm">
										{statusMessage}
									</span>
								</div>
							)}

							{/* Submit Footer */}
							<div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-xs border-t border-light-outline-variant">
								<span className="inline-flex items-center gap-gutter-xs font-mono text-mono-sm text-light-on-surface-variant">
									<span className="px-gutter-xs py-0.5 rounded-xs bg-light-surface-variant text-light-primary-container font-bold">
										POST
									</span>
									<span>/mcq/bulk</span>
								</span>
								<button
									type="submit"
									disabled={submitLoading}
									className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary border-2 border-light-on-surface shadow-cartoon-primary font-label text-label-md transition-all duration-state-change hover:bg-light-primary-container active:translate-y-[2px] active:shadow-none disabled:opacity-60"
								>
									<span>
										{submitLoading ? "Sending..." : "Send to Backend"}
									</span>
									<ArrowUpToLine width={18} height={18} aria-hidden="true" />
								</button>
							</div>
						</form>
					</section>
				)}
			</main>
		</div>
	);
}
