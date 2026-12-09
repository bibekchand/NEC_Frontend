import { Outlet } from "react-router";
import Footer from "./Footer";
import Navbar from "./Navbar";

export default function AppLayout() {
	return (
		<div className="flex min-h-screen flex-col bg-light-surface font-body text-light-on-surface antialiased selection:bg-light-surface-variant selection:text-light-on-surface">
			<Navbar />
			<Outlet />
			<Footer />
		</div>
	);
}
