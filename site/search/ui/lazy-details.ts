import {h} from "./dom";

/** 開くと中身が出る要素。中身は、最初に開いたときに作る。 */
export function lazyDetails(attributes: Readonly<Record<string, string>>, summary: HTMLElement, createBody: () => HTMLElement): HTMLDetailsElement {
	const element = h("details", attributes, summary);
	element.addEventListener("toggle", () => element.append(createBody()), {once: true});
	return element;
}
