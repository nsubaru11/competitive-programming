# AGENTS.md

## リポジトリの概要

- 競技プログラミングの解答・テンプレート・補助ツールのソースを管理する。継続的な開発は `library/`（Java・C++のsubmodule）と `tools/`（submodule）で行う。
- 解答はコンテストごとの `src/<言語>/` に置く。JavaはコンテストごとのIDEAモジュール（`*.iml`）として扱う。
- `library/java`・`library/cpp`・`tools` には個別の `AGENTS.md` がある。自動で読まれるとは限らないので、作業の前に開いて読み、そちらを優先する。

## 作業の進め方

- 変更前に問題点・変更対象・変更案を説明する。承認された範囲の実装は、その説明に沿って進める。
- 変更後は、変更したファイルごとの内容と確認結果を説明する。確認していない項目はそう伝える。
- 設定ファイルで扱える変更は直接行い、画面操作（Computer Use）はできるだけ使わない。画面での確認が必要な場合は、具体的な操作手順を示す。
- 時間のかかるビルドや全件の実行は依頼されたときだけ行う。
- コードと文書が食い違うときは、コードを正とし、文書を直す。
- 判断済みの事項は [docs/DECISIONS.md](docs/DECISIONS.md) と [tools/docs/DECISIONS.md](tools/docs/DECISIONS.md) にある。提案の前に、両方の見出しと本文を関連する語で検索し、見つけた項目を最後まで読む。覆す根拠があるときだけ理由を添えて示す。
- 繰り返し使う規則と新しい判断は、Claudeのメモリではなく、このリポジトリの文書に記録する。メモリには作者個人の好みだけを入れる。

## 文書の書き方

- 利用者向けの説明と操作手順は「です・ます」で書き、AI 向けの指示は「〜する」「〜しない」で書く。見出しや項目名には名詞を使える。
- 同じ箇条書きでは項目の形をそろえる。文には句点を付け、短い名称には付けない。理由や条件が続く説明は段落にまとめ、操作の順番には番号を付ける。

## 仕様の置き場所

| 内容                                                           | 文書                                                                                                                                                               |
|----------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| IDEごとのプロジェクト設定（開くフォルダ、Gitの管理対象）       | [docs/IDE_SETUP.md](docs/IDE_SETUP.md)                                                                                                                             |
| C++のCMake構成とCLionの設定                                    | [docs/CMAKE_SETUP.md](docs/CMAKE_SETUP.md)                                                                                                                         |
| C++の提出先ごとの言語規格                                      | [docs/CPP_JUDGE_ENVIRONMENTS.md](docs/CPP_JUDGE_ENVIRONMENTS.md)                                                                                                   |
| このリポジトリでのJavaライブラリの設定と、サイトごとの使い分け | [docs/LIBRARY_USAGE.md](docs/LIBRARY_USAGE.md)                                                                                                                     |
| テンプレートの用途と書き方                                     | [templates/java/README.md](templates/java/README.md)、[templates/python/README.md](templates/python/README.md)、[templates/cpp/README.md](templates/cpp/README.md) |
| テンプレートとIDE設定の同期（scripts/sync-jetbrains.py）       | [docs/IDE_SETUP.md](docs/IDE_SETUP.md#テンプレートと共通設定の同期)                                                                                                |
| Live Templateの一覧とグループ分け                              | [jetbrains/README.md](jetbrains/README.md)                                                                                                                         |
| 解答を検索するサイト（作り、手元での表示、検査、公開）         | [docs/SITE.md](docs/SITE.md)                                                                                                                                       |
| 変更した場所ごとの検証コマンド                                 | [.claude/skills/verify/SKILL.md](.claude/skills/verify/SKILL.md)                                                                                                   |
| tools の品質の計測と評価、変更後の流れ                         | [tools/docs/QUALITY_REVIEW.md](tools/docs/QUALITY_REVIEW.md)                                                                                                       |
| 文書の表記、コードブロック、公開文書の規則                     | [docs/WRITING_RULES.md](docs/WRITING_RULES.md)                                                                                                                     |
| submoduleの取得・更新・pushの順番、知識の置き場所              | [docs/REPOSITORY_MANAGEMENT.md](docs/REPOSITORY_MANAGEMENT.md)                                                                                                     |
| 判断済みの事項（蒸し返さない）                                 | [docs/DECISIONS.md](docs/DECISIONS.md)、[tools/docs/DECISIONS.md](tools/docs/DECISIONS.md)                                                                         |
| AI向けのリポジトリ管理の一般知識（他のプロジェクトでも使える） | [docs/AI_REPOSITORY_GUIDE.md](docs/AI_REPOSITORY_GUIDE.md)                                                                                                         |
| コミット・push・解答のコミットの手順                           | [commit](.claude/skills/commit/SKILL.md)、[push](.claude/skills/push/SKILL.md)、[solved](.claude/skills/solved/SKILL.md)                                           |
| Claude Codeの設定（hook、subagent）、AIの出力の確認            | [.claude/README.md](.claude/README.md)、[.claude/evals/README.md](.claude/evals/README.md)                                                                         |

## 守ること

- 解答はユーザーが自分で書く。指示が無い限り、解答のリファクタリングや解法の作成はしない。頼まれるのは主に、コンテストの後に、より良い解法を探すとき。
- ライブラリのアルゴリズムも、ユーザーが自分で実装する。実装を依頼されたときと、実装例を求められたときのほかは、コードを編集せず、実装例（コードブロックや疑似コード）も示さない。質問には、考え方、手順、注意点、計算量を文章と表で答える。
- `library/java`・`library/cpp`・`tools` の `AGENTS.md` と文書は、そのリポジトリだけをクローンしても成り立つように書く。親リポジトリのファイル（`.clang-format` など）を参照せず、必要な内容は本文に書くか、GitHub のリンクにする。
- `.claude/` は共有する設定だけを置く。個人用のファイルは `.claude/local/` に置く（Gitの管理外）。
- JetBrainsのIDEでリポジトリのルートを開かない。各IDEは `.ide/<IDE名>` を開く。ルートに `.idea` を作らない。
- 実行環境はAtCoder基準のものを全サイトで共通利用する。サイトごとのコンパイラ追加や、速度の完全な再現は目指さない。
- C++の命名は標準ライブラリに合わせ、関数・変数・conceptはスネークケース、クラスはパスカルケースにする。自作ライブラリのメソッド名は、Javaのライブラリ（`library/java`）の名前をスネークケースにしたものに合わせる。
- C++の自作ライブラリは解答へコピペする。解答用のCMakeから `library/cpp` を読み込まず、検索パスやリンクも追加しない。ACL・Boostは導入しない。
- Pythonの静的解析用環境（uvで管理するルートの `.venv`）と、WSLのCPython・PyPy・Codonによる実行環境を区別する。確認したときは、どの環境で確認したかを明示する。
- パッケージの導入・更新は合意してから行う。依存リストを作る場合はCPython用とPyPy用を分ける。
- インデントは原則タブ。書式は `.editorconfig` と `.clang-format` に従う。`templates/` 内は整形しない。
- ルートの `README.md` は概要・フォルダ構成・使用バージョンだけを短く保つ。手順や仕様は `docs/` に置く。
- セッションやパスワードはサイトごとの `.atcoder/`・`.aoj/`・`.codeforces/`・`.icpc/` に置き、ソースに書かない。これらと `.env` はGitの管理外。
- AtCoderに関する手元だけの資料（取得した問題文や解説、ラベル付けの作業の結果など）は、`.claude/local/` ではなく、リポジトリの `.atcoder/` に置く。セッションやパスワードなど、AIが読み書きしてはいけないものは `.atcoder/.secret/` に分ける。
- paizaのスキルチェック（`paiza/skill-check/`・`paiza/other/`）と、ICPCの問題データ・問題PDFはGitに入れない。

## Git

- コミットメッセージは日本語で `feat:`・`fix:`・`refactor:`・`chore:`・`docs:` を付ける。
- 解答のコミットは `Solved: ABC483 [A ~ G] (Java, C++)` の形式で書く。末尾の括弧には、今回コミットする解答の言語を列挙する。1 言語の場合も `(Java)` のように書く。
- submoduleの参照だけを更新するコミットは `chore: library/java を更新` の形式で、複数ある場合は `、` で繋ぐ（例: `chore: library/java、tools を更新`）。
- pushは依頼されたときだけ行う。submoduleを先に、本体を後にpushする。force pushはせず、push済みの履歴は書き換えない。
- 公開リポジトリなので、コミット前に秘密情報が含まれていないか確認する。
