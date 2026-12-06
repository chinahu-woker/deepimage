import { $n as e, Ht as t, J as n, Jn as r, Lt as i, On as a, b as o, ct as s, d as c, et as l, g as u, gn as d, gt as f, it as p, k as m, mt as h, o as g, qt as _, tt as v, v as y, vn as b, wn as x, wt as S, xt as C, y as ee } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { D as w, N as T, f as te } from "./css-CoqusTRR.js";
import { G as E, J as ne, Mt as re, T as ie, Z as ae, ct as oe, dt as se, ft as ce, gt as le, t as ue, tt as D } from "./css-CUtb0eh_.js";
import { o as de } from "./dist-CViz-tab.js";
import { n as fe, r as pe } from "./use-form-common-props-E4JlmLGb.js";
import { t as me } from "./use-form-item-DKCwLwtX.js";
import { a as he } from "./icon-vPhpJWBP.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/hooks/use-deprecated/index.mjs
var ge = ({ from: e, replacement: n, scope: r, version: i, ref: o, type: s = "API" }, c) => {
	t(() => a(c), (t) => {
		t && oe(r, `[${s}] ${e} is about to be deprecated in version ${i}, please use ${n} instead.
For more detail, please visit: ${o}
`);
	}, { immediate: !0 });
}, O = [], _e = (e) => {
	w(e) === T.esc && O.forEach((t) => t(e));
}, ve = (e) => {
	s(() => {
		O.length === 0 && document.addEventListener("keydown", _e), de && O.push(e);
	}), p(() => {
		O = O.filter((t) => t !== e), O.length === 0 && de && document.removeEventListener("keydown", _e);
	});
}, k = "focus-trap.focus-after-trapped", A = "focus-trap.focus-after-released", ye = "focus-trap.focusout-prevented", be = {
	cancelable: !0,
	bubbles: !1
}, xe = {
	cancelable: !0,
	bubbles: !1
}, Se = "focusAfterTrapped", Ce = "focusAfterReleased", we = Symbol("elFocusTrap"), j = b(), M = b(0), N = b(0), P = 0, Te = (e) => {
	let t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_ELEMENT, { acceptNode: (e) => {
		let t = e.tagName === "INPUT" && e.type === "hidden";
		return e.disabled || e.hidden || t ? NodeFilter.FILTER_SKIP : e.tabIndex >= 0 || e === document.activeElement ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
	} });
	for (; n.nextNode();) t.push(n.currentNode);
	return t;
}, Ee = (e, t) => {
	for (let n of e) if (!De(n, t)) return n;
}, De = (e, t) => {
	if (getComputedStyle(e).visibility === "hidden") return !0;
	for (; e;) {
		if (t && e === t) return !1;
		if (getComputedStyle(e).display === "none") return !0;
		e = e.parentElement;
	}
	return !1;
}, Oe = (e) => {
	let t = Te(e);
	return [Ee(t, e), Ee(t.reverse(), e)];
}, ke = (e) => e instanceof HTMLInputElement && "select" in e, F = (e, t) => {
	if (e) {
		let n = document.activeElement;
		le(e, { preventScroll: !0 }), N.value = window.performance.now(), e !== n && ke(e) && t && e.select();
	}
};
function Ae(e, t) {
	let n = [...e], r = e.indexOf(t);
	return r !== -1 && n.splice(r, 1), n;
}
var je = () => {
	let e = [];
	return {
		push: (t) => {
			let n = e[0];
			n && t !== n && n.pause(), e = Ae(e, t), e.unshift(t);
		},
		remove: (t) => {
			e = Ae(e, t), e[0]?.resume?.();
		}
	};
}, Me = (e, t = !1) => {
	let n = document.activeElement;
	for (let r of e) if (F(r, t), document.activeElement !== n) return;
}, Ne = je(), Pe = () => M.value > N.value, I = () => {
	j.value = "pointer", M.value = window.performance.now();
}, Fe = () => {
	j.value = "keyboard", M.value = window.performance.now();
}, Ie = () => (s(() => {
	P === 0 && (document.addEventListener("mousedown", I), document.addEventListener("touchstart", I), document.addEventListener("keydown", Fe)), P++;
}), p(() => {
	P--, P <= 0 && (document.removeEventListener("mousedown", I), document.removeEventListener("touchstart", I), document.removeEventListener("keydown", Fe));
}), {
	focusReason: j,
	lastUserFocusTimestamp: M,
	lastAutomatedFocusTimestamp: N
}), L = (e) => new CustomEvent(ye, {
	...xe,
	detail: e
}), Le = m({
	name: "ElFocusTrap",
	inheritAttrs: !1,
	props: {
		loop: Boolean,
		trapped: Boolean,
		focusTrapEl: Object,
		focusStartEl: {
			type: [Object, String],
			default: "first"
		}
	},
	emits: [
		Se,
		Ce,
		"focusin",
		"focusout",
		"focusout-prevented",
		"release-requested"
	],
	setup(e, { emit: n }) {
		let i = b(), o, c, { focusReason: l } = Ie();
		ve((t) => {
			e.trapped && !u.paused && n("release-requested", t);
		});
		let u = {
			paused: !1,
			pause() {
				this.paused = !0;
			},
			resume() {
				this.paused = !1;
			}
		}, d = (t) => {
			if (!e.loop && !e.trapped || u.paused) return;
			let { altKey: r, ctrlKey: i, metaKey: a, currentTarget: o, shiftKey: s } = t, { loop: c } = e, d = w(t) === T.tab && !r && !i && !a, f = document.activeElement;
			if (d && f) {
				let e = o, [r, i] = Oe(e);
				if (!(r && i)) {
					if (f === e) {
						let e = L({ focusReason: l.value });
						n("focusout-prevented", e), e.defaultPrevented || t.preventDefault();
					}
				} else if (!s && f === i) {
					let e = L({ focusReason: l.value });
					n("focusout-prevented", e), e.defaultPrevented || (t.preventDefault(), c && F(r, !0));
				} else if (s && [r, e].includes(f)) {
					let e = L({ focusReason: l.value });
					n("focusout-prevented", e), e.defaultPrevented || (t.preventDefault(), c && F(i, !0));
				}
			}
		};
		f(we, {
			focusTrapRef: i,
			onKeydown: d
		}), t(() => e.focusTrapEl, (e) => {
			e && (i.value = e);
		}, { immediate: !0 }), t([i], ([e], [t]) => {
			e && (e.addEventListener("keydown", d), e.addEventListener("focusin", g), e.addEventListener("focusout", _)), t && (t.removeEventListener("keydown", d), t.removeEventListener("focusin", g), t.removeEventListener("focusout", _));
		});
		let m = (e) => {
			n(Se, e);
		}, h = (e) => n(Ce, e), g = (t) => {
			let r = a(i);
			if (!r) return;
			let s = t.target, l = t.relatedTarget, d = s && r.contains(s);
			e.trapped || l && r.contains(l) || (o = l), d && n("focusin", t), !u.paused && e.trapped && (d ? c = s : F(c, !0));
		}, _ = (t) => {
			let r = a(i);
			if (!u.paused && r) {
				if (e.trapped) {
					let i = t.relatedTarget;
					!re(i) && !r.contains(i) && setTimeout(() => {
						if (!u.paused && e.trapped) {
							let e = L({ focusReason: l.value });
							n("focusout-prevented", e), e.defaultPrevented || F(c, !0);
						}
					}, 0);
				} else {
					let e = t.target;
					e && r.contains(e) || n("focusout", t);
				}
			}
		};
		async function y() {
			await v();
			let t = a(i);
			if (t) {
				Ne.push(u);
				let n = t.contains(document.activeElement) ? o : document.activeElement;
				if (o = n, !t.contains(n)) {
					let i = new Event(k, be);
					t.addEventListener(k, m), t.dispatchEvent(i), i.defaultPrevented || v(() => {
						let i = e.focusStartEl;
						r(i) || (F(i), document.activeElement !== i && (i = "first")), i === "first" && Me(Te(t), !0), (document.activeElement === n || i === "container") && F(t);
					});
				}
			}
		}
		function x() {
			let e = a(i);
			if (e) {
				e.removeEventListener(k, m);
				let t = new CustomEvent(A, {
					...be,
					detail: { focusReason: l.value }
				});
				e.addEventListener(A, h), e.dispatchEvent(t), !t.defaultPrevented && (l.value == "keyboard" || !Pe() || e.contains(document.activeElement)) && F(o ?? document.body), e.removeEventListener(A, h), Ne.remove(u), o = null, c = null;
			}
		}
		return s(() => {
			e.trapped && y(), t(() => e.trapped, (e) => {
				e ? y() : x();
			});
		}), p(() => {
			e.trapped && x(), i.value &&= (i.value.removeEventListener("keydown", d), i.value.removeEventListener("focusin", g), i.value.removeEventListener("focusout", _), void 0), o = null, c = null;
		}), { onKeydown: d };
	}
}), Re = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
};
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/focus-trap/src/focus-trap.mjs
function ze(e, t, n, r, i, a) {
	return C(e.$slots, "default", { handleKeydown: e.onKeydown });
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/focus-trap/index.mjs
var Be = /* @__PURE__ */ Re(Le, [["render", ze]]), Ve = [
	"default",
	"primary",
	"success",
	"warning",
	"info",
	"danger",
	"text",
	""
], He = [
	"button",
	"submit",
	"reset"
], R = se({
	size: ae,
	disabled: {
		type: Boolean,
		default: void 0
	},
	type: {
		type: String,
		values: Ve,
		default: ""
	},
	icon: { type: he },
	nativeType: {
		type: String,
		values: He,
		default: "button"
	},
	loading: Boolean,
	loadingIcon: {
		type: he,
		default: () => ie
	},
	plain: {
		type: Boolean,
		default: void 0
	},
	text: {
		type: Boolean,
		default: void 0
	},
	link: Boolean,
	bg: Boolean,
	autofocus: Boolean,
	round: {
		type: Boolean,
		default: void 0
	},
	circle: Boolean,
	dashed: {
		type: Boolean,
		default: void 0
	},
	color: String,
	dark: Boolean,
	autoInsertSpace: {
		type: Boolean,
		default: void 0
	},
	tag: {
		type: ce([String, Object]),
		default: "button"
	}
}), Ue = { click: (e) => e instanceof MouseEvent }, z = Symbol("buttonGroupContextKey"), We = (e, t) => {
	ge({
		from: "type.text",
		replacement: "link",
		version: "3.0.0",
		scope: "props",
		ref: "https://element-plus.org/en-US/component/button.html#button-attributes"
	}, u(() => e.type === "text"));
	let r = n(z, void 0), a = te("button"), { form: o } = me(), s = pe(u(() => r?.size)), l = fe(), d = b(), f = i(), p = u(() => e.type || r?.type || a.value?.type || ""), m = u(() => e.autoInsertSpace ?? a.value?.autoInsertSpace ?? !1), h = u(() => e.plain ?? a.value?.plain ?? !1), g = u(() => e.round ?? a.value?.round ?? !1), _ = u(() => e.text ?? a.value?.text ?? !1), v = u(() => e.dashed ?? a.value?.dashed ?? !1);
	return {
		_disabled: l,
		_size: s,
		_type: p,
		_ref: d,
		_props: u(() => e.tag === "button" ? {
			ariaDisabled: l.value || e.loading,
			disabled: l.value || e.loading,
			autofocus: e.autofocus,
			type: e.nativeType
		} : {}),
		_plain: h,
		_round: g,
		_text: _,
		_dashed: v,
		shouldAddSpace: u(() => {
			let e = f.default?.();
			if (m.value && e?.length === 1) {
				let t = e[0];
				if (t?.type === c) {
					let e = t.children;
					return /^\p{Unified_Ideograph}{2}$/u.test(e.trim());
				}
			}
			return !1;
		}),
		handleClick: (n) => {
			if (l.value || e.loading) {
				n.stopPropagation();
				return;
			}
			e.nativeType === "reset" && o?.resetFields(), t("click", n);
		}
	};
};
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@ctrl+tinycolor@4.2.0/node_modules/@ctrl/tinycolor/dist/module/util.js
function B(e, t) {
	Ge(e) && (e = "100%");
	let n = Ke(e);
	return e = t === 360 ? e : Math.min(t, Math.max(0, parseFloat(e))), n && (e = parseInt(String(e * t), 10) / 100), Math.abs(e - t) < 1e-6 ? 1 : (e = t === 360 ? (e < 0 ? e % t + t : e % t) / parseFloat(String(t)) : e % t / parseFloat(String(t)), e);
}
function V(e) {
	return Math.min(1, Math.max(0, e));
}
function Ge(e) {
	return typeof e == "string" && e.indexOf(".") !== -1 && parseFloat(e) === 1;
}
function Ke(e) {
	return typeof e == "string" && e.indexOf("%") !== -1;
}
function qe(e) {
	return e = parseFloat(e), (isNaN(e) || e < 0 || e > 1) && (e = 1), e;
}
function H(e) {
	return Number(e) <= 1 ? `${Number(e) * 100}%` : e;
}
function U(e) {
	return e.length === 1 ? "0" + e : String(e);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@ctrl+tinycolor@4.2.0/node_modules/@ctrl/tinycolor/dist/module/conversion.js
function Je(e, t, n) {
	return {
		r: B(e, 255) * 255,
		g: B(t, 255) * 255,
		b: B(n, 255) * 255
	};
}
function W(e, t, n) {
	e = B(e, 255), t = B(t, 255), n = B(n, 255);
	let r = Math.max(e, t, n), i = Math.min(e, t, n), a = 0, o = 0, s = (r + i) / 2;
	if (r === i) o = 0, a = 0;
	else {
		let c = r - i;
		switch (o = s > .5 ? c / (2 - r - i) : c / (r + i), r) {
			case e:
				a = (t - n) / c + (t < n ? 6 : 0);
				break;
			case t:
				a = (n - e) / c + 2;
				break;
			case n: a = (e - t) / c + 4;
		}
		a /= 6;
	}
	return {
		h: a,
		s: o,
		l: s
	};
}
function G(e, t, n) {
	return n < 0 && (n += 1), n > 1 && --n, n < 1 / 6 ? e + (t - e) * (6 * n) : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function Ye(e, t, n) {
	let r, i, a;
	if (e = B(e, 360), t = B(t, 100), n = B(n, 100), t === 0) i = n, a = n, r = n;
	else {
		let o = n < .5 ? n * (1 + t) : n + t - n * t, s = 2 * n - o;
		r = G(s, o, e + 1 / 3), i = G(s, o, e), a = G(s, o, e - 1 / 3);
	}
	return {
		r: r * 255,
		g: i * 255,
		b: a * 255
	};
}
function Xe(e, t, n) {
	e = B(e, 255), t = B(t, 255), n = B(n, 255);
	let r = Math.max(e, t, n), i = Math.min(e, t, n), a = 0, o = r, s = r - i, c = r === 0 ? 0 : s / r;
	if (r === i) a = 0;
	else {
		switch (r) {
			case e:
				a = (t - n) / s + (t < n ? 6 : 0);
				break;
			case t:
				a = (n - e) / s + 2;
				break;
			case n: a = (e - t) / s + 4;
		}
		a /= 6;
	}
	return {
		h: a,
		s: c,
		v: o
	};
}
function Ze(e, t, n) {
	e = B(e, 360) * 6, t = B(t, 100), n = B(n, 100);
	let r = Math.floor(e), i = e - r, a = n * (1 - t), o = n * (1 - i * t), s = n * (1 - (1 - i) * t), c = r % 6, l = [
		n,
		o,
		a,
		a,
		s,
		n
	][c], u = [
		s,
		n,
		n,
		o,
		a,
		a
	][c], d = [
		a,
		a,
		s,
		n,
		n,
		o
	][c];
	return {
		r: l * 255,
		g: u * 255,
		b: d * 255
	};
}
function Qe(e, t, n, r) {
	let i = [
		U(Math.round(e).toString(16)),
		U(Math.round(t).toString(16)),
		U(Math.round(n).toString(16))
	];
	return r && i[0].startsWith(i[0].charAt(1)) && i[1].startsWith(i[1].charAt(1)) && i[2].startsWith(i[2].charAt(1)) ? i[0].charAt(0) + i[1].charAt(0) + i[2].charAt(0) : i.join("");
}
function $e(e, t, n, r, i) {
	let a = [
		U(Math.round(e).toString(16)),
		U(Math.round(t).toString(16)),
		U(Math.round(n).toString(16)),
		U(nt(r))
	];
	return i && a[0].startsWith(a[0].charAt(1)) && a[1].startsWith(a[1].charAt(1)) && a[2].startsWith(a[2].charAt(1)) && a[3].startsWith(a[3].charAt(1)) ? a[0].charAt(0) + a[1].charAt(0) + a[2].charAt(0) + a[3].charAt(0) : a.join("");
}
function et(e, t, n, r) {
	let i = e / 100, a = t / 100, o = n / 100, s = r / 100;
	return {
		r: 255 * (1 - i) * (1 - s),
		g: 255 * (1 - a) * (1 - s),
		b: 255 * (1 - o) * (1 - s)
	};
}
function tt(e, t, n) {
	let r = 1 - e / 255, i = 1 - t / 255, a = 1 - n / 255, o = Math.min(r, i, a);
	return o === 1 ? (r = 0, i = 0, a = 0) : (r = (r - o) / (1 - o) * 100, i = (i - o) / (1 - o) * 100, a = (a - o) / (1 - o) * 100), o *= 100, {
		c: Math.round(r),
		m: Math.round(i),
		y: Math.round(a),
		k: Math.round(o)
	};
}
function nt(e) {
	return Math.round(parseFloat(e) * 255).toString(16);
}
function rt(e) {
	return K(e) / 255;
}
function K(e) {
	return parseInt(e, 16);
}
function it(e) {
	return {
		r: e >> 16,
		g: (e & 65280) >> 8,
		b: e & 255
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@ctrl+tinycolor@4.2.0/node_modules/@ctrl/tinycolor/dist/module/css-color-names.js
var q = {
	aliceblue: "#f0f8ff",
	antiquewhite: "#faebd7",
	aqua: "#00ffff",
	aquamarine: "#7fffd4",
	azure: "#f0ffff",
	beige: "#f5f5dc",
	bisque: "#ffe4c4",
	black: "#000000",
	blanchedalmond: "#ffebcd",
	blue: "#0000ff",
	blueviolet: "#8a2be2",
	brown: "#a52a2a",
	burlywood: "#deb887",
	cadetblue: "#5f9ea0",
	chartreuse: "#7fff00",
	chocolate: "#d2691e",
	coral: "#ff7f50",
	cornflowerblue: "#6495ed",
	cornsilk: "#fff8dc",
	crimson: "#dc143c",
	cyan: "#00ffff",
	darkblue: "#00008b",
	darkcyan: "#008b8b",
	darkgoldenrod: "#b8860b",
	darkgray: "#a9a9a9",
	darkgreen: "#006400",
	darkgrey: "#a9a9a9",
	darkkhaki: "#bdb76b",
	darkmagenta: "#8b008b",
	darkolivegreen: "#556b2f",
	darkorange: "#ff8c00",
	darkorchid: "#9932cc",
	darkred: "#8b0000",
	darksalmon: "#e9967a",
	darkseagreen: "#8fbc8f",
	darkslateblue: "#483d8b",
	darkslategray: "#2f4f4f",
	darkslategrey: "#2f4f4f",
	darkturquoise: "#00ced1",
	darkviolet: "#9400d3",
	deeppink: "#ff1493",
	deepskyblue: "#00bfff",
	dimgray: "#696969",
	dimgrey: "#696969",
	dodgerblue: "#1e90ff",
	firebrick: "#b22222",
	floralwhite: "#fffaf0",
	forestgreen: "#228b22",
	fuchsia: "#ff00ff",
	gainsboro: "#dcdcdc",
	ghostwhite: "#f8f8ff",
	goldenrod: "#daa520",
	gold: "#ffd700",
	gray: "#808080",
	green: "#008000",
	greenyellow: "#adff2f",
	grey: "#808080",
	honeydew: "#f0fff0",
	hotpink: "#ff69b4",
	indianred: "#cd5c5c",
	indigo: "#4b0082",
	ivory: "#fffff0",
	khaki: "#f0e68c",
	lavenderblush: "#fff0f5",
	lavender: "#e6e6fa",
	lawngreen: "#7cfc00",
	lemonchiffon: "#fffacd",
	lightblue: "#add8e6",
	lightcoral: "#f08080",
	lightcyan: "#e0ffff",
	lightgoldenrodyellow: "#fafad2",
	lightgray: "#d3d3d3",
	lightgreen: "#90ee90",
	lightgrey: "#d3d3d3",
	lightpink: "#ffb6c1",
	lightsalmon: "#ffa07a",
	lightseagreen: "#20b2aa",
	lightskyblue: "#87cefa",
	lightslategray: "#778899",
	lightslategrey: "#778899",
	lightsteelblue: "#b0c4de",
	lightyellow: "#ffffe0",
	lime: "#00ff00",
	limegreen: "#32cd32",
	linen: "#faf0e6",
	magenta: "#ff00ff",
	maroon: "#800000",
	mediumaquamarine: "#66cdaa",
	mediumblue: "#0000cd",
	mediumorchid: "#ba55d3",
	mediumpurple: "#9370db",
	mediumseagreen: "#3cb371",
	mediumslateblue: "#7b68ee",
	mediumspringgreen: "#00fa9a",
	mediumturquoise: "#48d1cc",
	mediumvioletred: "#c71585",
	midnightblue: "#191970",
	mintcream: "#f5fffa",
	mistyrose: "#ffe4e1",
	moccasin: "#ffe4b5",
	navajowhite: "#ffdead",
	navy: "#000080",
	oldlace: "#fdf5e6",
	olive: "#808000",
	olivedrab: "#6b8e23",
	orange: "#ffa500",
	orangered: "#ff4500",
	orchid: "#da70d6",
	palegoldenrod: "#eee8aa",
	palegreen: "#98fb98",
	paleturquoise: "#afeeee",
	palevioletred: "#db7093",
	papayawhip: "#ffefd5",
	peachpuff: "#ffdab9",
	peru: "#cd853f",
	pink: "#ffc0cb",
	plum: "#dda0dd",
	powderblue: "#b0e0e6",
	purple: "#800080",
	rebeccapurple: "#663399",
	red: "#ff0000",
	rosybrown: "#bc8f8f",
	royalblue: "#4169e1",
	saddlebrown: "#8b4513",
	salmon: "#fa8072",
	sandybrown: "#f4a460",
	seagreen: "#2e8b57",
	seashell: "#fff5ee",
	sienna: "#a0522d",
	silver: "#c0c0c0",
	skyblue: "#87ceeb",
	slateblue: "#6a5acd",
	slategray: "#708090",
	slategrey: "#708090",
	snow: "#fffafa",
	springgreen: "#00ff7f",
	steelblue: "#4682b4",
	tan: "#d2b48c",
	teal: "#008080",
	thistle: "#d8bfd8",
	tomato: "#ff6347",
	turquoise: "#40e0d0",
	violet: "#ee82ee",
	wheat: "#f5deb3",
	white: "#ffffff",
	whitesmoke: "#f5f5f5",
	yellow: "#ffff00",
	yellowgreen: "#9acd32"
};
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@ctrl+tinycolor@4.2.0/node_modules/@ctrl/tinycolor/dist/module/format-input.js
function at(e) {
	let t = {
		r: 0,
		g: 0,
		b: 0
	}, n = 1, r = null, i = null, a = null, o = !1, s = !1;
	return typeof e == "string" && (e = ot(e)), typeof e == "object" && (Q(e.r) && Q(e.g) && Q(e.b) ? (t = Je(e.r, e.g, e.b), o = !0, s = String(e.r).substr(-1) === "%" ? "prgb" : "rgb") : Q(e.h) && Q(e.s) && Q(e.v) ? (r = H(e.s), i = H(e.v), t = Ze(e.h, r, i), o = !0, s = "hsv") : Q(e.h) && Q(e.s) && Q(e.l) ? (r = H(e.s), a = H(e.l), t = Ye(e.h, r, a), o = !0, s = "hsl") : Q(e.c) && Q(e.m) && Q(e.y) && Q(e.k) && (t = et(e.c, e.m, e.y, e.k), o = !0, s = "cmyk"), Object.prototype.hasOwnProperty.call(e, "a") && (n = e.a)), n = qe(n), {
		ok: o,
		format: e.format || s,
		r: Math.min(255, Math.max(t.r, 0)),
		g: Math.min(255, Math.max(t.g, 0)),
		b: Math.min(255, Math.max(t.b, 0)),
		a: n
	};
}
var J = "(?:[-\\+]?\\d*\\.\\d+%?)|(?:[-\\+]?\\d+%?)", Y = "[\\s|\\(]+(" + J + ")[,|\\s]+(" + J + ")[,|\\s]+(" + J + ")\\s*\\)?", X = "[\\s|\\(]+(" + J + ")[,|\\s]+(" + J + ")[,|\\s]+(" + J + ")[,|\\s]+(" + J + ")\\s*\\)?", Z = {
	CSS_UNIT: new RegExp(J),
	rgb: RegExp("rgb" + Y),
	rgba: RegExp("rgba" + X),
	hsl: RegExp("hsl" + Y),
	hsla: RegExp("hsla" + X),
	hsv: RegExp("hsv" + Y),
	hsva: RegExp("hsva" + X),
	cmyk: RegExp("cmyk" + X),
	hex3: /^#?([0-9a-fA-F]{1})([0-9a-fA-F]{1})([0-9a-fA-F]{1})$/,
	hex6: /^#?([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/,
	hex4: /^#?([0-9a-fA-F]{1})([0-9a-fA-F]{1})([0-9a-fA-F]{1})([0-9a-fA-F]{1})$/,
	hex8: /^#?([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/
};
function ot(e) {
	if (e = e.trim().toLowerCase(), e.length === 0) return !1;
	let t = !1;
	if (q[e]) e = q[e], t = !0;
	else if (e === "transparent") return {
		r: 0,
		g: 0,
		b: 0,
		a: 0,
		format: "name"
	};
	let n = Z.rgb.exec(e);
	return n ? {
		r: n[1],
		g: n[2],
		b: n[3]
	} : (n = Z.rgba.exec(e), n ? {
		r: n[1],
		g: n[2],
		b: n[3],
		a: n[4]
	} : (n = Z.hsl.exec(e), n ? {
		h: n[1],
		s: n[2],
		l: n[3]
	} : (n = Z.hsla.exec(e), n ? {
		h: n[1],
		s: n[2],
		l: n[3],
		a: n[4]
	} : (n = Z.hsv.exec(e), n ? {
		h: n[1],
		s: n[2],
		v: n[3]
	} : (n = Z.hsva.exec(e), n ? {
		h: n[1],
		s: n[2],
		v: n[3],
		a: n[4]
	} : (n = Z.cmyk.exec(e), n ? {
		c: n[1],
		m: n[2],
		y: n[3],
		k: n[4]
	} : (n = Z.hex8.exec(e), n ? {
		r: K(n[1]),
		g: K(n[2]),
		b: K(n[3]),
		a: rt(n[4]),
		format: t ? "name" : "hex8"
	} : (n = Z.hex6.exec(e), n ? {
		r: K(n[1]),
		g: K(n[2]),
		b: K(n[3]),
		format: t ? "name" : "hex"
	} : (n = Z.hex4.exec(e), n ? {
		r: K(n[1] + n[1]),
		g: K(n[2] + n[2]),
		b: K(n[3] + n[3]),
		a: rt(n[4] + n[4]),
		format: t ? "name" : "hex8"
	} : (n = Z.hex3.exec(e), n ? {
		r: K(n[1] + n[1]),
		g: K(n[2] + n[2]),
		b: K(n[3] + n[3]),
		format: t ? "name" : "hex"
	} : !1))))))))));
}
function Q(e) {
	return typeof e == "number" ? !Number.isNaN(e) : Z.CSS_UNIT.test(e);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@ctrl+tinycolor@4.2.0/node_modules/@ctrl/tinycolor/dist/module/index.js
var st = class e {
	constructor(t = "", n = {}) {
		if (t instanceof e) return t;
		typeof t == "number" && (t = it(t)), this.originalInput = t;
		let r = at(t);
		this.originalInput = t, this.r = r.r, this.g = r.g, this.b = r.b, this.a = r.a, this.roundA = Math.round(100 * this.a) / 100, this.format = n.format ?? r.format, this.gradientType = n.gradientType, this.r < 1 && (this.r = Math.round(this.r)), this.g < 1 && (this.g = Math.round(this.g)), this.b < 1 && (this.b = Math.round(this.b)), this.isValid = r.ok;
	}
	isDark() {
		return this.getBrightness() < 128;
	}
	isLight() {
		return !this.isDark();
	}
	getBrightness() {
		let e = this.toRgb();
		return (e.r * 299 + e.g * 587 + e.b * 114) / 1e3;
	}
	getLuminance() {
		let e = this.toRgb(), t, n, r, i = e.r / 255, a = e.g / 255, o = e.b / 255;
		return t = i <= .03928 ? i / 12.92 : ((i + .055) / 1.055) ** 2.4, n = a <= .03928 ? a / 12.92 : ((a + .055) / 1.055) ** 2.4, r = o <= .03928 ? o / 12.92 : ((o + .055) / 1.055) ** 2.4, .2126 * t + .7152 * n + .0722 * r;
	}
	getAlpha() {
		return this.a;
	}
	setAlpha(e) {
		return this.a = qe(e), this.roundA = Math.round(100 * this.a) / 100, this;
	}
	isMonochrome() {
		let { s: e } = this.toHsl();
		return e === 0;
	}
	toHsv() {
		let e = Xe(this.r, this.g, this.b);
		return {
			h: e.h * 360,
			s: e.s,
			v: e.v,
			a: this.a
		};
	}
	toHsvString() {
		let e = Xe(this.r, this.g, this.b), t = Math.round(e.h * 360), n = Math.round(e.s * 100), r = Math.round(e.v * 100);
		return this.a === 1 ? `hsv(${t}, ${n}%, ${r}%)` : `hsva(${t}, ${n}%, ${r}%, ${this.roundA})`;
	}
	toHsl() {
		let e = W(this.r, this.g, this.b);
		return {
			h: e.h * 360,
			s: e.s,
			l: e.l,
			a: this.a
		};
	}
	toHslString() {
		let e = W(this.r, this.g, this.b), t = Math.round(e.h * 360), n = Math.round(e.s * 100), r = Math.round(e.l * 100);
		return this.a === 1 ? `hsl(${t}, ${n}%, ${r}%)` : `hsla(${t}, ${n}%, ${r}%, ${this.roundA})`;
	}
	toHex(e = !1) {
		return Qe(this.r, this.g, this.b, e);
	}
	toHexString(e = !1) {
		return "#" + this.toHex(e);
	}
	toHex8(e = !1) {
		return $e(this.r, this.g, this.b, this.a, e);
	}
	toHex8String(e = !1) {
		return "#" + this.toHex8(e);
	}
	toHexShortString(e = !1) {
		return this.a === 1 ? this.toHexString(e) : this.toHex8String(e);
	}
	toRgb() {
		return {
			r: Math.round(this.r),
			g: Math.round(this.g),
			b: Math.round(this.b),
			a: this.a
		};
	}
	toRgbString() {
		let e = Math.round(this.r), t = Math.round(this.g), n = Math.round(this.b);
		return this.a === 1 ? `rgb(${e}, ${t}, ${n})` : `rgba(${e}, ${t}, ${n}, ${this.roundA})`;
	}
	toPercentageRgb() {
		let e = (e) => `${Math.round(B(e, 255) * 100)}%`;
		return {
			r: e(this.r),
			g: e(this.g),
			b: e(this.b),
			a: this.a
		};
	}
	toPercentageRgbString() {
		let e = (e) => Math.round(B(e, 255) * 100);
		return this.a === 1 ? `rgb(${e(this.r)}%, ${e(this.g)}%, ${e(this.b)}%)` : `rgba(${e(this.r)}%, ${e(this.g)}%, ${e(this.b)}%, ${this.roundA})`;
	}
	toCmyk() {
		return { ...tt(this.r, this.g, this.b) };
	}
	toCmykString() {
		let { c: e, m: t, y: n, k: r } = tt(this.r, this.g, this.b);
		return `cmyk(${e}, ${t}, ${n}, ${r})`;
	}
	toName() {
		if (this.a === 0) return "transparent";
		if (this.a < 1) return !1;
		let e = "#" + Qe(this.r, this.g, this.b, !1);
		for (let [t, n] of Object.entries(q)) if (e === n) return t;
		return !1;
	}
	toString(e) {
		let t = !!e;
		e ??= this.format;
		let n = !1, r = this.a < 1 && this.a >= 0;
		return !t && r && (e.startsWith("hex") || e === "name") ? e === "name" && this.a === 0 ? this.toName() : this.toRgbString() : (e === "rgb" && (n = this.toRgbString()), e === "prgb" && (n = this.toPercentageRgbString()), (e === "hex" || e === "hex6") && (n = this.toHexString()), e === "hex3" && (n = this.toHexString(!0)), e === "hex4" && (n = this.toHex8String(!0)), e === "hex8" && (n = this.toHex8String()), e === "name" && (n = this.toName()), e === "hsl" && (n = this.toHslString()), e === "hsv" && (n = this.toHsvString()), e === "cmyk" && (n = this.toCmykString()), n || this.toHexString());
	}
	toNumber() {
		return (Math.round(this.r) << 16) + (Math.round(this.g) << 8) + Math.round(this.b);
	}
	clone() {
		return new e(this.toString());
	}
	lighten(t = 10) {
		let n = this.toHsl();
		return n.l += t / 100, n.l = V(n.l), new e(n);
	}
	brighten(t = 10) {
		let n = this.toRgb();
		return n.r = Math.max(0, Math.min(255, n.r - Math.round(255 * -(t / 100)))), n.g = Math.max(0, Math.min(255, n.g - Math.round(255 * -(t / 100)))), n.b = Math.max(0, Math.min(255, n.b - Math.round(255 * -(t / 100)))), new e(n);
	}
	darken(t = 10) {
		let n = this.toHsl();
		return n.l -= t / 100, n.l = V(n.l), new e(n);
	}
	tint(e = 10) {
		return this.mix("white", e);
	}
	shade(e = 10) {
		return this.mix("black", e);
	}
	desaturate(t = 10) {
		let n = this.toHsl();
		return n.s -= t / 100, n.s = V(n.s), new e(n);
	}
	saturate(t = 10) {
		let n = this.toHsl();
		return n.s += t / 100, n.s = V(n.s), new e(n);
	}
	greyscale() {
		return this.desaturate(100);
	}
	spin(t) {
		let n = this.toHsl(), r = (n.h + t) % 360;
		return n.h = r < 0 ? 360 + r : r, new e(n);
	}
	mix(t, n = 50) {
		let r = this.toRgb(), i = new e(t).toRgb(), a = n / 100, o = {
			r: (i.r - r.r) * a + r.r,
			g: (i.g - r.g) * a + r.g,
			b: (i.b - r.b) * a + r.b,
			a: (i.a - r.a) * a + r.a
		};
		return new e(o);
	}
	analogous(t = 6, n = 30) {
		let r = this.toHsl(), i = 360 / n, a = [this];
		for (r.h = (r.h - (i * t >> 1) + 720) % 360; --t;) r.h = (r.h + i) % 360, a.push(new e(r));
		return a;
	}
	complement() {
		let t = this.toHsl();
		return t.h = (t.h + 180) % 360, new e(t);
	}
	monochromatic(t = 6) {
		let n = this.toHsv(), { h: r } = n, { s: i } = n, { v: a } = n, o = [], s = 1 / t;
		for (; t--;) o.push(new e({
			h: r,
			s: i,
			v: a
		})), a = (a + s) % 1;
		return o;
	}
	splitcomplement() {
		let t = this.toHsl(), { h: n } = t;
		return [
			this,
			new e({
				h: (n + 72) % 360,
				s: t.s,
				l: t.l
			}),
			new e({
				h: (n + 216) % 360,
				s: t.s,
				l: t.l
			})
		];
	}
	onBackground(t) {
		let n = this.toRgb(), r = new e(t).toRgb(), i = n.a + r.a * (1 - n.a);
		return new e({
			r: (n.r * n.a + r.r * r.a * (1 - n.a)) / i,
			g: (n.g * n.a + r.g * r.a * (1 - n.a)) / i,
			b: (n.b * n.a + r.b * r.a * (1 - n.a)) / i,
			a: i
		});
	}
	triad() {
		return this.polyad(3);
	}
	tetrad() {
		return this.polyad(4);
	}
	polyad(t) {
		let n = this.toHsl(), { h: r } = n, i = [this], a = 360 / t;
		for (let o = 1; o < t; o++) i.push(new e({
			h: (r + o * a) % 360,
			s: n.s,
			l: n.l
		}));
		return i;
	}
	equals(t) {
		let n = new e(t);
		return this.format === "cmyk" || n.format === "cmyk" ? this.toCmykString() === n.toCmykString() : this.toRgbString() === n.toRgbString();
	}
};
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/button/src/button-custom.mjs
function $(e, t = 20) {
	return e.mix("#141414", t).toString();
}
function ct(e) {
	let t = fe(), n = D("button");
	return u(() => {
		let r = {}, i = e.color;
		if (i) {
			let a = i.match(/var\((.*?)\)/);
			a && (i = window.getComputedStyle(window.document.documentElement).getPropertyValue(a[1]));
			let o = new st(i), s = e.dark ? o.tint(20).toString() : $(o, 20);
			if (e.plain) r = n.cssVarBlock({
				"bg-color": e.dark ? $(o, 90) : o.tint(90).toString(),
				"text-color": i,
				"border-color": e.dark ? $(o, 50) : o.tint(50).toString(),
				"hover-text-color": `var(${n.cssVarName("color-white")})`,
				"hover-bg-color": i,
				"hover-border-color": i,
				"active-bg-color": s,
				"active-text-color": `var(${n.cssVarName("color-white")})`,
				"active-border-color": s
			}), t.value && (r[n.cssVarBlockName("disabled-bg-color")] = e.dark ? $(o, 90) : o.tint(90).toString(), r[n.cssVarBlockName("disabled-text-color")] = e.dark ? $(o, 50) : o.tint(50).toString(), r[n.cssVarBlockName("disabled-border-color")] = e.dark ? $(o, 80) : o.tint(80).toString());
			else if (e.link || e.text) {
				let a = e.dark ? $(o, 30) : o.tint(30).toString();
				if (r = n.cssVarBlock({
					"text-color": i,
					"hover-text-color": a,
					"active-text-color": s
				}), e.link && (r[n.cssVarBlockName("hover-link-text-color")] = a, r[n.cssVarBlockName("active-color")] = s), t.value) {
					let t = e.dark ? $(o, 50) : o.tint(50).toString();
					r[n.cssVarBlockName("disabled-bg-color")] = "transparent", r[n.cssVarBlockName("disabled-text-color")] = t, r[n.cssVarBlockName("disabled-border-color")] = "transparent";
				}
			} else {
				let a = e.dark ? $(o, 30) : o.tint(30).toString(), c = o.isDark() ? `var(${n.cssVarName("color-white")})` : `var(${n.cssVarName("color-black")})`;
				if (r = n.cssVarBlock({
					"bg-color": i,
					"text-color": c,
					"border-color": i,
					"hover-bg-color": a,
					"hover-text-color": c,
					"hover-border-color": a,
					"active-bg-color": s,
					"active-border-color": s
				}), t.value) {
					let t = e.dark ? $(o, 50) : o.tint(50).toString();
					r[n.cssVarBlockName("disabled-bg-color")] = t, r[n.cssVarBlockName("disabled-text-color")] = e.dark ? "rgba(255, 255, 255, 0.5)" : `var(${n.cssVarName("color-white")})`, r[n.cssVarBlockName("disabled-border-color")] = t;
				}
			}
		}
		return r;
	});
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/element-plus@2.14.5+7ef784a486a7875f/node_modules/element-plus/es/components/button/src/button2.mjs
var lt = /* @__PURE__ */ m({
	name: "ElButton",
	__name: "button",
	props: R,
	emits: Ue,
	setup(t, { expose: n, emit: r }) {
		let i = t, s = r, c = ct(i), d = D("button"), { _ref: f, _size: p, _type: m, _disabled: v, _props: b, _plain: x, _round: w, _text: T, _dashed: te, shouldAddSpace: E, handleClick: ne } = We(i, s), re = u(() => [
			d.b(),
			d.m(m.value),
			d.m(p.value),
			d.is("disabled", v.value),
			d.is("loading", i.loading),
			d.is("plain", x.value),
			d.is("round", w.value),
			d.is("circle", i.circle),
			d.is("text", T.value),
			d.is("dashed", te.value),
			d.is("link", i.link),
			d.is("has-bg", i.bg)
		]);
		return n({
			ref: f,
			size: p,
			type: m,
			disabled: v,
			shouldAddSpace: E
		}), (n, r) => (h(), y(S(t.tag), l({
			ref_key: "_ref",
			ref: f
		}, a(b), {
			class: re.value,
			style: a(c),
			onClick: a(ne)
		}), {
			default: _(() => [t.loading ? (h(), o(g, { key: 0 }, [n.$slots.loading ? C(n.$slots, "loading", { key: 0 }) : (h(), y(a(ue), {
				key: 1,
				class: e(a(d).is("loading"))
			}, {
				default: _(() => [(h(), y(S(t.loadingIcon)))]),
				_: 1
			}, 8, ["class"]))], 64)) : t.icon || n.$slots.icon ? (h(), y(a(ue), { key: 1 }, {
				default: _(() => [t.icon ? (h(), y(S(t.icon), { key: 0 })) : C(n.$slots, "icon", { key: 1 })]),
				_: 3
			})) : ee("v-if", !0), n.$slots.default ? (h(), o("span", {
				key: 2,
				class: e({ [a(d).em("text", "expand")]: a(E) })
			}, [C(n.$slots, "default")], 2)) : ee("v-if", !0)]),
			_: 3
		}, 16, [
			"class",
			"style",
			"onClick"
		]));
	}
}), ut = {
	size: R.size,
	type: R.type,
	direction: {
		type: ce(String),
		values: ["horizontal", "vertical"],
		default: "horizontal"
	}
}, dt = /* @__PURE__ */ m({
	name: "ElButtonGroup",
	__name: "button-group",
	props: ut,
	setup(t) {
		let n = t;
		f(z, d({
			size: x(n, "size"),
			type: x(n, "type")
		}));
		let r = D("button");
		return (t, i) => (h(), o("div", { class: e([a(r).b("group"), a(r).bm("group", n.direction)]) }, [C(t.$slots, "default")], 2));
	}
}), ft = E(lt, { ButtonGroup: dt }), pt = ne(dt);
//#endregion
export { Ue as a, Ve as c, we as d, ve as f, z as i, Be as l, pt as n, He as o, ge as p, st as r, R as s, ft as t, Re as u };
