import { Ht as e } from "./runtime-core.esm-bundler-B_mzugyA.js";
//#region media-desk/canvas/control.ts
function t(t, n) {
	return n.throwIfAborted(), new Promise((r, i) => {
		let a = () => {}, o = () => {
			a(), i(n.reason);
		};
		n.addEventListener("abort", o, { once: !0 }), a = e(t, (e) => {
			e !== void 0 && (a(), n.removeEventListener("abort", o), r(e));
		}, { flush: "post" });
		let s = typeof t == "function" ? t() : t.value;
		s !== void 0 && (a(), n.removeEventListener("abort", o), r(s));
	});
}
function n() {}
//#endregion
export { t as n, n as t };
