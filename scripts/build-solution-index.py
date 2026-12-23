"""サイトの検索で使う解答の索引を作り、out/solution-index.json に書き出す。

AtCoder の題名と難易度は、AtCoder Problems が公開している一覧から読む。読めなければ、何も書き出さずに失敗する。
"""
import json
from pathlib import Path
import sys

from solution_index.atcoder_problems import fetch_atcoder_problems
from solution_index.code import library_packages
from solution_index.index import build_index
from solution_index.naming import SolutionNames
from solution_index.repository import is_shallow, solved_dates, tracked_files

REPO = Path(__file__).resolve().parents[1]
LIBRARY = REPO / "library/java/src"
OUTPUT = REPO / "out/solution-index.json"


def main():
	packages = library_packages(LIBRARY)
	if not packages:
		sys.exit("library/java が空です。git submodule update --init library/java を実行してください。")
	if is_shallow(REPO):
		sys.exit("解いた日を調べるための履歴が足りません。git fetch --unshallow を実行してください。")
	files = tracked_files(REPO)
	index = build_index(
		REPO,
		files,
		names=SolutionNames(fetch_atcoder_problems()),
		packages=packages,
		dates=solved_dates(REPO, files),
	)
	solutions = index["solutions"]
	if not solutions:
		sys.exit("解答が見つかりません。")
	OUTPUT.parent.mkdir(exist_ok=True)
	OUTPUT.write_text(json.dumps(index, ensure_ascii=False, separators=(",", ":")), encoding="utf-8", newline="\n")
	size = OUTPUT.stat().st_size / 1e6
	print(f"{len(solutions)}件の解答を {OUTPUT.relative_to(REPO).as_posix()} に書き出しました（{size:.2f} MB）。")
	untitled = sorted({
		solution["contest"]
		for solution in solutions
		if solution["path"].startswith("atcoder/") and not solution["title"]
	})
	if untitled:
		print(f"題名が見つからない問題があるコンテスト：{'、'.join(untitled)}")


if __name__ == "__main__":
	main()
