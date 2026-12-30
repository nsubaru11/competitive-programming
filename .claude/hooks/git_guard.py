"""Claude Code の PreToolUse hook。シェルで実行する git コマンドを検査する。

使い方: python git_guard.py <pre|readonly>
	pre       全体の add と commit、force push、まとめた push を拒否し、push はユーザーに確認する。
	readonly  読み取り専用の git コマンドだけを許可する（scope-reviewer 用）。

入力は標準入力の JSON、判定は標準出力の JSON で返す。判定しない場合は何も出力しない。
hook 自体が失敗したときに操作を止めるのは、呼び出す側の設定の `onFailure`。
"""

import json
import re
import sys
from pathlib import Path

PROJECT_DIR = Path(__file__).resolve().parents[2]
TOOLS_DIR = PROJECT_DIR / "tools"
SUBMODULES = ("library/cpp", "library/java", "tools")
# 公開中の状態。新しい作業ブランチには upstream が無いので、push 先ではなく、これと比べる
PUBLISHED = "origin/main"
USERSCRIPT_DISTS = ":(glob)userscripts/*/dist/*.user.js"

SEPARATORS = ("&&", "||", "|&", ";", "|", "&", "\n")
CHANGE_DIRECTORY = {"cd", "chdir", "pushd", "sl", "set-location", "push-location"}
# 値を別のトークンで受け取る git 全体のオプション
GIT_VALUE_OPTIONS = {"-c", "--git-dir", "--work-tree", "--namespace", "--exec-path", "--super-prefix"}
# 値を受け取る git commit のオプション
COMMIT_VALUE_FLAGS = set("mFCct")
COMMIT_VALUE_OPTIONS = {
	"--message",
	"--file",
	"--reuse-message",
	"--reedit-message",
	"--fixup",
	"--squash",
	"--author",
	"--date",
	"--template",
	"--cleanup",
	"--trailer",
}
# 後ろのコマンドをそのまま実行する前置き
WRAPPERS = {"command", "builtin", "exec", "time", "timeout", "nice", "nohup", "stdbuf", "env"}
READONLY_SUBCOMMANDS = {
	"blame",
	"cat-file",
	"check-ignore",
	"diff",
	"grep",
	"log",
	"ls-files",
	"merge-base",
	"rev-parse",
	"show",
	"status",
}


def scan(command: str, powershell: bool) -> list[list[str]]:
	"""コマンドを区切り記号で分け、それぞれをトークンの並びにする。

	引用符の中は分けない。引用符の外のリダイレクトは `>` というトークンとして残す。
	"""
	escape = "`" if powershell else "\\"
	segments: list[list[str]] = []
	tokens: list[str] = []
	token: list[str] = []
	in_token = False
	quote = ""
	i = 0
	n = len(command)

	def end_token() -> None:
		nonlocal in_token
		if in_token:
			tokens.append("".join(token))
			token.clear()
			in_token = False

	def end_segment() -> None:
		nonlocal tokens
		end_token()
		if tokens:
			segments.append(tokens)
			tokens = []

	while i < n:
		ch = command[i]
		if quote:
			if ch == quote:
				quote = ""
			elif ch == escape and quote == '"' and i + 1 < n:
				token.append(command[i + 1])
				i += 1
			else:
				token.append(ch)
			i += 1
			continue
		if ch in "'\"":
			quote = ch
			in_token = True
			i += 1
			continue
		if ch == escape and i + 1 < n:
			# 行末のエスケープは行の継続なので、何も残さない
			if command[i + 1] != "\n":
				token.append(command[i + 1])
				in_token = True
			i += 2
			continue
		separator = next((s for s in SEPARATORS if command.startswith(s, i)), "")
		if separator:
			end_segment()
			i += len(separator)
			continue
		if ch == ">":
			end_token()
			tokens.append(">")
			i += 1
			continue
		if ch.isspace():
			end_token()
			i += 1
			continue
		token.append(ch)
		in_token = True
		i += 1
	end_segment()
	return segments


def is_git(word: str) -> bool:
	return re.fullmatch(r"(.*[/\\])?git(\.exe)?", word, re.IGNORECASE) is not None


def parse_git(tokens: list[str]) -> tuple[list[str], str, list[str]] | None:
	"""git のコマンドなら (-C の値の並び, サブコマンド, 引数) を返す。"""
	i = 0
	wrapped = False
	while i < len(tokens):
		word = tokens[i].lower()
		if word in WRAPPERS:
			wrapped = True
		elif wrapped and re.fullmatch(r"-.*|\d+(\.\d+)?[smhd]?", word):
			# `timeout 30` や `nice -n 5` の、前置きに渡す値
			pass
		elif not re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]*=.*", tokens[i]):
			break
		i += 1
	if i >= len(tokens) or not is_git(tokens[i]):
		return None
	i += 1
	directories: list[str] = []
	while i < len(tokens) and tokens[i].startswith("-"):
		option = tokens[i]
		if option == "-C" and i + 1 < len(tokens):
			directories.append(tokens[i + 1])
			i += 2
		elif option in GIT_VALUE_OPTIONS:
			i += 2
		else:
			i += 1
	if i >= len(tokens):
		return None
	return directories, tokens[i].lower(), tokens[i + 1 :]


def short_flags(argument: str) -> str:
	"""`-am` のような短いオプションの並びなら、その文字の並びを返す。"""
	if argument.startswith("--") or not argument.startswith("-"):
		return ""
	return argument[1:]


def check_add(arguments: list[str]) -> str:
	for argument in arguments:
		flags = short_flags(argument)
		if (
			argument in {".", "./", ".\\", ":/", "*", "--all", "--update", "--no-ignore-removal"}
			or "A" in flags
			or "u" in flags
		):
			return f"git add {argument} は使わない。ユーザーが編集中のファイルを巻き込まないよう、追加するファイルを名指しする。"
	return ""


def check_commit(arguments: list[str]) -> str:
	skip = False
	for argument in arguments:
		if skip:
			skip = False
			continue
		if argument == "--":
			break
		if argument in COMMIT_VALUE_OPTIONS:
			skip = True
			continue
		if argument == "--all":
			return "git commit --all は使わない。git add でファイルを名指ししてからコミットする。"
		for position, flag in enumerate(short_flags(argument)):
			if flag in COMMIT_VALUE_FLAGS:
				# 値が同じトークンに続いていなければ、次のトークンが値になる
				skip = position == len(argument) - 2
				break
			if flag == "a":
				return "git commit -a は使わない。git add でファイルを名指ししてからコミットする。"
	return ""


def check_force_push(arguments: list[str]) -> str:
	for argument in arguments:
		if argument.startswith("--force") or argument == "--mirror" or "f" in short_flags(argument):
			return f"git push {argument} は使わない。force push は禁止されている。"
		if argument.startswith("+"):
			return f"git push の {argument} は強制更新になる。force push は禁止されている。"
	return ""


def to_windows_path(path: str) -> str:
	"""Git Bash の `/c/Users` の形を `C:/Users` に直す。"""
	match = re.fullmatch(r"/([A-Za-z])(/.*)?", path)
	return f"{match[1].upper()}:{match[2] or '/'}" if match else path


def resolve(base: Path, path: str) -> Path:
	candidate = Path(to_windows_path(path)).expanduser()
	return candidate if candidate.is_absolute() else base / candidate


def run_git(directory: Path, *arguments: str) -> tuple[int | None, str]:
	"""(終了コード, 標準出力) を返す。起動できないときと時間切れでは、終了コードが None になる。"""
	# push のときだけ使うので、起動を速くするためにここで読み込む
	import subprocess

	try:
		result = subprocess.run(
			["git", "-C", str(directory), *arguments],
			capture_output=True,
			encoding="utf-8",
			errors="replace",
			timeout=10,
		)
	except (OSError, subprocess.TimeoutExpired):
		return None, ""
	return result.returncode, result.stdout.strip()


def same_directory(left: Path, right: Path) -> bool:
	try:
		return left.resolve().samefile(right.resolve())
	except OSError:
		return False


def unverified(subject: str) -> str:
	return f"注意: {subject}を確かめられませんでした。原因を調べるまで、push を保留してください。"


def userscript_version(revision: str, folder: str) -> str | None:
	"""読み取れなければ None を返す。"""
	_, meta = run_git(TOOLS_DIR, "show", f"{revision}:{folder}/meta.json")
	try:
		return json.loads(meta)["version"]
	except (ValueError, KeyError, TypeError):
		return None


def userscript_warning() -> str:
	"""公開中と配布物が違うのにバージョンが同じ UserScript があれば、注意文を返す。"""
	code, changed = run_git(
		TOOLS_DIR, "diff", "--name-status", "--no-renames", PUBLISHED, "HEAD", "--", USERSCRIPT_DISTS
	)
	if code != 0:
		return unverified("UserScript の配布物と公開中のものの違い")
	same: list[str] = []
	unknown: list[str] = []
	for line in changed.splitlines():
		status, dist = line.split("\t", 1)
		# 新しい UserScript と消した UserScript には、比べる相手が無い
		if status in {"A", "D"}:
			continue
		folder = dist.split("/dist/")[0]
		name = folder.split("/")[-1]
		version = userscript_version("HEAD", folder)
		published = userscript_version(PUBLISHED, folder)
		if version is None or published is None:
			unknown.append(name)
		elif version == published:
			same.append(f"{name}（{version}）")
	warning = unverified(f"UserScript のバージョン（{'、'.join(unknown)}）") if unknown else ""
	if same:
		warning += (
			f"注意: 配布物が公開中のものと違うのに、バージョンが同じ UserScript があります。{'、'.join(same)}です。"
			"公開する前に、meta.json の version を上げてビルドし直します。"
		)
	return warning


def recorded_commits(revision: str) -> dict[str, str] | None:
	"""本体が revision で記録している submodule のコミット。読み取れなければ None を返す。"""
	code, tree = run_git(PROJECT_DIR, "ls-tree", revision, "--", *SUBMODULES)
	if code != 0:
		return None
	entries = (line.split("\t", 1) for line in tree.splitlines())
	return {path: fields.split()[2] for fields, path in entries}


def is_ancestor(directory: Path, ancestor: str, descendant: str) -> bool | None:
	"""判定できなければ None を返す。"""
	code, _ = run_git(directory, "merge-base", "--is-ancestor", ancestor, descendant)
	return {0: True, 1: False}.get(code)


def submodule_warning() -> str:
	"""公開前のコミットか古いコミットを submodule の参照に記録していれば、注意文を返す。"""
	before = recorded_commits(PUBLISHED)
	after = recorded_commits("HEAD")
	if before is None or after is None:
		return unverified("本体が参照する submodule のコミット")
	warning = ""
	for path, commit in after.items():
		previous = before.get(path)
		if commit == previous:
			continue
		is_published = is_ancestor(PROJECT_DIR / path, commit, PUBLISHED)
		is_newer = True if previous is None else is_ancestor(PROJECT_DIR / path, previous, commit)
		if is_published is False:
			warning += f"注意: 本体が参照する {path} のコミットが、公開中の main に含まれていません。"
		elif is_newer is False:
			warning += f"注意: 本体が参照する {path} のコミットが、公開中の本体が参照するものより古いか、履歴が分かれています。"
		elif is_published is None or is_newer is None:
			warning += unverified(f"本体が参照する {path} のコミットが公開済みで新しいこと")
	return warning


def push_warning(directory: Path) -> str:
	"""push するリポジトリに応じて、確かめた結果の注意文を返す。問題がなければ空の文字列。"""
	code, top = run_git(directory, "rev-parse", "--show-toplevel")
	if code != 0:
		return unverified("push するリポジトリ")
	if same_directory(Path(top), PROJECT_DIR):
		return userscript_warning() + submodule_warning()
	return userscript_warning() if same_directory(Path(top), TOOLS_DIR) else ""


def decide_pre(segments: list[list[str]], cwd: Path) -> tuple[str, str] | None:
	"""(判定, 理由) を返す。判定しない場合は None。"""
	directory = cwd
	pushes: list[Path] = []
	for tokens in segments:
		if tokens[0].lower() in CHANGE_DIRECTORY:
			paths = [t for t in tokens[1:] if not t.startswith("-")]
			if paths:
				directory = resolve(directory, paths[0])
			continue
		parsed = parse_git(tokens)
		if parsed is None:
			continue
		directories, subcommand, arguments = parsed
		target = directory
		for path in directories:
			target = resolve(target, path)
		if subcommand == "add":
			reason = check_add(arguments)
		elif subcommand == "commit":
			reason = check_commit(arguments)
		elif subcommand == "push":
			reason = check_force_push(arguments)
			pushes.append(target)
		else:
			reason = ""
		if reason:
			return "deny", reason
	if len(pushes) > 1:
		return "deny", "push は1回ずつ実行する。前の push の後の状態を確かめてから、次の push の確認を出すため。"
	return ("ask", "push の前の確認です。" + push_warning(pushes[0])) if pushes else None


def decide_readonly(segments: list[list[str]]) -> tuple[str, str] | None:
	for tokens in segments:
		parsed = parse_git(tokens)
		allowed = (
			parsed is not None
			and parsed[1] in READONLY_SUBCOMMANDS
			and ">" not in tokens
			and not any(a.startswith("--output") for a in parsed[2])
		)
		if not allowed:
			return (
				"deny",
				"このエージェントは読み取り専用で、使えるコマンドは git の "
				+ "、".join(sorted(READONLY_SUBCOMMANDS))
				+ " だけ。ファイルの内容は Read、Grep、Glob で読む。",
			)
	return None


def main() -> None:
	mode = sys.argv[1] if len(sys.argv) > 1 else "pre"
	payload = json.loads(sys.stdin.buffer.read().decode("utf-8"))
	command = (payload.get("tool_input") or {}).get("command")
	if not isinstance(command, str):
		return
	# Bash 以外（PowerShell、Desktop Commander、Terminal パネル）は PowerShell の書き方として読む
	segments = scan(command, payload.get("tool_name") != "Bash")
	if mode == "readonly":
		decision = decide_readonly(segments)
	else:
		decision = decide_pre(segments, Path(payload.get("cwd") or PROJECT_DIR))
	if decision is None:
		return
	# 文字コードの違いを避けるため、ASCII だけの JSON で返す
	print(
		json.dumps(
			{
				"hookSpecificOutput": {
					"hookEventName": "PreToolUse",
					"permissionDecision": decision[0],
					"permissionDecisionReason": decision[1],
				}
			}
		)
	)


if __name__ == "__main__":
	main()
