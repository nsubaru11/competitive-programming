import {afterAll, beforeAll, expect, test} from "bun:test";
import {GlobalRegistrator} from "../../../tools/site/node_modules/@happy-dom/global-registrator";
import type {Highlighter} from "../ui/highlighter";
import {solutionBody} from "../ui/solution-body";
import {solutionOf} from "./solution";

beforeAll(() => GlobalRegistrator.register());
afterAll(() => GlobalRegistrator.unregister());

/** 検索に当たった色を付けた文字を、painted に集める。 */
function recorder(): {readonly highlighter: Highlighter; readonly painted: string[]} {
	const painted: string[] = [];
	return {painted, highlighter: {paint: (kind, text, start, end) => void (kind === "match" && painted.push(text.data.slice(start, end))), clear: () => {}}};
}

test("コードごとに違う操作の読み上げに、別の解答の名前と言語を添える", () => {
	const solution = solutionOf({variant: "2"});
	const body = solutionBody(solution, {words: [], data: {shared: [], solutions: [solution], guides: {}}, highlighter: recorder().highlighter});
	expect([...body.querySelectorAll(".button")].map(({textContent}) => textContent)).toEqual([
		"問題を開く（ABC450 E）", "解説を開く（ABC450 E）", "GitHub で開く（ABC450 E_2、Java）", "コードをコピー（ABC450 E_2、Java）",
	]);
});

test("畳んだ共通部分を開くと、当たった文字に色を付ける", () => {
	const {highlighter, painted} = recorder();
	const solution = solutionOf({code: ["int a;\n", 0]});
	const body = solutionBody(solution, {words: ["gcd"], data: {shared: ["// region Utils\nint gcd;\n"], solutions: [solution], guides: {}}, highlighter});
	const shared = body.querySelector("details")!;
	expect([shared.open, painted]).toEqual([false, []]);
	shared.dispatchEvent(new Event("toggle"));
	expect(painted).toEqual(["gcd"]);
});
