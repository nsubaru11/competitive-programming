import {expect, test} from "bun:test";
import {choicesOf} from "../domain/choices";
import {solutionOf} from "./solution";

const {groups, colors, languages, libraries} = choicesOf([
	solutionOf({difficulty: 1234, libraries: ["DirectedGraph"]}),
	solutionOf({difficulty: 100, libraries: ["DirectedGraph", "UnionFind"], language: "C++"}),
	solutionOf({difficulty: 1200, libraries: ["UnionFind"]}),
	solutionOf({group: "AOJ", libraries: ["UnionFind"]}),
]);

test("コンテストの種類と言語を、出てきた順に数える", () => {
	expect(groups).toEqual([{value: "ABC", name: "ABC", count: 3}, {value: "AOJ", name: "AOJ", count: 1}]);
	expect(languages).toEqual([{value: "Java", name: "Java", count: 3}, {value: "C++", name: "C++", count: 1}]);
});

test("難易度の色を、やさしいほうから数える", () => {
	expect(colors).toEqual([{value: "gray", name: "灰", count: 1}, {value: "cyan", name: "水", count: 2}]);
});

test("ライブラリのクラスを、多く使ったものから並べる", () => {
	expect(libraries.map(({name, count}) => `${name} ${count}`)).toEqual(["UnionFind 3", "DirectedGraph 2"]);
});
