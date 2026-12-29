---
name: push
description: "submodule、本体の順に push する。submodule の参照を更新するコミットも作る。"
argument-hint: "[リポジトリ（省略するとすべて）]"
disable-model-invocation: true
---

# push の手順

対象：$ARGUMENTS（指定がなければ、本体と submodule のすべて）

決まりは [AGENTS.md](../../../AGENTS.md) の「Git」にある。force push はしない。push 済みの履歴は書き換えない。push のたびに hook が確認を出す。

## 1. 状態を調べる

`tools`、`library/java`、`library/cpp`、本体の順に、次を調べる。

- `git status -sb`：未コミットの変更と、リモートとの差
- `git log @{upstream}..HEAD --oneline`：まだ push していないコミット

まだ push していない新しいブランチには upstream が無いので、手順1と2の `@{upstream}` を `origin/main` に読み替える。

本体では、あわせて `git submodule status` を見る。先頭の `-` は初期化されていない submodule、`+` は本体の記録と異なるコミットがチェックアウトされている submodule を表す。`-` があれば、そこで止めて報告する（[REPOSITORY_MANAGEMENT.md](../../../docs/REPOSITORY_MANAGEMENT.md) の「取得」）。

未コミットの変更は報告するだけにし、ここではコミットしない。ただし、手順4の参照の更新は例外とする。

## 2. push の前に確かめる

まだ push していないコミットが次の条件をすべて満たすか確認する。満たさない条件があれば、push の前に報告して止める。

- 秘密情報：`git diff @{upstream}..HEAD` に、セッション、パスワード、トークン、メールアドレスがない。
- 公開できないファイル：`paiza/skill-check/`、`paiza/other/`、ICPC の問題データと問題 PDF が含まれていない。
- 開催中のコンテスト：解答のコミットがあれば、そのコンテストが終了している。当日のコンテストは、コンテストのページで終了時刻を確かめる。
- UserScript のバージョン：`tools` で `userscripts/*/dist/` の配布物が公開中（`origin/main`）と違うなら、そのスクリプトの `meta.json` の `version` が上がっていて、上げた位置が変更の種類に合っている。どのスクリプトも、CP Toolkit の [DEVELOPMENT.md](../../../tools/userscripts/CpToolkit/DEVELOPMENT.md) の「バージョンの付け方」に従う。
- ブラウザでの確認：UserScript の画面や動きが変わるなら、[tools/AGENTS.md](../../../tools/AGENTS.md) の「ブラウザでの確認」を済ませている。

## 3. submodule を push する

まだ push していないコミットがある submodule だけを、`git -C tools push` のように push する。拒否されたら（リモートが先に進んでいるなど）、そこで止めて報告する。

`tools` は、作業ブランチ（`cp-toolkit/<バージョン>` など）の push と公開を分ける。新しいブランチは `git -C tools push -u origin <ブランチ>` で push し、これは公開にならない。`main` を push すると、UserScript と案内サイトが公開される。公開を頼まれたときだけ、次の順で `main` を進める。

1. 公開する範囲に Local Runner の新しいバージョンがあれば、先に [Local Runner の開発文書](../../../tools/local-runner/docs/DEVELOPMENT.md) の「タグの作成から公開まで」に従い、Release を公開する。`main` を先に進めると、まだ配布していない機能の説明がサイトに載る。
2. `git -C tools switch main`
3. `git -C tools merge --ff-only <ブランチ>`（fast-forward できなければ、止めて報告する）
4. `git -C tools push`
5. 公開した作業ブランチを、[tools/AGENTS.md](../../../tools/AGENTS.md) の「Git」に従って、リモートとローカルから削除する。

## 4. 本体の参照を更新する

`git status --short` に submodule の変更（`M tools` など）があれば、その submodule だけを名指しで `git add` し、コミットする。追加する前に、submodule ごとに次の2つを確かめる（`tools` の例）。

- 公開済み：`git -C tools merge-base --is-ancestor HEAD origin/main` が終了コード 0 になる。1 なら、作業ブランチだけにあるコミットなので、参照を更新しない。本体の Pages は、参照した `tools` の処理でサイトを作る。
- 今の記録より新しい：`git -C tools merge-base --is-ancestor <記録したコミット> HEAD` が終了コード 0 になる。記録したコミットは、本体の `git rev-parse HEAD:tools` で分かる。0 以外なら、手元が古いか、履歴が分かれているので、参照を更新しない。[REPOSITORY_MANAGEMENT.md](../../../docs/REPOSITORY_MANAGEMENT.md) の「既にある clone を新しくする」を案内する。

更新しなかった submodule は、理由を手順6で報告する。ほかの submodule の更新と、本体の push は続けてよい。

- メッセージは `chore: tools を更新`。複数あるときは `chore: library/java、tools を更新` のように `、` でつなぐ。
- ほかの未コミットの変更は含めない。

## 5. 本体を push する

先に `python scripts/check-doc-links.py` を実行する。submodule の見出しが無いと出たら、公開前の submodule にだけある見出しを本体の文書が参照している。push せずに報告し、submodule を先に公開するか、このまま push するかを利用者に尋ねる。

`git push` を実行する。

## 6. 報告する

リポジトリごとに、push したコミットの範囲を伝える。push しなかったものは、その理由を伝える。

push の後に Greasy Fork の版は確かめに行かない。反映には時間がかかる。
