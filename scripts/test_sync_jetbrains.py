"""sync-jetbrains.py と jetbrains_user_settings.py のテスト。同期元が無いときに、設定を消さないことを確かめる。"""
from importlib import util
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

import jetbrains_user_settings

spec = util.spec_from_file_location("sync_jetbrains", Path(__file__).with_name("sync-jetbrains.py"))
sync = util.module_from_spec(spec)
spec.loader.exec_module(sync)


def write(path, text="<x/>"):
	path.parent.mkdir(parents=True, exist_ok=True)
	path.write_text(text, encoding="utf-8")


class SettingsPlanTest(unittest.TestCase):
	def setUp(self):
		folder = TemporaryDirectory()
		self.addCleanup(folder.cleanup)
		self.root = Path(folder.name)
		self.idea = self.root / "idea/.idea"
		self.clion = self.root / "clion/.idea"
		for name, value in (("IDE_ROOT", self.root), ("SETTINGS_SOURCE", self.idea)):
			patcher = patch.object(sync, name, value)
			patcher.start()
			self.addCleanup(patcher.stop)

	def plan(self):
		notes = []
		plan = sync.settings_plan(notes)
		removed = {path.relative_to(self.clion).as_posix() for path, content in plan.items() if content is None}
		updated = {path.relative_to(self.clion).as_posix() for path, content in plan.items() if content is not None}
		return removed, updated, notes

	def test_nothing_is_configured(self):
		self.assertEqual(self.plan(), (set(), set(), []))

	def test_missing_source_keeps_the_files(self):
		for name in sync.MIRRORED:
			write(self.clion / name / "a.xml")
		removed, updated, notes = self.plan()
		self.assertEqual((removed, updated), (set(), set()))
		self.assertEqual(len(notes), 3)

	def test_only_the_missing_folder_is_skipped(self):
		for name in sync.MIRRORED:
			write(self.clion / name / "old.xml")
		write(self.idea / "codeStyles/Project.xml")
		removed, updated, notes = self.plan()
		self.assertEqual(removed, {"codeStyles/old.xml"})
		self.assertEqual(updated, {"codeStyles/Project.xml"})
		self.assertEqual(len(notes), 2)

	def test_empty_source_removes_the_files(self):
		write(self.clion / "scopes/old.xml")
		(self.idea / "scopes").mkdir(parents=True)
		self.assertEqual(self.plan(), ({"scopes/old.xml"}, set(), []))


class PullPlanTest(unittest.TestCase):
	def setUp(self):
		folder = TemporaryDirectory()
		self.addCleanup(folder.cleanup)
		self.live = Path(folder.name) / "live-templates"
		self.config = Path(folder.name) / "IntelliJIdea2026.1"
		self.config.mkdir()
		write(self.live / "Java.xml")
		for name, value in (("LIVE_SOURCE", self.live), ("TOOLS_SOURCE", Path(folder.name) / "none")):
			patcher = patch.object(jetbrains_user_settings, name, value)
			patcher.start()
			self.addCleanup(patcher.stop)

	def plan(self):
		notes = []
		plan = jetbrains_user_settings.pull_plan(None, lambda root, product: self.config, True, notes)
		return plan, notes

	def test_missing_folder_keeps_the_files(self):
		plan, notes = self.plan()
		self.assertEqual(plan, {})
		self.assertEqual(len(notes), 1)

	def test_empty_folder_removes_the_files(self):
		(self.config / "templates").mkdir()
		self.assertEqual(self.plan(), ({self.live / "Java.xml": None}, []))


if __name__ == "__main__":
	unittest.main()
