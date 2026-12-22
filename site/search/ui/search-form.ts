import type {Conditions} from "../domain/conditions";
import type {NameCount} from "../domain/counts";
import {h} from "./dom";

export interface SearchForm {
	readonly element: HTMLFormElement;
	readonly conditions: Conditions;
	/** 絞り込みの選択肢を入れる。 */
	offer(groups: readonly NameCount[], languages: readonly NameCount[]): void;
	fill(conditions: Conditions): void;
}

function createSelect(label: string, all: string): HTMLSelectElement {
	return h("select", {"aria-label": label}, h("option", {value: ""}, all));
}

function optionsOf(counts: readonly NameCount[]): readonly HTMLOptionElement[] {
	return counts.map(({name, count}) => h("option", {value: name}, `${name}（${count.toLocaleString()}）`));
}

/** 検索の入力欄と、絞り込みの選択欄。onChange は、入力するたびに呼ぶ。 */
export function createSearchForm(onChange: () => void): SearchForm {
	const query = h("input", {type: "search", id: "query", placeholder: "abc450 e、UnionFind、dijkstra など", autocomplete: "off", autocapitalize: "off", spellcheck: "false", enterkeyhint: "search"});
	const group = createSelect("コンテスト", "すべてのコンテスト");
	const language = createSelect("言語", "すべての言語");
	const element = h("form", {class: "search", role: "search"}, h("label", {for: "query"}, "解答を探す"), query, h("div", {class: "filters"}, group, language));
	query.addEventListener("input", onChange);
	group.addEventListener("change", onChange);
	language.addEventListener("change", onChange);
	element.addEventListener("submit", event => {
		event.preventDefault();
		// スマートフォンの画面のキーボードを閉じ、結果が見えるようにする
		query.blur();
	});
	return {
		element,
		get conditions() {
			return {query: query.value, group: group.value, language: language.value};
		},
		offer: (groups, languages) => {
			group.append(...optionsOf(groups));
			language.append(...optionsOf(languages));
		},
		fill: conditions => {
			query.value = conditions.query;
			group.value = conditions.group;
			language.value = conditions.language;
		},
	};
}
