# リポジトリの運用

このリポジトリ（本体）を、submodule を含めて取得、更新、管理する方法と、AI 向けの指示や判断を置く場所をまとめる。一般的な考え方は [AI_REPOSITORY_GUIDE.md](AI_REPOSITORY_GUIDE.md) にある。

## 構成

本体は、解答、テンプレート、IDE の設定を持つ。独立して公開、開発する部品を、3つの submodule に分けている。

- `tools`：Local Runner、UserScript、案内サイト。Bun のワークスペース。
- `library/java`：Java のライブラリ。Gradle。
- `library/cpp`：C++ のライブラリ。CMake。

submodule は、それぞれ単独で clone して使える公開リポジトリで、AGENTS.md も自己完結している。本体は、各 submodule の特定のコミットを記録する（gitlink）。submodule の開発が進んでも、本体が参照を更新するまで、本体の見る内容は変わらない。

本体の文書から submodule の文書へは、相対リンクで案内する。手元で開くためのリンクで、GitHub の画面では開けない（404 になる）。GitHub で読むときは、submodule のリポジトリを直接開く。

この形は、Git の用語では「スーパープロジェクトと submodule」、運用の呼び方では「メタリポジトリ」や「調整型のポリリポ」と呼ぶ。

## 取得

```powershell
git clone --recurse-submodules https://github.com/nsubaru11/competitive-programming.git
```

`--recurse-submodules` を付けずに clone した場合は、次で submodule を取得する。

```powershell
git submodule update --init --recursive
```

取得できたかは `git submodule status` で確かめる。各行の先頭の記号は次のとおり。

- 記号なし：本体の記録と同じコミットがチェックアウトされている。
- `+`：本体の記録と異なるコミットがチェックアウトされている。submodule の中で新しいコミットを作ったあとと、本体だけを新しくして submodule が古いままのときに出る。
- `-`：初期化されていない。中身が空になる。

submodule が空だと、`tools` と `library` の AGENTS.md も存在しない。AI が指示を読めない原因になるので、作業の前に確かめる。

### 既にある clone を新しくする

本体と submodule を続けて新しくする。本体だけを新しくすると、submodule が古いまま残り、その状態で参照をコミットすると、本体の記録が古いコミットへ戻る。

```powershell
git pull --ff-only
git submodule update --init --recursive
```

`git submodule update` は、記録と異なるコミットにいる submodule を、記録したコミットへ移す。ブランチにいた submodule は、ブランチから外れる。submodule で開発を続けているときは、2行目を実行しない。その submodule の中では `git pull --ff-only` を実行し、ほかの submodule は `git submodule update --init <submodule>` で1つずつ更新する。

### submodule の編集を始める

取得した直後の submodule は、どのブランチにも属さない状態（detached HEAD）で、記録したコミットを開いている。読むだけなら、このままでよい。この状態でコミットすると、次の `git submodule update` のあとに、どのブランチからもたどれなくなる。編集の前に、次の順でブランチへ移る。

1. `git -C <submodule> status -sb` で、今のブランチと未コミットの変更を見る。ブランチにいれば、そのまま続ける。
2. ブランチにいなければ、`git -C <submodule> fetch` のあと、`library/java` と `library/cpp` は `git -C <submodule> switch main` で `main` へ移る（リモートより古ければ `git pull --ff-only` で進める）。`tools` は作業ブランチへ移る。無ければ、`git -C tools switch -c <ブランチ> origin/main` で作る（[tools/AGENTS.md](../tools/AGENTS.md) の「Git」）。
3. ブランチの先端が本体の記録より進んでいることがある。`git submodule status` の `+` で分かる。編集は先端から始める。

## 更新と push

1. submodule の中で変更をコミットする（メッセージは、それぞれの AGENTS.md の「Git」に従う）。
2. submodule を push する。
3. 本体で、submodule の参照を更新するコミットを作る（`chore: tools を更新`）。参照するのは、submodule の `origin/main` に含まれ、今の記録より新しいコミットだけにする。
4. 本体を push する。

push の順番は、submodule が先、本体が後。本体を先に push すると、他の人が clone したときに、存在しないコミットを指してしまう。`push.recurseSubmodules=check` を設定しておくと、先に push していない submodule があれば git が止める。手順は [push の skill](../.claude/skills/push/SKILL.md) にある。

`push.recurseSubmodules=check` は、作業ブランチだけに push したコミットも通す。本体の [サイト](SITE.md) は記録した `tools` の処理で作るので、`tools` の作業ブランチだけを push したときは、本体の参照を更新しない。公開前のコミットか古いコミットを参照したまま本体を push しようとしたときと、それを確かめられなかったときは、Claude Code の hook が確認の画面で知らせる。

本体の `git status` に `M tools` と出るのは、`tools` のコミットが記録と異なるという意味で、通常の状態。

## GitHub Actions

各リポジトリで検証を完結させる。本体の [Repository checks](../.github/workflows/repository.yml) は、スクリプトの構文とテスト、hook のテスト、AI 向けの設定、共有 XML、文書の相対リンクと見出し、一時フォルダでのテンプレート同期、CMake の構成と C++ テンプレートのビルドを確認する。submodule へのリンクは、本体が記録したコミットの内容と照合する。手元では `python scripts/check-doc-links.py` で確かめられる。解答のビルドや個人の IDE 設定の変更は行わない。[サイトの公開](SITE.md#公開)は、解答の変更でも起動する。

- [Java](../library/java/test/README.md#github-actions) は Gradle のテストと Qodana の静的解析を独立して実行する。
- [C++](../library/cpp/README.md#github-actions) は変更されたヘッダーと対応する利用例を検査する。
- [tools](../tools/docs/DEVELOPMENT.md#github-actions) は通常の検査、性能計測、配布を分ける。

各リポジトリの Action はコミット SHA で固定し、Dependabot の更新候補は月1回にまとめる。Dependabot が知らせるのは Action だけなので、候補を見るときに次の依存も確かめる。

- 本体：`uv.lock` と `.python-version`。`contest` のパッケージは AtCoder に合わせて固定しているので、更新の有無ではなく脆弱性だけを調べる（`uv audit`）。
- `library/java`：Gradle Wrapper と、[libs.versions.toml](../library/java/gradle/libs.versions.toml) の JUnit と JaCoCo。
- `tools`：[依存の定期確認](../tools/docs/DEVELOPMENT.md#依存の定期確認)。

照会に失敗したものは、「問題なし」とせずに分けて残す。

## 知識の置き場所

AI や人が読む情報は、次の基準で置く。「誰に必要か」と「いつ必要か」で決める。

- 常に守る規則：AGENTS.md に短く書く。長くなる詳細は、別の文書へ移す。
- 作業のときだけ必要な手順：`.claude/skills/` に置く。説明文だけが常に読まれ、本文は必要なときに読まれる。
- 仕様と設計：`docs/` と、各 submodule の DEVELOPMENT.md。
- 判断済みの事項：[DECISIONS.md](DECISIONS.md) と [tools/docs/DECISIONS.md](../tools/docs/DECISIONS.md)。
- 機械で守れる規則：hook、テスト、検査のスクリプト（`bun run check:docs`）。文書には、機械で守れない判断だけを残す。
- 作者個人の好み：Claude のメモリ、`CLAUDE.local.md`、`.claude/local/`。Git の管理外で、他の人には届かない。
- 引き継ぎと一時のメモ：`.claude/local/handoff/`。作業が終わったら削除する。依頼の原文と承認された範囲、除外した作業、参照した判断の ID、済んだ確認とその環境、未確認のこと、次の作業を書く。

submodule の AGENTS.md は、そのリポジトリだけを clone しても成り立つように書く。共通の規則（文書の書き方、コミットメッセージの形式）は、各 AGENTS.md に重複して持つ。共通の規則を変えたら、4つの AGENTS.md を見直す。

## AI 向けの設定

Claude Code の設定は `.claude/` にある。構成は [.claude/README.md](../.claude/README.md)、AI の出力の確認は [.claude/evals/README.md](../.claude/evals/README.md) にある。

- AGENTS.md が指示の本体。`CLAUDE.md` は `@AGENTS.md` を取り込むだけにして、内容を二重に持たない。
- GitHub Copilot 向けの `.github/copilot-instructions.md` は、AGENTS.md への案内と、最小限の要点だけにする。複数の指示ファイルは、優先順位が決まらないまま併用されるので、同じ規則を複数のファイルに書かない。
- 指示の読み込み方は AI によって違う（2026-12-30 に公式文書で確認）。どの AI でも、submodule を扱う前にその `AGENTS.md` を開き、手順は [AGENTS.md](../AGENTS.md) の「仕様の置き場所」の表からたどる。
    - Claude Code：起動したフォルダとその上の `CLAUDE.md` を最初に読み、下のフォルダのものは、そこのファイルを読むときに読む。skill は説明文で選ぶが、`push` と `solved` は利用者が呼んだときだけ使う。
    - Codex：リポジトリのルートから起動したフォルダまでの `AGENTS.md` だけを読む。`.claude/skills/` は自動では使わないので、[AGENTS.md](../AGENTS.md) の表から開く。
    - GitHub Copilot：機能によって違う（[対応表](https://docs.github.com/en/copilot/reference/custom-instructions-support)）。Chat は `copilot-instructions.md` だけを読むことがある。
- 指示の取り込み、skill の名前、hook の参照先は、`python scripts/check-ai-settings.py` で確かめる。
- 指示と実装が食い違うときは、実装を正とし、文書を直す。

## ツールのバージョン

ツールのバージョンは、各ツールの標準の仕組みで固定する（[DECISIONS.md](DECISIONS.md) の T-02）。

- Python：`.python-version`、`uv.lock`、`pyproject.toml` の `requires-python`。`uv sync` で、固定した環境になる。静的解析だけに使うので、3.13 系の最新の修正版にする。WSL の CPython は AtCoder に合わせて 3.13.7 のままにする。
- Bun：`tools/package.json` の `packageManager`。CI の workflow は `bun-version` を省き、`setup-bun` が `packageManager` を読む。`bun run check:docs` が、食い違いと `packageManager` の欠落を見つける。
- JDK：`library/java` の Gradle の toolchain が、JDK 24 を要求する。見つからないと、ビルドが失敗する。CI は、Gradle の起動と Local Runner のビルドに、長期サポート版の JDK 25 を使う。
- CMake：`cmake_minimum_required(VERSION 4.0)`。
- GCC 15.2、PyPy、Codon（WSL の実行環境）：手動で導入していて、固定の仕組みは無い。

hook と、本体の `scripts/` のスクリプトは、Python の標準ライブラリで書く（T-01）。ブラウザで動く `site/` だけは TypeScript で書き、`tools` の Bun と型検査を使う。依存が必要になったら、`uv run --script` を使う。

## 最初にすること

新しい環境で作業を始めるときの順番。

1. 上の手順で、submodule を含めて clone する。
2. `tools` で `bun install` を実行する。Bun のバージョンは、`packageManager` の値に合わせる。
3. `uv sync` で、ルートの Python の静的解析用の環境を作る。
4. JDK 24 を入れる。`JAVA_HOME` が JDK 24 を指すか、JDK 24 を標準の場所に置く。PATH 上の `java` が別のバージョンでも、Gradle の toolchain が JDK 24 を探す。
5. IDE は、ルートではなく `.ide/<IDE名>` を開く。詳細は [IDE_SETUP.md](IDE_SETUP.md)。
