"""check-ai-settings.py のテスト。"""
from importlib import util
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

spec = util.spec_from_file_location("check_ai_settings", Path(__file__).with_name("check-ai-settings.py"))
check = util.module_from_spec(spec)
spec.loader.exec_module(check)

HOOK = '"${CLAUDE_PROJECT_DIR}/.claude/hooks/git_guard.py", "%s"'


class AiSettingsTest(unittest.TestCase):
	def setUp(self):
		folder = TemporaryDirectory()
		self.addCleanup(folder.cleanup)
		self.root = Path(folder.name)
		for repository in check.REPOSITORIES:
			self.write(f"{repository}/AGENTS.md", "# AGENTS.md\n")
			self.write(f"{repository}/CLAUDE.md", "@AGENTS.md\n")
		for name in check.SKILLS:
			self.write_skill(name, manual=name in check.MANUAL_SKILLS)
		self.write("library/java/.claude/skills/add-class/SKILL.md", '---\nname: add-class\ndescription: "a: b"\n---\n')
		self.write(".claude/hooks/git_guard.py", "")
		self.write(".claude/settings.json", '{"args": [%s], "onFailure": "block"}' % (HOOK % "pre"))
		self.write(".claude/agents/scope-reviewer.md",
			"---\nname: scope-reviewer\ndescription: x\nhooks:\n  args: [%s]\n  onFailure: block\n---\n" % (HOOK % "readonly"))
		for name in check.COPILOT_INSTRUCTIONS:
			self.write(name, "[AGENTS.md](../AGENTS.md) 実装例\n")

	def write(self, name, text):
		path = self.root / name
		path.parent.mkdir(parents=True, exist_ok=True)
		path.write_text(text, encoding="utf-8")

	def write_skill(self, folder, name=None, description="x", manual=False):
		self.write(f".claude/skills/{folder}/SKILL.md",
			f"---\nname: {name or folder}\ndescription: {description}\n{'disable-model-invocation: true' if manual else 'model: x'}\n---\n")

	def assert_problem(self, text):
		found = check.problems(self.root)
		self.assertEqual(len(found), 1, found)
		self.assertIn(text, found[0])

	def test_no_problem(self):
		self.assertEqual(check.problems(self.root), [])

	def test_missing_import(self):
		self.write("tools/CLAUDE.md", "AGENTS.md\n")
		self.assert_problem("must import @AGENTS.md")

	def test_missing_skill(self):
		(self.root / ".claude/skills/verify/SKILL.md").unlink()
		self.assert_problem("missing")

	def test_wrong_skill_name(self):
		self.write_skill("commit", name="comit")
		self.assert_problem("name must be commit")

	def test_missing_description(self):
		self.write_skill("commit", description="")
		self.assert_problem("description is missing")

	def test_manual_skill_that_ai_can_start(self):
		self.write_skill("push")
		self.assert_problem("disable-model-invocation")

	def test_missing_hook_script(self):
		self.write(".claude/settings.json", '{"args": ["${CLAUDE_PROJECT_DIR}/.claude/hooks/guard.py", "pre"], "onFailure": "block"}')
		self.assert_problem("hook script does not exist")

	def test_wrong_hook_mode(self):
		self.write(".claude/settings.json", '{"args": [%s], "onFailure": "block"}' % (HOOK % "readonly"))
		self.assert_problem("hook mode must be pre")

	def test_hook_that_lets_failures_through(self):
		self.write(".claude/settings.json", '{"args": [%s]}' % (HOOK % "pre"))
		self.assert_problem("onFailure")

	def test_copilot_instructions_without_points(self):
		self.write(check.COPILOT_INSTRUCTIONS[0], "実装例\n")
		self.assert_problem("must mention (../AGENTS.md)")
		self.write(check.COPILOT_INSTRUCTIONS[0], "[AGENTS.md](../AGENTS.md)\n")
		self.assert_problem("must mention 実装例")


if __name__ == "__main__":
	unittest.main()
