import { Link } from "react-router";
import VolunteerActivismIcon from "./icons/VolunteerActivismIcon";

export default function Footer() {
	return (
		<footer className="mt-gutter-xl border-t-2 border-light-on-surface bg-light-surface-container-lowest">
			<div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-gutter-sm px-page-margin py-gutter-md sm:flex-row">
				<span className="text-center font-script text-sm leading-5 text-light-on-surface sm:text-left">
					Made with care ❤️ by Bibek Chand
				</span>
				<div className="flex items-center gap-gutter-md">
					<Link
						to="/about"
						className="font-label text-label-md text-light-on-surface-variant transition-colors duration-[120ms] hover:text-light-primary"
					>
						About Us
					</Link>
					<Link
						to="/support"
						className="group inline-flex items-center gap-gutter-xs font-label text-label-md"
					>
						<VolunteerActivismIcon className="h-4 w-4 text-light-primary transition-colors duration-[120ms] group-hover:text-light-primary-container" />
						<span className="text-light-primary transition-colors duration-[120ms] group-hover:text-light-primary-container">
							Support Us
						</span>
					</Link>
				</div>
			</div>
		</footer>
	);
}
