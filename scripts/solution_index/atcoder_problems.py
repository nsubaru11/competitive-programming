"""AtCoder Problems が公開している一覧から、コンテストと問題の題名を読む。"""
from dataclasses import dataclass
import gzip
import json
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


class AtCoderProblems:
	"""AtCoder Problems の一覧。載っていないコンテストと問題は None を返す。"""

	def __init__(self, contests, problems, pairs):
		self._contests = {contest["id"]: contest["title"] for contest in contests}
		titles = {problem["id"]: problem["name"] for problem in problems}
		# 同じ問題を使った別のコンテスト（ABC と ARC の同時開催など）は、組の一覧にだけ載っている
		self._tasks = {
			(pair["contest_id"], pair["problem_index"]): Task(pair["problem_id"], titles[pair["problem_id"]])
			for pair in pairs
			if pair["problem_id"] in titles
		}

	def contest_title(self, contest):
		return self._contests.get(contest)

	def task(self, contest, letter):
		return self._tasks.get((contest, letter))


def fetch_atcoder_problems():
	"""3つの一覧を1回ずつ読む。読めなければ例外になる。"""
	contests = _fetch("contests.json")
	time.sleep(INTERVAL_SECONDS)
	problems = _fetch("problems.json")
	time.sleep(INTERVAL_SECONDS)
	return AtCoderProblems(contests, problems, _fetch("contest-problem.json"))


def _fetch(name):
	request = urllib.request.Request(RESOURCES + name, headers={"Accept-Encoding": "gzip"})
	with urllib.request.urlopen(request, timeout=30) as response:
		body = response.read()
		return json.loads(gzip.decompress(body) if response.headers["Content-Encoding"] == "gzip" else body)
