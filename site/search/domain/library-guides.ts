/** クラスの一覧の1項目。リンクの先は、説明ページか、説明のある表。 */
const ENTRY = /<a class="name" href="([^"]*)"><code>([^<]*)<\/code>/g;

/** Java のライブラリのサイトにある、クラスの一覧のページ（HTML）から、クラスの名前と説明の場所を読む。 */
export function readGuides(page: string): ReadonlyMap<string, string> {
	const guides = new Map([...page.matchAll(ENTRY)].map(([, href = "", name = ""]) => [name, href]));
	if (guides.size === 0) throw new Error("Java のライブラリのサイトの一覧から、クラスを読み取れません");
	return guides;
}
