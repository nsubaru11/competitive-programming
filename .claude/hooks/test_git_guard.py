"""git_guard.py の判定のテスト。標準ライブラリの unittest だけで動く。

リポジトリのルートで実行する:
	python -m unittest discover -s .claude/hooks -p "test_*.py" -v
"""

import json
import unittest
from pathlib import Path
from unittest import mock

import git_guard

CWD = Path(".")


def segments(command: str, powershell: bool = False) -> list[list[str]]:
	return git_guard.scan(command, powershell)


class ScanTest(unittest.TestCase):
	def test_splits_on_separators(self) -> None:
		self.assertEqual(
			segments("git add a && git commit -m 'x y'"),
			[["git", "add", "a"], ["git", "commit", "-m", "x y"]],
		)

	def test_does_not_split_inside_quotes(self) -> None:
		self.assertEqual(segments('git commit -m "a && b"'), [["git", "commit", "-m", "a && b"]])

	def test_keeps_redirect_as_token(self) -> None:
		self.assertEqual(segments("git log > out.txt"), [["git", "log", ">", "out.txt"]])

	def test_powershell_separator(self) -> None:
		self.assertEqual(segments("git add . ; git status", powershell=True), [["git", "add", "."], ["git", "status"]])


class ParseGitTest(unittest.TestCase):
	def test_plain_command(self) -> None:
		self.assertEqual(git_guard.parse_git(["git", "status"]), ([], "status", []))

	def test_directory_option(self) -> None:
		self.assertEqual(
			git_guard.parse_git(["git", "-C", "tools", "push", "origin"]),
			(["tools"], "push", ["origin"]),
		)

	def test_value_option_is_skipped(self) -> None:
		self.assertEqual(git_guard.parse_git(["git", "-c", "user.name=x", "commit"]), ([], "commit", []))

	def test_not_git(self) -> None:
		self.assertIsNone(git_guard.parse_git(["ls", "-la"]))
		self.assertIsNone(git_guard.parse_git(["echo", "git", "add", "-A"]))

	def test_wrappers_and_assignments(self) -> None:
		self.assertEqual(git_guard.parse_git(["env", "FOO=1", "git", "status"]), ([], "status", []))
		self.assertEqual(git_guard.parse_git(["timeout", "30", "git", "push"]), ([], "push", []))

	def test_executable_paths(self) -> None:
		self.assertIsNotNone(git_guard.parse_git(["git.exe", "status"]))
		self.assertIsNotNone(git_guard.parse_git(["C:\\Program Files\\Git\\bin\\git.exe", "status"]))


class CheckAddTest(unittest.TestCase):
	def test_denies_broad_add(self) -> None:
		for argument in (".", "-A", "--all", "-u", "--update"):
			with self.subTest(argument=argument):
				self.assertNotEqual(git_guard.check_add([argument]), "")

	def test_allows_named_files(self) -> None:
		self.assertEqual(git_guard.check_add(["a.txt", "docs/b.md"]), "")
		self.assertEqual(git_guard.check_add(["-p", "a.txt"]), "")


class CheckCommitTest(unittest.TestCase):
	def test_denies_all(self) -> None:
		for arguments in (["-a"], ["--all"], ["-am", "msg"]):
			with self.subTest(arguments=arguments):
				self.assertNotEqual(git_guard.check_commit(arguments), "")

	def test_allows_message_that_mentions_a(self) -> None:
		self.assertEqual(git_guard.check_commit(["-m", "fix: -a を直す"]), "")
		self.assertEqual(git_guard.check_commit(["--message", "use -a"]), "")
		self.assertEqual(git_guard.check_commit(["-mmsg"]), "")

	def test_allows_plain_commit(self) -> None:
		self.assertEqual(git_guard.check_commit(["-m", "feat: x"]), "")


class CheckForcePushTest(unittest.TestCase):
	def test_denies_force(self) -> None:
		for arguments in (["--force"], ["-f"], ["--force-with-lease"], ["--mirror"], ["+main"]):
			with self.subTest(arguments=arguments):
				self.assertNotEqual(git_guard.check_force_push(arguments), "")

	def test_allows_normal_push(self) -> None:
		self.assertEqual(git_guard.check_force_push(["origin", "main"]), "")
		self.assertEqual(git_guard.check_force_push(["-u", "origin", "main"]), "")
		self.assertEqual(git_guard.check_force_push(["--follow-tags"]), "")


GitResult = tuple[int | None, str]


class UserscriptWarningTest(unittest.TestCase):
	def warn(self, versions: dict[str, tuple[str | None, str | None]], status: str = "M", code: int | None = 0) -> str:
		"""versions は、公開中と配布物が違う UserScript の、公開中と今のバージョン。None は、読み取りの失敗。"""

		def run(directory: Path, *arguments: str) -> GitResult:
			self.assertEqual(directory, git_guard.TOOLS_DIR)
			if arguments[0] == "diff":
				self.assertIn("origin/main", arguments)
				return code, "\n".join(f"{status}\tuserscripts/{name}/dist/{name}.user.js" for name in versions)
			revision, path = arguments[1].split(":")
			version = versions[path.split("/")[1]][0 if revision == "origin/main" else 1]
			return (128, "") if version is None else (0, json.dumps({"version": version}))

		with mock.patch.object(git_guard, "run_git", side_effect=run):
			return git_guard.userscript_warning()

	def test_warns_about_every_script_with_the_same_version(self) -> None:
		warning = self.warn({"A": ("1.0.0", "1.0.0"), "B": ("2.0.0", "2.0.1"), "C": ("3.1.0", "3.1.0")})
		self.assertIn("A（1.0.0）、C（3.1.0）", warning)
		self.assertNotIn("B（", warning)

	def test_no_warning(self) -> None:
		self.assertEqual(self.warn({}), "")
		self.assertEqual(self.warn({"A": ("1.0.0", "1.0.1")}), "")

	def test_added_and_deleted_scripts_have_nothing_to_compare(self) -> None:
		self.assertEqual(self.warn({"A": (None, "1.0.0")}, status="A"), "")
		self.assertEqual(self.warn({"A": ("1.0.0", None)}, status="D"), "")

	def test_reports_what_could_not_be_checked(self) -> None:
		for code in (128, None):
			with self.subTest(code=code):
				self.assertIn("配布物と公開中のものの違いを確かめられませんでした", self.warn({}, code=code))
		self.assertIn("バージョン（A、B）を確かめられませんでした", self.warn({"A": ("1.0.0", None), "B": (None, "1.0.0")}))


class SubmoduleWarningTest(unittest.TestCase):
	def warn(
		self,
		ancestors: dict[tuple[str, str], int | None],
		before: str | None = "old",
		after: str | None = "new",
		tree_code: int = 0,
	) -> str:
		"""tools の参照だけを before から after に変えた push。ancestors は、祖先と子孫の組の、判定の終了コード。"""

		def run(directory: Path, *arguments: str) -> GitResult:
			if arguments[0] == "ls-tree":
				commit = before if arguments[1] == "origin/main" else after
				lines = ["160000 commit same\tlibrary/java"]
				if commit is not None:
					lines.append(f"160000 commit {commit}\ttools")
				return tree_code, "\n".join(lines) if tree_code == 0 else ""
			self.assertEqual(directory, git_guard.TOOLS_DIR)
			return ancestors.get(arguments[2:], 1), ""

		with mock.patch.object(git_guard, "run_git", side_effect=run):
			return git_guard.submodule_warning()

	def test_published_and_newer(self) -> None:
		self.assertEqual(self.warn({("new", "origin/main"): 0, ("old", "new"): 0}), "")

	def test_unchanged(self) -> None:
		self.assertEqual(self.warn({}, after="old"), "")

	def test_added_and_deleted_submodules(self) -> None:
		self.assertEqual(self.warn({("new", "origin/main"): 0}, before=None), "")
		self.assertIn("公開中の main に含まれていません", self.warn({}, before=None))
		self.assertEqual(self.warn({}, after=None), "")

	def test_warns_about_unpublished_commit(self) -> None:
		self.assertIn("tools のコミットが、公開中の main に含まれていません", self.warn({("old", "new"): 0}))

	def test_warns_about_older_or_diverged_commit(self) -> None:
		self.assertIn("より古いか、履歴が分かれています", self.warn({("new", "origin/main"): 0}))

	def test_reports_what_could_not_be_checked(self) -> None:
		self.assertIn("submodule のコミットを確かめられませんでした", self.warn({}, tree_code=128))
		for code in (128, None):
			with self.subTest(code=code):
				warning = self.warn({("new", "origin/main"): code, ("old", "new"): 0})
				self.assertIn("を確かめられませんでした", warning)
				self.assertNotIn("含まれていません", warning)


class PushWarningTest(unittest.TestCase):
	def calls(self, top: Path | None) -> tuple[str, list[str]]:
		"""どこも変わっていない push の、注意文と、実行した git のサブコマンド。"""
		commands: list[str] = []

		def run(_directory: Path, *arguments: str) -> GitResult:
			commands.append(arguments[0])
			if arguments[0] == "rev-parse":
				return (128, "") if top is None else (0, str(top))
			return 0, ""

		with mock.patch.object(git_guard, "run_git", side_effect=run):
			return git_guard.push_warning(CWD), commands

	def test_checks_only_what_the_repository_needs(self) -> None:
		self.assertEqual(self.calls(git_guard.PROJECT_DIR), ("", ["rev-parse", "diff", "ls-tree", "ls-tree"]))
		self.assertEqual(self.calls(git_guard.TOOLS_DIR), ("", ["rev-parse", "diff"]))
		self.assertEqual(self.calls(git_guard.PROJECT_DIR / "library"), ("", ["rev-parse"]))

	def test_reports_unknown_repository(self) -> None:
		self.assertIn("push するリポジトリを確かめられませんでした", self.calls(None)[0])


class DecidePreTest(unittest.TestCase):
	def decide(self, command: str, warning: str = ""):
		# push のときの git の呼び出しを避ける
		with mock.patch.object(git_guard, "push_warning", return_value=warning):
			return git_guard.decide_pre(segments(command), CWD)

	def test_no_decision_for_other_commands(self) -> None:
		self.assertIsNone(self.decide("git status"))
		self.assertIsNone(self.decide("git commit -m x"))
		self.assertIsNone(self.decide("echo git add -A"))

	def test_denies(self) -> None:
		for command in (
			"git add -A",
			"git add .",
			"git commit -a -m x",
			"git push --force",
			"git push && git push --force",
			"git status && git commit -a -m x",
			"cd tools && git -C . add -A",
		):
			with self.subTest(command=command):
				decision = self.decide(command)
				self.assertIsNotNone(decision)
				self.assertEqual(decision[0], "deny")

	def test_asks_before_push(self) -> None:
		self.assertEqual(self.decide("git push origin main", "注意"), ("ask", "push の前の確認です。注意"))

	def test_denies_several_pushes_in_one_command(self) -> None:
		for command in ("git -C tools push && git push", "git push; git -C tools push"):
			with self.subTest(command=command):
				decision = self.decide(command)
				self.assertIsNotNone(decision)
				self.assertEqual(decision[0], "deny")
				self.assertIn("1回ずつ", decision[1])


class DecideReadonlyTest(unittest.TestCase):
	def test_allows_readonly_git(self) -> None:
		for command in ("git status", "git log --oneline", "git diff HEAD", "git -C tools status"):
			with self.subTest(command=command):
				self.assertIsNone(git_guard.decide_readonly(segments(command)))

	def test_denies_everything_else(self) -> None:
		for command in ("git commit -m x", "git log > out.txt", "git diff --output=x", "ls"):
			with self.subTest(command=command):
				decision = git_guard.decide_readonly(segments(command))
				self.assertIsNotNone(decision)
				self.assertEqual(decision[0], "deny")


if __name__ == "__main__":
	unittest.main()
