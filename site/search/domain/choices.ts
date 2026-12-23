import {COLORS, colorOf} from "./difficulty";
import type {Solution} from "./solution";

/** 絞り込みに選べる値と、その件数。 */
export type Choice = {
	/** 条件に入れる値。 */
	readonly value: string;
	readonly name: string;
	readonly count: number;
};

export type Choices = {
	readonly groups: readonly Choice[];
	/** 難易度の色。やさしいほうから並べる。 */
	readonly colors: readonly Choice[];
	readonly languages: readonly Choice[];
	/** 使ったライブラリのクラス。多く使ったものから並べる。 */
	readonly libraries: readonly Choice[];
};

/** 名前ごとの件数を、最初に出てきた順に並べる。 */
function countNames(names: readonly string[]): readonly Choice[] {
	const counts = new Map<string, number>();
	for (const name of names) counts.set(name, (counts.get(name) ?? 0) + 1);
	return [...counts].map(([name, count]) => ({value: name, name, count}));
}

export function choicesOf(solutions: readonly Solution[]): Choices {
	const colors = countNames(solutions.flatMap(({difficulty}) => difficulty === null ? [] : [colorOf(difficulty).id]));
	return {
		groups: countNames(solutions.map(({group}) => group)),
		colors: COLORS.flatMap(({id, name}) => colors.filter(({value}) => value === id).map(choice => ({...choice, name}))),
		languages: countNames(solutions.map(({language}) => language)),
		libraries: countNames(solutions.flatMap(({libraries}) => libraries)).toSorted((a, b) => b.count - a.count),
	};
}
