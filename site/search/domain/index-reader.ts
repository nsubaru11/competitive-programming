import type {Solution, SolutionIndex} from "./solution";

const isText = (value: unknown): boolean => typeof value === "string";
const isTexts = (value: unknown): boolean => Array.isArray(value) && value.every(isText);

/** 項目ごとの、正しい形。Solution に項目を足したときは、ここにも足さないと型エラーになる。 */
const FIELDS: {readonly [K in keyof Solution]: (value: unknown, sharedCount: number) => boolean} = {
	path: isText,
	group: isText,
	contest: isText,
	problem: isText,
	variant: isText,
	title: isText,
	url: isText,
	editorial: isText,
	difficulty: value => value === null || (Number.isInteger(value) && (value as number) >= 0),
	solved: value => isText(value) && /^(?:\d{4}-\d{2}-\d{2})?$/.test(value as string),
	keys: isTexts,
	language: isText,
	libraries: isTexts,
	code: (value, sharedCount) => Array.isArray(value) && value.every(part => isText(part) || (Number.isInteger(part) && part >= 0 && part < sharedCount)),
};

/** 索引の形を確かめる。Python で作った索引と、画面が読む形が食い違ったまま公開しないために使う。 */
export function readIndex(value: unknown): SolutionIndex {
	const {shared, solutions} = Object(value) as Partial<Record<keyof SolutionIndex, unknown>>;
	if (!isTexts(shared)) throw new Error("索引の shared が、文字列の並びではありません");
	if (!Array.isArray(solutions) || solutions.length === 0) throw new Error("索引に解答がありません");
	const sharedCount = (shared as SolutionIndex["shared"]).length;
	for (const [i, solution] of solutions.entries()) {
		for (const [name, isValid] of Object.entries(FIELDS)) {
			if (!isValid(Object(solution)[name], sharedCount)) throw new Error(`索引の solutions[${i}].${name} の形が違います`);
		}
	}
	return value as SolutionIndex;
}
