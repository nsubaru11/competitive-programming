import type {Term} from "../domain/query";
import type {Entry} from "../domain/search";
import {problemName, type SearchData, type Solution} from "../domain/solution";
import {difficultyMark} from "./difficulty-mark";
import {h} from "./dom";
import type {Highlighter} from "./highlighter";
import {lazyDetails} from "./lazy-details";
import {solutionBody} from "./solution-body";

export type RowOptions = {
	readonly terms: readonly Term[];
	readonly data: SearchData;
	readonly highlighter: Highlighter;
};

function summaryOf(solution: Solution): HTMLElement {
	const {contest, title, difficulty, libraries, language} = solution;
	return h("summary", {},
		h("span", {class: "label"},
			h("span", {class: "name"}, `${contest} `, h("b", {}, problemName(solution))),
			" ",
			h("span", {class: "title"}, difficulty === null ? null : difficultyMark(difficulty), title)),
		h("span", {class: "tags"}, ...libraries.map(name => h("span", {}, name)), h("span", {class: "language"}, language)));
}

/** 解答の一覧の1行。開くと、コードなどを表示する。 */
export function solutionRow({solution}: Entry, {terms, data, highlighter}: RowOptions): HTMLDetailsElement {
	const words = terms.filter(({isExcluded, kind}) => !isExcluded && kind !== "problem").map(({text}) => text);
	return lazyDetails({class: "solution"}, summaryOf(solution), () => solutionBody(solution, {words, data, highlighter}));
}
