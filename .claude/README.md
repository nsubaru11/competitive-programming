# .claude

Claude Code 用の共有設定と、AIが読む作業手順を置きます。手順は Markdown なので、Claude Code 以外のAIも読めます。リポジトリ全体の決まりは [AGENTS.md](../AGENTS.md) にあります。

| ファイル                                             | 内容                                                                                                                                                                                            |
|------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| [settings.json](settings.json)                       | 秘密情報のフォルダと `.env` を、Claude Code のファイル操作で読み書きすることを拒否します。シェルで実行する git コマンドを `hooks/git_guard.py` で検査し、検査が動かなければコマンドを止めます。 |
| [hooks/git_guard.py](hooks/git_guard.py)             | `git add -A`・`git commit -a`・force push を拒否し、push は1回ずつ確認します。UserScript のバージョン、submodule の参照、確かめられなかったことを知らせます（Python が必要）。                  |
| [hooks/test_git_guard.py](hooks/test_git_guard.py)   | `git_guard.py` のテスト。リポジトリのルートで `python -m unittest discover -s .claude/hooks -p "test_*.py" -v` を実行します                                                                     |
| [skills/verify](skills/verify/SKILL.md)              | 変更した場所ごとの検証コマンド                                                                                                                                                                  |
| [skills/quality](skills/quality/SKILL.md)            | `tools` の品質の評価を呼び出す入口。手順は `tools/docs/QUALITY_REVIEW.md` にある                                                                                                                |
| [skills/commit](skills/commit/SKILL.md)              | 本体と submodule のコミットの手順                                                                                                                                                               |
| [skills/push](skills/push/SKILL.md)                  | submodule、本体の順に push する手順（`/push` で呼ぶ）                                                                                                                                           |
| [skills/solved](skills/solved/SKILL.md)              | 解答を `Solved: ABC483 [A ~ G] (Java, C++)` の形式でコミットする手順（`/solved` で呼ぶ）                                                                                                        |
| [agents/scope-reviewer.md](agents/scope-reviewer.md) | 依頼文と差分を照合し、依頼にない変更を見つける読み取り専用のレビュー担当                                                                                                                        |
| [evals/README.md](evals/README.md)                   | AI の出力を確かめる評価セット。指示や skill を変える前後で、同じ作業を比べる                                                                                                                    |

## 秘密情報の保護の範囲

`settings.json` では、`.atcoder/.secret/`、`.aoj/`、`.codeforces/`、`.icpc/`、`.env`、`.env.*`、`session.txt` の読み書きを拒否しています。対象は、Claude Code に組み込みのファイル操作（Read、Edit など）です。シェルで動かしたプログラムや、外部のツール（MCP）によるファイルの読み書きまでは止められません。`git_guard.py` が調べるのは git の操作だけです。拒否されない方法でも、秘密情報は読み書きしません（[AGENTS.md](../AGENTS.md) の「守ること」）。

## 知識の置き場所

規則と判断は、Claude のメモリではなく、リポジトリの文書に書く（[REPOSITORY_MANAGEMENT.md](../docs/REPOSITORY_MANAGEMENT.md) の「知識の置き場所」）。この `.claude/` には、AI が実行する手順と設定だけを置く。

## 個人用のファイル

次は Git の管理外にしています。

- `local/`：作者個人のメモや引き継ぎ文書
- `settings.local.json`：個人用の設定
- `scheduled_tasks.lock`、`worktrees/`：Claude Code が作る実行時のファイル

## 書き方

skill と subagent の冒頭（YAML）の `description` と `argument-hint` は、二重引用符で囲みます。`Solved: ABC000` のように値の中に `: ` があると、囲まない場合は YAML として読めません。
