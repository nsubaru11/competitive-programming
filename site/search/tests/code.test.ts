import {expect, test} from "bun:test";
import {blocksOf, linesWith, ownCode} from "../domain/code";
import {solutionOf} from "./solution";

const SHARED = ["// region A\n// endregion\n", "// region B\n// endregion\n"];

test("続いている共通部分を1つにまとめる", () => {
	expect(blocksOf(["int a;\n", 0, 1, "int b;\n", 1], SHARED)).toEqual([
		{text: "int a;\n", isShared: false},
		{text: SHARED.join(""), isShared: true},
		{text: "int b;\n", isShared: false},
		{text: SHARED[1]!, isShared: true},
	]);
});

test("自分で書いた部分だけを取り出す", () => {
	expect(ownCode(solutionOf({code: ["int a;\n", 0, "int b;\n"]}))).toBe("int a;\nint b;\n");
});

test("言葉を含む行を、前から選ぶ", () => {
	const code = "\tint[] dp = new int[n];\nint a;\n\tDP[0] = 1;\n\tdp[1] = 2;\n";
	expect(linesWith(["dp["], code, 2)).toEqual(["DP[0] = 1;", "dp[1] = 2;"]);
	expect(linesWith(["int a", "dp["], code, 2)).toEqual(["int a;", "DP[0] = 1;"]);
	expect(linesWith([], code, 2)).toEqual([]);
});
