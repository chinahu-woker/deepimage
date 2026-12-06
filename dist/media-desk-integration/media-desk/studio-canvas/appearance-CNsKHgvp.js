import { xn as e } from "./runtime-core.esm-bundler-BCpYRq0v.js";
//#region media-desk/canvas/appearance.ts
var t = window.location.origin, n = e();
function r() {}
function i(e, t) {
	n.value = t;
	let r = t.palette || {}, i = {
		"--el-bg-color": "background",
		"--el-bg-color-page": "background",
		"--el-bg-color-overlay": "surface",
		"--el-fill-color-blank": "surface",
		"--el-fill-color-extra-light": "hover",
		"--el-fill-color-light": "hover",
		"--el-fill-color": "active",
		"--el-fill-color-dark": "active",
		"--el-fill-color-darker": "active",
		"--el-text-color-primary": "text",
		"--el-text-color-regular": "text",
		"--el-text-color-secondary": "secondary",
		"--el-text-color-placeholder": "muted",
		"--el-text-color-disabled": "muted",
		"--el-border-color": "border",
		"--el-border-color-light": "border",
		"--el-border-color-lighter": "border",
		"--el-border-color-extra-light": "border",
		"--el-border-color-dark": "strongBorder",
		"--el-border-color-darker": "strongBorder",
		"--el-color-primary": "accent",
		"--el-color-danger": "danger"
	};
	e.dataset.theme = t.theme;
	for (let n of [e, document.documentElement]) {
		let e = (e, t) => {
			t && n.style.getPropertyValue(e) !== t && n.style.setProperty(e, t);
		};
		for (let [t, n] of Object.entries(i)) e(t, r[n]);
		if (r.accent && r.surface) {
			for (let t = 1; t <= 9; t++) e(`--el-color-primary-light-${t}`, `color-mix(in srgb, ${r.accent} ${100 - t * 10}%, ${r.surface})`);
			r.text && e("--el-color-primary-dark-2", `color-mix(in srgb, ${r.accent} 80%, ${r.text})`);
		}
		e("--el-mask-color-extra-light", t.theme === "dark" ? "#151517aa" : "#ffffffaa");
	}
	e.style.setProperty("--el-border-radius-base", `${t.radius || 8}px`), e.style.fontFamily = t.fontFamily || "inherit", e.style.colorScheme = t.theme;
}
//#endregion
export { r as i, n, t as r, i as t };
