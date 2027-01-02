import {h} from "./dom";
import {queryGuide} from "./query-guide";

/** 入力欄の下に、件数などの知らせ、条件を消すリンク、検索の書き方を開くボタンを並べる。 */
export interface StatusBar {
	readonly element: HTMLElement;
	/** 件数などの知らせ。結果のすぐ上にある。 */
	readonly status: HTMLElement;

	/** canClear は、条件を消すリンクを出すか。 */
	show(text: string, canClear: boolean): void;

	showError(text: string): void;
}

export function createStatusBar(): StatusBar {
	const status = h("p", {class: "status", role: "status", tabindex: "-1"});
	const clear = h("a", {href: "#", hidden: true}, "条件を消す");
	// 例を試した結果が見えるように、説明を閉じる
	const guide = queryGuide(() => showGuide(false));
	const toggle = h("button", {type: "button", "aria-controls": guide.id}, "検索の書き方");
	const showGuide = (isShown: boolean): void => {
		guide.hidden = !isShown;
		toggle.ariaExpanded = String(isShown);
	};
	toggle.addEventListener("click", () => showGuide(toggle.ariaExpanded === "false"));
	showGuide(false);

	const show = (text: string, canClear: boolean, isError: boolean): void => {
		status.textContent = text;
		status.classList.toggle("error", isError);
		clear.hidden = !canClear;
	};
	return {
		element: h("div", {class: "status-bar"}, status, clear, toggle, guide),
		status,
		show: (text, canClear) => show(text, canClear, false),
		showError: text => show(text, false, true),
	};
}
