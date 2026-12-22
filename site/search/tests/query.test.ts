import {expect, test} from "bun:test";
import {libraryQuery, parseQuery} from "../domain/query";

test("空白で区切り、大文字と小文字、全角と半角の違いをなくす", () => {
	expect(parseQuery(" ABC450　Ｄijkstra ")).toEqual([{kind: "text", text: "abc450"}, {kind: "text", text: "dijkstra"}]);
	expect(parseQuery("  ")).toEqual([]);
});

test("1文字の英字は、問題の記号として探す", () => {
	expect(parseQuery("abc450 e")).toEqual([{kind: "text", text: "abc450"}, {kind: "problem", text: "e"}]);
	expect(parseQuery("木 1")).toEqual([{kind: "text", text: "木"}, {kind: "text", text: "1"}]);
});

test('" で囲むと、空白を含む言葉になる', () => {
	expect(parseQuery('"int[] dp" abc')).toEqual([{kind: "text", text: "int[] dp"}, {kind: "text", text: "abc"}]);
	expect(parseQuery('print("a")')).toEqual([{kind: "text", text: 'print("a")'}]);
});

test("入力の途中で、閉じていない言葉も探せる", () => {
	expect(parseQuery('abc "int[] d')).toEqual([{kind: "text", text: "abc"}, {kind: "text", text: "int[] d"}]);
	expect(parseQuery('abc "')).toEqual([{kind: "text", text: "abc"}]);
});

test("lib: を付けると、使ったライブラリのクラスを探す", () => {
	expect(parseQuery(libraryQuery("UnionFind"))).toEqual([{kind: "library", text: "unionfind"}]);
	expect(parseQuery("lib:")).toEqual([{kind: "text", text: "lib:"}]);
});
