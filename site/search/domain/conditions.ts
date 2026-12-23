/** 検索の条件。空の文字列は、条件が無いことを表す。 */
export type Conditions = {
	readonly query: string;
	/** コンテストの種類。 */
	readonly group: string;
	/** 難易度の色（difficulty.ts の COLORS の id）。 */
	readonly color: string;
	readonly language: string;
	/** 並べ方（order.ts の ORDERS の id）。 */
	readonly order: string;
};

export const NO_CONDITIONS: Conditions = {query: "", group: "", color: "", language: "", order: ""};

export function isEmpty(conditions: Conditions): boolean {
	return Object.values(conditions).every(value => value.trim() === "");
}
