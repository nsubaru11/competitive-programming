import {afterEach, expect, test} from "bun:test";
import {GlobalRegistrator} from "../../../tools/site/node_modules/@happy-dom/global-registrator";
import type {SearchData} from "../domain/solution";
import {solutionOf} from "./solution";

const DATA: SearchData = {
	shared: [],
	solutions: [
		solutionOf({code: ["dijkstra(graph);\n"]}),
		solutionOf({contest: "ABC300", code: ["gcd(a, b);\n"]}),
		solutionOf({contest: "ARC120", group: "ARC", code: ["gcd(a, b);\n"]}),
	],
	guides: {},
};
let opened = 0;

/** 画面を開き、解答を待つところまで進める。返す関数は、解答か応答を渡し、画面に出るまで待つ。 */
async function open(hash = ""): Promise<(response?: Response) => Promise<void>> {
	GlobalRegistrator.register({url: `https://example.test/competitive-programming/${hash}`});
	document.body.innerHTML = '<div id="app"></div><script type="text/plain" data-json="data.json"></script>';
	const requested = Promise.withResolvers<void>();
	const answer = Promise.withResolvers<Response>();
	globalThis.fetch = (() => {
		requested.resolve();
		return answer.promise;
	}) as unknown as typeof fetch;
	// main.ts は読み込むと動き出すので、テストごとに名前を変えて、初めから動かす
	const shown = import(`../main.ts?${++opened}`);
	await Promise.race([requested.promise, shown]);
	return async (response = new Response(JSON.stringify(DATA))) => {
		answer.resolve(response);
		await shown;
	};
}

afterEach(() => GlobalRegistrator.unregister());

const queryInput = (): HTMLInputElement => document.querySelector<HTMLInputElement>("#query")!;
const statusText = (): string => document.querySelector(".status")!.textContent;
/** 選択欄に出ている文字。 */
const shownOption = (label: string): string | undefined => document.querySelector<HTMLSelectElement>(`select[aria-label=${label}]`)!.selectedOptions[0]?.textContent;

function enter(text: string): void {
	queryInput().value = text;
	queryInput().dispatchEvent(new Event("input"));
}

/** リンクを押し、URL の変化が画面に届くまで待つ。 */
async function follow(text: string): Promise<void> {
	const moved = new Promise(resolve => addEventListener("hashchange", resolve, {once: true}));
	[...document.querySelectorAll("a")].find(link => link.textContent === text)!.click();
	await moved;
}

test("読み込んでいる間に押した例を、読み込みの後に検索する", async () => {
	const load = await open();
	await follow("dijkstra");
	await load();
	expect(queryInput().value).toBe("dijkstra");
	expect(statusText()).toBe("1件");
});

test("読み込んでいる間に入力した言葉を、URL の条件と合わせて検索する", async () => {
	const load = await open("#type=ABC");
	enter("gcd");
	await load();
	expect(shownOption("コンテスト")).toBe("ABC（2）");
	expect(statusText()).toBe("1件");
});

test("URL の条件を欄に入れて検索し、選択肢に無い値は使わない", async () => {
	const load = await open("#q=gcd&type=ARC&lang=Rust");
	await load();
	expect([queryInput().value, shownOption("コンテスト"), shownOption("言語")]).toEqual(["gcd", "ARC（1）", "すべての言語"]);
	expect(statusText()).toBe("1件");
});

test("入力するたびに検索し、入力が止まると条件を URL に書く", async () => {
	const load = await open();
	await load();
	enter("gcd");
	expect(statusText()).toBe("2件");
	expect(location.hash).toBe("");
	await Bun.sleep(350);
	expect(location.hash).toBe("#q=gcd");
});

test("条件を消すと、最初の画面に戻る", async () => {
	const load = await open("#q=zzzz");
	await load();
	expect(statusText()).toBe("見つかりませんでした。");
	await follow("条件を消す");
	expect(statusText()).toBe("3件の解答");
	expect(document.querySelector<HTMLElement>(".start")!.hidden).toBe(false);
});

test("解答を読み込めなければ、再読み込みを勧める", async () => {
	const load = await open();
	await load(new Response("", {status: 503}));
	expect(statusText()).toBe("解答を読み込めませんでした。ページを再読み込みしてください。（HTTP 503）");
});

test("画面を作る処理の不具合は、読み込みの失敗と分けて知らせ、例外を残す", async () => {
	const load = await open();
	await expect(load(Response.json({}))).rejects.toThrow(TypeError);
	expect(statusText()).toStartWith("検索の画面を表示できませんでした。再読み込みしても続くときは、GitHub の Issue で知らせてください。（");
});
