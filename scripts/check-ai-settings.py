"""AI 向けの設定（指示の取り込み、skill、agent、hook）の登録漏れと参照先の誤りを調べる。指示の内容は調べない。"""
from pathlib import Path
import json
import re

REPO = Path(__file__).resolve().parents[1]
# 本体と submodule のフォルダ
REPOSITORIES = (".", "library/cpp", "library/java", "tools")
COPILOT_INSTRUCTIONS = (".github/copilot-instructions.md", "library/java/.github/copilot-instructions.md")
# Copilot の指示に欠かせない語。機能によっては、AGENTS.md を読まずにこのファイルだけを読む
COPILOT_POINTS = ("(../AGENTS.md)", "実装例")
# 外から見える操作をするので、利用者が呼んだときだけ使う skill
MANUAL_SKILLS = {"push", "solved"}
SKILLS = MANUAL_SKILLS | {"commit", "quality", "verify"}
HOOK_SCRIPT = re.compile(r"\$\{CLAUDE_PROJECT_DIR\}/([^\"]+\.py)\"\s*,\s*\"(\w+)\"")

def frontmatter(text):
	"""冒頭の YAML の、いちばん上の階層にある「キー: 値」を返す。"""
	match = re.match(r"---\n(.*?)\n---\n", text, re.DOTALL)
	pairs = re.findall(r"^([\w-]+):[ \t]*(.*)$", match[1], re.MULTILINE) if match else []
	return {key: value.strip().strip('"') for key, value in pairs}

def instruction_problems(folder):
	"""CLAUDE.md が、隣の AGENTS.md を取り込んでいるか。"""
	claude = folder / "CLAUDE.md"
	if not (folder / "AGENTS.md").is_file():
		return [f"{folder}: AGENTS.md is missing"]
	if not claude.is_file() or "@AGENTS.md" not in claude.read_text(encoding="utf-8").splitlines():
		return [f"{claude}: must import @AGENTS.md"]
	return []

def named_problems(path, name):
	"""skill か agent の名前が、置き場所と同じで、説明があるか。"""
	if not path.is_file():
		return [f"{path}: missing"]
	fields = frontmatter(path.read_text(encoding="utf-8"))
	result = []
	if fields.get("name") != name:
		result.append(f"{path}: name must be {name}")
	if not fields.get("description"):
		result.append(f"{path}: description is missing")
	return result

def skill_problems(folder):
	found = {path.parent.name for path in folder.glob("*/SKILL.md")}
	result = []
	for name in sorted(SKILLS | found):
		path = folder / name / "SKILL.md"
		result += named_problems(path, name)
		if path.is_file():
			manual = frontmatter(path.read_text(encoding="utf-8")).get("disable-model-invocation") == "true"
			if manual != (name in MANUAL_SKILLS):
				result.append(f"{path}: disable-model-invocation does not match MANUAL_SKILLS")
	return result

def hook_problems(path, text, mode, root):
	"""hook が、実在するスクリプトを正しいモードで呼び、失敗したときに止めるか。"""
	hooks = HOOK_SCRIPT.findall(text)
	if not hooks:
		return [f"{path}: the git guard hook is missing"]
	result = []
	for script, actual in hooks:
		if not (root / script).is_file():
			result.append(f"{path}: hook script does not exist: {script}")
		if actual != mode:
			result.append(f"{path}: hook mode must be {mode}: {actual}")
	if len(re.findall(r'"?onFailure"?: "?block"?', text)) < len(hooks):
		result.append(f"{path}: the hook must set onFailure to block")
	return result

def problems(root):
	result = []
	for repository in REPOSITORIES:
		result += instruction_problems(root / repository)
	result += skill_problems(root / ".claude/skills")
	result += named_problems(root / "library/java/.claude/skills/add-class/SKILL.md", "add-class")
	reviewer = root / ".claude/agents/scope-reviewer.md"
	result += named_problems(reviewer, "scope-reviewer")
	if reviewer.is_file():
		result += hook_problems(reviewer, reviewer.read_text(encoding="utf-8"), "readonly", root)
	settings = root / ".claude/settings.json"
	text = settings.read_text(encoding="utf-8")
	json.loads(text)
	result += hook_problems(settings, text, "pre", root)
	for name in COPILOT_INSTRUCTIONS:
		path = root / name
		text = path.read_text(encoding="utf-8") if path.is_file() else ""
		result += [f"{path}: must mention {point}" for point in COPILOT_POINTS if point not in text]
	return result

def main():
	found = problems(REPO)
	if found:
		raise SystemExit("\n".join(found))
	print(f"Checked the instructions of {len(REPOSITORIES)} repositories, {len(SKILLS) + 1} skills, 1 agent and 2 hooks.")

if __name__ == "__main__":
	main()
