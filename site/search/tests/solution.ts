import type {Solution} from "../domain/solution";

/** テストで使う解答。変えたい項目だけを渡す。 */
export function solutionOf(changes: Partial<Solution> = {}): Solution {
	return {
		path: "atcoder/abc/401-450/abc450/src/java/E.java",
		group: "ABC",
		contest: "ABC450",
		problem: "E",
		variant: "",
		title: "Fibonacci String",
		url: "https://atcoder.jp/contests/abc450/tasks/abc450_e",
		editorial: "https://atcoder.jp/contests/abc450/tasks/abc450_e/editorial",
		difficulty: null,
		solved: "",
		keys: ["abc450", "abc450E", "abc450_e"],
		language: "Java",
		libraries: [],
		code: ["long answer = 0;\n"],
		...changes,
	};
}
