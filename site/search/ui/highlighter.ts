import type {Token} from "../domain/tokens";

export type HighlightKind = Token["kind"] | "match";

/** 文字の範囲に色を付ける。文字を要素に分けないので、長いコードでも軽く、選択やコピーの邪魔にもならない。 */
export interface Highlighter {
	paint(kind: HighlightKind, text: Text, start: number, end: number): void;
	/** 付けた色を、すべて消す。 */
	clear(): void;
}

/** 色は、style.css の ::highlight() で決める。 */
export function createHighlighter(): Highlighter {
	// CSS Custom Highlight API に対応していないブラウザでは、色を付けずに表示する
	if (typeof Highlight === "undefined") return {paint: () => {}, clear: () => {}};
	const highlights = new Map<HighlightKind, Highlight>();
	const highlightOf = (kind: HighlightKind): Highlight => {
		const known = highlights.get(kind);
		if (known) return known;
		const highlight = new Highlight();
		// 予約語などの色より、検索に当たった範囲の色を優先する
		highlight.priority = kind === "match" ? 1 : 0;
		highlights.set(kind, highlight);
		CSS.highlights.set(kind, highlight);
		return highlight;
	};
	return {
		paint: (kind, text, startOffset, endOffset) => {
			highlightOf(kind).add(new StaticRange({startContainer: text, startOffset, endContainer: text, endOffset}));
		},
		clear: () => highlights.forEach(highlight => highlight.clear()),
	};
}
