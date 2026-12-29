# 判断済みの事項

本体で作者が決めた事項と、調べて分かった事実の記録。提案の前に読み、ここにある事項は蒸し返さない。覆す根拠（新しい事実、条件の変化）があるときだけ、理由を添えて示す。`tools` の判断は [tools/docs/DECISIONS.md](../tools/docs/DECISIONS.md) にある。

項目を足すときは、ID、日付、決定、理由、再検討の条件を書く。条件が無いものは「なし」と書く。覆したときは削除せず、「撤回」と日付、理由を残す。

## ツールとバージョン

### T-01 hook と親のスクリプトは Python のままにする

- 決定：hook（`.claude/hooks/git_guard.py`）と、`scripts/` の親のスクリプトは、Python の標準ライブラリで書く（2026-12-02）。Bun に移さない。依存が必要になったら、PEP 723 のインラインのメタデータと `uv run --script` を使う。
- 理由：
    - 親は uv の Python プロジェクト（`pyproject.toml`、`uv.lock`、`.python-version`、ruff）で、既存のスクリプト5本はすべて標準ライブラリだけ。
    - Bun に移すと、親が Bun にも依存する。今、Bun は `tools` の中に閉じている。
    - hook はツールを呼ぶたびに動く。依存を読み込まない `python` の直接の呼び出しが、起動が最小になる。
- 補足：hook は PATH の `python` で動くので、プロジェクトが固定した 3.13 と違うバージョン（実際には 3.14）で動くことがある。標準ライブラリだけなので実害はない。依存が必要になったときに、uv で固定する。
- 残る課題：hook のファイルが見つからないと、Python は終了コード 2 で終わり、シェルのすべてのコマンドが止まる（作業フォルダを途中で変えたとき、`${CLAUDE_PROJECT_DIR}` が元のフォルダを指して起きた）。止める側に倒れるのは安全のためなので維持する。判定のテストは、`.claude/hooks/test_git_guard.py` に足した（`unittest`、依存なし）。本体のルートで `python -m unittest discover -s .claude/hooks -p "test_*.py"` を実行し、22件が成功した（2026-12-02、Python 3.14）。パスの前提（`${CLAUDE_PROJECT_DIR}`）は残っている。
- 補足（2026-12-23）：[解答を検索するサイト](SITE.md)の画面（`site/`）は、ブラウザで動くので TypeScript で書く。Bun と型検査は submodule の `tools` のものを使い、本体に `package.json` は置かない。索引を作る処理は、決定どおり `scripts/` に Python で書いた。
- 再検討の条件：hook を増やして、`tools` と共通のロジックを持たせるとき。

### T-02 ツールのバージョンは、各ツールの標準の仕組みで固定する

- 決定（2026-12-02）：
    - Python：`.python-version`、`uv.lock`、`requires-python`。
    - Bun：`tools/package.json` の `packageManager`。CI の workflow は `bun-version` を省き、`setup-bun` が `packageManager` を読む。食い違いと `packageManager` の欠落は `bun run check:docs` が検査する。
    - JDK：`library/java` の Gradle の toolchain で JDK 24 を要求する。自動のダウンロード（foojay のプラグイン）は入れない。プラグインの誤りで、ビルド全体が壊れうるため。
    - CMake：`cmake_minimum_required(VERSION 4.0)`。
    - 固定する仕組みが無いもの：WSL の GCC 15.2、PyPy、Codon。手動で導入している。
- 撤回（2026-12-02）：同日の初版にあった「workflow の `bun-version` を省き、`packageManager` に任せる案は見送る。`oven-sh/setup-bun` v2.2.0 の README には `packageManager` を読むと書かれているが、実装は確かめていない。CI で試すまで、明示の指定を残す」を撤回した。理由：実装（固定した SHA のソース）が `packageManager` を読むと確かめた。CI での実際の動作は、push したあとの最初の実行で確かめる。詳細は [tools/docs/DECISIONS.md](../tools/docs/DECISIONS.md) の B-01。
- 確認済み：[2026-12-02 の CI](https://github.com/nsubaru11/competitive-programming-tools/actions/runs/46814472835/job/143232540529) で、当時の固定値と同じ Bun 1.4.4 が使われた。
- 再検討の条件：`setup-bun` の更新で、`packageManager` を読まなくなったとき。push 後の CI で、別のバージョンが入ったとき（その場合は、この変更のコミットを戻す）。

### T-03 複数言語のバージョン管理ツール（mise など）は入れない

- 決定：今は入れない（2026-12-02）。
- 理由：T-02 で、主な食い違い（Bun、JDK）は解消する。Windows では、shim と PATH の不具合の修正が2026年も続いている（[v2026.2.7](https://newreleases.io/project/github/jdx/mise/release/v2026.2.7)、[v2026.10.1](https://newreleases.io/project/github/jdx/mise/release/v2026.10.1)）。WSL の GCC など、手動で入れているものは、mise でも別に管理することになる。ツールが1つ増える。
- 再検討の条件：CMake や GCC のバージョンの食い違いで実害が出たとき。新しい PC の準備が負担になったとき。Windows の不具合が収まったとき。

## 作業の進め方

### W-01 main で直接作業する

- 決定：本体と submodule は、作業ブランチを作らず `main` で直接作業してよい（2026-11-01）。単独開発で、履歴も `main` に直接積む。
- 一部撤回（2026-12-15）：`tools` は対象から外し、バージョンごとのブランチで作業して、`main` は公開中の状態だけにする。理由：`main` への push がそのまま公開になるため（[tools の判断 P-13](../tools/docs/DECISIONS.md)）。
- push は、作者が頼んだときだけ行う。submodule を先、本体を後にする。`push.recurseSubmodules=check` を設定済み。
- 追加（2026-12-30）：本体が参照する submodule のコミットは、`origin/main` に含まれ、今の記録より新しいものだけにする。理由：本体の Pages は参照した `tools` の処理でサイトを作るので、作業ブランチだけにあるコミットを参照すると、公開前の処理でサイトが作られる。

### W-02 履歴の書き換え

- 決定：push 済みの履歴は書き換えない。force push はしない。まだ push していないローカルのコミットは、頼まれれば書き換えてよい（2026-11-10）。
- 例外：paiza のスキルチェックの解答を履歴から除いた（2026-11-02）。

### W-03 コミットの単位

- 決定：実装や修正を頼まれた作業は、変更をまとまりごとに適宜コミットする。push はしない（2026-11-29）。
- 作者が「修正しました」と自分の変更を知らせただけのときは、差分をレビューして結果を伝えるだけにする。コミット、push、リリースの更新は、頼まれたときだけ行う（2026-11-25）。前の依頼の操作を、次の報告に引き継がない。
- 作者が「編集中」と言ったファイルとフォルダは、「ワーキングツリーをコミット」と頼まれても含めない。迷うときは、コミットの前に確かめる（2026-11-10）。

### W-04 削除と秘密情報

- 決定：ファイルの削除は、ごみ箱へ送るか、Git の履歴に残る形で行う。完全な削除は避ける。
- 公開リポジトリなので、コミットの前に秘密情報を検査し、中身を確認せずに取り込まない。値が秘密情報のものは、出力にもコミットメッセージにも書かない。

### W-05 検証の範囲

- 決定：時間のかかるビルドや全件の実行は、頼まれたときだけ行う。ライブラリを置き換えたときの、ファイルごとのコンパイルや出力の比較も、頼まれない限り行わない。軽い確認（grep など）で見つけた不整合を報告するだけにする（2026-11-08）。
- 実サイトの確認は、代表の1件で済ませる。同じ手順を全問題で繰り返さない（2026-11-23）。

### W-06 Claude Code の設定

- 採用しなかった案（再提案しない）：
    - 編集のたびの自動整形 hook。Java は IDEA が整形し、同じ結果を出すコマンドが無い。`templates/` は整形しない決まりもある。
    - 作業完了時の自動テスト。時間のかかる実行は頼まれたときだけ、という決まりに反する。
    - 役割別の subagent を多数作ること。
- 次の段階の候補：CP Toolkit のリリース手順の skill、競技プログラミングの前提を踏まえたライブラリのレビュー用 subagent。

## IDE

### I-01 IDE ごとにプロジェクトを分ける

- 決定：JetBrains の IDE は、すべて `.ide/<IDE名>` を開く。ルートに `.idea` を置かない（2026-11-07）。
- 理由：1つの `.idea` を IDEA、PyCharm、CLion で共有すると、設定の上書き合いと保存の失敗が起きた。IDE の起動時に前回のルートが開かれ、ルートの `.idea` が書き換えられたこともある。
- ルートに `.idea` があれば、誤って開かれた跡なので、IDE を閉じてから削除してよい。詳細は [IDE_SETUP.md](IDE_SETUP.md)。

### I-02 IDE の連携機能は画面から設定する

- 決定：Gradle のリンクなど、IDE の連携機能は IDE の画面から設定してもらい、生成物を手で書かない（2026-11-09）。
- 理由：手書きの `gradle.xml` でリンクしたところ、JUnit のライブラリ定義がどこにも保存されず、IDE のビルドが失敗した。
- IDE の起動中に `.idea` を書き換えると、終了時に上書きされる。IDE を閉じてから書く。

### I-03 Inspection の警告はソースを変えずに扱う

- 決定：ソースコード（解答もライブラリも）は基本的に変更しない。docs の修正、辞書の登録、IDE 側の除外とスコープの設定で対処する。本物のバグ候補は直さずに報告する（2026-11-04）。
- 理由：競技中に書いたコードもあり、変更の正しさに確信が持てない。

### I-04 整形設定で確かめた事実（2026-11-11）

- CLion には EditorConfig プラグインが同梱されていない。入れないと `.editorconfig` 全体が無視される。
- CMake は、プラグインを入れても `.editorconfig` のタブ指定が効かない。`codeStyles/Project.xml` の CMake のところに、タブと `CONTINUATION_INDENT_SIZE=4` を明示した。
- `ij_formatter_enabled` は公式ドキュメントに無いが、実在する。
- IDE は、既定値と同じ項目を Project.xml に書かない。項目が消えても既定値とは限らない。
- 再整形ダイアログの「Rearrange entries」は IDE 全体の設定で、オンだとメンバーの並びが変わる。
- 正確な `ij_*` のキー名は、Settings → Editor → Code Style → Show Scheme Actions → Export → EditorConfig File で得られる。

## ライブラリと解答

### L-01 Java の解答でのライブラリの使い方

- 決定（2026-11-08 と 2026-11-09）：
    - 解答のライブラリの写しを `private static class` で持たず、`import lib.*` を使う。ローカルサーバー（Local Runner）が提出先に関係なくバンドルするため。
    - AOJ（言語レベル 11）と paiza（18）のモジュールは、library に依存するとビルドできないので、import せず lib のコードを貼り付ける。クラスは解答クラスの中の `private static` の入れ子にする。static メソッドだけのクラスは、使うメソッドだけを解答クラスへコピーする。
    - AOJ と paiza の入出力は、`lib.io` を使わず、標準の `Scanner` と `PrintWriter` にする。
    - C++ の自作ライブラリは解答へ貼り付ける。
- 一部変更（2026-12-22）：Codeforces（言語レベル 21）のモジュールは、library に依存してよい。入出力は、`lib.io.compat17` のコードが大きすぎるので使わず、標準の `Scanner` と `PrintWriter` にする。ほかのクラスは import してよい。テンプレートは AOJ と同じ `StandardIO`（旧 `AOJ`）を使う。以前は library に依存せず、`lib.io.compat17` を貼り付けていた。
- 詳細は [LIBRARY_USAGE.md](LIBRARY_USAGE.md)。

### L-02 ライブラリの構成

- 決定：ライブラリは言語別のリポジトリのまま統合しない。ライブラリの編集は submodule で行い、別のクローンは持たない（2026-11-01）。
- `library/java/src/lib` の中身が TODO だけのクラスは、意図して残す。未作成のクラスを明確にし、作者のタスクにするため。削除を提案しない。一覧は `library/java/docs/STATUS.md`（2026-11-01）。

### L-03 提出ヘッダー

- 決定：`templates/header/*.txt` には、サイトやコンテストで変わらない情報だけを載せる。言語やバージョンの表記は入れない（2026-11-01）。
- 理由：ヘッダーはバンドル時に全サイト共通で付くので、提出先で変わる値は誤りになる。解答とテンプレートにはヘッダーを書かない。

## リポジトリの運用

### R-01 設定ファイルの置き場所

- 決定：`.gitignore` と `.gitattributes` は、各リポジトリに必要。親の設定は submodule に効かない。`.editorconfig` と `.clang-format` はルートに集約した（2026-11-01）。`library/cpp` は、単独で clone しても同じ書式になるよう、規則を AGENTS.md に写している。

### R-02 公開してはいけないもの

- 決定（2026-11-02）：
    - paiza のスキルチェックの解答は、利用規約に抵触するので Git に入れない。`paiza/skill-check/` と、出所が分からない `paiza/other/` は `.gitignore` に入れ、手元にだけ残す。レベルアップ問題集（`paiza/level-up/`）は、公式ページがコードの公開を認めているので残す。
    - ICPC の問題データと問題 PDF は Git に入れない。
    - 作者の団体のコンテスト（WCPC）の解答の公開は問題ない。自作問題の下書きは、公開リポジトリに入れない。
- 開催中のコンテストの push は避ける。push の時刻は、コミットの時刻ではなく、`gh api repos/<owner>/<repo>/activity` で調べる。AtCoder の生成AIのルールは改定が続くので、判断の前に最新の内容を読む。

### R-03 GitHub の設定

- 決定（2026-12-17）：本体の [CI](../.github/workflows/repository.yml) はスクリプト、テンプレート、IDE 設定、文書、CMake の変更を検査する。解答だけの変更では起動しない。各 submodule は自身のリポジトリで検証する。
- 理由：解答の追加と開発環境の保守で検査対象が異なる。再検討の条件は、解答側の変更でも共通設定の検査が必要になったとき。
- 補足（2026-12-23）：サイトを公開する [workflow](../.github/workflows/pages.yml) は、解答の変更でも起動し、索引を作り直す（R-05）。
- 適用済み（2026-11-02〜03）：4つのリポジトリすべてで、Dependabot alerts を有効にし、既定ブランチの削除と force push を禁止する ruleset を適用した。本体では secret scanning と push protection も有効にした。CI の Action はコミット SHA で固定している。
- GitHub の closed の Issue は、削除せず残す。
- 詳細は [tools/docs/DECISIONS.md](../tools/docs/DECISIONS.md) の S-01。

### R-04 知識の置き場所

- 決定：繰り返し使う規則と判断は、このリポジトリの文書に書く（AGENTS.md、`docs/`、決定ログ）。Claude のメモリには、作者個人の好みだけを入れる（2026-12-02）。
- 理由：メモリは作者の環境にしか無い。`scope-reviewer` もメモリを読む前提だったが、clone した人には届かない。メモリには、古くなった記述も見つかった（tools に AGENTS.md が無いという記述が、現在の状態と合わない）。
- 詳細は [REPOSITORY_MANAGEMENT.md](REPOSITORY_MANAGEMENT.md)。

### R-05 解答を検索するサイト

- 決定（2026-12-23）：公開している解答を検索するサイトを、GitHub Pages で公開する。
    - 検索はトップページに置き、見つけたコードはサイトの中で表示する。
    - 索引は1つの JSON にし、公開のたびに作り直す。検索はブラウザの中で行う。
    - AtCoder の題名と難易度は、公開のたびに AtCoder Problems の一覧から読む。読めないときは公開を止め、前のサイトを残す。
    - ページを作る処理と Action は、submodule の `tools` から呼ぶ。バージョンの指定を、submodule の参照だけにするため。
    - 使ったライブラリのクラスから、Java のライブラリのサイトの説明へリンクする。URL は、submodule の `library/java` のサイトを `tools` の処理で作り、そのクラスの一覧から読む。
- 理由：
    - 1,593件の全文でも、テンプレートの共通部分をまとめると約2.9 MB（圧縮して約370 KB）で、検索のためのサービスが要らない。検索した言葉も外に出ない。
    - 共通部分を検索の対象に残すと、`gcd` のような言葉がほとんどの解答に当たる（639件。除くと15件）。
    - AtCoder Problems の一覧は、ブラウザのページからは読めなかった。リポジトリに写しを置くと、解答を足すたびに更新が要る。
    - 画面のコードを `tools` に置くと、直すたびに `tools` の公開と submodule の更新が要る。
    - 説明の URL は、`library/java` の文書の表と `tools` の処理で決まる。同じ規則を本体にも書くと、片方だけが変わってずれる。公開中のページから読むと、通信と公開の順番に左右される。
- 難易度：AtCoder Problems の推定値を使う。点数を競う AHC の値は、ほかの問題と比べられないので使わない。
- 解いた日：題に Solved か Resolved を含むコミットで解答を足した日にする。過去の解答をまとめて取り込んだコミットの日付は、解いた日ではないので使わない。1,593件のうち、分かるのは722件。
- 今は入れないもの：AtCoder 以外の題名。
- 再検討の条件：解答が増えて、スマートフォンで索引の読み込みが遅くなったとき。AtCoder Problems の一覧の場所か形が変わったとき。
- 詳細は [SITE.md](SITE.md)。
