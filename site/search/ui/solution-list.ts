import type {Term} from "../domain/query";
import type {Entry} from "../domain/search";
import type {SearchData} from "../domain/solution";
import {h} from "./dom";
import {createHighlighter} from "./highlighter";
import {solutionRow} from "./solution-row";

/** 一度に並べる件数。 */
const PAGE = 50;

/** 解答の一覧。 */
export interface SolutionList {
	readonly element: HTMLElement;
	/** 並べる解答を入れ替える。terms は、目立たせる検索の言葉。1件だけなら、開いて見せる。 */
	show(entries: readonly Entry[], terms: readonly Term[]): void;
}

export function createSolutionList(data: SearchData): SolutionList {
	const highlighter = createHighlighter();
	const list = h("div", {class: "list"});
	const more = h("button", {type: "button", class: "button more"});
	let entries: readonly Entry[] = [];
	let terms: readonly Term[] = [];

	const addRows = (): void => {
		const shown = list.children.length;
		list.append(...entries.slice(shown, shown + PAGE).map(entry => solutionRow(entry, {terms, data, highlighter})));
		const rest = entries.length - list.children.length;
		more.hidden = rest === 0;
		more.textContent = `続きを表示（残り ${rest.toLocaleString()}件）`;
	};
	more.addEventListener("click", () => {
		const shown = list.children.length;
		addRows();
		// 続けて Tab を押したときに、足した分を飛び越さないようにする
		list.children[shown]?.querySelector("summary")?.focus({preventScroll: true});
	});
	return {
		element: h("div", {class: "solution-list"}, list, more),
		show: (nextEntries, nextTerms) => {
			entries = nextEntries;
			terms = nextTerms;
			highlighter.clear();
			list.replaceChildren();
			addRows();
			if (entries.length === 1) list.querySelector("details")!.open = true;
		},
	};
}
