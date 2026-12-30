import type {Solution} from "./solution";

type Order = {
	readonly id: string;
	readonly name: string;
	/** 大きいほど先に並べる値。 */
	readonly rankOf: (solution: Solution) => number;
};

/** 難易度が分からない解答を、最後に並べる値。 */
const LAST = Number.MIN_SAFE_INTEGER;

/** 選べる並べ方。選ばなければ、検索で当たった順のままにする。 */
export const ORDERS: readonly Order[] = [
	{id: "hard", name: "難しい順", rankOf: ({difficulty}) => difficulty ?? LAST},
	{id: "easy", name: "やさしい順", rankOf: ({difficulty}) => difficulty === null ? LAST : -difficulty},
];

/** id の並べ方に並べ替える。値が同じものは、元の順のままにする。 */
export function sortBy<T extends {readonly solution: Solution}>(id: string, entries: readonly T[]): readonly T[] {
	const order = ORDERS.find(known => known.id === id);
	return order ? entries.toSorted((a, b) => order.rankOf(b.solution) - order.rankOf(a.solution)) : entries;
}
