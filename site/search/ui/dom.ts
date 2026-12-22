type Attributes = Readonly<Record<string, string | boolean>>;
type Child = Node | string | null;

/** 要素を作る。属性の true は値の無い属性にし、false は付けない。文字列の子は、HTML として解釈されず、文字のまま入る。 */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attributes: Attributes = {}, ...children: readonly Child[]): HTMLElementTagNameMap[K] {
	const element = document.createElement(tag);
	for (const [name, value] of Object.entries(attributes)) if (value !== false) element.setAttribute(name, value === true ? "" : value);
	element.append(...children.filter(child => child !== null));
	return element;
}
