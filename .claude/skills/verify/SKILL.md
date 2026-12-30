---
name: verify
description: "変更した場所ごとの検証コマンドの一覧。Java の解答とライブラリ、tools（Local Runner、UserScript）、C++、Python、本体の文書、解答を検索するサイトの変更を確かめるときに使う。"
---

# 検証の方法

変更した場所に合う行だけを実行する。時間のかかるビルドと全件の実行は、頼まれたときだけ行う。確かめていない項目は、そう報告する。

## Java

| 変更した場所                       | 実行する場所            | コマンド                                                                  |
|------------------------------------|-------------------------|---------------------------------------------------------------------------|
| 解答                               | 本体のルート            | `javac -encoding UTF-8 -cp library/java/src -d <一時フォルダ> <ファイル>` |
| 解答（サンプル）                   | コンテストの `src/java` | `lr test a`                                                               |
| `library/java/src`                 | `library/java`          | `.\gradlew.bat test`                                                      |
| `library/java/src/lib/io/compat17` | `library/java`          | `.\gradlew.bat check`（`test` を含むので、`test` は別に実行しない）       |

- `javac` は JDK 24.0.2（`C:\Program Files\java\jdk-24.0.2\bin`）を使う。PATH 上の `java` は JDK 25 を指す。
- 解答はデフォルトパッケージの同名クラスが多いので、1ファイルずつコンパイルする。出力先はリポジトリの外の一時フォルダにする。
- `gradlew` は `JAVA_HOME`（JDK 24.0.2）で動く。`test` は JDK 24 だけで確かめる。Java 17 との互換を確かめるのは `check` だけなので、`test` だけなら、互換は未確認と報告する。全体の実行を頼まれていないときは、`test --tests "<テストのクラス名>"` で対象を絞り、絞ったことを報告する。
- `lr test a` は AtCoder のサンプルで実行し、AC か WA かを判定する。`lr submit` は実行しない。ランナーは WSL に常駐し、Windows の環境変数は届かない。

## tools

[tools/AGENTS.md](../../../tools/AGENTS.md) の「検証」に従う。PATH の `lr` は `.competitive-programming/` に展開した配布物で、`tools` の未公開の変更が入っていないので、変更の確認には使わない。

## C++

`library/cpp` を、CLion 付属の `g++`・`ninja`（`%LOCALAPPDATA%\Programs\CLion 2\bin`）と `cmake`（`%LOCALAPPDATA%\Programs\CLion 2\plugins\cmake\bin`）でビルドする。構成は [CMAKE_SETUP.md](../../../docs/CMAKE_SETUP.md) にある。

## Python

- 解答の静的解析：PyCharm が、ルートの `.venv`（`uv sync` で用意する）を使って調べる。コマンドで動かす解析ツールは入れていないので、PyCharm の結果が無ければ、未確認と報告する。`uv run python <ファイル>` は解答を実行するので、静的解析には使わない。
- 解答の実行：実行を頼まれたときだけ、WSL の CPython・PyPy・Codon で行う。報告には、使った処理系を書く。
- 本体の `scripts/`：ルートで `python -m unittest discover -s scripts -p "test_*.py"`。
- `.claude/hooks/`：ルートで `python -m unittest discover -s .claude/hooks -p "test_*.py"`。上の `scripts/` のテストには含まれない。

## 文書

本体の文書を変えたときは、ルートで `python scripts/check-doc-links.py` を実行する。submodule の見出しは、本体が記録したコミットの内容と照合するので、手元の submodule にある見出しでも「missing heading」になることがある。

## AI 向けの設定

`CLAUDE.md`、`.claude/` の skill と agent、`settings.json` の hook、Copilot の指示を変えたときは、ルートで `python scripts/check-ai-settings.py` を実行する。取り込み、名前、参照先の漏れを調べる。指示の内容が守られるかは調べない。

## サイト

`site/`、`scripts/build-solution-index.py`、`scripts/solution_index/` のどれかを変えたときは、[SITE.md](../../../docs/SITE.md#検査) の「検査」のコマンドを本体のルートで実行する。画面を変えたときは、PC とスマートフォンの幅、明るい配色と暗い配色をブラウザで見る。

索引を作る処理（`scripts/` の2つ）を変えたときは、検査の前に `python scripts/build-solution-index.py` で索引を作り直す。サイトは今ある索引を読むので、作り直さないと、変更前の索引で成功する。作り直していなければ、そう報告する。

## 検証の落とし穴

- 検証のコマンドを `| tail` などでつなぐと、失敗しても終了コードが 0 になり、`&&` の先のコミットまで進む（型エラーを見落としてコミットしたことがある）。`set -o pipefail` を付けるか、検証とコミットを別のコマンドにする。
- Bash のヒアドキュメントは、バックスラッシュを変換し、日本語を含むと失敗することがある。一括編集のスクリプトは、Write で作って実行する。
- Git Bash から `wsl.exe` を呼ぶと、`/mnt/c/...` が Windows のパスに書き換わり、`$変数` も消える。スクリプトを一時フォルダに Write し、PowerShell から `wsl.exe -- bash "<パス>"` で実行する。
- `tools` の `node_modules` は、ワークスペースの解決に必要。消すと、ビルドもテストも動かない（`bun install` で戻す）。
- 新しいコンテストの IDEA のモジュールは、AtCoder なら `scripts/new-atcoder-module.py`、yukicoder なら `scripts/new-yukicoder-module.py` で登録する。ICPC、AOJ、paiza、Codeforces は手動で登録する（`.ide/idea/.idea/modules.xml`）。別の環境では、`.ide/idea/.idea/misc.xml` の `<output url="file://$PROJECT_DIR$/../../out" />` も要る。
