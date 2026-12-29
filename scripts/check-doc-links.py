"""本体の文書の相対リンクを調べる。submodule の中へのリンクは、本体が記録しているコミットの内容と照合する。"""
from pathlib import Path
import posixpath
import re
import subprocess
from urllib.parse import unquote, urlsplit

REPO = Path(__file__).resolve().parents[1]
DOCUMENTS = (":(glob)*.md", ".github/copilot-instructions.md",
	*(":(glob)" + folder + "/**/*.md" for folder in (".claude", "docs", "jetbrains", "templates")))
LINK = re.compile(r"\]\(([^)\s]+)\)")
HEADING = re.compile(r"#{1,6}\s+(.+?)\s*#*\s*$")
FENCE = re.compile(r"\s*(```|~~~)")

def git(*arguments, folder=REPO):
	"""コマンドの出力を返す。失敗したら None を返す。"""
	result = subprocess.run(["git", "-C", str(folder), *arguments], capture_output=True)
	return result.stdout.decode("utf-8") if result.returncode == 0 else None

def anchors(text):
	"""GitHub が見出しに付けるアンカーを返す。同じ見出しの2つ目からは、末尾に番号が付く。"""
	found = set()
	counts = {}
	fenced = False
	for line in text.splitlines():
		if FENCE.match(line):
			fenced = not fenced
		match = None if fenced else HEADING.match(line)
		if match:
			title = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", match[1]).lower()
			slug = re.sub(r"[^\w\- ]", "", title).replace(" ", "-")
			count = counts.get(slug, 0)
			counts[slug] = count + 1
			found.add(slug + "-" + str(count) if count else slug)
	return found

def recorded_commits():
	"""submodule のパスと、本体が記録しているコミットの対応を返す。"""
	lines = (line.split(None, 3) for line in git("ls-files", "-s").splitlines())
	return {path: commit for mode, commit, _, path in lines if mode == "160000"}

def document(path, commits):
	"""(リンク先があるか, Markdown の本文) を返す。"""
	for folder, commit in commits.items():
		if path == folder or path.startswith(folder + "/"):
			name = commit + ":" + path[len(folder) + 1:]
			markdown = path.endswith(".md")
			output = git(*(("show",) if markdown else ("cat-file", "-e")), name, folder=REPO / folder)
			return output is not None, output if markdown else None
	target = REPO / path
	return target.exists(), target.read_text(encoding="utf-8") if target.is_file() and target.suffix == ".md" else None

def problems(name, text, read):
	"""1つの文書の、たどれないリンクを返す。read はパスから document の結果を返す関数。"""
	result = []
	for link in LINK.findall(text):
		url = urlsplit(link)
		if url.scheme or url.netloc:
			continue
		path = posixpath.normpath(posixpath.join(posixpath.dirname(name), unquote(url.path))) if url.path else name
		exists, content = read(path)
		if not exists:
			result.append(f"{name}: missing link target {link}")
		elif url.fragment and content is not None and unquote(url.fragment).lower() not in anchors(content):
			result.append(f"{name}: missing heading {link}")
	return result

def main():
	commits = recorded_commits()
	empty = [folder for folder in commits if not (REPO / folder / ".git").exists()]
	if empty:
		raise SystemExit("Initialize the submodules first: " + ", ".join(empty))
	# Git の管理外にした個人用の文書は除く
	names = git("ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", *DOCUMENTS).split("\0")
	cache = {}
	def read(path):
		if path not in cache:
			cache[path] = document(path, commits)
		return cache[path]
	found = []
	for name in sorted(filter(None, names)):
		if (REPO / name).is_file():
			found += problems(name, (REPO / name).read_text(encoding="utf-8"), read)
	if found:
		raise SystemExit("\n".join(found))

if __name__ == "__main__":
	main()
