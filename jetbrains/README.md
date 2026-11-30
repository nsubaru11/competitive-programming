# JetBrains IDEの設定

競技プログラミングで使っている、IDEAのLive TemplateとJetBrains IDEのExternal Toolsです。IDEへの反映と取り込みは [IDE_SETUP.md](../docs/IDE_SETUP.md#テンプレートと共通設定の同期) を参照してください。

## Live Template

展開の例では、入力する箇所を変数名（`var`、`CONDITION` など）で、続きを書く箇所を `…` で表しています。複数行の展開は1行にまとめています。

入出力とループの一部は、解答テンプレート（[templates/java](../templates/java/README.md)）の `sc`、`out`、`di`、`dj`、`isValidRange` と、[Java Library](https://github.com/nsubaru11/competitive-programming-java-library) を前提にします。

### CP IO

FastScanner・FastPrinterの入出力です。定義は[CP IO.xml](live-templates/CP%20IO.xml)にあります。

| 略語      | 内容                                    | 展開の例                                                                                                                                                 |
|-----------|-----------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------|
| `sn`      | String を1個読む                        | `String var = sc.next();`                                                                                                                                |
| `sni`     | int を1個読む                           | `int var = sc.nextInt();`                                                                                                                                |
| `snl`     | long を1個読む                          | `long var = sc.nextLong();`                                                                                                                              |
| `snc`     | char を1個読む                          | `char var = sc.nextChar();`                                                                                                                              |
| `snb`     | boolean を1個読む                       | `boolean var = sc.nextBoolean();`                                                                                                                        |
| `sni0`    | int を1個読み、1を引く                  | `int var = sc.nextInt0();`                                                                                                                               |
| `snl0`    | long を1個読み、1を引く                 | `long var = sc.nextLong0();`                                                                                                                             |
| `sni2`    | int を2個読む                           | `int var1 = sc.nextInt(), var2 = sc.nextInt();`                                                                                                          |
| `sni3`    | int を3個読む                           | `int var1 = sc.nextInt(), var2 = sc.nextInt(), var3 = sc.nextInt();`                                                                                     |
| `sni4`    | int を4個読む                           | `int var1 = sc.nextInt(), var2 = sc.nextInt(), var3 = sc.nextInt(), var4 = sc.nextInt();`                                                                |
| `snl2`    | long を2個読む                          | `long var1 = sc.nextLong(), var2 = sc.nextLong();`                                                                                                       |
| `snl3`    | long を3個読む                          | `long var1 = sc.nextLong(), var2 = sc.nextLong(), var3 = sc.nextLong();`                                                                                 |
| `snl4`    | long を4個読む                          | `long var1 = sc.nextLong(), var2 = sc.nextLong(), var3 = sc.nextLong(), var4 = sc.nextLong();`                                                           |
| `snia`    | int の配列を読む                        | `int[] var = sc.nextInt(var2);`                                                                                                                          |
| `snla`    | long の配列を読む                       | `long[] var = sc.nextLong(var2);`                                                                                                                        |
| `snia0`   | int の配列を読み、各要素から1を引く     | `int[] var = sc.nextInt0(var2);`                                                                                                                         |
| `snla0`   | long の配列を読み、各要素から1を引く    | `long[] var = sc.nextLong0(var2);`                                                                                                                       |
| `snim`    | int の2次元配列を読む                   | `int[][] NAME = sc.nextIntMat(H, W);`                                                                                                                    |
| `sncs`    | char の配列を読む                       | `char[] var1 = sc.nextChars(var2);`                                                                                                                      |
| `snba`    | '.' を true とする boolean の配列を読む | `boolean[] var1 = sc.nextBoolean(var2, '.');`                                                                                                            |
| `repsni`  | int が0になるまで読む                   | `int var; while ((var = sc.nextInt()) != 0) { … }`                                                                                                       |
| `repsni2` | int 2個がすべて0になるまで読む          | `int var1, var2; while (((var1 = sc.nextInt()) \| (var2 = sc.nextInt())) != 0) { … }`                                                                    |
| `repsni3` | int 3個がすべて0になるまで読む          | `int var1, var2, var3; while (((var1 = sc.nextInt()) \| (var2 = sc.nextInt()) \| (var3 = sc.nextInt())) != 0) { … }`                                     |
| `repsni4` | int 4個がすべて0になるまで読む          | `int var1, var2, var3, var4; while (((var1 = sc.nextInt()) \| (var2 = sc.nextInt()) \| (var3 = sc.nextInt()) \| (var4 = sc.nextInt())) != 0) { … }`      |
| `repsnl`  | long が0になるまで読む                  | `long var; while ((var = sc.nextLong()) != 0) { … }`                                                                                                     |
| `repsnl2` | long 2個がすべて0になるまで読む         | `long var1, var2; while (((var1 = sc.nextLong()) \| (var2 = sc.nextLong())) != 0) { … }`                                                                 |
| `repsnl3` | long 3個がすべて0になるまで読む         | `long var1, var2, var3; while (((var1 = sc.nextLong()) \| (var2 = sc.nextLong()) \| (var3 = sc.nextLong())) != 0) { … }`                                 |
| `repsnl4` | long 4個がすべて0になるまで読む         | `long var1, var2, var3, var4; while (((var1 = sc.nextLong()) \| (var2 = sc.nextLong()) \| (var3 = sc.nextLong()) \| (var4 = sc.nextLong())) != 0) { … }` |
| `repsn`   | 文字列が # になるまで読む               | `String var; while (!(var = sc.next()).equals("#")) { … }`                                                                                               |
| `repsnc`  | 文字配列が # で始まるまで読む           | `char[] var; while ((var = sc.nextChars())[0] != '#') { … }`                                                                                             |
| `sout`    | out.println()                           | `out.println(CONDITION);`                                                                                                                                |
| `souta`   | out.print(配列).println()               | `out.print(CONDITION).println();`                                                                                                                        |
| `cout`    | out.printChars()                        | `out.printChars(charArray);`                                                                                                                             |
| `sysout`  | System.out.println()                    | `System.out.println(…);`                                                                                                                                 |

### CP Syntax

基本の構文です。定義は[CP Syntax.xml](live-templates/CP%20Syntax.xml)にあります。

| 略語           | 内容              | 展開の例                        |
|----------------|-------------------|---------------------------------|
| `if`           | if 文             | `if (CONDITION) { … }`          |
| `elif`         | else if 節        | `else if (CONDITION) { … }`     |
| `else`         | else 節           | `else { … }`                    |
| `while`        | while 文          | `while (CONDITION) { … }`       |
| `str`          | String            | `String …`                      |
| `istreamrange` | IntStream.range() | `IntStream.range(var1, var2).…` |

### CP Loop

ループと走査です。定義は[CP Loop.xml](live-templates/CP%20Loop.xml)にあります。

| 略語      | 内容                          | 展開の例                                                                                                           |
|-----------|-------------------------------|--------------------------------------------------------------------------------------------------------------------|
| `repi`    | i の昇順ループ                | `for (int i = 0; i < var; i++) { … }`                                                                              |
| `repj`    | j の昇順ループ                | `for (int j = 0; j < var; j++) { … }`                                                                              |
| `rrepi`   | i の降順ループ                | `for (int i = var - 1; i >= 0; i--) { … }`                                                                         |
| `rep`     | 指定回数の繰り返し            | `while (var-- > 0) { … }`                                                                                          |
| `fora`    | 拡張 for 文                   | `for (final TYPE vari : var) { … }`                                                                                |
| `ford`    | 4方向の走査                   | `for (int d = 0; d < 4; d++) { int ni = i + di[d], nj = j + dj[d]; if (!isValidRange(ni, nj, h, w)) continue; … }` |
| `ford8`   | 8方向の走査                   | `for (int d = 0; d < 8; d++) { int ni = i + di[d], nj = j + dj[d]; if (!isValidRange(ni, nj, h, w)) continue; … }` |
| `forbit`  | int の立っているビットを走査  | `for (int bits = mask; bits != 0; bits &= bits - 1) { int i = Integer.numberOfTrailingZeros(bits); … }`            |
| `forbitl` | long の立っているビットを走査 | `for (long bits = mask; bits != 0; bits &= bits - 1) { int i = Long.numberOfTrailingZeros(bits); … }`              |
| `forsub`  | 部分集合列挙（空集合を除く）  | `for (int sub = MASK; sub != 0; sub = (sub - 1) & MASK) { … }`                                                     |
| `forsub0` | 部分集合列挙（空集合を含む）  | `for (int sub = MASK; sub >= 0; sub--) { sub &= MASK; … }`                                                         |

### CP Snippet

定型の処理です。定義は[CP Snippet.xml](live-templates/CP%20Snippet.xml)にあります。

| 略語       | 内容                           | 展開の例                                            |
|------------|--------------------------------|-----------------------------------------------------|
| `bfsgrid`  | グリッドの BFS                 | 複数行（h・w と盤面を読み、左上から BFS）           |
| `bfsgraph` | グラフの BFS                   | 複数行（n・m と辺を読み、頂点0から BFS）            |
| `iunpack`  | int：arr[i][k] を変数に展開    | `int u = uvc[i][0], v = uvc[i][1], c = uvc[i][2];`  |
| `lunpack`  | long：arr[i][k] を変数に展開   | `long u = uvc[i][0], v = uvc[i][1], c = uvc[i][2];` |
| `iunpackt` | int：arr[k][i] を変数に展開    | `int u = uvc[0][i], v = uvc[1][i], c = uvc[2][i];`  |
| `lunpackt` | long：arr[k][i] を変数に展開   | `long u = uvc[0][i], v = uvc[1][i], c = uvc[2][i];` |
| `dright`   | 方向を右へ回転                 | `d = (d + 1) & 3;`                                  |
| `dleft`    | 方向を左へ回転                 | `d = (d + 3) & 3;`                                  |
| `dback`    | 方向を反転                     | `d ^= 2;`                                           |
| `dmback`   | `\` の鏡で反射                 | `d ^= 1;`                                           |
| `dmslash`  | `/` の鏡で反射                 | `d ^= 3;`                                           |
| `imax`     | Integer.MAX_VALUE              | `Integer.MAX_VALUE`                                 |
| `imin`     | Integer.MIN_VALUE              | `Integer.MIN_VALUE`                                 |
| `lmax`     | Long.MAX_VALUE                 | `Long.MAX_VALUE`                                    |
| `lmin`     | Long.MIN_VALUE                 | `Long.MIN_VALUE`                                    |
| `stlen`    | 2つの配列の長さを n、m に取る  | `int n = s.length, m = t.length;`                   |
| `dbg`      | 引数の評価も省けるデバッグ出力 | `if (DEBUG) debug(ARGS);`                           |

`iunpack` 系は、配列名の文字をそのまま変数名にします。表は `uvc` を入力した例で、`xy` なら2個を宣言します。

### Java（標準テンプレートの無効化）

使わない標準テンプレート（自作に置き換えたものなど）を無効にします。定義は[Java.xml](live-templates/Java.xml)にあります。

| 無効にした略語 | 標準の展開                | 代わりに使うもの         |
|----------------|---------------------------|--------------------------|
| `St`           | `String`                  | CP Syntaxの `str`        |
| `sout`         | `System.out.println(…);`  | CP IOの `sout`、`sysout` |
| `soutc`        | `System.out::println`     | なし                     |
| `else-if`      | `else if(CONDITION){ … }` | CP Syntaxの `elif`       |

## External Tools

### IDEA

定義は[Competitive Programming.xml](external-tools/idea/Competitive%20Programming.xml)にあります。

| ツール                    | 内容                                                    |
|---------------------------|---------------------------------------------------------|
| CP: サンプルテスト        | Local Runnerで、現在の解答をサンプルでテストします。    |
| CP: 提出                  | Local Runnerで、現在の解答を提出します。                |
| CP: 提出用コードをコピー  | 提出用のコードをクリップボードへコピーします。          |
| CP: ローカルテスト        | 手元の `.in` と `.out` を使い、オフラインで判定します。 |
| CP: AtCoderモジュール作成 | AtCoderのコンテストのJavaモジュールを作ります。         |

### CLion

定義は[Competitive Programming.xml](external-tools/clion/Competitive%20Programming.xml)にあります。

| ツール                   | 内容                                                    |
|--------------------------|---------------------------------------------------------|
| CP: サンプルテスト       | Local Runnerで、現在の解答をサンプルでテストします。    |
| CP: 提出                 | Local Runnerで、現在の解答を提出します。                |
| CP: 提出用コードをコピー | 提出用のコードをクリップボードへコピーします。          |
| CP: ローカルテスト       | 手元の `.in` と `.out` を使い、オフラインで判定します。 |

### PyCharm

定義は[CP Python.xml](external-tools/pycharm/CP%20Python.xml)にあります。

| ツール         | 内容                                                       |
|----------------|------------------------------------------------------------|
| CPython 3.13.7 | 現在のファイルを WSL の CPython で実行します。             |
| PyPy 7.3.20    | 現在のファイルを WSL の PyPy で実行します。                |
| Codon 0.19.3   | 現在のファイルを WSL の Codon でコンパイルして実行します。 |
