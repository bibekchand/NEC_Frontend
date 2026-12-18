import { ArrowLeft, Eye, EyeSlash, Key } from "@gravity-ui/icons";
import { AnimatePresence, m } from "motion/react";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import api from "../../api/axios";
import necPrepLogo from "../../assets/common/nec-prep-logo.png";
import Tidbits from "../../components/Tidbits";
import { transitions } from "../../motion/presets";

export default function AdminPage() {
	const navigate = useNavigate();
	const [loginUsername, setLoginUsername] = useState("");
	const [loginPassword, setLoginPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [loginError, setLoginError] = useState<string | null>(null);
	const [loginLoading, setLoginLoading] = useState(false);

	async function handleLoginSubmit(e: React.FormEvent) {
		e.preventDefault();
		const username = loginUsername.trim();
		const password = loginPassword.trim();
		if (!username || !password) {
			setLoginError("Please enter both username and password.");
			return;
		}
		setLoginError(null);
		setLoginLoading(true);
		try {
			const form = new URLSearchParams();
			form.append("grant_type", "password");
			form.append("username", username);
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
			navigate("/admin/dashboard");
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

	return (
		<div className="min-h-[calc(100vh-64px)] flex flex-col bg-light-surface text-light-on-surface font-body antialiased">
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
						<Link
							to="/syllabus"
							className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-md border-2 border-light-on-surface shadow-cartoon-sm bg-light-surface-container-lowest font-label text-label-md text-light-on-surface transition-all duration-150 ease-out hover:bg-light-surface-container-low active:translate-y-[1px] active:scale-[0.98] active:shadow-none"
						>
							<ArrowLeft width={18} height={18} aria-hidden="true" />
							<span>Back to Site</span>
						</Link>
					</div>
				</div>
			</header>

			<main className="flex-1 w-full max-w-5xl mx-auto px-page-margin py-gutter-lg flex flex-col justify-center">
				<section className="w-full max-w-md mx-auto">
					<m.div
						initial={{ opacity: 0, y: 10 }}
						animate={{ opacity: 1, y: 0 }}
						transition={transitions.component}
						className="relative bg-light-surface-container-lowest border-2 border-light-on-surface rounded-xl shadow-cartoon p-gutter-lg flex flex-col gap-gutter-sm"
					>
						<Tidbits className="right-5 top-5 hidden h-12 w-16 sm:block" />
						<Tidbits className="left-5 top-5 hidden h-12 w-16 -scale-x-100 sm:block" />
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
									Sign in to manage NEC syllabus data and MCQ uploads.
								</p>
							</div>
						</div>

						<form
							onSubmit={handleLoginSubmit}
							className="flex flex-col gap-gutter-sm"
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

							<AnimatePresence initial={false}>
								{loginError ? (
									<m.div
										key={loginError}
										role="alert"
										initial={{ opacity: 0, y: -4, height: 0 }}
										animate={{ opacity: 1, y: 0, height: "auto" }}
										exit={{ opacity: 0, y: -4, height: 0 }}
										transition={transitions.micro}
										className="overflow-hidden"
									>
										<div className="rounded-md border-2 border-light-error bg-light-error-container px-gutter-sm py-gutter-xs font-body text-body-sm text-light-on-error-container">
											{loginError}
										</div>
									</m.div>
								) : null}
							</AnimatePresence>

							<button
								type="submit"
								disabled={loginLoading}
								className="w-full mt-gutter-xs inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary border-2 border-light-on-surface shadow-cartoon-primary font-label text-label-lg transition-all duration-150 ease-out hover:bg-light-primary-container active:translate-y-[2px] active:scale-[0.99] active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
							>
								<span>{loginLoading ? "Signing In..." : "Sign In"}</span>
								<Key width={18} height={18} aria-hidden="true" />
							</button>
						</form>
					</m.div>
				</section>
			</main>
		</div>
	);
}
