import type {Conditions} from "../domain/conditions";
import type {NameCount} from "../domain/counts";
import {libraryQuery} from "../domain/query";
import {h} from "./dom";
import {hashOf} from "./location";

/** 最初に並べる、ライブラリのクラスの数。 */
const LIBRARIES = 12;

/** 件数を付けたリンクを並べる。limit を超えた分は、ボタンを押すと出す。 */
function linkList(title: string, counts: readonly NameCount[], conditionsOf: (name: string) => Partial<Conditions>, limit = counts.length): HTMLElement {
	const links = counts.map(({name, count}) => h("a", {href: hashOf(conditionsOf(name))}, `${name} `, h("small", {}, count.toLocaleString())));
	const list = h("p", {class: "chips"}, ...links.slice(0, limit));
	if (links.length > limit) {
		const more = h("button", {type: "button"}, "すべて表示");
		more.addEventListener("click", () => list.replaceChildren(...links));
		list.append(more);
	}
	return h("section", {}, h("h2", {}, title), list);
}

/** まだ何も探していないときに見せる、コンテストとライブラリの一覧。押すと、その条件で探す。 */
export function createShortcuts(groups: readonly NameCount[], libraries: readonly NameCount[]): HTMLElement {
	return h("div", {class: "shortcuts"},
		linkList("コンテストから探す", groups, group => ({group})),
		linkList("使ったライブラリから探す", libraries.toSorted((a, b) => b.count - a.count), name => ({query: libraryQuery(name)}), LIBRARIES));
}
