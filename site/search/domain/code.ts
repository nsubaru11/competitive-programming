import {normalize} from "./query";
import type {CodePart, Solution} from "./solution";

/** 画面に並べる、コードのひとまとまり。 */
export type CodeBlock = {
	/** own は自分で書いた部分、imports は先頭に並ぶ import など、shared はテンプレートの共通部分。 */
	readonly kind: "own" | "imports" | "shared";
	readonly text: string;
	/** text の最初の行が、元のファイルの何行目か。 */
	readonly firstLine: number;
};

/** 元のファイルでの行番号を付けた行。 */
export type CodeLine = {readonly number: number; readonly text: string};

/** 先頭に並ぶ import など。間の空行も含める。 */
const IMPORTS = /^(?:(?:(?:import|from) |#include).*\n|[ \t]*\n)+/;
/** import などは、この行数までなら、自分で書いた部分から分けない。 */
const SHORT_IMPORTS = 5;

export function lineCount(text: string): number {
	return text.trimEnd().split("\n").length;
}

/** 先頭に並ぶ import などを取り出す。短ければ、空にする。 */
function longImports(code: string): string {
	const imports = IMPORTS.exec(code)?.[0] ?? "";
	return lineCount(imports) > SHORT_IMPORTS ? imports : "";
}

/** 自分で書いた部分だけをつなぐ。 */
export function ownCode({code}: Solution): string {
	return code.filter(part => typeof part === "string").join("");
}

/** 共通部分も含めた、元のファイルの全文。 */
export function fullCode(code: readonly CodePart[], shared: readonly string[]): string {
	return code.map(part => typeof part === "string" ? part : shared[part] ?? "").join("");
}

/** コードを、読むときに畳む部分と、畳まない部分に分けて並べる。続いている共通部分は、1つにまとめる。 */
export function blocksOf(code: readonly CodePart[], shared: readonly string[]): readonly CodeBlock[] {
	const blocks: {readonly kind: CodeBlock["kind"]; text: string; readonly firstLine: number}[] = [];
	let line = 1;
	const add = (kind: CodeBlock["kind"], text: string): void => {
		const last = blocks.at(-1);
		const isBlank = text.trim() === "";
		// 空行だけの部分は、行番号がずれないように、前のまとまりに含める
		if (last && (last.kind === kind || isBlank)) last.text += text;
		else if (!isBlank) blocks.push({kind, text, firstLine: line});
		line += text.split("\n").length - 1;
	};
	for (const [i, part] of code.entries()) {
		if (typeof part === "number") {
			add("shared", shared[part] ?? "");
		} else {
			const imports = i === 0 ? longImports(part) : "";
			add("imports", imports);
			add("own", part.slice(imports.length));
		}
	}
	return blocks;
}

/** 自分で書いた部分か共通部分の行を、元のファイルでの行番号を付けて並べる。 */
function linesOf(kind: "own" | "shared", code: readonly CodePart[], shared: readonly string[]): readonly CodeLine[] {
	let next = 1;
	return code.flatMap(part => {
		const first = next;
		const lines = (typeof part === "number" ? shared[part] ?? "" : part).split("\n");
		next += lines.length - 1;
		return (typeof part === "number") !== (kind === "shared") ? [] : lines.map((text, i) => ({number: first + i, text}));
	});
}

/** words のどれかを含む行を、limit 行まで選ぶ。自分で書いた部分の行を先に選び、足りなければ共通部分の行を足す。空白だけの行は、見せても分からないので除く。words は normalize でそろえてあるものとする。 */
export function linesWith(words: readonly string[], code: readonly CodePart[], shared: readonly string[], limit: number): readonly CodeLine[] {
	const found: CodeLine[] = [];
	for (const kind of ["own", "shared"] as const) {
		if (found.length < limit) found.push(...linesOf(kind, code, shared).filter(({text}) => text.trim() !== "" && words.some(word => normalize(text).includes(word))));
	}
	return found.slice(0, limit);
}
