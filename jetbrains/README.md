# JetBrains IDEの設定

競技プログラミングで使っている、IDEAのLive TemplateとJetBrains IDEのExternal Toolsです。IDEへの反映と取り込みは [IDE_SETUP.md](../docs/IDE_SETUP.md#テンプレートと共通設定の同期) を参照してください。

## Live Template

IDEの補完候補には、内容と具体例を表示します（`bfsgrid` と `bfsgraph` は内容だけです）。下の表の「展開の例」は、1行の展開では具体例です。複数行の展開は1行にまとめ、入力する箇所を変数名（`N`、`CONDITION` など）で、続きを書く箇所を `…` で表しています。

入出力とループの一部は、解答テンプレート（[templates/java](../templates/java/README.md)）の `sc`、`out`、`di`、`dj`、`isValidRange` と、[Java Library](https://github.com/nsubaru11/competitive-programming-java-library) を前提にします。

### CP IO

FastScanner・FastPrinterの入出力です。定義は[CP IO.xml](live-templates/CP%20IO.xml)にあります。

| 略語      | 内容                                    | 展開の例                                                                                                                                                         |
|-----------|-----------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `sn`      | String を1個読む                        | `String s = sc.next();`                                                                                                                                          |
| `sni`     | int を1個読む                           | `int n = sc.nextInt();`                                                                                                                                          |
| `snl`     | long を1個読む                          | `long k = sc.nextLong();`                                                                                                                                        |
| `snc`     | char を1個読む                          | `char c = sc.nextChar();`                                                                                                                                        |
| `snb`     | boolean を1個読む                       | `boolean b = sc.nextBoolean();`                                                                                                                                  |
| `sni0`    | int を1個読み、1を引く                  | `int u = sc.nextInt0();`                                                                                                                                         |
| `snl0`    | long を1個読み、1を引く                 | `long k = sc.nextLong0();`                                                                                                                                       |
| `sni2`    | int を2個読む                           | `int n = sc.nextInt(), m = sc.nextInt();`                                                                                                                        |
| `sni3`    | int を3個読む                           | `int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();`                                                                                                      |
| `sni4`    | int を4個読む                           | `int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt(), d = sc.nextInt();`                                                                                    |
| `snl2`    | long を2個読む                          | `long n = sc.nextLong(), m = sc.nextLong();`                                                                                                                     |
| `snl3`    | long を3個読む                          | `long a = sc.nextLong(), b = sc.nextLong(), c = sc.nextLong();`                                                                                                  |
| `snl4`    | long を4個読む                          | `long a = sc.nextLong(), b = sc.nextLong(), c = sc.nextLong(), d = sc.nextLong();`                                                                               |
| `snia`    | int の配列を読む                        | `int[] a = sc.nextInt(n);`                                                                                                                                       |
| `snla`    | long の配列を読む                       | `long[] a = sc.nextLong(n);`                                                                                                                                     |
| `snia0`   | int の配列を読み、各要素から1を引く     | `int[] p = sc.nextInt0(n);`                                                                                                                                      |
| `snla0`   | long の配列を読み、各要素から1を引く    | `long[] p = sc.nextLong0(n);`                                                                                                                                    |
| `snim`    | int の2次元配列を読む                   | `int[][] uv = sc.nextIntMat(m, 2);`                                                                                                                              |
| `snlm`    | long の2次元配列を読む                  | `long[][] a = sc.nextLongMat(h, w);`                                                                                                                             |
| `sncm`    | char の2次元配列を読む                  | `char[][] g = sc.nextCharMat(h, w);`                                                                                                                             |
| `sncs`    | char の配列を読む                       | `char[] s = sc.nextChars(n);`                                                                                                                                    |
| `snba`    | '.' を true とする boolean の配列を読む | `boolean[] b = sc.nextBoolean(n, '.');`                                                                                                                          |
| `repsni`  | int が0になるまで読む                   | `int NAME; while ((NAME = sc.nextInt()) != 0) { … }`                                                                                                             |
| `repsni2` | int 2個がすべて0になるまで読む          | `int NAME1, NAME2; while (((NAME1 = sc.nextInt()) \| (NAME2 = sc.nextInt())) != 0) { … }`                                                                        |
| `repsni3` | int 3個がすべて0になるまで読む          | `int NAME1, NAME2, NAME3; while (((NAME1 = sc.nextInt()) \| (NAME2 = sc.nextInt()) \| (NAME3 = sc.nextInt())) != 0) { … }`                                       |
| `repsni4` | int 4個がすべて0になるまで読む          | `int NAME1, NAME2, NAME3, NAME4; while (((NAME1 = sc.nextInt()) \| (NAME2 = sc.nextInt()) \| (NAME3 = sc.nextInt()) \| (NAME4 = sc.nextInt())) != 0) { … }`      |
| `repsnl`  | long が0になるまで読む                  | `long NAME; while ((NAME = sc.nextLong()) != 0) { … }`                                                                                                           |
| `repsnl2` | long 2個がすべて0になるまで読む         | `long NAME1, NAME2; while (((NAME1 = sc.nextLong()) \| (NAME2 = sc.nextLong())) != 0) { … }`                                                                     |
| `repsnl3` | long 3個がすべて0になるまで読む         | `long NAME1, NAME2, NAME3; while (((NAME1 = sc.nextLong()) \| (NAME2 = sc.nextLong()) \| (NAME3 = sc.nextLong())) != 0) { … }`                                   |
| `repsnl4` | long 4個がすべて0になるまで読む         | `long NAME1, NAME2, NAME3, NAME4; while (((NAME1 = sc.nextLong()) \| (NAME2 = sc.nextLong()) \| (NAME3 = sc.nextLong()) \| (NAME4 = sc.nextLong())) != 0) { … }` |
| `repsn`   | 文字列が # になるまで読む               | `String NAME; while (!(NAME = sc.next()).equals("#")) { … }`                                                                                                     |
| `repsnc`  | 文字配列が # で始まるまで読む           | `char[] NAME; while ((NAME = sc.nextChars())[0] != '#') { … }`                                                                                                   |
| `sout`    | 値を出力して改行                        | `out.println(ans);`                                                                                                                                              |
| `souta`   | 配列を1行で出力                         | `out.print(a).println();`                                                                                                                                        |
| `cout`    | char の配列を出力                       | `out.printChars(s);`                                                                                                                                             |
| `sysout`  | 標準出力へ1行出力                       | `System.out.println(ans);`                                                                                                                                       |
| `sni02`   | int を2個読み、1を引く                  | `int u = sc.nextInt0(), v = sc.nextInt0();`                                                                                                                      |
| `snl02`   | long を2個読み、1を引く                 | `long u = sc.nextLong0(), v = sc.nextLong0();`                                                                                                                   |

### CP Syntax

基本の構文です。定義は[CP Syntax.xml](live-templates/CP%20Syntax.xml)にあります。

| 略語           | 内容                 | 展開の例                    |
|----------------|----------------------|-----------------------------|
| `if`           | if 文                | `if (CONDITION) { … }`      |
| `elif`         | else if 節           | `else if (CONDITION) { … }` |
| `else`         | else 節              | `else { … }`                |
| `while`        | while 文             | `while (CONDITION) { … }`   |
| `str`          | String 型            | `String s`                  |
| `istreamrange` | 整数の範囲の Stream  | `IntStream.range(0, n)`     |
| `lstreamrange` | long の範囲の Stream | `LongStream.range(0, n)`    |

### CP Loop

ループと走査です。定義は[CP Loop.xml](live-templates/CP%20Loop.xml)にあります。

| 略語       | 内容                                | 展開の例                                                                                                           |
|------------|-------------------------------------|--------------------------------------------------------------------------------------------------------------------|
| `repi`     | i の昇順ループ                      | `for (int i = 0; i < N; i++) { … }`                                                                                |
| `repj`     | j の昇順ループ                      | `for (int j = 0; j < M; j++) { … }`                                                                                |
| `rrepi`    | i の降順ループ                      | `for (int i = N - 1; i >= 0; i--) { … }`                                                                           |
| `rep`      | 指定回数の繰り返し                  | `while (q-- > 0) { … }`                                                                                            |
| `fora`     | 拡張 for 文                         | `for (final TYPE ITEMSi : ITEMS) { … }`                                                                            |
| `ford`     | 4方向の走査                         | `for (int d = 0; d < 4; d++) { int ni = i + di[d], nj = j + dj[d]; if (!isValidRange(ni, nj, h, w)) continue; … }` |
| `ford8`    | 8方向の走査                         | `for (int d = 0; d < 8; d++) { int ni = i + di[d], nj = j + dj[d]; if (!isValidRange(ni, nj, h, w)) continue; … }` |
| `forbit`   | int の立っているビットを走査        | `for (int bits = mask; bits != 0; bits &= bits - 1) { int i = Integer.numberOfTrailingZeros(bits); … }`            |
| `forbitl`  | long の立っているビットを走査       | `for (long bits = mask; bits != 0; bits &= bits - 1) { int i = Long.numberOfTrailingZeros(bits); … }`              |
| `forsub`   | 部分集合列挙（空集合を除く）        | `for (int sub = MASK; sub != 0; sub = (sub - 1) & MASK) { … }`                                                     |
| `forsubl`  | long の部分集合列挙（空集合を除く） | `for (long sub = MASK; sub != 0; sub = (sub - 1) & MASK) { … }`                                                    |
| `forsub0`  | 部分集合列挙（空集合を含む）        | `for (int sub = MASK; sub >= 0; sub--) { sub &= MASK; … }`                                                         |
| `forsub0l` | long の部分集合列挙（空集合を含む） | `for (long sub = MASK; sub >= 0; sub--) { sub &= MASK; … }`                                                        |
| `rrepj`    | j の降順ループ                      | `for (int j = M - 1; j >= 0; j--) { … }`                                                                           |
| `rephw`    | h・w の二重ループ                   | `for (int i = 0; i < h; i++) { for (int j = 0; j < w; j++) { … } }`                                                |
| `repnm`    | n・m の二重ループ                   | `for (int i = 0; i < n; i++) { for (int j = 0; j < m; j++) { … } }`                                                |
| `repij`    | i・j の二重ループ（上限を入力）     | `for (int i = 0; i < N; i++) { for (int j = 0; j < M; j++) { … } }`                                                |

### CP Snippet

定型の処理です。定義は[CP Snippet.xml](live-templates/CP%20Snippet.xml)にあります。

| 略語       | 内容                               | 展開の例                                                                                               |
|------------|------------------------------------|--------------------------------------------------------------------------------------------------------|
| `bfsgrid`  | グリッドの BFS                     | 複数行（h・w と盤面を読み、左上から BFS）                                                              |
| `bfsgraph` | グラフの BFS                       | 複数行（n・m と辺を読み、頂点0から BFS）                                                               |
| `iunpack`  | arr[i][k] を int 変数に展開        | `int u = uvc[i][0], v = uvc[i][1], c = uvc[i][2];`                                                     |
| `lunpack`  | arr[i][k] を long 変数に展開       | `long u = uvc[i][0], v = uvc[i][1], c = uvc[i][2];`                                                    |
| `iunpackt` | arr[k][i] を int 変数に展開        | `int u = uvc[0][i], v = uvc[1][i], c = uvc[2][i];`                                                     |
| `lunpackt` | arr[k][i] を long 変数に展開       | `long u = uvc[0][i], v = uvc[1][i], c = uvc[2][i];`                                                    |
| `iunpij`   | 座標を次元ごとの変数に展開         | `int si = s[i][0], sj = s[i][1];`                                                                      |
| `lunpij`   | 座標を次元ごとの long 変数に展開   | `long si = s[i][0], sj = s[i][1];`                                                                     |
| `dright`   | 方向を右へ回転                     | `d = (d + 1) & 3;`                                                                                     |
| `dleft`    | 方向を左へ回転                     | `d = (d + 3) & 3;`                                                                                     |
| `dback`    | 方向を反転                         | `d ^= 2;`                                                                                              |
| `dmback`   | `\` の鏡で反射                     | `d ^= 1;`                                                                                              |
| `dmslash`  | `/` の鏡で反射                     | `d ^= 3;`                                                                                              |
| `imax`     | int の最大値                       | `Integer.MAX_VALUE`                                                                                    |
| `imin`     | int の最小値                       | `Integer.MIN_VALUE`                                                                                    |
| `lmax`     | long の最大値                      | `Long.MAX_VALUE`                                                                                       |
| `lmin`     | long の最小値                      | `Long.MIN_VALUE`                                                                                       |
| `stlen`    | 2つの配列の長さを n、m に取る      | `int n = s.length, m = t.length;`                                                                      |
| `dbg`      | 引数の評価も省けるデバッグ出力     | `if (DEBUG) debug(a);`                                                                                 |
| `isort2`   | int の2次元配列を2つの列でソート   | `sort(t, (o1, o2) -> o1[0] != o2[0] ? Integer.compare(o1[0], o2[0]) : Integer.compare(o1[1], o2[1]));` |
| `lsort2`   | long の2次元配列を2つの列でソート  | `sort(t, (o1, o2) -> o1[0] != o2[0] ? Long.compare(o1[0], o2[0]) : Long.compare(o1[1], o2[1]));`       |
| `ugraph`   | 無向グラフの辺を読む               | `UndirectedGraph graph = new UndirectedGraph(N, M); graph.setAll(sc::nextInt0, sc::nextInt0);`         |
| `dgraph`   | 有向グラフの辺を読む               | `DirectedGraph graph = new DirectedGraph(N, M); graph.setAll(sc::nextInt0, sc::nextInt0);`             |
| `isortk`   | int の2次元配列を指定の列でソート  | `sort(uvc, comparingInt(i -> i[2]));`                                                                  |
| `lsortk`   | long の2次元配列を指定の列でソート | `sort(uvc, comparingLong(i -> i[2]));`                                                                 |
| `hwij`     | 1次元の添字を行と列に分ける        | `final int i = u / w, j = u % w;`                                                                      |

`iunpack` 系は、配列名の文字をそのまま変数名にします。表は `uvc` を入力した例で、`xy` なら2個を宣言します。

`iunpij` と `lunpij` は、配列名に `i`、`j`、`k` … を付けた変数を宣言します。最後の添字の欄（`LAST`、初期値は1）を2にすると、`si`、`sj`、`sk` の3個になります。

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
