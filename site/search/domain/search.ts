import {ownCode} from "./code";
import type {Conditions} from "./conditions";
import {colorOf} from "./difficulty";
import {sortBy} from "./order";
import {normalize, parseQuery, type Term} from "./query";
import type {Solution, SolutionIndex} from "./solution";

/** 検索しやすい形にした解答。文字は normalize でそろえてある。 */
export type Entry = {
	readonly solution: Solution;
	readonly problem: string;
	readonly libraries: readonly string[];
	/** コンテストと問題の名前、題名、言語、使ったライブラリ。 */
	readonly name: string;
	/** 自分で書いたコード。 */
	readonly own: string;
	/** テンプレートの共通部分。 */
	readonly shared: readonly string[];
};

/** 言葉が当たる場所。結果を先に並べる順に書く。shared は、名前にも自分で書いたコードにも無く、共通部分にだけあること。 */
const PLACES = ["name", "own", "shared"] as const;
export type Place = typeof PLACES[number];

export function entriesOf({solutions, shared}: SolutionIndex): readonly Entry[] {
	// 同じ共通部分を多くの解答が使うので、そろえた文字も1つずつだけ持つ
	const normalizedShared = shared.map(normalize);
	return solutions.map(solution => {
		const {group, contest, problem, keys, title, language, libraries, code} = solution;
		return {
			solution,
			problem: normalize(problem),
			libraries: libraries.map(normalize),
			name: normalize([group, contest, problem, contest + problem, ...keys, title, language, ...libraries].join("\n")),
			own: normalize(ownCode(solution)),
			shared: code.flatMap(part => typeof part === "number" ? normalizedShared[part] ?? [] : []),
		};
	});
}

/** 言葉が、解答のどこに当たるか。当たらなければ null。 */
export function placeOf({problem, libraries, name, own, shared}: Entry, {kind, text}: Term): Place | null {
	if (kind === "problem") return problem === text ? "name" : null;
	if (kind === "library") return libraries.includes(text) ? "name" : null;
	if (name.includes(text)) return "name";
	if (own.includes(text)) return "own";
	return shared.some(part => part.includes(text)) ? "shared" : null;
}

/** 言葉のほかの条件に合うか。 */
function isSelected({group, language, difficulty}: Solution, conditions: Conditions): boolean {
	return (conditions.group === "" || group === conditions.group)
		&& (conditions.language === "" || language === conditions.language)
		&& (conditions.color === "" || (difficulty !== null && colorOf(difficulty).id === conditions.color));
}

/**
 * 条件に合う解答を探す。並べ方を選んでいなければ、言葉がすべて名前に当たったもの、
 * 自分で書いたコードを含めて当たったもの、共通部分にしか無い言葉があるものの順に並べる。
 */
export function search(entries: readonly Entry[], conditions: Conditions): readonly Entry[] {
	const terms = parseQuery(conditions.query);
	const excluded = terms.filter(({isExcluded}) => isExcluded);
	const required = terms.filter(({isExcluded}) => !isExcluded);
	const found: Readonly<Record<Place, Entry[]>> = {name: [], own: [], shared: []};
	for (const entry of entries) {
		if (!isSelected(entry.solution, conditions) || excluded.some(term => placeOf(entry, term) !== null)) continue;
		const places = required.map(term => placeOf(entry, term));
		if (places.includes(null)) continue;
		found[PLACES.findLast(place => places.includes(place)) ?? "name"].push(entry);
	}
	return sortBy(conditions.order, PLACES.flatMap(place => found[place]));
}
