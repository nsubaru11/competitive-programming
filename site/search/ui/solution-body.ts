import {blocksOf, fullCode, lineCount, type CodeBlock} from "../domain/code";
import {libraryQuery, phraseQuery} from "../domain/query";
import type {SearchData, Solution} from "../domain/solution";
import {codeView} from "./code-view";
import {copyButton} from "./copy-button";
import {forReader, h} from "./dom";
import type {Highlighter} from "./highlighter";
import {lazyDetails} from "./lazy-details";
import {hashOf} from "./location";

const SOURCE = "https://github.com/nsubaru11/competitive-programming/blob/main/";

/** 畳んでおく部分の見出し。 */
const FOLDED = {imports: "import など", shared: "テンプレートの共通部分"} as const;

export type BodyOptions = {
	/** コードの中で目立たせる言葉。 */
	readonly words: readonly string[];
	readonly data: SearchData;
	readonly highlighter: Highlighter;
};

/** ほかのサイトを、新しいタブで開くリンク。target は、読み上げに添える対象。 */
function siteLink(href: string, label: string, target: string | null = null): HTMLElement {
	return h("a", {class: target !== null && "button", href, target: "_blank", rel: "noopener"}, label, target === null ? null : forReader(target));
}

/** ほかの解答を探すリンク。 */
function searchLink(query: string, label: string): HTMLElement {
	return h("a", {href: hashOf({query})}, label);
}

/** 解答について分かっていることを並べた行。1つも無ければ null。 */
function factsLine({difficulty, solved, libraries}: Solution, {guides}: SearchData): HTMLElement | null {
	const guideLinks = libraries.filter(name => name in guides).map(name => siteLink(guides[name]!, name));
	const facts: HTMLElement[] = [];
	if (difficulty !== null) facts.push(h("span", {}, `難易度 ${difficulty}`));
	if (solved !== "") facts.push(h("span", {}, `解いた日 ${solved}`));
	if (guideLinks.length > 0) facts.push(h("span", {}, "ライブラリの説明：", ...guideLinks.flatMap((link, i) => i === 0 ? [link] : ["、", link])));
	return facts.length === 0 ? null : h("p", {class: "facts"}, ...facts);
}

/** 開いた解答の中身。問題などへのリンク、分かっていること、コード、関連する解答へのリンクを並べる。 */
export function solutionBody(solution: Solution, {words, data, highlighter}: BodyOptions): HTMLElement {
	const {path, contest, problem, url, editorial, libraries, language, code} = solution;
	const name = `${contest} ${problem}`;
	const {shared} = data;
	const blockView = (block: CodeBlock): HTMLElement => {
		const {kind, text} = block;
		// 共通部分は検索の対象にしていないので、言葉を目立たせない
		const createView = (): HTMLElement => codeView(block, language, kind === "shared" ? [] : words, highlighter);
		return kind === "own" ? createView() : lazyDetails({}, h("summary", {}, `${FOLDED[kind]}（${lineCount(text)}行）`), createView);
	};
	return h("div", {class: "body"},
		h("p", {class: "actions"},
			url === "" ? null : siteLink(url, "問題を開く", name),
			editorial === "" ? null : siteLink(editorial, "解説を開く", name),
			siteLink(SOURCE + path.split("/").map(encodeURIComponent).join("/"), "GitHub で開く", name),
			...copyButton("コードをコピー", name, () => fullCode(code, shared))),
		factsLine(solution, data),
		h("div", {class: "code"}, ...blocksOf(code, shared).map(blockView)),
		h("p", {class: "chips"},
			searchLink(phraseQuery(contest), `${contest} の解答`),
			...libraries.map(name => searchLink(libraryQuery(name), `${name} を使った解答`))));
}
