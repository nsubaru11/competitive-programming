import {isEmpty, type Conditions} from "./domain/conditions";
import {countNames} from "./domain/counts";
import {parseQuery} from "./domain/query";
import {entryOf, search} from "./domain/search";
import type {SolutionIndex} from "./domain/solution";
import {h} from "./ui/dom";
import {conditionsFrom, hashOf} from "./ui/location";
import {createResults} from "./ui/results";
import {createSearchForm} from "./ui/search-form";
import {createShortcuts} from "./ui/shortcuts";

/** 入力が止まってから、URL を書き換えるまでの時間（ミリ秒）。Safari は、短い間に何度も書き換えるとエラーにする。 */
const URL_DELAY = 300;

const app = document.querySelector("#app")!;
const status = h("p", {class: "status", role: "status"}, "解答を読み込んでいます…");
let onInput = (): void => {};
const form = createSearchForm(() => onInput());
const linked: Conditions = conditionsFrom(location.hash) ?? {query: "", group: "", language: ""};

/** サイトを作るときに data.ts が用意した索引を読む。URL は、このスクリプトを読み込む要素に書いてある。 */
async function loadIndex(): Promise<SolutionIndex> {
	const response = await fetch(document.querySelector<HTMLScriptElement>("script[data-json]")!.dataset.json!);
	if (!response.ok) throw new Error(`HTTP ${response.status}`);
	return await response.json() as SolutionIndex;
}

/** 読み込んだ索引で、検索できるようにする。 */
function start({shared, solutions}: SolutionIndex): void {
	const entries = solutions.map(entryOf);
	const groups = countNames(solutions.map(({group}) => group));
	const shortcuts = createShortcuts(groups, countNames(solutions.flatMap(({libraries}) => libraries)));
	const results = createResults(shared);

	const render = (): void => {
		const conditions = form.conditions;
		const isStart = isEmpty(conditions);
		const found = isStart ? [] : search(entries, conditions);
		results.show(found, parseQuery(conditions.query));
		shortcuts.hidden = !isStart;
		if (isStart) status.textContent = `${solutions.length.toLocaleString()}件の解答`;
		else status.textContent = found.length === 0 ? "見つかりませんでした。" : `${found.length.toLocaleString()}件`;
	};

	let timer = 0;
	onInput = () => {
		render();
		clearTimeout(timer);
		timer = setTimeout(() => history.replaceState(null, "", hashOf(form.conditions) || location.pathname), URL_DELAY);
	};
	addEventListener("hashchange", () => {
		const conditions = conditionsFrom(location.hash);
		if (!conditions) return;
		clearTimeout(timer);
		form.fill(conditions);
		render();
	});

	form.offer(groups, countNames(solutions.map(({language}) => language)));
	// 読み込んでいる間に入力した言葉を残す
	form.fill({...linked, query: form.conditions.query});
	app.append(shortcuts, results.element);
	render();
}

form.fill(linked);
app.replaceChildren(form.element, status);
try {
	start(await loadIndex());
} catch (error) {
	status.classList.add("error");
	status.textContent = `解答を読み込めませんでした。ページを再読み込みしてください。（${error instanceof Error ? error.message : String(error)}）`;
}
