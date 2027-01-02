import type {Token} from "../domain/tokens";

export type HighlightKind = Token["kind"] | "match";

/** 文字の範囲に色を付ける。文字を要素に分けないので、長いコードでも軽く、選択やコピーの邪魔にもならない。 */
export interface Highlighter {
	paint(kind: HighlightKind, text: Text, start: number, end: number): void;

	/** この Highlighter で付けた色を、すべて消す。 */
	clear(): void;
}

/** 種類ごとの、色を付ける範囲の集まり。ページに1つずつ登録する。色は、style.css の ::highlight() で決める。 */
function highlightOf(kind: HighlightKind): Highlight {
	const known = CSS.highlights.get(kind);
	if (known) return known;
	const highlight = new Highlight();
	// 予約語などの色より、検索に当たった範囲の色を優先する
	highlight.priority = kind === "match" ? 1 : 0;
	CSS.highlights.set(kind, highlight);
	return highlight;
}

export function createHighlighter(): Highlighter {
	// CSS Custom Highlight API に対応していないブラウザでは、色を付けずに表示する
	if (typeof Highlight === "undefined") return {paint: () => {}, clear: () => {}};
	const painted: {readonly highlight: Highlight; readonly range: StaticRange}[] = [];
	return {
		paint: (kind, text, startOffset, endOffset) => {
			const highlight = highlightOf(kind);
			const range = new StaticRange({startContainer: text, startOffset, endContainer: text, endOffset});
			highlight.add(range);
			painted.push({highlight, range});
		},
		clear: () => {
			for (const {highlight, range} of painted.splice(0)) highlight.delete(range);
		},
	};
}
