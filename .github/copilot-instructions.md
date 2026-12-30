# Copilot Instructions

このリポジトリの指示は [AGENTS.md](../AGENTS.md) に集約している。AGENTS.md と、作業するフォルダの `AGENTS.md`（`library/java`、`library/cpp`、`tools`）に従う。同じ規則を複数のファイルに書くと食い違うので、ここには要点だけを書く。

## 要点

- 競技プログラミングの解答、テンプレート、ライブラリ、補助ツールを管理する公開リポジトリ。
- 解答は作者が自分で書く。指示が無い限り、解答のリファクタリングや解法の作成はしない。
- ライブラリのアルゴリズムも、作者が自分で実装する。実装か実装例を頼まれたときのほかは、コードを編集せず、実装例も示さない。質問には文章と表で答える。
- インデントはタブ。書式は `.editorconfig` と `.clang-format` に従う。
- 基本の実行環境は JDK 24.0.2。`templates/java/Class17.java` と `library/java/src/lib/io/compat17/` だけは、Java 17 互換を保つ。
- 提出時は、`tools` の Local Runner が `lib.*` を単一ファイルへバンドルする。使い分けは [docs/LIBRARY_USAGE.md](../docs/LIBRARY_USAGE.md) にある。
- 文書を書くときは [docs/WRITING_RULES.md](../docs/WRITING_RULES.md) に従う。
