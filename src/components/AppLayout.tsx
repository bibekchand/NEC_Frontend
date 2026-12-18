import { AnimatePresence } from "motion/react";
import { useLocation, useNavigation, useOutlet } from "react-router";
import Footer from "./Footer";
import PageTransition from "./motion/PageTransition";
import Navbar from "./Navbar";

function RouteLoadingBar({ active }: { active: boolean }) {
	return (
		<div
			className="pointer-events-none sticky top-16 z-20 h-1 w-full overflow-hidden bg-light-surface-container"
			aria-hidden={!active}
		>
			<div
				className={`h-full w-1/3 rounded-full bg-light-primary transition-opacity duration-150 ease-out ${
					active ? "animate-route-loading opacity-100" : "opacity-0"
				}`}
			/>
			{active ? (
				<span className="sr-only" role="status" aria-live="polite">
					Loading page
				</span>
			) : null}
		</div>
	);
}

export default function AppLayout() {
	const navigation = useNavigation();
	const location = useLocation();
	const outlet = useOutlet();
	const isLoading = navigation.state === "loading";

	return (
		<div className="flex min-h-screen flex-col bg-light-surface font-body text-light-on-surface antialiased selection:bg-light-surface-variant selection:text-light-on-surface">
			<Navbar />
			<RouteLoadingBar active={isLoading} />
			<div
				className={`flex flex-1 flex-col transition-opacity duration-150 ease-out ${
					isLoading ? "pointer-events-none opacity-55" : "opacity-100"
				}`}
				aria-busy={isLoading}
			>
				<AnimatePresence mode="wait" initial={false}>
					<PageTransition
						key={location.pathname}
						className="flex flex-1 flex-col"
					>
						{outlet}
					</PageTransition>
				</AnimatePresence>
			</div>
			<Footer />
		</div>
	);
}
