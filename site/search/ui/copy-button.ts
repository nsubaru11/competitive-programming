import {forReader, h} from "./dom";

/** 押すと、textOf が返す文字をクリップボードに入れるボタンと、その結果。結果は、次に押すまで残す。target は、読み上げに添える対象。 */
export function copyButton(label: string, target: string, textOf: () => string): readonly HTMLElement[] {
	const button = h("button", {type: "button", class: "button"}, label, forReader(target));
	const result = h("span", {class: "copied", role: "status"});
	button.addEventListener("click", () => {
		// 同じ結果が続いても、もう一度知らせられるように、いったん消す
		result.textContent = "";
		navigator.clipboard.writeText(textOf()).then(() => {
			result.textContent = "コピーしました。";
		}, () => {
			result.textContent = "コピーできませんでした。コードを選んでコピーしてください。";
		});
	});
	return [button, result];
}
