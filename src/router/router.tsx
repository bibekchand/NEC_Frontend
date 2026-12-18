import { createBrowserRouter } from "react-router";
import AppLayout from "../components/AppLayout";
import PageTransition from "../components/motion/PageTransition";
import About from "../pages/About";
import Admin from "../pages/Admin";
import AdminDashboard from "../pages/AdminDashboard";
import Contact from "../pages/Contact";
import Home from "../pages/Home";
import NotFound from "../pages/NotFound";
import Practice from "../pages/Practice";
import Support from "../pages/Support";
import Syllabus from "../pages/Syllabus";

function AdminRoute() {
	return (
		<PageTransition>
			<Admin />
		</PageTransition>
	);
}

function AdminDashboardRoute() {
	return (
		<PageTransition>
			<AdminDashboard />
		</PageTransition>
	);
}

const router = createBrowserRouter([
	{
		path: "/",
		Component: AppLayout,
		children: [
			{
				index: true,
				Component: Home,
			},
			{
				path: "syllabus",
				Component: Syllabus,
			},
			{
				path: "practice",
				Component: Practice,
			},
			{
				path: "about",
				Component: About,
			},
			{
				path: "contact",
				Component: Contact,
			},
			{
				path: "support",
				Component: Support,
			},
			{
				path: "*",
				Component: NotFound,
			},
		],
	},
	{
		path: "/admin",
		Component: AdminRoute,
	},
	{
		path: "/admin/dashboard",
		Component: AdminDashboardRoute,
	},
]);

export default router;
