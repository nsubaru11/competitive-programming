import {expect, test} from "bun:test";
import {NO_CONDITIONS} from "../domain/conditions";
import {conditionsFrom, hashOf} from "../ui/location";

test("条件を URL に書き、同じ条件に戻す", () => {
	const conditions = {query: 'abc450 "a & b" -木', group: "AtCoder のほかのコンテスト", color: "cyan", language: "C++", order: "hard"};
	expect(conditionsFrom(hashOf(conditions))).toEqual(conditions);
	expect(hashOf({group: "ABC"})).toBe("#type=ABC");
});

test("条件が無ければ、URL に何も書かない", () => {
	expect(hashOf(NO_CONDITIONS)).toBe("");
	expect(conditionsFrom("")).toEqual(NO_CONDITIONS);
});

test("見出しへのリンクは、条件とみなさない", () => {
	expect(conditionsFrom("#main")).toBeNull();
	expect(conditionsFrom(`#${encodeURIComponent("外部との通信")}`)).toBeNull();
});
