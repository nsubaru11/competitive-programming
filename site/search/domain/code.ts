import {normalize} from "./query";
import type {CodePart, Solution} from "./solution";

/** 画面に並べる、コードのひとまとまり。 */
export type CodeBlock = {
	/** own は自分で書いた部分、imports は先頭に並ぶ import など、shared はテンプレートの共通部分。 */
	readonly kind: "own" | "imports" | "shared";
	readonly text: string;
};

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
	const blocks: {readonly kind: CodeBlock["kind"]; text: string}[] = [];
	const add = (kind: CodeBlock["kind"], text: string): void => {
		const last = blocks.at(-1);
		if (last?.kind === kind) last.text += text;
		else if (text.trim() !== "") blocks.push({kind, text});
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

/** words のどれかを含む行を、先頭から limit 行まで選ぶ。words は normalize でそろえてあるものとする。 */
export function linesWith(words: readonly string[], code: string, limit: number): readonly string[] {
	return code.split("\n").filter(line => words.some(word => normalize(line).includes(word))).slice(0, limit).map(line => line.trim());
}
