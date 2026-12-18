import { ArrowRight } from "@gravity-ui/icons";
import { Link, NavLink } from "react-router";
import necPrepLogo from "../assets/common/nec-prep-logo.png";
import { APP_NAME } from "../constants/app";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
	`nav-wavy-link font-label text-label-md transition-colors duration-[120ms] ${
		isActive
			? "nav-wavy-link-active"
			: "text-light-on-surface-variant hover:text-light-on-surface"
	}`;

export default function Navbar() {
	return (
		<header className="sticky top-0 z-30 border-b-2 border-light-on-surface bg-light-surface-container-lowest">
			<div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-gutter-md px-page-margin">
				<div className="flex items-center gap-gutter-lg">
					<Link to="/" className="flex items-center gap-gutter-sm">
						<img
							src={necPrepLogo}
							alt="Er. License Prep mascot logo"
							className="h-11 w-11 shrink-0 object-contain mix-blend-multiply"
						/>
						<span className="font-brand text-headline-md text-light-on-surface">
							{APP_NAME}
						</span>
					</Link>

					<nav
						className="hidden items-center gap-gutter-md sm:flex"
						aria-label="Primary"
					>
						<NavLink to="/" end className={navLinkClass}>
							Home
						</NavLink>
						<NavLink to="/syllabus" className={navLinkClass}>
							Syllabus
						</NavLink>
						<NavLink to="/practice" className={navLinkClass}>
							Practice
						</NavLink>
						<NavLink to="/about" className={navLinkClass}>
							About Us
						</NavLink>
						<NavLink to="/contact" className={navLinkClass}>
							Contact Us
						</NavLink>
						<NavLink to="/support" className={navLinkClass}>
							Support Us
						</NavLink>
					</nav>
				</div>

				<div className="flex items-center gap-gutter-sm">
					<Link
						to="/practice"
						className="group inline-flex items-center justify-center gap-gutter-xs rounded-full border-2 border-light-on-surface bg-light-primary px-gutter-md py-gutter-xs font-label text-label-md text-light-on-primary shadow-cartoon-primary transition-all duration-150 ease-out hover:-translate-y-[1px] hover:bg-light-primary-container active:translate-y-[2px] active:scale-[0.98] active:shadow-none"
					>
						<span>Quick Practice</span>
						<ArrowRight
							className="h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5"
							aria-hidden="true"
						/>
					</Link>
				</div>
			</div>
		</header>
	);
}
