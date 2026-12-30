import {afterAll, beforeAll, expect, test} from "bun:test";
import {GlobalRegistrator} from "../../../tools/site/node_modules/@happy-dom/global-registrator";
import {matchedLine} from "../ui/code-view";
import type {Highlighter} from "../ui/highlighter";

beforeAll(() => GlobalRegistrator.register());
afterAll(() => GlobalRegistrator.unregister());

/** 検索に当たった色を付けた文字を、painted に集める。 */
function recorder(): {readonly highlighter: Highlighter; readonly painted: string[]} {
	const painted: string[] = [];
	return {painted, highlighter: {paint: (kind, text, start, end) => void (kind === "match" && painted.push(text.data.slice(start, end))), clear: () => {}}};
}

test("字下げを除いて見せる行でも、当たった文字に色を付ける", () => {
	const {highlighter, painted} = recorder();
	const line = matchedLine({number: 3, text: "    行ｊを足す "}, ["行j", "    行", "    "], highlighter);
	expect(line.textContent).toBe("行ｊを足す");
	expect(painted).toEqual(["行ｊ", "行"]);
});
