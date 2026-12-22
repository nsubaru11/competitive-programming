import {expect, test} from "bun:test";
import {tokensOf} from "../domain/tokens";

function tokens(code: string, language: string): readonly string[] {
	return tokensOf(code, language).map(({kind, start, end}) => `${kind}: ${code.slice(start, end)}`);
}

test("Java のコメント、文字列、予約語、数を見分ける", () => {
	expect(tokens('int n = 0x1F; // int\nString s = "a // \\" b"; /* for\n1 */', "Java")).toEqual([
		"keyword: int", "number: 0x1F", "comment: // int", 'string: "a // \\" b"', "comment: /* for\n1 */",
	]);
	expect(tokens("char quote = '\"'; print(n1); newLine();", "Java")).toEqual(["keyword: char", "string: '\"'"]);
});

test("C++ の include と、区切りのある数を見分ける", () => {
	expect(tokens("#include <vector>\nauto n = 1'000'000 + 'a';", "C++")).toEqual(["keyword: #include", "keyword: auto", "number: 1'000'000", "string: 'a'"]);
});

test("Python のコメントと予約語を見分ける", () => {
	expect(tokens('def f(): # 1\n\treturn """a\n"b" """', "Python")).toEqual(["keyword: def", "comment: # 1", "keyword: return", 'string: """a\n"b" """']);
});

test("知らない言語には色を付けない", () => {
	expect(tokens("int n = 1;", "Rust")).toEqual([]);
});
