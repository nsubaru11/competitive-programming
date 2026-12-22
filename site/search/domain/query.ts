/** 検索の言葉。kind は、どこを探すか。 */
export type Term = {
	/** problem は問題の記号、library は使ったライブラリのクラス、text は名前とコード。 */
	readonly kind: "problem" | "library" | "text";
	readonly text: string;
};

const LIBRARY = "lib:";

/** 大文字と小文字、全角と半角の違いをなくす。 */
export function normalize(text: string): string {
	return text.normalize("NFKC").toLowerCase();
}

function termOf(text: string): Term {
	if (text.startsWith(LIBRARY) && text.length > LIBRARY.length) return {kind: "library", text: text.slice(LIBRARY.length)};
	// abc450 e の e で、e を含むすべての解答が当たらないようにする
	return {kind: /^[a-z]$/.test(text) ? "problem" : "text", text};
}

/** 入力を空白で区切る。" で囲むと、空白を含む言葉になる。閉じていない " は、最後まで続くとみなす。 */
export function parseQuery(query: string): readonly Term[] {
	return [...normalize(query).matchAll(/"([^"]*)(?:"|$)|\S+/g)]
		.map(([word, phrase]) => phrase ?? word)
		.filter(text => text.trim() !== "")
		.map(termOf);
}

/** 使ったライブラリのクラスで探す入力。 */
export function libraryQuery(name: string): string {
	return LIBRARY + name;
}
