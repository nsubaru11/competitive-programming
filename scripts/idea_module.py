"""解答用のJavaモジュールを用意し、IntelliJ IDEAへ登録する。"""
from pathlib import Path
import re
import sys

REPO = Path(__file__).resolve().parents[1]
MODULES_XML = REPO / ".ide/idea/.idea/modules.xml"
MODULE_ENTRY_PATTERN = re.compile(r'<module\b[^>]*\sfilepath="([^"]*)"')

IML_TEMPLATE = """<?xml version="1.0" encoding="UTF-8"?>
<module type="JAVA_MODULE" version="4">
  <component name="NewModuleRootManager" inherit-compiler-output="true">
    <exclude-output />
    <content url="file://$MODULE_DIR$">
      <sourceFolder url="file://$MODULE_DIR$/src/java" isTestSource="false" />
    </content>
    <orderEntry type="inheritedJdk" />
    <orderEntry type="sourceFolder" forTests="false" />
    <orderEntry type="module" module-name="library.main" />
  </component>
</module>"""

EMPTY_MODULES_XML = """<?xml version="1.0" encoding="UTF-8"?>
<project version="4">
  <component name="ProjectModuleManager">
    <modules>
    </modules>
  </component>
</project>
"""


def fail(message):
	print(message, file=sys.stderr)
	raise SystemExit(1)


def range_of_50(number, width):
	start = (number - 1) // 50 * 50 + 1
	return f"{start:0{width}d}-{start + 49:0{width}d}"


def updated_modules_xml(iml_relative_path, module_name, recreate):
	"""modules.xmlの更新後の内容を返す。変更が不要ならNoneを返す。

	同じモジュール名で別のパスの登録が残っていれば取り除く。
	recreateがTrueなら、同じパスの登録も一度取り除いて登録し直す。
	"""
	if MODULES_XML.is_file():
		original = MODULES_XML.read_bytes()
		newline = "\r\n" if b"\r\n" in original else "\n"
		text = original.decode("utf-8")
	else:
		newline = "\n"
		text = EMPTY_MODULES_XML

	filepath = "$PROJECT_DIR$/../../" + iml_relative_path.as_posix()
	group = iml_relative_path.parent.parent.as_posix()
	suffix = f"/{module_name}.iml"
	lines = text.splitlines(keepends=True)
	kept = []
	registered = False
	removed_stale = False
	for line in lines:
		match = MODULE_ENTRY_PATTERN.search(line)
		if match:
			if match.group(1) == filepath and not recreate:
				registered = True
			elif match.group(1) == filepath or match.group(1).endswith(suffix):
				removed_stale = True
				continue
		kept.append(line)

	if registered:
		return "".join(kept).encode("utf-8") if removed_stale else None

	closing_indexes = [index for index, line in enumerate(kept) if "</modules>" in line]
	if len(closing_indexes) != 1:
		fail("modules.xmlに</modules>がありません。")
	closing_index = closing_indexes[0]
	indent = kept[closing_index][:len(kept[closing_index]) - len(kept[closing_index].lstrip())]
	entry = f'{indent}  <module fileurl="file://{filepath}" filepath="{filepath}" group="{group}" />{newline}'
	kept.insert(closing_index, entry)
	return "".join(kept).encode("utf-8")


def prepare_module(module_name, relative_dir):
	module_dir = REPO / relative_dir
	iml_path = module_dir / f"{module_name}.iml"
	source_dir = module_dir / "src/java"
	source_missing = not source_dir.is_dir()
	modules_content = updated_modules_xml(relative_dir / f"{module_name}.iml", module_name, source_missing)

	report = [f"フォルダ: {relative_dir.as_posix()}（{'既存を使用' if module_dir.is_dir() else '作成'}）"]
	if not source_missing:
		report.append("src/java: 既存を使用")
	else:
		source_dir.mkdir(parents=True, exist_ok=True)
		report.append("src/java: 作成")
	if iml_path.is_file():
		report.append(f"{iml_path.name}: 既存を使用")
	else:
		iml_path.write_bytes(IML_TEMPLATE.replace("\n", "\r\n").encode("utf-8"))
		report.append(f"{iml_path.name}: 作成")
	if modules_content is None:
		report.append("modules.xml: 登録済み")
	else:
		MODULES_XML.parent.mkdir(parents=True, exist_ok=True)
		MODULES_XML.write_bytes(modules_content)
		report.append("modules.xml: 登録")
	print("\n".join(report))
