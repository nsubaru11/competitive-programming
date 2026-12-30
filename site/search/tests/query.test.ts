import {expect, test} from "bun:test";
import {libraryQuery, parseQuery, phraseQuery, type Term} from "../domain/query";

/** 除く言葉には、先頭に ! を付けて書く。 */
function terms(query: string): readonly string[] {
	return parseQuery(query).map(({kind, text, isExcluded}: Term) => `${isExcluded ? "!" : ""}${kind} ${text}`);
}

test("空白で区切り、大文字と小文字、全角と半角の違いをなくす", () => {
	expect(terms(" ABC450　Ｄijkstra ")).toEqual(["text abc450", "text dijkstra"]);
	expect(terms("  ")).toEqual([]);
});

test("1文字の英字は、問題の記号として探す", () => {
	expect(terms("abc450 e")).toEqual(["text abc450", "problem e"]);
	expect(terms("木 1")).toEqual(["text 木", "text 1"]);
});

test('" で囲んだ言葉は、空白や記号も含めて、そのまま探す', () => {
	expect(terms('"int[] dp" abc')).toEqual(["text int[] dp", "text abc"]);
	expect(terms('"e" "lib:a" "-b"')).toEqual(["text e", "text lib:a", "text -b"]);
	expect(terms('print("a")')).toEqual(['text print("a")']);
	expect(terms(phraseQuery("競プロ典型 90 問"))).toEqual(["text 競プロ典型 90 問"]);
});

test('" で囲めば空白だけでも探し、空の " は言葉とみなさない', () => {
	expect(terms('"    " abc')).toEqual(["text     ", "text abc"]);
	expect(terms('-"  "')).toEqual(["!text   "]);
	expect(terms('"" abc')).toEqual(["text abc"]);
});

test("- を付けた言葉は、除く言葉になる", () => {
	expect(terms('gcd -lib:MathUtils -a -木 -"int[] dp"')).toEqual(["text gcd", "!library mathutils", "!problem a", "!text 木", "!text int[] dp"]);
	expect(terms("return -1 i -> - a-b")).toEqual(["text return", "text -1", "problem i", "text ->", "text -", "text a-b"]);
});

test("入力の途中で、閉じていない言葉も探せる", () => {
	expect(terms('abc "int[] d')).toEqual(["text abc", "text int[] d"]);
	expect(terms('abc "')).toEqual(["text abc"]);
	expect(terms('abc "  ')).toEqual(["text abc"]);
});

test("lib: を付けると、使ったライブラリのクラスを探す", () => {
	expect(terms(libraryQuery("UnionFind"))).toEqual(["library unionfind"]);
	expect(terms("lib:")).toEqual(["text lib:"]);
});
