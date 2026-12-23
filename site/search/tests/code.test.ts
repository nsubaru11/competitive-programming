import {expect, test} from "bun:test";
import {blocksOf, fullCode, linesWith, ownCode} from "../domain/code";
import {solutionOf} from "./solution";

const SHARED = ["// region A\n// endregion\n", "// region B\n// endregion\n"];

test("続いている共通部分を1つにまとめる", () => {
	expect(blocksOf(["int a;\n", 0, 1, "int b;\n", 1], SHARED)).toEqual([
		{kind: "own", text: "int a;\n"},
		{kind: "shared", text: SHARED.join("")},
		{kind: "own", text: "int b;\n"},
		{kind: "shared", text: SHARED[1]!},
	]);
});

test("先頭に並ぶ import などは、長いときだけ分ける", () => {
	const long = "import a;\nimport b;\n\nimport static c;\nimport d;\nimport e;\n\n";
	const short = "#include <a>\n\n";
	expect(blocksOf([`${long}class A {\n\timport f;\n`, 0], SHARED)).toEqual([
		{kind: "imports", text: long},
		{kind: "own", text: "class A {\n\timport f;\n"},
		{kind: "shared", text: SHARED[0]!},
	]);
	expect(blocksOf([long, 0], SHARED).map(({kind}) => kind)).toEqual(["imports", "shared"]);
	expect(blocksOf([`${short}int a;\n`], SHARED)).toEqual([{kind: "own", text: `${short}int a;\n`}]);
});

test("自分で書いた部分だけを取り出す", () => {
	expect(ownCode(solutionOf({code: ["int a;\n", 0, "int b;\n"]}))).toBe("int a;\nint b;\n");
});

test("元のファイルの全文に戻す", () => {
	expect(fullCode(["int a;\n", 0, "int b;\n", 1], SHARED)).toBe(`int a;\n${SHARED[0]}int b;\n${SHARED[1]}`);
});

test("言葉を含む行を、前から選ぶ", () => {
	const code = "\tint[] dp = new int[n];\nint a;\n\tDP[0] = 1;\n\tdp[1] = 2;\n";
	expect(linesWith(["dp["], code, 2)).toEqual(["DP[0] = 1;", "dp[1] = 2;"]);
	expect(linesWith(["int a", "dp["], code, 2)).toEqual(["int a;", "DP[0] = 1;"]);
	expect(linesWith([], code, 2)).toEqual([]);
});
