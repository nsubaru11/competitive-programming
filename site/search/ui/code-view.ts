import {tokensOf} from "../domain/tokens";
import {h} from "./dom";
import type {Highlighter} from "./highlighter";

/** 言葉が出てくる場所を目立たせる。words は、domain/query.ts の normalize でそろえてあるものとする。 */
function paintWords(node: Text, words: readonly string[], highlighter: Highlighter): void {
	const text = node.data.toLowerCase();
	// 小文字にすると長さが変わる文字があると、位置がずれるので付けない
	if (text.length !== node.length) return;
	for (const word of words) {
		for (let i = text.indexOf(word); i >= 0; i = text.indexOf(word, i + word.length)) highlighter.paint("match", node, i, i + word.length);
	}
}

/** 検索に当たった行。 */
export function matchedLine(line: string, words: readonly string[], highlighter: Highlighter): HTMLElement {
	const node = document.createTextNode(line);
	paintWords(node, words, highlighter);
	return h("code", {class: "hit"}, node);
}

/** コードを、色を付けて表示する。 */
export function codeView(code: string, language: string, words: readonly string[], highlighter: Highlighter): HTMLElement {
	const node = document.createTextNode(code.replace(/^\n+/, "").trimEnd());
	for (const {kind, start, end} of tokensOf(node.data, language)) highlighter.paint(kind, node, start, end);
	paintWords(node, words, highlighter);
	return h("pre", {}, h("code", {}, node));
}
