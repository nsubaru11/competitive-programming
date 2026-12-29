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


class UserscriptWarningTest(unittest.TestCase):
	def warn(self, versions: dict[str, tuple[str, str | None]], top: Path = git_guard.TOOLS_DIR) -> str:
		"""versions は、公開中と配布物が違う UserScript の、公開中と今のバージョン。"""

		def output(_directory: Path, *arguments: str) -> str | None:
			if arguments[0] == "rev-parse":
				return str(top)
			if arguments[0] == "diff":
				self.assertIn("origin/main", arguments)
				return "\n".join(f"userscripts/{name}/dist/{name}.user.js" for name in versions)
			revision, path = arguments[1].split(":")
			version = versions[path.split("/")[1]][0 if revision == "origin/main" else 1]
			return None if version is None else json.dumps({"version": version})

		with mock.patch.object(git_guard, "git_output", side_effect=output):
			return git_guard.userscript_warning(CWD)

	def test_warns_about_every_script_with_the_same_version(self) -> None:
		warning = self.warn({"A": ("1.0.0", "1.0.0"), "B": ("2.0.0", "2.0.1"), "C": ("3.1.0", "3.1.0")})
		self.assertIn("A（1.0.0）、C（3.1.0）", warning)
		self.assertNotIn("B（", warning)

	def test_no_warning(self) -> None:
		self.assertEqual(self.warn({}), "")
		self.assertEqual(self.warn({"A": ("1.0.0", "1.0.1")}), "")
		self.assertEqual(self.warn({"A": ("1.0.0", None)}), "")

	def test_ignores_other_repositories(self) -> None:
		other = git_guard.PROJECT_DIR / "library"
		self.assertEqual(self.warn({"A": ("1.0.0", "1.0.0")}, other), "")


class SubmoduleWarningTest(unittest.TestCase):
	def warn(self, ancestors: set[tuple[str, str]], after: str = "new", top: Path = git_guard.PROJECT_DIR) -> str:
		"""tools の参照だけを old から after に変えた push。ancestors は、祖先と子孫の組。"""

		def output(directory: Path, *arguments: str) -> str | None:
			if arguments[:2] == ("rev-parse", "--show-toplevel"):
				return str(top)
			if arguments[0] == "rev-parse":
				revision, path = arguments[1].split(":")
				return after if (revision, path) == ("HEAD", "tools") else "old"
			self.assertEqual(directory, git_guard.TOOLS_DIR)
			return "" if arguments[2:] in ancestors else None

		with mock.patch.object(git_guard, "git_output", side_effect=output):
			return git_guard.submodule_warning(CWD)

	def test_published_and_newer(self) -> None:
		self.assertEqual(self.warn({("new", "origin/main"), ("old", "new")}), "")

	def test_unchanged(self) -> None:
		self.assertEqual(self.warn(set(), after="old"), "")

	def test_warns_about_unpublished_commit(self) -> None:
		self.assertIn("tools のコミットが、公開中の main に含まれていません", self.warn({("old", "new")}))

	def test_warns_about_older_commit(self) -> None:
		self.assertIn("より古くなっています", self.warn({("new", "origin/main"), ("new", "old")}))

	def test_ignores_submodules(self) -> None:
		self.assertEqual(self.warn(set(), top=git_guard.TOOLS_DIR), "")


class DecidePreTest(unittest.TestCase):
	def decide(self, command: str):
		# push のときの git の呼び出しを避ける
		with (
			mock.patch.object(git_guard, "userscript_warning", return_value=""),
			mock.patch.object(git_guard, "submodule_warning", return_value=""),
		):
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
			"git status && git commit -a -m x",
			"cd tools && git -C . add -A",
		):
			with self.subTest(command=command):
				decision = self.decide(command)
				self.assertIsNotNone(decision)
				self.assertEqual(decision[0], "deny")

	def test_asks_before_push(self) -> None:
		decision = self.decide("git push origin main")
		self.assertIsNotNone(decision)
		self.assertEqual(decision[0], "ask")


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
