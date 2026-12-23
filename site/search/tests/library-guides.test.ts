import {expect, test} from "bun:test";
import {readGuides} from "../domain/library-guides";

test("クラスの一覧のページから、名前と説明の場所を読む", () => {
	const page = `<ul class="entries">
<li><a class="name" href="/lib/ds/unionfind/UnionFindGuide/"><code>UnionFind</code></a><span>連結判定</span><a class="source" href="https://example.com/UnionFind.java">ソース</a></li>
<li><a class="name" href="/lib/graph/tree/#クラス一覧"><code>LinkCutTree</code>（実装予定）</a><span>動的な森</span><a class="source" href="https://example.com/LinkCutTree.java">ソース</a></li>
</ul>`;
	expect([...readGuides(page)]).toEqual([
		["UnionFind", "/lib/ds/unionfind/UnionFindGuide/"],
		["LinkCutTree", "/lib/graph/tree/#クラス一覧"],
	]);
});

test("クラスを1つも読めなければ、エラーにする", () => {
	expect(() => readGuides("<h1>クラス一覧</h1>")).toThrow("クラスを読み取れません");
});
