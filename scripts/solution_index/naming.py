"""フォルダとファイルの名前から、画面に出すコンテストと問題の名前を決める。"""
from dataclasses import dataclass, replace
from functools import partial
import re

ATCODER_SERIES = ("abc", "arc", "agc", "ahc", "awc")
NUMBERED_CONTEST = re.compile(r"(abc|arc|agc|ahc|awc)(\d+)")


@dataclass(frozen=True)
class SolutionName:
	"""1つの解答の呼び方。"""
	# 絞り込みに使う、コンテストの種類。公開した URL にも入るので、変えない
	group: str
	contest: str
	problem: str
	# 同じ問題の別の解答を区別する名前（C_2 の 2）
	variant: str = ""
	title: str = ""
	url: str = ""
	# 解説の URL
	editorial: str = ""
	# AtCoder の難易度。分からなければ None
	difficulty: int | None = None
	# 画面には出さないが、検索では当たる言葉
	keys: tuple[str, ...] = ()
	order: tuple = ()


class SolutionNames:
	"""解答の呼び方を決める。

	サイトごとに、置き場所の形と、名前を作る関数を並べる。画面にも、この順に並ぶ。
	どれにも合わない解答は、フォルダとファイルの名前をそのまま使い、最後に並べる。
	"""

	def __init__(self, atcoder_problems):
		self._rules = (
			(
				r"atcoder/(?P<series>[^/]+)/(?:.+/)?(?P<contest>[^/]+)/(?P<name>[^/]+)",
				partial(_atcoder, atcoder_problems),
			),
			(r"aoj/(?P<course>[^/]+)/topic(?P<topic>\d+)/(?P<name>[^/]+)", _aoj),
			(r"icpc/(?:.+/)?(?P<jag>jag)?prelim(?P<year>\d{4})(?P<edition>[^/]*)/(?P<name>[^/]+)", _icpc),
			(r"yukicoder/[^/]+/\D+(?P<number>\d+)(?:_(?P<variant>\w+))?", _yukicoder),
			(r"codeforces/div(?P<division>\d+)/round(?P<number>\d+)/(?P<name>[^/]+)", _codeforces),
			(r"(?P<folders>.+)/(?P<name>[^/]+)", _other),
		)

	def of(self, place):
		"""place は、src/<言語> と拡張子を除いたパス。例：atcoder/abc/401-450/abc450/C_2"""
		rank, name = next(
			(i, name_of(**match.groupdict()))
			for i, (pattern, name_of) in enumerate(self._rules)
			if (match := re.fullmatch(pattern, place))
		)
		return replace(name, order=(rank, *name.order))


def _split_variant(name):
	"""C_2 のような別の解答の名前を、問題の記号と、解答を区別する名前に分ける。"""
	problem, _, variant = name.partition("_")
	return problem, variant


def _atcoder(atcoder_problems, series, contest, name):
	problem, variant = _split_variant(name)
	# Java のクラス名は数字で始められないので、問題 001 は Q001 と書いている
	task = atcoder_problems.task(contest, problem) or atcoder_problems.task(contest, problem.removeprefix("Q"))
	keys = [contest, contest + problem]
	number = 0
	if numbered := NUMBERED_CONTEST.fullmatch(contest):
		contest_name = contest.upper()
		number = int(numbered[2])
		# abc058 は、abc58 でも当たるようにする
		keys += [f"{numbered[1]}{number}", f"{numbered[1]}{number}{problem}"]
	else:
		contest_name = atcoder_problems.contest_title(contest) or contest
	is_series = series in ATCODER_SERIES
	url = f"https://atcoder.jp/contests/{contest}/tasks/{task.id}" if task else ""
	return SolutionName(
		group=series.upper() if is_series else "AtCoder のほかのコンテスト",
		contest=contest_name,
		problem=problem,
		variant=variant,
		title=task.title if task else "",
		url=url,
		editorial=f"{url}/editorial" if url else "",
		# 点数を競う AHC の値は、ほかの問題の難易度と比べられない
		difficulty=task.difficulty if task and series != "ahc" else None,
		keys=(*keys, task.id) if task else tuple(keys),
		order=(ATCODER_SERIES.index(series) if is_series else len(ATCODER_SERIES), -number, contest),
	)


def _aoj(course, topic, name):
	letter, variant = _split_variant(name)
	problem = f"{course.upper()}_{int(topic)}_{letter}"
	return SolutionName(
		group="AOJ",
		contest="AOJ",
		problem=problem,
		variant=variant,
		url=f"https://onlinejudge.u-aizu.ac.jp/problems/{problem}",
		order=(course, int(topic)),
	)


def _icpc(jag, year, edition, name):
	# Regional_B は、別の解答ではなく、問題の名前
	problem, variant = _split_variant(name) if name[1:2] == "_" else (name, "")
	return SolutionName(
		group="ICPC",
		contest=f"{'JAG 模擬予選' if jag else 'ICPC 国内予選'} {year}{edition}",
		problem=problem,
		variant=variant,
		keys=(f"{jag or ''}prelim{year}{edition}",),
		order=(bool(jag), -int(year), edition),
	)


def _yukicoder(number, variant):
	return SolutionName(
		group="yukicoder",
		contest="yukicoder",
		problem=f"No.{int(number)}",
		variant=variant or "",
		url=f"https://yukicoder.me/problems/no/{int(number)}",
		order=(-int(number),),
	)


def _codeforces(division, number, name):
	problem, variant = _split_variant(name)
	return SolutionName(
		group="Codeforces",
		contest=f"Codeforces Round {number} (Div. {division})",
		problem=problem,
		variant=variant,
		order=(-int(number),),
	)


def _other(folders, name):
	site, *rest = folders.split("/")
	return SolutionName(group=site, contest=" ".join([site, *rest]), problem=name, order=(folders,))
