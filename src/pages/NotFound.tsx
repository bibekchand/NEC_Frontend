import { Link } from "react-router";
import Tidbits from "../components/Tidbits";

export default function NotFound() {
	return (
		<main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-gutter-lg px-page-margin py-gutter-lg">
			<section className="relative rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-lg shadow-cartoon">
				<Tidbits className="right-6 top-4 h-14 w-20" />
				<Tidbits className="-left-20 top-4 hidden h-14 w-20 -scale-x-100 xl:block" />
				<h1 className="font-display text-display-lg-mobile text-light-on-surface md:text-display-lg">
					Page not found
				</h1>
				<p className="mt-gutter-sm font-body text-body-lg text-light-on-surface-variant">
					The page you requested does not exist.
				</p>
				<Link
					to="/"
					className="mt-gutter-md inline-flex items-center justify-center rounded-full border-2 border-light-on-surface bg-light-primary px-gutter-md py-gutter-xs font-label text-label-md text-light-on-primary shadow-cartoon-primary transition-all duration-150 ease-out hover:bg-light-primary-container active:translate-y-[2px] active:scale-[0.98] active:shadow-none"
				>
					Go home
				</Link>
			</section>
		</main>
	);
}
