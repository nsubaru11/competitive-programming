import type {Choice, Choices} from "../domain/choices";
import type {Conditions} from "../domain/conditions";
import {sortBy} from "../domain/order";
import {libraryQuery} from "../domain/query";
import type {Entry} from "../domain/search";
import type {SearchData} from "../domain/solution";
import {colorMark} from "./difficulty-mark";
import {h} from "./dom";
import {hashOf} from "./location";
import {createSolutionList} from "./solution-list";

/** 最初に並べる、ライブラリのクラスの数。 */
const LIBRARIES = 12;
/** 最近解いた問題の数。 */
const RECENT = 5;

/** 押すと、その条件で探すリンク。 */
function choiceLink({name, count}: Choice, conditions: Partial<Conditions>, mark: HTMLElement | null = null): HTMLElement {
	return h("a", {href: hashOf(conditions)}, mark, `${name} `, h("small", {}, count.toLocaleString()));
}

/** 見出しを付けて、リンクを並べる。limit を超えた分は、ボタンを押すと出す。 */
function linkList(title: string, links: readonly HTMLElement[], limit = links.length): HTMLElement {
	const list = h("p", {class: "chips"}, ...links.slice(0, limit));
	if (links.length > limit) {
		const more = h("button", {type: "button"}, "すべて表示");
		more.addEventListener("click", () => {
			list.replaceChildren(...links);
			links[limit]!.focus({preventScroll: true});
		});
		list.append(more);
	}
	return h("section", {}, h("h2", {}, title), list);
}

function recentSolutions(entries: readonly Entry[], data: SearchData): HTMLElement {
	const list = createSolutionList(data);
	list.show(sortBy("new", entries).slice(0, RECENT), []);
	return h("section", {}, h("h2", {}, "最近解いた問題"), list.element, h("p", {class: "chips"}, h("a", {href: hashOf({order: "new"})}, "もっと見る")));
}

/** まだ何も探していないときの画面。探し方の入口と、最近の解答を並べる。 */
export function createStartView(entries: readonly Entry[], data: SearchData, {groups, colors, libraries}: Choices): HTMLElement {
	return h("div", {class: "start"},
		linkList("コンテストから探す", groups.map(choice => choiceLink(choice, {group: choice.value}))),
		linkList("難易度から探す", colors.map(choice => choiceLink(choice, {color: choice.value}, colorMark(choice.value)))),
		linkList("使ったライブラリから探す", libraries.map(choice => choiceLink(choice, {query: libraryQuery(choice.value)})), LIBRARIES),
		recentSolutions(entries, data));
}
