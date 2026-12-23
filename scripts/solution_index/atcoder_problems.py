"""AtCoder Problems が公開している一覧から、コンテストと問題の題名、問題の難易度を読む。"""
from dataclasses import dataclass
import gzip
import json
import math
import time
import urllib.request

RESOURCES = "https://kenkoooo.com/atcoder/resources/"
# AtCoder Problems は、続けて読むときに1秒以上空けるように求めている
INTERVAL_SECONDS = 1.1


@dataclass(frozen=True)
class Task:
	"""AtCoder の問題。id は、URL の最後に入る名前。"""
	id: str
	title: str
	# 推定した難易度。推定できない問題では None
	difficulty: int | None


class AtCoderProblems:
	"""AtCoder Problems の一覧。載っていないコンテストと問題は None を返す。"""

	def __init__(self, contests, problems, pairs, models):
		self._contests = {contest["id"]: contest["title"] for contest in contests}
		titles = {problem["id"]: problem["name"] for problem in problems}
		# 同じ問題を使った別のコンテスト（ABC と ARC の同時開催など）は、組の一覧にだけ載っている
		self._tasks = {
			(pair["contest_id"], pair["problem_index"]): Task(
				pair["problem_id"],
				titles[pair["problem_id"]],
				_displayed_difficulty(models.get(pair["problem_id"], {})),
			)
			for pair in pairs
			if pair["problem_id"] in titles
		}

	def contest_title(self, contest):
		return self._contests.get(contest)

	def task(self, contest, letter):
		return self._tasks.get((contest, letter))


def fetch_atcoder_problems():
	"""4つの一覧を1回ずつ読む。読めなければ例外になる。"""
	lists = []
	for name in ("contests.json", "problems.json", "contest-problem.json", "problem-models.json"):
		if lists:
			time.sleep(INTERVAL_SECONDS)
		lists.append(_fetch(name))
	return AtCoderProblems(*lists)


def _displayed_difficulty(model):
	"""AtCoder Problems の画面と同じ値にする。400 より低い値は、負にならないように直す。"""
	difficulty = model.get("difficulty")
	if difficulty is None:
		return None
	return round(difficulty if difficulty >= 400 else 400 / math.exp(1 - difficulty / 400))


def _fetch(name):
	request = urllib.request.Request(RESOURCES + name, headers={"Accept-Encoding": "gzip"})
	with urllib.request.urlopen(request, timeout=30) as response:
		body = response.read()
		return json.loads(gzip.decompress(body) if response.headers["Content-Encoding"] == "gzip" else body)
