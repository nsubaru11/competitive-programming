/** 名前と、その件数。 */
export type NameCount = {readonly name: string; readonly count: number};

/** 名前ごとの件数を、最初に出てきた順に並べる。 */
export function countNames(names: readonly string[]): readonly NameCount[] {
	const counts = new Map<string, number>();
	for (const name of names) counts.set(name, (counts.get(name) ?? 0) + 1);
	return [...counts].map(([name, count]) => ({name, count}));
}
