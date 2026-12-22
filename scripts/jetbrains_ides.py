"""同期スクリプトが扱う JetBrains の IDE の一覧。IDE を追加するときは、ここに1行足す。"""
from typing import NamedTuple

class Ide(NamedTuple):
	# .ide と jetbrains/external-tools で使うフォルダ名
	folder: str
	# IDE全体の設定フォルダの名前から、バージョンを除いたもの
	product: str
	# 起動中かどうかを調べる実行ファイル
	process: str
	# templates のうち、この IDE へ同期するフォルダ
	templates: str | None = None

IDES = (
	Ide("idea", "IntelliJIdea", "idea64.exe", templates="java"),
	Ide("pycharm", "PyCharm", "pycharm64.exe", templates="python"),
	Ide("clion", "CLion", "clion64.exe", templates="cpp"),
	Ide("webstorm", "WebStorm", "webstorm64.exe"),
	Ide("rustrover", "RustRover", "rustrover64.exe"),
	Ide("goland", "GoLand", "goland64.exe"),
	Ide("phpstorm", "PhpStorm", "phpstorm64.exe"),
)
