/** 検索の条件。空の文字列は、条件が無いことを表す。 */
export type Conditions = {
	readonly query: string;
	/** コンテストの種類。 */
	readonly group: string;
	readonly language: string;
};

export function isEmpty({query, group, language}: Conditions): boolean {
	return query.trim() === "" && group === "" && language === "";
}
