"""解答のコードを、自分で書いた部分とテンプレートの共通部分に分け、使ったライブラリを調べる。"""
from pathlib import Path
import re

REGION = re.compile(r"\s*(?://|#)\s*(region|endregion)\b")
IMPORT = re.compile(r"^import\s+(lib(?:\.[a-z]\w*)+)\.(\*|[A-Z]\w*)\s*;", re.MULTILINE)
IMPORT_OR_COMMENT = re.compile(r"^import .*$|//.*$", re.MULTILINE)
CLASS_NAME = re.compile(r"\b[A-Z]\w*")
# 入出力はほとんどの解答が使うので、探す手がかりにならない
IGNORED_PACKAGE = "lib.io"


def split_template(code):
	"""コードを（共通部分か、文字）の並びに分ける。順につなぐと、元のコードに戻る。

	共通部分は、テンプレートが region と endregion のコメントで囲んでいる。閉じていなければ、ファイルの終わりまでとする。
	空行は、前の部分に含める。
	"""
	parts = []
	depth = 0
	for line in code.splitlines(keepends=True):
		mark = REGION.match(line)
		if mark and mark[1] == "region":
			depth += 1
			if depth == 1:
				parts.append((True, []))
		elif depth == 0 and (not parts or (parts[-1][0] and line.strip())):
			parts.append((False, []))
		parts[-1][1].append(line)
		if mark and mark[1] == "endregion" and depth > 0:
			depth -= 1
	return [(is_template, "".join(lines)) for is_template, lines in parts]


def library_packages(source):
	"""ライブラリのパッケージごとに、クラスの名前を集める。source は、lib のフォルダを置いた場所。"""
	packages = {}
	for file in Path(source, "lib").rglob("*.java"):
		package = ".".join(file.parent.relative_to(source).parts)
		packages.setdefault(package, set()).add(file.stem)
	return packages


def used_classes(code, packages):
	"""import したパッケージのクラスのうち、コードに名前が出てくるものを返す。"""
	names = set(CLASS_NAME.findall(IMPORT_OR_COMMENT.sub("", code)))
	used = set()
	for package, target in IMPORT.findall(code):
		if package == IGNORED_PACKAGE or package.startswith(f"{IGNORED_PACKAGE}."):
			continue
		imported = packages.get(package, set())
		used |= names & (imported if target == "*" else imported & {target})
	return sorted(used)
