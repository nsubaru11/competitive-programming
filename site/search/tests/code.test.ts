import {expect, test} from "bun:test";
import {blocksOf, fullCode, linesWith, ownCode} from "../domain/code";
import {solutionOf} from "./solution";

const SHARED = ["// region A\n// endregion\n", "// region B\n// endregion\n"];

test("続いている共通部分を1つにまとめる", () => {
	expect(blocksOf(["int a;\n", 0, 1, "int b;\n", 1], SHARED)).toEqual([
		{kind: "own", text: "int a;\n", firstLine: 1},
		{kind: "shared", text: SHARED.join(""), firstLine: 2},
		{kind: "own", text: "int b;\n", firstLine: 6},
		{kind: "shared", text: SHARED[1]!, firstLine: 7},
	]);
});

test("空行だけの部分をはさんでも、行番号を元のファイルとそろえる", () => {
	expect(blocksOf(["\n", "int a;\n", 0, "\n", 1, "int b;\n"], SHARED)).toEqual([
		{kind: "own", text: "int a;\n", firstLine: 2},
		{kind: "shared", text: `${SHARED[0]!}\n${SHARED[1]!}`, firstLine: 3},
		{kind: "own", text: "int b;\n", firstLine: 8},
	]);
});

test("先頭に並ぶ import などは、長いときだけ分ける", () => {
	const long = "import a;\nimport b;\n\nimport static c;\nimport d;\nimport e;\n\n";
	const short = "#include <a>\n\n";
	expect(blocksOf([`${long}class A {\n\timport f;\n`, 0], SHARED)).toEqual([
		{kind: "imports", text: long, firstLine: 1},
		{kind: "own", text: "class A {\n\timport f;\n", firstLine: 8},
		{kind: "shared", text: SHARED[0]!, firstLine: 10},
	]);
	expect(blocksOf([long, 0], SHARED).map(({kind}) => kind)).toEqual(["imports", "shared"]);
	expect(blocksOf([`${short}int a;\n`], SHARED)).toEqual([{kind: "own", text: `${short}int a;\n`, firstLine: 1}]);
});

test("自分で書いた部分だけを取り出す", () => {
	expect(ownCode(solutionOf({code: ["int a;\n", 0, "int b;\n"]}))).toBe("int a;\nint b;\n");
});

test("元のファイルの全文に戻す", () => {
	expect(fullCode(["int a;\n", 0, "int b;\n", 1], SHARED)).toBe(`int a;\n${SHARED[0]}int b;\n${SHARED[1]}`);
});

test("言葉を含む行を、前から選ぶ", () => {
	const code = ["\tint[] dp = new int[n];\nint a;\n", 0, "\tDP[0] = 1;\n\tdp[1] = 2;\n"];
	expect(linesWith(["dp["], code, SHARED, 2)).toEqual([{number: 5, text: "\tDP[0] = 1;"}, {number: 6, text: "\tdp[1] = 2;"}]);
	expect(linesWith(["int a", "dp["], code, SHARED, 2)).toEqual([{number: 2, text: "int a;"}, {number: 5, text: "\tDP[0] = 1;"}]);
});

test("自分で書いた部分の行を先に選び、足りなければ共通部分の行を足す", () => {
	const code = [0, "int region;\n", 1];
	expect(linesWith(["region"], code, SHARED, 2)).toEqual([{number: 3, text: "int region;"}, {number: 1, text: "// region A"}]);
	expect(linesWith(["region"], code, SHARED, 1)).toEqual([{number: 3, text: "int region;"}]);
	expect(linesWith(["region b"], code, SHARED, 2)).toEqual([{number: 4, text: "// region B"}]);
});

test("字下げの空白も含めて行を選び、空白だけの行は除く", () => {
	expect(linesWith(["    "], ["    \n    int a;\n"], SHARED, 2)).toEqual([{number: 2, text: "    int a;"}]);
});
