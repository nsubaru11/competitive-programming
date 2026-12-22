import type {Conditions} from "../domain/conditions";

/** 条件を、URL の # の後ろに書く形にする。# の後ろは、サーバーに送られない。条件が無ければ空にする。 */
export function hashOf({query = "", group = "", language = ""}: Partial<Conditions>): string {
	const parameters = new URLSearchParams(Object.entries({q: query, type: group, lang: language}).filter(([, value]) => value !== ""));
	return parameters.size === 0 ? "" : `#${parameters}`;
}

/** URL の # の後ろから、条件を読む。見出しへのリンクのように、条件ではないものは null にする。 */
export function conditionsFrom(hash: string): Conditions | null {
	if (hash !== "" && !hash.includes("=")) return null;
	const parameters = new URLSearchParams(hash.slice(1));
	const read = (name: string): string => parameters.get(name) ?? "";
	return {query: read("q"), group: read("type"), language: read("lang")};
}
