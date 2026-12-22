import {blocksOf, linesWith, ownCode, type CodeBlock} from "../domain/code";
import type {Term} from "../domain/query";
import {placeOf, type Entry} from "../domain/search";
import type {Solution} from "../domain/solution";
import {codeView, matchedLine} from "./code-view";
import {h} from "./dom";
import type {Highlighter} from "./highlighter";

const SOURCE = "https://github.com/nsubaru11/competitive-programming/blob/main/";
/** 行を開く前に見せる、検索に当たったコードの行数。 */
const PREVIEW_LINES = 2;

export type RowOptions = {
	readonly terms: readonly Term[];
	/** 索引の shared。 */
	readonly shared: readonly string[];
	readonly highlighter: Highlighter;
};

/** 最初に開いたときに、中身を作る。 */
function lazyDetails(attributes: Readonly<Record<string, string>>, summary: HTMLElement, createBody: () => HTMLElement): HTMLDetailsElement {
	const element = h("details", attributes, summary);
	element.addEventListener("toggle", () => element.append(createBody()), {once: true});
	return element;
}

function link(href: string, label: string): HTMLElement {
	return h("a", {class: "button", href, target: "_blank", rel: "noopener"}, label);
}

function summaryOf({contest, problem, variant, title, libraries, language}: Solution, preview: readonly HTMLElement[]): HTMLElement {
	return h("summary", {},
		h("span", {class: "label"},
			h("span", {class: "name"}, `${contest} `, h("b", {}, problem), variant === "" ? null : h("small", {}, `（${variant}）`)),
			" ",
			h("span", {class: "title"}, title)),
		h("span", {class: "tags"}, ...libraries.map(name => h("span", {}, name)), h("span", {class: "language"}, language)),
		...preview);
}

/** 検索の結果の1行。開くと、コードと、問題や GitHub へのリンクを表示する。 */
export function solutionRow(entry: Entry, {terms, shared, highlighter}: RowOptions): HTMLDetailsElement {
	const {solution} = entry;
	const {path, url, language, code} = solution;
	const words = terms.filter(({kind}) => kind !== "problem").map(({text}) => text);
	const hidden = terms.filter(term => placeOf(entry, term) === "code").map(({text}) => text);
	const preview = linesWith(hidden, ownCode(solution), PREVIEW_LINES).map(line => matchedLine(line, hidden, highlighter));

	const blockView = ({text, isShared}: CodeBlock): HTMLElement => {
		if (!isShared) return codeView(text, language, words, highlighter);
		const lines = text.trimEnd().split("\n").length;
		return lazyDetails({}, h("summary", {}, `テンプレートの共通部分（${lines}行）`), () => codeView(text, language, [], highlighter));
	};
	return lazyDetails({class: "solution"}, summaryOf(solution, preview), () => h("div", {class: "body"},
		h("p", {class: "actions"}, url === "" ? null : link(url, "問題を開く"), link(SOURCE + path.split("/").map(encodeURIComponent).join("/"), "GitHub で開く")),
		h("div", {class: "code"}, ...blocksOf(code, shared).map(blockView))));
}
