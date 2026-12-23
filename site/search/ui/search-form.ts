import {NO_CONDITIONS, type Conditions} from "../domain/conditions";
import {h} from "./dom";

type SelectName = Exclude<keyof Conditions, "query">;

/** 選択欄の選択肢。 */
export type Option = {readonly value: string; readonly label: string};

export interface SearchForm {
	readonly element: HTMLFormElement;
	readonly conditions: Conditions;
	/** 選択欄に、選択肢を入れる。 */
	offer(options: Readonly<Record<SelectName, readonly Option[]>>): void;
	fill(conditions: Conditions): void;
}

/** 選択欄の名前と、何も選んでいないときの表示。画面にも、この順に並べる。 */
const SELECTS: Readonly<Record<SelectName, {readonly label: string; readonly unselected: string}>> = {
	group: {label: "コンテスト", unselected: "すべてのコンテスト"},
	color: {label: "難易度", unselected: "すべての難易度"},
	language: {label: "言語", unselected: "すべての言語"},
	order: {label: "並べ替え", unselected: "標準の並び順"},
};
const NAMES = Object.keys(SELECTS) as readonly SelectName[];

/** 検索の入力欄と、絞り込みと並べ替えの選択欄。onChange は、入力するたびに呼ぶ。 */
export function createSearchForm(onChange: () => void): SearchForm {
	const query = h("input", {type: "search", id: "query", placeholder: "abc450 e、UnionFind、dijkstra など", autocomplete: "off", autocapitalize: "off", spellcheck: "false", enterkeyhint: "search"});
	const selects = NAMES.map(name => {
		const {label, unselected} = SELECTS[name];
		return {name, select: h("select", {"aria-label": label}, h("option", {value: ""}, unselected))};
	});
	const element = h("form", {class: "search", role: "search"},
		h("label", {for: "query"}, "解答を探す"), query, h("div", {class: "filters"}, ...selects.map(({select}) => select)));
	query.addEventListener("input", onChange);
	for (const {select} of selects) select.addEventListener("change", onChange);
	element.addEventListener("submit", event => {
		event.preventDefault();
		// スマートフォンの画面のキーボードを閉じ、結果が見えるようにする
		query.blur();
	});
	return {
		element,
		get conditions() {
			const conditions: Record<keyof Conditions, string> = {...NO_CONDITIONS, query: query.value};
			for (const {name, select} of selects) conditions[name] = select.value;
			return conditions;
		},
		offer: options => {
			for (const {name, select} of selects) select.append(...options[name].map(({value, label}) => h("option", {value}, label)));
		},
		fill: conditions => {
			query.value = conditions.query;
			for (const {name, select} of selects) {
				select.value = conditions[name];
				// 選択肢に無い値が URL に書いてあったら、選んでいないことにする
				if (select.selectedIndex < 0) select.selectedIndex = 0;
			}
		},
	};
}
