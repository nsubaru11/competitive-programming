/** コードの一部。文字列は自分で書いた部分で、数は共通部分（shared）の番号。 */
export type CodePart = string | number;

export type Solution = {
	/** リポジトリのルートからのパス。 */
	readonly path: string;
	/** 絞り込みに使う、コンテストの種類。 */
	readonly group: string;
	readonly contest: string;
	readonly problem: string;
	/** 同じ問題の別の解答を区別する名前。無ければ空。 */
	readonly variant: string;
	/** 問題の題名と URL、解説の URL。分からなければ空。 */
	readonly title: string;
	readonly url: string;
	readonly editorial: string;
	/** 難易度（AtCoder Problems の推定値）。分からなければ null。 */
	readonly difficulty: number | null;
	/** 画面には出さないが、検索では当たる言葉。 */
	readonly keys: readonly string[];
	readonly language: string;
	/** 使ったライブラリのクラス。 */
	readonly libraries: readonly string[];
	readonly code: readonly CodePart[];
};

/** 問題の記号。別の解答は、ファイル名と同じ形（D_2）にする。 */
export function problemName({problem, variant}: Solution): string {
	return variant === "" ? problem : `${problem}_${variant}`;
}

/** scripts/build-solution-index.py が作る索引。 */
export type SolutionIndex = {
	/** 多くの解答が同じ内容で持つ、テンプレートの共通部分。 */
	readonly shared: readonly string[];
	readonly solutions: readonly Solution[];
};

/** 検索の画面が読むデータ。サイトを作るときに、data.ts が作る。 */
export type SearchData = SolutionIndex & {
	/** 解答で使ったライブラリのクラスの名前と、その説明の URL。説明が無いクラスは入らない。 */
	readonly guides: Readonly<Record<string, string>>;
};
