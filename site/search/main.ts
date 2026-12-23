import {choicesOf, type Choice} from "./domain/choices";
import {isEmpty, NO_CONDITIONS} from "./domain/conditions";
import {ORDERS} from "./domain/order";
import {parseQuery} from "./domain/query";
import {entryOf, search} from "./domain/search";
import type {SolutionIndex} from "./domain/solution";
import {conditionsFrom, hashOf} from "./ui/location";
import {createSearchForm, type Option} from "./ui/search-form";
import {createSolutionList} from "./ui/solution-list";
import {createStartView} from "./ui/start-view";
import {createStatusBar} from "./ui/status-bar";

/** 入力が止まってから、URL を書き換えるまでの時間（ミリ秒）。Safari は、短い間に何度も書き換えるとエラーにする。 */
const URL_DELAY = 300;

const app = document.querySelector("#app")!;
const statusBar = createStatusBar();
let onInput = (): void => {};
const form = createSearchForm(() => onInput());
const linked = conditionsFrom(location.hash) ?? NO_CONDITIONS;

/** サイトを作るときに data.ts が用意した索引を読む。URL は、このスクリプトを読み込む要素に書いてある。 */
async function loadIndex(): Promise<SolutionIndex> {
	const response = await fetch(document.querySelector<HTMLScriptElement>("script[data-json]")!.dataset.json!);
	if (!response.ok) throw new Error(`HTTP ${response.status}`);
	return await response.json() as SolutionIndex;
}

function optionOf({value, name, count}: Choice): Option {
	return {value, label: `${name}（${count.toLocaleString()}）`};
}

/** 読み込んだ索引で、検索できるようにする。 */
function start({shared, solutions}: SolutionIndex): void {
	const entries = solutions.map(entryOf);
	const choices = choicesOf(solutions);
	const startView = createStartView(entries, shared, choices);
	const results = createSolutionList(shared);

	const render = (): void => {
		const conditions = form.conditions;
		const isStart = isEmpty(conditions);
		const found = isStart ? [] : search(entries, conditions);
		results.show(found, parseQuery(conditions.query));
		startView.hidden = !isStart;
		if (isStart) statusBar.show(`${solutions.length.toLocaleString()}件の解答`, false);
		else statusBar.show(found.length === 0 ? "見つかりませんでした。" : `${found.length.toLocaleString()}件`, true);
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
		// 下のほうのリンクで条件を変えたときも、結果の先頭から見えるようにする
		if (form.element.getBoundingClientRect().top < 0) form.element.scrollIntoView();
	});

	form.offer({
		group: choices.groups.map(optionOf),
		color: choices.colors.map(optionOf),
		language: choices.languages.map(optionOf),
		order: ORDERS.map(({id, name}) => ({value: id, label: name})),
	});
	// 読み込んでいる間に入力した言葉を残す
	form.fill({...linked, query: form.conditions.query});
	app.append(startView, results.element);
	render();
}

form.fill(linked);
statusBar.show("解答を読み込んでいます…", false);
app.replaceChildren(form.element, statusBar.element);
try {
	start(await loadIndex());
} catch (error) {
	statusBar.showError(`解答を読み込めませんでした。ページを再読み込みしてください。（${error instanceof Error ? error.message : String(error)}）`);
}
