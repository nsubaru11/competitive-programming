import {expect, test} from "bun:test";
import {matchesOf} from "../domain/matches";

/** 当たった範囲の、元の文字。 */
function matched(text: string, ...words: readonly string[]): readonly string[] {
	return matchesOf(text, words).map(({start, end}) => text.slice(start, end));
}

test("大文字と小文字の違いを無視して、すべての行から範囲を探す", () => {
	expect(matchesOf("int DP;\ndp = dp;", ["dp"])).toEqual([{start: 4, end: 6}, {start: 8, end: 10}, {start: 13, end: 15}]);
	expect(matched("gcd(a, b)", "lcm")).toEqual([]);
});

test("全角の文字を含む行でも、元の文字の範囲を返す", () => {
	expect(matched("// 行ｊを見る\n行ｊ", "行j")).toEqual(["行ｊ", "行ｊ"]);
	expect(matched("// ｉ番目の dp", "dp")).toEqual(["dp"]);
});

test("そろえると長さが変わる文字があっても、範囲がずれない", () => {
	expect(matched("㌔ dp", "dp")).toEqual(["dp"]);
	expect(matched("ﾀﾞｲｸｽﾄﾗ dp", "ダイクストラ", "dp")).toEqual(["ﾀﾞｲｸｽﾄﾗ", "dp"]);
	expect(matched("𝐀 dp 😀dp", "a", "dp")).toEqual(["𝐀", "dp", "dp"]);
	expect(matched("㌔x", "ロ")).toEqual(["㌔"]);
	expect(matched("İ dp", "dp")).toEqual(["dp"]);
});
