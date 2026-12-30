import {normalize} from "./query";

/** 言葉が当たった範囲。元の文字での位置で表す。 */
export type Match = {readonly start: number; readonly end: number};

/** そろえた文字での位置を、元の文字での位置に直す関数を返す。 */
function positionsIn(line: string, normalized: string): (match: Match) => Match {
	if (normalized === line.toLowerCase() && normalized.length === line.length) return match => match;
	// lengths[i] は、先頭から i 文字をそろえた長さ。濁点のように前の文字と1つになる文字があるので、1文字ずつではそろえない
	const lengths = Array.from({length: line.length + 1}, (_, i) => normalize(line.slice(0, i)).length);
	// 1文字が何文字かに分かれるときは、一部に当たっただけでも、その1文字の全体を範囲にする
	return ({start, end}) => ({
		start: lengths.findLastIndex(length => length <= start),
		end: lengths.findLastIndex(length => length <= Math.max(end, lengths.find(reached => reached >= end)!)),
	});
}

/** words のどれかが当たった範囲を、行ごとに探す。words は normalize でそろえてあるものとする。 */
export function matchesOf(text: string, words: readonly string[]): readonly Match[] {
	let next = 0;
	return text.split("\n").flatMap(line => {
		const first = next;
		next += line.length + 1;
		const normalized = normalize(line);
		const found = words.flatMap(word => {
			const matches: Match[] = [];
			for (let i = normalized.indexOf(word); i >= 0; i = normalized.indexOf(word, i + word.length)) matches.push({start: i, end: i + word.length});
			return matches;
		});
		return found.length === 0 ? [] : found.map(positionsIn(line, normalized)).map(({start, end}) => ({start: first + start, end: first + end}));
	});
}
