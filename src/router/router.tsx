import { createBrowserRouter } from "react-router";
import AppLayout from "../components/AppLayout";
import About from "../pages/About";
import Contact from "../pages/Contact";
import Home from "../pages/Home";
import NotFound from "../pages/NotFound";
import Practice, { loader as practiceLoader } from "../pages/Practice";
import Syllabus, { loader as syllabusLoader } from "../pages/Syllabus";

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
				loader: syllabusLoader,
			},
			{
				path: "practice",
				Component: Practice,
				loader: practiceLoader,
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
				path: "*",
				Component: NotFound,
			},
		],
	},
]);

export default router;
