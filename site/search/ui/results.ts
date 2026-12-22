import type {Term} from "../domain/query";
import type {Entry} from "../domain/search";
import {h} from "./dom";
import {createHighlighter} from "./highlighter";
import {solutionRow} from "./solution-row";

/** 一度に並べる件数。 */
const PAGE = 50;

/** 検索の結果の一覧。 */
export interface Results {
	readonly element: HTMLElement;
	/** 見つかった解答に入れ替える。1件だけなら、開いて見せる。 */
	show(found: readonly Entry[], terms: readonly Term[]): void;
}

/** shared は、索引の共通部分。 */
export function createResults(shared: readonly string[]): Results {
	const highlighter = createHighlighter();
	const list = h("div", {class: "list"});
	const more = h("button", {type: "button", class: "button more"});
	let found: readonly Entry[] = [];
	let terms: readonly Term[] = [];

	const addRows = (): void => {
		const shown = list.children.length;
		list.append(...found.slice(shown, shown + PAGE).map(entry => solutionRow(entry, {terms, shared, highlighter})));
		const rest = found.length - list.children.length;
		more.hidden = rest === 0;
		more.textContent = `続きを表示（残り ${rest.toLocaleString()}件）`;
	};
	more.addEventListener("click", addRows);
	return {
		element: h("div", {class: "results"}, list, more),
		show: (nextFound, nextTerms) => {
			found = nextFound;
			terms = nextTerms;
			highlighter.clear();
			list.replaceChildren();
			addRows();
			if (found.length === 1) list.querySelector("details")!.open = true;
		},
	};
}
