"""Live Template と External Tools について、リポジトリと IDE の間の書き込み内容を作る。"""
from fnmatch import fnmatch
from pathlib import Path
import subprocess
import sys
from xml.etree import ElementTree

from jetbrains_ides import IDES

SOURCE = Path(__file__).resolve().parents[1] / "jetbrains"
LIVE_SOURCE = SOURCE / "live-templates"
TOOLS_SOURCE = SOURCE / "external-tools"
# Live Template は Java 向けだけなので、IDEA を正とする
LIVE_PRODUCT = "IntelliJIdea"
# このリポジトリが管理するファイル名。ほかの名前のものには触れない
LIVE_PATTERNS = ("Java.xml", "CP *.xml")
TOOL_PATTERNS = ("CP *.xml", "Competitive Programming.xml")
# ユーザー名を公開しないように、WSL のホームはリポジトリでは置き換え文字にする
WSL_DISTRIBUTION = "Ubuntu"
WSL_HOME = "{WSL_HOME}"

def read_text(path):
	return path.read_text(encoding="utf-8").replace("\r\n", "\n")

def managed_files(folder, patterns):
	if not folder.is_dir():
		return {}
	return {path.name: path for path in sorted(folder.iterdir())
		if path.is_file() and any(fnmatch(path.name, pattern) for pattern in patterns)}

def wsl_home():
	if sys.platform != "win32":
		return None
	command = ["wsl.exe", "-d", WSL_DISTRIBUTION, "--exec", "printenv", "HOME"]
	result = subprocess.run(command, capture_output=True, text=True, errors="replace")
	home = result.stdout.strip()
	return home if result.returncode == 0 and home.startswith("/") else None

def xml_content(text):
	"""整形の違いを除いた XML の内容を返す。"""
	def walk(element):
		# IDE によっては空の context を書かないので、無いものとして扱う
		children = [walk(child) for child in element if child.tag != "context" or len(child)]
		return element.tag, sorted(element.attrib.items()), (element.text or "").strip(), children
	return walk(ElementTree.fromstring(text.encode("utf-8")))

def same_content(current, text):
	if current == text:
		return True
	try:
		return xml_content(current) == xml_content(text)
	except ElementTree.ParseError:
		return False

def add(result, target, text):
	# 改行コードや整形だけが違うファイルは、書き換えない
	if not target.is_file() or not same_content(read_text(target), text):
		result[target] = text.encode("utf-8")

def folder_pairs(config_root, latest_config, notes):
	"""(リポジトリのフォルダ, IDE のフォルダ, 管理するファイル名, 置き換えの要否) を返す。"""
	targets = [(LIVE_SOURCE, LIVE_PRODUCT, "templates", LIVE_PATTERNS, False)]
	# External Tools は、リポジトリにフォルダがある IDE だけを対象にする
	targets += [(TOOLS_SOURCE / ide.folder, ide.product, "tools", TOOL_PATTERNS, True)
		for ide in IDES if (TOOLS_SOURCE / ide.folder).is_dir()]
	for source, product, subfolder, patterns, substitute in targets:
		config = latest_config(config_root, product)
		if config is None:
			notes.append(product + " の設定フォルダが見つからないため、" + subfolder + " を同期しない")
			continue
		yield source, config / subfolder, patterns, substitute

def push_plan(config_root, latest_config, prune, notes):
	"""リポジトリから IDE へ書き込む内容。"""
	result = {}
	home = None
	for source, target, patterns, substitute in folder_pairs(config_root, latest_config, notes):
		desired = managed_files(source, patterns)
		for name, path in desired.items():
			text = read_text(path)
			if substitute and WSL_HOME in text:
				home = home or wsl_home()
				if home is None:
					notes.append("WSL のホームを取得できないため、" + name + " を同期しない")
					continue
				text = text.replace(WSL_HOME, home)
			add(result, target / name, text)
		if prune:
			for name, path in managed_files(target, patterns).items():
				if name not in desired:
					result[path] = None
	return result

def pull_plan(config_root, latest_config, prune, notes):
	"""IDE からリポジトリへ取り込む内容。"""
	result = {}
	home = None
	for source, target, patterns, substitute in folder_pairs(config_root, latest_config, notes):
		found = managed_files(target, patterns)
		for name, path in found.items():
			text = read_text(path)
			if substitute and "/home/" in text:
				home = home or wsl_home()
				if home is not None:
					text = text.replace(home, WSL_HOME)
			# 公開リポジトリなので、ユーザー名を含むパスが残るファイルは取り込まない
			if any(private in text for private in (str(Path.home()), Path.home().as_posix(), "/home/")):
				notes.append(name + " にユーザーのホームのパスがあるため、取り込まない")
				continue
			add(result, source / name, text)
		if prune and not target.is_dir():
			notes.append(target.parent.name + " に " + target.name + " フォルダが無いため、" + source.name + " のファイルを削除しない")
		elif prune:
			for name, path in managed_files(source, patterns).items():
				if name not in found:
					result[path] = None
	return result
