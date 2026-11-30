# JetBrains IDEの設定

競技プログラミングで使っている、IDEAのLive TemplateとJetBrains IDEのExternal Toolsです。IDEへの反映と取り込みは [IDE_SETUP.md](../docs/IDE_SETUP.md#テンプレートと共通設定の同期) を参照してください。

## Live Template

| ファイル                                      | 内容                               | 主な略語                                                  |
|-----------------------------------------------|------------------------------------|-----------------------------------------------------------|
| [CP IO](live-templates/CP%20IO.xml)           | FastScanner・FastPrinterの入出力   | `sni`、`sni2`、`snia`、`snim`、`repsni`、`sout`、`cout`   |
| [CP Syntax](live-templates/CP%20Syntax.xml)   | 基本の構文                         | `if`、`elif`、`else`、`while`、`str`                      |
| [CP Loop](live-templates/CP%20Loop.xml)       | ループと走査                       | `repi`、`rep`、`fora`、`ford`、`forbit`、`forsub0`        |
| [CP Snippet](live-templates/CP%20Snippet.xml) | 定型の処理                         | `bfsgrid`、`bfsgraph`、`iunpack`、`dright`、`imax`、`dbg` |
| [Java](live-templates/Java.xml)               | 置き換えた標準テンプレートの無効化 | `sout`、`soutc`、`St`、`else-if`                          |

入出力とループの一部は、解答テンプレート（[templates/java](../templates/java/README.md)）の `sc`、`out`、`di`、`dj`、`isValidRange` と、[Java Library](https://github.com/nsubaru11/competitive-programming-java-library) を前提にします。

### 2次元配列の要素を変数に分ける

`iunpack` は、配列名の文字をそのまま変数名にします。`uvc` なら `u`、`v`、`c` の3個、`xy` なら2個を宣言します。

| 略語       | 展開の例                                           |
|------------|----------------------------------------------------|
| `iunpack`  | `int u = uvc[i][0], v = uvc[i][1], c = uvc[i][2];` |
| `iunpackt` | `int u = uvc[0][i], v = uvc[1][i], c = uvc[2][i];` |

`long` には `lunpack`、`lunpackt` を使います。

## External Tools

| ファイル                                                    | 内容                                                    |
|-------------------------------------------------------------|---------------------------------------------------------|
| [IDEA](external-tools/idea/Competitive%20Programming.xml)   | Local Runnerでのテスト・提出と、AtCoderのモジュール作成 |
| [CLion](external-tools/clion/Competitive%20Programming.xml) | Local Runnerでのテスト・提出                            |
| [PyCharm](external-tools/pycharm/CP%20Python.xml)           | WSLのCPython・PyPy・Codonでの実行                       |
