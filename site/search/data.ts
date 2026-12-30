// サイトを作るときに Bun で動き、検索の画面が読むデータを作る。
import {join} from "node:path";
import {readConfig} from "../../tools/site/generator/config";
import {buildSite} from "../../tools/site/generator/site";
import {readIndex} from "./domain/index-reader";
import {readGuides} from "./domain/library-guides";
import type {SearchData} from "./domain/solution";

/** scripts/build-solution-index.py が作った索引。 */
const INDEX = "out/solution-index.json";
/** Java のライブラリと、そのサイトにあるクラスの一覧のページ。 */
const LIBRARY = "library/java";
const CLASSES = "classes/index.html";

/** Java のライブラリのサイトを手元で作り、クラスの名前と説明の URL を読む。 */
async function buildGuides(root: string): Promise<ReadonlyMap<string, string>> {
	const library = join(root, LIBRARY);
	const {info} = await readConfig(join(library, "site/data"));
	const {files, problems} = await buildSite(library);
	// 開けない説明へのリンクを、検索の画面に載せない
	if (problems.length > 0) throw new Error(`${LIBRARY} のサイトに直すところがあります\n${problems.join("\n")}`);
	return new Map([...readGuides(String(files.get(CLASSES)))].map(([name, href]) => [name, new URL(href, info.url).href]));
}

/** 作るのに1秒近くかかるので、手元で表示している間は使い回す。 */
let guides: Promise<ReadonlyMap<string, string>> | undefined;

/** root は、リポジトリのルート。 */
export async function readData(root: string): Promise<SearchData> {
	const file = Bun.file(join(root, INDEX));
	if (!await file.exists()) throw new Error(`${INDEX} がありません。先に python scripts/build-solution-index.py を実行してください`);
	const index = readIndex(await file.json());
	const used = new Set(index.solutions.flatMap(({libraries}) => libraries));
	guides ??= buildGuides(root);
	return {...index, guides: Object.fromEntries([...await guides].filter(([name]) => used.has(name)))};
}
