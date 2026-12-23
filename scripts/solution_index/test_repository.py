"""repository.py のテスト。実行の方法は docs/SITE.md に書いている。"""
from datetime import datetime
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
import unittest

from solution_index.repository import is_shallow, solved_dates, tracked_files

# 古い順に、日付、コミットの題、変更。変更は git fast-import の書き方で、A だけは、そのファイルを足すことを表す
HISTORY = (
	("2026-01-01", "feat: 過去の解答を取り込み", ("A 競技/A.java",)),
	("2026-01-02", "Solved: ABC450 [B ~ D]", ("A 競技/B.java", "A 競技/C.java", "A 競技/D.java")),
	("2026-01-03", "refactor: フォルダを移動", ("R 競技 atcoder",)),
	("2026-01-04", "refactor: 解答を削除", ("D atcoder/D.java",)),
	("2026-01-05", "Resolved: ABC450 [C, D]", ("A atcoder/C_2.java", "A atcoder/D.java")),
)


def git(root, *arguments, **options):
	subprocess.run(["git", "-C", root, *arguments], check=True, **options)


def fast_import_stream():
	"""HISTORY を、git fast-import が読む形にする。git の起動は遅いので、1回でまとめて作る。"""
	lines = []
	for date, message, changes in HISTORY:
		time = int(datetime.fromisoformat(f"{date}T12:00:00+09:00").timestamp())
		lines += [
			"commit refs/heads/main",
			f"committer test <test@example.com> {time} +0900",
			f"data {len(message.encode())}",
			message,
		]
		for change in changes:
			if change.startswith("A "):
				path = change.removeprefix("A ")
				# 名前の変更を見分けられるように、中身をファイルごとに変える
				lines += [f"M 100644 inline {path}", f"data {len(path.encode())}", path]
			else:
				lines.append(change)
	return "\n".join([*lines, ""]).encode()


class RepositoryTest(unittest.TestCase):
	@classmethod
	def setUpClass(cls):
		folder = TemporaryDirectory()
		cls.addClassCleanup(folder.cleanup)
		cls.root = Path(folder.name, "repository")
		cls.root.mkdir()
		git(cls.root, "init", "--quiet", "--initial-branch=main")
		git(cls.root, "fast-import", "--quiet", input=fast_import_stream())
		git(cls.root, "read-tree", "HEAD")
		Path(cls.root, "untracked.java").touch()

	def test_tracked_files_exclude_untracked_files(self):
		self.assertEqual(tracked_files(self.root), [
			"atcoder/A.java", "atcoder/B.java", "atcoder/C.java", "atcoder/C_2.java", "atcoder/D.java",
		])

	def test_solved_dates(self):
		paths = ["atcoder/A.java", "atcoder/B.java", "atcoder/C_2.java", "atcoder/D.java", "untracked.java"]
		self.assertEqual(solved_dates(self.root, paths), {
			"atcoder/B.java": "2026-01-02",
			"atcoder/C_2.java": "2026-01-05",
			"atcoder/D.java": "2026-01-05",
		})

	def test_is_shallow(self):
		copy = self.root.with_name("copy")
		git(self.root, "clone", "--quiet", "--depth=1", self.root.as_uri(), copy)
		self.assertFalse(is_shallow(self.root))
		self.assertTrue(is_shallow(copy))


if __name__ == "__main__":
	unittest.main()
