/** 検索の言葉。kind は、どこを探すか。 */
export type Term = {
	/** problem は問題の記号、library は使ったライブラリのクラス、text は名前とコード。 */
	readonly kind: "problem" | "library" | "text";
	readonly text: string;
	/** 当たった解答を、結果から除くか。 */
	readonly isExcluded: boolean;
};

const LIBRARY = "lib:";
/** 空白で区切った言葉か、" で囲んだ言葉。前の - は、除くことを表す。コードを探せるように、-1 や -> の - は言葉に含める。 */
const TERM = /(?<minus>-(?=[\p{L}"]))?(?:"(?<phrase>[^"]*)(?<close>"|$)|(?<word>\S+))/gu;

/** 大文字と小文字、全角と半角の違いをなくす。 */
export function normalize(text: string): string {
	return text.normalize("NFKC").toLowerCase();
}

function wordTerm(word: string): Omit<Term, "isExcluded"> {
	if (word.startsWith(LIBRARY) && word.length > LIBRARY.length) return {kind: "library", text: word.slice(LIBRARY.length)};
	// abc450 e の e で、e を含むすべての解答が当たらないようにする
	return {kind: /^[a-z]$/.test(word) ? "problem" : "text", text: word};
}

/** 入力を言葉に分ける。" で囲んだ言葉は、空白や記号も含めて、そのまま探す。閉じていない " は、最後まで続くとみなす。 */
export function parseQuery(query: string): readonly Term[] {
	return [...normalize(query).matchAll(TERM)]
		.map(({groups}) => groups!)
		// 囲んだ空白は探す。閉じていない " の後ろが空白だけなら、まだ入力していないとみなす
		.filter(({phrase, close}) => phrase !== "" && (close === '"' || phrase?.trim() !== ""))
		.map(({minus, phrase, word}): Term => ({...phrase === undefined ? wordTerm(word!) : {kind: "text", text: phrase}, isExcluded: minus !== undefined}));
}

/** 使ったライブラリのクラスで探す入力。 */
export function libraryQuery(name: string): string {
	return LIBRARY + name;
}

/** 空白を含む言葉を、そのまま探す入力。 */
export function phraseQuery(phrase: string): string {
	return `"${phrase}"`;
}
