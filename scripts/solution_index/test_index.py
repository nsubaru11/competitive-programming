"""index.py のテスト。実行の方法は docs/SITE.md に書いている。"""
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from solution_index.atcoder_problems import AtCoderProblems
from solution_index.index import build_index
from solution_index.naming import SolutionNames

TEMPLATE = "// region Fast IO\nclass In {}\n// endregion\n"


class BuildIndexTest(unittest.TestCase):
	def setUp(self):
		folder = TemporaryDirectory()
		self.addCleanup(folder.cleanup)
		self.root = Path(folder.name)
		self.names = SolutionNames(AtCoderProblems(
			contests=[],
			problems=[{"id": "abc450_e", "name": "Fibonacci String"}],
			pairs=[{"contest_id": "abc450", "problem_id": "abc450_e", "problem_index": "E"}],
			models={"abc450_e": {"difficulty": 1234}},
		))

	def write(self, path, code):
		file = self.root / path
		file.parent.mkdir(parents=True, exist_ok=True)
		file.write_text(code, encoding="utf-8")
		return path

	def test_collects_solutions(self):
		files = [
			self.write("aoj/itp1/topic01/src/python/A.py", "print('Hello World')\n"),
			self.write("atcoder/abc/401-450/abc450/src/java/E.java", f"int e; // 解答\n{TEMPLATE}"),
			self.write("atcoder/abc/401-450/abc450/src/cpp/D.cpp", f"int d;\n{TEMPLATE}"),
			self.write("README.md", "# 解答\n"),
			self.write(".ide/idea/src/java/A.java", ""),
			self.write("atcoder/abc/401-450/abc450/src/java/data.txt", ""),
		]
		index = build_index(self.root, files, names=self.names, packages={}, dates={files[1]: "2026-03-14"})
		self.assertEqual(index["shared"], [TEMPLATE])
		self.assertEqual([(s["path"], s["language"], s["code"]) for s in index["solutions"]], [
			("atcoder/abc/401-450/abc450/src/cpp/D.cpp", "C++", ["int d;\n", 0]),
			("atcoder/abc/401-450/abc450/src/java/E.java", "Java", ["int e; // 解答\n", 0]),
			("aoj/itp1/topic01/src/python/A.py", "Python", ["print('Hello World')\n"]),
		])
		self.assertEqual([(s["title"], s["difficulty"], s["solved"]) for s in index["solutions"]], [
			("", None, ""),
			("Fibonacci String", 1234, "2026-03-14"),
			("", None, ""),
		])

	def test_decides_language_by_extension(self):
		files = [
			self.write("atcoder/abc/401-450/abc450/src/python/A.java", "int a;\n"),
			self.write("atcoder/abc/401-450/abc450/src/java/B.cpp", "int b;\n"),
			self.write("atcoder/abc/401-450/abc450/src/cpp/C.py", "c = 0\n"),
		]
		index = build_index(self.root, files, names=self.names, packages={}, dates={})
		self.assertEqual([s["language"] for s in index["solutions"]], ["Java", "C++", "Python"])


if __name__ == "__main__":
	unittest.main()
