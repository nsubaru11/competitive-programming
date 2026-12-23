import {h} from "./dom";
import {hashOf} from "./location";

/** 入力の例と、当たる解答。例は、押すとそのまま試せる。 */
const EXAMPLES = [
	["abc450 e", "ABC450 の E 問題"],
	["dijkstra", "名前かコードに dijkstra を含む解答"],
	['"int[] dp"', "int[] dp を、空白も含めてそのまま含む解答"],
	["lib:UnionFind", "ライブラリの UnionFind を使った解答"],
	["gcd -lib:MathUtils", "gcd を含む解答から、MathUtils を使ったものを除いた解答"],
] as const;

/** 例を試すリンク。 */
function exampleLink(query: string, onTry: () => void): HTMLElement {
	const link = h("a", {href: hashOf({query})}, h("code", {}, query));
	link.addEventListener("click", onTry);
	return link;
}

/** 検索の書き方の説明。onTry は、例を試すときに呼ぶ。 */
export function queryGuide(onTry: () => void): HTMLElement {
	return h("div", {class: "guide", id: "query-guide"},
		h("p", {}, "空白で区切ると、すべてに当たる解答を探します。大文字と小文字、全角と半角は区別しません。"),
		h("dl", {}, ...EXAMPLES.flatMap(([query, meaning]) => [
			h("dt", {}, exampleLink(query, onTry)),
			h("dd", {}, meaning),
		])));
}
