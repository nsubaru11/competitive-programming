"""check-doc-links.py のテスト。"""
from importlib import util
from pathlib import Path
import unittest

spec = util.spec_from_file_location("check_doc_links", Path(__file__).with_name("check-doc-links.py"))
check = util.module_from_spec(spec)
spec.loader.exec_module(check)

TARGET = """# 依存の定期確認
## `uv.lock` と [設定](a.md)（本体）
## 例
```sh
# コメント
```
## 例
"""


class LinkTest(unittest.TestCase):
	def test_anchors(self):
		self.assertEqual(check.anchors(TARGET), {"依存の定期確認", "uvlock-と-設定本体", "例", "例-1"})

	def test_problems(self):
		def read(path):
			return path in ("tools/a.md", "docs/b.md"), TARGET if path == "tools/a.md" else "# b"
		text = "[1](../tools/a.md#例) [2](../tools/a.md#無い) [3](../tools/c.md) [4](#b) [5](https://example.com/x#y)"
		self.assertEqual(check.problems("docs/b.md", text, read), [
			"docs/b.md: missing heading ../tools/a.md#無い",
			"docs/b.md: missing link target ../tools/c.md",
		])


if __name__ == "__main__":
	unittest.main()
