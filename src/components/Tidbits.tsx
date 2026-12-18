import type { CSSProperties } from "react";

type TidbitShape = "star" | "plus" | "spark" | "dot";

type TidbitItem = {
	shape: TidbitShape;
	color: string;
	className: string;
	delay: string;
};

const TIDBIT_ITEMS: TidbitItem[] = [
	{
		shape: "star",
		color: "#FACC15",
		className: "left-0 top-2 h-4 w-4",
		delay: "0ms",
	},
	{
		shape: "plus",
		color: "#0075DE",
		className: "right-1 top-0 h-3 w-3",
		delay: "240ms",
	},
	{
		shape: "dot",
		color: "#FF64C8",
		className: "right-5 bottom-1 h-2.5 w-2.5",
		delay: "480ms",
	},
	{
		shape: "spark",
		color: "#1AAE39",
		className: "left-6 bottom-0 h-3 w-3",
		delay: "720ms",
	},
	{
		shape: "dot",
		color: "#62AEF0",
		className: "left-10 top-0 h-2 w-2",
		delay: "360ms",
	},
];

function TidbitSvg({ shape, color }: { shape: TidbitShape; color: string }) {
	if (shape === "star") {
		return (
			<svg viewBox="0 0 16 16" className="h-full w-full" aria-hidden="true">
				<path
					d="M8 1L10 6L15 8L10 10L8 15L6 10L1 8L6 6Z"
					fill={color}
					stroke="#111110"
					strokeWidth="1.6"
					strokeLinejoin="round"
				/>
			</svg>
		);
	}
	if (shape === "plus") {
		return (
			<svg viewBox="0 0 12 12" className="h-full w-full" aria-hidden="true">
				<path
					d="M6 1V11M1 6H11"
					stroke="#111110"
					strokeWidth="3.6"
					strokeLinecap="round"
				/>
				<path
					d="M6 1V11M1 6H11"
					stroke={color}
					strokeWidth="2"
					strokeLinecap="round"
				/>
			</svg>
		);
	}
	if (shape === "spark") {
		return (
			<svg viewBox="0 0 12 12" className="h-full w-full" aria-hidden="true">
				<path
					d="M2 10L10 2"
					stroke="#111110"
					strokeWidth="3.4"
					strokeLinecap="round"
				/>
				<path
					d="M2 10L10 2"
					stroke={color}
					strokeWidth="1.8"
					strokeLinecap="round"
				/>
			</svg>
		);
	}
	return (
		<svg viewBox="0 0 10 10" className="h-full w-full" aria-hidden="true">
			<circle
				cx="5"
				cy="5"
				r="3.5"
				fill={color}
				stroke="#111110"
				strokeWidth="1.6"
			/>
		</svg>
	);
}

type TidbitsProps = {
	className?: string;
};

export default function Tidbits({ className = "" }: TidbitsProps) {
	return (
		<span
			aria-hidden="true"
			className={`pointer-events-none absolute select-none ${className}`}
		>
			{TIDBIT_ITEMS.map((item) => (
				<span
					key={`${item.shape}-${item.className}`}
					className={`page-tidbit absolute block ${item.className}`}
					style={{ "--tidbit-delay": item.delay } as CSSProperties}
				>
					<TidbitSvg shape={item.shape} color={item.color} />
				</span>
			))}
		</span>
	);
}
