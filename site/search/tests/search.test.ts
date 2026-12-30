import {expect, test} from "bun:test";
import {NO_CONDITIONS, type Conditions} from "../domain/conditions";
import {parseQuery} from "../domain/query";
import {entriesOf, placeOf, search} from "../domain/search";
import {solutionOf} from "./solution";

const ENTRIES = entriesOf({shared: ["// region Utils\nint gcd(int a, int b) {}\n// endregion\n"], solutions: [
	solutionOf({problem: "A", keys: ["abc450_a"], title: "Dijkstra の迷路", difficulty: 399, solved: "2026-03-14", libraries: ["DirectedGraph"], code: ["int a; // 最短経路\n"]}),
	solutionOf({problem: "E", difficulty: 1234, solved: "2026-03-14", code: ["void dijkstra() {}\n", 0]}),
	solutionOf({problem: "E", variant: "2", difficulty: 1234, solved: "2026-04-01", libraries: ["UndirectedGraph"], language: "C++", code: [0, "PriorityQueue queue;\n"]}),
	solutionOf({group: "ABC", contest: "ABC058", problem: "B", keys: ["abc058", "abc58", "abc58B"], title: "", code: ["char c = gcd(a, b);\n"]}),
	solutionOf({group: "AOJ", contest: "AOJ", problem: "ITP1_3_C", keys: [], title: "", code: ["while (true) {}\n"]}),
]});

function found(query: string, conditions: Partial<Conditions> = {}): readonly string[] {
	return search(ENTRIES, {...NO_CONDITIONS, ...conditions, query}).map(({solution: {contest, problem, variant}}) => `${contest} ${problem}${variant}`);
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

test("共通部分も探し、共通部分にだけ当たる言葉がある解答を最後に並べる", () => {
	expect(found("gcd")).toEqual(["ABC058 B", "ABC450 E", "ABC450 E2"]);
	expect(found("priorityqueue gcd")).toEqual(["ABC450 E2"]);
	expect(found("-gcd")).toEqual(["ABC450 A", "AOJ ITP1_3_C"]);
});

test("ライブラリのクラスは、名前がすべて同じものだけを探す", () => {
	expect(found("lib:DirectedGraph")).toEqual(["ABC450 A"]);
	expect(found("directedgraph")).toEqual(["ABC450 A", "ABC450 E2"]);
});

test("除く言葉に当たった解答を、結果から除く", () => {
	expect(found("dijkstra -lib:DirectedGraph")).toEqual(["ABC450 E"]);
	expect(found("abc450 -e")).toEqual(["ABC450 A"]);
	expect(found("-abc")).toEqual(["AOJ ITP1_3_C"]);
});

test("コンテストの種類、難易度の色、言語で絞り込む", () => {
	expect(found("", {group: "AOJ"})).toEqual(["AOJ ITP1_3_C"]);
	expect(found("", {group: "ABC", language: "C++"})).toEqual(["ABC450 E2"]);
	expect(found("", {color: "cyan"})).toEqual(["ABC450 E", "ABC450 E2"]);
	expect(found("dijkstra", {color: "gray"})).toEqual(["ABC450 A"]);
	expect(found("dijkstra", {group: "AOJ"})).toEqual([]);
});

test("並べ替えると、日付や難易度の分からない解答は最後になる", () => {
	const unknown = ["ABC058 B", "AOJ ITP1_3_C"];
	expect(found("", {order: "new"})).toEqual(["ABC450 E2", "ABC450 E", "ABC450 A", ...unknown]);
	expect(found("", {order: "hard"})).toEqual(["ABC450 E", "ABC450 E2", "ABC450 A", ...unknown]);
	expect(found("", {order: "easy"})).toEqual(["ABC450 A", "ABC450 E", "ABC450 E2", ...unknown]);
	expect(found("dijkstra", {order: "hard"})).toEqual(["ABC450 E", "ABC450 A"]);
});

test("言葉が当たった場所が分かる", () => {
	const [named, written] = ENTRIES;
	const [term] = parseQuery("dijkstra");
	expect(placeOf(named!, term!)).toBe("name");
	expect(placeOf(written!, term!)).toBe("own");
	expect(placeOf(written!, parseQuery("gcd")[0]!)).toBe("shared");
	expect(placeOf(ENTRIES[3]!, term!)).toBeNull();
});
