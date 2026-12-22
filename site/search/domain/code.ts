import {normalize} from "./query";
import type {CodePart, Solution} from "./solution";

/** 画面に並べる、コードのひとまとまり。 */
export type CodeBlock = {
	readonly text: string;
	/** テンプレートの共通部分か。 */
	readonly isShared: boolean;
};

/** 自分で書いた部分だけをつなぐ。 */
export function ownCode({code}: Solution): string {
	return code.filter(part => typeof part === "string").join("");
}

/** コードを、自分で書いた部分と共通部分に分けて並べる。続いている共通部分は、1つにまとめる。 */
export function blocksOf(code: readonly CodePart[], shared: readonly string[]): readonly CodeBlock[] {
	const blocks: {text: string; readonly isShared: boolean}[] = [];
	for (const part of code) {
		const block = typeof part === "string" ? {text: part, isShared: false} : {text: shared[part] ?? "", isShared: true};
		const last = blocks.at(-1);
		if (last?.isShared && block.isShared) last.text += block.text;
		else blocks.push(block);
	}
	return blocks;
}

/** words のどれかを含む行を、先頭から limit 行まで選ぶ。words は normalize でそろえてあるものとする。 */
export function linesWith(words: readonly string[], code: string, limit: number): readonly string[] {
	return code.split("\n").filter(line => words.some(word => normalize(line).includes(word))).slice(0, limit).map(line => line.trim());
}
