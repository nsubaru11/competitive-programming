"""Git で管理している解答を、1つの索引にまとめる。"""
from pathlib import Path
import re

from solution_index.code import split_template, used_classes

# 拡張子ごとの、言語の名前
LANGUAGES = {"java": "Java", "cpp": "C++", "py": "Python"}
SOLUTION = re.compile(r"(?P<folders>[^./][^/]*/.+)/src/(?:java|cpp|python)/(?P<name>[^/]+)\.(?P<extension>java|cpp|py)")


def build_index(root, files, *, names, packages, dates):
	"""files のうちの解答から、索引を作る。

	names は解答の呼び方、packages はライブラリのパッケージごとのクラス、dates は解いた日。
	共通部分の文字は shared に1つずつ置き、解答からは番号で指す。どの解答も同じ内容を持つので、大きさが約4分の1になる。
	"""
	shared = {}
	entries = []
	for path in files:
		match = SOLUTION.fullmatch(path)
		if not match:
			continue
		code = Path(root, path).read_text(encoding="utf-8")
		name = names.of(f"{match['folders']}/{match['name']}")
		entries.append(((name.order, match["name"], path), {
			"path": path,
			"group": name.group,
			"contest": name.contest,
			"problem": name.problem,
			"variant": name.variant,
			"title": name.title,
			"url": name.url,
			"editorial": name.editorial,
			"difficulty": name.difficulty,
			"solved": dates.get(path, ""),
			"keys": name.keys,
			"language": LANGUAGES[match["extension"]],
			"libraries": used_classes(code, packages),
			"code": [
				shared.setdefault(text, len(shared)) if is_template else text
				for is_template, text in split_template(code)
			],
		}))
	entries.sort(key=lambda entry: entry[0])
	return {"shared": list(shared), "solutions": [solution for _, solution in entries]}
