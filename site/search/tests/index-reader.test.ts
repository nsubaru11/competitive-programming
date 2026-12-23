import {expect, test} from "bun:test";
import {readIndex} from "../domain/index-reader";
import {solutionOf} from "./solution";

test("正しい索引は、そのまま返す", () => {
	const index = {shared: ["// region\n"], solutions: [solutionOf({code: ["int a;\n", 0]})]};
	expect(readIndex(index)).toBe(index);
});

test("形の違う索引は、場所を示すエラーにする", () => {
	const {title: _, ...untitled} = solutionOf();
	expect(() => readIndex({shared: [], solutions: [solutionOf(), untitled]})).toThrow("solutions[1].title");
	expect(() => readIndex({shared: ["a"], solutions: [solutionOf({code: [1]})]})).toThrow("solutions[0].code");
	expect(() => readIndex({shared: [], solutions: [solutionOf({difficulty: 12.5})]})).toThrow("solutions[0].difficulty");
	expect(() => readIndex({shared: [], solutions: [solutionOf({solved: "12/21"})]})).toThrow("solutions[0].solved");
	expect(() => readIndex({shared: [1], solutions: [solutionOf()]})).toThrow("shared");
	expect(() => readIndex({shared: [], solutions: []})).toThrow("解答がありません");
	expect(() => readIndex(null)).toThrow("shared");
});
