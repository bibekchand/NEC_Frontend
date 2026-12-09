import { Outlet, useNavigation } from "react-router";
import Footer from "./Footer";
import Navbar from "./Navbar";

function RouteLoadingBar({ active }: { active: boolean }) {
	return (
		<div
			className="pointer-events-none sticky top-16 z-20 h-1 w-full overflow-hidden bg-light-surface-container"
			aria-hidden={!active}
		>
			<div
				className={`h-full w-1/3 rounded-full bg-light-primary transition-opacity duration-150 ${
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
	const isLoading = navigation.state === "loading";

	return (
		<div className="flex min-h-screen flex-col bg-light-surface font-body text-light-on-surface antialiased selection:bg-light-surface-variant selection:text-light-on-surface">
			<Navbar />
			<RouteLoadingBar active={isLoading} />
			<div
				className={`flex flex-1 flex-col transition-opacity duration-150 ${
					isLoading ? "pointer-events-none opacity-55" : "opacity-100"
				}`}
				aria-busy={isLoading}
			>
				<Outlet />
			</div>
			<Footer />
		</div>
	);
}
