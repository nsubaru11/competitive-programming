import {choicesOf, type Choice} from "./domain/choices";
import {isEmpty, NO_CONDITIONS, type Conditions} from "./domain/conditions";
import {ORDERS} from "./domain/order";
import {parseQuery} from "./domain/query";
import {entryOf, search} from "./domain/search";
import type {SearchData} from "./domain/solution";
import {keepFocus} from "./ui/dom";
import {conditionsFrom, hashOf} from "./ui/location";
import {createSearchForm, type Option} from "./ui/search-form";
import {createSolutionList} from "./ui/solution-list";
import {createStartView} from "./ui/start-view";
import {createStatusBar} from "./ui/status-bar";

/** 入力が止まってから、URL を書き換えるまでの時間（ミリ秒）。Safari は、短い間に何度も書き換えるとエラーにする。 */
const URL_DELAY = 300;

const app = document.querySelector<HTMLElement>("#app")!;
const statusBar = createStatusBar();
let onInput = (): void => {};
let onLink = (): void => {};
const form = createSearchForm(() => onInput());
let linked = NO_CONDITIONS;
/** 入力した条件を URL に書く予定。 */
let urlTimer = 0;

/** サイトを作るときに data.ts が用意したデータを読む。URL は、このスクリプトを読み込む要素に書いてある。 */
async function loadData(): Promise<SearchData> {
	const response = await fetch(document.querySelector<HTMLScriptElement>("script[data-json]")!.dataset.json!);
	if (!response.ok) throw new Error(`HTTP ${response.status}`);
	return await response.json() as SearchData;
}

function messageOf(error: unknown): string {
	return error instanceof Error ? error.message : String(error);
}

function optionOf({value, name, count}: Choice): Option {
	return {value, label: `${name}（${count.toLocaleString()}）`};
}

/** 結果が短くても下の内容が動かないように、条件があるときは、読み込む前から画面1つ分の場所を空ける。 */
function reserveSpace(conditions: Conditions): void {
	app.classList.toggle("searching", !isEmpty(conditions));
}

/** URL に条件があれば、入力欄に入れて探す。読み込んでいる間は選択肢がまだ無いので、linked にも残す。 */
function openLinked(): void {
	const conditions = conditionsFrom(location.hash);
	if (!conditions) return;
	linked = conditions;
	form.fill(conditions);
	reserveSpace(conditions);
	onLink();
}

/** 今の条件を URL に書く。 */
function writeUrl(): void {
	history.replaceState(null, "", hashOf(form.conditions) || location.pathname);
}

/** 条件へのリンクを押したら、入力した条件は URL に書かずに、リンクの条件で探す。 */
function chooseLink({target, ctrlKey, metaKey, shiftKey, altKey}: MouseEvent): void {
	const link = (target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
	// ほかのタブなどで開くときは、この画面の条件を変えない
	if (!link || ctrlKey || metaKey || shiftKey || altKey) return;
	clearTimeout(urlTimer);
	// 今の URL と同じリンクでは、hashchange が起きない
	if (link.href === location.href) openLinked();
}

/** 読み込んだデータで、検索できるようにする。 */
function start(data: SearchData): void {
	const {solutions} = data;
	const entries = solutions.map(entryOf);
	const choices = choicesOf(solutions);
	const startView = createStartView(entries, data, choices);
	const results = createSolutionList(data);

	const render = (): void => {
		const conditions = form.conditions;
		const isStart = isEmpty(conditions);
		const found = isStart ? [] : search(entries, conditions);
		results.show(found, parseQuery(conditions.query));
		startView.hidden = !isStart;
		reserveSpace(conditions);
		if (isStart) statusBar.show(`${solutions.length.toLocaleString()}件の解答`, false);
		else statusBar.show(found.length === 0 ? "見つかりませんでした。" : `${found.length.toLocaleString()}件`, true);
	};

	onInput = () => {
		render();
		clearTimeout(urlTimer);
		urlTimer = setTimeout(writeUrl, URL_DELAY);
	};
	onLink = () => {
		clearTimeout(urlTimer);
		keepFocus(statusBar.status, render);
		// 下のほうのリンクで条件を変えたときも、結果の先頭から見えるようにする
		if (form.element.getBoundingClientRect().top < 0) form.element.scrollIntoView();
	};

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
	if (form.conditions.query !== linked.query) writeUrl();
}

addEventListener("hashchange", openLinked);
app.addEventListener("click", chooseLink);
openLinked();
statusBar.show("解答を読み込んでいます…", false);
app.replaceChildren(form.element, statusBar.element);
const data = await loadData().catch((error: unknown) => {
	statusBar.showError(`解答を読み込めませんでした。ページを再読み込みしてください。（${messageOf(error)}）`);
	return null;
});
try {
	if (data) start(data);
} catch (error) {
	statusBar.showError(`検索の画面を表示できませんでした。再読み込みしても続くときは、GitHub の Issue で知らせてください。（${messageOf(error)}）`);
	// 読み込みの失敗と違って不具合なので、調べられるように、スタックを console に残す
	throw error;
}
