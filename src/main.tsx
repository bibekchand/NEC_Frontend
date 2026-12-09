import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";
import router from "./router/router";
import "katex/dist/katex.min.css";
import "./styles/index.css";

const root = document.getElementById("root");
if (root) {
	createRoot(root).render(<RouterProvider router={router} />);
}
