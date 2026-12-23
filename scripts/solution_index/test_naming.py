"""naming.py のテスト。実行の方法は docs/SITE.md に書いている。"""
import unittest

from solution_index.atcoder_problems import AtCoderProblems
from solution_index.naming import SolutionNames

ATCODER_PROBLEMS = AtCoderProblems(
	contests=[
		{"id": "abc058", "title": "AtCoder Beginner Contest 058"},
		{"id": "typical90", "title": "競プロ典型 90 問"},
	],
	problems=[
		{"id": "abc450_e", "name": "Fibonacci String"},
		{"id": "arc071_a", "name": "怪文書"},
		{"id": "typical90_a", "name": "Yokan Party"},
		{"id": "ahc063_a", "name": "Colorful Ouroboros"},
	],
	pairs=[
		{"contest_id": "abc450", "problem_id": "abc450_e", "problem_index": "E"},
		{"contest_id": "abc058", "problem_id": "arc071_a", "problem_index": "C"},
		{"contest_id": "typical90", "problem_id": "typical90_a", "problem_index": "001"},
		{"contest_id": "ahc063", "problem_id": "ahc063_a", "problem_index": "A"},
	],
	models={
		"abc450_e": {"difficulty": 1234},
		"arc071_a": {"difficulty": -400},
		"typical90_a": {"is_experimental": True},
		"ahc063_a": {"difficulty": 3850},
	},
)


class SolutionNamesTest(unittest.TestCase):
	def setUp(self):
		self.names = SolutionNames(ATCODER_PROBLEMS)

	def assert_name(self, place, **expected):
		name = self.names.of(place)
		self.assertEqual({field: getattr(name, field) for field in expected}, expected)

	def test_atcoder_numbered_contest(self):
		self.assert_name(
			"atcoder/abc/401-450/abc450/E",
			group="ABC", contest="ABC450", problem="E", variant="", title="Fibonacci String",
			url="https://atcoder.jp/contests/abc450/tasks/abc450_e",
			editorial="https://atcoder.jp/contests/abc450/tasks/abc450_e/editorial",
		)
		self.assertIn("abc450_e", self.names.of("atcoder/abc/401-450/abc450/E").keys)

	def test_atcoder_problem_shared_with_another_contest(self):
		self.assert_name(
			"atcoder/abc/051-100/abc058/C_2",
			contest="ABC058", problem="C", variant="2", title="怪文書",
			url="https://atcoder.jp/contests/abc058/tasks/arc071_a",
			keys=("abc058", "abc058C", "abc58", "abc58C", "arc071_a"),
		)

	def test_atcoder_other_contest(self):
		self.assert_name(
			"atcoder/other/typical90/Q001",
			group="AtCoder のほかのコンテスト", contest="競プロ典型 90 問", problem="Q001", title="Yokan Party",
			url="https://atcoder.jp/contests/typical90/tasks/typical90_a",
		)

	def test_atcoder_difficulty(self):
		self.assert_name("atcoder/abc/401-450/abc450/E", difficulty=1234)
		# 低い値は、AtCoder Problems の画面と同じように、負にならない値に直す
		self.assert_name("atcoder/abc/051-100/abc058/C", difficulty=54)
		self.assert_name("atcoder/other/typical90/Q001", difficulty=None)
		self.assert_name("atcoder/ahc/051-100/ahc063/A", title="Colorful Ouroboros", difficulty=None)

	def test_atcoder_contest_that_is_not_listed(self):
		self.assert_name(
			"atcoder/other/wcpc2025/A",
			contest="wcpc2025", problem="A", title="", url="", editorial="", difficulty=None,
			keys=("wcpc2025", "wcpc2025A"),
		)

	def test_aoj(self):
		self.assert_name(
			"aoj/itp1/topic03/C_2",
			group="AOJ", contest="AOJ", problem="ITP1_3_C", variant="2",
			url="https://onlinejudge.u-aizu.ac.jp/problems/ITP1_3_C",
		)

	def test_icpc(self):
		self.assert_name(
			"icpc/prelim/prelim2024/D_3",
			group="ICPC", contest="ICPC 国内予選 2024", problem="D", variant="3", keys=("prelim2024",),
		)
		self.assert_name("icpc/prelim/prelim2024-mock/A", contest="ICPC 国内予選 2024-mock", keys=("prelim2024-mock",))
		self.assert_name("icpc/prelim/prelim2018/Regional_B", problem="Regional_B", variant="")
		self.assert_name("icpc/jag/prelim/jagprelim2025/A", contest="JAG 模擬予選 2025", keys=("jagprelim2025",))

	def test_yukicoder(self):
		self.assert_name(
			"yukicoder/0151-0200/Ni182",
			contest="yukicoder", problem="No.182", url="https://yukicoder.me/problems/no/182",
		)
		self.assert_name("yukicoder/3851-3900/No3888_2", problem="No.3888", variant="2")

	def test_codeforces(self):
		self.assert_name(
			"codeforces/div3/round1103/A",
			group="Codeforces", contest="Codeforces Round 1103 (Div. 3)", problem="A",
		)

	def test_unknown_place_keeps_folder_names(self):
		self.assert_name(
			"paiza/level-up/s-rank/dp_1",
			group="paiza", contest="paiza level-up s-rank", problem="dp_1", variant="", url="",
		)
		self.assert_name("icpc/asia/asia2026/A", group="icpc", contest="icpc asia asia2026", problem="A")

	def test_order(self):
		places = [
			"atcoder/abc/401-450/abc450/E",
			"atcoder/abc/051-100/abc058/C_2",
			"atcoder/arc/151-200/arc200/A",
			"atcoder/other/typical90/Q001",
			"aoj/itp1/topic03/C",
			"aoj/itp1/topic11/A",
			"icpc/prelim/prelim2024/A",
			"icpc/prelim/prelim2023/A",
			"icpc/jag/prelim/jagprelim2025/A",
			"yukicoder/3851-3900/No3888",
			"yukicoder/0151-0200/Ni182",
			"codeforces/div3/round1103/A",
			"paiza/level-up/s-rank/dp_1",
		]
		self.assertEqual(sorted(reversed(places), key=lambda place: self.names.of(place).order), places)


if __name__ == "__main__":
	unittest.main()
