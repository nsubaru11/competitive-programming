/** コードの中で、色を付ける範囲。 */
export type Token = {
	readonly kind: "comment" | "string" | "keyword" | "number";
	readonly start: number;
	readonly end: number;
};

const words = (text: string): string => String.raw`\b(?:${text.replaceAll(" ", "|")})\b`;

const SLASH_COMMENT = String.raw`//.*|/\*[\s\S]*?\*/`;
const STRING = String.raw`"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'`;
/** C++ の 1'000 のような区切りも、数に含める。 */
const NUMBER = String.raw`\b\d(?:'?[\w.])*`;

const tokenPattern = (comment: string, keyword: string): RegExp => new RegExp(`(?<comment>${comment})|(?<string>${STRING})|(?<keyword>${keyword})|(?<number>${NUMBER})`, "gm");

/** 言語ごとの、色を付ける範囲の見つけ方。無い言語には、色を付けない。 */
const PATTERNS: ReadonlyMap<string, RegExp> = new Map([
	["Java", tokenPattern(SLASH_COMMENT, words("abstract assert boolean break byte case catch char class continue default do double else enum extends false final finally float for if implements import instanceof int interface long native new null package private protected public record return short static super switch synchronized this throw throws transient true try var void volatile while yield"))],
	["C++", tokenPattern(SLASH_COMMENT, String.raw`^[ \t]*#[ \t]*\w+|${words("auto bool break case catch char class concept const consteval constexpr continue decltype default delete do double else enum explicit extern false float for friend if inline int long mutable namespace new noexcept nullptr operator private protected public requires return short signed sizeof static static_cast struct switch template this throw true try typename union unsigned using virtual void while")}`)],
	["Python", tokenPattern("#.*", words("False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield"))],
]);

/** 色を付ける範囲を、前から順に返す。文法は解析せず、形だけで見分ける。 */
export function tokensOf(code: string, language: string): readonly Token[] {
	const pattern = PATTERNS.get(language);
	if (!pattern) return [];
	return [...code.matchAll(pattern)].map(({0: text, index, groups}) => {
		const {comment, string, keyword} = groups!;
		const kind = comment !== undefined ? "comment" : string !== undefined ? "string" : keyword !== undefined ? "keyword" : "number";
		return {kind, start: index, end: index + text.length};
	});
}
