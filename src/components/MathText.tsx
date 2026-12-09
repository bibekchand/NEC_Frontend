import katex from "katex";
import { Fragment } from "react";

const MATH_PATTERN =
	/(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\$[^$\n]+?\$|\\\([\s\S]+?\\\))/g;

type MathToken = {
	text: string;
	formula?: string;
	display?: boolean;
	key: string;
};

function tokenize(text: string): MathToken[] {
	const tokens: MathToken[] = [];
	let lastIndex = 0;

	for (const match of text.matchAll(MATH_PATTERN)) {
		const index = match.index ?? 0;
		if (index > lastIndex) {
			tokens.push({
				text: text.slice(lastIndex, index),
				key: `text-${index}`,
			});
		}

		const raw = match[0];
		let formula = raw;
		let display = false;

		if (raw.startsWith("$$")) {
			formula = raw.slice(2, -2);
			display = true;
		} else if (raw.startsWith("\\[")) {
			formula = raw.slice(2, -2);
			display = true;
		} else if (raw.startsWith("$")) {
			formula = raw.slice(1, -1);
		} else if (raw.startsWith("\\(")) {
			formula = raw.slice(2, -2);
		}

		tokens.push({ text: "", formula, display, key: `formula-${index}` });
		lastIndex = index + raw.length;
	}

	if (lastIndex < text.length) {
		tokens.push({ text: text.slice(lastIndex), key: `text-${lastIndex}` });
	}

	return tokens;
}

type MathTextProps = {
	text: string;
	className?: string;
};

export default function MathText({ text, className }: MathTextProps) {
	if (!text) return null;

	return (
		<span className={className}>
			{tokenize(text).map((token) =>
				token.formula ? (
					<span
						key={token.key}
						// biome-ignore lint/security/noDangerouslySetInnerHtml: KaTeX markup is generated from trusted question content
						dangerouslySetInnerHTML={{
							__html: katex.renderToString(token.formula, {
								displayMode: Boolean(token.display),
								throwOnError: false,
								strict: false,
							}),
						}}
					/>
				) : (
					<Fragment key={token.key}>{token.text}</Fragment>
				),
			)}
		</span>
	);
}
