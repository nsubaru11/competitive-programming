import {ownCode} from "./code";
import type {Conditions} from "./conditions";
import {colorOf} from "./difficulty";
import {sortBy} from "./order";
import {normalize, parseQuery, type Term} from "./query";
import type {Solution} from "./solution";

/** 検索しやすい形にした解答。文字は normalize でそろえてある。 */
export type Entry = {
	readonly solution: Solution;
	readonly problem: string;
	readonly libraries: readonly string[];
	/** コンテストと問題の名前、題名、言語、使ったライブラリ。 */
	readonly name: string;
	/** 自分で書いたコード。共通部分はどの解答にもあり、探す手がかりにならないので除く。 */
	readonly code: string;
};

/** 言葉が当たった場所。 */
export type Place = "name" | "code";

export function entryOf(solution: Solution): Entry {
	const {group, contest, problem, keys, title, language, libraries} = solution;
	return {
		solution,
		problem: normalize(problem),
		libraries: libraries.map(normalize),
		name: normalize([group, contest, problem, contest + problem, ...keys, title, language, ...libraries].join("\n")),
		code: normalize(ownCode(solution)),
	};
}

/** 言葉が、解答のどこに当たるか。当たらなければ null。 */
export function placeOf({problem, libraries, name, code}: Entry, {kind, text}: Term): Place | null {
	if (kind === "problem") return problem === text ? "name" : null;
	if (kind === "library") return libraries.includes(text) ? "name" : null;
	return name.includes(text) ? "name" : code.includes(text) ? "code" : null;
}

/** 言葉のほかの条件に合うか。 */
function isSelected({group, language, difficulty}: Solution, conditions: Conditions): boolean {
	return (conditions.group === "" || group === conditions.group)
		&& (conditions.language === "" || language === conditions.language)
		&& (conditions.color === "" || (difficulty !== null && colorOf(difficulty).id === conditions.color));
}

/**
 * 条件に合う解答を探す。並べ方を選んでいなければ、
 * 言葉がすべて名前に当たったものを、コードにしか無い言葉があるものより先に並べる。
 */
export function search(entries: readonly Entry[], conditions: Conditions): readonly Entry[] {
	const terms = parseQuery(conditions.query);
	const excluded = terms.filter(({isExcluded}) => isExcluded);
	const required = terms.filter(({isExcluded}) => !isExcluded);
	const named: Entry[] = [];
	const written: Entry[] = [];
	for (const entry of entries) {
		if (!isSelected(entry.solution, conditions) || excluded.some(term => placeOf(entry, term) !== null)) continue;
		const places = required.map(term => placeOf(entry, term));
		if (places.includes(null)) continue;
		(places.includes("code") ? written : named).push(entry);
	}
	return sortBy(conditions.order, [...named, ...written]);
}
