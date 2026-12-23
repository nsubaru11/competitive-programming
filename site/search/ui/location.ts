import {NO_CONDITIONS, type Conditions} from "../domain/conditions";

/** 条件ごとの、URL での名前。公開した URL が使えなくならないように、変えない。 */
const PARAMETERS: Readonly<Record<keyof Conditions, string>> = {query: "q", group: "type", color: "color", language: "lang", order: "sort"};
const NAMES = Object.keys(PARAMETERS) as readonly (keyof Conditions)[];

/** 条件を、URL の # の後ろに書く形にする。# の後ろは、サーバーに送られない。条件が無ければ空にする。 */
export function hashOf(conditions: Partial<Conditions>): string {
	const parameters = new URLSearchParams();
	for (const name of NAMES) if (conditions[name]) parameters.set(PARAMETERS[name], conditions[name]);
	return parameters.size === 0 ? "" : `#${parameters}`;
}

/** URL の # の後ろから、条件を読む。見出しへのリンクのように、条件ではないものは null にする。 */
export function conditionsFrom(hash: string): Conditions | null {
	if (hash !== "" && !hash.includes("=")) return null;
	const parameters = new URLSearchParams(hash.slice(1));
	const conditions: Record<keyof Conditions, string> = {...NO_CONDITIONS};
	for (const name of NAMES) conditions[name] = parameters.get(PARAMETERS[name]) ?? "";
	return conditions;
}
