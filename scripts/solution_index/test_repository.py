"""repository.py のテスト。実行の方法は docs/SITE.md に書いている。"""
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
import unittest

from solution_index.repository import tracked_files


class RepositoryTest(unittest.TestCase):
	def test_tracked_files_exclude_untracked_files(self):
		with TemporaryDirectory() as folder:
			for name in ("競技.java", "untracked.java"):
				Path(folder, name).touch()
			subprocess.run(["git", "-C", folder, "init", "--quiet"], check=True)
			subprocess.run(["git", "-C", folder, "add", "競技.java"], check=True)
			self.assertEqual(tracked_files(folder), ["競技.java"])


if __name__ == "__main__":
	unittest.main()
