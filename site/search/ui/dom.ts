type Attributes = Readonly<Record<string, string | boolean>>;
type Child = Node | string | null;

/** 要素を作る。属性の true は値の無い属性にし、false は付けない。文字列の子は、HTML として解釈されず、文字のまま入る。 */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attributes: Attributes = {}, ...children: readonly Child[]): HTMLElementTagNameMap[K] {
	const element = document.createElement(tag);
	for (const [name, value] of Object.entries(attributes)) if (value !== false) element.setAttribute(name, value === true ? "" : value);
	element.append(...children.filter(child => child !== null));
	return element;
}

/** change で画面を変えたために操作中の要素が消えたら、target から操作を続けられるようにする。 */
export function keepFocus(target: HTMLElement, change: () => void): void {
	const isLost = (): boolean => !document.activeElement || document.activeElement === document.body || document.activeElement.closest("[hidden]") !== null;
	const hadFocus = !isLost();
	change();
	if (hadFocus && isLost()) target.focus({preventScroll: true});
}

/** 確定した後に、スマートフォンの画面のキーボードを閉じ、結果が見えるようにする。PC では、続けて打ち直せるように残す。 */
export function closeScreenKeyboard(input: HTMLInputElement): void {
	if (matchMedia("(pointer: coarse)").matches) input.blur();
}

/** 名前に、画面には出さずに添える対象。同じ名前のリンクやボタンを、読み上げで区別できるようにする。 */
export function forReader(target: string): HTMLElement {
	return h("span", {class: "for-reader"}, `（${target}）`);
}
