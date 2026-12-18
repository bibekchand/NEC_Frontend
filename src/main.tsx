import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";
import { queryClient } from "./api/queryClient";
import CustomCursor from "./components/CustomCursor";
import router from "./router/router";
import "katex/dist/katex.min.css";
import "./styles/index.css";

const root = document.getElementById("root");
if (root) {
	createRoot(root).render(
		<QueryClientProvider client={queryClient}>
			<LazyMotion features={domAnimation} strict>
				<MotionConfig reducedMotion="user">
					<RouterProvider router={router} />
					<CustomCursor />
					{import.meta.env.DEV ? (
						<ReactQueryDevtools initialIsOpen={false} />
					) : null}
				</MotionConfig>
			</LazyMotion>
		</QueryClientProvider>,
	);
}
