/** クラスの一覧の1項目。リンクの先は、説明ページか、説明のある表。 */
const ENTRY = /<a class="name" href="([^"]*)"><code>([^<]*)<\/code>/g;
/** 書き方が変わって読めない項目も数えるための、項目の目印。 */
const ENTRY_MARK = /\sclass="name"/g;

/** Java のライブラリのサイトにある、クラスの一覧のページ（HTML）から、クラスの名前と説明の場所を読む。 */
export function readGuides(page: string): ReadonlyMap<string, string> {
	const entries = [...page.matchAll(ENTRY)];
	const count = [...page.matchAll(ENTRY_MARK)].length;
	if (entries.length === 0) throw new Error("Java のライブラリのサイトの一覧から、クラスを読み取れません");
	if (entries.length !== count) throw new Error(`Java のライブラリのサイトの一覧にある ${count} 件のうち、${entries.length} 件しか読み取れません`);
	return new Map(entries.map(([, href = "", name = ""]) => [name, href]));
}
