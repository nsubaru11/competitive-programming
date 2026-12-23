import {h} from "./dom";

/** コピーの結果を、ボタンに出しておく時間（ミリ秒）。 */
const RESULT_MS = 2000;

/** 押すと、textOf が返す文字をクリップボードに入れるボタン。 */
export function copyButton(label: string, textOf: () => string): HTMLButtonElement {
	const button = h("button", {type: "button", class: "button"}, label);
	let timer = 0;
	const showResult = (result: string): void => {
		button.textContent = result;
		clearTimeout(timer);
		timer = setTimeout(() => button.textContent = label, RESULT_MS);
	};
	button.addEventListener("click", () => {
		navigator.clipboard.writeText(textOf()).then(() => showResult("コピーしました"), () => showResult("コピーできませんでした"));
	});
	return button;
}
