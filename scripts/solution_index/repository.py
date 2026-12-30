"""Git で管理しているファイルを調べる。"""
import subprocess


def tracked_files(root):
	"""Git で管理しているファイルのパス。手元にだけある解答を、索引に入れないために使う。"""
	return _git(root, "ls-files", "-z").split("\0")[:-1]


def _git(root, *arguments):
	return subprocess.run(["git", "-C", root, *arguments], capture_output=True, check=True).stdout.decode("utf-8")
