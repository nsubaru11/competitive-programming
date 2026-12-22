"""code.py のテスト。実行の方法は docs/SITE.md に書いている。"""
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from solution_index.code import library_packages, split_template, used_classes

JAVA = """import lib.math.*;

int n = 1;

// region Fast IO
// region Input
class In {}
// endregion
class Out {}
// endregion

// region Debug
void debug() {}
// endregion

long answer;
"""


class SplitTemplateTest(unittest.TestCase):
	def assert_parts(self, code, expected):
		parts = split_template(code)
		self.assertEqual(parts, expected)
		self.assertEqual("".join(text for _, text in parts), code)

	def test_separates_template_regions(self):
		self.assert_parts(JAVA, [
			(False, "import lib.math.*;\n\nint n = 1;\n\n"),
			(True, "// region Fast IO\n// region Input\nclass In {}\n// endregion\nclass Out {}\n// endregion\n\n"),
			(True, "// region Debug\nvoid debug() {}\n// endregion\n\n"),
			(False, "long answer;\n"),
		])

	def test_code_without_region(self):
		self.assert_parts("\nprint(1)\n", [(False, "\nprint(1)\n")])
		self.assert_parts("", [])

	def test_region_without_end_continues_to_the_end_of_file(self):
		self.assert_parts("a\n# region io\nb\n\nc", [(False, "a\n"), (True, "# region io\nb\n\nc")])

	def test_end_without_region_is_ordinary_code(self):
		self.assert_parts("a\n// endregion\nb\n", [(False, "a\n// endregion\nb\n")])


class UsedClassesTest(unittest.TestCase):
	PACKAGES = {
		"lib.ds.unionfind": {"UnionFind", "WeightedUnionFind"},
		"lib.math": {"MathUtils"},
		"lib.io": {"FastScanner"},
	}

	def test_finds_classes_from_imported_packages(self):
		code = "import lib.ds.unionfind.*;\nimport lib.math.MathUtils;\nUnionFind uf; MathUtils.gcd(a, b);"
		self.assertEqual(used_classes(code, self.PACKAGES), ["MathUtils", "UnionFind"])

	def test_ignores_classes_that_do_not_appear(self):
		self.assertEqual(used_classes("import lib.ds.unionfind.*;\n// UnionFind を使わずに解く\nint n;", self.PACKAGES), [])

	def test_ignores_own_classes_and_input_output(self):
		self.assertEqual(used_classes("import lib.io.*;\nFastScanner in; class UnionFind {}", self.PACKAGES), [])

	def test_ignores_packages_that_no_longer_exist(self):
		self.assertEqual(used_classes("import lib.old.*;\nUnionFind uf;", self.PACKAGES), [])


class LibraryPackagesTest(unittest.TestCase):
	def test_collects_classes_by_package(self):
		with TemporaryDirectory() as source:
			for path in (
				"lib/ds/UnionFind.java",
				"lib/ds/fenwick/IntFenwickTree.java",
				"lib/ds/README.md",
				"example/UnionFindExample.java",
			):
				file = Path(source, path)
				file.parent.mkdir(parents=True, exist_ok=True)
				file.touch()
			self.assertEqual(library_packages(source), {
				"lib.ds": {"UnionFind"},
				"lib.ds.fenwick": {"IntFenwickTree"},
			})


if __name__ == "__main__":
	unittest.main()
