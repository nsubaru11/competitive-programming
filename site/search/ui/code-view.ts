import {lineCount, type CodeBlock, type CodeLine} from "../domain/code";
import {matchesOf} from "../domain/matches";
import {tokensOf} from "../domain/tokens";
import {h} from "./dom";
import type {Highlighter} from "./highlighter";

/** 言葉が出てくる場所を目立たせる。words は、domain/query.ts の normalize でそろえてあるものとする。 */
function paintWords(node: Text, words: readonly string[], highlighter: Highlighter): void {
	for (const {start, end} of matchesOf(node.data, words)) highlighter.paint("match", node, start, end);
}

/** 検索に当たった行。前後の空白は見せない。 */
export function matchedLine({number, text}: CodeLine, words: readonly string[], highlighter: Highlighter): HTMLElement {
	const node = document.createTextNode(text.trim());
	const indent = text.length - text.trimStart().length;
	for (const match of matchesOf(text, words)) {
		const start = Math.max(match.start - indent, 0);
		const end = Math.min(match.end - indent, node.length);
		if (start < end) highlighter.paint("match", node, start, end);
	}
	return h("code", {class: "hit", "data-lines": String(number)}, node);
}

/** コードを、色と行番号を付けて表示する。行番号は CSS で出すので、選択、コピー、ページ内の検索には入らない。 */
export function codeView({text, firstLine}: CodeBlock, language: string, words: readonly string[], highlighter: Highlighter): HTMLElement {
	const blanks = /^\n*/.exec(text)![0].length;
	const node = document.createTextNode(text.slice(blanks).trimEnd());
	for (const {kind, start, end} of tokensOf(node.data, language)) highlighter.paint(kind, node, start, end);
	paintWords(node, words, highlighter);
	const numbers = Array.from({length: lineCount(node.data)}, (_, i) => firstLine + blanks + i);
	return h("pre", {"data-lines": numbers.join("\n")}, h("code", {}, node));
}
