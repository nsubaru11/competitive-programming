import {expect, test} from "bun:test";
import {parseQuery} from "../domain/query";
import {entryOf, placeOf, search} from "../domain/search";
import {solutionOf} from "./solution";

const ENTRIES = [
	solutionOf({problem: "A", keys: ["abc450_a"], title: "Dijkstra の迷路", libraries: ["DirectedGraph"], code: ["int a; // 最短経路\n"]}),
	solutionOf({problem: "E", code: ["void dijkstra() {}\n", 0]}),
	solutionOf({problem: "E", variant: "2", libraries: ["UndirectedGraph"], language: "C++", code: [0, "PriorityQueue queue;\n"]}),
	solutionOf({group: "ABC", contest: "ABC058", problem: "B", keys: ["abc058", "abc58", "abc58B"], title: "", code: ["char c;\n"]}),
	solutionOf({group: "AOJ", contest: "AOJ", problem: "ITP1_3_C", keys: [], title: "", code: ["while (true) {}\n"]}),
].map(entryOf);

function found(query: string, group = "", language = ""): readonly string[] {
	return search(ENTRIES, {query, group, language}).map(({solution: {contest, problem, variant}}) => `${contest} ${problem}${variant}`);
}

test("コンテストと問題の名前で探す", () => {
	expect(found("abc450 e")).toEqual(["ABC450 E", "ABC450 E2"]);
	expect(found("abc450e")).toEqual(["ABC450 E", "ABC450 E2"]);
	expect(found("ABC58")).toEqual(["ABC058 B"]);
	expect(found("itp1_3")).toEqual(["AOJ ITP1_3_C"]);
	expect(found("aoj c")).toEqual([]);
});

test("問題の名前に当たった解答を、コードに当たった解答より先に並べる", () => {
	expect(found("dijkstra")).toEqual(["ABC450 A", "ABC450 E"]);
	expect(found("priorityqueue")).toEqual(["ABC450 E2"]);
	expect(found("最短経路 abc450")).toEqual(["ABC450 A"]);
});

test("ライブラリのクラスは、名前がすべて同じものだけを探す", () => {
	expect(found("lib:DirectedGraph")).toEqual(["ABC450 A"]);
	expect(found("directedgraph")).toEqual(["ABC450 A", "ABC450 E2"]);
});

test("コンテストの種類と言語で絞り込む", () => {
	expect(found("", "AOJ")).toEqual(["AOJ ITP1_3_C"]);
	expect(found("", "ABC", "C++")).toEqual(["ABC450 E2"]);
	expect(found("dijkstra", "AOJ")).toEqual([]);
});

test("言葉が当たった場所が分かる", () => {
	const [named, written] = ENTRIES;
	const [term] = parseQuery("dijkstra");
	expect(placeOf(named!, term!)).toBe("name");
	expect(placeOf(written!, term!)).toBe("code");
	expect(placeOf(ENTRIES[3]!, term!)).toBeNull();
});
