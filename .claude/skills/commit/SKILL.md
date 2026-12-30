---
name: commit
description: "本体と submodule（tools、library/java、library/cpp）でコミットを作る手順。変更をコミットするとき、コミットを頼まれたときに使う。コンテストの解答は /solved、push は /push を使う。"
---

# コミットの手順

コミットは [AGENTS.md](../../../AGENTS.md) の「Git」に従う。この手順では push しない。

## 1. 対象を決める

- 本体と各 submodule で `git status --short` を見る。submodule は `git -C tools status --short` のように見る。
- ユーザーがこの会話で「編集中」「変更中」と言ったファイルとフォルダは、「ワーキングツリーをコミット」と頼まれても除く。
- コンテストの解答（`src/<言語>/` の解答ファイル）は、整形だけの変更（コメントの空白や折り返しなど）に限ってコミットする。新しい解答、解法の変更、未完成のコードはコミットしない。解答は利用者が `/solved` でコミットする。
- 自分が変更していないファイルは、頼まれたものだけを含める。含めるか迷うものは、コミットの前に尋ねる。

## 2. 差分を依頼と照合する

- 手順1で選んだ差分を読み、依頼にない変更が混ざっていないか確かめる。追跡済みファイルは `git diff HEAD -- <対象パス>` でステージ済みの変更も含めて確認し、対象の未追跡ファイルは中身を読む。
- 差分が3ファイル以内で、追加と削除の合計が50行以内なら、自分で読むだけにして `scope-reviewer` を省く（2026-11-29 の利用者の判断）。コンテストの解答と、submodule の参照だけの更新でも省く。
- 利用者が読む文（README、サイトの説明、画面の文言など）が差分にあれば、`scope-reviewer` を省くときも、`tools/docs/USER_TEXT.md` の手順で一文ずつ見直す。
- それより大きい差分は、次のどれかに当たるなら `scope-reviewer` に照合させる。
    - 複数のファイルにわたる変更
    - `library/` と `tools/` のソースの変更
    - 文書の変更
- レビュー担当の Bash は、hook で読み取り専用にしている。Claude Code でフォルダを信頼する確認を済ませていないと、この hook は動かない。済んでいるか分からないときは、差分の本文を渡し、Bash を使わずに照合するよう頼む。
- レビュー担当には、次の情報を渡す。
    - 最初の依頼と、ユーザーが途中で承認・訂正した内容の原文。「その案で」のような返答には、承認された提案の該当部分も添える。
    - 対象のリポジトリと、今回コミットするファイル。ファイルの一部だけを含める場合は、その差分を渡す。
    - 手順1で除外した作業。ファイルや差分のどの部分を除いたかが分かるようにする。
- 指摘された変更は、戻すか残すかを決める。残すものは、理由を最後の報告に書く。

## 3. 秘密情報を確かめる

- 追加する差分に、セッション、パスワード、トークン、メールアドレスがないか読んで確かめる。中身を読まずに追加しない。
- `.atcoder/`、`.aoj/`、`.codeforces/`、`.icpc/`、`.env`、`paiza/skill-check/`、`paiza/other/`、ICPC の問題データと問題 PDF は追加しない。

## 4. UserScript のバージョン

`tools/userscripts/*/dist/` の配布物が変わるコミットでは、CP Toolkit の [DEVELOPMENT.md](../../../tools/userscripts/CpToolkit/DEVELOPMENT.md) の「バージョンの付け方」を読む（どのスクリプトも同じ）。配布物が公開中（`origin/main`）と違えば、動作が変わらない整形でも `version` を上げる。公開中からまだ上げていなければ、そのスクリプトの `meta.json` の `version` を上げてビルドし直す。すでに上げてあれば、上げた位置が変更の種類に合うかを確かめ、重ねて上げない。配布物が公開中と同じなら上げない。

## 5. コミットする

- 追加の前に `git diff --cached --name-only` を見る。対象にない変更がすでにステージされていれば、外さずに止めて、どう扱うか尋ねる。
- `git add` はファイルを名指しする。`git add -A`、`git add .`、`git commit -a` は hook が拒否する。
- 同じファイルに除外した変更がある場合は、対象の差分だけをステージする。
- コミットの直前に、パスを絞らない `git diff --cached` を見て、ステージの全体がレビューした内容と一致することを確かめる。一致しなければコミットしない。
- `tools` は `main` に直接コミットせず、版のブランチでコミットする（[tools/AGENTS.md](../../../tools/AGENTS.md) の「Git」）。
- submodule がブランチにいる（`git -C <submodule> branch --show-current` が空でない）ことを確かめる。空なら、[REPOSITORY_MANAGEMENT.md](../../../docs/REPOSITORY_MANAGEMENT.md) の「submodule の編集を始める」に従う。
- submodule の変更は、submodule の中で先にコミットする。本体では、参照の更新を `chore: tools を更新` の形式で別のコミットにする。更新できる条件は、[push の skill](../push/SKILL.md) の手順4にある。
- メッセージは日本語で書く。

| リポジトリ     | 書き方                                                                                 |
|----------------|----------------------------------------------------------------------------------------|
| 本体           | AGENTS.md の「Git」                                                                    |
| `library/java` | [COMMIT_MESSAGE_TEMPLATE.md](../../../library/java/.github/COMMIT_MESSAGE_TEMPLATE.md) |
| `tools`        | [tools/AGENTS.md](../../../tools/AGENTS.md) の「Git」                                  |
| `library/cpp`  | [library/cpp/AGENTS.md](../../../library/cpp/AGENTS.md) の「Git」                      |

## 6. 報告する

コミットしたファイル、除いたファイルとその理由、`scope-reviewer` の指摘をどう扱ったかを伝える。
