import {blocksOf, fullCode, lineCount, type CodeBlock} from "../domain/code";
import {libraryQuery, phraseQuery} from "../domain/query";
import type {Solution} from "../domain/solution";
import {codeView} from "./code-view";
import {copyButton} from "./copy-button";
import {h} from "./dom";
import type {Highlighter} from "./highlighter";
import {lazyDetails} from "./lazy-details";
import {hashOf} from "./location";

const SOURCE = "https://github.com/nsubaru11/competitive-programming/blob/main/";

/** 畳んでおく部分の見出し。 */
const FOLDED = {imports: "import など", shared: "テンプレートの共通部分"} as const;

export type BodyOptions = {
	/** コードの中で目立たせる言葉。 */
	readonly words: readonly string[];
	/** 索引の shared。 */
	readonly shared: readonly string[];
	readonly highlighter: Highlighter;
};

function siteLink(href: string, label: string): HTMLElement {
	return h("a", {class: "button", href, target: "_blank", rel: "noopener"}, label);
}

/** ほかの解答を探すリンク。 */
function searchLink(query: string, label: string): HTMLElement {
	return h("a", {href: hashOf({query})}, label);
}

/** 開いた解答の中身。問題などへのリンク、分かっていること、コード、関連する解答へのリンクを並べる。 */
export function solutionBody({path, contest, url, editorial, difficulty, solved, libraries, language, code}: Solution, {words, shared, highlighter}: BodyOptions): HTMLElement {
	const facts = [difficulty === null ? "" : `難易度 ${difficulty}`, solved === "" ? "" : `解いた日 ${solved}`].filter(fact => fact !== "");
	const blockView = ({kind, text}: CodeBlock): HTMLElement => {
		// 共通部分は検索の対象にしていないので、言葉を目立たせない
		const createView = (): HTMLElement => codeView(text, language, kind === "shared" ? [] : words, highlighter);
		return kind === "own" ? createView() : lazyDetails({}, h("summary", {}, `${FOLDED[kind]}（${lineCount(text)}行）`), createView);
	};
	return h("div", {class: "body"},
		h("p", {class: "actions"},
			url === "" ? null : siteLink(url, "問題を開く"),
			editorial === "" ? null : siteLink(editorial, "解説を開く"),
			siteLink(SOURCE + path.split("/").map(encodeURIComponent).join("/"), "GitHub で開く"),
			copyButton("コードをコピー", () => fullCode(code, shared))),
		facts.length === 0 ? null : h("p", {class: "facts"}, ...facts.map(fact => h("span", {}, fact))),
		h("div", {class: "code"}, ...blocksOf(code, shared).map(blockView)),
		h("p", {class: "chips"},
			searchLink(phraseQuery(contest), `${contest} の解答`),
			...libraries.map(name => searchLink(libraryQuery(name), `${name} を使った解答`))));
}
