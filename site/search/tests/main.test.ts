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

const linkOf = (text: string): HTMLAnchorElement => [...document.querySelectorAll("a")].find(link => link.textContent === text)!;

/** リンクを押し、URL の変化が画面に届くまで待つ。 */
async function follow(text: string): Promise<void> {
	const moved = new Promise(resolve => addEventListener("hashchange", resolve, {once: true}));
	linkOf(text).click();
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
	expect(location.hash).toBe("#q=gcd&type=ABC");
});

test("読み込んでいる間に入力した後でリンクを押したら、リンクの条件を使う", async () => {
	const load = await open();
	enter("gcd");
	await follow("dijkstra");
	await load();
	expect([queryInput().value, location.hash]).toEqual(["dijkstra", "#q=dijkstra"]);
});

test("読み込んでいる間に入力しなければ、URL を書き換えない", async () => {
	const load = await open("#q=gcd&lang=Rust");
	await load();
	expect(location.hash).toBe("#q=gcd&lang=Rust");
});

test("URL の条件を欄に入れて検索し、選択肢に無い値は使わない", async () => {
	const load = await open("#q=gcd&type=ARC&lang=Rust&sort=new");
	await load();
	expect([queryInput().value, shownOption("コンテスト"), shownOption("言語"), shownOption("並べ替え")]).toEqual(["gcd", "ARC（1）", "言語：すべて", "並べ替え：標準"]);
	expect(statusText()).toBe("1件");
});

test("条件がある間は、読み込む前から結果の場所を空け、条件を消すとやめる", async () => {
	const isReserved = (): boolean => document.querySelector("#app")!.classList.contains("searching");
	const load = await open("#q=zzzz");
	expect(isReserved()).toBe(true);
	await load();
	expect(isReserved()).toBe(true);
	await follow("条件を消す");
	expect(isReserved()).toBe(false);
	enter("gcd");
	expect(isReserved()).toBe(true);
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

test("入力した直後に、URL と同じ条件のリンクを押しても、その条件で探す", async () => {
	const load = await open("#q=dijkstra");
	await load();
	enter("gcd");
	linkOf("dijkstra").click();
	expect([queryInput().value, statusText()]).toEqual(["dijkstra", "1件"]);
	await Bun.sleep(350);
	expect(location.hash).toBe("#q=dijkstra");
});

test("リンクをほかのタブで開いても、入力した条件を残す", async () => {
	const load = await open("#q=dijkstra");
	await load();
	enter("gcd");
	linkOf("dijkstra").dispatchEvent(new MouseEvent("click", {bubbles: true, ctrlKey: true}));
	await Bun.sleep(350);
	expect([queryInput().value, location.hash]).toEqual(["gcd", "#q=gcd"]);
});

test("条件を消すと、最初の画面に戻る", async () => {
	const load = await open("#q=zzzz");
	await load();
	expect(statusText()).toBe("見つかりませんでした。");
	await follow("条件を消す");
	expect(statusText()).toBe("3件の解答");
	expect(document.querySelector<HTMLElement>(".start")!.hidden).toBe(false);
});

/** 検索の結果の一覧。 */
const results = (): HTMLElement => document.querySelector<HTMLElement>(".solution-list")!;
/** count 件の解答がある応答。 */
const manySolutions = (count: number): Response => Response.json({...DATA, solutions: Array.from({length: count}, (_, i) => solutionOf({contest: `ABC${100 + i}`, code: ["gcd(a, b);\n"]}))});

test("操作していた要素が消えたら件数の知らせに移り、残っていれば動かさない", async () => {
	const load = await open("#q=gcd");
	await load();
	const clear = [...document.querySelectorAll("a")].find(link => link.textContent === "条件を消す")!;
	clear.focus();
	await follow("条件を消す");
	expect(document.activeElement).toBe(document.querySelector(".status"));
	queryInput().focus();
	enter("dijkstra");
	expect(document.activeElement).toBe(queryInput());
});

test("別の解答を、ファイル名と同じ名前で並べる", async () => {
	const load = await open("#q=abc450");
	await load(Response.json({...DATA, solutions: [solutionOf(), solutionOf({variant: "2"})]}));
	expect([...results().querySelectorAll(".name")].map(name => name.textContent)).toEqual(["ABC450 E", "ABC450 E_2"]);
});

test("続きを表示すると、足した最初の解答に移る", async () => {
	const load = await open("#q=gcd");
	await load(manySolutions(51));
	const more = results().querySelector<HTMLButtonElement>(".more")!;
	more.focus();
	more.click();
	expect(document.activeElement).toBe(results().querySelectorAll("summary")[50]!);
	expect(more.hidden).toBe(true);
});

test("Enter の後も、PC では入力欄に残り、画面のキーボードを使う端末では欄を離れる", async () => {
	const load = await open();
	await load();
	for (const [isTouch, remains] of [[false, true], [true, false]] as const) {
		window.matchMedia = (() => ({matches: isTouch})) as unknown as typeof window.matchMedia;
		queryInput().focus();
		queryInput().form!.requestSubmit();
		expect(document.activeElement === queryInput()).toBe(remains);
	}
});

test("コピーの成否をボタンの隣に残し、ボタンの名前は変えない", async () => {
	const load = await open("#q=dijkstra");
	await load();
	const row = results().querySelector<HTMLDetailsElement>(".solution")!;
	row.dispatchEvent(new Event("toggle"));
	const button = row.querySelector<HTMLButtonElement>("button.button")!;
	const name = button.textContent;
	expect(name).toStartWith("コードをコピー（");
	for (const [answer, message] of [[() => Promise.resolve(), "コピーしました。"], [() => Promise.reject(new Error("denied")), "コピーできませんでした。コードを選んでコピーしてください。"]] as const) {
		Object.defineProperty(navigator, "clipboard", {configurable: true, value: {writeText: answer}});
		button.click();
		await Bun.sleep(0);
		expect([button.textContent, row.querySelector(".copied")!.textContent]).toEqual([name, message]);
	}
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
