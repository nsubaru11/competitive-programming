import {expect, test} from "bun:test";
import {conditionsFrom, hashOf} from "../ui/location";

test("条件を URL に書き、同じ条件に戻す", () => {
	const conditions = {query: 'abc450 "a & b" 木', group: "AtCoder のほかのコンテスト", language: "C++"};
	expect(conditionsFrom(hashOf(conditions))).toEqual(conditions);
	expect(hashOf({group: "ABC"})).toBe("#type=ABC");
});

test("条件が無ければ、URL に何も書かない", () => {
	expect(hashOf({query: "", group: "", language: ""})).toBe("");
	expect(conditionsFrom("")).toEqual({query: "", group: "", language: ""});
});

test("見出しへのリンクは、条件とみなさない", () => {
	expect(conditionsFrom("#main")).toBeNull();
	expect(conditionsFrom(`#${encodeURIComponent("外部との通信")}`)).toBeNull();
});
