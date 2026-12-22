// サイトを作るときに Bun で動き、scripts/build-solution-index.py が作った索引を、ページから読めるファイルにする。
import {join} from "node:path";
import {readIndex} from "./domain/index-reader";
import type {SolutionIndex} from "./domain/solution";

const INDEX = "out/solution-index.json";

/** root は、リポジトリのルート。 */
export async function readData(root: string): Promise<SolutionIndex> {
	const file = Bun.file(join(root, INDEX));
	if (!await file.exists()) throw new Error(`${INDEX} がありません。先に python scripts/build-solution-index.py を実行してください`);
	return readIndex(await file.json());
}
