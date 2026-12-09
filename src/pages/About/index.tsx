export default function About() {
	return (
		<main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-gutter-lg px-page-margin py-section">
			<section className="rounded-xl border-2 border-light-on-surface bg-light-surface-container-lowest p-gutter-xl shadow-cartoon">
				<span className="inline-flex items-center rounded-full bg-light-surface-variant px-gutter-sm py-gutter-xs font-label text-label-sm text-light-primary-container">
					About Us
				</span>
				<h1 className="mt-gutter-md font-display text-display-lg-mobile text-light-on-surface md:text-display-lg">
					About screen placeholder
				</h1>
				<p className="mt-gutter-sm max-w-2xl font-body text-body-lg text-light-on-surface-variant">
					Share the About Us design file when you’re ready and I’ll implement it
					to match the NEC Prep design system.
				</p>
			</section>
		</main>
	);
}
