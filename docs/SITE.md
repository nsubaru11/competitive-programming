# サイト

解答を検索するサイト（<https://nsubaru11.github.io/competitive-programming/>）の作り、手元での表示、検査、公開をまとめる。この形にした理由は [DECISIONS.md](DECISIONS.md) の R-05 にある。

## 構成

| 場所                                                         | 内容                                                                            |
|--------------------------------------------------------------|---------------------------------------------------------------------------------|
| `scripts/build-solution-index.py`、`scripts/solution_index/` | 検索の索引を作る処理                                                            |
| `site/data/`                                                 | サイトの名前、リンク、トップページの文章                                        |
| `site/search/`                                               | 検索の画面（検索の決まりは `domain/`、画面の部品は `ui/`）                      |
| `tools/site/`                                                | ページの枠、配色、ページを作る処理（submodule。ほかのリポジトリのサイトと共通） |
| `.github/workflows/pages.yml`                                | 公開の workflow                                                                 |

サイトは次の順に作る。

1. `build-solution-index.py` が、Git で管理している解答と AtCoder Problems の一覧から、索引（`out/solution-index.json`）を作る。
2. `tools/site` の処理が、`site/data/` と `site/search/` からページを作る。検索の画面が読むデータは `site/search/data.ts` が作り、索引の形を確かめて、使ったライブラリの説明の URL を足す。
3. ブラウザがデータを1回だけ読み、その中を検索する。検索した言葉は、どこにも送らない。

説明の URL は、submodule の `library/java` のサイトを作り、そのクラスの一覧から読む。Java のサイトにリンク切れなどがあるときと、一覧に読み取れない項目があるときは、サイト作りを失敗させる。一覧に無いクラスには、リンクを付けない。Java のライブラリで説明の場所が変わったときは、`library/java` の参照を更新して公開するまで、古い場所へのリンクが残る。

## 手元での表示

submodule を取得し、`tools` で `bun install` を実行しておく（[最初にすること](REPOSITORY_MANAGEMENT.md#最初にすること)）。コマンドは、どれも本体のルートで実行する。

1. 索引を作る。解答か索引の処理を変えたときは、作り直す。

    ```powershell
    python scripts/build-solution-index.py
    ```

2. サイトを `http://localhost:4173/competitive-programming/` に表示する。`site/` の変更は、ページを再読み込みすると反映される。

    ```powershell
    bun tools/site/dev.ts --root .
    ```

`library/java` の文書、`site/search/data.ts`、`site/data/site.yaml` の `url` を変えたときは、起動し直す。ライブラリの説明の一覧と URL の先頭は、起動してから最初に読んだものを使い続けるため。

スマートフォンで見る方法など、共通の処理の使い方は [tools のサイトの開発](../tools/site/DEVELOPMENT.md)にある。

## 検査

| コマンド                                                | 確かめること                                                     |
|---------------------------------------------------------|------------------------------------------------------------------|
| `python -m unittest discover -s scripts -p "test_*.py"` | 索引を作る処理                                                   |
| `bun test site/search`                                  | 検索の決まり、URL の読み書き、クラスの一覧の読み取り、画面の操作 |
| `bun run --cwd tools/site tsc -b ../../site`            | 画面のコードの型                                                 |
| `bun tools/site/build.ts --root .`                      | ページを作れること、リンク切れ、索引の形                         |

索引を作る処理を変えたときは、検査の前に `python scripts/build-solution-index.py` で索引を作り直す。サイトは今ある索引を読むので、作り直さないと、変更前の索引で成功する。

画面の見た目、コードの表示、実際のクリップボードへのコピーは、テストで確かめていない。変えたときは、PC とスマートフォンの幅、明るい配色と暗い配色をブラウザで見る。

## 索引の決まり

- 対象は、Git で管理しているファイルのうち、`<サイト>/…/<コンテスト>/src/<言語>/` にある解答だけ。手元にだけある解答は入らない。
- 言語は、フォルダではなく、ファイルの拡張子（`.java`、`.cpp`、`.py`）で決める。
- コンテストと問題の名前は、フォルダとファイルの名前から決める。`C_2` は、C 問題の別の解答とみなす。
- AtCoder の題名、難易度、問題と解説の URL は、AtCoder Problems の一覧から引く。載っていないコンテストには付けない。新しいコンテストは、一覧に載った後の公開で付く。
- 難易度は、AtCoder Problems の画面と同じ値にする。400 より低い値は、負にならないように直す。AHC には付けない。
- 解いた日は、題に `Solved` か `Resolved` を含むコミットで、そのファイルを足した日（大文字と小文字は区別しない）。名前を変えたファイルにも引き継ぐ。ほかの題で足した解答の日付は、不明とする。
- 解いた日を調べるために、Git の履歴をすべて使う。途中までしか取得していなければ、索引作りは失敗する。
- テンプレートが `region` と `endregion` のコメントで囲んだ部分は、どの解答にもある共通部分とみなす。検索の対象から外し、画面では畳む。先頭に並ぶ `import` なども、6行以上あれば画面では畳むが、検索の対象には残す。
- コードの行番号は、元のファイルと同じにする。畳んだ部分の行は、番号が飛ぶ。番号は CSS で表示し、選択、コピー、ページ内の検索には入れない。
- 使ったライブラリは、`import` したパッケージのクラスのうち、コードに名前が出てくるもの。入出力（`lib.io`）は含めない。

## 検索の決まり

- 空白で区切った言葉をすべて含む解答を探す。大文字と小文字、全角と半角は区別しない。
- 英字1文字は、問題の記号とみなす（`abc450 e`）。
- `"` で囲んだ言葉は、空白や記号も含めて、そのまま探す（`"int[] dp"`）。
- `lib:` を付けると、使ったライブラリのクラスを探す（`lib:UnionFind`）。
- `-` を付けると、その言葉に当たった解答を除く（`gcd -lib:MathUtils`、`-"int[] dp"`）。数字やほかの記号が続く `-` は、コードの一部とみなして、そのまま探す（`-1`、`->`）。
- 標準の並び順では、言葉がすべて名前（コンテスト、問題、題名、言語、ライブラリ）に当たった解答を、コードを含めて当たった解答より先に並べる。
- 並べ替えたときは、難易度や解いた日が分からない解答を最後に並べる。同じ日に解いた解答は、難しいものを先に並べる。
- 条件は URL の `#` の後ろに書くので、URL を開くと同じ結果になる。公開した URL が使えなくならないように、条件の名前（`site/search/ui/location.ts`）は変えない。コンテストの種類は、画面に出す名前（`scripts/solution_index/naming.py` の `group`）がそのまま値になるので、この名前も変えない。

## 画面の決まり

- 条件があるときは、結果が短くても下の内容が動かないように、画面1つ分の場所を空ける。0件でも縮めない。

## 変え方

| 変えるもの                   | 場所                                                                                                                          |
|------------------------------|-------------------------------------------------------------------------------------------------------------------------------|
| トップページの文章とリンク   | `site/data/`                                                                                                                  |
| ジャッジサイトの名前の付け方 | `scripts/solution_index/naming.py` の `SolutionNames`（足すまでは、フォルダとファイルの名前がそのまま出る）                   |
| 解答の言語                   | `scripts/solution_index/index.py` の `LANGUAGES` と `SOLUTION`、色付けは `site/search/domain/tokens.ts`                       |
| 絞り込みの条件               | `site/search/domain/` の `conditions.ts` と `search.ts`（画面で直す場所は、型検査が知らせる）                                 |
| 並べ方                       | `site/search/domain/order.ts` の `ORDERS`                                                                                     |
| 検索の書き方                 | `site/search/domain/query.ts`（画面の説明と例は `site/search/ui/query-guide.ts`）                                             |
| ライブラリの説明へのリンク   | `site/search/data.ts` と `site/search/domain/library-guides.ts`（`tools` がクラスの一覧の HTML を変えたら、読み方を合わせる） |
| ページの枠と配色             | `tools/site/`（`tools` を公開してから、本体の submodule の参照を更新する）                                                    |

`site/` の TypeScript は、[tools の書き方](../tools/docs/DEVELOPMENT.md#typescript)に合わせる。エラーの文言だけは、`scripts/` と同じく日本語で書く。

定期的な取得、ほかのサイトからの取得、ブラウザへの保存を足すときは、[tools の「複数タブでの処理」](../tools/docs/DEVELOPMENT.md#複数タブでの処理)に従う。

## 公開

[pages.yml](../.github/workflows/pages.yml) が、検査とサイト作りを行い、`main` ではすべて成功したときだけ公開する。

| 始まるとき                                 | 検査とサイト作り | 公開                        |
|--------------------------------------------|------------------|-----------------------------|
| `main` への push（対象のファイルの変更）   | する             | する                        |
| PR の作成と更新（対象のファイルの変更）    | する             | しない                      |
| GitHub の Actions の画面からの手動での実行 | する             | `main` を選んだときだけする |

対象のファイルは、解答、`site/`、索引を作る処理、submodule（`tools` と `library/java`）の参照、`pages.yml`。`main` ではないブランチは、PR を開かずに push しただけでは、検査が始まらない。PR を開くか、手動で実行する。

失敗したときは、前に公開したサイトが残る。AtCoder Problems を読めなかったときも失敗するので、時間を置いて、Actions の画面から実行し直す。

GitHub の設定は、次のとおり。

- Settings → Pages の Source を「GitHub Actions」にする。
- Settings → Environments の `github-pages` は、`main` からだけ公開できるようにする。
