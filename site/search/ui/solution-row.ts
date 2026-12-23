import {linesWith, ownCode} from "../domain/code";
import type {Term} from "../domain/query";
import {placeOf, type Entry} from "../domain/search";
import type {Solution} from "../domain/solution";
import {matchedLine} from "./code-view";
import {difficultyMark} from "./difficulty-mark";
import {h} from "./dom";
import type {Highlighter} from "./highlighter";
import {lazyDetails} from "./lazy-details";
import {solutionBody} from "./solution-body";

/** 行を開く前に見せる、検索に当たったコードの行数。 */
const PREVIEW_LINES = 2;

export type RowOptions = {
	readonly terms: readonly Term[];
	/** 索引の shared。 */
	readonly shared: readonly string[];
	readonly highlighter: Highlighter;
};

function summaryOf({contest, problem, variant, title, difficulty, solved, libraries, language}: Solution, preview: readonly HTMLElement[]): HTMLElement {
	return h("summary", {},
		h("span", {class: "label"},
			h("span", {class: "name"}, `${contest} `, h("b", {}, problem), variant === "" ? null : h("small", {}, `（${variant}）`)),
			" ",
			h("span", {class: "title"}, difficulty === null ? null : difficultyMark(difficulty), title)),
		h("span", {class: "tags"}, ...libraries.map(name => h("span", {}, name)), h("span", {class: "language"}, language), solved === "" ? null : h("time", {}, solved)),
		...preview);
}

/** 解答の一覧の1行。開くと、コードなどを表示する。 */
export function solutionRow(entry: Entry, {terms, shared, highlighter}: RowOptions): HTMLDetailsElement {
	const {solution} = entry;
	const required = terms.filter(({isExcluded}) => !isExcluded);
	const words = required.filter(({kind}) => kind !== "problem").map(({text}) => text);
	const hidden = required.filter(term => placeOf(entry, term) === "code").map(({text}) => text);
	const preview = linesWith(hidden, ownCode(solution), PREVIEW_LINES).map(line => matchedLine(line, hidden, highlighter));
	return lazyDetails({class: "solution"}, summaryOf(solution, preview), () => solutionBody(solution, {words, shared, highlighter}));
}
