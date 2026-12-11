import { createBrowserRouter } from "react-router";
import AppLayout from "../components/AppLayout";
import About from "../pages/About";
import Admin from "../pages/Admin";
import AdminDashboard from "../pages/AdminDashboard";
import Contact from "../pages/Contact";
import Home from "../pages/Home";
import NotFound from "../pages/NotFound";
import Practice from "../pages/Practice";
import Support from "../pages/Support";
import Syllabus from "../pages/Syllabus";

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
		Component: Admin,
	},
	{
		path: "/admin/dashboard",
		Component: AdminDashboard,
	},
]);

export default router;
