"""yukicoderの問題番号から50問単位のJavaモジュールを用意する。"""
import argparse
from pathlib import Path
import re

from idea_module import fail, prepare_module, range_of_50


def problem_number(value):
	match = re.fullmatch(r"(?:No\.?\s*)?([0-9]+)", value, re.IGNORECASE)
	if not match:
		match = re.fullmatch(r"https://yukicoder\.me/problems/no/([0-9]+)/?(?:[?#].*)?", value)
	if not match or int(match[1]) < 1:
		fail("1以上の問題番号（例: 3843、No3843）または /problems/no/ を含むyukicoderの問題URLを入力してください。")
	return int(match[1])


def main():
	parser = argparse.ArgumentParser(description="yukicoderのJavaモジュールを用意します。")
	parser.add_argument("problem", nargs="?", help="問題番号または問題URL。省略すると入力を求めます。")
	value = parser.parse_args().problem
	if value is None:
		try:
			value = input("問題番号または問題URL: ")
		except EOFError:
			fail("問題番号または問題URLを入力してください。")

	number = problem_number(value.strip())
	group = range_of_50(number, 4)
	directory = Path("yukicoder") / group
	prepare_module(f"yukicoder-{group}", directory)
	print(f"Javaクラス: No{number}（{directory.as_posix()}/src/java）")


if __name__ == "__main__":
	main()
