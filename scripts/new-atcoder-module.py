"""AtCoderのJavaモジュールを用意し、IntelliJ IDEAへ登録する。

フォルダの実態を優先する。フォルダ・src/java・.imlのうち無いものだけを作り、
既にあるものはそのまま使う。modules.xmlには、無ければ登録する。
"""
import argparse
from pathlib import Path
import re

from idea_module import REPO, fail, prepare_module, range_of_50

ATCODER = REPO / "atcoder"
PREFIXES = ("abc", "arc", "agc", "awc", "ahc")
MODULE_NAME_PATTERN = re.compile(r"[A-Za-z0-9](?:[A-Za-z0-9._-]*[A-Za-z0-9_-])?\Z")


def resolve_module(module_name):
	"""モジュール名を正規化し、新しく作る場合のフォルダ（リポジトリからの相対パス）を返す。"""
	if not MODULE_NAME_PATTERN.fullmatch(module_name):
		fail(f"モジュール名に使えない文字が含まれています: {module_name}")

	lowered = module_name.lower()
	for prefix in PREFIXES:
		if not lowered.startswith(prefix):
			continue

		number = lowered[len(prefix):]
		if not number.isascii() or not number.isdigit():
			fail(f"コンテスト番号が不正です: {module_name}")

		contest_id = int(number)
		if contest_id < 1:
			fail(f"コンテスト番号は1以上にしてください: {module_name}")

		width = 4 if prefix == "awc" else 3
		module_name = prefix + f"{contest_id:0{width}d}"
		range_name = range_of_50(contest_id, width)
		return module_name, Path("atcoder") / prefix / range_name / module_name

	return module_name, Path("atcoder/other") / module_name


def find_existing_dir(module_name):
	"""atcoder配下に既にあるコンテストのフォルダを探し、リポジトリからの相対パスを返す。"""
	found = [
		path
		for pattern in (f"*/{module_name}", f"*/*/{module_name}")
		for path in ATCODER.glob(pattern)
	]
	if len(found) > 1:
		fail("同名のフォルダが複数あります: " + "、".join(path.relative_to(REPO).as_posix() for path in found))
	if found:
		if not found[0].is_dir():
			fail(f"フォルダではありません: {found[0].relative_to(REPO).as_posix()}")
		return found[0].relative_to(REPO)
	return None


def main():
	parser = argparse.ArgumentParser(description="AtCoderのJavaモジュールを用意します。")
	parser.add_argument("module_name", nargs="?", help="例: abc484。省略すると入力を求めます。")
	args = parser.parse_args()
	module_name = args.module_name
	if module_name is None:
		try:
			module_name = input("モジュール名: ")
		except EOFError:
			fail("モジュール名を入力してください。")
	module_name = module_name.strip()
	if not module_name:
		fail("モジュール名を入力してください。")

	module_name, relative_dir = resolve_module(module_name)
	existing_dir = find_existing_dir(module_name)
	if existing_dir is not None:
		relative_dir = existing_dir
	prepare_module(module_name, relative_dir)


if __name__ == "__main__":
	main()
