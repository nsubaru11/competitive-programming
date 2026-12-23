"""Git で管理しているファイルと、その履歴を調べる。"""
import re
import subprocess

# 解答は「Solved: ABC483 [A ~ G] (Java)」のような題でコミットする。ほかの題は、過去の解答の取り込みや整理
SOLVED = re.compile(r"\b(?:re)?solved\b", re.IGNORECASE)


def tracked_files(root):
	"""Git で管理しているファイルのパス。手元にだけある解答を、索引に入れないために使う。"""
	return _git(root, "ls-files", "-z").split("\0")[:-1]


def is_shallow(root):
	"""履歴を、途中までしか取得していないか。"""
	return _git(root, "rev-parse", "--is-shallow-repository").strip() == "true"


def solved_dates(root, paths):
	"""paths のうち、解いた日が分かるファイルの日付（2026-12-21 の形）。

	題に Solved を含むコミットで追加した日を、解いた日とする。名前を変えたファイルは、追加したときまでさかのぼる。
	"""
	# その時点のパスから、今のパスを引く。履歴を新しいほうから読みながら、書き換えていく
	current = {path: path for path in paths}
	dates = {}
	log = _git(root, "log", "-M", "--diff-filter=AR", "--name-status", "-z", "--format=%x01%as %s")
	for commit in log.split("\x01")[1:]:
		header, _, changes = commit.partition("\0")
		date, _, subject = header.partition(" ")
		is_solved = SOLVED.search(subject)
		fields = iter(changes.strip("\n\0").split("\0"))
		for status in fields:
			if status.startswith("R"):
				old, new = next(fields), next(fields)
				if new in current:
					current[old] = current.pop(new)
			elif status == "A":
				path = current.pop(next(fields), None)
				if path and is_solved:
					dates[path] = date
	return dates


def _git(root, *arguments):
	return subprocess.run(["git", "-C", root, *arguments], capture_output=True, check=True).stdout.decode("utf-8")
