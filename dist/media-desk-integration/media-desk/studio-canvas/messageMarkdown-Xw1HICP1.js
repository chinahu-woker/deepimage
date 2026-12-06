import { i as e, n as t, t as n } from "./rolldown-runtime-DArdT4gl.js";
import { $n as r, B as i, E as a, En as o, Ht as s, J as c, O as l, On as u, Tn as d, Ut as f, Y as p, _ as m, b as h, bt as g, ct as _, et as v, ft as y, g as b, gt as x, it as S, k as C, mt as w, nr as T, o as E, r as ee, rr as D, tt as te, v as ne, vn as O, wt as re, y as k } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { n as ie, t as ae } from "./runtime-dom.esm-bundler-1XdSNyTz.js";
import { f as oe, i as se } from "./vue-3IWJ3Axe.js";
import { Q as ce } from "./settings-Ci12Jcpo.js";
import { w as le } from "./css-CoqusTRR.js";
import { f as ue, h as de, m as fe, p as pe } from "./dist-uNppaOZK.js";
import { a as me, n as he, o as ge, r as _e, s as ve } from "./floating-ui.dom-DN9nUNkd.js";
import { t as ye } from "./i18n-Bqlki263.js";
import { t as be } from "./workspaceFiles-gnsFdr2D.js";
import { n as xe } from "./marked.esm-Bg-lDD9z.js";
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-util-character@2.1.1/node_modules/micromark-util-character/index.js
var A = ke(/[A-Za-z]/), j = ke(/[\dA-Za-z]/), Se = ke(/[#-'*+\--9=?A-Z^-~]/);
function Ce(e) {
	return e !== null && (e < 32 || e === 127);
}
var we = ke(/\d/), Te = ke(/[\dA-Fa-f]/), Ee = ke(/[!-/:-@[-`{-~]/);
function M(e) {
	return e !== null && e < -2;
}
function N(e) {
	return e !== null && (e < 0 || e === 32);
}
function P(e) {
	return e === -2 || e === -1 || e === 32;
}
var De = ke(/\p{P}|\p{S}/u), Oe = ke(/\s/);
function ke(e) {
	return t;
	function t(t) {
		return t !== null && t > -1 && e.test(String.fromCharCode(t));
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/fault@2.0.1/node_modules/fault/index.js
var Ae = /* @__PURE__ */ e((/* @__PURE__ */ n(((e, t) => {
	(function() {
		var e = t === void 0 ? function() {
			return this || (0, eval)("this");
		}() : t.exports = i;
		e.format = i, e.vsprintf = r, typeof console < "u" && typeof console.log == "function" && (e.printf = n);
		function n() {
			console.log(i.apply(null, arguments));
		}
		function r(e, t) {
			return i.apply(null, [e].concat(t));
		}
		function i(e) {
			for (var t = 1, n = [].slice.call(arguments), r = 0, i = e.length, a = "", o, s = !1, c, l, u = !1, d, f = function() {
				return n[t++];
			}, p = function() {
				for (var t = ""; /\d/.test(e[r]);) t += e[r++], o = e[r];
				return t.length > 0 ? parseInt(t) : null;
			}; r < i; ++r) if (o = e[r], s) switch (s = !1, o == "." ? (u = !1, o = e[++r]) : o == "0" && e[r + 1] == "." ? (u = !0, r += 2, o = e[r]) : u = !0, d = p(), o) {
				case "b":
					a += parseInt(f(), 10).toString(2);
					break;
				case "c":
					c = f(), typeof c == "string" || c instanceof String ? a += c : a += String.fromCharCode(parseInt(c, 10));
					break;
				case "d":
					a += parseInt(f(), 10);
					break;
				case "f":
					l = String(parseFloat(f()).toFixed(d || 6)), a += u ? l : l.replace(/^0/, "");
					break;
				case "j":
					a += JSON.stringify(f());
					break;
				case "o":
					a += "0" + parseInt(f(), 10).toString(8);
					break;
				case "s":
					a += f();
					break;
				case "x":
					a += "0x" + parseInt(f(), 10).toString(16);
					break;
				case "X":
					a += "0x" + parseInt(f(), 10).toString(16).toUpperCase();
					break;
				default: a += o;
			}
			else o === "%" ? s = !0 : a += o;
			return a;
		}
	})();
})))(), 1), je = Object.assign(Me(Error), {
	eval: Me(EvalError),
	range: Me(RangeError),
	reference: Me(ReferenceError),
	syntax: Me(SyntaxError),
	type: Me(TypeError),
	uri: Me(URIError)
});
function Me(e) {
	return t.displayName = e.displayName || e.name, t;
	function t(t, ...n) {
		return new e(t && (0, Ae.default)(t, ...n));
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-extension-frontmatter@2.0.0/node_modules/micromark-extension-frontmatter/lib/to-matters.js
var Ne = {}.hasOwnProperty, Pe = {
	yaml: "-",
	toml: "+"
};
function Fe(e) {
	let t = [], n = -1, r = Array.isArray(e) ? e : e ? [e] : ["yaml"];
	for (; ++n < r.length;) t[n] = Ie(r[n]);
	return t;
}
function Ie(e) {
	let t = e;
	if (typeof t == "string") {
		if (!Ne.call(Pe, t)) throw je("Missing matter definition for `%s`", t);
		t = {
			type: t,
			marker: Pe[t]
		};
	} else if (typeof t != "object") throw je("Expected matter to be an object, not `%j`", t);
	if (!Ne.call(t, "type")) throw je("Missing `type` in matter `%j`", t);
	if (!Ne.call(t, "fence") && !Ne.call(t, "marker")) throw je("Missing `marker` or `fence` in matter `%j`", t);
	return t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-extension-frontmatter@2.0.0/node_modules/micromark-extension-frontmatter/lib/syntax.js
function Le(e) {
	let t = Fe(e), n = {}, r = -1;
	for (; ++r < t.length;) {
		let e = t[r], i = ze(e, "open").charCodeAt(0), a = Re(e), o = n[i];
		Array.isArray(o) ? o.push(a) : n[i] = [a];
	}
	return { flow: n };
}
function Re(e) {
	let t = e.anywhere, n = e.type, r = n + "Fence", i = r + "Sequence", a = n + "Value", o = {
		tokenize: u,
		partial: !0
	}, s, c = 0;
	return {
		tokenize: l,
		concrete: !0
	};
	function l(l, u, d) {
		let f = this;
		return p;
		function p(a) {
			let o = f.now();
			return o.column === 1 && (o.line === 1 || t) && (s = ze(e, "open"), c = 0, a === s.charCodeAt(c)) ? (l.enter(n), l.enter(r), l.enter(i), m(a)) : d(a);
		}
		function m(e) {
			return c === s.length ? (l.exit(i), P(e) ? (l.enter("whitespace"), h(e)) : g(e)) : e === s.charCodeAt(c++) ? (l.consume(e), m) : d(e);
		}
		function h(e) {
			return P(e) ? (l.consume(e), h) : (l.exit("whitespace"), g(e));
		}
		function g(t) {
			return M(t) ? (l.exit(r), l.enter("lineEnding"), l.consume(t), l.exit("lineEnding"), s = ze(e, "close"), c = 0, l.attempt(o, b, _)) : d(t);
		}
		function _(e) {
			return e === null || M(e) ? y(e) : (l.enter(a), v(e));
		}
		function v(e) {
			return e === null || M(e) ? (l.exit(a), y(e)) : (l.consume(e), v);
		}
		function y(e) {
			return e === null ? d(e) : (l.enter("lineEnding"), l.consume(e), l.exit("lineEnding"), l.attempt(o, b, _));
		}
		function b(e) {
			return l.exit(n), u(e);
		}
	}
	function u(e, t, n) {
		let a = 0;
		return o;
		function o(t) {
			return t === s.charCodeAt(a) ? (e.enter(r), e.enter(i), c(t)) : n(t);
		}
		function c(t) {
			return a === s.length ? (e.exit(i), P(t) ? (e.enter("whitespace"), l(t)) : u(t)) : t === s.charCodeAt(a++) ? (e.consume(t), c) : n(t);
		}
		function l(t) {
			return P(t) ? (e.consume(t), l) : (e.exit("whitespace"), u(t));
		}
		function u(i) {
			return i === null || M(i) ? (e.exit(r), t(i)) : n(i);
		}
	}
}
function ze(e, t) {
	return e.marker ? Be(e.marker, t).repeat(3) : Be(e.fence, t);
}
function Be(e, t) {
	return typeof e == "string" ? e : e[t];
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/escape-string-regexp@5.0.0/node_modules/escape-string-regexp/index.js
function Ve(e) {
	if (typeof e != "string") throw TypeError("Expected a string");
	return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-frontmatter@2.0.1/node_modules/mdast-util-frontmatter/lib/index.js
function He(e) {
	let t = Fe(e), n = {}, r = {}, i = -1;
	for (; ++i < t.length;) {
		let e = t[i];
		n[e.type] = Ue(e), r[e.type] = We, r[e.type + "Value"] = Ge;
	}
	return {
		enter: n,
		exit: r
	};
}
function Ue(e) {
	return t;
	function t(t) {
		this.enter({
			type: e.type,
			value: ""
		}, t), this.buffer();
	}
}
function We(e) {
	let t = this.resume(), n = this.stack[this.stack.length - 1];
	"value" in n, this.exit(e), n.value = t.replace(/^(\r?\n|\r)|(\r?\n|\r)$/g, "");
}
function Ge(e) {
	this.config.enter.data.call(this, e), this.config.exit.data.call(this, e);
}
function Ke(e) {
	let t = [], n = {}, r = Fe(e), i = -1;
	for (; ++i < r.length;) {
		let e = r[i];
		n[e.type] = qe(e);
		let a = Je(e, "open");
		t.push({
			atBreak: !0,
			character: a.charAt(0),
			after: Ve(a.charAt(1))
		});
	}
	return {
		unsafe: t,
		handlers: n
	};
}
function qe(e) {
	let t = Je(e, "open"), n = Je(e, "close");
	return r;
	function r(e) {
		return t + (e.value ? "\n" + e.value : "") + "\n" + n;
	}
}
function Je(e, t) {
	return e.marker ? Ye(e.marker, t).repeat(3) : Ye(e.fence, t);
}
function Ye(e, t) {
	return typeof e == "string" ? e : e[t];
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/ccount@2.0.1/node_modules/ccount/index.js
function Xe(e, t) {
	let n = String(e);
	if (typeof t != "string") throw TypeError("Expected character");
	let r = 0, i = n.indexOf(t);
	for (; i !== -1;) r++, i = n.indexOf(t, i + t.length);
	return r;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/unist-util-is@6.0.1/node_modules/unist-util-is/lib/index.js
var Ze = (function(e) {
	if (e == null) return nt;
	if (typeof e == "function") return tt(e);
	if (typeof e == "object") return Array.isArray(e) ? Qe(e) : $e(e);
	if (typeof e == "string") return et(e);
	throw Error("Expected function, string, or object as test");
});
function Qe(e) {
	let t = [], n = -1;
	for (; ++n < e.length;) t[n] = Ze(e[n]);
	return tt(r);
	function r(...e) {
		let n = -1;
		for (; ++n < t.length;) if (t[n].apply(this, e)) return !0;
		return !1;
	}
}
function $e(e) {
	let t = e;
	return tt(n);
	function n(n) {
		let r = n, i;
		for (i in e) if (r[i] !== t[i]) return !1;
		return !0;
	}
}
function et(e) {
	return tt(t);
	function t(t) {
		return t && t.type === e;
	}
}
function tt(e) {
	return t;
	function t(t, n, r) {
		return !!(rt(t) && e.call(this, t, typeof n == "number" ? n : void 0, r || void 0));
	}
}
function nt() {
	return !0;
}
function rt(e) {
	return typeof e == "object" && !!e && "type" in e;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/unist-util-visit-parents@6.0.2/node_modules/unist-util-visit-parents/lib/color.js
function it(e) {
	return e;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/unist-util-visit-parents@6.0.2/node_modules/unist-util-visit-parents/lib/index.js
var at = [];
function ot(e, t, n, r) {
	let i;
	typeof t == "function" && typeof n != "function" ? (r = n, n = t) : i = t;
	let a = Ze(i), o = r ? -1 : 1;
	s(e, void 0, [])();
	function s(e, i, c) {
		let l = e && typeof e == "object" ? e : {};
		if (typeof l.type == "string") {
			let t = typeof l.tagName == "string" ? l.tagName : typeof l.name == "string" ? l.name : void 0;
			Object.defineProperty(u, "name", { value: "node (" + it(e.type + (t ? "<" + t + ">" : "")) + ")" });
		}
		return u;
		function u() {
			let l = at, u, d, f;
			if ((!t || a(e, i, c[c.length - 1] || void 0)) && (l = st(n(e, c)), l[0] === !1)) return l;
			if ("children" in e && e.children) {
				let t = e;
				if (t.children && l[0] !== "skip") for (d = (r ? t.children.length : -1) + o, f = c.concat(t); d > -1 && d < t.children.length;) {
					let e = t.children[d];
					if (u = s(e, d, f)(), u[0] === !1) return u;
					d = typeof u[1] == "number" ? u[1] : d + o;
				}
			}
			return l;
		}
	}
}
function st(e) {
	return Array.isArray(e) ? e : typeof e == "number" ? [!0, e] : e == null ? at : [e];
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-find-and-replace@3.0.2/node_modules/mdast-util-find-and-replace/lib/index.js
function ct(e, t, n) {
	let r = Ze((n || {}).ignore || []), i = lt(t), a = -1;
	for (; ++a < i.length;) ot(e, "text", o);
	function o(e, t) {
		let n = -1, i;
		for (; ++n < t.length;) {
			let e = t[n], a = i ? i.children : void 0;
			if (r(e, a ? a.indexOf(e) : void 0, i)) return;
			i = e;
		}
		if (i) return s(e, t);
	}
	function s(e, t) {
		let n = t[t.length - 1], r = i[a][0], o = i[a][1], s = 0, c = n.children.indexOf(e), l = !1, u = [];
		r.lastIndex = 0;
		let d = r.exec(e.value);
		for (; d;) {
			let n = d.index, i = {
				index: d.index,
				input: d.input,
				stack: [...t, e]
			}, a = o(...d, i);
			if (typeof a == "string" && (a = a.length > 0 ? {
				type: "text",
				value: a
			} : void 0), a === !1 ? r.lastIndex = n + 1 : (s !== n && u.push({
				type: "text",
				value: e.value.slice(s, n)
			}), Array.isArray(a) ? u.push(...a) : a && u.push(a), s = n + d[0].length, l = !0), !r.global) break;
			d = r.exec(e.value);
		}
		return l ? (s < e.value.length && u.push({
			type: "text",
			value: e.value.slice(s)
		}), n.children.splice(c, 1, ...u)) : u = [e], c + u.length;
	}
}
function lt(e) {
	let t = [];
	if (!Array.isArray(e)) throw TypeError("Expected find and replace tuple or list of tuples");
	let n = !e[0] || Array.isArray(e[0]) ? e : [e], r = -1;
	for (; ++r < n.length;) {
		let e = n[r];
		t.push([ut(e[0]), dt(e[1])]);
	}
	return t;
}
function ut(e) {
	return typeof e == "string" ? new RegExp(Ve(e), "g") : e;
}
function dt(e) {
	return typeof e == "function" ? e : function() {
		return e;
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-gfm-autolink-literal@2.0.1/node_modules/mdast-util-gfm-autolink-literal/lib/index.js
var ft = "phrasing", pt = [
	"autolink",
	"link",
	"image",
	"label"
];
function mt() {
	return {
		transforms: [St],
		enter: {
			literalAutolink: gt,
			literalAutolinkEmail: _t,
			literalAutolinkHttp: _t,
			literalAutolinkWww: _t
		},
		exit: {
			literalAutolink: xt,
			literalAutolinkEmail: bt,
			literalAutolinkHttp: vt,
			literalAutolinkWww: yt
		}
	};
}
function ht() {
	return { unsafe: [
		{
			character: "@",
			before: "[+\\-.\\w]",
			after: "[\\-.\\w]",
			inConstruct: ft,
			notInConstruct: pt
		},
		{
			character: ".",
			before: "[Ww]",
			after: "[\\-.\\w]",
			inConstruct: ft,
			notInConstruct: pt
		},
		{
			character: ":",
			before: "[ps]",
			after: "\\/",
			inConstruct: ft,
			notInConstruct: pt
		}
	] };
}
function gt(e) {
	this.enter({
		type: "link",
		title: null,
		url: "",
		children: []
	}, e);
}
function _t(e) {
	this.config.enter.autolinkProtocol.call(this, e);
}
function vt(e) {
	this.config.exit.autolinkProtocol.call(this, e);
}
function yt(e) {
	this.config.exit.data.call(this, e);
	let t = this.stack[this.stack.length - 1];
	t.type, t.url = "http://" + this.sliceSerialize(e);
}
function bt(e) {
	this.config.exit.autolinkEmail.call(this, e);
}
function xt(e) {
	this.exit(e);
}
function St(e) {
	ct(e, [[/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, Ct], [/(?<=^|\s|\p{P}|\p{S})([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/gu, wt]], { ignore: ["link", "linkReference"] });
}
function Ct(e, t, n, r, i) {
	let a = "";
	if (!Dt(i) || (/^w/i.test(t) && (n = t + n, t = "", a = "http://"), !Tt(n))) return !1;
	let o = Et(n + r);
	if (!o[0]) return !1;
	let s = {
		type: "link",
		title: null,
		url: a + t + o[0],
		children: [{
			type: "text",
			value: t + o[0]
		}]
	};
	return o[1] ? [s, {
		type: "text",
		value: o[1]
	}] : s;
}
function wt(e, t, n, r) {
	return !Dt(r, !0) || /[-\d_]$/.test(n) ? !1 : {
		type: "link",
		title: null,
		url: "mailto:" + t + "@" + n,
		children: [{
			type: "text",
			value: t + "@" + n
		}]
	};
}
function Tt(e) {
	let t = e.split(".");
	return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function Et(e) {
	let t = /[!"&'),.:;<>?\]}]+$/.exec(e);
	if (!t) return [e, void 0];
	e = e.slice(0, t.index);
	let n = t[0], r = n.indexOf(")"), i = Xe(e, "("), a = Xe(e, ")");
	for (; r !== -1 && i > a;) e += n.slice(0, r + 1), n = n.slice(r + 1), r = n.indexOf(")"), a++;
	return [e, n];
}
function Dt(e, t) {
	let n = e.input.charCodeAt(e.index - 1);
	return (e.index === 0 || Oe(n) || De(n)) && (!t || n !== 47);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-util-normalize-identifier@2.0.1/node_modules/micromark-util-normalize-identifier/index.js
function Ot(e) {
	return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-gfm-footnote@2.1.0/node_modules/mdast-util-gfm-footnote/lib/index.js
Rt.peek = Lt;
function kt() {
	this.buffer();
}
function At(e) {
	this.enter({
		type: "footnoteReference",
		identifier: "",
		label: ""
	}, e);
}
function jt() {
	this.buffer();
}
function Mt(e) {
	this.enter({
		type: "footnoteDefinition",
		identifier: "",
		label: "",
		children: []
	}, e);
}
function Nt(e) {
	let t = this.resume(), n = this.stack[this.stack.length - 1];
	n.type, n.identifier = Ot(this.sliceSerialize(e)).toLowerCase(), n.label = t;
}
function Pt(e) {
	this.exit(e);
}
function Ft(e) {
	let t = this.resume(), n = this.stack[this.stack.length - 1];
	n.type, n.identifier = Ot(this.sliceSerialize(e)).toLowerCase(), n.label = t;
}
function It(e) {
	this.exit(e);
}
function Lt() {
	return "[";
}
function Rt(e, t, n, r) {
	let i = n.createTracker(r), a = i.move("[^"), o = n.enter("footnoteReference"), s = n.enter("reference");
	return a += i.move(n.safe(n.associationId(e), {
		after: "]",
		before: a
	})), s(), o(), a += i.move("]"), a;
}
function zt() {
	return {
		enter: {
			gfmFootnoteCallString: kt,
			gfmFootnoteCall: At,
			gfmFootnoteDefinitionLabelString: jt,
			gfmFootnoteDefinition: Mt
		},
		exit: {
			gfmFootnoteCallString: Nt,
			gfmFootnoteCall: Pt,
			gfmFootnoteDefinitionLabelString: Ft,
			gfmFootnoteDefinition: It
		}
	};
}
function Bt(e) {
	let t = !1;
	return e && e.firstLineBlank && (t = !0), {
		handlers: {
			footnoteDefinition: n,
			footnoteReference: Rt
		},
		unsafe: [{
			character: "[",
			inConstruct: [
				"label",
				"phrasing",
				"reference"
			]
		}]
	};
	function n(e, n, r, i) {
		let a = r.createTracker(i), o = a.move("[^"), s = r.enter("footnoteDefinition"), c = r.enter("label");
		return o += a.move(r.safe(r.associationId(e), {
			before: o,
			after: "]"
		})), c(), o += a.move("]:"), e.children && e.children.length > 0 && (a.shift(4), o += a.move((t ? "\n" : " ") + r.indentLines(r.containerFlow(e, a.current()), t ? Ht : Vt))), s(), o;
	}
}
function Vt(e, t, n) {
	return t === 0 ? e : Ht(e, t, n);
}
function Ht(e, t, n) {
	return (n ? "" : "    ") + e;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-gfm-strikethrough@2.0.0/node_modules/mdast-util-gfm-strikethrough/lib/index.js
var Ut = [
	"autolink",
	"destinationLiteral",
	"destinationRaw",
	"reference",
	"titleQuote",
	"titleApostrophe"
];
Jt.peek = Yt;
function Wt() {
	return {
		canContainEols: ["delete"],
		enter: { strikethrough: Kt },
		exit: { strikethrough: qt }
	};
}
function Gt() {
	return {
		unsafe: [{
			character: "~",
			inConstruct: "phrasing",
			notInConstruct: Ut
		}],
		handlers: { delete: Jt }
	};
}
function Kt(e) {
	this.enter({
		type: "delete",
		children: []
	}, e);
}
function qt(e) {
	this.exit(e);
}
function Jt(e, t, n, r) {
	let i = n.createTracker(r), a = n.enter("strikethrough"), o = i.move("~~");
	return o += n.containerPhrasing(e, {
		...i.current(),
		before: o,
		after: "~"
	}), o += i.move("~~"), a(), o;
}
function Yt() {
	return "~";
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/markdown-table@3.0.4/node_modules/markdown-table/index.js
function Xt(e) {
	return e.length;
}
function Zt(e, t) {
	let n = t || {}, r = (n.align || []).concat(), i = n.stringLength || Xt, a = [], o = [], s = [], c = [], l = 0, u = -1;
	for (; ++u < e.length;) {
		let t = [], r = [], a = -1;
		for (e[u].length > l && (l = e[u].length); ++a < e[u].length;) {
			let o = Qt(e[u][a]);
			if (n.alignDelimiters !== !1) {
				let e = i(o);
				r[a] = e, (c[a] === void 0 || e > c[a]) && (c[a] = e);
			}
			t.push(o);
		}
		o[u] = t, s[u] = r;
	}
	let d = -1;
	if (typeof r == "object" && "length" in r) for (; ++d < l;) a[d] = $t(r[d]);
	else {
		let e = $t(r);
		for (; ++d < l;) a[d] = e;
	}
	d = -1;
	let f = [], p = [];
	for (; ++d < l;) {
		let e = a[d], t = "", r = "";
		e === 99 ? (t = ":", r = ":") : e === 108 ? t = ":" : e === 114 && (r = ":");
		let i = n.alignDelimiters === !1 ? 1 : Math.max(1, c[d] - t.length - r.length), o = t + "-".repeat(i) + r;
		n.alignDelimiters !== !1 && (i = t.length + i + r.length, i > c[d] && (c[d] = i), p[d] = i), f[d] = o;
	}
	o.splice(1, 0, f), s.splice(1, 0, p), u = -1;
	let m = [];
	for (; ++u < o.length;) {
		let e = o[u], t = s[u];
		d = -1;
		let r = [];
		for (; ++d < l;) {
			let i = e[d] || "", o = "", s = "";
			if (n.alignDelimiters !== !1) {
				let e = c[d] - (t[d] || 0), n = a[d];
				n === 114 ? o = " ".repeat(e) : n === 99 ? e % 2 ? (o = " ".repeat(e / 2 + .5), s = " ".repeat(e / 2 - .5)) : (o = " ".repeat(e / 2), s = o) : s = " ".repeat(e);
			}
			n.delimiterStart !== !1 && !d && r.push("|"), n.padding !== !1 && (n.alignDelimiters !== !1 || i !== "") && (n.delimiterStart !== !1 || d) && r.push(" "), n.alignDelimiters !== !1 && r.push(o), r.push(i), n.alignDelimiters !== !1 && r.push(s), n.padding !== !1 && r.push(" "), (n.delimiterEnd !== !1 || d !== l - 1) && r.push("|");
		}
		m.push(n.delimiterEnd === !1 ? r.join("").replace(/ +$/, "") : r.join(""));
	}
	return m.join("\n");
}
function Qt(e) {
	return e == null ? "" : String(e);
}
function $t(e) {
	let t = typeof e == "string" ? e.codePointAt(0) : 0;
	return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/zwitch@2.0.4/node_modules/zwitch/index.js
var en = {}.hasOwnProperty;
function tn(e, t) {
	let n = t || {};
	function r(t, ...n) {
		let i = r.invalid, a = r.handlers;
		if (t && en.call(t, e)) {
			let n = String(t[e]);
			i = en.call(a, n) ? a[n] : r.unknown;
		}
		if (i) return i.call(this, t, ...n);
	}
	return r.handlers = n.handlers || {}, r.invalid = n.invalid, r.unknown = n.unknown, r;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/configure.js
var nn = {}.hasOwnProperty;
function rn(e, t) {
	let n = -1, r;
	if (t.extensions) for (; ++n < t.extensions.length;) rn(e, t.extensions[n]);
	for (r in t) if (nn.call(t, r)) switch (r) {
		case "extensions": break;
		/* c8 ignore next 4 */
		case "unsafe":
			an(e[r], t[r]);
			break;
		case "join":
			an(e[r], t[r]);
			break;
		case "handlers":
			on(e[r], t[r]);
			break;
		default: e.options[r] = t[r];
	}
	return e;
}
function an(e, t) {
	t && e.push(...t);
}
function on(e, t) {
	t && Object.assign(e, t);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/handle/blockquote.js
function sn(e, t, n, r) {
	let i = n.enter("blockquote"), a = n.createTracker(r);
	a.move("> "), a.shift(2);
	let o = n.indentLines(n.containerFlow(e, a.current()), cn);
	return i(), o;
}
function cn(e, t, n) {
	return ">" + (n ? "" : " ") + e;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/util/pattern-in-scope.js
function ln(e, t) {
	return un(e, t.inConstruct, !0) && !un(e, t.notInConstruct, !1);
}
function un(e, t, n) {
	if (typeof t == "string" && (t = [t]), !t || t.length === 0) return n;
	let r = -1;
	for (; ++r < t.length;) if (e.includes(t[r])) return !0;
	return !1;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/handle/break.js
function dn(e, t, n, r) {
	let i = -1;
	for (; ++i < n.unsafe.length;) if (n.unsafe[i].character === "\n" && ln(n.stack, n.unsafe[i])) return /[ \t]/.test(r.before) ? "" : " ";
	return "\\\n";
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/longest-streak@3.1.0/node_modules/longest-streak/index.js
function fn(e, t) {
	let n = String(e), r = n.indexOf(t), i = r, a = 0, o = 0;
	if (typeof t != "string") throw TypeError("Expected substring");
	for (; r !== -1;) r === i ? ++a > o && (o = a) : a = 1, i = r + t.length, r = n.indexOf(t, i);
	return o;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/util/format-code-as-indented.js
function pn(e, t) {
	return !(t.options.fences !== !1 || !e.value || e.lang || !/[^ \r\n]/.test(e.value) || /^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/util/check-fence.js
function mn(e) {
	let t = e.options.fence || "`";
	if (t !== "`" && t !== "~") throw Error("Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`");
	return t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/handle/code.js
function hn(e, t, n, r) {
	let i = mn(n), a = e.value || "", o = i === "`" ? "GraveAccent" : "Tilde";
	if (pn(e, n)) {
		let e = n.enter("codeIndented"), t = n.indentLines(a, gn);
		return e(), t;
	}
	let s = n.createTracker(r), c = i.repeat(Math.max(fn(a, i) + 1, 3)), l = n.enter("codeFenced"), u = s.move(c);
	if (e.lang) {
		let t = n.enter(`codeFencedLang${o}`);
		u += s.move(n.safe(e.lang, {
			before: u,
			after: " ",
			encode: ["`"],
			...s.current()
		})), t();
	}
	if (e.lang && e.meta) {
		let t = n.enter(`codeFencedMeta${o}`);
		u += s.move(" "), u += s.move(n.safe(e.meta, {
			before: u,
			after: "\n",
			encode: ["`"],
			...s.current()
		})), t();
	}
	return u += s.move("\n"), a && (u += s.move(a + "\n")), u += s.move(c), l(), u;
}
function gn(e, t, n) {
	return (n ? "" : "    ") + e;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/util/check-quote.js
function _n(e) {
	let t = e.options.quote || "\"";
	if (t !== "\"" && t !== "'") throw Error("Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`");
	return t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/handle/definition.js
function vn(e, t, n, r) {
	let i = _n(n), a = i === "\"" ? "Quote" : "Apostrophe", o = n.enter("definition"), s = n.enter("label"), c = n.createTracker(r), l = c.move("[");
	return l += c.move(n.safe(n.associationId(e), {
		before: l,
		after: "]",
		...c.current()
	})), l += c.move("]: "), s(), !e.url || /[\0- \u007F]/.test(e.url) ? (s = n.enter("destinationLiteral"), l += c.move("<"), l += c.move(n.safe(e.url, {
		before: l,
		after: ">",
		...c.current()
	})), l += c.move(">")) : (s = n.enter("destinationRaw"), l += c.move(n.safe(e.url, {
		before: l,
		after: e.title ? " " : "\n",
		...c.current()
	}))), s(), e.title && (s = n.enter(`title${a}`), l += c.move(" " + i), l += c.move(n.safe(e.title, {
		before: l,
		after: i,
		...c.current()
	})), l += c.move(i), s()), o(), l;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/util/check-emphasis.js
function yn(e) {
	let t = e.options.emphasis || "*";
	if (t !== "*" && t !== "_") throw Error("Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`");
	return t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/util/encode-character-reference.js
function bn(e) {
	return "&#x" + e.toString(16).toUpperCase() + ";";
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-util-classify-character@2.0.1/node_modules/micromark-util-classify-character/index.js
function xn(e) {
	if (e === null || N(e) || Oe(e)) return 1;
	if (De(e)) return 2;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/util/encode-info.js
function Sn(e, t, n) {
	let r = xn(e), i = xn(t);
	return r === void 0 ? i === void 0 ? n === "_" ? {
		inside: !0,
		outside: !0
	} : {
		inside: !1,
		outside: !1
	} : i === 1 ? {
		inside: !0,
		outside: !0
	} : {
		inside: !1,
		outside: !0
	} : r === 1 ? i === void 0 ? {
		inside: !1,
		outside: !1
	} : i === 1 ? {
		inside: !0,
		outside: !0
	} : {
		inside: !1,
		outside: !1
	} : i === void 0 ? {
		inside: !1,
		outside: !1
	} : i === 1 ? {
		inside: !0,
		outside: !1
	} : {
		inside: !1,
		outside: !1
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/handle/emphasis.js
Cn.peek = wn;
function Cn(e, t, n, r) {
	let i = yn(n), a = n.enter("emphasis"), o = n.createTracker(r), s = o.move(i), c = o.move(n.containerPhrasing(e, {
		after: i,
		before: s,
		...o.current()
	})), l = c.charCodeAt(0), u = Sn(r.before.charCodeAt(r.before.length - 1), l, i);
	u.inside && (c = bn(l) + c.slice(1));
	let d = c.charCodeAt(c.length - 1), f = Sn(r.after.charCodeAt(0), d, i);
	f.inside && (c = c.slice(0, -1) + bn(d));
	let p = o.move(i);
	return a(), n.attentionEncodeSurroundingInfo = {
		after: f.outside,
		before: u.outside
	}, s + c + p;
}
function wn(e, t, n) {
	return n.options.emphasis || "*";
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/unist-util-visit@5.1.0/node_modules/unist-util-visit/lib/index.js
function Tn(e, t, n, r) {
	let i, a, o;
	typeof t == "function" && typeof n != "function" ? (a = void 0, o = t, i = n) : (a = t, o = n, i = r), ot(e, a, s, i);
	function s(e, t) {
		let n = t[t.length - 1], r = n ? n.children.indexOf(e) : void 0;
		return o(e, r, n);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-string@4.0.0/node_modules/mdast-util-to-string/lib/index.js
var En = {};
function Dn(e, t) {
	let n = t || En;
	return On(e, typeof n.includeImageAlt != "boolean" || n.includeImageAlt, typeof n.includeHtml != "boolean" || n.includeHtml);
}
function On(e, t, n) {
	if (An(e)) {
		if ("value" in e) return e.type === "html" && !n ? "" : e.value;
		if (t && "alt" in e && e.alt) return e.alt;
		if ("children" in e) return kn(e.children, t, n);
	}
	return Array.isArray(e) ? kn(e, t, n) : "";
}
function kn(e, t, n) {
	let r = [], i = -1;
	for (; ++i < e.length;) r[i] = On(e[i], t, n);
	return r.join("");
}
function An(e) {
	return !!(e && typeof e == "object");
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/util/format-heading-as-setext.js
function jn(e, t) {
	let n = !1;
	return Tn(e, function(e) {
		if ("value" in e && /\r?\n|\r/.test(e.value) || e.type === "break") return n = !0, !1;
	}), !!((!e.depth || e.depth < 3) && Dn(e) && (t.options.setext || n));
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/handle/heading.js
function Mn(e, t, n, r) {
	let i = Math.max(Math.min(6, e.depth || 1), 1), a = n.createTracker(r);
	if (jn(e, n)) {
		let t = n.enter("headingSetext"), r = n.enter("phrasing"), o = n.containerPhrasing(e, {
			...a.current(),
			before: "\n",
			after: "\n"
		});
		return r(), t(), o + "\n" + (i === 1 ? "=" : "-").repeat(o.length - (Math.max(o.lastIndexOf("\r"), o.lastIndexOf("\n")) + 1));
	}
	let o = "#".repeat(i), s = n.enter("headingAtx"), c = n.enter("phrasing");
	a.move(o + " ");
	let l = n.containerPhrasing(e, {
		before: "# ",
		after: "\n",
		...a.current()
	});
	return /^[\t ]/.test(l) && (l = bn(l.charCodeAt(0)) + l.slice(1)), l = l ? o + " " + l : o, n.options.closeAtx && (l += " " + o), c(), s(), l;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/handle/html.js
Nn.peek = Pn;
function Nn(e) {
	return e.value || "";
}
function Pn() {
	return "<";
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/handle/image.js
Fn.peek = In;
function Fn(e, t, n, r) {
	let i = _n(n), a = i === "\"" ? "Quote" : "Apostrophe", o = n.enter("image"), s = n.enter("label"), c = n.createTracker(r), l = c.move("![");
	return l += c.move(n.safe(e.alt, {
		before: l,
		after: "]",
		...c.current()
	})), l += c.move("]("), s(), !e.url && e.title || /[\0- \u007F]/.test(e.url) ? (s = n.enter("destinationLiteral"), l += c.move("<"), l += c.move(n.safe(e.url, {
		before: l,
		after: ">",
		...c.current()
	})), l += c.move(">")) : (s = n.enter("destinationRaw"), l += c.move(n.safe(e.url, {
		before: l,
		after: e.title ? " " : ")",
		...c.current()
	}))), s(), e.title && (s = n.enter(`title${a}`), l += c.move(" " + i), l += c.move(n.safe(e.title, {
		before: l,
		after: i,
		...c.current()
	})), l += c.move(i), s()), l += c.move(")"), o(), l;
}
function In() {
	return "!";
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/handle/image-reference.js
Ln.peek = Rn;
function Ln(e, t, n, r) {
	let i = e.referenceType, a = n.enter("imageReference"), o = n.enter("label"), s = n.createTracker(r), c = s.move("!["), l = n.safe(e.alt, {
		before: c,
		after: "]",
		...s.current()
	});
	c += s.move(l + "]["), o();
	let u = n.stack;
	n.stack = [], o = n.enter("reference");
	let d = n.safe(n.associationId(e), {
		before: c,
		after: "]",
		...s.current()
	});
	return o(), n.stack = u, a(), i === "full" || !l || l !== d ? c += s.move(d + "]") : i === "shortcut" ? c = c.slice(0, -1) : c += s.move("]"), c;
}
function Rn() {
	return "!";
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/handle/inline-code.js
zn.peek = Bn;
function zn(e, t, n) {
	let r = e.value || "", i = "`", a = -1;
	for (; RegExp("(^|[^`])" + i + "([^`]|$)").test(r);) i += "`";
	for (/[^ \r\n]/.test(r) && (/^[ \r\n]/.test(r) && /[ \r\n]$/.test(r) || /^`|`$/.test(r)) && (r = " " + r + " "); ++a < n.unsafe.length;) {
		let e = n.unsafe[a], t = n.compilePattern(e), i;
		if (e.atBreak) for (; i = t.exec(r);) {
			let e = i.index;
			r.charCodeAt(e) === 10 && r.charCodeAt(e - 1) === 13 && e--, r = r.slice(0, e) + " " + r.slice(i.index + 1);
		}
	}
	return i + r + i;
}
function Bn() {
	return "`";
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/util/format-link-as-autolink.js
function Vn(e, t) {
	let n = Dn(e);
	return !(t.options.resourceLink || !e.url || e.title || !e.children || e.children.length !== 1 || e.children[0].type !== "text" || n !== e.url && "mailto:" + n !== e.url || !/^[a-z][a-z+.-]+:/i.test(e.url) || /[\0- <>\u007F]/.test(e.url));
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/handle/link.js
Hn.peek = Un;
function Hn(e, t, n, r) {
	let i = _n(n), a = i === "\"" ? "Quote" : "Apostrophe", o = n.createTracker(r), s, c;
	if (Vn(e, n)) {
		let t = n.stack;
		n.stack = [], s = n.enter("autolink");
		let r = o.move("<");
		return r += o.move(n.containerPhrasing(e, {
			before: r,
			after: ">",
			...o.current()
		})), r += o.move(">"), s(), n.stack = t, r;
	}
	s = n.enter("link"), c = n.enter("label");
	let l = o.move("[");
	return l += o.move(n.containerPhrasing(e, {
		before: l,
		after: "](",
		...o.current()
	})), l += o.move("]("), c(), !e.url && e.title || /[\0- \u007F]/.test(e.url) ? (c = n.enter("destinationLiteral"), l += o.move("<"), l += o.move(n.safe(e.url, {
		before: l,
		after: ">",
		...o.current()
	})), l += o.move(">")) : (c = n.enter("destinationRaw"), l += o.move(n.safe(e.url, {
		before: l,
		after: e.title ? " " : ")",
		...o.current()
	}))), c(), e.title && (c = n.enter(`title${a}`), l += o.move(" " + i), l += o.move(n.safe(e.title, {
		before: l,
		after: i,
		...o.current()
	})), l += o.move(i), c()), l += o.move(")"), s(), l;
}
function Un(e, t, n) {
	return Vn(e, n) ? "<" : "[";
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/handle/link-reference.js
Wn.peek = Gn;
function Wn(e, t, n, r) {
	let i = e.referenceType, a = n.enter("linkReference"), o = n.enter("label"), s = n.createTracker(r), c = s.move("["), l = n.containerPhrasing(e, {
		before: c,
		after: "]",
		...s.current()
	});
	c += s.move(l + "]["), o();
	let u = n.stack;
	n.stack = [], o = n.enter("reference");
	let d = n.safe(n.associationId(e), {
		before: c,
		after: "]",
		...s.current()
	});
	return o(), n.stack = u, a(), i === "full" || !l || l !== d ? c += s.move(d + "]") : i === "shortcut" ? c = c.slice(0, -1) : c += s.move("]"), c;
}
function Gn() {
	return "[";
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/util/check-bullet.js
function Kn(e) {
	let t = e.options.bullet || "*";
	if (t !== "*" && t !== "+" && t !== "-") throw Error("Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`");
	return t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/util/check-bullet-other.js
function qn(e) {
	let t = Kn(e), n = e.options.bulletOther;
	if (!n) return t === "*" ? "-" : "*";
	if (n !== "*" && n !== "+" && n !== "-") throw Error("Cannot serialize items with `" + n + "` for `options.bulletOther`, expected `*`, `+`, or `-`");
	if (n === t) throw Error("Expected `bullet` (`" + t + "`) and `bulletOther` (`" + n + "`) to be different");
	return n;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/util/check-bullet-ordered.js
function Jn(e) {
	let t = e.options.bulletOrdered || ".";
	if (t !== "." && t !== ")") throw Error("Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`");
	return t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/util/check-rule.js
function Yn(e) {
	let t = e.options.rule || "*";
	if (t !== "*" && t !== "-" && t !== "_") throw Error("Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`");
	return t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/handle/list.js
function Xn(e, t, n, r) {
	let i = n.enter("list"), a = n.bulletCurrent, o = e.ordered ? Jn(n) : Kn(n), s = e.ordered ? o === "." ? ")" : "." : qn(n), c = t && n.bulletLastUsed ? o === n.bulletLastUsed : !1;
	if (!e.ordered) {
		let t = e.children ? e.children[0] : void 0;
		if ((o === "*" || o === "-") && t && (!t.children || !t.children[0]) && n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (c = !0), Yn(n) === o && t) {
			let t = -1;
			for (; ++t < e.children.length;) {
				let n = e.children[t];
				if (n && n.type === "listItem" && n.children && n.children[0] && n.children[0].type === "thematicBreak") {
					c = !0;
					break;
				}
			}
		}
	}
	c && (o = s), n.bulletCurrent = o;
	let l = n.containerFlow(e, r);
	return n.bulletLastUsed = o, n.bulletCurrent = a, i(), l;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/util/check-list-item-indent.js
function Zn(e) {
	let t = e.options.listItemIndent || "one";
	if (t !== "tab" && t !== "one" && t !== "mixed") throw Error("Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`");
	return t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/handle/list-item.js
function Qn(e, t, n, r) {
	let i = Zn(n), a = n.bulletCurrent || Kn(n);
	t && t.type === "list" && t.ordered && (a = (typeof t.start == "number" && t.start > -1 ? t.start : 1) + (n.options.incrementListMarker === !1 ? 0 : t.children.indexOf(e)) + a);
	let o = a.length + 1;
	(i === "tab" || i === "mixed" && (t && t.type === "list" && t.spread || e.spread)) && (o = Math.ceil(o / 4) * 4);
	let s = n.createTracker(r);
	s.move(a + " ".repeat(o - a.length)), s.shift(o);
	let c = n.enter("listItem"), l = n.indentLines(n.containerFlow(e, s.current()), u);
	return c(), l;
	function u(e, t, n) {
		return t ? (n ? "" : " ".repeat(o)) + e : (n ? a : a + " ".repeat(o - a.length)) + e;
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/handle/paragraph.js
function $n(e, t, n, r) {
	let i = n.enter("paragraph"), a = n.enter("phrasing"), o = n.containerPhrasing(e, r);
	return a(), i(), o;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-phrasing@4.1.0/node_modules/mdast-util-phrasing/lib/index.js
var er = Ze([
	"break",
	"delete",
	"emphasis",
	"footnote",
	"footnoteReference",
	"image",
	"imageReference",
	"inlineCode",
	"inlineMath",
	"link",
	"linkReference",
	"mdxJsxTextElement",
	"mdxTextExpression",
	"strong",
	"text",
	"textDirective"
]);
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/handle/root.js
function tr(e, t, n, r) {
	return (e.children.some(function(e) {
		return er(e);
	}) ? n.containerPhrasing : n.containerFlow).call(n, e, r);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/util/check-strong.js
function nr(e) {
	let t = e.options.strong || "*";
	if (t !== "*" && t !== "_") throw Error("Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`");
	return t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/handle/strong.js
rr.peek = ir;
function rr(e, t, n, r) {
	let i = nr(n), a = n.enter("strong"), o = n.createTracker(r), s = o.move(i + i), c = o.move(n.containerPhrasing(e, {
		after: i,
		before: s,
		...o.current()
	})), l = c.charCodeAt(0), u = Sn(r.before.charCodeAt(r.before.length - 1), l, i);
	u.inside && (c = bn(l) + c.slice(1));
	let d = c.charCodeAt(c.length - 1), f = Sn(r.after.charCodeAt(0), d, i);
	f.inside && (c = c.slice(0, -1) + bn(d));
	let p = o.move(i + i);
	return a(), n.attentionEncodeSurroundingInfo = {
		after: f.outside,
		before: u.outside
	}, s + c + p;
}
function ir(e, t, n) {
	return n.options.strong || "*";
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/handle/text.js
function ar(e, t, n, r) {
	return n.safe(e.value, r);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/util/check-rule-repetition.js
function or(e) {
	let t = e.options.ruleRepetition || 3;
	if (t < 3) throw Error("Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more");
	return t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/handle/thematic-break.js
function sr(e, t, n) {
	let r = (Yn(n) + (n.options.ruleSpaces ? " " : "")).repeat(or(n));
	return n.options.ruleSpaces ? r.slice(0, -1) : r;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/handle/index.js
var cr = {
	blockquote: sn,
	break: dn,
	code: hn,
	definition: vn,
	emphasis: Cn,
	hardBreak: dn,
	heading: Mn,
	html: Nn,
	image: Fn,
	imageReference: Ln,
	inlineCode: zn,
	link: Hn,
	linkReference: Wn,
	list: Xn,
	listItem: Qn,
	paragraph: $n,
	root: tr,
	strong: rr,
	text: ar,
	thematicBreak: sr
}, lr = [ur];
function ur(e, t, n, r) {
	if (t.type === "code" && pn(t, r) && (e.type === "list" || e.type === t.type && pn(e, r))) return !1;
	if ("spread" in n && typeof n.spread == "boolean") return e.type === "paragraph" && (e.type === t.type || t.type === "definition" || t.type === "heading" && jn(t, r)) ? void 0 : +!!n.spread;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/unsafe.js
var dr = [
	"autolink",
	"destinationLiteral",
	"destinationRaw",
	"reference",
	"titleQuote",
	"titleApostrophe"
], fr = [
	{
		character: "	",
		after: "[\\r\\n]",
		inConstruct: "phrasing"
	},
	{
		character: "	",
		before: "[\\r\\n]",
		inConstruct: "phrasing"
	},
	{
		character: "	",
		inConstruct: ["codeFencedLangGraveAccent", "codeFencedLangTilde"]
	},
	{
		character: "\r",
		inConstruct: [
			"codeFencedLangGraveAccent",
			"codeFencedLangTilde",
			"codeFencedMetaGraveAccent",
			"codeFencedMetaTilde",
			"destinationLiteral",
			"headingAtx"
		]
	},
	{
		character: "\n",
		inConstruct: [
			"codeFencedLangGraveAccent",
			"codeFencedLangTilde",
			"codeFencedMetaGraveAccent",
			"codeFencedMetaTilde",
			"destinationLiteral",
			"headingAtx"
		]
	},
	{
		character: " ",
		after: "[\\r\\n]",
		inConstruct: "phrasing"
	},
	{
		character: " ",
		before: "[\\r\\n]",
		inConstruct: "phrasing"
	},
	{
		character: " ",
		inConstruct: ["codeFencedLangGraveAccent", "codeFencedLangTilde"]
	},
	{
		character: "!",
		after: "\\[",
		inConstruct: "phrasing",
		notInConstruct: dr
	},
	{
		character: "\"",
		inConstruct: "titleQuote"
	},
	{
		atBreak: !0,
		character: "#"
	},
	{
		character: "#",
		inConstruct: "headingAtx",
		after: "(?:[\r\n]|$)"
	},
	{
		character: "&",
		after: "[#A-Za-z]",
		inConstruct: "phrasing"
	},
	{
		character: "'",
		inConstruct: "titleApostrophe"
	},
	{
		character: "(",
		inConstruct: "destinationRaw"
	},
	{
		before: "\\]",
		character: "(",
		inConstruct: "phrasing",
		notInConstruct: dr
	},
	{
		atBreak: !0,
		before: "\\d+",
		character: ")"
	},
	{
		character: ")",
		inConstruct: "destinationRaw"
	},
	{
		atBreak: !0,
		character: "*",
		after: "(?:[ 	\r\n*])"
	},
	{
		character: "*",
		inConstruct: "phrasing",
		notInConstruct: dr
	},
	{
		atBreak: !0,
		character: "+",
		after: "(?:[ 	\r\n])"
	},
	{
		atBreak: !0,
		character: "-",
		after: "(?:[ 	\r\n-])"
	},
	{
		atBreak: !0,
		before: "\\d+",
		character: ".",
		after: "(?:[ 	\r\n]|$)"
	},
	{
		atBreak: !0,
		character: "<",
		after: "[!/?A-Za-z]"
	},
	{
		character: "<",
		after: "[!/?A-Za-z]",
		inConstruct: "phrasing",
		notInConstruct: dr
	},
	{
		character: "<",
		inConstruct: "destinationLiteral"
	},
	{
		atBreak: !0,
		character: "="
	},
	{
		atBreak: !0,
		character: ">"
	},
	{
		character: ">",
		inConstruct: "destinationLiteral"
	},
	{
		atBreak: !0,
		character: "["
	},
	{
		character: "[",
		inConstruct: "phrasing",
		notInConstruct: dr
	},
	{
		character: "[",
		inConstruct: ["label", "reference"]
	},
	{
		character: "\\",
		after: "[\\r\\n]",
		inConstruct: "phrasing"
	},
	{
		character: "]",
		inConstruct: ["label", "reference"]
	},
	{
		atBreak: !0,
		character: "_"
	},
	{
		character: "_",
		inConstruct: "phrasing",
		notInConstruct: dr
	},
	{
		atBreak: !0,
		character: "`"
	},
	{
		character: "`",
		inConstruct: ["codeFencedLangGraveAccent", "codeFencedMetaGraveAccent"]
	},
	{
		character: "`",
		inConstruct: "phrasing",
		notInConstruct: dr
	},
	{
		atBreak: !0,
		character: "~"
	}
], pr = document.createElement("i");
function mr(e) {
	let t = "&" + e + ";";
	pr.innerHTML = t;
	let n = pr.textContent;
	return n.charCodeAt(n.length - 1) === 59 && e !== "semi" ? !1 : n !== t && n;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-util-decode-numeric-character-reference@2.0.2/node_modules/micromark-util-decode-numeric-character-reference/index.js
function hr(e, t) {
	let n = Number.parseInt(e, t);
	return n < 9 || n === 11 || n > 13 && n < 32 || n > 126 && n < 160 || n > 55295 && n < 57344 || n > 64975 && n < 65008 || (n & 65535) == 65535 || (n & 65535) == 65534 || n > 1114111 ? "�" : String.fromCodePoint(n);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-util-decode-string@2.0.1/node_modules/micromark-util-decode-string/index.js
var gr = /\\([!-/:-@[-`{-~])|&(#(?:\d{1,7}|x[\da-f]{1,6})|[\da-z]{1,31});/gi;
function _r(e) {
	return e.replace(gr, vr);
}
function vr(e, t, n) {
	if (t) return t;
	if (n.charCodeAt(0) === 35) {
		let e = n.charCodeAt(1), t = e === 120 || e === 88;
		return hr(n.slice(t ? 2 : 1), t ? 16 : 10);
	}
	return mr(n) || e;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/util/association.js
function yr(e) {
	return e.label || !e.identifier ? e.label || "" : _r(e.identifier);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/util/compile-pattern.js
function br(e) {
	if (!e._compiled) {
		let t = (e.atBreak ? "[\\r\\n][\\t ]*" : "") + (e.before ? "(?:" + e.before + ")" : "");
		e._compiled = RegExp((t ? "(" + t + ")" : "") + (/[|\\{}()[\]^$+*?.-]/.test(e.character) ? "\\" : "") + e.character + (e.after ? "(?:" + e.after + ")" : ""), "g");
	}
	return e._compiled;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/util/container-phrasing.js
function xr(e, t, n) {
	let r = t.indexStack, i = e.children || [], a = [], o = -1, s = n.before, c;
	r.push(-1);
	let l = t.createTracker(n);
	for (; ++o < i.length;) {
		let u = i[o], d;
		if (r[r.length - 1] = o, o + 1 < i.length) {
			let n = t.handle.handlers[i[o + 1].type];
			n && n.peek && (n = n.peek), d = n ? n(i[o + 1], e, t, {
				before: "",
				after: "",
				...l.current()
			}).charAt(0) : "";
		} else d = n.after;
		a.length > 0 && (s === "\r" || s === "\n") && u.type === "html" && (a[a.length - 1] = a[a.length - 1].replace(/(\r?\n|\r)$/, " "), s = " ", l = t.createTracker(n), l.move(a.join("")));
		let f = t.handle(u, e, t, {
			...l.current(),
			after: d,
			before: s
		});
		c && c === f.slice(0, 1) && (f = bn(c.charCodeAt(0)) + f.slice(1));
		let p = t.attentionEncodeSurroundingInfo;
		t.attentionEncodeSurroundingInfo = void 0, c = void 0, p && (a.length > 0 && p.before && s === a[a.length - 1].slice(-1) && (a[a.length - 1] = a[a.length - 1].slice(0, -1) + bn(s.charCodeAt(0))), p.after && (c = d)), l.move(f), a.push(f), s = f.slice(-1);
	}
	return r.pop(), a.join("");
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/util/container-flow.js
function Sr(e, t, n) {
	let r = t.indexStack, i = e.children || [], a = t.createTracker(n), o = [], s = -1;
	for (r.push(-1); ++s < i.length;) {
		let n = i[s];
		r[r.length - 1] = s, o.push(a.move(t.handle(n, e, t, {
			before: "\n",
			after: "\n",
			...a.current()
		}))), n.type !== "list" && (t.bulletLastUsed = void 0), s < i.length - 1 && o.push(a.move(Cr(n, i[s + 1], e, t)));
	}
	return r.pop(), o.join("");
}
function Cr(e, t, n, r) {
	let i = r.join.length;
	for (; i--;) {
		let a = r.join[i](e, t, n, r);
		if (a === !0 || a === 1) break;
		if (typeof a == "number") return "\n".repeat(1 + a);
		if (a === !1) return "\n\n<!---->\n\n";
	}
	return "\n\n";
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/util/indent-lines.js
var wr = /\r?\n|\r/g;
function Tr(e, t) {
	let n = [], r = 0, i = 0, a;
	for (; a = wr.exec(e);) o(e.slice(r, a.index)), n.push(a[0]), r = a.index + a[0].length, i++;
	return o(e.slice(r)), n.join("");
	function o(e) {
		n.push(t(e, i, !e));
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/util/safe.js
function Er(e, t, n) {
	let r = (n.before || "") + (t || "") + (n.after || ""), i = [], a = [], o = {}, s = -1;
	for (; ++s < e.unsafe.length;) {
		let t = e.unsafe[s];
		if (!ln(e.stack, t)) continue;
		let n = e.compilePattern(t), a;
		for (; a = n.exec(r);) {
			let e = "before" in t || !!t.atBreak, n = "after" in t, r = a.index + (e ? a[1].length : 0);
			i.includes(r) ? (o[r].before && !e && (o[r].before = !1), o[r].after && !n && (o[r].after = !1)) : (i.push(r), o[r] = {
				before: e,
				after: n
			});
		}
	}
	i.sort(Dr);
	let c = n.before ? n.before.length : 0, l = r.length - (n.after ? n.after.length : 0);
	for (s = -1; ++s < i.length;) {
		let e = i[s];
		e < c || e >= l || e + 1 < l && i[s + 1] === e + 1 && o[e].after && !o[e + 1].before && !o[e + 1].after || i[s - 1] === e - 1 && o[e].before && !o[e - 1].before && !o[e - 1].after || (c !== e && a.push(Or(r.slice(c, e), "\\")), c = e, /[!-/:-@[-`{-~]/.test(r.charAt(e)) && (!n.encode || !n.encode.includes(r.charAt(e))) ? a.push("\\") : (a.push(bn(r.charCodeAt(e))), c++));
	}
	return a.push(Or(r.slice(c, l), n.after)), a.join("");
}
function Dr(e, t) {
	return e - t;
}
function Or(e, t) {
	let n = /\\(?=[!-/:-@[-`{-~])/g, r = [], i = [], a = e + t, o = -1, s = 0, c;
	for (; c = n.exec(a);) r.push(c.index);
	for (; ++o < r.length;) s !== r[o] && i.push(e.slice(s, r[o])), i.push("\\"), s = r[o];
	return i.push(e.slice(s)), i.join("");
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/util/track.js
function kr(e) {
	/* c8 ignore next 5 */
	let t = e || {}, n = t.now || {}, r = t.lineShift || 0, i = n.line || 1, a = n.column || 1;
	return {
		move: c,
		current: o,
		shift: s
	};
	function o() {
		return {
			now: {
				line: i,
				column: a
			},
			lineShift: r
		};
	}
	function s(e) {
		r += e;
	}
	function c(e) {
		let t = e || "", n = t.split(/\r?\n|\r/g), o = n[n.length - 1];
		return i += n.length - 1, a = n.length === 1 ? a + o.length : 1 + o.length + r, t;
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-to-markdown@2.1.2/node_modules/mdast-util-to-markdown/lib/index.js
function Ar(e, t) {
	let n = t || {}, r = {
		associationId: yr,
		containerPhrasing: Pr,
		containerFlow: Fr,
		createTracker: kr,
		compilePattern: br,
		enter: a,
		handlers: { ...cr },
		handle: void 0,
		indentLines: Tr,
		indexStack: [],
		join: [...lr],
		options: {},
		safe: Ir,
		stack: [],
		unsafe: [...fr]
	};
	rn(r, n), r.options.tightDefinitions && r.join.push(Nr), r.handle = tn("type", {
		invalid: jr,
		unknown: Mr,
		handlers: r.handlers
	});
	let i = r.handle(e, void 0, r, {
		before: "\n",
		after: "\n",
		now: {
			line: 1,
			column: 1
		},
		lineShift: 0
	});
	return i && i.charCodeAt(i.length - 1) !== 10 && i.charCodeAt(i.length - 1) !== 13 && (i += "\n"), i;
	function a(e) {
		return r.stack.push(e), t;
		function t() {
			r.stack.pop();
		}
	}
}
function jr(e) {
	throw Error("Cannot handle value `" + e + "`, expected node");
}
function Mr(e) {
	throw Error("Cannot handle unknown node `" + e.type + "`");
}
function Nr(e, t) {
	if (e.type === "definition" && e.type === t.type) return 0;
}
function Pr(e, t) {
	return xr(e, this, t);
}
function Fr(e, t) {
	return Sr(e, this, t);
}
function Ir(e, t) {
	return Er(this, e, t);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-gfm-table@2.0.0/node_modules/mdast-util-gfm-table/lib/index.js
function Lr() {
	return {
		enter: {
			table: Rr,
			tableData: Hr,
			tableHeader: Hr,
			tableRow: Br
		},
		exit: {
			codeText: Ur,
			table: zr,
			tableData: Vr,
			tableHeader: Vr,
			tableRow: Vr
		}
	};
}
function Rr(e) {
	let t = e._align;
	this.enter({
		type: "table",
		align: t.map(function(e) {
			return e === "none" ? null : e;
		}),
		children: []
	}, e), this.data.inTable = !0;
}
function zr(e) {
	this.exit(e), this.data.inTable = void 0;
}
function Br(e) {
	this.enter({
		type: "tableRow",
		children: []
	}, e);
}
function Vr(e) {
	this.exit(e);
}
function Hr(e) {
	this.enter({
		type: "tableCell",
		children: []
	}, e);
}
function Ur(e) {
	let t = this.resume();
	this.data.inTable && (t = t.replace(/\\([\\|])/g, Wr));
	let n = this.stack[this.stack.length - 1];
	n.type, n.value = t, this.exit(e);
}
function Wr(e, t) {
	return t === "|" ? t : e;
}
function Gr(e) {
	let t = e || {}, n = t.tableCellPadding, r = t.tablePipeAlign, i = t.stringLength, a = n ? " " : "|";
	return {
		unsafe: [
			{
				character: "\r",
				inConstruct: "tableCell"
			},
			{
				character: "\n",
				inConstruct: "tableCell"
			},
			{
				atBreak: !0,
				character: "|",
				after: "[	 :-]"
			},
			{
				character: "|",
				inConstruct: "tableCell"
			},
			{
				atBreak: !0,
				character: ":",
				after: "-"
			},
			{
				atBreak: !0,
				character: "-",
				after: "[:|-]"
			}
		],
		handlers: {
			inlineCode: f,
			table: o,
			tableCell: c,
			tableRow: s
		}
	};
	function o(e, t, n, r) {
		return l(u(e, n, r), e.align);
	}
	function s(e, t, n, r) {
		let i = l([d(e, n, r)]);
		return i.slice(0, i.indexOf("\n"));
	}
	function c(e, t, n, r) {
		let i = n.enter("tableCell"), o = n.enter("phrasing"), s = n.containerPhrasing(e, {
			...r,
			before: a,
			after: a
		});
		return o(), i(), s;
	}
	function l(e, t) {
		return Zt(e, {
			align: t,
			alignDelimiters: r,
			padding: n,
			stringLength: i
		});
	}
	function u(e, t, n) {
		let r = e.children, i = -1, a = [], o = t.enter("table");
		for (; ++i < r.length;) a[i] = d(r[i], t, n);
		return o(), a;
	}
	function d(e, t, n) {
		let r = e.children, i = -1, a = [], o = t.enter("tableRow");
		for (; ++i < r.length;) a[i] = c(r[i], e, t, n);
		return o(), a;
	}
	function f(e, t, n) {
		let r = cr.inlineCode(e, t, n);
		return n.stack.includes("tableCell") && (r = r.replace(/\|/g, "\\$&")), r;
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-gfm-task-list-item@2.0.0/node_modules/mdast-util-gfm-task-list-item/lib/index.js
function Kr() {
	return { exit: {
		taskListCheckValueChecked: Jr,
		taskListCheckValueUnchecked: Jr,
		paragraph: Yr
	} };
}
function qr() {
	return {
		unsafe: [{
			atBreak: !0,
			character: "-",
			after: "[:|-]"
		}],
		handlers: { listItem: Xr }
	};
}
function Jr(e) {
	let t = this.stack[this.stack.length - 2];
	t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function Yr(e) {
	let t = this.stack[this.stack.length - 2];
	if (t && t.type === "listItem" && typeof t.checked == "boolean") {
		let e = this.stack[this.stack.length - 1];
		e.type;
		let n = e.children[0];
		if (n && n.type === "text") {
			let r = t.children, i = -1, a;
			for (; ++i < r.length;) {
				let e = r[i];
				if (e.type === "paragraph") {
					a = e;
					break;
				}
			}
			a === e && (n.value = n.value.slice(1), n.value.length === 0 ? e.children.shift() : e.position && n.position && typeof n.position.start.offset == "number" && (n.position.start.column++, n.position.start.offset++, e.position.start = Object.assign({}, n.position.start)));
		}
	}
	this.exit(e);
}
function Xr(e, t, n, r) {
	let i = e.children[0], a = typeof e.checked == "boolean" && i && i.type === "paragraph", o = "[" + (e.checked ? "x" : " ") + "] ", s = n.createTracker(r);
	a && s.move(o);
	let c = cr.listItem(e, t, n, {
		...r,
		...s.current()
	});
	return a && (c = c.replace(/^(?:[*+-]|\d+\.)([\r\n]| {1,3})/, l)), c;
	function l(e) {
		return e + o;
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-gfm@3.1.0/node_modules/mdast-util-gfm/lib/index.js
function Zr() {
	return [
		mt(),
		zt(),
		Wt(),
		Lr(),
		Kr()
	];
}
function Qr(e) {
	return { extensions: [
		ht(),
		Bt(e),
		Gt(),
		Gr(e),
		qr()
	] };
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-math@3.0.0/node_modules/mdast-util-math/lib/index.js
function $r() {
	return {
		enter: {
			mathFlow: e,
			mathFlowFenceMeta: t,
			mathText: a
		},
		exit: {
			mathFlow: i,
			mathFlowFence: r,
			mathFlowFenceMeta: n,
			mathFlowValue: s,
			mathText: o,
			mathTextData: s
		}
	};
	function e(e) {
		this.enter({
			type: "math",
			meta: null,
			value: "",
			data: {
				hName: "pre",
				hChildren: [{
					type: "element",
					tagName: "code",
					properties: { className: ["language-math", "math-display"] },
					children: []
				}]
			}
		}, e);
	}
	function t() {
		this.buffer();
	}
	function n() {
		let e = this.resume(), t = this.stack[this.stack.length - 1];
		t.type, t.meta = e;
	}
	function r() {
		this.data.mathFlowInside || (this.buffer(), this.data.mathFlowInside = !0);
	}
	function i(e) {
		let t = this.resume().replace(/^(\r?\n|\r)|(\r?\n|\r)$/g, ""), n = this.stack[this.stack.length - 1];
		n.type, this.exit(e), n.value = t;
		let r = n.data.hChildren[0];
		r.type, r.tagName, r.children.push({
			type: "text",
			value: t
		}), this.data.mathFlowInside = void 0;
	}
	function a(e) {
		this.enter({
			type: "inlineMath",
			value: "",
			data: {
				hName: "code",
				hProperties: { className: ["language-math", "math-inline"] },
				hChildren: []
			}
		}, e), this.buffer();
	}
	function o(e) {
		let t = this.resume(), n = this.stack[this.stack.length - 1];
		n.type, this.exit(e), n.value = t, n.data.hChildren.push({
			type: "text",
			value: t
		});
	}
	function s(e) {
		this.config.enter.data.call(this, e), this.config.exit.data.call(this, e);
	}
}
function ei(e) {
	let t = (e || {}).singleDollarTextMath;
	return t ??= !0, r.peek = i, {
		unsafe: [
			{
				character: "\r",
				inConstruct: "mathFlowMeta"
			},
			{
				character: "\n",
				inConstruct: "mathFlowMeta"
			},
			{
				character: "$",
				after: t ? void 0 : "\\$",
				inConstruct: "phrasing"
			},
			{
				character: "$",
				inConstruct: "mathFlowMeta"
			},
			{
				atBreak: !0,
				character: "$",
				after: "\\$"
			}
		],
		handlers: {
			math: n,
			inlineMath: r
		}
	};
	function n(e, t, n, r) {
		let i = e.value || "", a = n.createTracker(r), o = "$".repeat(Math.max(fn(i, "$") + 1, 2)), s = n.enter("mathFlow"), c = a.move(o);
		if (e.meta) {
			let t = n.enter("mathFlowMeta");
			c += a.move(n.safe(e.meta, {
				after: "\n",
				before: c,
				encode: ["$"],
				...a.current()
			})), t();
		}
		return c += a.move("\n"), i && (c += a.move(i + "\n")), c += a.move(o), s(), c;
	}
	function r(e, n, r) {
		let i = e.value || "", a = 1;
		for (t || a++; RegExp("(^|[^$])" + "\\$".repeat(a) + "([^$]|$)").test(i);) a++;
		let o = "$".repeat(a);
		/[^ \r\n]/.test(i) && (/^[ \r\n]/.test(i) && /[ \r\n]$/.test(i) || /^\$|\$$/.test(i)) && (i = " " + i + " ");
		let s = -1;
		for (; ++s < r.unsafe.length;) {
			let e = r.unsafe[s];
			if (!e.atBreak) continue;
			let t = r.compilePattern(e), n;
			for (; n = t.exec(i);) {
				let e = n.index;
				i.codePointAt(e) === 10 && i.codePointAt(e - 1) === 13 && e--, i = i.slice(0, e) + " " + i.slice(n.index + 1);
			}
		}
		return o + i + o;
	}
	function i() {
		return "$";
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-util-symbol@2.0.1/node_modules/micromark-util-symbol/lib/codes.js
var ti = {
	carriageReturn: -5,
	lineFeed: -4,
	carriageReturnLineFeed: -3,
	horizontalTab: -2,
	virtualSpace: -1,
	eof: null,
	nul: 0,
	soh: 1,
	stx: 2,
	etx: 3,
	eot: 4,
	enq: 5,
	ack: 6,
	bel: 7,
	bs: 8,
	ht: 9,
	lf: 10,
	vt: 11,
	ff: 12,
	cr: 13,
	so: 14,
	si: 15,
	dle: 16,
	dc1: 17,
	dc2: 18,
	dc3: 19,
	dc4: 20,
	nak: 21,
	syn: 22,
	etb: 23,
	can: 24,
	em: 25,
	sub: 26,
	esc: 27,
	fs: 28,
	gs: 29,
	rs: 30,
	us: 31,
	space: 32,
	exclamationMark: 33,
	quotationMark: 34,
	numberSign: 35,
	dollarSign: 36,
	percentSign: 37,
	ampersand: 38,
	apostrophe: 39,
	leftParenthesis: 40,
	rightParenthesis: 41,
	asterisk: 42,
	plusSign: 43,
	comma: 44,
	dash: 45,
	dot: 46,
	slash: 47,
	digit0: 48,
	digit1: 49,
	digit2: 50,
	digit3: 51,
	digit4: 52,
	digit5: 53,
	digit6: 54,
	digit7: 55,
	digit8: 56,
	digit9: 57,
	colon: 58,
	semicolon: 59,
	lessThan: 60,
	equalsTo: 61,
	greaterThan: 62,
	questionMark: 63,
	atSign: 64,
	uppercaseA: 65,
	uppercaseB: 66,
	uppercaseC: 67,
	uppercaseD: 68,
	uppercaseE: 69,
	uppercaseF: 70,
	uppercaseG: 71,
	uppercaseH: 72,
	uppercaseI: 73,
	uppercaseJ: 74,
	uppercaseK: 75,
	uppercaseL: 76,
	uppercaseM: 77,
	uppercaseN: 78,
	uppercaseO: 79,
	uppercaseP: 80,
	uppercaseQ: 81,
	uppercaseR: 82,
	uppercaseS: 83,
	uppercaseT: 84,
	uppercaseU: 85,
	uppercaseV: 86,
	uppercaseW: 87,
	uppercaseX: 88,
	uppercaseY: 89,
	uppercaseZ: 90,
	leftSquareBracket: 91,
	backslash: 92,
	rightSquareBracket: 93,
	caret: 94,
	underscore: 95,
	graveAccent: 96,
	lowercaseA: 97,
	lowercaseB: 98,
	lowercaseC: 99,
	lowercaseD: 100,
	lowercaseE: 101,
	lowercaseF: 102,
	lowercaseG: 103,
	lowercaseH: 104,
	lowercaseI: 105,
	lowercaseJ: 106,
	lowercaseK: 107,
	lowercaseL: 108,
	lowercaseM: 109,
	lowercaseN: 110,
	lowercaseO: 111,
	lowercaseP: 112,
	lowercaseQ: 113,
	lowercaseR: 114,
	lowercaseS: 115,
	lowercaseT: 116,
	lowercaseU: 117,
	lowercaseV: 118,
	lowercaseW: 119,
	lowercaseX: 120,
	lowercaseY: 121,
	lowercaseZ: 122,
	leftCurlyBrace: 123,
	verticalBar: 124,
	rightCurlyBrace: 125,
	tilde: 126,
	del: 127,
	byteOrderMarker: 65279,
	replacementCharacter: 65533
}, ni = {
	attentionSideAfter: 2,
	attentionSideBefore: 1,
	atxHeadingOpeningFenceSizeMax: 6,
	autolinkDomainSizeMax: 63,
	autolinkSchemeSizeMax: 32,
	cdataOpeningString: "CDATA[",
	characterGroupPunctuation: 2,
	characterGroupWhitespace: 1,
	characterReferenceDecimalSizeMax: 7,
	characterReferenceHexadecimalSizeMax: 6,
	characterReferenceNamedSizeMax: 31,
	codeFencedSequenceSizeMin: 3,
	contentTypeContent: "content",
	contentTypeDocument: "document",
	contentTypeFlow: "flow",
	contentTypeString: "string",
	contentTypeText: "text",
	hardBreakPrefixSizeMin: 2,
	htmlBasic: 6,
	htmlCdata: 5,
	htmlComment: 2,
	htmlComplete: 7,
	htmlDeclaration: 4,
	htmlInstruction: 3,
	htmlRawSizeMax: 8,
	htmlRaw: 1,
	linkResourceDestinationBalanceMax: 32,
	linkReferenceSizeMax: 999,
	listItemValueSizeMax: 10,
	numericBaseDecimal: 10,
	numericBaseHexadecimal: 16,
	tabSize: 4,
	thematicBreakMarkerCountMin: 3,
	v8MaxSafeChunkSize: 1e4
}, ri = {
	data: "data",
	whitespace: "whitespace",
	lineEnding: "lineEnding",
	lineEndingBlank: "lineEndingBlank",
	linePrefix: "linePrefix",
	lineSuffix: "lineSuffix",
	atxHeading: "atxHeading",
	atxHeadingSequence: "atxHeadingSequence",
	atxHeadingText: "atxHeadingText",
	autolink: "autolink",
	autolinkEmail: "autolinkEmail",
	autolinkMarker: "autolinkMarker",
	autolinkProtocol: "autolinkProtocol",
	characterEscape: "characterEscape",
	characterEscapeValue: "characterEscapeValue",
	characterReference: "characterReference",
	characterReferenceMarker: "characterReferenceMarker",
	characterReferenceMarkerNumeric: "characterReferenceMarkerNumeric",
	characterReferenceMarkerHexadecimal: "characterReferenceMarkerHexadecimal",
	characterReferenceValue: "characterReferenceValue",
	codeFenced: "codeFenced",
	codeFencedFence: "codeFencedFence",
	codeFencedFenceSequence: "codeFencedFenceSequence",
	codeFencedFenceInfo: "codeFencedFenceInfo",
	codeFencedFenceMeta: "codeFencedFenceMeta",
	codeFlowValue: "codeFlowValue",
	codeIndented: "codeIndented",
	codeText: "codeText",
	codeTextData: "codeTextData",
	codeTextPadding: "codeTextPadding",
	codeTextSequence: "codeTextSequence",
	content: "content",
	definition: "definition",
	definitionDestination: "definitionDestination",
	definitionDestinationLiteral: "definitionDestinationLiteral",
	definitionDestinationLiteralMarker: "definitionDestinationLiteralMarker",
	definitionDestinationRaw: "definitionDestinationRaw",
	definitionDestinationString: "definitionDestinationString",
	definitionLabel: "definitionLabel",
	definitionLabelMarker: "definitionLabelMarker",
	definitionLabelString: "definitionLabelString",
	definitionMarker: "definitionMarker",
	definitionTitle: "definitionTitle",
	definitionTitleMarker: "definitionTitleMarker",
	definitionTitleString: "definitionTitleString",
	emphasis: "emphasis",
	emphasisSequence: "emphasisSequence",
	emphasisText: "emphasisText",
	escapeMarker: "escapeMarker",
	hardBreakEscape: "hardBreakEscape",
	hardBreakTrailing: "hardBreakTrailing",
	htmlFlow: "htmlFlow",
	htmlFlowData: "htmlFlowData",
	htmlText: "htmlText",
	htmlTextData: "htmlTextData",
	image: "image",
	label: "label",
	labelText: "labelText",
	labelLink: "labelLink",
	labelImage: "labelImage",
	labelMarker: "labelMarker",
	labelImageMarker: "labelImageMarker",
	labelEnd: "labelEnd",
	link: "link",
	paragraph: "paragraph",
	reference: "reference",
	referenceMarker: "referenceMarker",
	referenceString: "referenceString",
	resource: "resource",
	resourceDestination: "resourceDestination",
	resourceDestinationLiteral: "resourceDestinationLiteral",
	resourceDestinationLiteralMarker: "resourceDestinationLiteralMarker",
	resourceDestinationRaw: "resourceDestinationRaw",
	resourceDestinationString: "resourceDestinationString",
	resourceMarker: "resourceMarker",
	resourceTitle: "resourceTitle",
	resourceTitleMarker: "resourceTitleMarker",
	resourceTitleString: "resourceTitleString",
	setextHeading: "setextHeading",
	setextHeadingText: "setextHeadingText",
	setextHeadingLine: "setextHeadingLine",
	setextHeadingLineSequence: "setextHeadingLineSequence",
	strong: "strong",
	strongSequence: "strongSequence",
	strongText: "strongText",
	thematicBreak: "thematicBreak",
	thematicBreakSequence: "thematicBreakSequence",
	blockQuote: "blockQuote",
	blockQuotePrefix: "blockQuotePrefix",
	blockQuoteMarker: "blockQuoteMarker",
	blockQuotePrefixWhitespace: "blockQuotePrefixWhitespace",
	listOrdered: "listOrdered",
	listUnordered: "listUnordered",
	listItemIndent: "listItemIndent",
	listItemMarker: "listItemMarker",
	listItemPrefix: "listItemPrefix",
	listItemPrefixWhitespace: "listItemPrefixWhitespace",
	listItemValue: "listItemValue",
	chunkDocument: "chunkDocument",
	chunkContent: "chunkContent",
	chunkFlow: "chunkFlow",
	chunkText: "chunkText",
	chunkString: "chunkString"
}, ii = [
	161,
	161,
	164,
	164,
	167,
	168,
	170,
	170,
	173,
	174,
	176,
	180,
	182,
	186,
	188,
	191,
	198,
	198,
	208,
	208,
	215,
	216,
	222,
	225,
	230,
	230,
	232,
	234,
	236,
	237,
	240,
	240,
	242,
	243,
	247,
	250,
	252,
	252,
	254,
	254,
	257,
	257,
	273,
	273,
	275,
	275,
	283,
	283,
	294,
	295,
	299,
	299,
	305,
	307,
	312,
	312,
	319,
	322,
	324,
	324,
	328,
	331,
	333,
	333,
	338,
	339,
	358,
	359,
	363,
	363,
	462,
	462,
	464,
	464,
	466,
	466,
	468,
	468,
	470,
	470,
	472,
	472,
	474,
	474,
	476,
	476,
	593,
	593,
	609,
	609,
	708,
	708,
	711,
	711,
	713,
	715,
	717,
	717,
	720,
	720,
	728,
	731,
	733,
	733,
	735,
	735,
	768,
	879,
	913,
	929,
	931,
	937,
	945,
	961,
	963,
	969,
	1025,
	1025,
	1040,
	1103,
	1105,
	1105,
	8208,
	8208,
	8211,
	8214,
	8216,
	8217,
	8220,
	8221,
	8224,
	8226,
	8228,
	8231,
	8240,
	8240,
	8242,
	8243,
	8245,
	8245,
	8251,
	8251,
	8254,
	8254,
	8308,
	8308,
	8319,
	8319,
	8321,
	8324,
	8364,
	8364,
	8451,
	8451,
	8453,
	8453,
	8457,
	8457,
	8467,
	8467,
	8470,
	8470,
	8481,
	8482,
	8486,
	8486,
	8491,
	8491,
	8531,
	8532,
	8539,
	8542,
	8544,
	8555,
	8560,
	8569,
	8585,
	8585,
	8592,
	8601,
	8632,
	8633,
	8658,
	8658,
	8660,
	8660,
	8679,
	8679,
	8704,
	8704,
	8706,
	8707,
	8711,
	8712,
	8715,
	8715,
	8719,
	8719,
	8721,
	8721,
	8725,
	8725,
	8730,
	8730,
	8733,
	8736,
	8739,
	8739,
	8741,
	8741,
	8743,
	8748,
	8750,
	8750,
	8756,
	8759,
	8764,
	8765,
	8776,
	8776,
	8780,
	8780,
	8786,
	8786,
	8800,
	8801,
	8804,
	8807,
	8810,
	8811,
	8814,
	8815,
	8834,
	8835,
	8838,
	8839,
	8853,
	8853,
	8857,
	8857,
	8869,
	8869,
	8895,
	8895,
	8978,
	8978,
	9312,
	9449,
	9451,
	9547,
	9552,
	9587,
	9600,
	9615,
	9618,
	9621,
	9632,
	9633,
	9635,
	9641,
	9650,
	9651,
	9654,
	9655,
	9660,
	9661,
	9664,
	9665,
	9670,
	9672,
	9675,
	9675,
	9678,
	9681,
	9698,
	9701,
	9711,
	9711,
	9733,
	9734,
	9737,
	9737,
	9742,
	9743,
	9756,
	9756,
	9758,
	9758,
	9792,
	9792,
	9794,
	9794,
	9824,
	9825,
	9827,
	9829,
	9831,
	9834,
	9836,
	9837,
	9839,
	9839,
	9886,
	9887,
	9919,
	9919,
	9926,
	9933,
	9935,
	9939,
	9941,
	9953,
	9955,
	9955,
	9960,
	9961,
	9963,
	9969,
	9972,
	9972,
	9974,
	9977,
	9979,
	9980,
	9982,
	9983,
	10045,
	10045,
	10102,
	10111,
	11094,
	11097,
	12872,
	12879,
	57344,
	63743,
	65024,
	65039,
	65533,
	65533,
	127232,
	127242,
	127248,
	127277,
	127280,
	127337,
	127344,
	127373,
	127375,
	127376,
	127387,
	127404,
	917760,
	917999,
	983040,
	1048573,
	1048576,
	1114109
], ai = [
	12288,
	12288,
	65281,
	65376,
	65504,
	65510
], oi = [
	8361,
	8361,
	65377,
	65470,
	65474,
	65479,
	65482,
	65487,
	65490,
	65495,
	65498,
	65500,
	65512,
	65518
], si = [
	32,
	126,
	162,
	163,
	165,
	166,
	172,
	172,
	175,
	175,
	10214,
	10221,
	10629,
	10630
], ci = [
	4352,
	4447,
	8986,
	8987,
	9001,
	9002,
	9193,
	9196,
	9200,
	9200,
	9203,
	9203,
	9725,
	9726,
	9748,
	9749,
	9776,
	9783,
	9800,
	9811,
	9855,
	9855,
	9866,
	9871,
	9875,
	9875,
	9889,
	9889,
	9898,
	9899,
	9917,
	9918,
	9924,
	9925,
	9934,
	9934,
	9940,
	9940,
	9962,
	9962,
	9970,
	9971,
	9973,
	9973,
	9978,
	9978,
	9981,
	9981,
	9989,
	9989,
	9994,
	9995,
	10024,
	10024,
	10060,
	10060,
	10062,
	10062,
	10067,
	10069,
	10071,
	10071,
	10133,
	10135,
	10160,
	10160,
	10175,
	10175,
	11035,
	11036,
	11088,
	11088,
	11093,
	11093,
	11904,
	11929,
	11931,
	12019,
	12032,
	12245,
	12272,
	12287,
	12289,
	12350,
	12353,
	12438,
	12441,
	12543,
	12549,
	12591,
	12593,
	12686,
	12688,
	12773,
	12783,
	12830,
	12832,
	12871,
	12880,
	42124,
	42128,
	42182,
	43360,
	43388,
	44032,
	55203,
	63744,
	64255,
	65040,
	65049,
	65072,
	65106,
	65108,
	65126,
	65128,
	65131,
	94176,
	94180,
	94192,
	94198,
	94208,
	101589,
	101631,
	101662,
	101760,
	101874,
	110576,
	110579,
	110581,
	110587,
	110589,
	110590,
	110592,
	110882,
	110898,
	110898,
	110928,
	110930,
	110933,
	110933,
	110948,
	110951,
	110960,
	111355,
	119552,
	119638,
	119648,
	119670,
	126980,
	126980,
	127183,
	127183,
	127374,
	127374,
	127377,
	127386,
	127488,
	127490,
	127504,
	127547,
	127552,
	127560,
	127568,
	127569,
	127584,
	127589,
	127744,
	127776,
	127789,
	127797,
	127799,
	127868,
	127870,
	127891,
	127904,
	127946,
	127951,
	127955,
	127968,
	127984,
	127988,
	127988,
	127992,
	128062,
	128064,
	128064,
	128066,
	128252,
	128255,
	128317,
	128331,
	128334,
	128336,
	128359,
	128378,
	128378,
	128405,
	128406,
	128420,
	128420,
	128507,
	128591,
	128640,
	128709,
	128716,
	128716,
	128720,
	128722,
	128725,
	128728,
	128732,
	128735,
	128747,
	128748,
	128756,
	128764,
	128992,
	129003,
	129008,
	129008,
	129292,
	129338,
	129340,
	129349,
	129351,
	129535,
	129648,
	129660,
	129664,
	129674,
	129678,
	129734,
	129736,
	129736,
	129741,
	129756,
	129759,
	129770,
	129775,
	129784,
	131072,
	196605,
	196608,
	262141
], li = (e, t) => {
	let n = 0, r = Math.floor(e.length / 2) - 1;
	for (; n <= r;) {
		let i = Math.floor((n + r) / 2), a = i * 2;
		if (t < e[a]) r = i - 1;
		else if (t > e[a + 1]) n = i + 1;
		else return !0;
	}
	return !1;
}, ui = 19968, [di, fi] = /* #__PURE__ */ pi(ci);
function pi(e) {
	let t = e[0], n = e[1];
	for (let r = 0; r < e.length; r += 2) {
		let i = e[r], a = e[r + 1];
		if (ui >= i && ui <= a) return [i, a];
		a - i > n - t && (t = i, n = a);
	}
	return [t, n];
}
var mi = (e) => e < 161 || e > 1114109 ? !1 : li(ii, e), hi = (e) => e < 12288 || e > 65510 ? !1 : li(ai, e), gi = (e) => e < 8361 || e > 65518 ? !1 : li(oi, e), _i = (e) => e < 32 || e > 10630 ? !1 : li(si, e), vi = (e) => e >= di && e <= fi ? !0 : e < 4352 || e > 262141 ? !1 : li(ci, e);
function yi(e) {
	return mi(e) ? "ambiguous" : hi(e) ? "fullwidth" : gi(e) ? "halfwidth" : _i(e) ? "narrow" : vi(e) ? "wide" : "neutral";
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/get-east-asian-width@1.6.0/node_modules/get-east-asian-width/index.js
function bi(e) {
	if (!Number.isSafeInteger(e)) throw TypeError(`Expected a code point, got \`${typeof e}\`.`);
}
function xi(e) {
	return bi(e), yi(e);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-extension-cjk-friendly-util@3.0.1+4235a1143d308ae2/node_modules/micromark-extension-cjk-friendly-util/dist/characterWithNonBmp.js
function Si(e) {
	return /^\p{Emoji_Presentation}/u.test(String.fromCodePoint(e));
}
function Ci(e) {
	if (!e || e < 4352) return !1;
	switch (xi(e)) {
		case "fullwidth":
		case "halfwidth": return !0;
		case "wide": return !Si(e);
		case "narrow": return !1;
		case "ambiguous": return 917760 <= e && e <= 917999 && null;
		case "neutral": return /^\p{sc=Hangul}/u.test(String.fromCodePoint(e));
	}
}
function wi(e, t) {
	return t !== 65025 || !e || e < 8216 ? !1 : e === 8216 || e === 8217 || e === 8220 || e === 8221;
}
function Ti(e) {
	return e !== null && e >= 65024 && e <= 65038;
}
var Ei = Oi(/\p{P}|\p{S}/u), Di = Oi(/\s/);
function Oi(e) {
	return t;
	function t(t) {
		return t !== null && t > -1 && e.test(String.fromCodePoint(t));
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-extension-cjk-friendly-util@3.0.1+4235a1143d308ae2/node_modules/micromark-extension-cjk-friendly-util/dist/categoryUtil.js
function ki(e) {
	return !!(e & ni.characterGroupWhitespace);
}
function Ai(e) {
	return (e & Ii.cjkPunctuation) === ni.characterGroupPunctuation;
}
function ji(e) {
	return !!(e & Ii.cjk);
}
function Mi(e) {
	return e === Ii.ivs;
}
function Ni(e) {
	return !!(e & Ii.cjkOrIvs);
}
function Pi(e) {
	return e === Ii.nonEmojiGeneralUseVS;
}
function Fi(e) {
	return !!(e & Ii.spaceOrPunctuation);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-extension-cjk-friendly-util@3.0.1+4235a1143d308ae2/node_modules/micromark-extension-cjk-friendly-util/dist/classifyCharacter.js
var Ii;
(function(e) {
	e.spaceOrPunctuation = 3, e.cjk = 4096, e.cjkPunctuation = 4098, e.ivs = 8192, e.cjkOrIvs = 12288, e.nonEmojiGeneralUseVS = 16384, e.variationSelector = 24576, e.ivsToCjkRightShift = 1;
})(Ii ||= {});
function Li(e) {
	if (e === ti.eof || N(e) || Di(e)) return ni.characterGroupWhitespace;
	let t = 0;
	if (e >= 4352) {
		if (Ti(e)) return Ii.nonEmojiGeneralUseVS;
		switch (Ci(e)) {
			case null: return Ii.ivs;
			case !0: t |= Ii.cjk;
		}
	}
	return Ei(e) && (t |= ni.characterGroupPunctuation), t;
}
function Ri(e, t, n) {
	if (!Pi(e)) return e;
	let r = t(), i = Li(r);
	return !r || ki(i) ? e : wi(r, n) ? Ii.cjkPunctuation : zi(i);
}
function zi(e) {
	return e & ~Ii.ivs;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-extension-cjk-friendly-util@3.0.1+4235a1143d308ae2/node_modules/micromark-extension-cjk-friendly-util/dist/codeUtil.js
function Bi(e) {
	return !!(e && e >= 55296 && e <= 56319);
}
function Vi(e) {
	return !!(e && e >= 56320 && e <= 57343);
}
function Hi(e, t, n) {
	if (t._bufferIndex < 2) return e;
	let r = n({
		start: {
			...t,
			_bufferIndex: t._bufferIndex - 2
		},
		end: t
	}).codePointAt(0);
	return r && r >= 65536 ? r : e;
}
function Ui(e, t, n) {
	let r = e >= 65536 ? 2 : 1;
	if (t._bufferIndex < 1 + r) return null;
	let i = t._bufferIndex - r - 2, a = n({
		start: {
			...t,
			_bufferIndex: i >= 0 ? i : 0
		},
		end: {
			...t,
			_bufferIndex: t._bufferIndex - r
		}
	}), o = a.charCodeAt(a.length - 1);
	if (Number.isNaN(o)) return null;
	if (a.length < 2 || o < 56320 || 57343 < o) return o;
	let s = a.codePointAt(0);
	return s && s >= 65536 ? s : o;
}
var Wi = class {
	cachedValue = void 0;
	constructor(e, t, n) {
		this.previousCode = e, this.nowPoint = t, this.sliceSerialize = n;
	}
	value() {
		return this.cachedValue === void 0 && (this.cachedValue = Ui(this.previousCode, this.nowPoint, this.sliceSerialize)), this.cachedValue;
	}
};
function Gi(e, t, n) {
	let r = n({
		start: t,
		end: {
			...t,
			_bufferIndex: t._bufferIndex + 2
		}
	}).codePointAt(0);
	return r && r >= 65536 ? r : e;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-util-chunked@2.0.1/node_modules/micromark-util-chunked/index.js
function F(e, t, n, r) {
	let i = e.length, a = 0, o;
	if (t = t < 0 ? -t > i ? 0 : i + t : t > i ? i : t, n = n > 0 ? n : 0, r.length < 1e4) o = Array.from(r), o.unshift(t, n), e.splice(...o);
	else for (n && e.splice(t, n); a < r.length;) o = r.slice(a, a + 1e4), o.unshift(t, 0), e.splice(...o), a += 1e4, t += 1e4;
}
function I(e, t) {
	return e.length > 0 ? (F(e, e.length, 0, t), e) : t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-util-resolve-all@2.0.1/node_modules/micromark-util-resolve-all/index.js
function Ki(e, t, n) {
	let r = [], i = -1;
	for (; ++i < e.length;) {
		let a = e[i].resolveAll;
		a && !r.includes(a) && (t = a(t, n), r.push(a));
	}
	return t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-extension-cjk-friendly@2.0.1+6c1067908993b474/node_modules/micromark-extension-cjk-friendly/dist/ext/attention.js
var qi = {
	name: "attention",
	resolveAll: Ji,
	tokenize: Yi
};
function Ji(e, t) {
	let n = -1, r, i, a, o, s, c, l, u;
	for (; ++n < e.length;) if (e[n][0] === "enter" && e[n][1].type === "attentionSequence" && e[n][1]._close) {
		for (r = n; r--;) if (e[r][0] === "exit" && e[r][1].type === "attentionSequence" && e[r][1]._open && t.sliceSerialize(e[r][1]).charCodeAt(0) === t.sliceSerialize(e[n][1]).charCodeAt(0)) {
			if ((e[r][1]._close || e[n][1]._open) && (e[n][1].end.offset - e[n][1].start.offset) % 3 && !((e[r][1].end.offset - e[r][1].start.offset + e[n][1].end.offset - e[n][1].start.offset) % 3)) continue;
			c = e[r][1].end.offset - e[r][1].start.offset > 1 && e[n][1].end.offset - e[n][1].start.offset > 1 ? 2 : 1;
			let d = { ...e[r][1].end }, f = { ...e[n][1].start };
			Xi(d, -c), Xi(f, c), o = {
				type: c > 1 ? ri.strongSequence : ri.emphasisSequence,
				start: d,
				end: { ...e[r][1].end }
			}, s = {
				type: c > 1 ? ri.strongSequence : ri.emphasisSequence,
				start: { ...e[n][1].start },
				end: f
			}, a = {
				type: c > 1 ? ri.strongText : ri.emphasisText,
				start: { ...e[r][1].end },
				end: { ...e[n][1].start }
			}, i = {
				type: c > 1 ? ri.strong : ri.emphasis,
				start: { ...o.start },
				end: { ...s.end }
			}, e[r][1].end = { ...o.start }, e[n][1].start = { ...s.end }, l = [], e[r][1].end.offset - e[r][1].start.offset && (l = I(l, [[
				"enter",
				e[r][1],
				t
			], [
				"exit",
				e[r][1],
				t
			]])), l = I(l, [
				[
					"enter",
					i,
					t
				],
				[
					"enter",
					o,
					t
				],
				[
					"exit",
					o,
					t
				],
				[
					"enter",
					a,
					t
				]
			]), t.parser.constructs.insideSpan.null, l = I(l, Ki(t.parser.constructs.insideSpan.null, e.slice(r + 1, n), t)), l = I(l, [
				[
					"exit",
					a,
					t
				],
				[
					"enter",
					s,
					t
				],
				[
					"exit",
					s,
					t
				],
				[
					"exit",
					i,
					t
				]
			]), e[n][1].end.offset - e[n][1].start.offset ? (u = 2, l = I(l, [[
				"enter",
				e[n][1],
				t
			], [
				"exit",
				e[n][1],
				t
			]])) : u = 0, F(e, r - 1, n - r + 3, l), n = r + l.length - u - 2;
			break;
		}
	}
	for (n = -1; ++n < e.length;) e[n][1].type === "attentionSequence" && (e[n][1].type = "data");
	return e;
}
function Yi(e, t) {
	let n = this.parser.constructs.attentionMarkers.null, { now: r, sliceSerialize: i, previous: a } = this, o = Vi(a) ? Hi(a, r(), i) : a, s = Li(o), c = new Wi(o, r(), i), l = Ri(s, c.value.bind(c), o), u;
	return d;
	function d(t) {
		return t === ti.asterisk || ti.underscore, u = t, e.enter("attentionSequence"), f(t);
	}
	function f(a) {
		if (a === u) return e.consume(a), f;
		let s = e.exit("attentionSequence"), c = Li(Bi(a) ? Gi(a, r(), i) : a), d = Ai(l), p = d || ki(l), m = Ai(c), h = m || ki(c), g = Ni(l), _ = !h || m && (p || g) || n.includes(a), v = !p || d && (h || ji(c)) || n.includes(o);
		return s._open = !!(u === ti.asterisk ? _ : _ && (Fi(l) || !v)), s._close = !!(u === ti.asterisk ? v : v && (Fi(c) || !_)), t(a);
	}
}
function Xi(e, t) {
	e.column += t, e.offset += t, e._bufferIndex += t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-extension-cjk-friendly@2.0.1+6c1067908993b474/node_modules/micromark-extension-cjk-friendly/dist/index.js
function Zi() {
	return {
		text: {
			[ti.asterisk]: qi,
			[ti.underscore]: qi
		},
		insideSpan: { null: [qi] }
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-extension-cjk-friendly-gfm-strikethrough@2.0.1+6c1067908993b474/node_modules/micromark-extension-cjk-friendly-gfm-strikethrough/dist/strikethrough.js
function Qi(e) {
	let t = (e || {}).singleTilde, n = {
		name: "strikethrough",
		tokenize: i,
		resolveAll: r
	};
	return t ??= !0, {
		text: { [ti.tilde]: n },
		insideSpan: { null: [n] },
		attentionMarkers: { null: [ti.tilde] }
	};
	function r(e, t) {
		let n = -1;
		for (; ++n < e.length;) if (e[n][0] === "enter" && e[n][1].type === "strikethroughSequenceTemporary" && e[n][1]._close) {
			let r = n;
			for (; r--;) if (e[r][0] === "exit" && e[r][1].type === "strikethroughSequenceTemporary" && e[r][1]._open && e[n][1].end.offset - e[n][1].start.offset === e[r][1].end.offset - e[r][1].start.offset) {
				e[n][1].type = "strikethroughSequence", e[r][1].type = "strikethroughSequence";
				let i = {
					type: "strikethrough",
					start: Object.assign({}, e[r][1].start),
					end: Object.assign({}, e[n][1].end)
				}, a = {
					type: "strikethroughText",
					start: Object.assign({}, e[r][1].end),
					end: Object.assign({}, e[n][1].start)
				}, o = [
					[
						"enter",
						i,
						t
					],
					[
						"enter",
						e[r][1],
						t
					],
					[
						"exit",
						e[r][1],
						t
					],
					[
						"enter",
						a,
						t
					]
				], s = t.parser.constructs.insideSpan.null;
				s && F(o, o.length, 0, Ki(s, e.slice(r + 1, n), t)), F(o, o.length, 0, [
					[
						"exit",
						a,
						t
					],
					[
						"enter",
						e[n][1],
						t
					],
					[
						"exit",
						e[n][1],
						t
					],
					[
						"exit",
						i,
						t
					]
				]), F(e, r - 1, n - r + 3, o), n = r + o.length - 2;
				break;
			}
		}
		for (n = -1; ++n < e.length;) e[n][1].type === "strikethroughSequenceTemporary" && (e[n][1].type = ri.data);
		return e;
	}
	function i(e, n, r) {
		let { now: i, sliceSerialize: a, previous: o } = this, s = Vi(o) ? Hi(o, i(), a) : o, c = Li(s), l = new Wi(s, i(), a), u = Ri(c, l.value.bind(l), s), d = this.events, f = 0;
		return p;
		function p(t) {
			return ti.tilde, s === ti.tilde && d[d.length - 1][1].type !== ri.characterEscape ? r(t) : (e.enter("strikethroughSequenceTemporary"), m(t));
		}
		function m(o) {
			let c = Li(s);
			if (o === ti.tilde) return f > 1 ? r(o) : (e.consume(o), f++, m);
			if (f < 2 && !t) return r(o);
			let l = e.exit("strikethroughSequenceTemporary"), d = Li(Bi(o) ? Gi(o, i(), a) : o), p = Ai(u) || ki(u), h = Ai(d) || ki(d), g = ji(u) || Mi(c);
			return l._open = !h || d === ni.attentionSideAfter && (p || g), l._close = !p || c === ni.attentionSideAfter && (h || ji(d)), n(o);
		}
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-util-combine-extensions@2.0.1/node_modules/micromark-util-combine-extensions/index.js
var $i = {}.hasOwnProperty;
function ea(e) {
	let t = {}, n = -1;
	for (; ++n < e.length;) ta(t, e[n]);
	return t;
}
function ta(e, t) {
	let n;
	for (n in t) {
		let r = ($i.call(e, n) ? e[n] : void 0) || (e[n] = {}), i = t[n], a;
		if (i) for (a in i) {
			$i.call(r, a) || (r[a] = []);
			let e = i[a];
			na(r[a], Array.isArray(e) ? e : e ? [e] : []);
		}
	}
}
function na(e, t) {
	let n = -1, r = [];
	for (; ++n < t.length;) (t[n].add === "after" ? e : r).push(t[n]);
	F(e, 0, 0, r);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-extension-gfm-autolink-literal@2.1.0/node_modules/micromark-extension-gfm-autolink-literal/lib/syntax.js
var ra = {
	tokenize: _a,
	partial: !0
}, ia = {
	tokenize: va,
	partial: !0
}, aa = {
	tokenize: ya,
	partial: !0
}, oa = {
	tokenize: ba,
	partial: !0
}, sa = {
	tokenize: xa,
	partial: !0
}, ca = {
	name: "wwwAutolink",
	tokenize: ha,
	previous: Sa
}, la = {
	name: "protocolAutolink",
	tokenize: ga,
	previous: Ca
}, ua = {
	name: "emailAutolink",
	tokenize: ma,
	previous: wa
}, da = {};
function fa() {
	return { text: da };
}
for (var pa = 48; pa < 123;) da[pa] = ua, pa++, pa === 58 ? pa = 65 : pa === 91 && (pa = 97);
da[43] = ua, da[45] = ua, da[46] = ua, da[95] = ua, da[72] = [ua, la], da[104] = [ua, la], da[87] = [ua, ca], da[119] = [ua, ca];
function ma(e, t, n) {
	let r = this, i, a;
	return o;
	function o(t) {
		return !Ta(t) || !wa.call(r, r.previous) || Ea(r.events) ? n(t) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), s(t));
	}
	function s(t) {
		return Ta(t) ? (e.consume(t), s) : t === 64 ? (e.consume(t), c) : n(t);
	}
	function c(t) {
		return t === 46 ? e.check(sa, u, l)(t) : t === 45 || t === 95 || j(t) ? (a = !0, e.consume(t), c) : u(t);
	}
	function l(t) {
		return e.consume(t), i = !0, c;
	}
	function u(o) {
		return a && i && A(r.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(o)) : n(o);
	}
}
function ha(e, t, n) {
	let r = this;
	return i;
	function i(t) {
		return t !== 87 && t !== 119 || !Sa.call(r, r.previous) || Ea(r.events) ? n(t) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(ra, e.attempt(ia, e.attempt(aa, a), n), n)(t));
	}
	function a(n) {
		return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(n);
	}
}
function ga(e, t, n) {
	let r = this, i = "", a = !1;
	return o;
	function o(t) {
		return (t === 72 || t === 104) && Ca.call(r, r.previous) && !Ea(r.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), i += String.fromCodePoint(t), e.consume(t), s) : n(t);
	}
	function s(t) {
		if (A(t) && i.length < 5) return i += String.fromCodePoint(t), e.consume(t), s;
		if (t === 58) {
			let n = i.toLowerCase();
			if (n === "http" || n === "https") return e.consume(t), c;
		}
		return n(t);
	}
	function c(t) {
		return t === 47 ? (e.consume(t), a ? l : (a = !0, c)) : n(t);
	}
	function l(t) {
		return t === null || Ce(t) || N(t) || Oe(t) || De(t) ? n(t) : e.attempt(ia, e.attempt(aa, u), n)(t);
	}
	function u(n) {
		return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(n);
	}
}
function _a(e, t, n) {
	let r = 0;
	return i;
	function i(t) {
		return (t === 87 || t === 119) && r < 3 ? (r++, e.consume(t), i) : t === 46 && r === 3 ? (e.consume(t), a) : n(t);
	}
	function a(e) {
		return e === null ? n(e) : t(e);
	}
}
function va(e, t, n) {
	let r, i, a;
	return o;
	function o(t) {
		return t === 46 || t === 95 ? e.check(oa, c, s)(t) : t === null || N(t) || Oe(t) || t !== 45 && De(t) ? c(t) : (a = !0, e.consume(t), o);
	}
	function s(t) {
		return t === 95 ? r = !0 : (i = r, r = void 0), e.consume(t), o;
	}
	function c(e) {
		return i || r || !a ? n(e) : t(e);
	}
}
function ya(e, t) {
	let n = 0, r = 0;
	return i;
	function i(o) {
		return o === 40 ? (n++, e.consume(o), i) : o === 41 && r < n ? a(o) : o === 33 || o === 34 || o === 38 || o === 39 || o === 41 || o === 42 || o === 44 || o === 46 || o === 58 || o === 59 || o === 60 || o === 63 || o === 93 || o === 95 || o === 126 ? e.check(oa, t, a)(o) : o === null || N(o) || Oe(o) ? t(o) : (e.consume(o), i);
	}
	function a(t) {
		return t === 41 && r++, e.consume(t), i;
	}
}
function ba(e, t, n) {
	return r;
	function r(o) {
		return o === 33 || o === 34 || o === 39 || o === 41 || o === 42 || o === 44 || o === 46 || o === 58 || o === 59 || o === 63 || o === 95 || o === 126 ? (e.consume(o), r) : o === 38 ? (e.consume(o), a) : o === 93 ? (e.consume(o), i) : o === 60 || o === null || N(o) || Oe(o) ? t(o) : n(o);
	}
	function i(e) {
		return e === null || e === 40 || e === 91 || N(e) || Oe(e) ? t(e) : r(e);
	}
	function a(e) {
		return A(e) ? o(e) : n(e);
	}
	function o(t) {
		return t === 59 ? (e.consume(t), r) : A(t) ? (e.consume(t), o) : n(t);
	}
}
function xa(e, t, n) {
	return r;
	function r(t) {
		return e.consume(t), i;
	}
	function i(e) {
		return j(e) ? n(e) : t(e);
	}
}
function Sa(e) {
	return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || N(e);
}
function Ca(e) {
	return !A(e);
}
function wa(e) {
	return !(e === 47 || Ta(e));
}
function Ta(e) {
	return e === 43 || e === 45 || e === 46 || e === 95 || j(e);
}
function Ea(e) {
	let t = e.length, n = !1;
	for (; t--;) {
		let r = e[t][1];
		if ((r.type === "labelLink" || r.type === "labelImage") && !r._balanced) {
			n = !0;
			break;
		}
		if (r._gfmAutolinkLiteralWalkedInto) {
			n = !1;
			break;
		}
	}
	return e.length > 0 && !n && (e[e.length - 1][1]._gfmAutolinkLiteralWalkedInto = !0), n;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-core-commonmark@2.0.3/node_modules/micromark-core-commonmark/lib/attention.js
var Da = {
	name: "attention",
	resolveAll: Oa,
	tokenize: ka
};
function Oa(e, t) {
	let n = -1, r, i, a, o, s, c, l, u;
	for (; ++n < e.length;) if (e[n][0] === "enter" && e[n][1].type === "attentionSequence" && e[n][1]._close) {
		for (r = n; r--;) if (e[r][0] === "exit" && e[r][1].type === "attentionSequence" && e[r][1]._open && t.sliceSerialize(e[r][1]).charCodeAt(0) === t.sliceSerialize(e[n][1]).charCodeAt(0)) {
			if ((e[r][1]._close || e[n][1]._open) && (e[n][1].end.offset - e[n][1].start.offset) % 3 && !((e[r][1].end.offset - e[r][1].start.offset + e[n][1].end.offset - e[n][1].start.offset) % 3)) continue;
			c = e[r][1].end.offset - e[r][1].start.offset > 1 && e[n][1].end.offset - e[n][1].start.offset > 1 ? 2 : 1;
			let d = { ...e[r][1].end }, f = { ...e[n][1].start };
			Aa(d, -c), Aa(f, c), o = {
				type: c > 1 ? "strongSequence" : "emphasisSequence",
				start: d,
				end: { ...e[r][1].end }
			}, s = {
				type: c > 1 ? "strongSequence" : "emphasisSequence",
				start: { ...e[n][1].start },
				end: f
			}, a = {
				type: c > 1 ? "strongText" : "emphasisText",
				start: { ...e[r][1].end },
				end: { ...e[n][1].start }
			}, i = {
				type: c > 1 ? "strong" : "emphasis",
				start: { ...o.start },
				end: { ...s.end }
			}, e[r][1].end = { ...o.start }, e[n][1].start = { ...s.end }, l = [], e[r][1].end.offset - e[r][1].start.offset && (l = I(l, [[
				"enter",
				e[r][1],
				t
			], [
				"exit",
				e[r][1],
				t
			]])), l = I(l, [
				[
					"enter",
					i,
					t
				],
				[
					"enter",
					o,
					t
				],
				[
					"exit",
					o,
					t
				],
				[
					"enter",
					a,
					t
				]
			]), l = I(l, Ki(t.parser.constructs.insideSpan.null, e.slice(r + 1, n), t)), l = I(l, [
				[
					"exit",
					a,
					t
				],
				[
					"enter",
					s,
					t
				],
				[
					"exit",
					s,
					t
				],
				[
					"exit",
					i,
					t
				]
			]), e[n][1].end.offset - e[n][1].start.offset ? (u = 2, l = I(l, [[
				"enter",
				e[n][1],
				t
			], [
				"exit",
				e[n][1],
				t
			]])) : u = 0, F(e, r - 1, n - r + 3, l), n = r + l.length - u - 2;
			break;
		}
	}
	for (n = -1; ++n < e.length;) e[n][1].type === "attentionSequence" && (e[n][1].type = "data");
	return e;
}
function ka(e, t) {
	let n = this.parser.constructs.attentionMarkers.null, r = this.previous, i = xn(r), a;
	return o;
	function o(t) {
		return a = t, e.enter("attentionSequence"), s(t);
	}
	function s(o) {
		if (o === a) return e.consume(o), s;
		let c = e.exit("attentionSequence"), l = xn(o), u = !l || l === 2 && i || n.includes(o), d = !i || i === 2 && l || n.includes(r);
		return c._open = !!(a === 42 ? u : u && (i || !d)), c._close = !!(a === 42 ? d : d && (l || !u)), t(o);
	}
}
function Aa(e, t) {
	e.column += t, e.offset += t, e._bufferIndex += t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-core-commonmark@2.0.3/node_modules/micromark-core-commonmark/lib/autolink.js
var ja = {
	name: "autolink",
	tokenize: Ma
};
function Ma(e, t, n) {
	let r = 0;
	return i;
	function i(t) {
		return e.enter("autolink"), e.enter("autolinkMarker"), e.consume(t), e.exit("autolinkMarker"), e.enter("autolinkProtocol"), a;
	}
	function a(t) {
		return A(t) ? (e.consume(t), o) : t === 64 ? n(t) : l(t);
	}
	function o(e) {
		return e === 43 || e === 45 || e === 46 || j(e) ? (r = 1, s(e)) : l(e);
	}
	function s(t) {
		return t === 58 ? (e.consume(t), r = 0, c) : (t === 43 || t === 45 || t === 46 || j(t)) && r++ < 32 ? (e.consume(t), s) : (r = 0, l(t));
	}
	function c(r) {
		return r === 62 ? (e.exit("autolinkProtocol"), e.enter("autolinkMarker"), e.consume(r), e.exit("autolinkMarker"), e.exit("autolink"), t) : r === null || r === 32 || r === 60 || Ce(r) ? n(r) : (e.consume(r), c);
	}
	function l(t) {
		return t === 64 ? (e.consume(t), u) : Se(t) ? (e.consume(t), l) : n(t);
	}
	function u(e) {
		return j(e) ? d(e) : n(e);
	}
	function d(n) {
		return n === 46 ? (e.consume(n), r = 0, u) : n === 62 ? (e.exit("autolinkProtocol").type = "autolinkEmail", e.enter("autolinkMarker"), e.consume(n), e.exit("autolinkMarker"), e.exit("autolink"), t) : f(n);
	}
	function f(t) {
		if ((t === 45 || j(t)) && r++ < 63) {
			let n = t === 45 ? f : d;
			return e.consume(t), n;
		}
		return n(t);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-factory-space@2.0.1/node_modules/micromark-factory-space/index.js
function L(e, t, n, r) {
	let i = r ? r - 1 : Infinity, a = 0;
	return o;
	function o(r) {
		return P(r) ? (e.enter(n), s(r)) : t(r);
	}
	function s(r) {
		return P(r) && a++ < i ? (e.consume(r), s) : (e.exit(n), t(r));
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-core-commonmark@2.0.3/node_modules/micromark-core-commonmark/lib/blank-line.js
var Na = {
	partial: !0,
	tokenize: Pa
};
function Pa(e, t, n) {
	return r;
	function r(t) {
		return P(t) ? L(e, i, "linePrefix")(t) : i(t);
	}
	function i(e) {
		return e === null || M(e) ? t(e) : n(e);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-core-commonmark@2.0.3/node_modules/micromark-core-commonmark/lib/block-quote.js
var Fa = {
	continuation: { tokenize: La },
	exit: Ra,
	name: "blockQuote",
	tokenize: Ia
};
function Ia(e, t, n) {
	let r = this;
	return i;
	function i(t) {
		if (t === 62) {
			let n = r.containerState;
			return n.open ||= (e.enter("blockQuote", { _container: !0 }), !0), e.enter("blockQuotePrefix"), e.enter("blockQuoteMarker"), e.consume(t), e.exit("blockQuoteMarker"), a;
		}
		return n(t);
	}
	function a(n) {
		return P(n) ? (e.enter("blockQuotePrefixWhitespace"), e.consume(n), e.exit("blockQuotePrefixWhitespace"), e.exit("blockQuotePrefix"), t) : (e.exit("blockQuotePrefix"), t(n));
	}
}
function La(e, t, n) {
	let r = this;
	return i;
	function i(t) {
		return P(t) ? L(e, a, "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(t) : a(t);
	}
	function a(r) {
		return e.attempt(Fa, t, n)(r);
	}
}
function Ra(e) {
	e.exit("blockQuote");
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-core-commonmark@2.0.3/node_modules/micromark-core-commonmark/lib/character-escape.js
var za = {
	name: "characterEscape",
	tokenize: Ba
};
function Ba(e, t, n) {
	return r;
	function r(t) {
		return e.enter("characterEscape"), e.enter("escapeMarker"), e.consume(t), e.exit("escapeMarker"), i;
	}
	function i(r) {
		return Ee(r) ? (e.enter("characterEscapeValue"), e.consume(r), e.exit("characterEscapeValue"), e.exit("characterEscape"), t) : n(r);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-core-commonmark@2.0.3/node_modules/micromark-core-commonmark/lib/character-reference.js
var Va = {
	name: "characterReference",
	tokenize: Ha
};
function Ha(e, t, n) {
	let r = this, i = 0, a, o;
	return s;
	function s(t) {
		return e.enter("characterReference"), e.enter("characterReferenceMarker"), e.consume(t), e.exit("characterReferenceMarker"), c;
	}
	function c(t) {
		return t === 35 ? (e.enter("characterReferenceMarkerNumeric"), e.consume(t), e.exit("characterReferenceMarkerNumeric"), l) : (e.enter("characterReferenceValue"), a = 31, o = j, u(t));
	}
	function l(t) {
		return t === 88 || t === 120 ? (e.enter("characterReferenceMarkerHexadecimal"), e.consume(t), e.exit("characterReferenceMarkerHexadecimal"), e.enter("characterReferenceValue"), a = 6, o = Te, u) : (e.enter("characterReferenceValue"), a = 7, o = we, u(t));
	}
	function u(s) {
		if (s === 59 && i) {
			let i = e.exit("characterReferenceValue");
			return o === j && !mr(r.sliceSerialize(i)) ? n(s) : (e.enter("characterReferenceMarker"), e.consume(s), e.exit("characterReferenceMarker"), e.exit("characterReference"), t);
		}
		return o(s) && i++ < a ? (e.consume(s), u) : n(s);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-core-commonmark@2.0.3/node_modules/micromark-core-commonmark/lib/code-fenced.js
var Ua = {
	partial: !0,
	tokenize: Ka
}, Wa = {
	concrete: !0,
	name: "codeFenced",
	tokenize: Ga
};
function Ga(e, t, n) {
	let r = this, i = {
		partial: !0,
		tokenize: x
	}, a = 0, o = 0, s;
	return c;
	function c(e) {
		return l(e);
	}
	function l(t) {
		let n = r.events[r.events.length - 1];
		return a = n && n[1].type === "linePrefix" ? n[2].sliceSerialize(n[1], !0).length : 0, s = t, e.enter("codeFenced"), e.enter("codeFencedFence"), e.enter("codeFencedFenceSequence"), u(t);
	}
	function u(t) {
		return t === s ? (o++, e.consume(t), u) : o < 3 ? n(t) : (e.exit("codeFencedFenceSequence"), P(t) ? L(e, d, "whitespace")(t) : d(t));
	}
	function d(n) {
		return n === null || M(n) ? (e.exit("codeFencedFence"), r.interrupt ? t(n) : e.check(Ua, h, b)(n)) : (e.enter("codeFencedFenceInfo"), e.enter("chunkString", { contentType: "string" }), f(n));
	}
	function f(t) {
		return t === null || M(t) ? (e.exit("chunkString"), e.exit("codeFencedFenceInfo"), d(t)) : P(t) ? (e.exit("chunkString"), e.exit("codeFencedFenceInfo"), L(e, p, "whitespace")(t)) : t === 96 && t === s ? n(t) : (e.consume(t), f);
	}
	function p(t) {
		return t === null || M(t) ? d(t) : (e.enter("codeFencedFenceMeta"), e.enter("chunkString", { contentType: "string" }), m(t));
	}
	function m(t) {
		return t === null || M(t) ? (e.exit("chunkString"), e.exit("codeFencedFenceMeta"), d(t)) : t === 96 && t === s ? n(t) : (e.consume(t), m);
	}
	function h(t) {
		return e.attempt(i, b, g)(t);
	}
	function g(t) {
		return e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), _;
	}
	function _(t) {
		return a > 0 && P(t) ? L(e, v, "linePrefix", a + 1)(t) : v(t);
	}
	function v(t) {
		return t === null || M(t) ? e.check(Ua, h, b)(t) : (e.enter("codeFlowValue"), y(t));
	}
	function y(t) {
		return t === null || M(t) ? (e.exit("codeFlowValue"), v(t)) : (e.consume(t), y);
	}
	function b(n) {
		return e.exit("codeFenced"), t(n);
	}
	function x(e, t, n) {
		let i = 0;
		return a;
		function a(t) {
			return e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), c;
		}
		function c(t) {
			return e.enter("codeFencedFence"), P(t) ? L(e, l, "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(t) : l(t);
		}
		function l(t) {
			return t === s ? (e.enter("codeFencedFenceSequence"), u(t)) : n(t);
		}
		function u(t) {
			return t === s ? (i++, e.consume(t), u) : i >= o ? (e.exit("codeFencedFenceSequence"), P(t) ? L(e, d, "whitespace")(t) : d(t)) : n(t);
		}
		function d(r) {
			return r === null || M(r) ? (e.exit("codeFencedFence"), t(r)) : n(r);
		}
	}
}
function Ka(e, t, n) {
	let r = this;
	return i;
	function i(t) {
		return t === null ? n(t) : (e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), a);
	}
	function a(e) {
		return r.parser.lazy[r.now().line] ? n(e) : t(e);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-core-commonmark@2.0.3/node_modules/micromark-core-commonmark/lib/code-indented.js
var qa = {
	name: "codeIndented",
	tokenize: Ya
}, Ja = {
	partial: !0,
	tokenize: Xa
};
function Ya(e, t, n) {
	let r = this;
	return i;
	function i(t) {
		return e.enter("codeIndented"), L(e, a, "linePrefix", 5)(t);
	}
	function a(e) {
		let t = r.events[r.events.length - 1];
		return t && t[1].type === "linePrefix" && t[2].sliceSerialize(t[1], !0).length >= 4 ? o(e) : n(e);
	}
	function o(t) {
		return t === null ? c(t) : M(t) ? e.attempt(Ja, o, c)(t) : (e.enter("codeFlowValue"), s(t));
	}
	function s(t) {
		return t === null || M(t) ? (e.exit("codeFlowValue"), o(t)) : (e.consume(t), s);
	}
	function c(n) {
		return e.exit("codeIndented"), t(n);
	}
}
function Xa(e, t, n) {
	let r = this;
	return i;
	function i(t) {
		return r.parser.lazy[r.now().line] ? n(t) : M(t) ? (e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), i) : L(e, a, "linePrefix", 5)(t);
	}
	function a(e) {
		let a = r.events[r.events.length - 1];
		return a && a[1].type === "linePrefix" && a[2].sliceSerialize(a[1], !0).length >= 4 ? t(e) : M(e) ? i(e) : n(e);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-core-commonmark@2.0.3/node_modules/micromark-core-commonmark/lib/code-text.js
var Za = {
	name: "codeText",
	previous: $a,
	resolve: Qa,
	tokenize: eo
};
function Qa(e) {
	let t = e.length - 4, n = 3, r, i;
	if ((e[n][1].type === "lineEnding" || e[n][1].type === "space") && (e[t][1].type === "lineEnding" || e[t][1].type === "space")) {
		for (r = n; ++r < t;) if (e[r][1].type === "codeTextData") {
			e[n][1].type = "codeTextPadding", e[t][1].type = "codeTextPadding", n += 2, t -= 2;
			break;
		}
	}
	for (r = n - 1, t++; ++r <= t;) i === void 0 ? r !== t && e[r][1].type !== "lineEnding" && (i = r) : (r === t || e[r][1].type === "lineEnding") && (e[i][1].type = "codeTextData", r !== i + 2 && (e[i][1].end = e[r - 1][1].end, e.splice(i + 2, r - i - 2), t -= r - i - 2, r = i + 2), i = void 0);
	return e;
}
function $a(e) {
	return e !== 96 || this.events[this.events.length - 1][1].type === "characterEscape";
}
function eo(e, t, n) {
	let r = 0, i, a;
	return o;
	function o(t) {
		return e.enter("codeText"), e.enter("codeTextSequence"), s(t);
	}
	function s(t) {
		return t === 96 ? (e.consume(t), r++, s) : (e.exit("codeTextSequence"), c(t));
	}
	function c(t) {
		return t === null ? n(t) : t === 32 ? (e.enter("space"), e.consume(t), e.exit("space"), c) : t === 96 ? (a = e.enter("codeTextSequence"), i = 0, u(t)) : M(t) ? (e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), c) : (e.enter("codeTextData"), l(t));
	}
	function l(t) {
		return t === null || t === 32 || t === 96 || M(t) ? (e.exit("codeTextData"), c(t)) : (e.consume(t), l);
	}
	function u(n) {
		return n === 96 ? (e.consume(n), i++, u) : i === r ? (e.exit("codeTextSequence"), e.exit("codeText"), t(n)) : (a.type = "codeTextData", l(n));
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-util-subtokenize@2.1.0/node_modules/micromark-util-subtokenize/lib/splice-buffer.js
var to = class {
	constructor(e) {
		this.left = e ? [...e] : [], this.right = [];
	}
	get(e) {
		if (e < 0 || e >= this.left.length + this.right.length) throw RangeError("Cannot access index `" + e + "` in a splice buffer of size `" + (this.left.length + this.right.length) + "`");
		return e < this.left.length ? this.left[e] : this.right[this.right.length - e + this.left.length - 1];
	}
	get length() {
		return this.left.length + this.right.length;
	}
	shift() {
		return this.setCursor(0), this.right.pop();
	}
	slice(e, t) {
		let n = t ?? Infinity;
		return n < this.left.length ? this.left.slice(e, n) : e > this.left.length ? this.right.slice(this.right.length - n + this.left.length, this.right.length - e + this.left.length).reverse() : this.left.slice(e).concat(this.right.slice(this.right.length - n + this.left.length).reverse());
	}
	splice(e, t, n) {
		let r = t || 0;
		this.setCursor(Math.trunc(e));
		let i = this.right.splice(this.right.length - r, Infinity);
		return n && no(this.left, n), i.reverse();
	}
	pop() {
		return this.setCursor(Infinity), this.left.pop();
	}
	push(e) {
		this.setCursor(Infinity), this.left.push(e);
	}
	pushMany(e) {
		this.setCursor(Infinity), no(this.left, e);
	}
	unshift(e) {
		this.setCursor(0), this.right.push(e);
	}
	unshiftMany(e) {
		this.setCursor(0), no(this.right, e.reverse());
	}
	setCursor(e) {
		if (!(e === this.left.length || e > this.left.length && this.right.length === 0 || e < 0 && this.left.length === 0)) {
			if (e < this.left.length) {
				let t = this.left.splice(e, Infinity);
				no(this.right, t.reverse());
			} else {
				let t = this.right.splice(this.left.length + this.right.length - e, Infinity);
				no(this.left, t.reverse());
			}
		}
	}
};
function no(e, t) {
	let n = 0;
	if (t.length < 1e4) e.push(...t);
	else for (; n < t.length;) e.push(...t.slice(n, n + 1e4)), n += 1e4;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-util-subtokenize@2.1.0/node_modules/micromark-util-subtokenize/index.js
function ro(e) {
	let t = {}, n = -1, r, i, a, o, s, c, l, u = new to(e);
	for (; ++n < u.length;) {
		for (; n in t;) n = t[n];
		if (r = u.get(n), n && r[1].type === "chunkFlow" && u.get(n - 1)[1].type === "listItemPrefix" && (c = r[1]._tokenizer.events, a = 0, a < c.length && c[a][1].type === "lineEndingBlank" && (a += 2), a < c.length && c[a][1].type === "content")) for (; ++a < c.length && c[a][1].type !== "content";) c[a][1].type === "chunkText" && (c[a][1]._isInFirstContentOfListItem = !0, a++);
		if (r[0] === "enter") r[1].contentType && (Object.assign(t, io(u, n)), n = t[n], l = !0);
		else if (r[1]._container) {
			for (a = n, i = void 0; a--;) if (o = u.get(a), o[1].type === "lineEnding" || o[1].type === "lineEndingBlank") o[0] === "enter" && (i && (u.get(i)[1].type = "lineEndingBlank"), o[1].type = "lineEnding", i = a);
			else if (o[1].type !== "linePrefix" && o[1].type !== "listItemIndent") break;
			i && (r[1].end = { ...u.get(i)[1].start }, s = u.slice(i, n), s.unshift(r), u.splice(i, n - i + 1, s));
		}
	}
	return F(e, 0, Infinity, u.slice(0)), !l;
}
function io(e, t) {
	let n = e.get(t)[1], r = e.get(t)[2], i = t - 1, a = [], o = n._tokenizer;
	o || (o = r.parser[n.contentType](n.start), n._contentTypeTextTrailing && (o._contentTypeTextTrailing = !0));
	let s = o.events, c = [], l = {}, u, d, f = -1, p = n, m = 0, h = 0, g = [h];
	for (; p;) {
		for (; e.get(++i)[1] !== p;);
		a.push(i), p._tokenizer || (u = r.sliceStream(p), p.next || u.push(null), d && o.defineSkip(p.start), p._isInFirstContentOfListItem && (o._gfmTasklistFirstContentOfListItem = !0), o.write(u), p._isInFirstContentOfListItem && (o._gfmTasklistFirstContentOfListItem = void 0)), d = p, p = p.next;
	}
	for (p = n; ++f < s.length;) s[f][0] === "exit" && s[f - 1][0] === "enter" && s[f][1].type === s[f - 1][1].type && s[f][1].start.line !== s[f][1].end.line && (h = f + 1, g.push(h), p._tokenizer = void 0, p.previous = void 0, p = p.next);
	for (o.events = [], p ? (p._tokenizer = void 0, p.previous = void 0) : g.pop(), f = g.length; f--;) {
		let t = s.slice(g[f], g[f + 1]), n = a.pop();
		c.push([n, n + t.length - 1]), e.splice(n, 2, t);
	}
	for (c.reverse(), f = -1; ++f < c.length;) l[m + c[f][0]] = m + c[f][1], m += c[f][1] - c[f][0] - 1;
	return l;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-core-commonmark@2.0.3/node_modules/micromark-core-commonmark/lib/content.js
var ao = {
	resolve: so,
	tokenize: co
}, oo = {
	partial: !0,
	tokenize: lo
};
function so(e) {
	return ro(e), e;
}
function co(e, t) {
	let n;
	return r;
	function r(t) {
		return e.enter("content"), n = e.enter("chunkContent", { contentType: "content" }), i(t);
	}
	function i(t) {
		return t === null ? a(t) : M(t) ? e.check(oo, o, a)(t) : (e.consume(t), i);
	}
	function a(n) {
		return e.exit("chunkContent"), e.exit("content"), t(n);
	}
	function o(t) {
		return e.consume(t), e.exit("chunkContent"), n.next = e.enter("chunkContent", {
			contentType: "content",
			previous: n
		}), n = n.next, i;
	}
}
function lo(e, t, n) {
	let r = this;
	return i;
	function i(t) {
		return e.exit("chunkContent"), e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), L(e, a, "linePrefix");
	}
	function a(i) {
		if (i === null || M(i)) return n(i);
		let a = r.events[r.events.length - 1];
		return !r.parser.constructs.disable.null.includes("codeIndented") && a && a[1].type === "linePrefix" && a[2].sliceSerialize(a[1], !0).length >= 4 ? t(i) : e.interrupt(r.parser.constructs.flow, n, t)(i);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-factory-destination@2.0.1/node_modules/micromark-factory-destination/index.js
function uo(e, t, n, r, i, a, o, s, c) {
	let l = c || Infinity, u = 0;
	return d;
	function d(t) {
		return t === 60 ? (e.enter(r), e.enter(i), e.enter(a), e.consume(t), e.exit(a), f) : t === null || t === 32 || t === 41 || Ce(t) ? n(t) : (e.enter(r), e.enter(o), e.enter(s), e.enter("chunkString", { contentType: "string" }), h(t));
	}
	function f(n) {
		return n === 62 ? (e.enter(a), e.consume(n), e.exit(a), e.exit(i), e.exit(r), t) : (e.enter(s), e.enter("chunkString", { contentType: "string" }), p(n));
	}
	function p(t) {
		return t === 62 ? (e.exit("chunkString"), e.exit(s), f(t)) : t === null || t === 60 || M(t) ? n(t) : (e.consume(t), t === 92 ? m : p);
	}
	function m(t) {
		return t === 60 || t === 62 || t === 92 ? (e.consume(t), p) : p(t);
	}
	function h(i) {
		return !u && (i === null || i === 41 || N(i)) ? (e.exit("chunkString"), e.exit(s), e.exit(o), e.exit(r), t(i)) : u < l && i === 40 ? (e.consume(i), u++, h) : i === 41 ? (e.consume(i), u--, h) : i === null || i === 32 || i === 40 || Ce(i) ? n(i) : (e.consume(i), i === 92 ? g : h);
	}
	function g(t) {
		return t === 40 || t === 41 || t === 92 ? (e.consume(t), h) : h(t);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-factory-label@2.0.1/node_modules/micromark-factory-label/index.js
function fo(e, t, n, r, i, a) {
	let o = this, s = 0, c;
	return l;
	function l(t) {
		return e.enter(r), e.enter(i), e.consume(t), e.exit(i), e.enter(a), u;
	}
	function u(l) {
		return s > 999 || l === null || l === 91 || l === 93 && !c || 
		/* c8 ignore next 3 */
		l === 94 && !s && "_hiddenFootnoteSupport" in o.parser.constructs ? n(l) : l === 93 ? (e.exit(a), e.enter(i), e.consume(l), e.exit(i), e.exit(r), t) : M(l) ? (e.enter("lineEnding"), e.consume(l), e.exit("lineEnding"), u) : (e.enter("chunkString", { contentType: "string" }), d(l));
	}
	function d(t) {
		return t === null || t === 91 || t === 93 || M(t) || s++ > 999 ? (e.exit("chunkString"), u(t)) : (e.consume(t), c ||= !P(t), t === 92 ? f : d);
	}
	function f(t) {
		return t === 91 || t === 92 || t === 93 ? (e.consume(t), s++, d) : d(t);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-factory-title@2.0.1/node_modules/micromark-factory-title/index.js
function po(e, t, n, r, i, a) {
	let o;
	return s;
	function s(t) {
		return t === 34 || t === 39 || t === 40 ? (e.enter(r), e.enter(i), e.consume(t), e.exit(i), o = t === 40 ? 41 : t, c) : n(t);
	}
	function c(n) {
		return n === o ? (e.enter(i), e.consume(n), e.exit(i), e.exit(r), t) : (e.enter(a), l(n));
	}
	function l(t) {
		return t === o ? (e.exit(a), c(o)) : t === null ? n(t) : M(t) ? (e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), L(e, l, "linePrefix")) : (e.enter("chunkString", { contentType: "string" }), u(t));
	}
	function u(t) {
		return t === o || t === null || M(t) ? (e.exit("chunkString"), l(t)) : (e.consume(t), t === 92 ? d : u);
	}
	function d(t) {
		return t === o || t === 92 ? (e.consume(t), u) : u(t);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-factory-whitespace@2.0.1/node_modules/micromark-factory-whitespace/index.js
function mo(e, t) {
	let n;
	return r;
	function r(i) {
		return M(i) ? (e.enter("lineEnding"), e.consume(i), e.exit("lineEnding"), n = !0, r) : P(i) ? L(e, r, n ? "linePrefix" : "lineSuffix")(i) : t(i);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-core-commonmark@2.0.3/node_modules/micromark-core-commonmark/lib/definition.js
var ho = {
	name: "definition",
	tokenize: _o
}, go = {
	partial: !0,
	tokenize: vo
};
function _o(e, t, n) {
	let r = this, i;
	return a;
	function a(t) {
		return e.enter("definition"), o(t);
	}
	function o(t) {
		return fo.call(r, e, s, n, "definitionLabel", "definitionLabelMarker", "definitionLabelString")(t);
	}
	function s(t) {
		return i = Ot(r.sliceSerialize(r.events[r.events.length - 1][1]).slice(1, -1)), t === 58 ? (e.enter("definitionMarker"), e.consume(t), e.exit("definitionMarker"), c) : n(t);
	}
	function c(t) {
		return N(t) ? mo(e, l)(t) : l(t);
	}
	function l(t) {
		return uo(e, u, n, "definitionDestination", "definitionDestinationLiteral", "definitionDestinationLiteralMarker", "definitionDestinationRaw", "definitionDestinationString")(t);
	}
	function u(t) {
		return e.attempt(go, d, d)(t);
	}
	function d(t) {
		return P(t) ? L(e, f, "whitespace")(t) : f(t);
	}
	function f(a) {
		return a === null || M(a) ? (e.exit("definition"), r.parser.defined.push(i), t(a)) : n(a);
	}
}
function vo(e, t, n) {
	return r;
	function r(t) {
		return N(t) ? mo(e, i)(t) : n(t);
	}
	function i(t) {
		return po(e, a, n, "definitionTitle", "definitionTitleMarker", "definitionTitleString")(t);
	}
	function a(t) {
		return P(t) ? L(e, o, "whitespace")(t) : o(t);
	}
	function o(e) {
		return e === null || M(e) ? t(e) : n(e);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-core-commonmark@2.0.3/node_modules/micromark-core-commonmark/lib/hard-break-escape.js
var yo = {
	name: "hardBreakEscape",
	tokenize: bo
};
function bo(e, t, n) {
	return r;
	function r(t) {
		return e.enter("hardBreakEscape"), e.consume(t), i;
	}
	function i(r) {
		return M(r) ? (e.exit("hardBreakEscape"), t(r)) : n(r);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-core-commonmark@2.0.3/node_modules/micromark-core-commonmark/lib/heading-atx.js
var xo = {
	name: "headingAtx",
	resolve: So,
	tokenize: Co
};
function So(e, t) {
	let n = e.length - 2, r = 3, i, a;
	return e[r][1].type === "whitespace" && (r += 2), n - 2 > r && e[n][1].type === "whitespace" && (n -= 2), e[n][1].type === "atxHeadingSequence" && (r === n - 1 || n - 4 > r && e[n - 2][1].type === "whitespace") && (n -= r + 1 === n ? 2 : 4), n > r && (i = {
		type: "atxHeadingText",
		start: e[r][1].start,
		end: e[n][1].end
	}, a = {
		type: "chunkText",
		start: e[r][1].start,
		end: e[n][1].end,
		contentType: "text"
	}, F(e, r, n - r + 1, [
		[
			"enter",
			i,
			t
		],
		[
			"enter",
			a,
			t
		],
		[
			"exit",
			a,
			t
		],
		[
			"exit",
			i,
			t
		]
	])), e;
}
function Co(e, t, n) {
	let r = 0;
	return i;
	function i(t) {
		return e.enter("atxHeading"), a(t);
	}
	function a(t) {
		return e.enter("atxHeadingSequence"), o(t);
	}
	function o(t) {
		return t === 35 && r++ < 6 ? (e.consume(t), o) : t === null || N(t) ? (e.exit("atxHeadingSequence"), s(t)) : n(t);
	}
	function s(n) {
		return n === 35 ? (e.enter("atxHeadingSequence"), c(n)) : n === null || M(n) ? (e.exit("atxHeading"), t(n)) : P(n) ? L(e, s, "whitespace")(n) : (e.enter("atxHeadingText"), l(n));
	}
	function c(t) {
		return t === 35 ? (e.consume(t), c) : (e.exit("atxHeadingSequence"), s(t));
	}
	function l(t) {
		return t === null || t === 35 || N(t) ? (e.exit("atxHeadingText"), s(t)) : (e.consume(t), l);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-util-html-tag-name@2.0.1/node_modules/micromark-util-html-tag-name/index.js
var wo = /* @__PURE__ */ "address.article.aside.base.basefont.blockquote.body.caption.center.col.colgroup.dd.details.dialog.dir.div.dl.dt.fieldset.figcaption.figure.footer.form.frame.frameset.h1.h2.h3.h4.h5.h6.head.header.hr.html.iframe.legend.li.link.main.menu.menuitem.nav.noframes.ol.optgroup.option.p.param.search.section.summary.table.tbody.td.tfoot.th.thead.title.tr.track.ul".split("."), To = [
	"pre",
	"script",
	"style",
	"textarea"
], Eo = {
	concrete: !0,
	name: "htmlFlow",
	resolveTo: ko,
	tokenize: Ao
}, Do = {
	partial: !0,
	tokenize: Mo
}, Oo = {
	partial: !0,
	tokenize: jo
};
function ko(e) {
	let t = e.length;
	for (; t-- && (e[t][0] !== "enter" || e[t][1].type !== "htmlFlow"););
	return t > 1 && e[t - 2][1].type === "linePrefix" && (e[t][1].start = e[t - 2][1].start, e[t + 1][1].start = e[t - 2][1].start, e.splice(t - 2, 2)), e;
}
function Ao(e, t, n) {
	let r = this, i, a, o, s, c;
	return l;
	function l(e) {
		return u(e);
	}
	function u(t) {
		return e.enter("htmlFlow"), e.enter("htmlFlowData"), e.consume(t), d;
	}
	function d(s) {
		return s === 33 ? (e.consume(s), f) : s === 47 ? (e.consume(s), a = !0, h) : s === 63 ? (e.consume(s), i = 3, r.interrupt ? t : oe) : A(s) ? (e.consume(s), o = String.fromCharCode(s), g) : n(s);
	}
	function f(a) {
		return a === 45 ? (e.consume(a), i = 2, p) : a === 91 ? (e.consume(a), i = 5, s = 0, m) : A(a) ? (e.consume(a), i = 4, r.interrupt ? t : oe) : n(a);
	}
	function p(i) {
		return i === 45 ? (e.consume(i), r.interrupt ? t : oe) : n(i);
	}
	function m(i) {
		return i === "CDATA[".charCodeAt(s++) ? (e.consume(i), s === 6 ? r.interrupt ? t : D : m) : n(i);
	}
	function h(t) {
		return A(t) ? (e.consume(t), o = String.fromCharCode(t), g) : n(t);
	}
	function g(s) {
		if (s === null || s === 47 || s === 62 || N(s)) {
			let c = s === 47, l = o.toLowerCase();
			return !c && !a && To.includes(l) ? (i = 1, r.interrupt ? t(s) : D(s)) : wo.includes(o.toLowerCase()) ? (i = 6, c ? (e.consume(s), _) : r.interrupt ? t(s) : D(s)) : (i = 7, r.interrupt && !r.parser.lazy[r.now().line] ? n(s) : a ? v(s) : y(s));
		}
		return s === 45 || j(s) ? (e.consume(s), o += String.fromCharCode(s), g) : n(s);
	}
	function _(i) {
		return i === 62 ? (e.consume(i), r.interrupt ? t : D) : n(i);
	}
	function v(t) {
		return P(t) ? (e.consume(t), v) : E(t);
	}
	function y(t) {
		return t === 47 ? (e.consume(t), E) : t === 58 || t === 95 || A(t) ? (e.consume(t), b) : P(t) ? (e.consume(t), y) : E(t);
	}
	function b(t) {
		return t === 45 || t === 46 || t === 58 || t === 95 || j(t) ? (e.consume(t), b) : x(t);
	}
	function x(t) {
		return t === 61 ? (e.consume(t), S) : P(t) ? (e.consume(t), x) : y(t);
	}
	function S(t) {
		return t === null || t === 60 || t === 61 || t === 62 || t === 96 ? n(t) : t === 34 || t === 39 ? (e.consume(t), c = t, C) : P(t) ? (e.consume(t), S) : w(t);
	}
	function C(t) {
		return t === c ? (e.consume(t), c = null, T) : t === null || M(t) ? n(t) : (e.consume(t), C);
	}
	function w(t) {
		return t === null || t === 34 || t === 39 || t === 47 || t === 60 || t === 61 || t === 62 || t === 96 || N(t) ? x(t) : (e.consume(t), w);
	}
	function T(e) {
		return e === 47 || e === 62 || P(e) ? y(e) : n(e);
	}
	function E(t) {
		return t === 62 ? (e.consume(t), ee) : n(t);
	}
	function ee(t) {
		return t === null || M(t) ? D(t) : P(t) ? (e.consume(t), ee) : n(t);
	}
	function D(t) {
		return t === 45 && i === 2 ? (e.consume(t), re) : t === 60 && i === 1 ? (e.consume(t), k) : t === 62 && i === 4 ? (e.consume(t), se) : t === 63 && i === 3 ? (e.consume(t), oe) : t === 93 && i === 5 ? (e.consume(t), ae) : M(t) && (i === 6 || i === 7) ? (e.exit("htmlFlowData"), e.check(Do, ce, te)(t)) : t === null || M(t) ? (e.exit("htmlFlowData"), te(t)) : (e.consume(t), D);
	}
	function te(t) {
		return e.check(Oo, ne, ce)(t);
	}
	function ne(t) {
		return e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), O;
	}
	function O(t) {
		return t === null || M(t) ? te(t) : (e.enter("htmlFlowData"), D(t));
	}
	function re(t) {
		return t === 45 ? (e.consume(t), oe) : D(t);
	}
	function k(t) {
		return t === 47 ? (e.consume(t), o = "", ie) : D(t);
	}
	function ie(t) {
		if (t === 62) {
			let n = o.toLowerCase();
			return To.includes(n) ? (e.consume(t), se) : D(t);
		}
		return A(t) && o.length < 8 ? (e.consume(t), o += String.fromCharCode(t), ie) : D(t);
	}
	function ae(t) {
		return t === 93 ? (e.consume(t), oe) : D(t);
	}
	function oe(t) {
		return t === 62 ? (e.consume(t), se) : t === 45 && i === 2 ? (e.consume(t), oe) : D(t);
	}
	function se(t) {
		return t === null || M(t) ? (e.exit("htmlFlowData"), ce(t)) : (e.consume(t), se);
	}
	function ce(n) {
		return e.exit("htmlFlow"), t(n);
	}
}
function jo(e, t, n) {
	let r = this;
	return i;
	function i(t) {
		return M(t) ? (e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), a) : n(t);
	}
	function a(e) {
		return r.parser.lazy[r.now().line] ? n(e) : t(e);
	}
}
function Mo(e, t, n) {
	return r;
	function r(r) {
		return e.enter("lineEnding"), e.consume(r), e.exit("lineEnding"), e.attempt(Na, t, n);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-core-commonmark@2.0.3/node_modules/micromark-core-commonmark/lib/html-text.js
var No = {
	name: "htmlText",
	tokenize: Po
};
function Po(e, t, n) {
	let r = this, i, a, o;
	return s;
	function s(t) {
		return e.enter("htmlText"), e.enter("htmlTextData"), e.consume(t), c;
	}
	function c(t) {
		return t === 33 ? (e.consume(t), l) : t === 47 ? (e.consume(t), x) : t === 63 ? (e.consume(t), y) : A(t) ? (e.consume(t), w) : n(t);
	}
	function l(t) {
		return t === 45 ? (e.consume(t), u) : t === 91 ? (e.consume(t), a = 0, m) : A(t) ? (e.consume(t), v) : n(t);
	}
	function u(t) {
		return t === 45 ? (e.consume(t), p) : n(t);
	}
	function d(t) {
		return t === null ? n(t) : t === 45 ? (e.consume(t), f) : M(t) ? (o = d, k(t)) : (e.consume(t), d);
	}
	function f(t) {
		return t === 45 ? (e.consume(t), p) : d(t);
	}
	function p(e) {
		return e === 62 ? re(e) : e === 45 ? f(e) : d(e);
	}
	function m(t) {
		return t === "CDATA[".charCodeAt(a++) ? (e.consume(t), a === 6 ? h : m) : n(t);
	}
	function h(t) {
		return t === null ? n(t) : t === 93 ? (e.consume(t), g) : M(t) ? (o = h, k(t)) : (e.consume(t), h);
	}
	function g(t) {
		return t === 93 ? (e.consume(t), _) : h(t);
	}
	function _(t) {
		return t === 62 ? re(t) : t === 93 ? (e.consume(t), _) : h(t);
	}
	function v(t) {
		return t === null || t === 62 ? re(t) : M(t) ? (o = v, k(t)) : (e.consume(t), v);
	}
	function y(t) {
		return t === null ? n(t) : t === 63 ? (e.consume(t), b) : M(t) ? (o = y, k(t)) : (e.consume(t), y);
	}
	function b(e) {
		return e === 62 ? re(e) : y(e);
	}
	function x(t) {
		return A(t) ? (e.consume(t), S) : n(t);
	}
	function S(t) {
		return t === 45 || j(t) ? (e.consume(t), S) : C(t);
	}
	function C(t) {
		return M(t) ? (o = C, k(t)) : P(t) ? (e.consume(t), C) : re(t);
	}
	function w(t) {
		return t === 45 || j(t) ? (e.consume(t), w) : t === 47 || t === 62 || N(t) ? T(t) : n(t);
	}
	function T(t) {
		return t === 47 ? (e.consume(t), re) : t === 58 || t === 95 || A(t) ? (e.consume(t), E) : M(t) ? (o = T, k(t)) : P(t) ? (e.consume(t), T) : re(t);
	}
	function E(t) {
		return t === 45 || t === 46 || t === 58 || t === 95 || j(t) ? (e.consume(t), E) : ee(t);
	}
	function ee(t) {
		return t === 61 ? (e.consume(t), D) : M(t) ? (o = ee, k(t)) : P(t) ? (e.consume(t), ee) : T(t);
	}
	function D(t) {
		return t === null || t === 60 || t === 61 || t === 62 || t === 96 ? n(t) : t === 34 || t === 39 ? (e.consume(t), i = t, te) : M(t) ? (o = D, k(t)) : P(t) ? (e.consume(t), D) : (e.consume(t), ne);
	}
	function te(t) {
		return t === i ? (e.consume(t), i = void 0, O) : t === null ? n(t) : M(t) ? (o = te, k(t)) : (e.consume(t), te);
	}
	function ne(t) {
		return t === null || t === 34 || t === 39 || t === 60 || t === 61 || t === 96 ? n(t) : t === 47 || t === 62 || N(t) ? T(t) : (e.consume(t), ne);
	}
	function O(e) {
		return e === 47 || e === 62 || N(e) ? T(e) : n(e);
	}
	function re(r) {
		return r === 62 ? (e.consume(r), e.exit("htmlTextData"), e.exit("htmlText"), t) : n(r);
	}
	function k(t) {
		return e.exit("htmlTextData"), e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), ie;
	}
	function ie(t) {
		return P(t) ? L(e, ae, "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(t) : ae(t);
	}
	function ae(t) {
		return e.enter("htmlTextData"), o(t);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-core-commonmark@2.0.3/node_modules/micromark-core-commonmark/lib/label-end.js
var Fo = {
	name: "labelEnd",
	resolveAll: zo,
	resolveTo: Bo,
	tokenize: Vo
}, Io = { tokenize: Ho }, Lo = { tokenize: Uo }, Ro = { tokenize: Wo };
function zo(e) {
	let t = -1, n = [];
	for (; ++t < e.length;) {
		let r = e[t][1];
		if (n.push(e[t]), r.type === "labelImage" || r.type === "labelLink" || r.type === "labelEnd") {
			let e = r.type === "labelImage" ? 4 : 2;
			r.type = "data", t += e;
		}
	}
	return e.length !== n.length && F(e, 0, e.length, n), e;
}
function Bo(e, t) {
	let n = e.length, r = 0, i, a, o, s;
	for (; n--;) if (i = e[n][1], a) {
		if (i.type === "link" || i.type === "labelLink" && i._inactive) break;
		e[n][0] === "enter" && i.type === "labelLink" && (i._inactive = !0);
	} else if (o) {
		if (e[n][0] === "enter" && (i.type === "labelImage" || i.type === "labelLink") && !i._balanced && (a = n, i.type !== "labelLink")) {
			r = 2;
			break;
		}
	} else i.type === "labelEnd" && (o = n);
	let c = {
		type: e[a][1].type === "labelLink" ? "link" : "image",
		start: { ...e[a][1].start },
		end: { ...e[e.length - 1][1].end }
	}, l = {
		type: "label",
		start: { ...e[a][1].start },
		end: { ...e[o][1].end }
	}, u = {
		type: "labelText",
		start: { ...e[a + r + 2][1].end },
		end: { ...e[o - 2][1].start }
	};
	return s = [[
		"enter",
		c,
		t
	], [
		"enter",
		l,
		t
	]], s = I(s, e.slice(a + 1, a + r + 3)), s = I(s, [[
		"enter",
		u,
		t
	]]), s = I(s, Ki(t.parser.constructs.insideSpan.null, e.slice(a + r + 4, o - 3), t)), s = I(s, [
		[
			"exit",
			u,
			t
		],
		e[o - 2],
		e[o - 1],
		[
			"exit",
			l,
			t
		]
	]), s = I(s, e.slice(o + 1)), s = I(s, [[
		"exit",
		c,
		t
	]]), F(e, a, e.length, s), e;
}
function Vo(e, t, n) {
	let r = this, i = r.events.length, a, o;
	for (; i--;) if ((r.events[i][1].type === "labelImage" || r.events[i][1].type === "labelLink") && !r.events[i][1]._balanced) {
		a = r.events[i][1];
		break;
	}
	return s;
	function s(t) {
		return a ? a._inactive ? d(t) : (o = r.parser.defined.includes(Ot(r.sliceSerialize({
			start: a.end,
			end: r.now()
		}))), e.enter("labelEnd"), e.enter("labelMarker"), e.consume(t), e.exit("labelMarker"), e.exit("labelEnd"), c) : n(t);
	}
	function c(t) {
		return t === 40 ? e.attempt(Io, u, o ? u : d)(t) : t === 91 ? e.attempt(Lo, u, o ? l : d)(t) : o ? u(t) : d(t);
	}
	function l(t) {
		return e.attempt(Ro, u, d)(t);
	}
	function u(e) {
		return t(e);
	}
	function d(e) {
		return a._balanced = !0, n(e);
	}
}
function Ho(e, t, n) {
	return r;
	function r(t) {
		return e.enter("resource"), e.enter("resourceMarker"), e.consume(t), e.exit("resourceMarker"), i;
	}
	function i(t) {
		return N(t) ? mo(e, a)(t) : a(t);
	}
	function a(t) {
		return t === 41 ? u(t) : uo(e, o, s, "resourceDestination", "resourceDestinationLiteral", "resourceDestinationLiteralMarker", "resourceDestinationRaw", "resourceDestinationString", 32)(t);
	}
	function o(t) {
		return N(t) ? mo(e, c)(t) : u(t);
	}
	function s(e) {
		return n(e);
	}
	function c(t) {
		return t === 34 || t === 39 || t === 40 ? po(e, l, n, "resourceTitle", "resourceTitleMarker", "resourceTitleString")(t) : u(t);
	}
	function l(t) {
		return N(t) ? mo(e, u)(t) : u(t);
	}
	function u(r) {
		return r === 41 ? (e.enter("resourceMarker"), e.consume(r), e.exit("resourceMarker"), e.exit("resource"), t) : n(r);
	}
}
function Uo(e, t, n) {
	let r = this;
	return i;
	function i(t) {
		return fo.call(r, e, a, o, "reference", "referenceMarker", "referenceString")(t);
	}
	function a(e) {
		return r.parser.defined.includes(Ot(r.sliceSerialize(r.events[r.events.length - 1][1]).slice(1, -1))) ? t(e) : n(e);
	}
	function o(e) {
		return n(e);
	}
}
function Wo(e, t, n) {
	return r;
	function r(t) {
		return e.enter("reference"), e.enter("referenceMarker"), e.consume(t), e.exit("referenceMarker"), i;
	}
	function i(r) {
		return r === 93 ? (e.enter("referenceMarker"), e.consume(r), e.exit("referenceMarker"), e.exit("reference"), t) : n(r);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-core-commonmark@2.0.3/node_modules/micromark-core-commonmark/lib/label-start-image.js
var Go = {
	name: "labelStartImage",
	resolveAll: Fo.resolveAll,
	tokenize: Ko
};
function Ko(e, t, n) {
	let r = this;
	return i;
	function i(t) {
		return e.enter("labelImage"), e.enter("labelImageMarker"), e.consume(t), e.exit("labelImageMarker"), a;
	}
	function a(t) {
		return t === 91 ? (e.enter("labelMarker"), e.consume(t), e.exit("labelMarker"), e.exit("labelImage"), o) : n(t);
	}
	function o(e) {
		/* c8 ignore next 3 */
		return e === 94 && "_hiddenFootnoteSupport" in r.parser.constructs ? n(e) : t(e);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-core-commonmark@2.0.3/node_modules/micromark-core-commonmark/lib/label-start-link.js
var qo = {
	name: "labelStartLink",
	resolveAll: Fo.resolveAll,
	tokenize: Jo
};
function Jo(e, t, n) {
	let r = this;
	return i;
	function i(t) {
		return e.enter("labelLink"), e.enter("labelMarker"), e.consume(t), e.exit("labelMarker"), e.exit("labelLink"), a;
	}
	function a(e) {
		/* c8 ignore next 3 */
		return e === 94 && "_hiddenFootnoteSupport" in r.parser.constructs ? n(e) : t(e);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-core-commonmark@2.0.3/node_modules/micromark-core-commonmark/lib/line-ending.js
var Yo = {
	name: "lineEnding",
	tokenize: Xo
};
function Xo(e, t) {
	return n;
	function n(n) {
		return e.enter("lineEnding"), e.consume(n), e.exit("lineEnding"), L(e, t, "linePrefix");
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-core-commonmark@2.0.3/node_modules/micromark-core-commonmark/lib/thematic-break.js
var Zo = {
	name: "thematicBreak",
	tokenize: Qo
};
function Qo(e, t, n) {
	let r = 0, i;
	return a;
	function a(t) {
		return e.enter("thematicBreak"), o(t);
	}
	function o(e) {
		return i = e, s(e);
	}
	function s(a) {
		return a === i ? (e.enter("thematicBreakSequence"), c(a)) : r >= 3 && (a === null || M(a)) ? (e.exit("thematicBreak"), t(a)) : n(a);
	}
	function c(t) {
		return t === i ? (e.consume(t), r++, c) : (e.exit("thematicBreakSequence"), P(t) ? L(e, s, "whitespace")(t) : s(t));
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-core-commonmark@2.0.3/node_modules/micromark-core-commonmark/lib/list.js
var $o = {
	continuation: { tokenize: rs },
	exit: as,
	name: "list",
	tokenize: ns
}, es = {
	partial: !0,
	tokenize: os
}, ts = {
	partial: !0,
	tokenize: is
};
function ns(e, t, n) {
	let r = this, i = r.events[r.events.length - 1], a = i && i[1].type === "linePrefix" ? i[2].sliceSerialize(i[1], !0).length : 0, o = 0;
	return s;
	function s(t) {
		let i = r.containerState.type || (t === 42 || t === 43 || t === 45 ? "listUnordered" : "listOrdered");
		if (i === "listUnordered" ? !r.containerState.marker || t === r.containerState.marker : we(t)) {
			if (r.containerState.type || (r.containerState.type = i, e.enter(i, { _container: !0 })), i === "listUnordered") return e.enter("listItemPrefix"), t === 42 || t === 45 ? e.check(Zo, n, l)(t) : l(t);
			if (!r.interrupt || t === 49) return e.enter("listItemPrefix"), e.enter("listItemValue"), c(t);
		}
		return n(t);
	}
	function c(t) {
		return we(t) && ++o < 10 ? (e.consume(t), c) : (!r.interrupt || o < 2) && (r.containerState.marker ? t === r.containerState.marker : t === 41 || t === 46) ? (e.exit("listItemValue"), l(t)) : n(t);
	}
	function l(t) {
		return e.enter("listItemMarker"), e.consume(t), e.exit("listItemMarker"), r.containerState.marker = r.containerState.marker || t, e.check(Na, r.interrupt ? n : u, e.attempt(es, f, d));
	}
	function u(e) {
		return r.containerState.initialBlankLine = !0, a++, f(e);
	}
	function d(t) {
		return P(t) ? (e.enter("listItemPrefixWhitespace"), e.consume(t), e.exit("listItemPrefixWhitespace"), f) : n(t);
	}
	function f(n) {
		return r.containerState.size = a + r.sliceSerialize(e.exit("listItemPrefix"), !0).length, t(n);
	}
}
function rs(e, t, n) {
	let r = this;
	return r.containerState._closeFlow = void 0, e.check(Na, i, a);
	function i(n) {
		return r.containerState.furtherBlankLines = r.containerState.furtherBlankLines || r.containerState.initialBlankLine, L(e, t, "listItemIndent", r.containerState.size + 1)(n);
	}
	function a(n) {
		return r.containerState.furtherBlankLines || !P(n) ? (r.containerState.furtherBlankLines = void 0, r.containerState.initialBlankLine = void 0, o(n)) : (r.containerState.furtherBlankLines = void 0, r.containerState.initialBlankLine = void 0, e.attempt(ts, t, o)(n));
	}
	function o(i) {
		return r.containerState._closeFlow = !0, r.interrupt = void 0, L(e, e.attempt($o, t, n), "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(i);
	}
}
function is(e, t, n) {
	let r = this;
	return L(e, i, "listItemIndent", r.containerState.size + 1);
	function i(e) {
		let i = r.events[r.events.length - 1];
		return i && i[1].type === "listItemIndent" && i[2].sliceSerialize(i[1], !0).length === r.containerState.size ? t(e) : n(e);
	}
}
function as(e) {
	e.exit(this.containerState.type);
}
function os(e, t, n) {
	let r = this;
	return L(e, i, "listItemPrefixWhitespace", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 5);
	function i(e) {
		let i = r.events[r.events.length - 1];
		return !P(e) && i && i[1].type === "listItemPrefixWhitespace" ? t(e) : n(e);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-core-commonmark@2.0.3/node_modules/micromark-core-commonmark/lib/setext-underline.js
var ss = {
	name: "setextUnderline",
	resolveTo: cs,
	tokenize: ls
};
function cs(e, t) {
	let n = e.length, r, i, a;
	for (; n--;) if (e[n][0] === "enter") {
		if (e[n][1].type === "content") {
			r = n;
			break;
		}
		e[n][1].type === "paragraph" && (i = n);
	} else e[n][1].type === "content" && e.splice(n, 1), !a && e[n][1].type === "definition" && (a = n);
	let o = {
		type: "setextHeading",
		start: { ...e[r][1].start },
		end: { ...e[e.length - 1][1].end }
	};
	return e[i][1].type = "setextHeadingText", a ? (e.splice(i, 0, [
		"enter",
		o,
		t
	]), e.splice(a + 1, 0, [
		"exit",
		e[r][1],
		t
	]), e[r][1].end = { ...e[a][1].end }) : e[r][1] = o, e.push([
		"exit",
		o,
		t
	]), e;
}
function ls(e, t, n) {
	let r = this, i;
	return a;
	function a(t) {
		let a = r.events.length, s;
		for (; a--;) if (r.events[a][1].type !== "lineEnding" && r.events[a][1].type !== "linePrefix" && r.events[a][1].type !== "content") {
			s = r.events[a][1].type === "paragraph";
			break;
		}
		return !r.parser.lazy[r.now().line] && (r.interrupt || s) ? (e.enter("setextHeadingLine"), i = t, o(t)) : n(t);
	}
	function o(t) {
		return e.enter("setextHeadingLineSequence"), s(t);
	}
	function s(t) {
		return t === i ? (e.consume(t), s) : (e.exit("setextHeadingLineSequence"), P(t) ? L(e, c, "lineSuffix")(t) : c(t));
	}
	function c(r) {
		return r === null || M(r) ? (e.exit("setextHeadingLine"), t(r)) : n(r);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-extension-gfm-footnote@2.1.0/node_modules/micromark-extension-gfm-footnote/lib/syntax.js
var us = {
	tokenize: vs,
	partial: !0
};
function ds() {
	return {
		document: { 91: {
			name: "gfmFootnoteDefinition",
			tokenize: hs,
			continuation: { tokenize: gs },
			exit: _s
		} },
		text: {
			91: {
				name: "gfmFootnoteCall",
				tokenize: ms
			},
			93: {
				name: "gfmPotentialFootnoteCall",
				add: "after",
				tokenize: fs,
				resolveTo: ps
			}
		}
	};
}
function fs(e, t, n) {
	let r = this, i = r.events.length, a = r.parser.gfmFootnotes || (r.parser.gfmFootnotes = []), o;
	for (; i--;) {
		let e = r.events[i][1];
		if (e.type === "labelImage") {
			o = e;
			break;
		}
		if (e.type === "gfmFootnoteCall" || e.type === "labelLink" || e.type === "label" || e.type === "image" || e.type === "link") break;
	}
	return s;
	function s(i) {
		if (!o || !o._balanced) return n(i);
		let s = Ot(r.sliceSerialize({
			start: o.end,
			end: r.now()
		}));
		return s.codePointAt(0) !== 94 || !a.includes(s.slice(1)) ? n(i) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(i), e.exit("gfmFootnoteCallLabelMarker"), t(i));
	}
}
function ps(e, t) {
	let n = e.length;
	for (; n--;) if (e[n][1].type === "labelImage" && e[n][0] === "enter") {
		e[n][1];
		break;
	}
	e[n + 1][1].type = "data", e[n + 3][1].type = "gfmFootnoteCallLabelMarker";
	let r = {
		type: "gfmFootnoteCall",
		start: Object.assign({}, e[n + 3][1].start),
		end: Object.assign({}, e[e.length - 1][1].end)
	}, i = {
		type: "gfmFootnoteCallMarker",
		start: Object.assign({}, e[n + 3][1].end),
		end: Object.assign({}, e[n + 3][1].end)
	};
	i.end.column++, i.end.offset++, i.end._bufferIndex++;
	let a = {
		type: "gfmFootnoteCallString",
		start: Object.assign({}, i.end),
		end: Object.assign({}, e[e.length - 1][1].start)
	}, o = {
		type: "chunkString",
		contentType: "string",
		start: Object.assign({}, a.start),
		end: Object.assign({}, a.end)
	}, s = [
		e[n + 1],
		e[n + 2],
		[
			"enter",
			r,
			t
		],
		e[n + 3],
		e[n + 4],
		[
			"enter",
			i,
			t
		],
		[
			"exit",
			i,
			t
		],
		[
			"enter",
			a,
			t
		],
		[
			"enter",
			o,
			t
		],
		[
			"exit",
			o,
			t
		],
		[
			"exit",
			a,
			t
		],
		e[e.length - 2],
		e[e.length - 1],
		[
			"exit",
			r,
			t
		]
	];
	return e.splice(n, e.length - n + 1, ...s), e;
}
function ms(e, t, n) {
	let r = this, i = r.parser.gfmFootnotes || (r.parser.gfmFootnotes = []), a = 0, o;
	return s;
	function s(t) {
		return e.enter("gfmFootnoteCall"), e.enter("gfmFootnoteCallLabelMarker"), e.consume(t), e.exit("gfmFootnoteCallLabelMarker"), c;
	}
	function c(t) {
		return t === 94 ? (e.enter("gfmFootnoteCallMarker"), e.consume(t), e.exit("gfmFootnoteCallMarker"), e.enter("gfmFootnoteCallString"), e.enter("chunkString").contentType = "string", l) : n(t);
	}
	function l(s) {
		if (a > 999 || s === 93 && !o || s === null || s === 91 || N(s)) return n(s);
		if (s === 93) {
			e.exit("chunkString");
			let a = e.exit("gfmFootnoteCallString");
			return i.includes(Ot(r.sliceSerialize(a))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(s), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(s);
		}
		return N(s) || (o = !0), a++, e.consume(s), s === 92 ? u : l;
	}
	function u(t) {
		return t === 91 || t === 92 || t === 93 ? (e.consume(t), a++, l) : l(t);
	}
}
function hs(e, t, n) {
	let r = this, i = r.parser.gfmFootnotes || (r.parser.gfmFootnotes = []), a, o = 0, s;
	return c;
	function c(t) {
		return e.enter("gfmFootnoteDefinition")._container = !0, e.enter("gfmFootnoteDefinitionLabel"), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(t), e.exit("gfmFootnoteDefinitionLabelMarker"), l;
	}
	function l(t) {
		return t === 94 ? (e.enter("gfmFootnoteDefinitionMarker"), e.consume(t), e.exit("gfmFootnoteDefinitionMarker"), e.enter("gfmFootnoteDefinitionLabelString"), e.enter("chunkString").contentType = "string", u) : n(t);
	}
	function u(t) {
		if (o > 999 || t === 93 && !s || t === null || t === 91 || N(t)) return n(t);
		if (t === 93) {
			e.exit("chunkString");
			let n = e.exit("gfmFootnoteDefinitionLabelString");
			return a = Ot(r.sliceSerialize(n)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(t), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), f;
		}
		return N(t) || (s = !0), o++, e.consume(t), t === 92 ? d : u;
	}
	function d(t) {
		return t === 91 || t === 92 || t === 93 ? (e.consume(t), o++, u) : u(t);
	}
	function f(t) {
		return t === 58 ? (e.enter("definitionMarker"), e.consume(t), e.exit("definitionMarker"), i.includes(a) || i.push(a), L(e, p, "gfmFootnoteDefinitionWhitespace")) : n(t);
	}
	function p(e) {
		return t(e);
	}
}
function gs(e, t, n) {
	return e.check(Na, t, e.attempt(us, t, n));
}
function _s(e) {
	e.exit("gfmFootnoteDefinition");
}
function vs(e, t, n) {
	let r = this;
	return L(e, i, "gfmFootnoteDefinitionIndent", 5);
	function i(e) {
		let i = r.events[r.events.length - 1];
		return i && i[1].type === "gfmFootnoteDefinitionIndent" && i[2].sliceSerialize(i[1], !0).length === 4 ? t(e) : n(e);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-extension-gfm-strikethrough@2.1.0/node_modules/micromark-extension-gfm-strikethrough/lib/syntax.js
function ys(e) {
	let t = (e || {}).singleTilde, n = {
		name: "strikethrough",
		tokenize: i,
		resolveAll: r
	};
	return t ??= !0, {
		text: { 126: n },
		insideSpan: { null: [n] },
		attentionMarkers: { null: [126] }
	};
	function r(e, t) {
		let n = -1;
		for (; ++n < e.length;) if (e[n][0] === "enter" && e[n][1].type === "strikethroughSequenceTemporary" && e[n][1]._close) {
			let r = n;
			for (; r--;) if (e[r][0] === "exit" && e[r][1].type === "strikethroughSequenceTemporary" && e[r][1]._open && e[n][1].end.offset - e[n][1].start.offset === e[r][1].end.offset - e[r][1].start.offset) {
				e[n][1].type = "strikethroughSequence", e[r][1].type = "strikethroughSequence";
				let i = {
					type: "strikethrough",
					start: Object.assign({}, e[r][1].start),
					end: Object.assign({}, e[n][1].end)
				}, a = {
					type: "strikethroughText",
					start: Object.assign({}, e[r][1].end),
					end: Object.assign({}, e[n][1].start)
				}, o = [
					[
						"enter",
						i,
						t
					],
					[
						"enter",
						e[r][1],
						t
					],
					[
						"exit",
						e[r][1],
						t
					],
					[
						"enter",
						a,
						t
					]
				], s = t.parser.constructs.insideSpan.null;
				s && F(o, o.length, 0, Ki(s, e.slice(r + 1, n), t)), F(o, o.length, 0, [
					[
						"exit",
						a,
						t
					],
					[
						"enter",
						e[n][1],
						t
					],
					[
						"exit",
						e[n][1],
						t
					],
					[
						"exit",
						i,
						t
					]
				]), F(e, r - 1, n - r + 3, o), n = r + o.length - 2;
				break;
			}
		}
		for (n = -1; ++n < e.length;) e[n][1].type === "strikethroughSequenceTemporary" && (e[n][1].type = "data");
		return e;
	}
	function i(e, n, r) {
		let i = this.previous, a = this.events, o = 0;
		return s;
		function s(t) {
			return i === 126 && a[a.length - 1][1].type !== "characterEscape" ? r(t) : (e.enter("strikethroughSequenceTemporary"), c(t));
		}
		function c(a) {
			let s = xn(i);
			if (a === 126) return o > 1 ? r(a) : (e.consume(a), o++, c);
			if (o < 2 && !t) return r(a);
			let l = e.exit("strikethroughSequenceTemporary"), u = xn(a);
			return l._open = !u || u === 2 && !!s, l._close = !s || s === 2 && !!u, n(a);
		}
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-extension-gfm-table@2.1.2/node_modules/micromark-extension-gfm-table/lib/edit-map.js
var bs = class {
	constructor() {
		this.map = [], this.index = /* @__PURE__ */ new Map();
	}
	add(e, t, n) {
		xs(this, e, t, n);
	}
	consume(e) {
		/* c8 ignore next 3 -- `resolve` is never called without tables, so without edits. */
		if (this.map.sort(function(e, t) {
			return e[0] - t[0];
		}), this.map.length === 0) return;
		let t = this.map.length, n = [];
		for (; t > 0;) --t, n.push(e.slice(this.map[t][0] + this.map[t][1]), this.map[t][2]), e.length = this.map[t][0];
		n.push(e.slice()), e.length = 0;
		let r = n.pop();
		for (; r;) {
			for (let t of r) e.push(t);
			r = n.pop();
		}
		this.map.length = 0, this.index.clear();
	}
};
function xs(e, t, n, r) {
	/* c8 ignore next 3 -- `resolve` is never called without tables, so without edits. */
	if (n === 0 && r.length === 0) return;
	let i = e.index.get(t);
	if (i) {
		i[1] += n, i[2].push(...r);
		return;
	}
	let a = [
		t,
		n,
		r
	];
	e.map.push(a), e.index.set(t, a);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-extension-gfm-table@2.1.2/node_modules/micromark-extension-gfm-table/lib/infer.js
function Ss(e, t) {
	let n = !1, r = [];
	for (; t < e.length;) {
		let i = e[t];
		if (n) {
			if (i[0] === "enter") i[1].type === "tableContent" && r.push(e[t + 1][1].type === "tableDelimiterMarker" ? "left" : "none");
			else if (i[1].type === "tableContent") {
				if (e[t - 1][1].type === "tableDelimiterMarker") {
					let e = r.length - 1;
					r[e] = r[e] === "left" ? "center" : "right";
				}
			} else if (i[1].type === "tableDelimiterRow") break;
		} else i[0] === "enter" && i[1].type === "tableDelimiterRow" && (n = !0);
		t += 1;
	}
	return r;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-extension-gfm-table@2.1.2/node_modules/micromark-extension-gfm-table/lib/syntax.js
function Cs() {
	return { flow: { null: {
		name: "table",
		tokenize: ws,
		resolveAll: Ts
	} } };
}
function ws(e, t, n) {
	let r = this, i = 0, a = 0, o;
	return s;
	function s(e) {
		let t = r.events.length - 1;
		for (; t > -1;) {
			let { type: e } = r.events[t][1];
			if (e === "lineEnding" || e === "linePrefix") t--;
			else break;
		}
		let i = t > -1 ? r.events[t][1].type : null, a = i === "tableHead" || i === "tableRow" ? S : c;
		return a === S && r.parser.lazy[r.now().line] ? n(e) : a(e);
	}
	function c(t) {
		return e.enter("tableHead"), e.enter("tableRow"), l(t);
	}
	function l(e) {
		return e === 124 ? u(e) : (o = !0, a += 1, u(e));
	}
	function u(t) {
		return t === null ? n(t) : M(t) ? a > 1 ? (a = 0, r.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), p) : n(t) : P(t) ? L(e, u, "whitespace")(t) : (a += 1, o && (o = !1, i += 1), t === 124 ? (e.enter("tableCellDivider"), e.consume(t), e.exit("tableCellDivider"), o = !0, u) : (e.enter("data"), d(t)));
	}
	function d(t) {
		return t === null || t === 124 || N(t) ? (e.exit("data"), u(t)) : (e.consume(t), t === 92 ? f : d);
	}
	function f(t) {
		return t === 92 || t === 124 ? (e.consume(t), d) : d(t);
	}
	function p(t) {
		return r.interrupt = !1, r.parser.lazy[r.now().line] ? n(t) : (e.enter("tableDelimiterRow"), o = !1, P(t) ? L(e, m, "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(t) : m(t));
	}
	function m(t) {
		return t === 45 || t === 58 ? g(t) : t === 124 ? (o = !0, e.enter("tableCellDivider"), e.consume(t), e.exit("tableCellDivider"), h) : x(t);
	}
	function h(t) {
		return P(t) ? L(e, g, "whitespace")(t) : g(t);
	}
	function g(t) {
		return t === 58 ? (a += 1, o = !0, e.enter("tableDelimiterMarker"), e.consume(t), e.exit("tableDelimiterMarker"), _) : t === 45 ? (a += 1, _(t)) : t === null || M(t) ? b(t) : x(t);
	}
	function _(t) {
		return t === 45 ? (e.enter("tableDelimiterFiller"), v(t)) : x(t);
	}
	function v(t) {
		return t === 45 ? (e.consume(t), v) : t === 58 ? (o = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(t), e.exit("tableDelimiterMarker"), y) : (e.exit("tableDelimiterFiller"), y(t));
	}
	function y(t) {
		return P(t) ? L(e, b, "whitespace")(t) : b(t);
	}
	function b(n) {
		return n === 124 ? m(n) : n === null || M(n) ? !o || i !== a ? x(n) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(n)) : x(n);
	}
	function x(e) {
		return n(e);
	}
	function S(t) {
		return e.enter("tableRow"), C(t);
	}
	function C(n) {
		return n === 124 ? (e.enter("tableCellDivider"), e.consume(n), e.exit("tableCellDivider"), C) : n === null || M(n) ? (e.exit("tableRow"), t(n)) : P(n) ? L(e, C, "whitespace")(n) : (e.enter("data"), w(n));
	}
	function w(t) {
		return t === null || t === 124 || N(t) ? (e.exit("data"), C(t)) : (e.consume(t), t === 92 ? T : w);
	}
	function T(t) {
		return t === 92 || t === 124 ? (e.consume(t), w) : w(t);
	}
}
function Ts(e, t) {
	let n = -1, r = !0, i = 0, a = [
		0,
		0,
		0,
		0
	], o = [
		0,
		0,
		0,
		0
	], s = !1, c = 0, l, u, d, f = new bs();
	for (; ++n < e.length;) {
		let p = e[n], m = p[1];
		p[0] === "enter" ? m.type === "tableHead" ? (s = !1, c !== 0 && (Ds(f, t, c, l, u), u = void 0, c = 0), l = {
			type: "table",
			start: Object.assign({}, m.start),
			end: Object.assign({}, m.end)
		}, f.add(n, 0, [[
			"enter",
			l,
			t
		]])) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (r = !0, d = void 0, a = [
			0,
			0,
			0,
			0
		], o = [
			0,
			n + 1,
			0,
			0
		], s && (s = !1, u = {
			type: "tableBody",
			start: Object.assign({}, m.start),
			end: Object.assign({}, m.end)
		}, f.add(n, 0, [[
			"enter",
			u,
			t
		]])), i = m.type === "tableDelimiterRow" ? 2 : u ? 3 : 1) : i && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") ? (r = !1, o[2] === 0 && (a[1] !== 0 && (o[0] = o[1], d = Es(f, t, a, i, void 0, d), a = [
			0,
			0,
			0,
			0
		]), o[2] = n)) : m.type === "tableCellDivider" && (r ? r = !1 : (a[1] !== 0 && (o[0] = o[1], d = Es(f, t, a, i, void 0, d)), a = o, o = [
			a[1],
			n,
			0,
			0
		])) : m.type === "tableHead" ? (s = !0, c = n) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (c = n, a[1] === 0 ? o[1] !== 0 && (d = Es(f, t, o, i, n, d)) : (o[0] = o[1], d = Es(f, t, a, i, n, d)), i = 0) : i && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") && (o[3] = n);
	}
	for (c !== 0 && Ds(f, t, c, l, u), f.consume(t.events), n = -1; ++n < t.events.length;) {
		let e = t.events[n];
		e[0] === "enter" && e[1].type === "table" && (e[1]._align = Ss(t.events, n));
	}
	return e;
}
function Es(e, t, n, r, i, a) {
	let o = r === 1 ? "tableHeader" : r === 2 ? "tableDelimiter" : "tableData";
	n[0] !== 0 && (a.end = Object.assign({}, Os(t.events, n[0])), e.add(n[0], 0, [[
		"exit",
		a,
		t
	]]));
	let s = Os(t.events, n[1]);
	if (a = {
		type: o,
		start: Object.assign({}, s),
		end: Object.assign({}, s)
	}, e.add(n[1], 0, [[
		"enter",
		a,
		t
	]]), n[2] !== 0) {
		let i = Os(t.events, n[2]), a = Os(t.events, n[3]), o = {
			type: "tableContent",
			start: Object.assign({}, i),
			end: Object.assign({}, a)
		};
		if (e.add(n[2], 0, [[
			"enter",
			o,
			t
		]]), r !== 2) {
			let r = t.events[n[2]], i = t.events[n[3]];
			if (r[1].end = Object.assign({}, i[1].end), r[1].type = "chunkText", r[1].contentType = "text", n[3] > n[2] + 1) {
				let t = n[2] + 1, r = n[3] - n[2] - 1;
				e.add(t, r, []);
			}
		}
		e.add(n[3] + 1, 0, [[
			"exit",
			o,
			t
		]]);
	}
	return i !== void 0 && (a.end = Object.assign({}, Os(t.events, i)), e.add(i, 0, [[
		"exit",
		a,
		t
	]]), a = void 0), a;
}
function Ds(e, t, n, r, i) {
	let a = [], o = Os(t.events, n);
	i && (i.end = Object.assign({}, o), a.push([
		"exit",
		i,
		t
	])), r.end = Object.assign({}, o), a.push([
		"exit",
		r,
		t
	]), e.add(n + 1, 0, a);
}
function Os(e, t) {
	let n = e[t], r = n[0] === "enter" ? "start" : "end";
	return n[1][r];
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-extension-gfm-task-list-item@2.1.0/node_modules/micromark-extension-gfm-task-list-item/lib/syntax.js
var ks = {
	name: "tasklistCheck",
	tokenize: js
};
function As() {
	return { text: { 91: ks } };
}
function js(e, t, n) {
	let r = this;
	return i;
	function i(t) {
		return r.previous !== null || !r._gfmTasklistFirstContentOfListItem ? n(t) : (e.enter("taskListCheck"), e.enter("taskListCheckMarker"), e.consume(t), e.exit("taskListCheckMarker"), a);
	}
	function a(t) {
		return N(t) ? (e.enter("taskListCheckValueUnchecked"), e.consume(t), e.exit("taskListCheckValueUnchecked"), o) : t === 88 || t === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(t), e.exit("taskListCheckValueChecked"), o) : n(t);
	}
	function o(t) {
		return t === 93 ? (e.enter("taskListCheckMarker"), e.consume(t), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), s) : n(t);
	}
	function s(r) {
		return M(r) ? t(r) : P(r) ? e.check({ tokenize: Ms }, t, n)(r) : n(r);
	}
}
function Ms(e, t, n) {
	return L(e, r, "whitespace");
	function r(e) {
		return e === null ? n(e) : t(e);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-extension-gfm@3.0.0/node_modules/micromark-extension-gfm/index.js
function Ns(e) {
	return ea([
		fa(),
		ds(),
		ys(e),
		Cs(),
		As()
	]);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-extension-math@3.1.0/node_modules/micromark-extension-math/lib/math-flow.js
var Ps = {
	tokenize: Is,
	concrete: !0,
	name: "mathFlow"
}, Fs = {
	tokenize: Ls,
	partial: !0
};
function Is(e, t, n) {
	let r = this, i = r.events[r.events.length - 1], a = i && i[1].type === "linePrefix" ? i[2].sliceSerialize(i[1], !0).length : 0, o = 0;
	return s;
	function s(t) {
		return e.enter("mathFlow"), e.enter("mathFlowFence"), e.enter("mathFlowFenceSequence"), c(t);
	}
	function c(t) {
		return t === 36 ? (e.consume(t), o++, c) : o < 2 ? n(t) : (e.exit("mathFlowFenceSequence"), L(e, l, "whitespace")(t));
	}
	function l(t) {
		return t === null || M(t) ? d(t) : (e.enter("mathFlowFenceMeta"), e.enter("chunkString", { contentType: "string" }), u(t));
	}
	function u(t) {
		return t === null || M(t) ? (e.exit("chunkString"), e.exit("mathFlowFenceMeta"), d(t)) : t === 36 ? n(t) : (e.consume(t), u);
	}
	function d(n) {
		return e.exit("mathFlowFence"), r.interrupt ? t(n) : e.attempt(Fs, f, g)(n);
	}
	function f(t) {
		return e.attempt({
			tokenize: _,
			partial: !0
		}, g, p)(t);
	}
	function p(t) {
		return (a ? L(e, m, "linePrefix", a + 1) : m)(t);
	}
	function m(t) {
		return t === null ? g(t) : M(t) ? e.attempt(Fs, f, g)(t) : (e.enter("mathFlowValue"), h(t));
	}
	function h(t) {
		return t === null || M(t) ? (e.exit("mathFlowValue"), m(t)) : (e.consume(t), h);
	}
	function g(n) {
		return e.exit("mathFlow"), t(n);
	}
	function _(e, t, n) {
		let i = 0;
		return L(e, a, "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4);
		function a(t) {
			return e.enter("mathFlowFence"), e.enter("mathFlowFenceSequence"), s(t);
		}
		function s(t) {
			return t === 36 ? (i++, e.consume(t), s) : i < o ? n(t) : (e.exit("mathFlowFenceSequence"), L(e, c, "whitespace")(t));
		}
		function c(r) {
			return r === null || M(r) ? (e.exit("mathFlowFence"), t(r)) : n(r);
		}
	}
}
function Ls(e, t, n) {
	let r = this;
	return i;
	function i(n) {
		return n === null ? t(n) : (e.enter("lineEnding"), e.consume(n), e.exit("lineEnding"), a);
	}
	function a(e) {
		return r.parser.lazy[r.now().line] ? n(e) : t(e);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-extension-math@3.1.0/node_modules/micromark-extension-math/lib/math-text.js
function Rs(e) {
	let t = (e || {}).singleDollarTextMath;
	return t ??= !0, {
		tokenize: n,
		resolve: zs,
		previous: Bs,
		name: "mathText"
	};
	function n(e, n, r) {
		let i = 0, a, o;
		return s;
		function s(t) {
			return e.enter("mathText"), e.enter("mathTextSequence"), c(t);
		}
		function c(n) {
			return n === 36 ? (e.consume(n), i++, c) : i < 2 && !t ? r(n) : (e.exit("mathTextSequence"), l(n));
		}
		function l(t) {
			return t === null ? r(t) : t === 36 ? (o = e.enter("mathTextSequence"), a = 0, d(t)) : t === 32 ? (e.enter("space"), e.consume(t), e.exit("space"), l) : M(t) ? (e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), l) : (e.enter("mathTextData"), u(t));
		}
		function u(t) {
			return t === null || t === 32 || t === 36 || M(t) ? (e.exit("mathTextData"), l(t)) : (e.consume(t), u);
		}
		function d(t) {
			return t === 36 ? (e.consume(t), a++, d) : a === i ? (e.exit("mathTextSequence"), e.exit("mathText"), n(t)) : (o.type = "mathTextData", u(t));
		}
	}
}
function zs(e) {
	let t = e.length - 4, n = 3, r, i;
	if ((e[n][1].type === "lineEnding" || e[n][1].type === "space") && (e[t][1].type === "lineEnding" || e[t][1].type === "space")) {
		for (r = n; ++r < t;) if (e[r][1].type === "mathTextData") {
			e[t][1].type = "mathTextPadding", e[n][1].type = "mathTextPadding", n += 2, t -= 2;
			break;
		}
	}
	for (r = n - 1, t++; ++r <= t;) i === void 0 ? r !== t && e[r][1].type !== "lineEnding" && (i = r) : (r === t || e[r][1].type === "lineEnding") && (e[i][1].type = "mathTextData", r !== i + 2 && (e[i][1].end = e[r - 1][1].end, e.splice(i + 2, r - i - 2), t -= r - i - 2, r = i + 2), i = void 0);
	return e;
}
function Bs(e) {
	return e !== 36 || this.events[this.events.length - 1][1].type === "characterEscape";
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark-extension-math@3.1.0/node_modules/micromark-extension-math/lib/syntax.js
function Vs(e) {
	return {
		flow: { 36: Ps },
		text: { 36: Rs(e) }
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@markmend+core@1.1.0/node_modules/@markmend/core/dist/index.mjs
var Hs = /[^$]\$[^$]/, Us = /^\$[^$]/, Ws = /[^$]\$$/;
function Gs(e) {
	return (t) => e.reduce((e, t) => t(e), t);
}
function Ks(e, t = !1) {
	let n = e.includes("$$"), r = t && (Hs.test(e) || Us.test(e) || Ws.test(e));
	return n || r;
}
var qs = /\r\n?/g, Js = /(`+)\s*$/, Ys = /```[\s\S]*?```/g, Xs = /`[^`\n]+`/g, Zs = /\s+$/, Qs = /\*\*/g, $s = /\*/g, ec = /__/g, tc = /_/g, nc = /~~/g, rc = /\$/g, ic = /\$\$/g, ac = /\\\[(.*?)\\\]/g, oc = /\\\[([\s\S]*?)\\\]/g, sc = /\\\((.*?)\\\)/g, cc = /(^|[^\\])\$(.+?)\$/g, lc = /_TMP_REPLACE_DOLLAR_/g, uc = /!?\[[^\]]*$/, dc = /!?\[[^\]]*\]\s*$/, fc = /\[\^[^\]]*$/, pc = /(!?\[)\s*$/, mc = /\[\^[^\]]+\]:/g, hc = /\[\^[^\]]+\]/g, gc = /^\s*\[\^[^\]]+\]:/, _c = /\[\^([^\]]+)\]:/, vc = /\[\^([^\]]+)\]/, yc = /^\|.*\|.*\|/, bc = /^\|[\s:]*-{3,}[\s:]*(?:\|[\s:]*-{3,}[\s:]*)+\|?$/, xc = /^\s*-\s*\[\s*$/, Sc = /^>\s*-\s*\[\s*$/, Cc = /(\n\n?)-[ \t]*$/, wc = /!?\[[^\]]*\]\([^)]*\)/g, Tc = /\]\([^)]*\)/, Ec = /!?\[[^\]]*\]\([^)]*$/g, Dc = /\]\([^)]*$/, Oc = /https?:\/\/[^\s<>)]+/gi, kc = /<[^>]*>/g;
function Ac(e, t = !1) {
	for (let n = e.length - 1; n >= 0; n--) {
		let r = e[n];
		if (r !== void 0 && !(t && n === e.length - 1 && r.trim() === "") && r.trim() === "") return n + 1;
	}
	return 0;
}
function jc(e, t = !1) {
	let n = e.split("\n"), r = Ac(n, t);
	return {
		lastParagraph: n.slice(r).join("\n"),
		startIndex: r
	};
}
function Mc(e, t, n = jc(e).lastParagraph) {
	let r = (e) => {
		let n = e.trim().split(/\s+/);
		return n.length === 0 || !n.every((e) => t.includes(e)) ? !1 : qc(e) === e;
	};
	if (r(n)) return e.slice(0, e.length - n.length).trimEnd();
	let i = e.lastIndexOf("\n") + 1, a = e.slice(i).trim(), o = a[0] === "-" && (a[1] === " " || a[1] === "	") ? a.slice(2) : void 0;
	if (o !== void 0 && r(o)) return e.slice(0, i);
}
function Nc(e) {
	for (let t = e.length - 1; t >= 0; t--) {
		let n = e[t];
		if (n && n.trim() !== "") return t;
	}
	return -1;
}
function Pc(e, t, n) {
	if (e === 0) return t;
	let r = n.slice(0, e).join("\n");
	return r.length > 0 ? r.length + 1 + t : t;
}
function Fc(e, t) {
	if (e === 0) return 0;
	let n = t.slice(0, e).join("\n");
	return n.length > 0 ? n.length + 1 : 0;
}
function Ic(e, t) {
	let n = !1;
	for (let r = 0; r < t; r += 1) e[r] === "`" && e[r + 1] === "`" && e[r + 2] === "`" && (n = !n, r += 2);
	return n;
}
function Lc(e) {
	return Ic(e, e.length);
}
function Rc(e) {
	let t = [], n = 0;
	for (;;) {
		let r = e.indexOf("```", n);
		if (r === -1) break;
		let i = e.indexOf("```", r + 3);
		if (i === -1) break;
		t.push({
			start: r,
			end: i + 3
		}), n = i + 3;
	}
	return t;
}
function zc(e, t, n) {
	return n.some((n) => e >= n.start && e < n.end || t > n.start && t <= n.end || e < n.start && t > n.end);
}
function R(e, t) {
	return t.some((t) => e >= t.start && e < t.end);
}
function Bc(e, t) {
	let n = e[t - 1] || "", r = e[t - 2] || "", i = e[t + 1] || "", a = e[t + 2] || "";
	return n === "`" && r === "`" || n === "`" && i === "`" || i === "`" && a === "`";
}
function Vc(e, t = Rc(e)) {
	let n = [];
	for (let r = 0; r < e.length; r++) R(r, t) || e[r] === "`" && (Gc(e, r) || Bc(e, r) || n.push(r));
	let r = [];
	for (let e = 0; e < n.length; e += 2) {
		let t = n[e], i = n[e + 1];
		t !== void 0 && i !== void 0 && r.push({
			start: t,
			end: i + 1
		});
	}
	return r;
}
function Hc(e, t = Vc(e)) {
	if (!t.length) return e;
	let n = e.split("");
	for (let e of t) for (let t = e.start; t < e.end; t++) {
		let e = n[t];
		(e === "*" || e === "_" || e === "~") && (n[t] = " ");
	}
	return n.join("");
}
var Uc = /[\p{L}\p{N}\p{M}]/u;
function Wc(e, t) {
	if (t < 0 || t >= e.length) return !1;
	let n = t, r = e.charCodeAt(n);
	r >= 56320 && r <= 57343 && --n;
	let i = e.codePointAt(n);
	return i !== void 0 && Uc.test(String.fromCodePoint(i));
}
function Gc(e, t) {
	let n = 0;
	for (let r = t - 1; r >= 0 && e[r] === "\\"; --r) n += 1;
	return n % 2 == 1;
}
function Kc(e, t) {
	return t < 0 || t >= e.length || /\s/.test(e[t] ?? "");
}
function qc(e) {
	return !e.includes("*") && !e.includes("_") && !e.includes("-") ? e : e.split("\n").map((e) => {
		let t = e.match(/^ */)?.[0].length ?? 0;
		if (t > 3) return e;
		let n = e.slice(t).replace(/[ \t]/g, "");
		return /^(?:\*{3,}|_{3,}|-{3,})$/.test(n) ? e.replace(/[*_-]/g, " ") : e;
	}).join("\n");
}
function Jc(e) {
	if (!e.includes("*")) return e;
	let t, n = 0, r = !1;
	for (let i = 0; i < e.length;) {
		if (e[i] !== "*") {
			Wc(e, i) || (r = !1), i += 1;
			continue;
		}
		let a = i;
		for (; i < e.length && e[i] === "*";) i += 1;
		if (Gc(e, a) || Kc(e, a - 1) && Kc(e, i)) {
			t ??= e.split("");
			for (let e = a; e < i; e += 1) t[e] = " ";
			continue;
		}
		if ((i - a) % 2 == 0) continue;
		let o = i - 1, s = Wc(e, a - 1) && Wc(e, i), c = !Kc(e, i), l = !Kc(e, a - 1);
		(!s || n % 2 != 0 || r) && (l && n % 2 == 1 || c) ? (n += 1, r = s) : (t ??= e.split(""), t[o] = " ");
	}
	return t?.join("") ?? e;
}
function Yc(e, t) {
	let n = e.split("");
	for (let r = 0; r < e.length; r += 1) t.includes(e[r] ?? "") && Gc(e, r) && (n[r] = " ");
	return n.join("");
}
function Xc(e, t) {
	if (!e.includes(t)) return e;
	let n = e.split("");
	for (let r = 0; r < e.length;) {
		if (e[r] !== t) {
			r += 1;
			continue;
		}
		let i = r;
		for (; r < e.length && e[r] === t;) r += 1;
		let a = (r - i) % 2 == 1 ? r - 1 : -1;
		for (let e = i; e < r; e += 1) e !== a && (n[e] = " ");
	}
	return n.join("");
}
function Zc(e, t, n = 1) {
	return Wc(e, t - 1) && Wc(e, t + n);
}
function Qc(e, t, n = 1) {
	return Gc(e, t) || Zc(e, t, n) || Kc(e, t - 1) && Kc(e, t + n);
}
function $c(e) {
	if (!e.includes("_")) return e;
	let t;
	for (let n = 0; n < e.length;) {
		if (e[n] !== "_") {
			n += 1;
			continue;
		}
		let r = n;
		for (; n < e.length && e[n] === "_";) n += 1;
		if (Qc(e, r, n - r)) {
			t ??= e.split("");
			for (let e = r; e < n; e += 1) t[e] = " ";
		}
	}
	return t?.join("") ?? e;
}
function el(e, t, n) {
	let r = !1, i = !1, a = n?.singleDollarTextMath === !0;
	for (let n = 0; n < e.length && n < t; n += 1) {
		if (e[n] === "\\" && e[n + 1] === "$") {
			n += 1;
			continue;
		}
		if (e[n] === "$" && e[n + 1] === "$") {
			r = !r, n += 1;
			continue;
		}
		a && !r && e[n] === "$" && (i = !i);
	}
	return r || i;
}
function tl(e, t) {
	for (let n = t; n < e.length; n += 1) {
		if (e[n] === ")") return !0;
		if (e[n] === "\n") return !1;
	}
	return !1;
}
function nl(e, t) {
	for (let n = t - 1; n >= 0; --n) {
		if (e[n] === ")") return !1;
		if (e[n] === "(") return n > 0 && e[n - 1] === "]" && (tl(e, t), !0);
		if (e[n] === "\n") return !1;
	}
	return !1;
}
function rl(e, t) {
	let n = !1;
	for (let r = 0; r < t; r += 1) if (e[r] === "<") {
		let t = e[r + 1] ?? "", i = e[r + 2] ?? "", a = /[a-z!?]/i.test(t) || t === "/" && /[a-z]/i.test(i);
		!Gc(e, r) && a && (n = !0);
	} else e[r] === ">" && n && !Gc(e, r) && (n = !1);
	return n;
}
function il(e) {
	let t = e.includes("```") ? e.replace(Ys, "") : e, n = t.includes("<") ? t.replace(kc, "") : t;
	return n.includes("](") && (n = n.replace(wc, (e) => e.replace(Tc, "]()")), n = n.replace(Ec, (e) => e.replace(Dc, "]("))), n.includes("://") && (n = n.replace(Oc, "")), n;
}
function al(e, t) {
	if (!e.includes("$")) return e;
	let n = t?.singleDollarTextMath === !0, r = e, i = 0;
	for (; i < r.length;) {
		if (r[i] === "\\" && r[i + 1] === "$") {
			i += 2;
			continue;
		}
		if (r[i] === "$" && r[i + 1] === "$") {
			let e = r.indexOf("$$", i + 2);
			if (e !== -1) {
				r = r.slice(0, i) + r.slice(e + 2);
				continue;
			}
			r = r.slice(0, i);
			break;
		}
		if (n && r[i] === "$") {
			let e = -1;
			for (let t = i + 1; t < r.length; t++) if (r[t] === "$" && r[t - 1] !== "\\") {
				e = t;
				break;
			}
			if (e !== -1) {
				r = r.slice(0, i) + r.slice(e + 1);
				continue;
			}
			r = r.slice(0, i);
			break;
		}
		i += 1;
	}
	return r;
}
function ol(e, t) {
	let n = e.match(Zs), r = n ? n[0] : "";
	return `${r.length > 0 ? e.slice(0, -r.length) : e}${t}${r}`;
}
function sl(e) {
	if (!e.includes("`")) return e;
	let t = cl(e);
	if (t !== void 0) return t;
	let n = Lc(e), r = ll(e), i = r !== e;
	return e = r, n && i ? e = ul(e) : i || (e = ul(e)), i || (e = dl(e)), e;
}
function cl(e) {
	let t = e.trimEnd(), n = t.length;
	for (; n > 0 && t[n - 1] === "`";) --n;
	let r = t.length - n;
	if (r < 1 || r > 2 || Gc(t, n)) return;
	let i = t.lastIndexOf("\n", n - 1) + 1, a = t.lastIndexOf("```", n - 1);
	if (a < i || Gc(t, a) || t[a - 1] === "`" || t[a + 3] === "`" || a + 3 === n) return;
	let o = e.slice(t.length);
	return `${t}${"`".repeat(3 - r)}${o}`;
}
function ll(e) {
	let t = e.match(Js);
	if (!t || !t[1]) return e;
	let n = t[1], r = e.lastIndexOf(n);
	if (Gc(e, r)) return e;
	let i = e.substring(0, r), a = e.substring(r + n.length);
	if (n.length === 1) {
		let { lastParagraph: t } = jc(i), n = t.replace(Ys, ""), r = 0;
		for (let e = 0; e < n.length; e += 1) n[e] === "`" && !Gc(n, e) && (r += 1);
		let o = Ic(i, i.length);
		return r % 2 == 1 && !o ? e : i.replace(Zs, "") + a;
	}
	return n.length === 2 ? i.replace(Zs, "") + a : n.length === 3 && Ic(i, i.length) ? e : i.replace(Zs, "") + a;
}
function ul(e) {
	if (Lc(e)) {
		let t = e.lastIndexOf("```"), n = e.substring(t + 3), r = n.includes("\n");
		if ((r ? n.split("\n")[0] ?? "" : n).trim().length > 0 || r) return e.endsWith("\n") ? `${e}\`\`\`` : `${e}\n\`\`\``;
	}
	return e;
}
function dl(e) {
	let t = e.split("\n"), { lastParagraph: n, startIndex: r } = jc(e), i = n.replace(Ys, ""), a = 0;
	for (let e = 0; e < i.length; e += 1) i[e] === "`" && !Gc(i, e) && (a += 1);
	if (a % 2 == 1) {
		let i = -1;
		for (let e = 0; e < n.length; e++) {
			if (n.substring(e).startsWith("```")) {
				let t = n.indexOf("```", e + 3);
				if (t !== -1) {
					e = t + 2;
					continue;
				}
			}
			if (n[e] === "`") {
				if (Gc(n, e)) continue;
				let t = n[e - 1] || "", r = n[e - 2] || "", a = n[e + 1] || "", o = n[e + 2] || "";
				if (t === "`" && r === "`" || t === "`" && a === "`" || a === "`" && o === "`") continue;
				i = e;
			}
		}
		if (i !== -1) {
			let n = Fc(r, t) + i;
			if (e.substring(n + 1).trim().length > 0) return `${e}\``;
		}
	}
	return e;
}
var fl = /^(\s*(?:[-*+]|\d+[.)])[ \t]+)>(=?[ \t]*\$?\d)/gm;
function pl(e, t) {
	if (!e.includes(">") || t?.comparisonOperators === !1) return e;
	let n = Rc(e);
	return e.replace(fl, (e, t, r, i) => R(i, n) ? e : `${t}\\>${r}`);
}
var ml = /* @__PURE__ */ new WeakMap(), hl = class {
	paragraph;
	cachedMaskedContent;
	cachedSingleAsteriskMarkers;
	cachedSingleUnderscoreMarkers;
	cachedWithoutCodeBlocksAndUrls;
	cachedWithoutMath;
	cachedWithoutSingleDollarMath;
	constructor(e) {
		this.paragraph = e;
	}
	get maskedContent() {
		if (this.cachedMaskedContent === void 0) {
			let e = Jc(qc(Hc(this.paragraph.content, this.paragraph.inlineCodeRanges)));
			this.cachedMaskedContent = $c(e);
		}
		return this.cachedMaskedContent;
	}
	get singleAsteriskMarkers() {
		return this.cachedSingleAsteriskMarkers ??= Xc(this.maskedContent, "*"), this.cachedSingleAsteriskMarkers;
	}
	get singleUnderscoreMarkers() {
		return this.cachedSingleUnderscoreMarkers ??= Xc(this.maskedContent, "_"), this.cachedSingleUnderscoreMarkers;
	}
	get withoutCodeBlocksAndUrls() {
		return this.cachedWithoutCodeBlocksAndUrls ??= il(this.maskedContent.replace(Ys, "")), this.cachedWithoutCodeBlocksAndUrls;
	}
	withoutMath(e = !1) {
		return e ? (this.cachedWithoutSingleDollarMath ??= al(this.withoutCodeBlocksAndUrls, { singleDollarTextMath: !0 }), this.cachedWithoutSingleDollarMath) : (this.cachedWithoutMath ??= al(this.withoutCodeBlocksAndUrls), this.cachedWithoutMath);
	}
}, gl = class {
	cachedCodeBlockRanges;
	cachedInlineCodeRanges;
	content;
	formattingMarkers;
	startIndex;
	startOffset;
	constructor(e, t) {
		this.startIndex = Ac(e, t), this.content = e.slice(this.startIndex).join("\n"), this.startOffset = this.startIndex === 0 ? 0 : e.slice(0, this.startIndex).join("\n").length + 1, this.formattingMarkers = new hl(this);
	}
	get codeBlockRanges() {
		return this.cachedCodeBlockRanges ??= Rc(this.content), this.cachedCodeBlockRanges;
	}
	get inlineCodeRanges() {
		return this.cachedInlineCodeRanges ??= Vc(this.content, this.codeBlockRanges), this.cachedInlineCodeRanges;
	}
	get isFullyCodeBlock() {
		return this.codeBlockRanges.some((e) => this.content.slice(0, e.start).trim() === "" && this.content.slice(e.end).trim() === "");
	}
}, _l = class {
	content;
	cachedCodeBlockRanges;
	cachedHasUnclosedCodeBlock;
	cachedInlineCodeRanges;
	cachedLines;
	defaultParagraph;
	trailingParagraph;
	constructor(e) {
		this.content = e;
	}
	get codeBlockRanges() {
		return this.cachedCodeBlockRanges ??= Rc(this.content), this.cachedCodeBlockRanges;
	}
	get hasUnclosedCodeBlock() {
		return this.cachedHasUnclosedCodeBlock ??= Lc(this.content), this.cachedHasUnclosedCodeBlock;
	}
	get inlineCodeRanges() {
		return this.cachedInlineCodeRanges ??= Vc(this.content, this.codeBlockRanges), this.cachedInlineCodeRanges;
	}
	get isFullyCodeBlock() {
		return this.codeBlockRanges.some((e) => this.content.slice(0, e.start).trim() === "" && this.content.slice(e.end).trim() === "");
	}
	get lines() {
		return this.cachedLines ??= this.content.split("\n"), this.cachedLines;
	}
	getLastParagraph(e = !1) {
		return e ? (this.trailingParagraph ??= new gl(this.lines, !0), this.trailingParagraph) : (this.defaultParagraph ??= new gl(this.lines, !1), this.defaultParagraph);
	}
};
function vl(e) {
	return new _l(e);
}
function yl(e = {}) {
	return { ...e };
}
function bl(e, t) {
	if (!t) return vl(e);
	let n = ml.get(t);
	if (n?.content === e) return n;
	let r = vl(e);
	return ml.set(t, r), r;
}
function xl(e, t) {
	if (!e.includes("~")) return e;
	let n = bl(e, t);
	if (n.hasUnclosedCodeBlock) return e;
	let r = Mc(e, ["~", "~~"], n.getLastParagraph().content);
	if (r !== void 0) return t?.hideBareFormattingMarkers === !1 ? e : r;
	let i = n.getLastParagraph(), { content: a, inlineCodeRanges: o, startIndex: s } = i;
	if (i.isFullyCodeBlock) return e;
	let c = Yc(Hc(a, o), "~"), l = il(c.replace(Ys, "")), u = l.match(nc), d = u ? u.length : 0;
	if (e.endsWith("~") && !e.endsWith("~~") && !Gc(e, e.length - 1)) {
		let t = e.slice(0, -1).split("\n").slice(s).join("\n"), n = il(Yc(Hc(t, Vc(t, Rc(t))), "~").replace(Ys, "")), r = n.match(nc);
		if ((r ? r.length : 0) % 2 == 1) {
			let t = n.lastIndexOf("~~");
			if (t >= 0 && n.substring(t + 2).length > 0) return `${e}~`;
		}
		return e;
	}
	if (d % 2 == 1) {
		let t = -1, n = !1;
		for (let e = 0; e < a.length - 1; e++) {
			if (a.substring(e, e + 3) === "```") {
				n = !n, e += 2;
				continue;
			}
			if (!n && a.substring(e, e + 2) === "~~") {
				if (R(e, o) || c.substring(e, e + 2) !== "~~") {
					e += 1;
					continue;
				}
				t = e, e += 1;
			}
		}
		if (t === -1) return e;
		let r = i.startOffset + t;
		if (el(e, r) || nl(e, r) || rl(e, r)) return e;
		let s = l.substring(l.lastIndexOf("~~") + 2);
		return s.trim().length > 0 ? `${e}~~` : e.substring(0, e.length - s.length - 2).trimEnd();
	}
	return e;
}
function Sl(e, t) {
	for (let n = e.indexOf(t); n !== -1;) {
		let r = n;
		for (; e[n] === t;) n += 1;
		if ((n - r) % 2 == 1) return !0;
		n = e.indexOf(t, n);
	}
	return !1;
}
function Cl(e, t) {
	if (!e.includes("*") && !e.includes("_")) return e;
	let n = Sl(e, "*"), r = Sl(e, "_");
	if (!n && !r && Mc(e, ["*", "_"]) === void 0) return e;
	let i = bl(e, t);
	if (i.hasUnclosedCodeBlock) return e;
	let a = Mc(e, ["*", "_"], i.getLastParagraph().content);
	if (a !== void 0) return t?.hideBareFormattingMarkers === !1 ? e : a;
	if (!n && !r) return e;
	let o = i.getLastParagraph(), { codeBlockRanges: s, content: c, inlineCodeRanges: l, startOffset: u } = o;
	if (o.isFullyCodeBlock) return e;
	let d = o.formattingMarkers, f = d.singleAsteriskMarkers, p = d.singleUnderscoreMarkers, m = d.withoutCodeBlocksAndUrls, h = m === d.maskedContent ? f : Xc(m, "*"), g = h.match($s), _ = g ? g.length : 0, v = m === d.maskedContent ? p : Xc(m, "_"), y = v.match(tc), b = y ? y.length : 0, x = !1, S = !1;
	if (_ % 2 == 1) {
		let t = -1;
		for (let n = c.length - 1; n >= 0; n--) if (!(R(n, s) || R(n, l)) && c[n] === "*") {
			if (f[n] !== "*") continue;
			let r = u + n;
			if (!el(e, r) && !nl(e, r) && !rl(e, r)) {
				t = n;
				break;
			}
		}
		if (t === -1) return e;
		let n = !1;
		for (let e = t + 1; e < c.length; e++) {
			let t = c[e];
			if (t !== void 0 && t.trim() !== "") {
				n = !0;
				break;
			}
		}
		n && (x = !0);
	}
	if (b % 2 == 1) {
		let t = -1;
		for (let n = c.length - 1; n >= 0; n--) if (!(R(n, s) || R(n, l)) && c[n] === "_") {
			if (p[n] !== "_") continue;
			let r = u + n;
			if (Qc(c, n)) continue;
			if (!el(e, r) && !nl(e, r) && !rl(e, r)) {
				t = n;
				break;
			}
		}
		if (t === -1) return e;
		let n = !1;
		for (let e = t + 1; e < c.length; e++) {
			let t = c[e];
			if (t !== void 0 && t.trim() !== "") {
				n = !0;
				break;
			}
		}
		n && (S = !0);
	}
	return x && S ? h.indexOf("*") < v.indexOf("_") ? `${e}_*` : `${e}*_` : x ? `${e}*` : S ? `${e}_` : e;
}
function wl(e) {
	let t = e.replace(Ys, "").match(mc), n = /* @__PURE__ */ new Set();
	if (!t) return n;
	for (let e of t) {
		let t = e.match(_c);
		t && t[1] && n.add(t[1]);
	}
	return n;
}
function Tl(e) {
	let t = [], n = 0;
	for (let r = 0; r < e.length; r++) {
		let i = e[r] || "";
		gc.test(i) && t.push({
			start: n,
			end: n + i.length
		}), n += i.length, r < e.length - 1 && (n += 1);
	}
	return t;
}
function El(e) {
	let t = e.split("\n"), n = Rc(e);
	return {
		lines: t,
		codeBlockRanges: n,
		inlineCodeRanges: Vc(e, n),
		footnoteDefRanges: Tl(t)
	};
}
function Dl(e, t) {
	let { lastParagraph: n, startIndex: r } = jc(e);
	if (!fc.test(n)) return e;
	let i = n.lastIndexOf("[^");
	if (i === -1) return e;
	let a = Pc(r, i, t.lines), o = R(a, t.codeBlockRanges), s = R(a, t.inlineCodeRanges);
	if (o || s) return e;
	let c = n.indexOf("\n", i), l = c === -1 ? n.length : c, u = i;
	u > 0 && n[u - 1] === " " && u--;
	let d = Pc(r, u, t.lines), f = Pc(r, l, t.lines);
	return e.substring(0, d) + e.substring(f);
}
function Ol(e, t) {
	let n = [];
	hc.lastIndex = 0;
	let r = hc.exec(e);
	for (; r !== null;) {
		let i = r.index ?? 0, a = r[0] || "", o = R(i, t.codeBlockRanges), s = R(i, t.inlineCodeRanges), c = R(i, t.footnoteDefRanges);
		if (!o && !s && !c) {
			let e = a.match(vc);
			e && e[1] && n.push({
				start: i,
				end: i + a.length,
				label: e[1]
			});
		}
		r = hc.exec(e);
	}
	return n;
}
function kl(e, t) {
	if (!e.includes("[^") || bl(e, t).hasUnclosedCodeBlock) return e;
	let n = wl(e), r = El(e), i = Dl(e, r);
	i !== e && (e = i, r = El(e));
	let a = Ol(e, r);
	if (a.length === 0) return e;
	for (let e = a.length - 1; e >= 0; e--) {
		let t = a[e];
		if (!t || n.has(t.label)) continue;
		let r = t.start;
		r > 0 && i[r - 1] === " " && r--, i = i.substring(0, r) + i.substring(t.end);
	}
	return i;
}
var Al = /^<!--[\s\S]*$/, jl = /^<![A-Z][^>]*$/i, Ml = /^<\?[\s\S]*$/, Nl = /^<\/[A-Z][\w-]*\s*$/i, Pl = /^<[A-Z][\w-]*(?:\s[^<>]*)?$/i, Fl = /\s*$/, Il = /[ \t]+$/;
function Ll(e) {
	return !e.startsWith("<") || e.includes(">") || e.length <= 1 ? !1 : Al.test(e) || jl.test(e) || Ml.test(e) || Nl.test(e) || Pl.test(e);
}
function Rl(e, t) {
	if (!e.includes("<")) return e;
	let n = bl(e, t);
	if (n.hasUnclosedCodeBlock) return e;
	let r = e.match(Fl)?.[0] ?? "", i = e.length - r.length;
	if (i <= 0) return e;
	let a = e.slice(0, i), o = a.lastIndexOf("<");
	return o === -1 || o > 0 && a[o - 1] === "\\" || !Ll(a.slice(o)) || R(o, n.codeBlockRanges) || R(o, n.inlineCodeRanges) ? e : `${e.slice(0, o).replace(Il, "")}${r}`;
}
function zl(e, t) {
	if (e === "$") return "";
	if (!e.includes("$")) return e;
	let n = bl(e, t);
	if (n.hasUnclosedCodeBlock) return e;
	let r = n.getLastParagraph(), i = r.content, a = i.replace(Ys, "");
	a = a.replace(Xs, "");
	let o = a.match(ic);
	if ((o ? o.length : 0) % 2 == 1) {
		let t = Bl(i);
		if (t === -1) return e;
		let n = i.substring(t + 2);
		if (n.startsWith("\n") || n.includes("\n") || n.trim() === "$") return e;
		let a = !1;
		if (n.endsWith("$") && !n.endsWith("$$") && (a = !0, n = n.slice(0, -1)), n.trim().length > 0) {
			if (a) {
				let n = r.startOffset + t;
				return `${e.substring(0, n + 2)}${i.substring(t + 2, i.length - 1)}$$`;
			}
			return `${e}$$`;
		}
		{
			let n = r.startOffset + t;
			return e.slice(0, n).trimEnd();
		}
	}
	return e;
}
function Bl(e) {
	let t = -1, n = !1, r = !1;
	for (let i = 0; i < e.length; i++) {
		if (e.substring(i, i + 3) === "```") {
			n = !n, r = !1, i += 2;
			continue;
		}
		if (!n && e[i] === "`") {
			let t = i > 0 ? e[i - 1] : "", n = i > 1 ? e[i - 2] : "", a = i < e.length - 1 ? e[i + 1] : "", o = i < e.length - 2 ? e[i + 2] : "";
			t === "`" && n === "`" || t === "`" && a === "`" || a === "`" && o === "`" || (r = !r);
			continue;
		}
		if (!n && !r && e.substring(i, i + 2) === "$$") {
			t = i, i += 1;
			continue;
		}
	}
	return t;
}
function Vl(e) {
	let t = e.lastIndexOf("](");
	if (t === -1 || e.slice(t + 2).includes(")")) return !1;
	let n = 0;
	for (let r = t; r >= 0; r--) {
		let t = e[r];
		if (!Gc(e, r)) {
			if (t === "]") {
				n += 1;
				continue;
			}
			if (t === "[" && (--n, n === 0)) return !0;
		}
	}
	return !1;
}
function Hl(e, t) {
	if (!e.includes("[")) return e;
	let n = bl(e, t);
	if (n.hasUnclosedCodeBlock || n.isFullyCodeBlock) return e;
	let { lines: r } = n, i = n.getLastParagraph().content.replace(Ys, ""), a = Nc(r);
	if (a >= 0) {
		let e = r[a] ?? "", t = e.match(pc);
		if (t && t[1]) {
			let n = t[1], i = e.lastIndexOf(n), o = e.substring(0, i).trimEnd(), s = [...r];
			return s[a] = o, a + 1 < s.length && s[a + 1].trim() === "" && s.splice(a + 1, 1), s.join("\n");
		}
	}
	return uc.test(i) ? `${e}]()` : dc.test(i) ? `${e}()` : Vl(i) ? `${e})` : e;
}
function Ul(e, t) {
	if (!e.includes("$")) return e;
	let n = bl(e, t);
	if (n.hasUnclosedCodeBlock) return e;
	let { lines: r } = n, i = !1, a = [];
	for (let e = 0; e < r.length; e++) {
		let t = r[e] ?? "";
		if (t.trim().startsWith("```")) {
			i = !i;
			continue;
		}
		i || t.trim() === "$$" && a.push(e);
	}
	if (a.length % 2 == 1) {
		let t = a.at(-1);
		return r.slice(t + 1).some((e) => {
			let t = e.trim();
			return t.length > 0 && t !== "$$";
		}) ? e.endsWith("\n") ? `${e}$$` : `${e}\n$$` : r.slice(0, t).join("\n");
	}
	return e;
}
function Wl(e, t) {
	if (!e.includes("**") && !e.includes("__")) return e;
	let n = bl(e, t);
	if (n.hasUnclosedCodeBlock) return e;
	let r = Mc(e, [
		"*",
		"**",
		"_",
		"__"
	], n.getLastParagraph().content);
	if (r !== void 0) return t?.hideBareFormattingMarkers === !1 ? e : r;
	let i = n.getLastParagraph(!0), { content: a, inlineCodeRanges: o, startOffset: s } = i;
	if (i.isFullyCodeBlock || !a.includes("**") && !a.includes("__")) return e;
	let c = i.formattingMarkers, l = c.maskedContent, u = c.withoutMath(t?.singleDollarTextMath), d = u, f = e.endsWith("*") && !e.endsWith("**"), p = e.endsWith("_") && !e.endsWith("__"), m = d.match(Qs), h = m ? m.length : 0, g = d.match(ec), _ = g ? g.length : 0, v = !1, y = !1, b = !1, x = !1, S = 0;
	if (h % 2 == 1) {
		let n = -1, r = !1;
		for (let e = 0; e < a.length - 1; e++) {
			if (a.substring(e, e + 3) === "```") {
				r = !r, e += 2;
				continue;
			}
			if (!R(e, o) && !r && a.substring(e, e + 2) === "**") {
				if (l.substring(e, e + 2) !== "**") {
					e += 1;
					continue;
				}
				n = e, e += 1;
			}
		}
		let i = s + n;
		if (n >= 0) {
			let e = n;
			for (; a[e] === "*";) e += 1;
			S = e - n;
		}
		if (el(e, i, t) || nl(e, i) || rl(e, i)) return e;
		let c = d.lastIndexOf("**");
		d.substring(c + 2).trim().length > 0 ? v = !0 : d.slice(0, c).trim().length === 0 && (b = !0);
	}
	if (_ % 2 == 1) {
		let n = -1, r = !1;
		for (let e = 0; e < a.length - 1; e++) {
			if (a.substring(e, e + 3) === "```") {
				r = !r, e += 2;
				continue;
			}
			if (!R(e, o) && !r && a.substring(e, e + 2) === "__") {
				if (l.substring(e, e + 2) !== "__") {
					e += 1;
					continue;
				}
				if (Qc(a, e, 2)) {
					e += 1;
					continue;
				}
				n = e, e += 1;
			}
		}
		let i = s + n;
		if (el(e, i, t) || nl(e, i) || rl(e, i)) return e;
		let c = d.lastIndexOf("__");
		d.substring(c + 2).trim().length > 0 ? y = !0 : d.slice(0, c).trim().length === 0 && (x = !0);
	}
	let C = !1;
	if (f && (v || b)) {
		if (v && S >= 3) return ol(e, "**");
		e = e.slice(0, -1), C = !0, n = bl(e, t);
		let r = n.getLastParagraph(!0).formattingMarkers.withoutMath(t?.singleDollarTextMath), i = r.match(Qs);
		if ((i ? i.length : 0) % 2 == 1) {
			let e = r.lastIndexOf("**");
			r.substring(e + 2).trim().length > 0 ? (v = !0, b = !1) : (b = !0, v = !1);
		}
	}
	if (p && (y || x)) {
		e = e.slice(0, -1), C = !0, n = bl(e, t);
		let r = n.getLastParagraph(!0).formattingMarkers.withoutMath(t?.singleDollarTextMath), i = r.match(ec);
		if ((i ? i.length : 0) % 2 == 1) {
			let e = r.lastIndexOf("__");
			r.substring(e + 2).trim().length > 0 ? (y = !0, x = !1) : (x = !0, y = !1);
		}
	}
	if (b) {
		let t = e.slice(0, -2).trimEnd();
		return Cc.test(t) && (t = t.replace(Cc, "$1")), t;
	}
	if (x) {
		i = n.getLastParagraph();
		let t = i.content.lastIndexOf("__"), r = i.startOffset + t, a = e.substring(0, r).trimEnd();
		return Cc.test(a) && (a = a.replace(Cc, "$1")), a;
	}
	if (v && y) return u.indexOf("**") < d.indexOf("__") ? ol(e, "__**") : ol(e, "**__");
	if (v) {
		if (!C) {
			let r = n.getLastParagraph(!0).formattingMarkers.withoutMath(t?.singleDollarTextMath).replace(Qs, "").match($s);
			if ((r ? r.length : 0) % 2 == 1) return ol(e, "***");
		}
		return ol(e, "**");
	}
	if (y) {
		if (!C) {
			let r = $c(n.getLastParagraph().formattingMarkers.withoutMath(t?.singleDollarTextMath)).replace(ec, "").match(tc);
			if ((r ? r.length : 0) % 2 == 1) return ol(e, "___");
		}
		return ol(e, "__");
	}
	return e;
}
function Gl(e) {
	let t = 0;
	for (let n = 0; n < e.length; n += 1) e[n] === "|" && !Gc(e, n) && (t += 1);
	return t;
}
function Kl(e) {
	let t = e.trim();
	if (!t.startsWith("|")) return;
	let n = [...t].filter((e) => e !== "|" && !/\s/.test(e));
	if (n.length === 0 || n.some((e) => e !== "-" && e !== ":")) return;
	let r = t.split("|");
	return r[0] === "" && r.shift(), r.at(-1)?.trim() === "" && r.pop(), r.map((e) => {
		let t = e.replace(/\s/g, ""), n = t.startsWith(":"), r = t.length > 1 && t.endsWith(":");
		if (n && r) return "center";
		if (n) return "left";
		if (r) return "right";
	});
}
function ql(e, t) {
	if (!e.includes("|")) return e;
	let n = bl(e, t);
	if (n.hasUnclosedCodeBlock) return e;
	let { codeBlockRanges: r } = n, i = n.getLastParagraph(!0).content.split("\n").filter((e) => e.trim() !== "");
	if (i.length === 0) return e;
	let a = -1, o = "";
	for (let e = 0; e < i.length; e++) {
		let t = (i[e] || "").trim();
		if (yc.test(t) || t.startsWith("|") && t.length > 1) {
			a = e, o = t;
			break;
		}
	}
	if (a === -1) return e;
	let s = e.lastIndexOf(o);
	if (s !== -1 && zc(s, s + o.length, r)) return e;
	let c = o.trim(), l = c.endsWith("|") && !Gc(c, c.length - 1), u = o;
	l || (u = `${c} |`);
	let d = Gl(u) - 1, f = Jl(d), p = e.substring(0, s), m = e.substring(s + o.length);
	if (a === i.length - 1) {
		let t = l ? e : `${p}${u}${m}`;
		return t.endsWith("\n") ? `${t}${f}` : `${t}\n${f}`;
	}
	let h = (i[a + 1] || "").trim();
	if (bc.test(h) && Gl(h) - 1 === d) return l ? e : `${p}${u}${m}`;
	let g = m.split("\n"), _ = g[1] || "", v = l ? o : u, y = Kl(_);
	if (y !== void 0) {
		let e = Jl(d, y), t = g.slice(2).join("\n");
		return t.length > 0 ? `${p}${v}\n${e}\n${t}` : `${p}${v}\n${e}`;
	}
	return `${p}${v}\n${f}\n${g.slice(1).join("\n")}`;
}
function Jl(e, t = []) {
	let n = [];
	for (let r = 0; r < e; r++) {
		let e = t[r] === "left" ? ":---" : t[r] === "center" ? ":---:" : t[r] === "right" ? "---:" : "---";
		n.push(` ${e} `);
	}
	return `|${n.join("|")}|`;
}
var Yl = "​";
function Xl(e) {
	let t = e.trimStart(), n = t[0];
	return (n === "-" || n === "+" || n === "*") && (t[1] === " " || t[1] === "	") || /^\d+[.)][ \t]/.test(t);
}
function Zl(e) {
	let t = e.trim();
	return t.length === 0 || t.length > 2 ? !1 : [...t].every((e) => e === t[0] && (e === "-" || e === "="));
}
function Ql(e, t) {
	if (!e.includes("[") && !e.includes("\n")) return e;
	let n = bl(e, t);
	if (n.hasUnclosedCodeBlock || n.isFullyCodeBlock) return e;
	let { codeBlockRanges: r, lines: i } = n, a = i.at(-1);
	if (!a) return e;
	let o = 0;
	for (let e = 0; e < i.length - 1; e++) {
		let t = i[e];
		t !== void 0 && (o += t.length + 1);
	}
	let s = o + a.length;
	if (zc(o, s, r)) return e;
	if (Sc.test(a) || xc.test(a)) return i.slice(0, -1).join("\n");
	let c = i.at(-2);
	return c !== void 0 && c.trim() !== "" && !Xl(c) && Zl(a) ? `${e.trimEnd()}${Yl}` : e;
}
function $l(e) {
	if (typeof e != "string") return e;
	let t = e.match(Ys) || [], n = (e) => e.replace(rc, "_TMP_REPLACE_DOLLAR_"), r = e.replace(Ys, "CODE_BLOCK_PLACEHOLDER");
	return r = Gs([
		(e) => e.replace(ac, (e, t) => `$$${t}$$`),
		(e) => e.replace(oc, (e, t) => `$$${t}$$`),
		(e) => e.replace(sc, (e, t) => `$$${t}$$`),
		(e) => e.replace(cc, (e, t, n) => `${t}$${n}$`)
	])(r), t.forEach((e) => {
		r = r.replace("CODE_BLOCK_PLACEHOLDER", n(e));
	}), r = r.replace(lc, "$"), r;
}
var eu = /\[\^[\w-]{1,200}\](?!:)/, tu = /\[\^[\w-]{1,200}\]:/, nu = /<([a-z][\w:-]*)[\s>/]/i, ru = /* @__PURE__ */ new Set([
	"area",
	"base",
	"br",
	"col",
	"embed",
	"hr",
	"img",
	"input",
	"link",
	"meta",
	"param",
	"source",
	"track",
	"wbr"
]), iu = /* @__PURE__ */ new Map(), au = /* @__PURE__ */ new Map();
function ou(e) {
	let t = e.toLowerCase(), n = iu.get(t);
	if (n) return n;
	let r = RegExp(`<${t}(?=[\\s>/])[^>]*>`, "gi");
	return iu.set(t, r), r;
}
function su(e) {
	let t = e.toLowerCase(), n = au.get(t);
	if (n) return n;
	let r = RegExp(`</${t}(?=[\\s>])[^>]*>`, "gi");
	return au.set(t, r), r;
}
function cu(e, t) {
	if (ru.has(t.toLowerCase())) return 0;
	let n = e.match(ou(t));
	if (!n) return 0;
	let r = 0;
	for (let e of n) e.trimEnd().endsWith("/>") || (r += 1);
	return r;
}
function lu(e, t) {
	return e.match(su(t))?.length ?? 0;
}
function uu(e) {
	let t = 0;
	for (let n = 0; n < e.length - 1; n += 1) e[n] === "$" && e[n + 1] === "$" && (t += 1, n += 1);
	return t;
}
function du(e) {
	if (eu.test(e) || tu.test(e)) return [e];
	let t = xe.lex(e, { gfm: !0 }), n = [], r = [], i = !1, a = !1;
	for (let e of t) {
		let t = e.raw, o = n.length;
		if (a && (a = !1, e.type === "space" && o > 0)) {
			n[o - 1] += t;
			continue;
		}
		if (r.length > 0) {
			n[o - 1] += t;
			let e = r.at(-1), i = cu(t, e), s = lu(t, e);
			for (let t = 0; t < i; t += 1) r.push(e);
			for (let t = 0; t < s; t += 1) r.at(-1) === e && r.pop();
			a = r.length === 0;
			continue;
		}
		if (e.type === "html" && e.block) {
			let e = t.match(nu);
			if (e?.[1]) {
				let n = e[1];
				cu(t, n) > lu(t, n) && r.push(n);
			}
		}
		if (o > 0 && !i) {
			let e = n[o - 1];
			if (uu(e) % 2 == 1) {
				n[o - 1] = e + t;
				continue;
			}
		}
		n.push(t), a = e.type === "html" && !!e.block && r.length === 0, e.type !== "space" && (i = e.type === "code");
	}
	return n;
}
function fu(e) {
	return e.replace(qs, "\n").trimEnd();
}
function pu(e) {
	return Gs([fu, $l])(e);
}
var mu = [
	"code",
	"comparisonOperators",
	"html",
	"footnote",
	"strong",
	"emphasis",
	"delete",
	"taskList",
	"link",
	"table",
	"inlineMath",
	"math"
], hu = {
	code: sl,
	comparisonOperators: pl,
	html: Rl,
	footnote: kl,
	strong: Wl,
	emphasis: Cl,
	delete: xl,
	taskList: Ql,
	link: Hl,
	table: ql,
	inlineMath: zl,
	math: Ul
};
function gu(e, t, n = {}) {
	let r = yl(t);
	return mu.reduce((e, t) => (n[t] ?? hu[t])(e, r), e);
}
var _u = {
	normalizedContent: "",
	blocks: [],
	contents: []
}, vu = class {
	options;
	constructor(e = {}) {
		this.options = e;
	}
	normalize(e) {
		return (this.options.normalize ?? pu)(e);
	}
	preprocess(e, t) {
		let n = this.options.preprocess ?? gu, r = {
			...this.options.preprocessOptions,
			...t
		};
		return this.options.preprocess ? n(e, r) : n(e, r, this.options.preprocessSteps);
	}
	parseMarkdownIntoBlocks(e) {
		return (this.options.parseMarkdownIntoBlocks ?? du)(e);
	}
	processMarkdown(e, t = {}) {
		if (!e) return _u;
		let n = this.normalize(e);
		if (!n) return {
			..._u,
			normalizedContent: n
		};
		let r = t.mode ?? "streaming", i = r === "static" ? [n] : this.parseMarkdownIntoBlocks(n);
		return {
			normalizedContent: n,
			blocks: i,
			contents: i.map((e, n) => {
				let a = n === i.length - 1;
				return r === "streaming" && a ? this.preprocess(e, t.preprocessContext) : e;
			})
		};
	}
}, yu = { tokenize: bu };
function bu(e) {
	let t = e.attempt(this.parser.constructs.contentInitial, r, i), n;
	return t;
	function r(n) {
		if (n === null) {
			e.consume(n);
			return;
		}
		return e.enter("lineEnding"), e.consume(n), e.exit("lineEnding"), L(e, t, "linePrefix");
	}
	function i(t) {
		return e.enter("paragraph"), a(t);
	}
	function a(t) {
		let r = e.enter("chunkText", {
			contentType: "text",
			previous: n
		});
		return n && (n.next = r), n = r, o(t);
	}
	function o(t) {
		if (t === null) {
			e.exit("chunkText"), e.exit("paragraph"), e.consume(t);
			return;
		}
		return M(t) ? (e.consume(t), e.exit("chunkText"), a) : (e.consume(t), o);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark@4.0.2/node_modules/micromark/lib/initialize/document.js
var xu = { tokenize: Cu }, Su = { tokenize: wu };
function Cu(e) {
	let t = this, n = [], r = 0, i, a, o;
	return s;
	function s(i) {
		if (r < n.length) {
			let a = n[r];
			return t.containerState = a[1], e.attempt(a[0].continuation, c, l)(i);
		}
		return l(i);
	}
	function c(e) {
		if (r++, t.containerState._closeFlow) {
			t.containerState._closeFlow = void 0, i && v();
			let n = t.events.length, a = n, o;
			for (; a--;) if (t.events[a][0] === "exit" && t.events[a][1].type === "chunkFlow") {
				o = t.events[a][1].end;
				break;
			}
			_(r);
			let s = n;
			for (; s < t.events.length;) t.events[s][1].end = { ...o }, s++;
			return F(t.events, a + 1, 0, t.events.slice(n)), t.events.length = s, l(e);
		}
		return s(e);
	}
	function l(a) {
		if (r === n.length) {
			if (!i) return f(a);
			if (i.currentConstruct && i.currentConstruct.concrete) return m(a);
			t.interrupt = !(!i.currentConstruct || i._gfmTableDynamicInterruptHack);
		}
		return t.containerState = {}, e.check(Su, u, d)(a);
	}
	function u(e) {
		return i && v(), _(r), f(e);
	}
	function d(e) {
		return t.parser.lazy[t.now().line] = r !== n.length, o = t.now().offset, m(e);
	}
	function f(n) {
		return t.containerState = {}, e.attempt(Su, p, m)(n);
	}
	function p(e) {
		return r++, n.push([t.currentConstruct, t.containerState]), f(e);
	}
	function m(n) {
		if (n === null) {
			i && v(), _(0), e.consume(n);
			return;
		}
		return i ||= t.parser.flow(t.now()), e.enter("chunkFlow", {
			_tokenizer: i,
			contentType: "flow",
			previous: a
		}), h(n);
	}
	function h(n) {
		if (n === null) {
			g(e.exit("chunkFlow"), !0), _(0), e.consume(n);
			return;
		}
		return M(n) ? (e.consume(n), g(e.exit("chunkFlow")), r = 0, t.interrupt = void 0, s) : (e.consume(n), h);
	}
	function g(e, n) {
		let s = t.sliceStream(e);
		if (n && s.push(null), e.previous = a, a && (a.next = e), a = e, i.defineSkip(e.start), i.write(s), t.parser.lazy[e.start.line]) {
			let e = i.events.length;
			for (; e--;) if (i.events[e][1].start.offset < o && (!i.events[e][1].end || i.events[e][1].end.offset > o)) return;
			let n = t.events.length, a = n, s, c;
			for (; a--;) if (t.events[a][0] === "exit" && t.events[a][1].type === "chunkFlow") {
				if (s) {
					c = t.events[a][1].end;
					break;
				}
				s = !0;
			}
			for (_(r), e = n; e < t.events.length;) t.events[e][1].end = { ...c }, e++;
			F(t.events, a + 1, 0, t.events.slice(n)), t.events.length = e;
		}
	}
	function _(r) {
		let i = n.length;
		for (; i-- > r;) {
			let r = n[i];
			t.containerState = r[1], r[0].exit.call(t, e);
		}
		n.length = r;
	}
	function v() {
		i.write([null]), a = void 0, i = void 0, t.containerState._closeFlow = void 0;
	}
}
function wu(e, t, n) {
	return L(e, e.attempt(this.parser.constructs.document, t, n), "linePrefix", this.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark@4.0.2/node_modules/micromark/lib/initialize/flow.js
var Tu = { tokenize: Eu };
function Eu(e) {
	let t = this, n = e.attempt(Na, r, e.attempt(this.parser.constructs.flowInitial, i, L(e, e.attempt(this.parser.constructs.flow, i, e.attempt(ao, i)), "linePrefix")));
	return n;
	function r(r) {
		if (r === null) {
			e.consume(r);
			return;
		}
		return e.enter("lineEndingBlank"), e.consume(r), e.exit("lineEndingBlank"), t.currentConstruct = void 0, n;
	}
	function i(r) {
		if (r === null) {
			e.consume(r);
			return;
		}
		return e.enter("lineEnding"), e.consume(r), e.exit("lineEnding"), t.currentConstruct = void 0, n;
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark@4.0.2/node_modules/micromark/lib/initialize/text.js
var Du = { resolveAll: ju() }, Ou = Au("string"), ku = Au("text");
function Au(e) {
	return {
		resolveAll: ju(e === "text" ? Mu : void 0),
		tokenize: t
	};
	function t(t) {
		let n = this, r = this.parser.constructs[e], i = t.attempt(r, a, o);
		return a;
		function a(e) {
			return c(e) ? i(e) : o(e);
		}
		function o(e) {
			if (e === null) {
				t.consume(e);
				return;
			}
			return t.enter("data"), t.consume(e), s;
		}
		function s(e) {
			return c(e) ? (t.exit("data"), i(e)) : (t.consume(e), s);
		}
		function c(e) {
			if (e === null) return !0;
			let t = r[e], i = -1;
			if (t) for (; ++i < t.length;) {
				let e = t[i];
				if (!e.previous || e.previous.call(n, n.previous)) return !0;
			}
			return !1;
		}
	}
}
function ju(e) {
	return t;
	function t(t, n) {
		let r = -1, i;
		for (; ++r <= t.length;) i === void 0 ? t[r] && t[r][1].type === "data" && (i = r, r++) : (!t[r] || t[r][1].type !== "data") && (r !== i + 2 && (t[i][1].end = t[r - 1][1].end, t.splice(i + 2, r - i - 2), r = i + 2), i = void 0);
		return e ? e(t, n) : t;
	}
}
function Mu(e, t) {
	let n = 0;
	for (; ++n <= e.length;) if ((n === e.length || e[n][1].type === "lineEnding") && e[n - 1][1].type === "data") {
		let r = e[n - 1][1], i = t.sliceStream(r), a = i.length, o = -1, s = 0, c;
		for (; a--;) {
			let e = i[a];
			if (typeof e == "string") {
				for (o = e.length; e.charCodeAt(o - 1) === 32;) s++, o--;
				if (o) break;
				o = -1;
			} else if (e === -2) c = !0, s++;
			else if (e !== -1) {
				a++;
				break;
			}
		}
		if (t._contentTypeTextTrailing && n === e.length && (s = 0), s) {
			let i = {
				type: n === e.length || c || s < 2 ? "lineSuffix" : "hardBreakTrailing",
				start: {
					_bufferIndex: a ? o : r.start._bufferIndex + o,
					_index: r.start._index + a,
					line: r.end.line,
					column: r.end.column - s,
					offset: r.end.offset - s
				},
				end: { ...r.end }
			};
			r.end = { ...i.start }, r.start.offset === r.end.offset ? Object.assign(r, i) : (e.splice(n, 0, [
				"enter",
				i,
				t
			], [
				"exit",
				i,
				t
			]), n += 2);
		}
		n++;
	}
	return e;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark@4.0.2/node_modules/micromark/lib/constructs.js
var Nu = /* @__PURE__ */ t({
	attentionMarkers: () => Vu,
	contentInitial: () => Fu,
	disable: () => Hu,
	document: () => Pu,
	flow: () => Lu,
	flowInitial: () => Iu,
	insideSpan: () => Bu,
	string: () => Ru,
	text: () => zu
}), Pu = {
	42: $o,
	43: $o,
	45: $o,
	48: $o,
	49: $o,
	50: $o,
	51: $o,
	52: $o,
	53: $o,
	54: $o,
	55: $o,
	56: $o,
	57: $o,
	62: Fa
}, Fu = { 91: ho }, Iu = {
	[-2]: qa,
	[-1]: qa,
	32: qa
}, Lu = {
	35: xo,
	42: Zo,
	45: [ss, Zo],
	60: Eo,
	61: ss,
	95: Zo,
	96: Wa,
	126: Wa
}, Ru = {
	38: Va,
	92: za
}, zu = {
	[-5]: Yo,
	[-4]: Yo,
	[-3]: Yo,
	33: Go,
	38: Va,
	42: Da,
	60: [ja, No],
	91: qo,
	92: [yo, za],
	93: Fo,
	95: Da,
	96: Za
}, Bu = { null: [Da, Du] }, Vu = { null: [42, 95] }, Hu = { null: [] };
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark@4.0.2/node_modules/micromark/lib/create-tokenizer.js
function Uu(e, t, n) {
	let r = {
		_bufferIndex: -1,
		_index: 0,
		line: n && n.line || 1,
		column: n && n.column || 1,
		offset: n && n.offset || 0
	}, i = {}, a = [], o = [], s = [], c = {
		attempt: C(x),
		check: C(S),
		consume: v,
		enter: y,
		exit: b,
		interrupt: C(S, { interrupt: !0 })
	}, l = {
		code: null,
		containerState: {},
		defineSkip: h,
		events: [],
		now: m,
		parser: e,
		previous: null,
		sliceSerialize: f,
		sliceStream: p,
		write: d
	}, u = t.tokenize.call(l, c);
	return t.resolveAll && a.push(t), l;
	function d(e) {
		return o = I(o, e), g(), o[o.length - 1] === null ? (w(t, 0), l.events = Ki(a, l.events, l), l.events) : [];
	}
	function f(e, t) {
		return Gu(p(e), t);
	}
	function p(e) {
		return Wu(o, e);
	}
	function m() {
		let { _bufferIndex: e, _index: t, line: n, column: i, offset: a } = r;
		return {
			_bufferIndex: e,
			_index: t,
			line: n,
			column: i,
			offset: a
		};
	}
	function h(e) {
		i[e.line] = e.column, E();
	}
	function g() {
		let e;
		for (; r._index < o.length;) {
			let t = o[r._index];
			if (typeof t == "string") for (e = r._index, r._bufferIndex < 0 && (r._bufferIndex = 0); r._index === e && r._bufferIndex < t.length;) _(t.charCodeAt(r._bufferIndex));
			else _(t);
		}
	}
	function _(e) {
		u = u(e);
	}
	function v(e) {
		M(e) ? (r.line++, r.column = 1, r.offset += e === -3 ? 2 : 1, E()) : e !== -1 && (r.column++, r.offset++), r._bufferIndex < 0 ? r._index++ : (r._bufferIndex++, r._bufferIndex === o[r._index].length && (r._bufferIndex = -1, r._index++)), l.previous = e;
	}
	function y(e, t) {
		let n = t || {};
		return n.type = e, n.start = m(), l.events.push([
			"enter",
			n,
			l
		]), s.push(n), n;
	}
	function b(e) {
		let t = s.pop();
		return t.end = m(), l.events.push([
			"exit",
			t,
			l
		]), t;
	}
	function x(e, t) {
		w(e, t.from);
	}
	function S(e, t) {
		t.restore();
	}
	function C(e, t) {
		return n;
		function n(n, r, i) {
			let a, o, s, u;
			return Array.isArray(n) ? f(n) : "tokenize" in n ? f([n]) : d(n);
			function d(e) {
				return t;
				function t(t) {
					let n = t !== null && e[t], r = t !== null && e.null;
					return f([...Array.isArray(n) ? n : n ? [n] : [], ...Array.isArray(r) ? r : r ? [r] : []])(t);
				}
			}
			function f(e) {
				return a = e, o = 0, e.length === 0 ? i : p(e[o]);
			}
			function p(e) {
				return n;
				function n(n) {
					return u = T(), s = e, e.partial || (l.currentConstruct = e), e.name && l.parser.constructs.disable.null.includes(e.name) ? h(n) : e.tokenize.call(t ? Object.assign(Object.create(l), t) : l, c, m, h)(n);
				}
			}
			function m(t) {
				return e(s, u), r;
			}
			function h(e) {
				return u.restore(), ++o < a.length ? p(a[o]) : i;
			}
		}
	}
	function w(e, t) {
		e.resolveAll && !a.includes(e) && a.push(e), e.resolve && F(l.events, t, l.events.length - t, e.resolve(l.events.slice(t), l)), e.resolveTo && (l.events = e.resolveTo(l.events, l));
	}
	function T() {
		let e = m(), t = l.previous, n = l.currentConstruct, i = l.events.length, a = Array.from(s);
		return {
			from: i,
			restore: o
		};
		function o() {
			r = e, l.previous = t, l.currentConstruct = n, l.events.length = i, s = a, E();
		}
	}
	function E() {
		r.line in i && r.column < 2 && (r.column = i[r.line], r.offset += i[r.line] - 1);
	}
}
function Wu(e, t) {
	let n = t.start._index, r = t.start._bufferIndex, i = t.end._index, a = t.end._bufferIndex, o;
	if (n === i) o = [e[n].slice(r, a)];
	else {
		if (o = e.slice(n, i), r > -1) {
			let e = o[0];
			typeof e == "string" ? o[0] = e.slice(r) : o.shift();
		}
		a > 0 && o.push(e[i].slice(0, a));
	}
	return o;
}
function Gu(e, t) {
	let n = -1, r = [], i;
	for (; ++n < e.length;) {
		let a = e[n], o;
		if (typeof a == "string") o = a;
		else switch (a) {
			case -5:
				o = "\r";
				break;
			case -4:
				o = "\n";
				break;
			case -3:
				o = "\r\n";
				break;
			case -2:
				o = t ? " " : "	";
				break;
			case -1:
				if (!t && i) continue;
				o = " ";
				break;
			default: o = String.fromCharCode(a);
		}
		i = a === -2, r.push(o);
	}
	return r.join("");
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark@4.0.2/node_modules/micromark/lib/parse.js
function Ku(e) {
	let t = {
		constructs: ea([Nu, ...(e || {}).extensions || []]),
		content: n(yu),
		defined: [],
		document: n(xu),
		flow: n(Tu),
		lazy: {},
		string: n(Ou),
		text: n(ku)
	};
	return t;
	function n(e) {
		return n;
		function n(n) {
			return Uu(t, e, n);
		}
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark@4.0.2/node_modules/micromark/lib/postprocess.js
function qu(e) {
	for (; !ro(e););
	return e;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/micromark@4.0.2/node_modules/micromark/lib/preprocess.js
var Ju = /[\0\t\n\r]/g;
function Yu() {
	let e = 1, t = "", n = !0, r;
	return i;
	function i(i, a, o) {
		let s = [], c, l, u, d, f;
		for (i = t + (typeof i == "string" ? i.toString() : new TextDecoder(a || void 0).decode(i)), u = 0, t = "", n &&= (i.charCodeAt(0) === 65279 && u++, void 0); u < i.length;) {
			if (Ju.lastIndex = u, c = Ju.exec(i), d = c && c.index !== void 0 ? c.index : i.length, f = i.charCodeAt(d), !c) {
				t = i.slice(u);
				break;
			}
			if (f === 10 && u === d && r) s.push(-3), r = void 0;
			else switch (r &&= (s.push(-5), void 0), u < d && (s.push(i.slice(u, d)), e += d - u), f) {
				case 0:
					s.push(65533), e++;
					break;
				case 9:
					for (l = Math.ceil(e / 4) * 4, s.push(-2); e++ < l;) s.push(-1);
					break;
				case 10:
					s.push(-4), e = 1;
					break;
				default: r = !0, e = 1;
			}
			u = d + 1;
		}
		return o && (r && s.push(-5), t && s.push(t), s.push(null)), s;
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/unist-util-stringify-position@4.0.0/node_modules/unist-util-stringify-position/lib/index.js
function Xu(e) {
	return !e || typeof e != "object" ? "" : "position" in e || "type" in e ? Qu(e.position) : "start" in e || "end" in e ? Qu(e) : "line" in e || "column" in e ? Zu(e) : "";
}
function Zu(e) {
	return $u(e && e.line) + ":" + $u(e && e.column);
}
function Qu(e) {
	return Zu(e && e.start) + "-" + Zu(e && e.end);
}
function $u(e) {
	return e && typeof e == "number" ? e : 1;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/mdast-util-from-markdown@2.0.3/node_modules/mdast-util-from-markdown/lib/index.js
var ed = {}.hasOwnProperty;
function td(e, t, n) {
	return t && typeof t == "object" && (n = t, t = void 0), nd(n)(qu(Ku(n).document().write(Yu()(e, t, !0))));
}
function nd(e) {
	let t = {
		transforms: [],
		canContainEols: [
			"emphasis",
			"fragment",
			"heading",
			"paragraph",
			"strong"
		],
		enter: {
			autolink: a(Ce),
			autolinkProtocol: T,
			autolinkEmail: T,
			atxHeading: a(xe),
			blockQuote: a(ge),
			characterEscape: T,
			characterReference: T,
			codeFenced: a(_e),
			codeFencedFenceInfo: o,
			codeFencedFenceMeta: o,
			codeIndented: a(_e, o),
			codeText: a(ve, o),
			codeTextData: T,
			data: T,
			codeFlowValue: T,
			definition: a(ye),
			definitionDestinationString: o,
			definitionLabelString: o,
			definitionTitleString: o,
			emphasis: a(be),
			hardBreakEscape: a(A),
			hardBreakTrailing: a(A),
			htmlFlow: a(j, o),
			htmlFlowData: T,
			htmlText: a(j, o),
			htmlTextData: T,
			image: a(Se),
			label: o,
			link: a(Ce),
			listItem: a(Te),
			listItemValue: f,
			listOrdered: a(we, d),
			listUnordered: a(we),
			paragraph: a(Ee),
			reference: le,
			referenceString: o,
			resourceDestinationString: o,
			resourceTitleString: o,
			setextHeading: a(xe),
			strong: a(M),
			thematicBreak: a(P)
		},
		exit: {
			atxHeading: c(),
			atxHeadingSequence: x,
			autolink: c(),
			autolinkEmail: he,
			autolinkProtocol: me,
			blockQuote: c(),
			characterEscapeValue: E,
			characterReferenceMarkerHexadecimal: de,
			characterReferenceMarkerNumeric: de,
			characterReferenceValue: fe,
			characterReference: pe,
			codeFenced: c(g),
			codeFencedFence: h,
			codeFencedFenceInfo: p,
			codeFencedFenceMeta: m,
			codeFlowValue: E,
			codeIndented: c(_),
			codeText: c(O),
			codeTextData: E,
			data: E,
			definition: c(),
			definitionDestinationString: b,
			definitionLabelString: v,
			definitionTitleString: y,
			emphasis: c(),
			hardBreakEscape: c(D),
			hardBreakTrailing: c(D),
			htmlFlow: c(te),
			htmlFlowData: E,
			htmlText: c(ne),
			htmlTextData: E,
			image: c(k),
			label: ae,
			labelText: ie,
			lineEnding: ee,
			link: c(re),
			listItem: c(),
			listOrdered: c(),
			listUnordered: c(),
			paragraph: c(),
			referenceString: ue,
			resourceDestinationString: oe,
			resourceTitleString: se,
			resource: ce,
			setextHeading: c(w),
			setextHeadingLineSequence: C,
			setextHeadingText: S,
			strong: c(),
			thematicBreak: c()
		}
	};
	id(t, (e || {}).mdastExtensions || []);
	let n = {};
	return r;
	function r(e) {
		let r = {
			type: "root",
			children: []
		}, a = {
			stack: [r],
			tokenStack: [],
			config: t,
			enter: s,
			exit: l,
			buffer: o,
			resume: u,
			data: n
		}, c = [], d = -1;
		for (; ++d < e.length;) (e[d][1].type === "listOrdered" || e[d][1].type === "listUnordered") && (e[d][0] === "enter" ? c.push(d) : d = i(e, c.pop(), d));
		for (d = -1; ++d < e.length;) {
			let n = t[e[d][0]];
			ed.call(n, e[d][1].type) && n[e[d][1].type].call(Object.assign({ sliceSerialize: e[d][2].sliceSerialize }, a), e[d][1]);
		}
		if (a.tokenStack.length > 0) {
			let e = a.tokenStack[a.tokenStack.length - 1];
			(e[1] || od).call(a, void 0, e[0]);
		}
		for (r.position = {
			start: rd(e.length > 0 ? e[0][1].start : {
				line: 1,
				column: 1,
				offset: 0
			}),
			end: rd(e.length > 0 ? e[e.length - 2][1].end : {
				line: 1,
				column: 1,
				offset: 0
			})
		}, d = -1; ++d < t.transforms.length;) r = t.transforms[d](r) || r;
		return r;
	}
	function i(e, t, n) {
		let r = t - 1, i = -1, a = !1, o, s, c, l;
		for (; ++r <= n;) {
			let t = e[r];
			switch (t[1].type) {
				case "listUnordered":
				case "listOrdered":
				case "blockQuote":
					t[0] === "enter" ? i++ : i--, l = void 0;
					break;
				case "lineEndingBlank":
					t[0] === "enter" && (o && !l && !i && !c && (c = r), l = void 0);
					break;
				case "linePrefix":
				case "listItemValue":
				case "listItemMarker":
				case "listItemPrefix":
				case "listItemPrefixWhitespace": break;
				default: l = void 0;
			}
			if (!i && t[0] === "enter" && t[1].type === "listItemPrefix" || i === -1 && t[0] === "exit" && (t[1].type === "listUnordered" || t[1].type === "listOrdered")) {
				if (o) {
					let i = r;
					for (s = void 0; i--;) {
						let t = e[i];
						if (t[1].type === "lineEnding" || t[1].type === "lineEndingBlank") {
							if (t[0] === "exit") continue;
							s && (e[s][1].type = "lineEndingBlank", a = !0), t[1].type = "lineEnding", s = i;
						} else if (t[1].type !== "linePrefix" && t[1].type !== "blockQuotePrefix" && t[1].type !== "blockQuotePrefixWhitespace" && t[1].type !== "blockQuoteMarker" && t[1].type !== "listItemIndent") break;
					}
					c && (!s || c < s) && (o._spread = !0), o.end = Object.assign({}, s ? e[s][1].start : t[1].end), e.splice(s || r, 0, [
						"exit",
						o,
						t[2]
					]), r++, n++;
				}
				if (t[1].type === "listItemPrefix") {
					let i = {
						type: "listItem",
						_spread: !1,
						start: Object.assign({}, t[1].start),
						end: void 0
					};
					o = i, e.splice(r, 0, [
						"enter",
						i,
						t[2]
					]), r++, n++, c = void 0, l = !0;
				}
			}
		}
		return e[t][1]._spread = a, n;
	}
	function a(e, t) {
		return n;
		function n(n) {
			s.call(this, e(n), n), t && t.call(this, n);
		}
	}
	function o() {
		this.stack.push({
			type: "fragment",
			children: []
		});
	}
	function s(e, t, n) {
		this.stack[this.stack.length - 1].children.push(e), this.stack.push(e), this.tokenStack.push([t, n || void 0]), e.position = {
			start: rd(t.start),
			end: void 0
		};
	}
	function c(e) {
		return t;
		function t(t) {
			e && e.call(this, t), l.call(this, t);
		}
	}
	function l(e, t) {
		let n = this.stack.pop(), r = this.tokenStack.pop();
		if (r) r[0].type !== e.type && (t ? t.call(this, e, r[0]) : (r[1] || od).call(this, e, r[0]));
		else throw Error("Cannot close `" + e.type + "` (" + Xu({
			start: e.start,
			end: e.end
		}) + "): it’s not open");
		n.position.end = rd(e.end);
	}
	function u() {
		return Dn(this.stack.pop());
	}
	function d() {
		this.data.expectingFirstListItemValue = !0;
	}
	function f(e) {
		if (this.data.expectingFirstListItemValue) {
			let t = this.stack[this.stack.length - 2];
			t.start = Number.parseInt(this.sliceSerialize(e), 10), this.data.expectingFirstListItemValue = void 0;
		}
	}
	function p() {
		let e = this.resume(), t = this.stack[this.stack.length - 1];
		t.lang = e;
	}
	function m() {
		let e = this.resume(), t = this.stack[this.stack.length - 1];
		t.meta = e;
	}
	function h() {
		this.data.flowCodeInside || (this.buffer(), this.data.flowCodeInside = !0);
	}
	function g() {
		let e = this.resume(), t = this.stack[this.stack.length - 1];
		t.value = e.replace(/^(\r?\n|\r)|(\r?\n|\r)$/g, ""), this.data.flowCodeInside = void 0;
	}
	function _() {
		let e = this.resume(), t = this.stack[this.stack.length - 1];
		t.value = e.replace(/(\r?\n|\r)$/g, "");
	}
	function v(e) {
		let t = this.resume(), n = this.stack[this.stack.length - 1];
		n.label = t, n.identifier = Ot(this.sliceSerialize(e)).toLowerCase();
	}
	function y() {
		let e = this.resume(), t = this.stack[this.stack.length - 1];
		t.title = e;
	}
	function b() {
		let e = this.resume(), t = this.stack[this.stack.length - 1];
		t.url = e;
	}
	function x(e) {
		let t = this.stack[this.stack.length - 1];
		t.depth ||= this.sliceSerialize(e).length;
	}
	function S() {
		this.data.setextHeadingSlurpLineEnding = !0;
	}
	function C(e) {
		let t = this.stack[this.stack.length - 1];
		t.depth = this.sliceSerialize(e).codePointAt(0) === 61 ? 1 : 2;
	}
	function w() {
		this.data.setextHeadingSlurpLineEnding = void 0;
	}
	function T(e) {
		let t = this.stack[this.stack.length - 1].children, n = t[t.length - 1];
		(!n || n.type !== "text") && (n = N(), n.position = {
			start: rd(e.start),
			end: void 0
		}, t.push(n)), this.stack.push(n);
	}
	function E(e) {
		let t = this.stack.pop();
		t.value += this.sliceSerialize(e), t.position.end = rd(e.end);
	}
	function ee(e) {
		let n = this.stack[this.stack.length - 1];
		if (this.data.atHardBreak) {
			let t = n.children[n.children.length - 1];
			t.position.end = rd(e.end), this.data.atHardBreak = void 0;
			return;
		}
		!this.data.setextHeadingSlurpLineEnding && t.canContainEols.includes(n.type) && (T.call(this, e), E.call(this, e));
	}
	function D() {
		this.data.atHardBreak = !0;
	}
	function te() {
		let e = this.resume(), t = this.stack[this.stack.length - 1];
		t.value = e;
	}
	function ne() {
		let e = this.resume(), t = this.stack[this.stack.length - 1];
		t.value = e;
	}
	function O() {
		let e = this.resume(), t = this.stack[this.stack.length - 1];
		t.value = e;
	}
	function re() {
		let e = this.stack[this.stack.length - 1];
		if (this.data.inReference) {
			let t = this.data.referenceType || "shortcut";
			e.type += "Reference", e.referenceType = t, delete e.url, delete e.title;
		} else delete e.identifier, delete e.label;
		this.data.referenceType = void 0;
	}
	function k() {
		let e = this.stack[this.stack.length - 1];
		if (this.data.inReference) {
			let t = this.data.referenceType || "shortcut";
			e.type += "Reference", e.referenceType = t, delete e.url, delete e.title;
		} else delete e.identifier, delete e.label;
		this.data.referenceType = void 0;
	}
	function ie(e) {
		let t = this.sliceSerialize(e), n = this.stack[this.stack.length - 2];
		n.label = _r(t), n.identifier = Ot(t).toLowerCase();
	}
	function ae() {
		let e = this.stack[this.stack.length - 1], t = this.resume(), n = this.stack[this.stack.length - 1];
		this.data.inReference = !0, n.type === "link" ? n.children = e.children : n.alt = t;
	}
	function oe() {
		let e = this.resume(), t = this.stack[this.stack.length - 1];
		t.url = e;
	}
	function se() {
		let e = this.resume(), t = this.stack[this.stack.length - 1];
		t.title = e;
	}
	function ce() {
		this.data.inReference = void 0;
	}
	function le() {
		this.data.referenceType = "collapsed";
	}
	function ue(e) {
		let t = this.resume(), n = this.stack[this.stack.length - 1];
		n.label = t, n.identifier = Ot(this.sliceSerialize(e)).toLowerCase(), this.data.referenceType = "full";
	}
	function de(e) {
		this.data.characterReferenceType = e.type;
	}
	function fe(e) {
		let t = this.sliceSerialize(e), n = this.data.characterReferenceType, r;
		n ? (r = hr(t, n === "characterReferenceMarkerNumeric" ? 10 : 16), this.data.characterReferenceType = void 0) : r = mr(t);
		let i = this.stack[this.stack.length - 1];
		i.value += r;
	}
	function pe(e) {
		let t = this.stack.pop();
		t.position.end = rd(e.end);
	}
	function me(e) {
		E.call(this, e);
		let t = this.stack[this.stack.length - 1];
		t.url = this.sliceSerialize(e);
	}
	function he(e) {
		E.call(this, e);
		let t = this.stack[this.stack.length - 1];
		t.url = "mailto:" + this.sliceSerialize(e);
	}
	function ge() {
		return {
			type: "blockquote",
			children: []
		};
	}
	function _e() {
		return {
			type: "code",
			lang: null,
			meta: null,
			value: ""
		};
	}
	function ve() {
		return {
			type: "inlineCode",
			value: ""
		};
	}
	function ye() {
		return {
			type: "definition",
			identifier: "",
			label: null,
			title: null,
			url: ""
		};
	}
	function be() {
		return {
			type: "emphasis",
			children: []
		};
	}
	function xe() {
		return {
			type: "heading",
			depth: 0,
			children: []
		};
	}
	function A() {
		return { type: "break" };
	}
	function j() {
		return {
			type: "html",
			value: ""
		};
	}
	function Se() {
		return {
			type: "image",
			title: null,
			url: "",
			alt: null
		};
	}
	function Ce() {
		return {
			type: "link",
			title: null,
			url: "",
			children: []
		};
	}
	function we(e) {
		return {
			type: "list",
			ordered: e.type === "listOrdered",
			start: null,
			spread: e._spread,
			children: []
		};
	}
	function Te(e) {
		return {
			type: "listItem",
			spread: e._spread,
			checked: null,
			children: []
		};
	}
	function Ee() {
		return {
			type: "paragraph",
			children: []
		};
	}
	function M() {
		return {
			type: "strong",
			children: []
		};
	}
	function N() {
		return {
			type: "text",
			value: ""
		};
	}
	function P() {
		return { type: "thematicBreak" };
	}
}
function rd(e) {
	return {
		line: e.line,
		column: e.column,
		offset: e.offset
	};
}
function id(e, t) {
	let n = -1;
	for (; ++n < t.length;) {
		let r = t[n];
		Array.isArray(r) ? id(e, r) : ad(e, r);
	}
}
function ad(e, t) {
	let n;
	for (n in t) if (ed.call(t, n)) switch (n) {
		case "canContainEols": {
			let r = t[n];
			r && e[n].push(...r);
			break;
		}
		case "transforms": {
			let r = t[n];
			r && e[n].push(...r);
			break;
		}
		case "enter":
		case "exit": {
			let r = t[n];
			r && Object.assign(e[n], r);
			break;
		}
	}
}
function od(e, t) {
	throw Error(e ? "Cannot close `" + e.type + "` (" + Xu({
		start: e.start,
		end: e.end
	}) + "): a different token (`" + t.type + "`, " + Xu({
		start: t.start,
		end: t.end
	}) + ") is open" : "Cannot close document, a token (`" + t.type + "`, " + Xu({
		start: t.start,
		end: t.end
	}) + ") is still open");
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@markmend+ast@1.1.0+e7d1d379cb9eb879/node_modules/@markmend/ast/dist/index.mjs
var sd = {
	gfm: () => Ns(),
	math: (e) => Vs({ singleDollarTextMath: e.mdastOptions?.singleDollarTextMath === !0 }),
	frontmatter: () => Le(),
	cjkFriendlyExtension: () => Zi(),
	gfmStrikethroughCjkFriendly: () => Qi()
}, cd = {
	gfmFromMarkdown: () => Zr(),
	mathFromMarkdown: () => $r(),
	frontmatterFromMarkdown: () => He()
}, ld = {
	gfmToMarkdown: () => Qr(),
	mathToMarkdown: () => ei(),
	frontmatterToMarkdown: () => Ke()
}, ud = class extends Map {
	#e = 0;
	#t = /* @__PURE__ */ new Map();
	#n = /* @__PURE__ */ new Map();
	#r;
	#i;
	#a;
	constructor(e = {}) {
		if (super(), !(e.maxSize && e.maxSize > 0)) throw TypeError("`maxSize` must be a number greater than 0");
		if (typeof e.maxAge == "number" && e.maxAge === 0) throw TypeError("`maxAge` must be a number greater than 0");
		this.#r = e.maxSize, this.#i = e.maxAge || Infinity, this.#a = e.onEviction;
	}
	get __oldCache() {
		return this.#n;
	}
	#o(e) {
		if (typeof this.#a == "function") for (let [t, n] of e) this.#a(t, n.value);
	}
	#s(e, t) {
		return typeof t.expiry == "number" && t.expiry <= Date.now() && (typeof this.#a == "function" && this.#a(e, t.value), this.delete(e));
	}
	#c(e, t) {
		if (this.#s(e, t) === !1) return t.value;
	}
	#l(e, t) {
		return t.expiry ? this.#c(e, t) : t.value;
	}
	#u(e, t) {
		let n = t.get(e);
		return this.#l(e, n);
	}
	#d(e, t) {
		this.#t.set(e, t), this.#e++, this.#e >= this.#r && (this.#e = 0, this.#o(this.#n), this.#n = this.#t, this.#t = /* @__PURE__ */ new Map());
	}
	#f(e, t) {
		this.#n.delete(e), this.#d(e, t);
	}
	*#p() {
		for (let e of this.#n) {
			let [t, n] = e;
			this.#t.has(t) || this.#s(t, n) === !1 && (yield e);
		}
		for (let e of this.#t) {
			let [t, n] = e;
			this.#s(t, n) === !1 && (yield e);
		}
	}
	get(e) {
		if (this.#t.has(e)) {
			let t = this.#t.get(e);
			return this.#l(e, t);
		}
		if (this.#n.has(e)) {
			let t = this.#n.get(e);
			if (this.#s(e, t) === !1) return this.#f(e, t), t.value;
		}
	}
	set(e, t, { maxAge: n = this.#i } = {}) {
		let r = typeof n == "number" && n !== Infinity ? Date.now() + n : void 0;
		return this.#t.has(e) ? this.#t.set(e, {
			value: t,
			expiry: r
		}) : this.#d(e, {
			value: t,
			expiry: r
		}), this;
	}
	has(e) {
		return this.#t.has(e) ? !this.#s(e, this.#t.get(e)) : this.#n.has(e) ? !this.#s(e, this.#n.get(e)) : !1;
	}
	peek(e) {
		if (this.#t.has(e)) return this.#u(e, this.#t);
		if (this.#n.has(e)) return this.#u(e, this.#n);
	}
	expiresIn(e) {
		let t = this.#t.get(e) ?? this.#n.get(e);
		if (t) return t.expiry ? t.expiry - Date.now() : Infinity;
	}
	delete(e) {
		let t = this.#t.delete(e);
		return t && this.#e--, this.#n.delete(e) || t;
	}
	clear() {
		this.#t.clear(), this.#n.clear(), this.#e = 0;
	}
	resize(e) {
		if (!(e && e > 0)) throw TypeError("`maxSize` must be a number greater than 0");
		let t = [...this.#p()], n = t.length - e;
		n < 0 ? (this.#t = new Map(t), this.#n = /* @__PURE__ */ new Map(), this.#e = t.length) : (n > 0 && this.#o(t.slice(0, n)), this.#n = new Map(t.slice(n)), this.#t = /* @__PURE__ */ new Map(), this.#e = 0), this.#r = e;
	}
	evict(e = 1) {
		let t = Number(e);
		if (!t || t <= 0) return;
		let n = [...this.#p()], r = Math.trunc(Math.min(t, Math.max(n.length - 1, 0)));
		r <= 0 || (this.#o(n.slice(0, r)), this.#n = new Map(n.slice(r)), this.#t = /* @__PURE__ */ new Map(), this.#e = 0);
	}
	*keys() {
		for (let [e] of this) yield e;
	}
	*values() {
		for (let [, e] of this) yield e;
	}
	*[Symbol.iterator]() {
		for (let e of this.#t) {
			let [t, n] = e;
			this.#s(t, n) === !1 && (yield [t, n.value]);
		}
		for (let e of this.#n) {
			let [t, n] = e;
			this.#t.has(t) || this.#s(t, n) === !1 && (yield [t, n.value]);
		}
	}
	*entriesDescending() {
		let e = [...this.#t];
		for (let t = e.length - 1; t >= 0; --t) {
			let [n, r] = e[t];
			this.#s(n, r) === !1 && (yield [n, r.value]);
		}
		e = [...this.#n];
		for (let t = e.length - 1; t >= 0; --t) {
			let [n, r] = e[t];
			this.#t.has(n) || this.#s(n, r) === !1 && (yield [n, r.value]);
		}
	}
	*entriesAscending() {
		for (let [e, t] of this.#p()) yield [e, t.value];
	}
	get size() {
		if (!this.#e) return this.#n.size;
		let e = 0;
		for (let t of this.#n.keys()) this.#t.has(t) || e++;
		return Math.min(this.#e + e, this.#r);
	}
	get maxSize() {
		return this.#r;
	}
	get maxAge() {
		return this.#i;
	}
	entries() {
		return this.entriesAscending();
	}
	forEach(e, t = this) {
		for (let [n, r] of this.entriesAscending()) e.call(t, r, n, this);
	}
	get [Symbol.toStringTag]() {
		return "QuickLRU";
	}
	toString() {
		return `QuickLRU(${this.size}/${this.maxSize})`;
	}
	[Symbol.for("nodejs.util.inspect.custom")]() {
		return this.toString();
	}
}, dd = "children";
function fd(e = {}) {
	let { childrenKey: t = dd } = e;
	return {
		childrenKey: t,
		getChildrenKey(e, t) {
			return typeof this.childrenKey == "function" ? this.childrenKey(e, t) : this.childrenKey;
		},
		getChildren(e, t) {
			return e[this.getChildrenKey(e, t)] || [];
		},
		hasChildren(e, t) {
			let n = this.getChildren(e, t);
			return Array.isArray(n) && n.length > 0;
		}
	};
}
function pd(e, t, n) {
	let r = [], i = (e, a = [], o = 0) => {
		e.forEach((e, s) => {
			let c = {
				depth: o,
				index: s,
				parents: a
			};
			r.push(t(e, c)), n.hasChildren(e, c) && i(n.getChildren(e, c), [...a, e], o + 1);
		});
	};
	return i(e), r;
}
function md(e, t, n) {
	let r = [], i = (e, a = [], o = 0) => {
		e.forEach((e, s) => {
			let c = {
				depth: o,
				index: s,
				parents: a
			};
			n.hasChildren(e, c) && i(n.getChildren(e, c), [...a, e], o + 1), r.push(t(e, c));
		});
	};
	return i(e), r;
}
function hd(e, t, n) {
	let r = [], i = e.map((e, t) => [
		e,
		t,
		[],
		0
	]);
	for (; i.length;) {
		let [e, a, o, s] = i.shift(), c = {
			depth: s,
			index: a,
			parents: o
		};
		r.push(t(e, c)), n.hasChildren(e, c) && n.getChildren(e, c).forEach((t, n) => {
			i.push([
				t,
				n,
				[...o, e],
				s + 1
			]);
		});
	}
	return r;
}
function gd(e, t, n = {}) {
	let { strategy: r = "pre" } = n, i = fd(n), a = (e, n) => t(e, n) ? e : null;
	switch (r) {
		case "post": return md(e, a, i).filter(Boolean);
		case "breadth": return hd(e, a, i).filter(Boolean);
		default: return pd(e, a, i).filter(Boolean);
	}
}
function _d(e, t, n = {}) {
	let r = fd(n), i = (e, n = [], a = 0) => {
		let o = [];
		for (let s = 0; s < e.length; s++) {
			let c = e[s], l = {
				depth: a,
				index: s,
				parents: n
			};
			if (t(c, l)) {
				let e = { ...c };
				if (r.hasChildren(c, l)) {
					let t = i(r.getChildren(c, l), [...n, c], a + 1), o = r.getChildrenKey(c, l);
					t.length > 0 ? e[o] = t : delete e[o];
				}
				o.push(e);
			}
		}
		return o;
	};
	return i(e);
}
function vd(e) {
	let t = gd(e.children, (e) => e.type === "footnoteDefinition"), n = _d(e.children, (e) => e.type !== "footnoteDefinition");
	return {
		...e,
		children: [...n, ...t]
	};
}
function yd(e) {
	let { children: t, position: n, ...r } = e;
	return t ? {
		...r,
		children: t.map((e) => yd(e))
	} : r;
}
function bd(e) {
	return yd(vd(e));
}
function xd(e) {
	return e;
}
function Sd(e, t, n, r) {
	let i = [];
	for (let r in e) {
		let a = n?.[r];
		if (a === !1) continue;
		let o = typeof a == "function" ? a : e[r];
		if (!o || typeof o == "boolean") continue;
		let s = o(t);
		Array.isArray(s) ? i.push(...s) : i.push(s);
	}
	return r?.length && i.push(...r), i;
}
function Cd(e) {
	for (let t = e.length - 1; t >= 0; t--) {
		let n = e[t], r = n;
		if (r.children && r.children.length > 0) {
			let e = Cd(r.children);
			if (e) return e;
			continue;
		}
		return n ?? null;
	}
	return null;
}
var wd = /^[\p{L}\p{N}\p{M} \t,.'!?-]+$/u, Td = /^[*_~]+$/, Ed = /* @__PURE__ */ new Set([
	"delete",
	"emphasis",
	"strong"
]), Dd = /^(?: {0,3}(?:#{1,6}[ \t]|>[ \t]?|(?:[-+*]|\d+[.)])(?:[ \t]+|$))| {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$)/, Od = /^```[^`\n]*\n/, kd = "\n```";
function Ad(e) {
	if (Dd.test(e)) return !1;
	let t = e.slice(Math.max(e.lastIndexOf(" "), e.lastIndexOf("	"), e.lastIndexOf("\n")) + 1);
	return !t.includes("@") && !t.includes("/") && !/www\./i.test(t);
}
function jd(e) {
	let t = e.mdastOptions?.builtin;
	return !!(e.normalize || e.preprocess || e.preprocessSteps && Object.keys(e.preprocessSteps).length > 0 || e.parseMarkdownIntoBlocks || e.postnormalize || e.postprocess || e.mdastOptions?.from?.length || e.mdastOptions?.micromark?.length || t?.from && Object.values(t.from).some((e) => typeof e == "function") || t?.micromark && Object.values(t.micromark).some((e) => typeof e == "function"));
}
function Md(e, t) {
	if (e.type === "text") {
		let { loading: n, ...r } = e;
		return {
			...r,
			value: e.value + t
		};
	}
	if (!Ed.has(e.type) || !("children" in e) || !e.children.length) return;
	let n = e.children, r = n.length - 1, i = n[r], a = Md(i, t);
	if (!a) return;
	let o = n.slice();
	return o[r] = a, {
		...e,
		children: o
	};
}
var Nd = class {
	mode = "streaming";
	normalizedContent = "";
	blocks = [];
	hasSegmentedBlocks = !1;
	contents = [];
	asts = [];
	astCache = new ud({ maxSize: 100 });
	micromarkExtensions = [];
	fromMdastExtensions = [];
	toMdastExtensions = [];
	options;
	processor;
	useAppendFastPaths;
	constructor(e) {
		this.mode = e.mode, this.options = e, this.processor = new vu(e), this.useAppendFastPaths = !jd(e);
		let t = { mdastOptions: e.mdastOptions };
		this.micromarkExtensions = Sd(sd, t, e.mdastOptions?.builtin?.micromark), this.fromMdastExtensions = Sd(cd, t, e.mdastOptions?.builtin?.from), this.toMdastExtensions = Sd(ld, t, e.mdastOptions?.builtin?.to);
	}
	updateMode(e) {
		this.mode !== e && (this.mode = e, this.syncAstsLoadingState());
	}
	syncAstsLoadingState() {
		if (!this.asts.length) return;
		let e = (t) => {
			for (let n of t) {
				n.loading &&= !1;
				let t = n;
				t.children && t.children.length > 0 && e(t.children);
			}
		};
		for (let t of this.asts) e(t.children);
		if (this.mode !== "streaming") return;
		let t = this.asts.at(-1);
		if (!t) return;
		let n = Cd(t.children);
		n?.type === "text" && (n.loading = !0);
	}
	parseStreamingBlocks(e) {
		if (this.options.parseMarkdownIntoBlocks || !this.hasSegmentedBlocks || !this.blocks.length || !e.startsWith(this.normalizedContent) || e.includes("[^")) return this.processor.parseMarkdownIntoBlocks(e);
		if (e === this.normalizedContent) return this.blocks;
		let t = this.blocks.length - 1;
		for (; t > 0 && !this.blocks[t].trim();) --t;
		let n = this.blocks.slice(0, t), r = 0;
		for (let e of n) r += e.length;
		let i = this.processor.parseMarkdownIntoBlocks(e.slice(r));
		return [...n, ...i];
	}
	update(e) {
		e = this.processor.normalize(e);
		let t, n;
		this.mode === "static" && this.contents.length <= 1 ? (t = [e], n = !1) : this.mode === "streaming" ? (t = this.parseStreamingBlocks(e), n = !0) : this.hasSegmentedBlocks && e === this.normalizedContent ? (t = this.blocks, n = !0) : (t = this.processor.parseMarkdownIntoBlocks(e), n = !0);
		let r = [], i = [], a = (e, t, n) => {
			let r = this.updateAstLoading(e, t);
			return n ? this.markLastTextNodeLoading(r) : r;
		};
		for (let e = 0; e < t.length; e++) {
			let n = e === t.length - 1, o = t[e];
			n && (o = this.mode === "streaming" ? this.processor.preprocess(o, { singleDollarTextMath: this.options.mdastOptions?.singleDollarTextMath ?? !1 }) : o), i.push(o);
			let s = n && t[e] !== o, c = n && this.mode === "streaming", l = this.contents[e], u = this.asts[e];
			if (u && l === o) {
				r.push(a(u, s, c));
				continue;
			}
			if (this.astCache.has(o)) {
				let e = this.astCache.get(o);
				r.push(a(e, s, c));
				continue;
			}
			let d = {
				content: o,
				previousAst: u,
				previousContent: l,
				previousSource: this.blocks[e],
				source: t[e]
			}, f = this.tryAppendCodeAst(d) ?? this.tryAppendTextAst(d) ?? this.markdownToAst(o);
			this.astCache.set(o, f), r.push(a(f, s, c));
		}
		this.asts = r, this.contents = i, this.blocks = t, this.normalizedContent = e, this.hasSegmentedBlocks = n;
	}
	tryAppendCodeAst(e) {
		if (!this.useAppendFastPaths || this.mode !== "streaming") return;
		let { content: t, previousAst: n, previousContent: r, previousSource: i, source: a } = e;
		if (!n || r === void 0 || i === void 0 || !a.startsWith(i) || a.length === i.length || !Od.test(i)) return;
		let o = r.slice(i.length);
		if (o !== kd || t !== `${a}${o}` || n.children.length !== 1) return;
		let s = n.children[0];
		if (s?.type !== "code") return;
		let c = a.slice(i.length), { loading: l, ...u } = s;
		return {
			...n,
			children: [{
				...u,
				value: s.value + c
			}]
		};
	}
	tryAppendTextAst(e) {
		if (!this.useAppendFastPaths || this.mode !== "streaming") return;
		let { content: t, previousAst: n, previousContent: r, previousSource: i, source: a } = e;
		if (!n || r === void 0 || i === void 0 || !a.startsWith(i) || a.length === i.length) return;
		let o = a.slice(i.length);
		if (!wd.test(o) || !Ad(a) || !r.startsWith(i)) return;
		let s = r.slice(i.length);
		if (t !== `${a}${s}` || s && !Td.test(s) || n.children.length !== 1) return;
		let c = n.children[0];
		if (c?.type !== "paragraph" || !c.children.length) return;
		let l = c.children.length - 1, u = c.children[l];
		if (s) {
			if (!Ed.has(u.type)) return;
		} else if (u.type !== "text") return;
		let d = Md(u, o);
		if (!d) return;
		let f = c.children.slice();
		return f[l] = d, {
			...n,
			children: [{
				...c,
				children: f
			}]
		};
	}
	updateAstLoading(e, t) {
		t &&= this.mode === "streaming";
		let n = Cd(e.children);
		return !n || !!n.loading === t ? e : this.updateNodeLoading(e, n, t);
	}
	markLastTextNodeLoading(e) {
		if (this.mode !== "streaming") return e;
		let t = Cd(e.children);
		return !t || t.type !== "text" || t.loading ? e : this.updateNodeLoading(e, t, !0);
	}
	updateNodeLoading(e, t, n) {
		let r = (e) => {
			if (e === t) return !!e.loading === n ? [e, !1] : [{
				...e,
				loading: n
			}, !0];
			let i = e.children;
			if (!i || !i.length) return [e, !1];
			let a = !1, o = Array.from({ length: i.length });
			for (let e = 0; e < i.length; e++) {
				let t = i[e], [n, s] = r(t);
				o[e] = n, a ||= s;
			}
			return a ? [{
				...e,
				children: o
			}, !0] : [e, !1];
		}, i = !1, a = Array.from({ length: e.children.length });
		for (let t = 0; t < e.children.length; t++) {
			let n = e.children[t], [o, s] = r(n);
			a[t] = o, i ||= s;
		}
		return i ? {
			...e,
			children: a
		} : e;
	}
	parseMarkdown(e) {
		return !e || (this.update(e), !this.asts.length) ? {
			contents: [],
			asts: []
		} : {
			contents: this.contents,
			asts: this.asts
		};
	}
	markdownToAst(e) {
		let t = td(e, {
			extensions: this.micromarkExtensions,
			mdastExtensions: this.fromMdastExtensions
		}), n = (this.options.postnormalize ?? bd)(t), r = this.options.postprocess ?? xd;
		return this.mode === "streaming" ? r(n) : n;
	}
	astToMarkdown(e) {
		return e = e.type === "root" ? e : {
			type: "root",
			children: [e]
		}, Ar(e, { extensions: this.toMdastExtensions });
	}
	hasLoadingNode(e) {
		if (e = e || this.asts.at(-1)?.children || [], !e.length) return !1;
		for (let t = e.length - 1; t >= 0; t--) {
			let n = e[t];
			if (n?.loading) return !0;
			let r = n;
			if (r.children && r.children.length > 0 && this.hasLoadingNode(r.children)) return !0;
		}
		return !1;
	}
}, Pd = {}, Fd = {
	"1c-query": "1cq",
	"1c": "1c",
	abap: "abap",
	"actionscript-3": "as",
	ada: "ada",
	adoc: "adoc",
	"angular-html": "html",
	"angular-ts": "ts",
	apache: "conf",
	apex: "cls",
	apl: "apl",
	applescript: "applescript",
	ara: "ara",
	asciidoc: "adoc",
	asm: "asm",
	astro: "astro",
	awk: "awk",
	ballerina: "bal",
	bash: "sh",
	bat: "bat",
	batch: "bat",
	be: "be",
	beancount: "beancount",
	berry: "berry",
	bibtex: "bib",
	bicep: "bicep",
	blade: "blade.php",
	bsl: "bsl",
	c: "c",
	"c#": "cs",
	"c++": "cpp",
	cadence: "cdc",
	cairo: "cairo",
	cdc: "cdc",
	clarity: "clar",
	clj: "clj",
	clojure: "clj",
	"closure-templates": "soy",
	cmake: "cmake",
	cmd: "cmd",
	cobol: "cob",
	codeowners: "CODEOWNERS",
	codeql: "ql",
	coffee: "coffee",
	coffeescript: "coffee",
	"common-lisp": "lisp",
	console: "sh",
	coq: "v",
	cpp: "cpp",
	cql: "cql",
	crystal: "cr",
	cs: "cs",
	csharp: "cs",
	css: "css",
	csv: "csv",
	cue: "cue",
	cypher: "cql",
	d: "d",
	dart: "dart",
	dax: "dax",
	desktop: "desktop",
	diff: "diff",
	docker: "dockerfile",
	dockerfile: "dockerfile",
	dotenv: "env",
	"dream-maker": "dm",
	edge: "edge",
	elisp: "el",
	elixir: "ex",
	elm: "elm",
	"emacs-lisp": "el",
	erb: "erb",
	erl: "erl",
	erlang: "erl",
	f: "f",
	"f#": "fs",
	f03: "f03",
	f08: "f08",
	f18: "f18",
	f77: "f77",
	f90: "f90",
	f95: "f95",
	fennel: "fnl",
	fish: "fish",
	fluent: "ftl",
	for: "for",
	"fortran-fixed-form": "f",
	"fortran-free-form": "f90",
	fs: "fs",
	fsharp: "fs",
	fsl: "fsl",
	ftl: "ftl",
	gdresource: "tres",
	gdscript: "gd",
	gdshader: "gdshader",
	genie: "gs",
	gherkin: "feature",
	"git-commit": "gitcommit",
	"git-rebase": "gitrebase",
	gjs: "js",
	gleam: "gleam",
	"glimmer-js": "js",
	"glimmer-ts": "ts",
	glsl: "glsl",
	gnuplot: "plt",
	go: "go",
	gql: "gql",
	graphql: "graphql",
	groovy: "groovy",
	gts: "gts",
	hack: "hack",
	haml: "haml",
	handlebars: "hbs",
	haskell: "hs",
	haxe: "hx",
	hbs: "hbs",
	hcl: "hcl",
	hjson: "hjson",
	hlsl: "hlsl",
	hs: "hs",
	"html-derivative": "html",
	html: "html",
	http: "http",
	hxml: "hxml",
	hy: "hy",
	imba: "imba",
	ini: "ini",
	jade: "jade",
	java: "java",
	javascript: "js",
	jinja: "jinja",
	jison: "jison",
	jl: "jl",
	js: "js",
	json: "json",
	json5: "json5",
	jsonc: "jsonc",
	jsonl: "jsonl",
	jsonnet: "jsonnet",
	jssm: "jssm",
	jsx: "jsx",
	julia: "jl",
	kotlin: "kt",
	kql: "kql",
	kt: "kt",
	kts: "kts",
	kusto: "kql",
	latex: "tex",
	lean: "lean",
	lean4: "lean",
	less: "less",
	liquid: "liquid",
	lisp: "lisp",
	lit: "lit",
	llvm: "ll",
	log: "log",
	logo: "logo",
	lua: "lua",
	luau: "luau",
	make: "mak",
	makefile: "mak",
	markdown: "md",
	marko: "marko",
	matlab: "m",
	md: "md",
	mdc: "mdc",
	mdx: "mdx",
	mediawiki: "wiki",
	mermaid: "mmd",
	mips: "s",
	mipsasm: "s",
	mmd: "mmd",
	mojo: "mojo",
	move: "move",
	nar: "nar",
	narrat: "narrat",
	nextflow: "nf",
	nf: "nf",
	nginx: "conf",
	nim: "nim",
	nix: "nix",
	nu: "nu",
	nushell: "nu",
	objc: "m",
	"objective-c": "m",
	"objective-cpp": "mm",
	ocaml: "ml",
	pascal: "pas",
	perl: "pl",
	perl6: "p6",
	php: "php",
	plsql: "pls",
	po: "po",
	polar: "polar",
	postcss: "pcss",
	pot: "pot",
	potx: "potx",
	powerquery: "pq",
	powershell: "ps1",
	prisma: "prisma",
	prolog: "pl",
	properties: "properties",
	proto: "proto",
	protobuf: "proto",
	ps: "ps",
	ps1: "ps1",
	pug: "pug",
	puppet: "pp",
	purescript: "purs",
	py: "py",
	python: "py",
	ql: "ql",
	qml: "qml",
	qmldir: "qmldir",
	qss: "qss",
	r: "r",
	racket: "rkt",
	raku: "raku",
	razor: "cshtml",
	rb: "rb",
	reg: "reg",
	regex: "regex",
	regexp: "regexp",
	rel: "rel",
	riscv: "s",
	rs: "rs",
	rst: "rst",
	ruby: "rb",
	rust: "rs",
	sas: "sas",
	sass: "sass",
	scala: "scala",
	scheme: "scm",
	scss: "scss",
	sdbl: "sdbl",
	sh: "sh",
	shader: "shader",
	shaderlab: "shader",
	shell: "sh",
	shellscript: "sh",
	shellsession: "sh",
	smalltalk: "st",
	solidity: "sol",
	soy: "soy",
	sparql: "rq",
	spl: "spl",
	splunk: "spl",
	sql: "sql",
	"ssh-config": "config",
	stata: "do",
	styl: "styl",
	stylus: "styl",
	svelte: "svelte",
	swift: "swift",
	"system-verilog": "sv",
	systemd: "service",
	talon: "talon",
	talonscript: "talon",
	tasl: "tasl",
	tcl: "tcl",
	templ: "templ",
	terraform: "tf",
	tex: "tex",
	tf: "tf",
	tfvars: "tfvars",
	toml: "toml",
	"ts-tags": "ts",
	ts: "ts",
	tsp: "tsp",
	tsv: "tsv",
	tsx: "tsx",
	turtle: "ttl",
	twig: "twig",
	typ: "typ",
	typescript: "ts",
	typespec: "tsp",
	typst: "typ",
	v: "v",
	vala: "vala",
	vb: "vb",
	verilog: "v",
	vhdl: "vhdl",
	vim: "vim",
	viml: "vim",
	vimscript: "vim",
	"vue-html": "html",
	"vue-vine": "vine",
	vue: "vue",
	vy: "vy",
	vyper: "vy",
	wasm: "wasm",
	wenyan: "wy",
	wgsl: "wgsl",
	wiki: "wiki",
	wikitext: "wiki",
	wit: "wit",
	wl: "wl",
	wolfram: "wl",
	xml: "xml",
	xsl: "xsl",
	yaml: "yaml",
	yml: "yml",
	zenscript: "zs",
	zig: "zig",
	zsh: "zsh",
	文言: "wy"
}, Id = "fade-in", Ld = "auto", Rd = "stream-markdown", zd = `${Rd}-disabled`, Bd = {
	animationDuration: "--stream-markdown-animation-duration",
	defaultTransitionDuration: "--default-transition-duration"
}, Vd = ["code", "text"], Hd = {
	block: " ▋",
	circle: " ●"
}, Ud = {
	allowedLinkPrefixes: ["*"],
	allowedImagePrefixes: ["*"],
	allowedProtocols: ["*"],
	allowDataImages: !0
}, Wd = [
	"text",
	"inlineCode",
	"inlineMath",
	"strong",
	"emphasis",
	"delete",
	"footnoteReference",
	"footnoteDefinition",
	"link",
	"linkReference"
], Gd = [
	"blockquote",
	"delete",
	"emphasis",
	"footnoteDefinition",
	"footnoteReference",
	"heading",
	"image",
	"inlineCode",
	"inlineMath",
	"link",
	"list",
	"listItem",
	"paragraph",
	"strong",
	"table",
	"text",
	"thematicBreak",
	"yaml"
], Kd = /* @__PURE__ */ "background.foreground.card.card-foreground.popover.popover-foreground.primary.primary-foreground.secondary.secondary-foreground.muted.muted-foreground.accent.accent-foreground.destructive.border.input.ring.chart-1.chart-2.chart-3.chart-4.chart-5.sidebar.sidebar-foreground.sidebar-primary.sidebar-primary-foreground.sidebar-accent.sidebar-accent-foreground.sidebar-border.sidebar-ring".split("."), qd = "en-US", Jd = ["en-US", "zh-CN"];
function Yd(e) {
	return `${Rd}-${e}`;
}
function Xd(e) {
	if (e !== void 0) return typeof e == "number" ? `${e}ms` : e;
}
function Zd(e) {
	return !Vd.includes(e);
}
function Qd(e) {
	return Wd.includes(e);
}
var $d = !1;
function z() {
	return typeof window < "u";
}
function ef() {
	return typeof window > "u";
}
function tf() {
	return ef() ? !1 : $d ? !0 : ($d = "noModule" in document.createElement("script"), $d);
}
function nf(e) {
	return Function("url", "return import(url)")(e);
}
function rf(e) {
	return e === "umd" ? "umd" : "esm";
}
function af(e) {
	return e !== !1;
}
function of(e, t) {
	return tf() || !t ? e : window[t] ?? null;
}
function sf(e, t) {
	let n = e?.language?.[t];
	return {
		...e ?? {},
		...n ?? {}
	};
}
function cf(e, t = !0) {
	return typeof e == "boolean" ? e : t;
}
function lf(e, t) {
	try {
		if (typeof e == "boolean") return e;
		let n = t.split("."), r = e;
		for (let e of n) {
			if (typeof r == "boolean") return r;
			if (typeof r != "object" || !r) return;
			r = r[e];
		}
		return r;
	} catch {
		return;
	}
}
function uf(e, t) {
	return lf(e, t) !== !1;
}
function df(e, t, n) {
	let r = lf(e, `${t}.download`);
	if (!r || typeof r != "object") return n;
	let i = r.filename;
	return typeof i == "string" && i ? i : n;
}
function ff(e) {
	return e.filter((e) => e.visible?.() ?? !0);
}
function pf(e, t, n, r) {
	let i = lf(e, `${t}.customize`);
	return ff(typeof i == "function" ? i(n, r) : n);
}
var mf = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/, hf = /\p{L}/u, gf = /* @__PURE__ */ new Set([
	"code",
	"inlineCode",
	"inlineMath",
	"math",
	"yaml"
]);
function _f(e) {
	let t, n = 0, r = 0;
	for (let i of e) {
		if (mf.test(i)) {
			t ??= "rtl", r += 1;
			continue;
		}
		hf.test(i) && (t ??= "ltr", n += 1);
	}
	return r > n ? "rtl" : n > r ? "ltr" : t ?? "ltr";
}
function vf(e) {
	return !e || gf.has(e.type) ? "" : "children" in e && Array.isArray(e.children) ? e.children.map((e) => vf(e)).join("") : "value" in e && typeof e.value == "string" ? e.value : "alt" in e && typeof e.alt == "string" ? e.alt : "";
}
function yf(e, t) {
	return bf(vf(e), t);
}
function bf(e, t) {
	if (t) return t === "auto" ? _f(e) : t;
}
var xf = /\.[^/.]+$/;
function Sf(e) {
	return e?.endsWith("/") ? e.slice(0, -1) : `${e}`;
}
function Cf(e, t, n) {
	let r = typeof t == "string" ? new Blob([t], { type: n }) : t, i = URL.createObjectURL(r), a = document.createElement("a");
	a.href = i, a.download = e, document.body.appendChild(a), a.click(), document.body.removeChild(a), URL.revokeObjectURL(i);
}
async function wf(e, t) {
	let n = await (await fetch(e)).blob(), r = new URL(e, window.location.origin).pathname.split("/").pop() || "", i = r.split(".").pop(), a = r.includes(".") && i !== void 0 && i.length <= 4, o = "";
	if (a) o = r;
	else {
		let e = n.type, i = "png";
		e.includes("jpeg") || e.includes("jpg") ? i = "jpg" : e.includes("png") ? i = "png" : e.includes("svg") ? i = "svg" : e.includes("gif") ? i = "gif" : e.includes("webp") && (i = "webp"), o = `${(t || r || "image").replace(xf, "")}.${i}`;
	}
	Cf(o, n, n.type);
}
function Tf(e) {
	if (typeof DOMParser > "u" || typeof XMLSerializer > "u") return e;
	let t = new DOMParser().parseFromString(e, "text/html").querySelector("svg");
	return t ? new XMLSerializer().serializeToString(t) : e;
}
function Ef(e, t) {
	let n = t?.scale ?? 5;
	return new Promise((t, r) => {
		let i = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(e)))}`, a = new Image();
		a.crossOrigin = "anonymous", a.onload = () => {
			let e = document.createElement("canvas"), i = a.width * n, o = a.height * n;
			e.width = i, e.height = o;
			let s = e.getContext("2d");
			if (!s) {
				r(/* @__PURE__ */ Error("Failed to create 2D canvas context for PNG export"));
				return;
			}
			s.drawImage(a, 0, 0, i, o), e.toBlob((e) => {
				if (!e) {
					r(/* @__PURE__ */ Error("Failed to create PNG blob"));
					return;
				}
				t(e);
			}, "image/png");
		}, a.onerror = () => r(/* @__PURE__ */ Error("Failed to load SVG image")), a.src = i;
	});
}
function B(e) {
	return typeof e == "function" ? e() : e;
}
function Df(e, t) {
	if (typeof e != "string") return null;
	try {
		return new URL(e);
	} catch {
		if (t) try {
			return new URL(e, t);
		} catch {
			return null;
		}
		if (e.startsWith("/") || e.startsWith("./") || e.startsWith("../")) try {
			return new URL(e, "http://example.com");
		} catch {
			return null;
		}
		return null;
	}
}
function Of(e) {
	return typeof e == "string" ? e.startsWith("/") || e.startsWith("./") || e.startsWith("../") : !1;
}
var kf = /* @__PURE__ */ new Set([
	"https:",
	"http:",
	"irc:",
	"ircs:",
	"mailto:",
	"xmpp:",
	"blob:"
]), Af = /* @__PURE__ */ new Set([
	"javascript:",
	"data:",
	"file:",
	"vbscript:"
]), jf = /^https?:$/;
function Mf(e, t, n, r = !1, i = !1, a = []) {
	if (!e) return null;
	if (typeof e == "string" && e.startsWith("#") && !i) try {
		if (new URL(e, "http://example.com").hash === e) return e;
	} catch {}
	if (typeof e == "string" && e.startsWith("data:")) return i && r && e.startsWith("data:image/") ? e : null;
	if (typeof e == "string" && e.startsWith("blob:")) {
		try {
			if (new URL(e).protocol === "blob:" && e.length > 5) {
				let t = e.substring(5);
				if (t && t.length > 0 && t !== "invalid") return e;
			}
		} catch {
			return null;
		}
		return null;
	}
	let o = Df(e, n);
	if (!o || Af.has(o.protocol) || !(kf.has(o.protocol) || a.includes(o.protocol) || a.includes("*"))) return null;
	if (o.protocol === "mailto:" || !jf.test(o.protocol)) return o.href;
	let s = Of(e);
	return t.some((e) => {
		let t = Df(e, n);
		return !t || t.origin !== o.origin ? !1 : o.href.startsWith(t.href);
	}) ? s ? o.pathname + o.search + o.hash : o.href : t.includes("*") ? o.protocol !== "https:" && o.protocol !== "http:" ? null : s ? o.pathname + o.search + o.hash : o.href : null;
}
function Nf(e, t, n = {}) {
	if (!e || n.loading) return e ?? null;
	let r = {
		...Ud,
		...n.defaults,
		...t
	};
	return Mf(e, r[n.isImage ? "allowedImagePrefixes" : "allowedLinkPrefixes"] ?? ["*"], r.defaultOrigin ?? "", r.allowDataImages ?? !0, n.isImage ?? !1, r.allowedProtocols ?? ["*"]);
}
var Pf = {
	"en-US": () => import("./en-US-BjRZaWHg-Cjj3lFbL.js"),
	"zh-CN": () => import("./zh-CN-BWKCDgPl-B9ileRa2.js")
}, Ff = {};
function If(e, t) {
	try {
		if (!e) return t;
		let n = t.split(".").reduce((e, t) => {
			if (e && typeof e == "object" && t in e) return e[t];
		}, e);
		return typeof n == "string" ? n : t;
	} catch {
		return t;
	}
}
function Lf(e) {
	return Jd.includes(e);
}
function Rf(e) {
	if (e && Lf(e)) return e;
	let t = e?.toLowerCase() ?? "";
	return [
		"zh",
		"zh-cn",
		"zh-tw"
	].includes(t) ? "zh-CN" : qd;
}
async function zf(e) {
	return Ff[e] || (Ff[e] = Pf[e]().then((e) => e.default)), await Ff[e];
}
async function Bf(e) {
	return typeof e == "string" ? await zf(Rf(e)) : e;
}
function Vf(e) {
	return typeof e == "string" ? Rf(e) : qd;
}
function Hf(e, t = {}) {
	return e && typeof e == "object" || typeof e == "string" && Lf(e) ? e : Rf(e || t.htmlLanguage || t.navigatorLanguage);
}
function Uf() {
	return {
		request: (e, t = 500) => {
			if (z() && "requestIdleCallback" in window) return window.requestIdleCallback(e, { timeout: t });
			let n = Date.now();
			return globalThis.setTimeout(() => {
				e({
					didTimeout: !1,
					timeRemaining: () => Math.max(0, 50 - (Date.now() - n))
				});
			}, 1);
		},
		cancel: (e) => {
			z() && "cancelIdleCallback" in window ? window.cancelIdleCallback(e) : globalThis.clearTimeout(e);
		}
	};
}
function Wf({ rect: e, naturalWidth: t, naturalHeight: n, viewportWidth: r, viewportHeight: i, margin: a }) {
	let o = r - a * 2, s = i - a * 2, c = Math.min(o / e.width, t / e.width), l = Math.min(s / e.height, n / e.height), u = Math.min(c, l, 1), d = (r - e.width * u) / 2, f = (i - e.height * u) / 2;
	return {
		initialTransform: "translate3d(0, 0, 0) scale(1)",
		targetTransform: `translate3d(${d - e.left}px, ${f - e.top}px, 0) scale(${u})`
	};
}
function Gf({ originalRect: e, zoomRect: t, currentTransform: n }) {
	let r = t.left + t.width / 2, i = t.top + t.height / 2, a = e.left + e.width / 2, o = e.top + e.height / 2, s = Math.min(e.width / t.width, e.height / t.height), c = a - r, l = o - i;
	if (n !== "none") try {
		let e = new DOMMatrix(n).inverse(), t = new DOMPoint(c, l).matrixTransform(e);
		return `${n} translate3d(${t.x}px, ${t.y}px, 0) scale(${s})`;
	} catch {
		return `${n} translate3d(${c}px, ${l}px, 0) scale(${s})`;
	}
	return `translate3d(${c}px, ${l}px, 0) scale(${s})`;
}
var Kf = "stream-markdown-overlay";
function qf() {
	return z() ? document.getElementById(Kf) : null;
}
function Jf(e, t, n = Rd) {
	let r = `${n}-${e.type}`;
	return e.type === "footnoteReference" || e.type === "footnoteDefinition" ? `${r}-${e.identifier}` : `${r}-${t}`;
}
function Yf(e) {
	if (e !== void 0) return typeof e == "number" ? `${e}px` : e;
}
function Xf(e) {
	if (e !== void 0 && e !== 0 && e !== Infinity) {
		if (typeof e == "number") return Number.isFinite(e) && e > 0 ? `${e}px` : void 0;
		if (e !== "0" && e !== "none" && e !== "Infinity") return e;
	}
}
var Zf = /"/g;
function Qf(e, t) {
	return e?.[t] || "left";
}
function $f(e) {
	let t = e.children;
	return Array.isArray(t) ? t : [e];
}
function ep(e) {
	if (e.nodeType === Node.TEXT_NODE) return e.textContent ?? "";
	if (e.nodeType !== Node.ELEMENT_NODE) return "";
	let t = e;
	return t.tagName === "BR" ? "\n" : Array.from(t.childNodes).map(ep).join("");
}
function tp(e) {
	let t = [], n = [], r = Array.from(e.querySelectorAll("thead th"));
	for (let e of r) t.push(ep(e).trim());
	let i = Array.from(e.querySelectorAll("tbody tr"));
	for (let e of i) {
		let t = [], r = Array.from(e.querySelectorAll("td"));
		for (let e of r) t.push(ep(e).trim());
		n.push(t);
	}
	return {
		headers: t,
		rows: n
	};
}
function np(e) {
	let t = lf(e, "table.csvSeparator");
	return t === ";" || t === "	" || t === "auto" ? t : ",";
}
function rp(e, t = ",") {
	let n;
	n = t === "auto" ? new Intl.NumberFormat().format(1.1).includes(",") ? ";" : "," : t;
	let { headers: r, rows: i } = e, a = (e) => {
		let t = !1;
		for (let r = 0; r < e.length; r += 1) {
			let i = e[r];
			if (i === n || i === "\"" || i === "\n" || i === "\r") {
				t = !0;
				break;
			}
		}
		return t ? `"${e.replace(Zf, "\"\"")}"` : e;
	}, o = r.length > 0 ? i.length + 1 : i.length, s = Array.from({ length: o }), c = 0;
	r.length > 0 && (s[c] = r.map(a).join(n), c += 1);
	for (let e of i) s[c] = e.map(a).join(n), c += 1;
	return s.join("\n");
}
function ip(e) {
	let { headers: t, rows: n } = e, r = (e) => {
		let t = !1;
		for (let n = 0; n < e.length; n += 1) {
			let r = e[n];
			if (r === "	" || r === "\n" || r === "\r") {
				t = !0;
				break;
			}
		}
		if (!t) return e;
		let n = [];
		for (let t = 0; t < e.length; t += 1) {
			let r = e[t];
			r === "	" ? n.push("\\t") : r === "\n" ? n.push("\\n") : r === "\r" ? n.push("\\r") : n.push(r);
		}
		return n.join("");
	}, i = t.length > 0 ? n.length + 1 : n.length, a = Array.from({ length: i }), o = 0;
	t.length > 0 && (a[o] = t.map(r).join("	"), o += 1);
	for (let e of n) a[o] = e.map(r).join("	"), o += 1;
	return a.join("\n");
}
function ap(e) {
	let t = !1;
	for (let n = 0; n < e.length; n += 1) {
		let r = e[n];
		if (r === "\\" || r === "|" || r === "\n") {
			t = !0;
			break;
		}
	}
	if (!t) return e;
	let n = [];
	for (let t = 0; t < e.length; t += 1) {
		let r = e[t];
		r === "\\" ? n.push("\\\\") : r === "|" ? n.push("\\|") : r === "\n" ? n.push("<br>") : n.push(r);
	}
	return n.join("");
}
function op(e) {
	let { headers: t, rows: n } = e;
	if (t.length === 0) return "";
	let r = Array.from({ length: n.length + 2 }), i = 0, a = t.map((e) => ap(e));
	r[i] = `| ${a.join(" | ")} |`, i += 1;
	let o = Array.from({ length: t.length });
	for (let e = 0; e < t.length; e += 1) o[e] = "---";
	r[i] = `| ${o.join(" | ")} |`, i += 1;
	for (let e of n) {
		if (e.length < t.length) {
			let n = Array.from({ length: t.length });
			for (let r = 0; r < t.length; r += 1) n[r] = r < e.length ? ap(e[r]) : "";
			r[i] = `| ${n.join(" | ")} |`, i += 1;
			continue;
		}
		let n = e.map((e) => ap(e));
		r[i] = `| ${n.join(" | ")} |`, i += 1;
	}
	return r.join("\n");
}
var sp = /\s/, cp = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
function lp(e) {
	let t = [], n = "", r = !1;
	for (let i of e) {
		let e = sp.test(i);
		e !== r && n && (t.push(n), n = ""), n += i, r = e;
	}
	return n && t.push(n), t;
}
function up(e) {
	let t = [], n = "";
	for (let r of e) {
		if (sp.test(r)) {
			n += r;
			continue;
		}
		n &&= (t.push(n), ""), t.push(r);
	}
	return n && t.push(n), t;
}
function dp(e) {
	let t = [], n = "", r;
	for (let i of e) {
		if (cp.test(i)) {
			n && (t.push(n), n = "", r = void 0), t.push(i);
			continue;
		}
		let e = sp.test(i) ? "whitespace" : "word";
		r !== e && n && (t.push(n), n = ""), n += i, r = e;
	}
	return n && t.push(n), t;
}
function fp(e, t = Ld) {
	return t === "auto" ? cp.test(e) ? "char" : "word" : t;
}
function pp(e, t = Ld) {
	return t === "auto" ? dp(e) : t === "char" ? up(e) : lp(e);
}
function mp(e, t = `${Rd}-text`, n = Ld) {
	let r = 0;
	return pp(e, n).map((e) => {
		let i = r;
		return r += e.length, {
			key: `${t}-${i}`,
			value: e,
			whitespace: e.trim().length === 0,
			animationSplit: fp(e, n)
		};
	});
}
var hp = /^(?:#|(?:hsl|rgb|oklch|lab|lch)\()/;
function gp(e) {
	let t = e.trim();
	if (t && !hp.test(t)) return `hsl(${t})`;
}
function _p(e, t) {
	let n = {};
	for (let r of e) {
		let e = `--${r}`, i = gp(t(e));
		i && (n[e] = i);
	}
	return n;
}
var vp = /^[~^]/;
function yp(e) {
	return e.replace(vp, "");
}
var bp = {
	minZoom: .5,
	maxZoom: 3,
	zoomStep: .1,
	wheelSensitivity: .01,
	initialZoom: 1,
	initialTranslateX: 0,
	initialTranslateY: 0
};
function xp(e = {}) {
	return {
		...bp,
		...e
	};
}
function Sp(e, t, n) {
	return Math.min(Math.max(e, t), n);
}
function Cp(e = {}) {
	let t = xp(e);
	return {
		zoom: t.initialZoom,
		translateX: t.initialTranslateX,
		translateY: t.initialTranslateY
	};
}
function wp(e, t = {}) {
	let { maxZoom: n, zoomStep: r } = xp(t);
	return e.zoom >= n ? e : {
		...e,
		zoom: Math.min(e.zoom + r, n)
	};
}
function Tp(e, t = {}) {
	let { minZoom: n, zoomStep: r } = xp(t);
	return e.zoom <= n ? e : {
		...e,
		zoom: Math.max(e.zoom - r, n)
	};
}
function Ep(e = {}) {
	return Cp(e);
}
function Dp(e, t, n = {}) {
	let { minZoom: r, maxZoom: i } = xp(n);
	return {
		...e,
		zoom: Sp(t, r, i)
	};
}
function Op(e, t) {
	return {
		x: e.x - t.translateX,
		y: e.y - t.translateY
	};
}
function kp(e, t) {
	return {
		translateX: e.x - t.x,
		translateY: e.y - t.y
	};
}
function Ap(e, t) {
	let n = e.x - t.x, r = e.y - t.y;
	return Math.sqrt(n * n + r * r);
}
function jp({ state: e, rect: t, touches: n }) {
	let [r, i] = n, a = Ap(r, i), o = (r.x + i.x) / 2, s = (r.y + i.y) / 2, c = t.width / 2, l = t.height / 2, u = o - t.left - c, d = s - t.top - l;
	return {
		initialDistance: a,
		initialZoom: e.zoom,
		initialTranslateX: e.translateX,
		initialTranslateY: e.translateY,
		centerX: u,
		centerY: d
	};
}
function Mp({ rect: e, touches: t, touchState: n, options: r = {} }) {
	let [i, a] = t, { minZoom: o, maxZoom: s } = xp(r), c = Ap(i, a) / n.initialDistance, l = Sp(n.initialZoom * c, o, s), u = (i.x + a.x) / 2, d = (i.y + a.y) / 2, f = e.width / 2, p = e.height / 2, m = u - e.left - f, h = d - e.top - p, g = (n.centerX - n.initialTranslateX) / n.initialZoom, _ = (n.centerY - n.initialTranslateY) / n.initialZoom;
	return {
		zoom: l,
		translateX: m - g * l,
		translateY: h - _ * l
	};
}
function Np({ state: e, point: t, rect: n, deltaY: r, ctrlKey: i, metaKey: a, options: o = {} }) {
	if (!i && !a) return null;
	let { minZoom: s, maxZoom: c, wheelSensitivity: l } = xp(o), u = t.x - n.left, d = t.y - n.top, f = n.width / 2, p = n.height / 2, m = u - f, h = d - p, g = (m - e.translateX) / e.zoom, _ = (h - e.translateY) / e.zoom, v = -r * l, y = Sp(e.zoom + v, s, c);
	return y === e.zoom ? e : {
		zoom: y,
		translateX: m - g * y,
		translateY: h - _ * y
	};
}
function Pp(e) {
	return { transform: `translate(${e.translateX}px, ${e.translateY}px) scale(${e.zoom})` };
}
function Fp(e) {
	switch (e) {
		case "top-left": return {
			top: "0.5rem",
			left: "0.5rem"
		};
		case "top-right": return {
			top: "0.5rem",
			right: "0.5rem"
		};
		case "top-center": return {
			top: "0.5rem",
			left: "50%",
			transform: "translateX(-50%)"
		};
		case "bottom-left": return {
			bottom: "0.5rem",
			left: "0.5rem"
		};
		case "bottom-center": return {
			bottom: "0.5rem",
			left: "50%",
			transform: "translateX(-50%)"
		};
		default: return {
			bottom: "0.5rem",
			right: "0.5rem"
		};
	}
}
function Ip() {
	return z() ? document : null;
}
function Lp(e) {
	return z() ? (e ?? document).body : null;
}
function Rp(e) {
	return z() ? (e ?? document).documentElement : null;
}
function zp(e) {
	return Rp(e)?.lang ?? "";
}
function Bp(e, t = "dark") {
	return Rp(e)?.classList.contains(t) ?? !1;
}
function Vp(e, t) {
	return Lp(t)?.contains(e) ?? !1;
}
function Hp(e) {
	return "key" in e ? e.key === "Escape" || e.key === "Esc" : !1;
}
function Up(e, t, n = { behavior: "smooth" }) {
	let r = e.querySelector(t);
	return r ? (r.scrollIntoView(n), !0) : !1;
}
function Wp(e, t = 16) {
	let n;
	try {
		n = e?.contentDocument;
	} catch {
		return 0;
	}
	return n?.body ? Math.max(n.documentElement?.scrollHeight ?? 0, n.body.scrollHeight, n.documentElement?.offsetHeight ?? 0, n.body.offsetHeight) + t : 0;
}
function Gp(e) {
	let t = e.cloneNode(!0), n = e.getBoundingClientRect();
	return Object.assign(t.style, {
		position: "fixed",
		top: `${n.top}px`,
		left: `${n.left}px`,
		width: `${n.width}px`,
		height: `${n.height}px`,
		margin: "0",
		padding: "0",
		pointerEvents: "none",
		zIndex: "10000",
		willChange: "transform",
		transformOrigin: "top left"
	}), e instanceof HTMLImageElement && t instanceof HTMLImageElement && e.currentSrc && (t.src = e.currentSrc), t;
}
function Kp(e, t) {
	let n = t ?? Lp();
	return n ? (n.appendChild(e), !0) : !1;
}
function qp(e) {
	e.parentNode && e.parentNode.removeChild(e);
}
function Jp(e, t) {
	e.style.visibility = t ? "visible" : "hidden";
}
function Yp(e) {
	let t = e.ownerDocument.defaultView;
	return t && t.getComputedStyle(e).transform || "none";
}
function Xp(e) {
	let t = e.original.getBoundingClientRect();
	return Wf({
		rect: t,
		naturalWidth: e.original.naturalWidth || t.width,
		naturalHeight: e.original.naturalHeight || t.height,
		viewportWidth: window.innerWidth,
		viewportHeight: window.innerHeight,
		margin: e.margin
	});
}
function Zp(e, t) {
	e.style.transform = t, e.style.transition = "none";
}
function Qp(e, t) {
	e.style.transition = "transform 0.3s cubic-bezier(0.2, 0, 0.2, 1)", e.style.transform = t;
}
function $p(e) {
	let t = e.zoomElement.getBoundingClientRect();
	e.cloned.style.top = `${t.top}px`, e.cloned.style.left = `${t.left}px`, e.cloned.style.width = `${t.width}px`, e.cloned.style.height = `${t.height}px`, e.cloned.style.transform = e.currentTransform === "none" ? "translate3d(0, 0, 0) scale(1)" : e.currentTransform, e.cloned.style.transformOrigin = "center center", e.cloned.style.transition = "none";
}
function em(e) {
	e.cloned.style.transition = "transform 0.3s cubic-bezier(0.2, 0, 0.2, 1)", e.cloned.style.transform = Gf({
		originalRect: e.original.getBoundingClientRect(),
		zoomRect: e.zoomElement.getBoundingClientRect(),
		currentTransform: e.currentTransform
	});
}
function tm(e) {
	let t = qf() ?? nm(e.isDark);
	return rm(t, e), t;
}
function nm(e) {
	let t = document.createElement("div");
	return t.id = Kf, t.classList.add("stream-markdown"), t.classList.add(e ? "dark" : "light"), document.body.appendChild(t), t;
}
function rm(e, t) {
	e && (e.classList.toggle("dark", t.isDark), e.classList.toggle("light", !t.isDark), Object.entries(t.cssVariables ?? {}).forEach(([t, n]) => {
		e.style.setProperty(t, n);
	}));
}
function im(e) {
	let t = e.getAttribute("viewBox"), n = e.getAttribute("width"), r = e.getAttribute("height");
	if (t) {
		let e = t.split(" ");
		if (e.length === 4) {
			let t = Number.parseFloat(e[2]), n = Number.parseFloat(e[3]);
			if (sm(t, n)) return {
				width: t,
				height: n
			};
		}
	}
	if (n && r) {
		let e = Number.parseFloat(n), t = Number.parseFloat(r);
		if (sm(e, t)) return {
			width: e,
			height: t
		};
	}
	let i = e.getBBox();
	return i && sm(i.width, i.height) ? {
		width: i.width,
		height: i.height
	} : null;
}
function am(e, t) {
	let n = t * (e.height / e.width);
	return n > e.height ? e.height : n;
}
function om(e, t = "[data-stream-markdown=\"mermaid\"] svg") {
	let n = e.querySelector(t);
	if (!n) return null;
	let r = im(n);
	return r ? am(r, e.getBoundingClientRect().width) : null;
}
function sm(e, t) {
	return !Number.isNaN(e) && !Number.isNaN(t) && e > 0 && t > 0;
}
function cm(e) {
	if (z()) return e?.() || document.body;
}
function lm(e) {
	if (!z() || !e) return {};
	let t = window.getComputedStyle(e);
	return _p(Kd, (e) => t.getPropertyValue(e));
}
function um(e, t = "_blank") {
	window.open(e, t);
}
function dm(e, t) {
	return {
		x: e,
		y: t
	};
}
function fm(e, t) {
	return Op(dm(e.clientX, e.clientY), t);
}
function pm(e, t) {
	return kp(dm(e.clientX, e.clientY), t);
}
function mm(e) {
	return e.pointerType === "mouse" || !(e.target instanceof HTMLElement) ? !1 : (e.target.setPointerCapture(e.pointerId), !0);
}
function hm({ event: e, element: t, state: n, options: r }) {
	return Np({
		state: n,
		point: dm(e.clientX, e.clientY),
		rect: t.getBoundingClientRect(),
		deltaY: e.deltaY,
		ctrlKey: e.ctrlKey,
		metaKey: e.metaKey,
		options: r
	});
}
function gm({ event: e, element: t, state: n }) {
	return e.touches.length === 2 ? jp({
		state: n,
		rect: t.getBoundingClientRect(),
		touches: [dm(e.touches[0].clientX, e.touches[0].clientY), dm(e.touches[1].clientX, e.touches[1].clientY)]
	}) : null;
}
function _m({ event: e, element: t, touchState: n, options: r }) {
	return e.touches.length === 2 ? Mp({
		rect: t.getBoundingClientRect(),
		touches: [dm(e.touches[0].clientX, e.touches[0].clientY), dm(e.touches[1].clientX, e.touches[1].clientY)],
		touchState: n,
		options: r
	}) : null;
}
function vm(e) {
	let t = e.parentNode?.type, n = e.nextNode?.type, r = t !== "listItem" && n === "list" ? "0.5rem" : "", i = Tm(e.node.children);
	return {
		marginBottom: r,
		lineHeight: e.deep === 0 && i.every(Qd) ? 1.75 : ""
	};
}
function ym(e) {
	let t = e.depth;
	return {
		depth: t,
		tag: `h${t}`,
		id: `heading-${t}`
	};
}
function bm(e) {
	let t = e.children.some((e) => typeof e.checked == "boolean");
	return {
		isTaskList: t,
		tag: e.ordered ? "ol" : "ul",
		id: t ? "task-list" : e.ordered ? "ordered-list" : "unordered-list"
	};
}
function xm(e) {
	return {
		isTaskListItem: typeof e.checked == "boolean",
		checked: !!e.checked
	};
}
function Sm(e) {
	let t = e.value.trim().split("\n").map((e) => e.split(/\s*:\s*/));
	return {
		data: t,
		headers: t.map((e) => e[0]),
		rows: [{ children: t.map((e) => e[1]) }]
	};
}
function Cm(e) {
	let t = e.identifier;
	return {
		id: t,
		label: e.label ?? t
	};
}
function wm(e) {
	let t = e.identifier, n = e.label ?? t;
	return {
		id: t,
		label: n,
		title: `${n}.`
	};
}
function Tm(e) {
	let t = /* @__PURE__ */ new Set();
	return Em(e, (e) => {
		t.add(e.type);
	}), Array.from(t);
}
function Em(e, t) {
	e.forEach((e) => {
		t(e);
		let n = e.children;
		Array.isArray(n) && Em(n, t);
	});
}
function Dm(e) {
	return e ? Pd[e] ?? e : "plaintext";
}
function Om(e, t) {
	let n = sf(e, t), r = cf(n.languageIcon), i = cf(n.languageName);
	return {
		languageCodeOptions: n,
		showLanguageIcon: r,
		showLanguageName: i,
		showLineNumbers: cf(n.lineNumbers),
		showLanguageTitle: r || i
	};
}
function km(e) {
	let t = Dm(e.node.lang), n = Om(e.codeOptions, t), r = Am(e.previewers, t), i = Mm({
		previewers: e.previewers,
		language: t,
		nodeLoading: !!e.node.loading,
		hasMermaid: !!e.hasMermaid,
		progressiveRender: r,
		isPreviewComponent: e.isPreviewComponent
	});
	return {
		...n,
		language: t,
		progressiveRender: r,
		previewPlacement: jm(e.previewers, n.showLanguageTitle),
		previewable: i,
		inlineInteractive: lf(e.controls, "mermaid.inlineInteractive") ?? !0,
		maxHeight: Pm({
			mode: e.mode,
			codeOptions: e.codeOptions,
			language: t
		}),
		downloadOptions: Fm(t, !!e.hasMermaid)
	};
}
function Am(e, t) {
	if (typeof e == "boolean") return t === "mermaid";
	let n = e?.progressive?.[t];
	return typeof n == "boolean" ? n : t === "mermaid";
}
function jm(e, t) {
	return typeof e == "boolean" || !e?.placement || e.placement === "auto" ? t ? "center" : "left" : e.placement;
}
function Mm(e) {
	let t = e.previewers;
	if (t === !1) return !1;
	let n = e.progressiveRender ?? Am(t, e.language);
	if (!n && e.nodeLoading) return !1;
	let r = e.language === "html" && !e.nodeLoading, i = e.language === "mermaid" && !!e.hasMermaid;
	if (t === !0 || t === void 0) return !!(e.language === "html" && r || e.language === "mermaid" && i);
	if (typeof t == "object") {
		if (t.components?.[e.language] === !1) return !1;
		if (e.language === "html" && r || e.language === "mermaid" && i) return !0;
		let a = t.components?.[e.language];
		if (Um(a, e.isPreviewComponent) && (n || !e.nodeLoading)) return !0;
	}
	return !1;
}
function Nm(e, t, n, r) {
	let i = n[e];
	if (!t || typeof t == "boolean") return i;
	let a = t.components?.[e];
	return a === !1 ? i : Um(a, r) ? a : i;
}
function Pm(e) {
	if (e.mode === "preview") return;
	let t = e.codeOptions?.language?.[e.language]?.maxHeight;
	return Xf(t === void 0 ? e.codeOptions?.maxHeight : t);
}
function Fm(e, t) {
	return e !== "mermaid" || !t ? [] : [
		{
			label: "SVG",
			value: "svg"
		},
		{
			label: "PNG",
			value: "png"
		},
		{
			label: "MMD",
			value: "code"
		}
	];
}
function Im(e) {
	return [
		{
			key: "collapse",
			labelKey: "button.collapse",
			icon: "collapse",
			iconStyle: {
				transform: e.collapsed ? "rotate(180deg)" : void 0,
				transition: "transform var(--default-transition-duration)"
			},
			visible: e.showCollapse
		},
		{
			key: "copy",
			labelKey: "button.copy",
			icon: e.copied ? "check" : "copy",
			visible: e.showCopy
		},
		{
			key: "download",
			labelKey: "button.download",
			icon: "download",
			options: e.downloadOptions?.length ? e.downloadOptions : void 0,
			visible: e.showDownload && !!Lm(e.language)
		},
		{
			key: "fullscreen",
			labelKey: e.fullscreen ? "button.minimize" : "button.maximize",
			icon: e.fullscreen ? "minimize" : "maximize",
			visible: e.showFullscreen
		}
	];
}
function Lm(e) {
	return Fd[e];
}
function Rm(e) {
	let t = e.value.trim();
	return {
		code: t,
		lang: e.lang || "",
		languageClass: `language-${e.lang}`,
		lines: t.split("\n")
	};
}
async function zm(e) {
	let t = { ...e.state };
	if (e.key === "collapse") return t.collapsed = !t.collapsed, t;
	if (e.key === "fullscreen") return t.fullscreen = !t.fullscreen, t;
	if (e.key === "copy") return e.node.value ? (await e.copyText?.(e.node.value), e.onCopied?.(e.node.value), t) : t;
	if (e.key !== "download" || e.node.loading) return t;
	let n = e.select;
	return !n || n.value === "code" ? (await Bm(e), t) : ((n.value === "svg" || n.value === "png") && await Vm(e, n.value), t);
}
async function Bm(e) {
	let t = Lm(e.language);
	t && await Hm(e.beforeDownload, {
		type: "code",
		content: e.node.value
	}) && await e.saveFile?.(`${e.filename || "file"}.${t}`, e.node.value, "text/plain");
}
async function Vm(e, t) {
	await Hm(e.beforeDownload, {
		type: "mermaid",
		content: e.node.value
	}) && await e.saveMermaid?.(t, e.node.value, e.filename);
}
async function Hm(e, t) {
	return !e || await e(t);
}
function Um(e, t) {
	return t ? t(e) : !!e && typeof e != "boolean";
}
function Wm(e = [100, 100]) {
	return Array.isArray(e) ? {
		show: e[0] ?? 0,
		hide: e[1] ?? 0
	} : {
		show: e,
		hide: e
	};
}
function Gm(e) {
	return {
		position: e.strategy ?? "absolute",
		top: `${e.y ?? 0}px`,
		left: `${e.x ?? 0}px`
	};
}
function Km(e, t, n) {
	return !!t?.contains(e) || !!n?.contains(e);
}
var qm = "allow-scripts", Jm = "stream-markdown:html-preview-height", Ym = 1e3;
function Xm(e) {
	return { code: e.value.trim() };
}
function Zm(e) {
	return new Set(e.split(/\s+/).filter(Boolean));
}
function Qm(e) {
	return typeof e == "object" && typeof e.html?.sandbox == "string" ? e.html.sandbox : qm;
}
function $m(e) {
	return typeof e == "object" && typeof e.html?.autoHeight == "boolean" ? e.html.autoHeight : !0;
}
function eh(e) {
	if (typeof e == "object") {
		let t = Yf(e.html?.height);
		if (t) return t;
	}
	return "360px";
}
function th(e) {
	if (typeof e == "object") return Yf(e.html?.maxHeight);
}
function nh(e) {
	if (typeof e == "object") return sh(e.html?.maxHeight);
}
function rh(e, t) {
	if (!t) return "fallback";
	let n = Zm(e);
	return n.has("allow-same-origin") ? "dom" : n.has("allow-scripts") ? "message" : "fallback";
}
function ih(e) {
	let t = ch();
	return /<\/body\s*>/i.test(e) ? e.replace(/<\/body\s*>/i, `${t}$&`) : /<\/html\s*>/i.test(e) ? e.replace(/<\/html\s*>/i, `${t}$&`) : `${e}\n${t}`;
}
function ah(e, t = 16, n = Ym) {
	if (!e || typeof e != "object") return;
	let r = e;
	if (r.type === "stream-markdown:html-preview-height" && typeof r.height == "number" && Number.isFinite(r.height)) return oh(Math.ceil(r.height) + t, n);
}
function oh(e, t = Ym) {
	return Math.min(Math.max(e, 0), t);
}
function sh(e) {
	if (typeof e == "number") return e;
	if (typeof e != "string") return;
	let t = e.trim().match(/^(\d+(?:\.\d+)?)px$/);
	if (t) return Number(t[1]);
}
function ch() {
	return `<script>
;(() => {
  const type = '${Jm}'
  let frame = 0

  const measure = () => {
    const root = document.documentElement
    const body = document.body
    const rootRect = root ? root.getBoundingClientRect() : { height: 0 }
    const bodyRect = body ? body.getBoundingClientRect() : { height: 0 }

    return Math.max(
      root ? root.scrollHeight : 0,
      body ? body.scrollHeight : 0,
      root ? root.offsetHeight : 0,
      body ? body.offsetHeight : 0,
      rootRect.height,
      bodyRect.height,
    )
  }

  const send = () => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      parent.postMessage({ type, height: Math.ceil(measure()) }, '*')
    })
  }

  window.addEventListener('load', send)

  if (document.fonts && document.fonts.ready)
    document.fonts.ready.then(send).catch(() => {})

  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(send)
    observer.observe(document.documentElement)
    if (document.body)
      observer.observe(document.body)
  }

  if ('MutationObserver' in window) {
    const observer = new MutationObserver(send)
    observer.observe(document.documentElement, {
      attributes: true,
      characterData: true,
      childList: true,
      subtree: true,
    })
  }

  send()
})()
<\/script>`;
}
function lh(e) {
	let t = !!e.node.loading || !e.node.url, n = e.imageOptions?.fallback ?? "", r = e.fallbackAttempted && n ? n : e.node.url, i = String(e.node.alt ?? e.node.title ?? ""), a = String(e.node.title ?? e.node.alt ?? "");
	return {
		isLoading: t,
		fallback: n,
		imageSrc: r,
		alt: i,
		title: a,
		showCaption: (typeof e.imageOptions?.caption != "boolean" || e.imageOptions.caption) && !t && !!a,
		figureWidth: t || !e.imageLoaded ? "100%" : "auto",
		showSpin: (t || !e.imageLoaded) && !e.isHardenUrl,
		showImage: !t && !e.isHardenUrl,
		showError: !!e.isHardenUrl || !!e.loadError,
		errorVariant: e.isHardenUrl ? "harden-image" : "image"
	};
}
var uh = {
	scaleX: 1,
	scaleY: 1,
	rotate: 0
};
function dh(e = [], t) {
	let n = [], r = /* @__PURE__ */ new Set();
	return Sh(e, (e) => {
		if (e.type !== "image") return;
		let i = e;
		if (i.loading || !i.url) return;
		let a = i.url;
		(t ? t(a) : a) && !r.has(a) && (r.add(a), n.push(a));
	}), n;
}
function fh(e) {
	let t = lf(e, "image.controlPosition");
	return typeof t == "string" ? t : "bottom-center";
}
function ph(e = {}) {
	return {
		...uh,
		...e
	};
}
function mh(e) {
	return {
		...e,
		scaleX: e.scaleX * -1
	};
}
function hh(e) {
	return {
		...e,
		scaleY: e.scaleY * -1
	};
}
function gh(e) {
	return {
		...e,
		rotate: e.rotate - 90
	};
}
function _h(e) {
	return {
		...e,
		rotate: e.rotate + 90
	};
}
function vh() {
	return { ...uh };
}
function yh(e = {}, t = {}) {
	let n = ph(e);
	return {
		transform: `scaleX(${n.scaleX}) scaleY(${n.scaleY}) rotate(${n.rotate}deg)`,
		transition: "transform 0.3s ease",
		...t
	};
}
function bh(e) {
	let t = uf(e.controls, "image.download") && !!e.hasDownload, n = uf(e.controls, "image.carousel"), r = uf(e.controls, "image.flip"), i = uf(e.controls, "image.rotate"), a = e.imageCount ?? 0;
	return [
		{
			key: "download",
			icon: "download",
			labelKey: "button.download",
			visible: !!e.imageSrc && t
		},
		{
			key: "previous",
			icon: "arrowLeft",
			labelKey: "button.previous",
			visible: a > 1 && n
		},
		{
			key: "next",
			icon: e.icons?.arrowRight ? "arrowRight" : "arrowLeft",
			labelKey: "button.next",
			buttonStyle: e.icons?.arrowRight ? void 0 : { transform: "scaleX(-1)" },
			visible: a > 1 && n
		},
		{
			key: "flipX",
			icon: "flipHorizontal",
			labelKey: "button.flipX",
			visible: r
		},
		{
			key: "flipY",
			icon: e.icons?.flipVertical ? "flipVertical" : "flipHorizontal",
			labelKey: "button.flipY",
			buttonStyle: e.icons?.flipVertical ? void 0 : { rotate: "90deg" },
			visible: r
		},
		{
			key: "rotateLeft",
			icon: "rotateLeft",
			labelKey: "button.rotateLeft",
			visible: i
		},
		{
			key: "rotateRight",
			icon: e.icons?.rotateRight ? "rotateRight" : "rotateLeft",
			labelKey: "button.rotateRight",
			buttonStyle: e.icons?.rotateRight ? void 0 : { transform: "scaleX(-1)" },
			visible: i
		}
	];
}
function xh(e) {
	let t = dh(e.parsedNodes, e.transformHardenUrl), n = ph(e.state);
	return {
		sources: t,
		controlPosition: fh(e.controls),
		canOpen: !!e.preview && !!e.loaded && !!e.hasElement,
		transformState: n,
		imageStyle: yh(n, e.elementStyle),
		controls: bh({
			controls: e.controls,
			hasDownload: e.hasDownload,
			icons: e.icons,
			imageCount: t.length,
			imageSrc: e.src
		})
	};
}
function Sh(e, t) {
	e.forEach((e) => {
		t(e);
		let n = e.children;
		Array.isArray(n) && Sh(n, t);
	});
}
function Ch(e) {
	let t = e.node.url;
	return {
		url: t,
		loading: !!e.node.loading || !!e.hasLoadingNode?.(e.node.children) || !t,
		safetyCheck: e.linkOptions?.safetyCheck ?? !0,
		showLink: !e.isHardenUrl && typeof e.transformedUrl == "string",
		showError: !!e.isHardenUrl,
		errorVariant: "harden-link"
	};
}
async function wh(e, t) {
	if (t?.safetyCheck === !1) return !0;
	let n = t?.isTrusted;
	return typeof n == "function" && await Promise.resolve(n(e));
}
function Th(e) {
	return e.type !== "inlineMath";
}
function Eh(e) {
	let t = e.node.value, n = !!e.node.loading;
	return {
		code: t,
		loading: n,
		isDisplayMode: Th(e.node),
		error: !e.installed || !n && !!e.errorMessage && !!e.renderFlag && e.renderingCode === t
	};
}
function Dh(e = {}) {
	return {
		html: "",
		errorMessage: "",
		renderFlag: !1,
		renderingCode: "",
		...e
	};
}
function Oh(e, t, n) {
	return n.html === void 0 ? n.error === void 0 ? {
		...e,
		errorMessage: "",
		renderFlag: !0,
		renderingCode: ""
	} : {
		...e,
		errorMessage: n.error,
		renderFlag: !0,
		renderingCode: t
	} : {
		...e,
		html: n.html,
		errorMessage: "",
		renderFlag: !0,
		renderingCode: ""
	};
}
function kh(e) {
	let t = !e.svg && (!!e.nodeLoading || !e.renderFlag);
	return {
		code: e.code.trim(),
		loading: t,
		showControl: lf(e.controls, "mermaid.position") !== !1,
		controlPosition: Ah(e.controls),
		minHeight: e.minHeight ?? 60,
		height: jh(e.containerHeight, e.measuredHeight)
	};
}
function Ah(e) {
	let t = lf(e, "mermaid.position");
	return typeof t == "string" ? t : "bottom-right";
}
function jh(e, t) {
	return typeof e == "string" ? e : typeof e == "number" ? `${e}px` : t ? `${t}px` : "auto";
}
function Mh(e = {}) {
	return {
		renderFlag: !1,
		renderAttempt: !1,
		...e
	};
}
function Nh(e = {}) {
	return {
		...Mh(e),
		svg: void 0,
		error: void 0,
		measuredHeight: 0,
		...e
	};
}
function Ph(e) {
	return {
		...e,
		renderAttempt: !0,
		renderFlag: !1
	};
}
function Fh(e, t) {
	return t.valid ? {
		...e,
		svg: t.svg,
		error: void 0,
		renderFlag: !0
	} : {
		...e,
		error: t.error,
		renderFlag: !0
	};
}
function Ih(e, t) {
	return {
		...e,
		measuredHeight: t
	};
}
function Lh(e, t, n) {
	return !e.renderAttempt && !t && n === !0;
}
function Rh(e) {
	let t = e.nodes ?? [], n = e.blocks ?? [], r = e.blockIndex ?? 0, i = Yd(e.animation), a = zh(n, r - 1, -1), o = zh(n, r + 1, 1);
	return {
		transitionName: i,
		items: t.map((n, r) => {
			let i = Zd(n.type);
			return {
				node: n,
				index: r,
				key: Jf(n, r, e.nodeKey),
				renderer: e.nodeRenderers?.[n.type] ?? null,
				prevNode: Bh(t, r, e.deep, a),
				nextNode: Vh(t, r, e.deep, o),
				supportsTransition: i,
				shouldTransition: e.enableAnimate && i
			};
		})
	};
}
function zh(e, t, n) {
	let r = e[t];
	if (r) return r.children.length ? r : zh(e, t + n, n);
}
function Bh(e, t, n, r) {
	let i = e[t - 1];
	if (i) return i;
	if (!(n > 0)) return r?.children[r.children.length - 1];
}
function Vh(e, t, n, r) {
	let i = e[t + 1];
	if (i) return i;
	if (!(n > 0)) return r?.children[0];
}
function Hh(e) {
	let t = new Nd(e);
	return {
		markdownParser: t,
		parse(e) {
			return t.parseMarkdown(e);
		},
		updateMode(e) {
			t.updateMode(e);
		},
		hasLoadingNode(e) {
			return t.hasLoadingNode(e);
		}
	};
}
function Uh(e) {
	let t = e?.asts ?? [];
	return {
		blocks: t,
		parsedNodes: t.flatMap((e) => e.children),
		processedContent: (e?.contents ?? []).join("")
	};
}
function Wh(e, t) {
	return typeof t == "boolean" ? t : e === "streaming";
}
function Gh(e, t) {
	return !!t && e === "streaming";
}
function Kh(e) {
	return e ?? Id;
}
function qh(e) {
	return e ?? Ld;
}
function Jh(e) {
	if (e && e in Hd) return Hd[e];
}
function Yh(e, t) {
	let n = { ...e }, r = Xd(t);
	return r !== void 0 && (n[Bd.animationDuration] = r), n;
}
function Xh(e, t) {
	let n = t ?? Gd;
	return e?.nodeRenderers ?? Array.from(n);
}
var Zh = [
	{
		label: "CSV",
		value: "csv"
	},
	{
		label: "TSV",
		value: "tsv"
	},
	{
		label: "Markdown",
		value: "markdown"
	}
];
function Qh(e) {
	let t = e.node.align || [];
	return {
		align: t,
		headerCells: e.node.children?.[0]?.children ?? [],
		bodyRows: e.node.children.slice(1),
		loading: e.hasLoadingNode?.(e.node.children) ?? !1,
		options: Zh,
		getAlign(e) {
			return Qf(t, e);
		},
		getNodes(e) {
			return $f(e);
		}
	};
}
function $h(e, t, n = ",") {
	switch (e) {
		case "markdown": return {
			content: op(t),
			mimeType: "text/markdown",
			extension: "md"
		};
		case "tsv": return {
			content: ip(t),
			mimeType: "text/tsv",
			extension: "tsv"
		};
		default: return {
			content: rp(t, n),
			mimeType: "text/csv",
			extension: "csv"
		};
	}
}
function eg(e) {
	return [
		{
			key: "copy",
			labelKey: "button.copy",
			icon: e.copied ? "check" : "copy",
			options: e.options,
			visible: e.showCopy
		},
		{
			key: "download",
			labelKey: "button.download",
			icon: "download",
			options: e.options,
			visible: e.showDownload
		},
		{
			key: "fullscreen",
			labelKey: e.fullscreen ? "button.minimize" : "button.maximize",
			icon: e.fullscreen ? "minimize" : "maximize",
			visible: e.showFullscreen
		}
	];
}
async function tg(e) {
	let t = { ...e.state };
	if (e.key === "fullscreen") return t.fullscreen = !t.fullscreen, t;
	let n = e.select?.value || "csv", r = e.getContent(n);
	return r ? e.key === "copy" ? (await e.copyContent?.(r.content), e.onCopied?.(r.content), t) : (e.key === "download" && await ng(e.beforeDownload, {
		type: "table",
		content: r.content
	}) && await e.saveFile?.(`${e.filename || "table"}.${r.extension}`, r.content, r.mimeType), t) : t;
}
async function ng(e, t) {
	return !e || await e(t);
}
function rg(e) {
	let t = !!e.node.loading;
	return {
		loading: t,
		showCaret: t && !e.hideCaret,
		shouldAnimate: e.enableAnimate && e.node.value.trim().length > 0,
		transitionName: Yd(e.animation),
		parts: mp(e.node.value, e.nodeKey, e.animationSplit)
	};
}
function ig(e = {}) {
	let t = e.variant ?? "vanilla";
	return {
		variant: t,
		icon: dg({
			variant: t,
			icon: e.icon,
			hasIcon: e.hasIcon
		}),
		messageKey: `error.${t.startsWith("harden-") ? "harden" : t}`,
		message: e.message,
		isHarden: t.startsWith("harden-")
	};
}
function ag(e) {
	let t = e.width ?? 14, n = e.height ?? 14;
	return {
		width: t,
		height: n,
		style: {
			width: `${t}px`,
			height: `${n}px`
		}
	};
}
function og(e) {
	let t = e.options ?? [], n = e.value || String(t[0]?.value ?? "");
	return {
		value: n,
		items: t,
		isActive(e) {
			return n === e.value;
		},
		getButtonStyle(t) {
			return {
				paddingBlock: "0.25rem",
				backgroundColor: n === t.value ? "var(--accent)" : void 0,
				...e.buttonStyle
			};
		}
	};
}
function sg(e) {
	return [{
		label: e("button.preview"),
		value: "preview",
		icon: "preview"
	}, {
		label: e("button.source"),
		value: "source",
		icon: "code"
	}];
}
function cg(e) {
	return {
		zoomPercent: `${Math.round(e.zoom * 100)}%`,
		controlsPosition: Fp(e.position),
		controlButtonProps: ug(e.controlSize),
		controls: lg(e.zoom, e.controlSize)
	};
}
function lg(e, t) {
	let n = ug(t);
	return [
		{
			...n,
			key: "zoomIn",
			icon: "zoomIn",
			labelKey: "button.zoomIn"
		},
		{
			...n,
			key: "zoomOut",
			icon: "zoomOut",
			labelKey: "button.zoomOut"
		},
		{
			...n,
			key: "updateZoom",
			variant: "text",
			label: `${Math.round(e * 100)}%`,
			options: [
				200,
				150,
				100,
				75,
				50
			].map((e) => ({
				label: `${e}%`,
				value: e
			}))
		}
	];
}
function ug(e) {
	return e === "vanilla" ? {} : {
		iconWidth: 18,
		iconHeight: 18,
		buttonStyle: { fontSize: "0.875rem" }
	};
}
function dg(e) {
	if (e.icon) return e.icon;
	if (e.hasIcon?.(e.variant)) return e.variant;
	let t = e.variant.replace("harden-", "");
	return e.hasIcon?.(t) ? t : "error";
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/shiki@4.4.3/node_modules/shiki/dist/rolldown-runtime-BBjsoOtd.mjs
var fg = Object.defineProperty, pg = Object.getOwnPropertyDescriptor, mg = Object.getOwnPropertyNames, hg = Object.prototype.hasOwnProperty, gg = (e, t) => {
	let n = {};
	for (var r in e) fg(n, r, {
		get: e[r],
		enumerable: !0
	});
	return t || fg(n, Symbol.toStringTag, { value: "Module" }), n;
}, _g = (e, t, n, r) => {
	if (t && typeof t == "object" || typeof t == "function") for (var i = mg(t), a = 0, o = i.length, s; a < o; a++) s = i[a], !hg.call(e, s) && s !== n && fg(e, s, {
		get: ((e) => t[e]).bind(null, s),
		enumerable: !(r = pg(t, s)) || r.enumerable
	});
	return e;
}, vg = (e, t, n) => (_g(e, t, "default"), n && _g(n, t, "default")), yg = /* @__PURE__ */ t({
	createOnigurumaEngine: () => Gg,
	getDefaultWasmLoader: () => Wg,
	loadWasm: () => Rg,
	setDefaultWasmLoader: () => Ug
}), bg = class extends Error {
	constructor(e) {
		super(e), this.name = "ShikiError";
	}
};
function xg() {
	return 2147483648;
}
function Sg() {
	return typeof performance < "u" ? performance.now() : Date.now();
}
var Cg = (e, t) => e + (t - e % t) % t;
async function wg(e) {
	let t, n, r = {};
	function i(e) {
		n = e, r.HEAPU8 = new Uint8Array(e), r.HEAPU32 = new Uint32Array(e);
	}
	function a(e, t, n) {
		r.HEAPU8.copyWithin(e, t, t + n);
	}
	function o(e) {
		try {
			return t.grow(e - n.byteLength + 65535 >>> 16), i(t.buffer), 1;
		} catch {}
	}
	function s(e) {
		let t = r.HEAPU8.length;
		e >>>= 0;
		let n = xg();
		if (e > n) return !1;
		for (let r = 1; r <= 4; r *= 2) {
			let i = t * (1 + .2 / r);
			if (i = Math.min(i, e + 100663296), o(Math.min(n, Cg(Math.max(e, i), 65536)))) return !0;
		}
		return !1;
	}
	let c = typeof TextDecoder < "u" ? new TextDecoder("utf8") : void 0;
	function l(e, t, n = 1024) {
		let r = t + n, i = t;
		for (; e[i] && !(i >= r);) ++i;
		if (i - t > 16 && e.buffer && c) return c.decode(e.subarray(t, i));
		let a = "";
		for (; t < i;) {
			let n = e[t++];
			if (!(n & 128)) {
				a += String.fromCharCode(n);
				continue;
			}
			let r = e[t++] & 63;
			if ((n & 224) == 192) {
				a += String.fromCharCode((n & 31) << 6 | r);
				continue;
			}
			let i = e[t++] & 63;
			if (n = (n & 240) == 224 ? (n & 15) << 12 | r << 6 | i : (n & 7) << 18 | r << 12 | i << 6 | e[t++] & 63, n < 65536) a += String.fromCharCode(n);
			else {
				let e = n - 65536;
				a += String.fromCharCode(55296 | e >> 10, 56320 | e & 1023);
			}
		}
		return a;
	}
	function u(e, t) {
		return e ? l(r.HEAPU8, e, t) : "";
	}
	let d = {
		emscripten_get_now: Sg,
		emscripten_memcpy_big: a,
		emscripten_resize_heap: s,
		fd_write: () => 0
	};
	async function f() {
		let n = await e({
			env: d,
			wasi_snapshot_preview1: d
		});
		t = n.memory, i(t.buffer), Object.assign(r, n), r.UTF8ToString = u;
	}
	return await f(), r;
}
var Tg = Object.defineProperty, Eg = (e, t, n) => t in e ? Tg(e, t, {
	enumerable: !0,
	configurable: !0,
	writable: !0,
	value: n
}) : e[t] = n, V = (e, t, n) => Eg(e, typeof t == "symbol" ? t : t + "", n), H = null;
function Dg(e) {
	throw new bg(e.UTF8ToString(e.getLastOnigError()));
}
var Og = class e {
	constructor(t) {
		V(this, "utf16Length"), V(this, "utf8Length"), V(this, "utf16Value"), V(this, "utf8Value"), V(this, "utf16OffsetToUtf8"), V(this, "utf8OffsetToUtf16");
		let n = t.length, r = e._utf8ByteLength(t), i = r !== n, a = i ? new Uint32Array(n + 1) : null;
		i && (a[n] = r);
		let o = i ? new Uint32Array(r + 1) : null;
		i && (o[r] = n);
		let s = new Uint8Array(r), c = 0;
		for (let e = 0; e < n; e++) {
			let r = t.charCodeAt(e), l = r, u = !1;
			if (r >= 55296 && r <= 56319 && e + 1 < n) {
				let n = t.charCodeAt(e + 1);
				n >= 56320 && n <= 57343 && (l = (r - 55296 << 10) + 65536 | n - 56320, u = !0);
			}
			i && (a[e] = c, u && (a[e + 1] = c), l <= 127 ? o[c + 0] = e : l <= 2047 ? (o[c + 0] = e, o[c + 1] = e) : l <= 65535 ? (o[c + 0] = e, o[c + 1] = e, o[c + 2] = e) : (o[c + 0] = e, o[c + 1] = e, o[c + 2] = e, o[c + 3] = e)), l <= 127 ? s[c++] = l : l <= 2047 ? (s[c++] = 192 | (l & 1984) >>> 6, s[c++] = 128 | (l & 63) >>> 0) : l <= 65535 ? (s[c++] = 224 | (l & 61440) >>> 12, s[c++] = 128 | (l & 4032) >>> 6, s[c++] = 128 | (l & 63) >>> 0) : (s[c++] = 240 | (l & 1835008) >>> 18, s[c++] = 128 | (l & 258048) >>> 12, s[c++] = 128 | (l & 4032) >>> 6, s[c++] = 128 | (l & 63) >>> 0), u && e++;
		}
		this.utf16Length = n, this.utf8Length = r, this.utf16Value = t, this.utf8Value = s, this.utf16OffsetToUtf8 = a, this.utf8OffsetToUtf16 = o;
	}
	static _utf8ByteLength(e) {
		let t = 0;
		for (let n = 0, r = e.length; n < r; n++) {
			let i = e.charCodeAt(n), a = i, o = !1;
			if (i >= 55296 && i <= 56319 && n + 1 < r) {
				let t = e.charCodeAt(n + 1);
				t >= 56320 && t <= 57343 && (a = (i - 55296 << 10) + 65536 | t - 56320, o = !0);
			}
			t += a <= 127 ? 1 : a <= 2047 ? 2 : a <= 65535 ? 3 : 4, o && n++;
		}
		return t;
	}
	createString(e) {
		let t = e.omalloc(this.utf8Length);
		return e.HEAPU8.set(this.utf8Value, t), t;
	}
}, kg = class e {
	constructor(t) {
		if (V(this, "id", ++e.LAST_ID), V(this, "_onigBinding"), V(this, "content"), V(this, "utf16Length"), V(this, "utf8Length"), V(this, "utf16OffsetToUtf8"), V(this, "utf8OffsetToUtf16"), V(this, "ptr"), !H) throw new bg("Must invoke loadWasm first.");
		this._onigBinding = H, this.content = t;
		let n = new Og(t);
		this.utf16Length = n.utf16Length, this.utf8Length = n.utf8Length, this.utf16OffsetToUtf8 = n.utf16OffsetToUtf8, this.utf8OffsetToUtf16 = n.utf8OffsetToUtf16, this.utf8Length < 1e4 && !e._sharedPtrInUse ? (e._sharedPtr ||= H.omalloc(1e4), e._sharedPtrInUse = !0, H.HEAPU8.set(n.utf8Value, e._sharedPtr), this.ptr = e._sharedPtr) : this.ptr = n.createString(H);
	}
	convertUtf8OffsetToUtf16(e) {
		return this.utf8OffsetToUtf16 ? e < 0 ? 0 : e > this.utf8Length ? this.utf16Length : this.utf8OffsetToUtf16[e] : e;
	}
	convertUtf16OffsetToUtf8(e) {
		return this.utf16OffsetToUtf8 ? e < 0 ? 0 : e > this.utf16Length ? this.utf8Length : this.utf16OffsetToUtf8[e] : e;
	}
	dispose() {
		this.ptr === e._sharedPtr ? e._sharedPtrInUse = !1 : this._onigBinding.ofree(this.ptr);
	}
};
V(kg, "LAST_ID", 0), V(kg, "_sharedPtr", 0), V(kg, "_sharedPtrInUse", !1);
var Ag = kg, jg = class {
	constructor(e) {
		if (V(this, "_onigBinding"), V(this, "_ptr"), !H) throw new bg("Must invoke loadWasm first.");
		let t = [], n = [];
		for (let r = 0, i = e.length; r < i; r++) {
			let i = new Og(e[r]);
			t[r] = i.createString(H), n[r] = i.utf8Length;
		}
		let r = H.omalloc(4 * e.length);
		H.HEAPU32.set(t, r / 4);
		let i = H.omalloc(4 * e.length);
		H.HEAPU32.set(n, i / 4);
		let a = H.createOnigScanner(r, i, e.length);
		for (let n = 0, r = e.length; n < r; n++) H.ofree(t[n]);
		H.ofree(i), H.ofree(r), a === 0 && Dg(H), this._onigBinding = H, this._ptr = a;
	}
	dispose() {
		this._onigBinding.freeOnigScanner(this._ptr);
	}
	findNextMatchSync(e, t, n) {
		let r = 0;
		if (typeof n == "number" && (r = n), typeof e == "string") {
			e = new Ag(e);
			let n = this._findNextMatchSync(e, t, !1, r);
			return e.dispose(), n;
		}
		return this._findNextMatchSync(e, t, !1, r);
	}
	_findNextMatchSync(e, t, n, r) {
		let i = this._onigBinding, a = i.findNextOnigScannerMatch(this._ptr, e.id, e.ptr, e.utf8Length, e.convertUtf16OffsetToUtf8(t), r);
		if (a === 0) return null;
		let o = i.HEAPU32, s = a / 4, c = o[s++], l = o[s++], u = [];
		for (let t = 0; t < l; t++) {
			let n = e.convertUtf8OffsetToUtf16(o[s++]), r = e.convertUtf8OffsetToUtf16(o[s++]);
			u[t] = {
				start: n,
				end: r,
				length: r - n
			};
		}
		return {
			index: c,
			captureIndices: u
		};
	}
};
function Mg(e) {
	return typeof e.instantiator == "function";
}
function Ng(e) {
	return typeof e.default == "function";
}
function Pg(e) {
	return e.data !== void 0;
}
function Fg(e) {
	return typeof Response < "u" && e instanceof Response;
}
function Ig(e) {
	return typeof ArrayBuffer < "u" && (e instanceof ArrayBuffer || ArrayBuffer.isView(e)) || typeof Buffer < "u" && Buffer.isBuffer?.(e) || typeof SharedArrayBuffer < "u" && e instanceof SharedArrayBuffer || typeof Uint32Array < "u" && e instanceof Uint32Array;
}
var Lg;
function Rg(e) {
	if (Lg) return Lg;
	async function t() {
		H = await wg(async (t) => {
			let n = e;
			return n = await n, typeof n == "function" && (n = await n(t)), typeof n == "function" && (n = await n(t)), Mg(n) ? n = await n.instantiator(t) : Ng(n) ? n = await n.default(t) : (Pg(n) && (n = n.data), Fg(n) ? n = typeof WebAssembly.instantiateStreaming == "function" ? await Bg(n)(t) : await Vg(n)(t) : Ig(n) || n instanceof WebAssembly.Module ? n = await zg(n)(t) : "default" in n && n.default instanceof WebAssembly.Module && (n = await zg(n.default)(t))), "instance" in n && (n = n.instance), "exports" in n && (n = n.exports), n;
		});
	}
	return Lg = t(), Lg;
}
function zg(e) {
	return (t) => WebAssembly.instantiate(e, t);
}
function Bg(e) {
	return (t) => WebAssembly.instantiateStreaming(e, t);
}
function Vg(e) {
	return async (t) => {
		let n = await e.arrayBuffer();
		return WebAssembly.instantiate(n, t);
	};
}
var Hg;
function Ug(e) {
	Hg = e;
}
function Wg() {
	return Hg;
}
async function Gg(e) {
	return e && await Rg(e), {
		createScanner(e) {
			return new jg(e.map((e) => typeof e == "string" ? e : e.source));
		},
		createString(e) {
			return new Ag(e);
		}
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/shiki@4.4.3/node_modules/shiki/dist/engine-oniguruma.mjs
var Kg = /* @__PURE__ */ gg({});
vg(Kg, yg);
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/shiki@4.4.3/node_modules/shiki/dist/themes.mjs
var qg = [
	{
		id: "andromeeda",
		displayName: "Andromeeda",
		type: "dark",
		import: (() => import("./andromeeda-DRCTLWXw.js"))
	},
	{
		id: "aurora-x",
		displayName: "Aurora X",
		type: "dark",
		import: (() => import("./aurora-x-CeMtXasE.js"))
	},
	{
		id: "ayu-dark",
		displayName: "Ayu Dark",
		type: "dark",
		import: (() => import("./ayu-dark-zrnvwvVb.js"))
	},
	{
		id: "ayu-light",
		displayName: "Ayu Light",
		type: "light",
		import: (() => import("./ayu-light-DSg1k9ze.js"))
	},
	{
		id: "ayu-mirage",
		displayName: "Ayu Mirage",
		type: "dark",
		import: (() => import("./ayu-mirage-BH72BxjV.js"))
	},
	{
		id: "catppuccin-frappe",
		displayName: "Catppuccin Frappé",
		type: "dark",
		import: (() => import("./catppuccin-frappe-DG6GEQic.js"))
	},
	{
		id: "catppuccin-latte",
		displayName: "Catppuccin Latte",
		type: "light",
		import: (() => import("./catppuccin-latte-B0ZEVDMa.js"))
	},
	{
		id: "catppuccin-macchiato",
		displayName: "Catppuccin Macchiato",
		type: "dark",
		import: (() => import("./catppuccin-macchiato-C4Vu06CM.js"))
	},
	{
		id: "catppuccin-mocha",
		displayName: "Catppuccin Mocha",
		type: "dark",
		import: (() => import("./catppuccin-mocha-CfFKvdkq.js"))
	},
	{
		id: "dark-plus",
		displayName: "Dark Plus",
		type: "dark",
		import: (() => import("./dark-plus-C7lJBQ5M.js"))
	},
	{
		id: "dracula",
		displayName: "Dracula Theme",
		type: "dark",
		import: (() => import("./dracula-CEp_pxEe.js"))
	},
	{
		id: "dracula-soft",
		displayName: "Dracula Theme Soft",
		type: "dark",
		import: (() => import("./dracula-soft-DycQrK5q.js"))
	},
	{
		id: "everforest-dark",
		displayName: "Everforest Dark",
		type: "dark",
		import: (() => import("./everforest-dark-BJan6csK.js"))
	},
	{
		id: "everforest-light",
		displayName: "Everforest Light",
		type: "light",
		import: (() => import("./everforest-light-BHeLiIWT.js"))
	},
	{
		id: "github-dark",
		displayName: "GitHub Dark",
		type: "dark",
		import: (() => import("./github-dark-CxbipmsT.js"))
	},
	{
		id: "github-dark-default",
		displayName: "GitHub Dark Default",
		type: "dark",
		import: (() => import("./github-dark-default-9vJ0Go7A.js"))
	},
	{
		id: "github-dark-dimmed",
		displayName: "GitHub Dark Dimmed",
		type: "dark",
		import: (() => import("./github-dark-dimmed-CGvOr072.js"))
	},
	{
		id: "github-dark-high-contrast",
		displayName: "GitHub Dark High Contrast",
		type: "dark",
		import: (() => import("./github-dark-high-contrast-Jmi9Mmmu.js"))
	},
	{
		id: "github-light",
		displayName: "GitHub Light",
		type: "light",
		import: (() => import("./github-light-B87L7I7E.js"))
	},
	{
		id: "github-light-default",
		displayName: "GitHub Light Default",
		type: "light",
		import: (() => import("./github-light-default-MzCwh0gP.js"))
	},
	{
		id: "github-light-high-contrast",
		displayName: "GitHub Light High Contrast",
		type: "light",
		import: (() => import("./github-light-high-contrast-Cs7OeFWR.js"))
	},
	{
		id: "gruvbox-dark-hard",
		displayName: "Gruvbox Dark Hard",
		type: "dark",
		import: (() => import("./gruvbox-dark-hard-CnDNbyU3.js"))
	},
	{
		id: "gruvbox-dark-medium",
		displayName: "Gruvbox Dark Medium",
		type: "dark",
		import: (() => import("./gruvbox-dark-medium-0UUI_pxh.js"))
	},
	{
		id: "gruvbox-dark-soft",
		displayName: "Gruvbox Dark Soft",
		type: "dark",
		import: (() => import("./gruvbox-dark-soft-CPfzslsp.js"))
	},
	{
		id: "gruvbox-light-hard",
		displayName: "Gruvbox Light Hard",
		type: "light",
		import: (() => import("./gruvbox-light-hard-C5IUY3h2.js"))
	},
	{
		id: "gruvbox-light-medium",
		displayName: "Gruvbox Light Medium",
		type: "light",
		import: (() => import("./gruvbox-light-medium-C3Jnjqhv.js"))
	},
	{
		id: "gruvbox-light-soft",
		displayName: "Gruvbox Light Soft",
		type: "light",
		import: (() => import("./gruvbox-light-soft-BgmCSK-1.js"))
	},
	{
		id: "horizon",
		displayName: "Horizon",
		type: "dark",
		import: (() => import("./horizon-B8f8BfKS.js"))
	},
	{
		id: "horizon-bright",
		displayName: "Horizon Bright",
		type: "light",
		import: (() => import("./horizon-bright-BfE2WwdS.js"))
	},
	{
		id: "houston",
		displayName: "Houston",
		type: "dark",
		import: (() => import("./houston-Dvy6uNNb.js"))
	},
	{
		id: "kanagawa-dragon",
		displayName: "Kanagawa Dragon",
		type: "dark",
		import: (() => import("./kanagawa-dragon-Cf_Hv9-4.js"))
	},
	{
		id: "kanagawa-lotus",
		displayName: "Kanagawa Lotus",
		type: "light",
		import: (() => import("./kanagawa-lotus-C7ACJSZr.js"))
	},
	{
		id: "kanagawa-wave",
		displayName: "Kanagawa Wave",
		type: "dark",
		import: (() => import("./kanagawa-wave-BwUoAOO1.js"))
	},
	{
		id: "laserwave",
		displayName: "LaserWave",
		type: "dark",
		import: (() => import("./laserwave-D3XTRaze.js"))
	},
	{
		id: "light-plus",
		displayName: "Light Plus",
		type: "light",
		import: (() => import("./light-plus-pU6mLZk8.js"))
	},
	{
		id: "material-theme",
		displayName: "Material Theme",
		type: "dark",
		import: (() => import("./material-theme-D2vTnQWT.js"))
	},
	{
		id: "material-theme-darker",
		displayName: "Material Theme Darker",
		type: "dark",
		import: (() => import("./material-theme-darker-qrpn-Hgf.js"))
	},
	{
		id: "material-theme-lighter",
		displayName: "Material Theme Lighter",
		type: "light",
		import: (() => import("./material-theme-lighter-DMebwIZI.js"))
	},
	{
		id: "material-theme-ocean",
		displayName: "Material Theme Ocean",
		type: "dark",
		import: (() => import("./material-theme-ocean-DmD1ZGbL.js"))
	},
	{
		id: "material-theme-palenight",
		displayName: "Material Theme Palenight",
		type: "dark",
		import: (() => import("./material-theme-palenight-CVBmEfIR.js"))
	},
	{
		id: "min-dark",
		displayName: "Min Dark",
		type: "dark",
		import: (() => import("./min-dark-leGu_qqQ.js"))
	},
	{
		id: "min-light",
		displayName: "Min Light",
		type: "light",
		import: (() => import("./min-light-B8fpQaL0.js"))
	},
	{
		id: "monokai",
		displayName: "Monokai",
		type: "dark",
		import: (() => import("./monokai-Dr9G2Xhp.js"))
	},
	{
		id: "night-owl",
		displayName: "Night Owl",
		type: "dark",
		import: (() => import("./night-owl-BRYyRfFA.js"))
	},
	{
		id: "night-owl-light",
		displayName: "Night Owl Light",
		type: "light",
		import: (() => import("./night-owl-light-CWlNqNrK.js"))
	},
	{
		id: "nord",
		displayName: "Nord",
		type: "dark",
		import: (() => import("./nord-l0IUDAXC.js"))
	},
	{
		id: "one-dark-pro",
		displayName: "One Dark Pro",
		type: "dark",
		import: (() => import("./one-dark-pro-BAIjJZ46.js"))
	},
	{
		id: "one-light",
		displayName: "One Light",
		type: "light",
		import: (() => import("./one-light-GE97gL5J.js"))
	},
	{
		id: "plastic",
		displayName: "Plastic",
		type: "dark",
		import: (() => import("./plastic-CE6A_JhB.js"))
	},
	{
		id: "poimandres",
		displayName: "Poimandres",
		type: "dark",
		import: (() => import("./poimandres-B0h3MPsA.js"))
	},
	{
		id: "red",
		displayName: "Red",
		type: "dark",
		import: (() => import("./red-DZJD1Oiu.js"))
	},
	{
		id: "rose-pine",
		displayName: "Rosé Pine",
		type: "dark",
		import: (() => import("./rose-pine-CYTRor7S.js"))
	},
	{
		id: "rose-pine-dawn",
		displayName: "Rosé Pine Dawn",
		type: "light",
		import: (() => import("./rose-pine-dawn-CkK1Mjri.js"))
	},
	{
		id: "rose-pine-moon",
		displayName: "Rosé Pine Moon",
		type: "dark",
		import: (() => import("./rose-pine-moon-YOX4EwnZ.js"))
	},
	{
		id: "slack-dark",
		displayName: "Slack Dark",
		type: "dark",
		import: (() => import("./slack-dark-BqikXsny.js"))
	},
	{
		id: "slack-ochin",
		displayName: "Slack Ochin",
		type: "light",
		import: (() => import("./slack-ochin-Ck4aoOYi.js"))
	},
	{
		id: "snazzy-light",
		displayName: "Snazzy Light",
		type: "light",
		import: (() => import("./snazzy-light-D21fgPcD.js"))
	},
	{
		id: "solarized-dark",
		displayName: "Solarized Dark",
		type: "dark",
		import: (() => import("./solarized-dark-DWCcw8uD.js"))
	},
	{
		id: "solarized-light",
		displayName: "Solarized Light",
		type: "light",
		import: (() => import("./solarized-light-Dpu5DAK5.js"))
	},
	{
		id: "synthwave-84",
		displayName: "Synthwave '84",
		type: "dark",
		import: (() => import("./synthwave-84-CXAThBj_.js"))
	},
	{
		id: "tokyo-night",
		displayName: "Tokyo Night",
		type: "dark",
		import: (() => import("./tokyo-night-DoE-Dxrn.js"))
	},
	{
		id: "vesper",
		displayName: "Vesper",
		type: "dark",
		import: (() => import("./vesper-BZlCmcR-.js"))
	},
	{
		id: "vitesse-black",
		displayName: "Vitesse Black",
		type: "dark",
		import: (() => import("./vitesse-black-DzYY4srG.js"))
	},
	{
		id: "vitesse-dark",
		displayName: "Vitesse Dark",
		type: "dark",
		import: (() => import("./vitesse-dark-Cviwvpz9.js"))
	},
	{
		id: "vitesse-light",
		displayName: "Vitesse Light",
		type: "light",
		import: (() => import("./vitesse-light-DyPXV4Ou.js"))
	}
], Jg = Object.fromEntries(qg.map((e) => [e.id, e.import])), U = class extends Error {
	constructor(e) {
		super(e), this.name = "ShikiError";
	}
};
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@shikijs+vscode-textmate@10.0.2/node_modules/@shikijs/vscode-textmate/dist/index.js
function Yg(e) {
	return Xg(e);
}
function Xg(e) {
	return Array.isArray(e) ? Zg(e) : e instanceof RegExp ? e : typeof e == "object" ? Qg(e) : e;
}
function Zg(e) {
	let t = [];
	for (let n = 0, r = e.length; n < r; n++) t[n] = Xg(e[n]);
	return t;
}
function Qg(e) {
	let t = {};
	for (let n in e) t[n] = Xg(e[n]);
	return t;
}
function $g(e, ...t) {
	return t.forEach((t) => {
		for (let n in t) e[n] = t[n];
	}), e;
}
function e_(e) {
	let t = ~e.lastIndexOf("/") || ~e.lastIndexOf("\\");
	return t === 0 ? e : ~t === e.length - 1 ? e_(e.substring(0, e.length - 1)) : e.substr(~t + 1);
}
var t_ = /\$(\d+)|\${(\d+):\/(downcase|upcase)}/g, n_ = class {
	static hasCaptures(e) {
		return e !== null && (t_.lastIndex = 0, t_.test(e));
	}
	static replaceCaptures(e, t, n) {
		return e.replace(t_, (e, r, i, a) => {
			let o = n[parseInt(r || i, 10)];
			if (o) {
				let e = t.substring(o.start, o.end);
				for (; e[0] === ".";) e = e.substring(1);
				switch (a) {
					case "downcase": return e.toLowerCase();
					case "upcase": return e.toUpperCase();
					default: return e;
				}
			} else return e;
		});
	}
};
function r_(e, t) {
	return e < t ? -1 : +(e > t);
}
function i_(e, t) {
	if (e === null && t === null) return 0;
	if (!e) return -1;
	if (!t) return 1;
	let n = e.length, r = t.length;
	if (n === r) {
		for (let r = 0; r < n; r++) {
			let n = r_(e[r], t[r]);
			if (n !== 0) return n;
		}
		return 0;
	}
	return n - r;
}
function a_(e) {
	return !!(/^#[0-9a-f]{6}$/i.test(e) || /^#[0-9a-f]{8}$/i.test(e) || /^#[0-9a-f]{3}$/i.test(e) || /^#[0-9a-f]{4}$/i.test(e));
}
function o_(e) {
	return e.replace(/[\-\\\{\}\*\+\?\|\^\$\.\,\[\]\(\)\#\s]/g, "\\$&");
}
var s_ = class {
	constructor(e) {
		this.fn = e;
	}
	cache = /* @__PURE__ */ new Map();
	get(e) {
		if (this.cache.has(e)) return this.cache.get(e);
		let t = this.fn(e);
		return this.cache.set(e, t), t;
	}
}, c_ = class {
	constructor(e, t, n) {
		this._colorMap = e, this._defaults = t, this._root = n;
	}
	static createFromRawTheme(e, t) {
		return this.createFromParsedTheme(p_(e), t);
	}
	static createFromParsedTheme(e, t) {
		return h_(e, t);
	}
	_cachedMatchRoot = new s_((e) => this._root.match(e));
	getColorMap() {
		return this._colorMap.getColorMap();
	}
	getDefaults() {
		return this._defaults;
	}
	match(e) {
		if (e === null) return this._defaults;
		let t = e.scopeName, n = this._cachedMatchRoot.get(t).find((t) => u_(e.parent, t.parentScopes));
		return n ? new f_(n.fontStyle, n.foreground, n.background) : null;
	}
}, l_ = class e {
	constructor(e, t) {
		this.parent = e, this.scopeName = t;
	}
	static push(t, n) {
		for (let r of n) t = new e(t, r);
		return t;
	}
	static from(...t) {
		let n = null;
		for (let r = 0; r < t.length; r++) n = new e(n, t[r]);
		return n;
	}
	push(t) {
		return new e(this, t);
	}
	getSegments() {
		let e = this, t = [];
		for (; e;) t.push(e.scopeName), e = e.parent;
		return t.reverse(), t;
	}
	toString() {
		return this.getSegments().join(" ");
	}
	extends(e) {
		return this === e || this.parent !== null && this.parent.extends(e);
	}
	getExtensionIfDefined(e) {
		let t = [], n = this;
		for (; n && n !== e;) t.push(n.scopeName), n = n.parent;
		return n === e ? t.reverse() : void 0;
	}
};
function u_(e, t) {
	if (t.length === 0) return !0;
	for (let n = 0; n < t.length; n++) {
		let r = t[n], i = !1;
		if (r === ">") {
			if (n === t.length - 1) return !1;
			r = t[++n], i = !0;
		}
		for (; e && !d_(e.scopeName, r);) {
			if (i) return !1;
			e = e.parent;
		}
		if (!e) return !1;
		e = e.parent;
	}
	return !0;
}
function d_(e, t) {
	return t === e || e.startsWith(t) && e[t.length] === ".";
}
var f_ = class {
	constructor(e, t, n) {
		this.fontStyle = e, this.foregroundId = t, this.backgroundId = n;
	}
};
function p_(e) {
	if (!e || !e.settings || !Array.isArray(e.settings)) return [];
	let t = e.settings, n = [], r = 0;
	for (let e = 0, i = t.length; e < i; e++) {
		let i = t[e];
		if (!i.settings) continue;
		let a;
		if (typeof i.scope == "string") {
			let e = i.scope;
			e = e.replace(/^[,]+/, ""), e = e.replace(/[,]+$/, ""), a = e.split(",");
		} else a = Array.isArray(i.scope) ? i.scope : [""];
		let o = -1;
		if (typeof i.settings.fontStyle == "string") {
			o = 0;
			let e = i.settings.fontStyle.split(" ");
			for (let t = 0, n = e.length; t < n; t++) switch (e[t]) {
				case "italic":
					o |= 1;
					break;
				case "bold":
					o |= 2;
					break;
				case "underline":
					o |= 4;
					break;
				case "strikethrough": o |= 8;
			}
		}
		let s = null;
		typeof i.settings.foreground == "string" && a_(i.settings.foreground) && (s = i.settings.foreground);
		let c = null;
		typeof i.settings.background == "string" && a_(i.settings.background) && (c = i.settings.background);
		for (let t = 0, i = a.length; t < i; t++) {
			let i = a[t].trim().split(" "), l = i[i.length - 1], u = null;
			i.length > 1 && (u = i.slice(0, i.length - 1), u.reverse()), n[r++] = new m_(l, u, e, o, s, c);
		}
	}
	return n;
}
var m_ = class {
	constructor(e, t, n, r, i, a) {
		this.scope = e, this.parentScopes = t, this.index = n, this.fontStyle = r, this.foreground = i, this.background = a;
	}
}, W = /* @__PURE__ */ ((e) => (e[e.NotSet = -1] = "NotSet", e[e.None = 0] = "None", e[e.Italic = 1] = "Italic", e[e.Bold = 2] = "Bold", e[e.Underline = 4] = "Underline", e[e.Strikethrough = 8] = "Strikethrough", e))(W || {});
function h_(e, t) {
	e.sort((e, t) => {
		let n = r_(e.scope, t.scope);
		return n !== 0 || (n = i_(e.parentScopes, t.parentScopes), n !== 0) ? n : e.index - t.index;
	});
	let n = 0, r = "#000000", i = "#ffffff";
	for (; e.length >= 1 && e[0].scope === "";) {
		let t = e.shift();
		t.fontStyle !== -1 && (n = t.fontStyle), t.foreground !== null && (r = t.foreground), t.background !== null && (i = t.background);
	}
	let a = new g_(t), o = new f_(n, a.getId(r), a.getId(i)), s = new y_(new v_(0, null, -1, 0, 0), []);
	for (let t = 0, n = e.length; t < n; t++) {
		let n = e[t];
		s.insert(0, n.scope, n.parentScopes, n.fontStyle, a.getId(n.foreground), a.getId(n.background));
	}
	return new c_(a, o, s);
}
var g_ = class {
	_isFrozen;
	_lastColorId;
	_id2color;
	_color2id;
	constructor(e) {
		if (this._lastColorId = 0, this._id2color = [], this._color2id = /* @__PURE__ */ Object.create(null), Array.isArray(e)) {
			this._isFrozen = !0;
			for (let t = 0, n = e.length; t < n; t++) this._color2id[e[t]] = t, this._id2color[t] = e[t];
		} else this._isFrozen = !1;
	}
	getId(e) {
		if (e === null) return 0;
		e = e.toUpperCase();
		let t = this._color2id[e];
		if (t) return t;
		if (this._isFrozen) throw Error(`Missing color in color map - ${e}`);
		return t = ++this._lastColorId, this._color2id[e] = t, this._id2color[t] = e, t;
	}
	getColorMap() {
		return this._id2color.slice(0);
	}
}, __ = Object.freeze([]), v_ = class e {
	scopeDepth;
	parentScopes;
	fontStyle;
	foreground;
	background;
	constructor(e, t, n, r, i) {
		this.scopeDepth = e, this.parentScopes = t || __, this.fontStyle = n, this.foreground = r, this.background = i;
	}
	clone() {
		return new e(this.scopeDepth, this.parentScopes, this.fontStyle, this.foreground, this.background);
	}
	static cloneArr(e) {
		let t = [];
		for (let n = 0, r = e.length; n < r; n++) t[n] = e[n].clone();
		return t;
	}
	acceptOverwrite(e, t, n, r) {
		this.scopeDepth > e ? console.log("how did this happen?") : this.scopeDepth = e, t !== -1 && (this.fontStyle = t), n !== 0 && (this.foreground = n), r !== 0 && (this.background = r);
	}
}, y_ = class e {
	constructor(e, t = [], n = {}) {
		this._mainRule = e, this._children = n, this._rulesWithParentScopes = t;
	}
	_rulesWithParentScopes;
	static _cmpBySpecificity(e, t) {
		if (e.scopeDepth !== t.scopeDepth) return t.scopeDepth - e.scopeDepth;
		let n = 0, r = 0;
		for (; e.parentScopes[n] === ">" && n++, t.parentScopes[r] === ">" && r++, !(n >= e.parentScopes.length || r >= t.parentScopes.length);) {
			let i = t.parentScopes[r].length - e.parentScopes[n].length;
			if (i !== 0) return i;
			n++, r++;
		}
		return t.parentScopes.length - e.parentScopes.length;
	}
	match(t) {
		if (t !== "") {
			let e = t.indexOf("."), n, r;
			if (e === -1 ? (n = t, r = "") : (n = t.substring(0, e), r = t.substring(e + 1)), this._children.hasOwnProperty(n)) return this._children[n].match(r);
		}
		let n = this._rulesWithParentScopes.concat(this._mainRule);
		return n.sort(e._cmpBySpecificity), n;
	}
	insert(t, n, r, i, a, o) {
		if (n === "") {
			this._doInsertHere(t, r, i, a, o);
			return;
		}
		let s = n.indexOf("."), c, l;
		s === -1 ? (c = n, l = "") : (c = n.substring(0, s), l = n.substring(s + 1));
		let u;
		this._children.hasOwnProperty(c) ? u = this._children[c] : (u = new e(this._mainRule.clone(), v_.cloneArr(this._rulesWithParentScopes)), this._children[c] = u), u.insert(t + 1, l, r, i, a, o);
	}
	_doInsertHere(e, t, n, r, i) {
		if (t === null) {
			this._mainRule.acceptOverwrite(e, n, r, i);
			return;
		}
		for (let a = 0, o = this._rulesWithParentScopes.length; a < o; a++) {
			let o = this._rulesWithParentScopes[a];
			if (i_(o.parentScopes, t) === 0) {
				o.acceptOverwrite(e, n, r, i);
				return;
			}
		}
		n === -1 && (n = this._mainRule.fontStyle), r === 0 && (r = this._mainRule.foreground), i === 0 && (i = this._mainRule.background), this._rulesWithParentScopes.push(new v_(e, t, n, r, i));
	}
}, b_ = class e {
	static toBinaryStr(e) {
		return e.toString(2).padStart(32, "0");
	}
	static print(t) {
		let n = e.getLanguageId(t), r = e.getTokenType(t), i = e.getFontStyle(t), a = e.getForeground(t), o = e.getBackground(t);
		console.log({
			languageId: n,
			tokenType: r,
			fontStyle: i,
			foreground: a,
			background: o
		});
	}
	static getLanguageId(e) {
		return (e & 255) >>> 0;
	}
	static getTokenType(e) {
		return (e & 768) >>> 8;
	}
	static containsBalancedBrackets(e) {
		return !!(e & 1024);
	}
	static getFontStyle(e) {
		return (e & 30720) >>> 11;
	}
	static getForeground(e) {
		return (e & 16744448) >>> 15;
	}
	static getBackground(e) {
		return (e & 4278190080) >>> 24;
	}
	static set(t, n, r, i, a, o, s) {
		let c = e.getLanguageId(t), l = e.getTokenType(t), u = +!!e.containsBalancedBrackets(t), d = e.getFontStyle(t), f = e.getForeground(t), p = e.getBackground(t);
		return n !== 0 && (c = n), r !== 8 && (l = S_(r)), i !== null && (u = +!!i), a !== -1 && (d = a), o !== 0 && (f = o), s !== 0 && (p = s), (c << 0 | l << 8 | u << 10 | d << 11 | f << 15 | p << 24) >>> 0;
	}
};
function x_(e) {
	return e;
}
function S_(e) {
	return e;
}
function C_(e, t) {
	let n = [], r = T_(e), i = r.next();
	for (; i !== null;) {
		let e = 0;
		if (i.length === 2 && i.charAt(1) === ":") {
			switch (i.charAt(0)) {
				case "R":
					e = 1;
					break;
				case "L":
					e = -1;
					break;
				default: console.log(`Unknown priority ${i} in scope selector`);
			}
			i = r.next();
		}
		let t = o();
		if (n.push({
			matcher: t,
			priority: e
		}), i !== ",") break;
		i = r.next();
	}
	return n;
	function a() {
		if (i === "-") {
			i = r.next();
			let e = a();
			return (t) => !!e && !e(t);
		}
		if (i === "(") {
			i = r.next();
			let e = s();
			return i === ")" && (i = r.next()), e;
		}
		if (w_(i)) {
			let e = [];
			do
				e.push(i), i = r.next();
			while (w_(i));
			return (n) => t(e, n);
		}
		return null;
	}
	function o() {
		let e = [], t = a();
		for (; t;) e.push(t), t = a();
		return (t) => e.every((e) => e(t));
	}
	function s() {
		let e = [], t = o();
		for (; t && (e.push(t), i === "|" || i === ",");) {
			do
				i = r.next();
			while (i === "|" || i === ",");
			t = o();
		}
		return (t) => e.some((e) => e(t));
	}
}
function w_(e) {
	return !!e && !!e.match(/[\w\.:]+/);
}
function T_(e) {
	let t = /([LR]:|[\w\.:][\w\.:\-]*|[\,\|\-\(\)])/g, n = t.exec(e);
	return { next: () => {
		if (!n) return null;
		let r = n[0];
		return n = t.exec(e), r;
	} };
}
function E_(e) {
	typeof e.dispose == "function" && e.dispose();
}
var D_ = class {
	constructor(e) {
		this.scopeName = e;
	}
	toKey() {
		return this.scopeName;
	}
}, O_ = class {
	constructor(e, t) {
		this.scopeName = e, this.ruleName = t;
	}
	toKey() {
		return `${this.scopeName}#${this.ruleName}`;
	}
}, k_ = class {
	_references = [];
	_seenReferenceKeys = /* @__PURE__ */ new Set();
	get references() {
		return this._references;
	}
	visitedRule = /* @__PURE__ */ new Set();
	add(e) {
		let t = e.toKey();
		this._seenReferenceKeys.has(t) || (this._seenReferenceKeys.add(t), this._references.push(e));
	}
}, A_ = class {
	constructor(e, t) {
		this.repo = e, this.initialScopeName = t, this.seenFullScopeRequests.add(this.initialScopeName), this.Q = [new D_(this.initialScopeName)];
	}
	seenFullScopeRequests = /* @__PURE__ */ new Set();
	seenPartialScopeRequests = /* @__PURE__ */ new Set();
	Q;
	processQueue() {
		let e = this.Q;
		this.Q = [];
		let t = new k_();
		for (let n of e) j_(n, this.initialScopeName, this.repo, t);
		for (let e of t.references) if (e instanceof D_) {
			if (this.seenFullScopeRequests.has(e.scopeName)) continue;
			this.seenFullScopeRequests.add(e.scopeName), this.Q.push(e);
		} else {
			if (this.seenFullScopeRequests.has(e.scopeName) || this.seenPartialScopeRequests.has(e.toKey())) continue;
			this.seenPartialScopeRequests.add(e.toKey()), this.Q.push(e);
		}
	}
};
function j_(e, t, n, r) {
	let i = n.lookup(e.scopeName);
	if (!i) {
		if (e.scopeName === t) throw Error(`No grammar provided for <${t}>`);
		return;
	}
	let a = n.lookup(t);
	e instanceof D_ ? N_({
		baseGrammar: a,
		selfGrammar: i
	}, r) : M_(e.ruleName, {
		baseGrammar: a,
		selfGrammar: i,
		repository: i.repository
	}, r);
	let o = n.injections(e.scopeName);
	if (o) for (let e of o) r.add(new D_(e));
}
function M_(e, t, n) {
	if (t.repository && t.repository[e]) {
		let r = t.repository[e];
		P_([r], t, n);
	}
}
function N_(e, t) {
	e.selfGrammar.patterns && Array.isArray(e.selfGrammar.patterns) && P_(e.selfGrammar.patterns, {
		...e,
		repository: e.selfGrammar.repository
	}, t), e.selfGrammar.injections && P_(Object.values(e.selfGrammar.injections), {
		...e,
		repository: e.selfGrammar.repository
	}, t);
}
function P_(e, t, n) {
	for (let r of e) {
		if (n.visitedRule.has(r)) continue;
		n.visitedRule.add(r);
		let e = r.repository ? $g({}, t.repository, r.repository) : t.repository;
		Array.isArray(r.patterns) && P_(r.patterns, {
			...t,
			repository: e
		}, n);
		let i = r.include;
		if (!i) continue;
		let a = B_(i);
		switch (a.kind) {
			case 0:
				N_({
					...t,
					selfGrammar: t.baseGrammar
				}, n);
				break;
			case 1:
				N_(t, n);
				break;
			case 2:
				M_(a.ruleName, {
					...t,
					repository: e
				}, n);
				break;
			case 3:
			case 4:
				let r = a.scopeName === t.selfGrammar.scopeName ? t.selfGrammar : a.scopeName === t.baseGrammar.scopeName ? t.baseGrammar : void 0;
				if (r) {
					let i = {
						baseGrammar: t.baseGrammar,
						selfGrammar: r,
						repository: e
					};
					a.kind === 4 ? M_(a.ruleName, i, n) : N_(i, n);
				} else a.kind === 4 ? n.add(new O_(a.scopeName, a.ruleName)) : n.add(new D_(a.scopeName));
		}
	}
}
var F_ = class {
	kind = 0;
}, I_ = class {
	kind = 1;
}, L_ = class {
	constructor(e) {
		this.ruleName = e;
	}
	kind = 2;
}, R_ = class {
	constructor(e) {
		this.scopeName = e;
	}
	kind = 3;
}, z_ = class {
	constructor(e, t) {
		this.scopeName = e, this.ruleName = t;
	}
	kind = 4;
};
function B_(e) {
	if (e === "$base") return new F_();
	if (e === "$self") return new I_();
	let t = e.indexOf("#");
	return t === -1 ? new R_(e) : t === 0 ? new L_(e.substring(1)) : new z_(e.substring(0, t), e.substring(t + 1));
}
var V_ = /\\(\d+)/, H_ = /\\(\d+)/g, U_ = -1, W_ = -2;
function G_(e) {
	return e;
}
function K_(e) {
	return e;
}
var q_ = class {
	$location;
	id;
	_nameIsCapturing;
	_name;
	_contentNameIsCapturing;
	_contentName;
	constructor(e, t, n, r) {
		this.$location = e, this.id = t, this._name = n || null, this._nameIsCapturing = n_.hasCaptures(this._name), this._contentName = r || null, this._contentNameIsCapturing = n_.hasCaptures(this._contentName);
	}
	get debugName() {
		let e = this.$location ? `${e_(this.$location.filename)}:${this.$location.line}` : "unknown";
		return `${this.constructor.name}#${this.id} @ ${e}`;
	}
	getName(e, t) {
		return !this._nameIsCapturing || this._name === null || e === null || t === null ? this._name : n_.replaceCaptures(this._name, e, t);
	}
	getContentName(e, t) {
		return !this._contentNameIsCapturing || this._contentName === null ? this._contentName : n_.replaceCaptures(this._contentName, e, t);
	}
}, J_ = class extends q_ {
	retokenizeCapturedWithRuleId;
	constructor(e, t, n, r, i) {
		super(e, t, n, r), this.retokenizeCapturedWithRuleId = i;
	}
	dispose() {}
	collectPatterns(e, t) {
		throw Error("Not supported!");
	}
	compile(e, t) {
		throw Error("Not supported!");
	}
	compileAG(e, t, n, r) {
		throw Error("Not supported!");
	}
}, Y_ = class extends q_ {
	_match;
	captures;
	_cachedCompiledPatterns;
	constructor(e, t, n, r, i) {
		super(e, t, n, null), this._match = new ev(r, this.id), this.captures = i, this._cachedCompiledPatterns = null;
	}
	dispose() {
		this._cachedCompiledPatterns &&= (this._cachedCompiledPatterns.dispose(), null);
	}
	get debugMatchRegExp() {
		return `${this._match.source}`;
	}
	collectPatterns(e, t) {
		t.push(this._match);
	}
	compile(e, t) {
		return this._getCachedCompiledPatterns(e).compile(e);
	}
	compileAG(e, t, n, r) {
		return this._getCachedCompiledPatterns(e).compileAG(e, n, r);
	}
	_getCachedCompiledPatterns(e) {
		return this._cachedCompiledPatterns || (this._cachedCompiledPatterns = new tv(), this.collectPatterns(e, this._cachedCompiledPatterns)), this._cachedCompiledPatterns;
	}
}, X_ = class extends q_ {
	hasMissingPatterns;
	patterns;
	_cachedCompiledPatterns;
	constructor(e, t, n, r, i) {
		super(e, t, n, r), this.patterns = i.patterns, this.hasMissingPatterns = i.hasMissingPatterns, this._cachedCompiledPatterns = null;
	}
	dispose() {
		this._cachedCompiledPatterns &&= (this._cachedCompiledPatterns.dispose(), null);
	}
	collectPatterns(e, t) {
		for (let n of this.patterns) e.getRule(n).collectPatterns(e, t);
	}
	compile(e, t) {
		return this._getCachedCompiledPatterns(e).compile(e);
	}
	compileAG(e, t, n, r) {
		return this._getCachedCompiledPatterns(e).compileAG(e, n, r);
	}
	_getCachedCompiledPatterns(e) {
		return this._cachedCompiledPatterns || (this._cachedCompiledPatterns = new tv(), this.collectPatterns(e, this._cachedCompiledPatterns)), this._cachedCompiledPatterns;
	}
}, Z_ = class extends q_ {
	_begin;
	beginCaptures;
	_end;
	endHasBackReferences;
	endCaptures;
	applyEndPatternLast;
	hasMissingPatterns;
	patterns;
	_cachedCompiledPatterns;
	constructor(e, t, n, r, i, a, o, s, c, l) {
		super(e, t, n, r), this._begin = new ev(i, this.id), this.beginCaptures = a, this._end = new ev(o || "￿", -1), this.endHasBackReferences = this._end.hasBackReferences, this.endCaptures = s, this.applyEndPatternLast = c || !1, this.patterns = l.patterns, this.hasMissingPatterns = l.hasMissingPatterns, this._cachedCompiledPatterns = null;
	}
	dispose() {
		this._cachedCompiledPatterns &&= (this._cachedCompiledPatterns.dispose(), null);
	}
	get debugBeginRegExp() {
		return `${this._begin.source}`;
	}
	get debugEndRegExp() {
		return `${this._end.source}`;
	}
	getEndWithResolvedBackReferences(e, t) {
		return this._end.resolveBackReferences(e, t);
	}
	collectPatterns(e, t) {
		t.push(this._begin);
	}
	compile(e, t) {
		return this._getCachedCompiledPatterns(e, t).compile(e);
	}
	compileAG(e, t, n, r) {
		return this._getCachedCompiledPatterns(e, t).compileAG(e, n, r);
	}
	_getCachedCompiledPatterns(e, t) {
		if (!this._cachedCompiledPatterns) {
			this._cachedCompiledPatterns = new tv();
			for (let t of this.patterns) e.getRule(t).collectPatterns(e, this._cachedCompiledPatterns);
			this.applyEndPatternLast ? this._cachedCompiledPatterns.push(this._end.hasBackReferences ? this._end.clone() : this._end) : this._cachedCompiledPatterns.unshift(this._end.hasBackReferences ? this._end.clone() : this._end);
		}
		return this._end.hasBackReferences && (this.applyEndPatternLast ? this._cachedCompiledPatterns.setSource(this._cachedCompiledPatterns.length() - 1, t) : this._cachedCompiledPatterns.setSource(0, t)), this._cachedCompiledPatterns;
	}
}, Q_ = class extends q_ {
	_begin;
	beginCaptures;
	whileCaptures;
	_while;
	whileHasBackReferences;
	hasMissingPatterns;
	patterns;
	_cachedCompiledPatterns;
	_cachedCompiledWhilePatterns;
	constructor(e, t, n, r, i, a, o, s, c) {
		super(e, t, n, r), this._begin = new ev(i, this.id), this.beginCaptures = a, this.whileCaptures = s, this._while = new ev(o, W_), this.whileHasBackReferences = this._while.hasBackReferences, this.patterns = c.patterns, this.hasMissingPatterns = c.hasMissingPatterns, this._cachedCompiledPatterns = null, this._cachedCompiledWhilePatterns = null;
	}
	dispose() {
		this._cachedCompiledPatterns &&= (this._cachedCompiledPatterns.dispose(), null), this._cachedCompiledWhilePatterns &&= (this._cachedCompiledWhilePatterns.dispose(), null);
	}
	get debugBeginRegExp() {
		return `${this._begin.source}`;
	}
	get debugWhileRegExp() {
		return `${this._while.source}`;
	}
	getWhileWithResolvedBackReferences(e, t) {
		return this._while.resolveBackReferences(e, t);
	}
	collectPatterns(e, t) {
		t.push(this._begin);
	}
	compile(e, t) {
		return this._getCachedCompiledPatterns(e).compile(e);
	}
	compileAG(e, t, n, r) {
		return this._getCachedCompiledPatterns(e).compileAG(e, n, r);
	}
	_getCachedCompiledPatterns(e) {
		if (!this._cachedCompiledPatterns) {
			this._cachedCompiledPatterns = new tv();
			for (let t of this.patterns) e.getRule(t).collectPatterns(e, this._cachedCompiledPatterns);
		}
		return this._cachedCompiledPatterns;
	}
	compileWhile(e, t) {
		return this._getCachedCompiledWhilePatterns(e, t).compile(e);
	}
	compileWhileAG(e, t, n, r) {
		return this._getCachedCompiledWhilePatterns(e, t).compileAG(e, n, r);
	}
	_getCachedCompiledWhilePatterns(e, t) {
		return this._cachedCompiledWhilePatterns || (this._cachedCompiledWhilePatterns = new tv(), this._cachedCompiledWhilePatterns.push(this._while.hasBackReferences ? this._while.clone() : this._while)), this._while.hasBackReferences && this._cachedCompiledWhilePatterns.setSource(0, t || "￿"), this._cachedCompiledWhilePatterns;
	}
}, $_ = class e {
	static createCaptureRule(e, t, n, r, i) {
		return e.registerRule((e) => new J_(t, e, n, r, i));
	}
	static getCompiledRuleId(t, n, r) {
		return t.id || n.registerRule((i) => {
			if (t.id = i, t.match) return new Y_(t.$vscodeTextmateLocation, t.id, t.name, t.match, e._compileCaptures(t.captures, n, r));
			if (t.begin === void 0) {
				t.repository && (r = $g({}, r, t.repository));
				let i = t.patterns;
				return i === void 0 && t.include && (i = [{ include: t.include }]), new X_(t.$vscodeTextmateLocation, t.id, t.name, t.contentName, e._compilePatterns(i, n, r));
			}
			return t.while ? new Q_(t.$vscodeTextmateLocation, t.id, t.name, t.contentName, t.begin, e._compileCaptures(t.beginCaptures || t.captures, n, r), t.while, e._compileCaptures(t.whileCaptures || t.captures, n, r), e._compilePatterns(t.patterns, n, r)) : new Z_(t.$vscodeTextmateLocation, t.id, t.name, t.contentName, t.begin, e._compileCaptures(t.beginCaptures || t.captures, n, r), t.end, e._compileCaptures(t.endCaptures || t.captures, n, r), t.applyEndPatternLast, e._compilePatterns(t.patterns, n, r));
		}), t.id;
	}
	static _compileCaptures(t, n, r) {
		let i = [];
		if (t) {
			let a = 0;
			for (let e in t) {
				if (e === "$vscodeTextmateLocation") continue;
				let t = parseInt(e, 10);
				t > a && (a = t);
			}
			for (let e = 0; e <= a; e++) i[e] = null;
			for (let a in t) {
				if (a === "$vscodeTextmateLocation") continue;
				let o = parseInt(a, 10), s = 0;
				t[a].patterns && (s = e.getCompiledRuleId(t[a], n, r)), i[o] = e.createCaptureRule(n, t[a].$vscodeTextmateLocation, t[a].name, t[a].contentName, s);
			}
		}
		return i;
	}
	static _compilePatterns(t, n, r) {
		let i = [];
		if (t) for (let a = 0, o = t.length; a < o; a++) {
			let o = t[a], s = -1;
			if (o.include) {
				let t = B_(o.include);
				switch (t.kind) {
					case 0:
					case 1:
						s = e.getCompiledRuleId(r[o.include], n, r);
						break;
					case 2:
						let i = r[t.ruleName];
						i && (s = e.getCompiledRuleId(i, n, r));
						break;
					case 3:
					case 4:
						let a = t.scopeName, c = t.kind === 4 ? t.ruleName : null, l = n.getExternalGrammar(a, r);
						if (l) {
							if (c) {
								let t = l.repository[c];
								t && (s = e.getCompiledRuleId(t, n, l.repository));
							} else s = e.getCompiledRuleId(l.repository.$self, n, l.repository);
						}
				}
			} else s = e.getCompiledRuleId(o, n, r);
			if (s !== -1) {
				let e = n.getRule(s), t = !1;
				if ((e instanceof X_ || e instanceof Z_ || e instanceof Q_) && e.hasMissingPatterns && e.patterns.length === 0 && (t = !0), t) continue;
				i.push(s);
			}
		}
		return {
			patterns: i,
			hasMissingPatterns: (t ? t.length : 0) !== i.length
		};
	}
}, ev = class e {
	source;
	ruleId;
	hasAnchor;
	hasBackReferences;
	_anchorCache;
	constructor(e, t) {
		if (e && typeof e == "string") {
			let t = e.length, n = 0, r = [], i = !1;
			for (let a = 0; a < t; a++) if (e.charAt(a) === "\\" && a + 1 < t) {
				let t = e.charAt(a + 1);
				t === "z" ? (r.push(e.substring(n, a)), r.push("$(?!\\n)(?<!\\n)"), n = a + 2) : (t === "A" || t === "G") && (i = !0), a++;
			}
			this.hasAnchor = i, n === 0 ? this.source = e : (r.push(e.substring(n, t)), this.source = r.join(""));
		} else this.hasAnchor = !1, this.source = e;
		this._anchorCache = this.hasAnchor ? this._buildAnchorCache() : null, this.ruleId = t, this.hasBackReferences = typeof this.source == "string" && V_.test(this.source);
	}
	clone() {
		return new e(this.source, this.ruleId);
	}
	setSource(e) {
		this.source !== e && (this.source = e, this.hasAnchor && (this._anchorCache = this._buildAnchorCache()));
	}
	resolveBackReferences(e, t) {
		if (typeof this.source != "string") throw Error("This method should only be called if the source is a string");
		let n = t.map((t) => e.substring(t.start, t.end));
		return H_.lastIndex = 0, this.source.replace(H_, (e, t) => o_(n[parseInt(t, 10)] || ""));
	}
	_buildAnchorCache() {
		if (typeof this.source != "string") throw Error("This method should only be called if the source is a string");
		let e = [], t = [], n = [], r = [], i, a, o, s;
		for (i = 0, a = this.source.length; i < a; i++) o = this.source.charAt(i), e[i] = o, t[i] = o, n[i] = o, r[i] = o, o === "\\" && i + 1 < a && (s = this.source.charAt(i + 1), s === "A" ? (e[i + 1] = "￿", t[i + 1] = "￿", n[i + 1] = "A", r[i + 1] = "A") : s === "G" ? (e[i + 1] = "￿", t[i + 1] = "G", n[i + 1] = "￿", r[i + 1] = "G") : (e[i + 1] = s, t[i + 1] = s, n[i + 1] = s, r[i + 1] = s), i++);
		return {
			A0_G0: e.join(""),
			A0_G1: t.join(""),
			A1_G0: n.join(""),
			A1_G1: r.join("")
		};
	}
	resolveAnchors(e, t) {
		return !this.hasAnchor || !this._anchorCache || typeof this.source != "string" ? this.source : e ? t ? this._anchorCache.A1_G1 : this._anchorCache.A1_G0 : t ? this._anchorCache.A0_G1 : this._anchorCache.A0_G0;
	}
}, tv = class {
	_items;
	_hasAnchors;
	_cached;
	_anchorCache;
	constructor() {
		this._items = [], this._hasAnchors = !1, this._cached = null, this._anchorCache = {
			A0_G0: null,
			A0_G1: null,
			A1_G0: null,
			A1_G1: null
		};
	}
	dispose() {
		this._disposeCaches();
	}
	_disposeCaches() {
		this._cached &&= (this._cached.dispose(), null), this._anchorCache.A0_G0 && (this._anchorCache.A0_G0.dispose(), this._anchorCache.A0_G0 = null), this._anchorCache.A0_G1 && (this._anchorCache.A0_G1.dispose(), this._anchorCache.A0_G1 = null), this._anchorCache.A1_G0 && (this._anchorCache.A1_G0.dispose(), this._anchorCache.A1_G0 = null), this._anchorCache.A1_G1 && (this._anchorCache.A1_G1.dispose(), this._anchorCache.A1_G1 = null);
	}
	push(e) {
		this._items.push(e), this._hasAnchors = this._hasAnchors || e.hasAnchor;
	}
	unshift(e) {
		this._items.unshift(e), this._hasAnchors = this._hasAnchors || e.hasAnchor;
	}
	length() {
		return this._items.length;
	}
	setSource(e, t) {
		this._items[e].source !== t && (this._disposeCaches(), this._items[e].setSource(t));
	}
	compile(e) {
		if (!this._cached) {
			let t = this._items.map((e) => e.source);
			this._cached = new nv(e, t, this._items.map((e) => e.ruleId));
		}
		return this._cached;
	}
	compileAG(e, t, n) {
		return this._hasAnchors ? t ? n ? (this._anchorCache.A1_G1 || (this._anchorCache.A1_G1 = this._resolveAnchors(e, t, n)), this._anchorCache.A1_G1) : (this._anchorCache.A1_G0 || (this._anchorCache.A1_G0 = this._resolveAnchors(e, t, n)), this._anchorCache.A1_G0) : n ? (this._anchorCache.A0_G1 || (this._anchorCache.A0_G1 = this._resolveAnchors(e, t, n)), this._anchorCache.A0_G1) : (this._anchorCache.A0_G0 || (this._anchorCache.A0_G0 = this._resolveAnchors(e, t, n)), this._anchorCache.A0_G0) : this.compile(e);
	}
	_resolveAnchors(e, t, n) {
		return new nv(e, this._items.map((e) => e.resolveAnchors(t, n)), this._items.map((e) => e.ruleId));
	}
}, nv = class {
	constructor(e, t, n) {
		this.regExps = t, this.rules = n, this.scanner = e.createOnigScanner(t);
	}
	scanner;
	dispose() {
		typeof this.scanner.dispose == "function" && this.scanner.dispose();
	}
	toString() {
		let e = [];
		for (let t = 0, n = this.rules.length; t < n; t++) e.push("   - " + this.rules[t] + ": " + this.regExps[t]);
		return e.join("\n");
	}
	findNextMatchSync(e, t, n) {
		let r = this.scanner.findNextMatchSync(e, t, n);
		return r ? {
			ruleId: this.rules[r.index],
			captureIndices: r.captureIndices
		} : null;
	}
}, rv = class {
	constructor(e, t) {
		this.languageId = e, this.tokenType = t;
	}
}, iv = class e {
	_defaultAttributes;
	_embeddedLanguagesMatcher;
	constructor(e, t) {
		this._defaultAttributes = new rv(e, 8), this._embeddedLanguagesMatcher = new av(Object.entries(t || {}));
	}
	getDefaultAttributes() {
		return this._defaultAttributes;
	}
	getBasicScopeAttributes(t) {
		return t === null ? e._NULL_SCOPE_METADATA : this._getBasicScopeAttributes.get(t);
	}
	static _NULL_SCOPE_METADATA = new rv(0, 0);
	_getBasicScopeAttributes = new s_((e) => new rv(this._scopeToLanguage(e), this._toStandardTokenType(e)));
	_scopeToLanguage(e) {
		return this._embeddedLanguagesMatcher.match(e) || 0;
	}
	_toStandardTokenType(t) {
		let n = t.match(e.STANDARD_TOKEN_TYPE_REGEXP);
		if (!n) return 8;
		switch (n[1]) {
			case "comment": return 1;
			case "string": return 2;
			case "regex": return 3;
			case "meta.embedded": return 0;
		}
		throw Error("Unexpected match for standard token type!");
	}
	static STANDARD_TOKEN_TYPE_REGEXP = /\b(comment|string|regex|meta\.embedded)\b/;
}, av = class {
	values;
	scopesRegExp;
	constructor(e) {
		if (e.length === 0) this.values = null, this.scopesRegExp = null;
		else {
			this.values = new Map(e);
			let t = e.map(([e, t]) => o_(e));
			t.sort(), t.reverse(), this.scopesRegExp = RegExp(`^((${t.join(")|(")}))($|\\.)`, "");
		}
	}
	match(e) {
		if (!this.scopesRegExp) return;
		let t = e.match(this.scopesRegExp);
		if (t) return this.values.get(t[1]);
	}
};
typeof process < "u" && process.env.VSCODE_TEXTMATE_DEBUG;
var ov = class {
	constructor(e, t) {
		this.stack = e, this.stoppedEarly = t;
	}
};
function sv(e, t, n, r, i, a, o, s) {
	let c = t.content.length, l = !1, u = -1;
	if (o) {
		let o = cv(e, t, n, r, i, a);
		i = o.stack, r = o.linePos, n = o.isFirstLine, u = o.anchorPosition;
	}
	let d = Date.now();
	for (; !l;) {
		if (s !== 0 && Date.now() - d > s) return new ov(i, !0);
		f();
	}
	return new ov(i, !1);
	function f() {
		let o = lv(e, t, n, r, i, u);
		if (!o) {
			a.produce(i, c), l = !0;
			return;
		}
		let s = o.captureIndices, d = o.matchedRuleId, f = s && s.length > 0 ? s[0].end > r : !1;
		if (d === U_) {
			let o = i.getRule(e);
			a.produce(i, s[0].start), i = i.withContentNameScopesList(i.nameScopesList), mv(e, t, n, i, a, o.endCaptures, s), a.produce(i, s[0].end);
			let d = i;
			if (i = i.parent, u = d.getAnchorPos(), !f && d.getEnterPos() === r) {
				i = d, a.produce(i, c), l = !0;
				return;
			}
		} else {
			let o = e.getRule(d);
			a.produce(i, s[0].start);
			let p = i, m = o.getName(t.content, s), h = i.contentNameScopesList.pushAttributed(m, e);
			if (i = i.push(d, r, u, s[0].end === c, null, h, h), o instanceof Z_) {
				let r = o;
				mv(e, t, n, i, a, r.beginCaptures, s), a.produce(i, s[0].end), u = s[0].end;
				let d = r.getContentName(t.content, s), m = h.pushAttributed(d, e);
				if (i = i.withContentNameScopesList(m), r.endHasBackReferences && (i = i.withEndRule(r.getEndWithResolvedBackReferences(t.content, s))), !f && p.hasSameRuleAs(i)) {
					i = i.pop(), a.produce(i, c), l = !0;
					return;
				}
			} else if (o instanceof Q_) {
				let r = o;
				mv(e, t, n, i, a, r.beginCaptures, s), a.produce(i, s[0].end), u = s[0].end;
				let d = r.getContentName(t.content, s), m = h.pushAttributed(d, e);
				if (i = i.withContentNameScopesList(m), r.whileHasBackReferences && (i = i.withEndRule(r.getWhileWithResolvedBackReferences(t.content, s))), !f && p.hasSameRuleAs(i)) {
					i = i.pop(), a.produce(i, c), l = !0;
					return;
				}
			} else if (mv(e, t, n, i, a, o.captures, s), a.produce(i, s[0].end), i = i.pop(), !f) {
				i = i.safePop(), a.produce(i, c), l = !0;
				return;
			}
		}
		s[0].end > r && (r = s[0].end, n = !1);
	}
}
function cv(e, t, n, r, i, a) {
	let o = i.beginRuleCapturedEOL ? 0 : -1, s = [];
	for (let t = i; t; t = t.pop()) {
		let n = t.getRule(e);
		n instanceof Q_ && s.push({
			rule: n,
			stack: t
		});
	}
	for (let c = s.pop(); c; c = s.pop()) {
		let { ruleScanner: s, findOptions: l } = pv(c.rule, e, c.stack.endRule, n, r === o), u = s.findNextMatchSync(t, r, l);
		if (u) {
			if (u.ruleId !== W_) {
				i = c.stack.pop();
				break;
			}
			u.captureIndices && u.captureIndices.length && (a.produce(c.stack, u.captureIndices[0].start), mv(e, t, n, c.stack, a, c.rule.whileCaptures, u.captureIndices), a.produce(c.stack, u.captureIndices[0].end), o = u.captureIndices[0].end, u.captureIndices[0].end > r && (r = u.captureIndices[0].end, n = !1));
		} else {
			i = c.stack.pop();
			break;
		}
	}
	return {
		stack: i,
		linePos: r,
		anchorPosition: o,
		isFirstLine: n
	};
}
function lv(e, t, n, r, i, a) {
	let o = uv(e, t, n, r, i, a), s = e.getInjections();
	if (s.length === 0) return o;
	let c = dv(s, e, t, n, r, i, a);
	if (!c) return o;
	if (!o) return c;
	let l = o.captureIndices[0].start, u = c.captureIndices[0].start;
	return u < l || c.priorityMatch && u === l ? c : o;
}
function uv(e, t, n, r, i, a) {
	let { ruleScanner: o, findOptions: s } = fv(i.getRule(e), e, i.endRule, n, r === a), c = o.findNextMatchSync(t, r, s);
	return c ? {
		captureIndices: c.captureIndices,
		matchedRuleId: c.ruleId
	} : null;
}
function dv(e, t, n, r, i, a, o) {
	let s = Number.MAX_VALUE, c = null, l, u = 0, d = a.contentNameScopesList.getScopeNames();
	for (let a = 0, f = e.length; a < f; a++) {
		let f = e[a];
		if (!f.matcher(d)) continue;
		let { ruleScanner: p, findOptions: m } = fv(t.getRule(f.ruleId), t, null, r, i === o), h = p.findNextMatchSync(n, i, m);
		if (!h) continue;
		let g = h.captureIndices[0].start;
		if (!(g >= s) && (s = g, c = h.captureIndices, l = h.ruleId, u = f.priority, s === i)) break;
	}
	return c ? {
		priorityMatch: u === -1,
		captureIndices: c,
		matchedRuleId: l
	} : null;
}
function fv(e, t, n, r, i) {
	return {
		ruleScanner: e.compileAG(t, n, r, i),
		findOptions: 0
	};
}
function pv(e, t, n, r, i) {
	return {
		ruleScanner: e.compileWhileAG(t, n, r, i),
		findOptions: 0
	};
}
function mv(e, t, n, r, i, a, o) {
	if (a.length === 0) return;
	let s = t.content, c = Math.min(a.length, o.length), l = [], u = o[0].end;
	for (let t = 0; t < c; t++) {
		let c = a[t];
		if (c === null) continue;
		let d = o[t];
		if (d.length === 0) continue;
		if (d.start > u) break;
		for (; l.length > 0 && l[l.length - 1].endPos <= d.start;) i.produceFromScopes(l[l.length - 1].scopes, l[l.length - 1].endPos), l.pop();
		if (l.length > 0 ? i.produceFromScopes(l[l.length - 1].scopes, d.start) : i.produce(r, d.start), c.retokenizeCapturedWithRuleId) {
			let t = c.getName(s, o), a = r.contentNameScopesList.pushAttributed(t, e), l = c.getContentName(s, o), u = a.pushAttributed(l, e), f = r.push(c.retokenizeCapturedWithRuleId, d.start, -1, !1, null, a, u), p = e.createOnigString(s.substring(0, d.end));
			sv(e, p, n && d.start === 0, d.start, f, i, !1, 0), E_(p);
			continue;
		}
		let f = c.getName(s, o);
		if (f !== null) {
			let t = (l.length > 0 ? l[l.length - 1].scopes : r.contentNameScopesList).pushAttributed(f, e);
			l.push(new hv(t, d.end));
		}
	}
	for (; l.length > 0;) i.produceFromScopes(l[l.length - 1].scopes, l[l.length - 1].endPos), l.pop();
}
var hv = class {
	scopes;
	endPos;
	constructor(e, t) {
		this.scopes = e, this.endPos = t;
	}
};
function gv(e, t, n, r, i, a, o, s) {
	return new bv(e, t, n, r, i, a, o, s);
}
function _v(e, t, n, r, i) {
	let a = C_(t, vv), o = $_.getCompiledRuleId(n, r, i.repository);
	for (let n of a) e.push({
		debugSelector: t,
		matcher: n.matcher,
		ruleId: o,
		grammar: i,
		priority: n.priority
	});
}
function vv(e, t) {
	if (t.length < e.length) return !1;
	let n = 0;
	return e.every((e) => {
		for (let r = n; r < t.length; r++) if (yv(t[r], e)) return n = r + 1, !0;
		return !1;
	});
}
function yv(e, t) {
	if (!e) return !1;
	if (e === t) return !0;
	let n = t.length;
	return e.length > n && e.substr(0, n) === t && e[n] === ".";
}
var bv = class {
	constructor(e, t, n, r, i, a, o, s) {
		if (this._rootScopeName = e, this.balancedBracketSelectors = a, this._onigLib = s, this._basicScopeAttributesProvider = new iv(n, r), this._rootId = -1, this._lastRuleId = 0, this._ruleId2desc = [null], this._includedGrammars = {}, this._grammarRepository = o, this._grammar = xv(t, null), this._injections = null, this._tokenTypeMatchers = [], i) for (let e of Object.keys(i)) {
			let t = C_(e, vv);
			for (let n of t) this._tokenTypeMatchers.push({
				matcher: n.matcher,
				type: i[e]
			});
		}
	}
	_rootId;
	_lastRuleId;
	_ruleId2desc;
	_includedGrammars;
	_grammarRepository;
	_grammar;
	_injections;
	_basicScopeAttributesProvider;
	_tokenTypeMatchers;
	get themeProvider() {
		return this._grammarRepository;
	}
	dispose() {
		for (let e of this._ruleId2desc) e && e.dispose();
	}
	createOnigScanner(e) {
		return this._onigLib.createOnigScanner(e);
	}
	createOnigString(e) {
		return this._onigLib.createOnigString(e);
	}
	getMetadataForScope(e) {
		return this._basicScopeAttributesProvider.getBasicScopeAttributes(e);
	}
	_collectInjections() {
		let e = {
			lookup: (e) => e === this._rootScopeName ? this._grammar : this.getExternalGrammar(e),
			injections: (e) => this._grammarRepository.injections(e)
		}, t = [], n = this._rootScopeName, r = e.lookup(n);
		if (r) {
			let e = r.injections;
			if (e) for (let n in e) _v(t, n, e[n], this, r);
			let i = this._grammarRepository.injections(n);
			i && i.forEach((e) => {
				let n = this.getExternalGrammar(e);
				if (n) {
					let e = n.injectionSelector;
					e && _v(t, e, n, this, n);
				}
			});
		}
		return t.sort((e, t) => e.priority - t.priority), t;
	}
	getInjections() {
		return this._injections === null && (this._injections = this._collectInjections()), this._injections;
	}
	registerRule(e) {
		let t = ++this._lastRuleId, n = e(G_(t));
		return this._ruleId2desc[t] = n, n;
	}
	getRule(e) {
		return this._ruleId2desc[K_(e)];
	}
	getExternalGrammar(e, t) {
		if (this._includedGrammars[e]) return this._includedGrammars[e];
		if (this._grammarRepository) {
			let n = this._grammarRepository.lookup(e);
			if (n) return this._includedGrammars[e] = xv(n, t && t.$base), this._includedGrammars[e];
		}
	}
	tokenizeLine(e, t, n = 0) {
		let r = this._tokenize(e, t, !1, n);
		return {
			tokens: r.lineTokens.getResult(r.ruleStack, r.lineLength),
			ruleStack: r.ruleStack,
			stoppedEarly: r.stoppedEarly
		};
	}
	tokenizeLine2(e, t, n = 0) {
		let r = this._tokenize(e, t, !0, n);
		return {
			tokens: r.lineTokens.getBinaryResult(r.ruleStack, r.lineLength),
			ruleStack: r.ruleStack,
			stoppedEarly: r.stoppedEarly
		};
	}
	_tokenize(e, t, n, r) {
		this._rootId === -1 && (this._rootId = $_.getCompiledRuleId(this._grammar.repository.$self, this, this._grammar.repository), this.getInjections());
		let i;
		if (!t || t === Cv.NULL) {
			i = !0;
			let e = this._basicScopeAttributesProvider.getDefaultAttributes(), n = this.themeProvider.getDefaults(), r = b_.set(0, e.languageId, e.tokenType, null, n.fontStyle, n.foregroundId, n.backgroundId), a = this.getRule(this._rootId).getName(null, null), o;
			o = a ? Sv.createRootAndLookUpScopeName(a, r, this) : Sv.createRoot("unknown", r), t = new Cv(null, this._rootId, -1, -1, !1, null, o, o);
		} else i = !1, t.reset();
		e += "\n";
		let a = this.createOnigString(e), o = a.content.length, s = new Tv(n, e, this._tokenTypeMatchers, this.balancedBracketSelectors), c = sv(this, a, i, 0, t, s, !0, r);
		return E_(a), {
			lineLength: o,
			lineTokens: s,
			ruleStack: c.stack,
			stoppedEarly: c.stoppedEarly
		};
	}
};
function xv(e, t) {
	return e = Yg(e), e.repository = e.repository || {}, e.repository.$self = {
		$vscodeTextmateLocation: e.$vscodeTextmateLocation,
		patterns: e.patterns,
		name: e.scopeName
	}, e.repository.$base = t || e.repository.$self, e;
}
var Sv = class e {
	constructor(e, t, n) {
		this.parent = e, this.scopePath = t, this.tokenAttributes = n;
	}
	static fromExtension(t, n) {
		let r = t, i = t?.scopePath ?? null;
		for (let t of n) i = l_.push(i, t.scopeNames), r = new e(r, i, t.encodedTokenAttributes);
		return r;
	}
	static createRoot(t, n) {
		return new e(null, new l_(null, t), n);
	}
	static createRootAndLookUpScopeName(t, n, r) {
		let i = r.getMetadataForScope(t), a = new l_(null, t), o = r.themeProvider.themeMatch(a), s = e.mergeAttributes(n, i, o);
		return new e(null, a, s);
	}
	get scopeName() {
		return this.scopePath.scopeName;
	}
	toString() {
		return this.getScopeNames().join(" ");
	}
	equals(t) {
		return e.equals(this, t);
	}
	static equals(e, t) {
		do {
			if (e === t || !e && !t) return !0;
			if (!e || !t || e.scopeName !== t.scopeName || e.tokenAttributes !== t.tokenAttributes) return !1;
			e = e.parent, t = t.parent;
		} while (1);
	}
	static mergeAttributes(e, t, n) {
		let r = -1, i = 0, a = 0;
		return n !== null && (r = n.fontStyle, i = n.foregroundId, a = n.backgroundId), b_.set(e, t.languageId, t.tokenType, null, r, i, a);
	}
	pushAttributed(t, n) {
		if (t === null) return this;
		if (t.indexOf(" ") === -1) return e._pushAttributed(this, t, n);
		let r = t.split(/ /g), i = this;
		for (let t of r) i = e._pushAttributed(i, t, n);
		return i;
	}
	static _pushAttributed(t, n, r) {
		let i = r.getMetadataForScope(n), a = t.scopePath.push(n), o = r.themeProvider.themeMatch(a), s = e.mergeAttributes(t.tokenAttributes, i, o);
		return new e(t, a, s);
	}
	getScopeNames() {
		return this.scopePath.getSegments();
	}
	getExtensionIfDefined(e) {
		let t = [], n = this;
		for (; n && n !== e;) t.push({
			encodedTokenAttributes: n.tokenAttributes,
			scopeNames: n.scopePath.getExtensionIfDefined(n.parent?.scopePath ?? null)
		}), n = n.parent;
		return n === e ? t.reverse() : void 0;
	}
}, Cv = class e {
	constructor(e, t, n, r, i, a, o, s) {
		this.parent = e, this.ruleId = t, this.beginRuleCapturedEOL = i, this.endRule = a, this.nameScopesList = o, this.contentNameScopesList = s, this.depth = this.parent ? this.parent.depth + 1 : 1, this._enterPos = n, this._anchorPos = r;
	}
	_stackElementBrand = void 0;
	static NULL = new e(null, 0, 0, 0, !1, null, null, null);
	_enterPos;
	_anchorPos;
	depth;
	equals(t) {
		return t !== null && e._equals(this, t);
	}
	static _equals(e, t) {
		return e === t ? !0 : this._structuralEquals(e, t) ? Sv.equals(e.contentNameScopesList, t.contentNameScopesList) : !1;
	}
	static _structuralEquals(e, t) {
		do {
			if (e === t || !e && !t) return !0;
			if (!e || !t || e.depth !== t.depth || e.ruleId !== t.ruleId || e.endRule !== t.endRule) return !1;
			e = e.parent, t = t.parent;
		} while (1);
	}
	clone() {
		return this;
	}
	static _reset(e) {
		for (; e;) e._enterPos = -1, e._anchorPos = -1, e = e.parent;
	}
	reset() {
		e._reset(this);
	}
	pop() {
		return this.parent;
	}
	safePop() {
		return this.parent ? this.parent : this;
	}
	push(t, n, r, i, a, o, s) {
		return new e(this, t, n, r, i, a, o, s);
	}
	getEnterPos() {
		return this._enterPos;
	}
	getAnchorPos() {
		return this._anchorPos;
	}
	getRule(e) {
		return e.getRule(this.ruleId);
	}
	toString() {
		let e = [];
		return this._writeString(e, 0), "[" + e.join(",") + "]";
	}
	_writeString(e, t) {
		return this.parent && (t = this.parent._writeString(e, t)), e[t++] = `(${this.ruleId}, ${this.nameScopesList?.toString()}, ${this.contentNameScopesList?.toString()})`, t;
	}
	withContentNameScopesList(e) {
		return this.contentNameScopesList === e ? this : this.parent.push(this.ruleId, this._enterPos, this._anchorPos, this.beginRuleCapturedEOL, this.endRule, this.nameScopesList, e);
	}
	withEndRule(t) {
		return this.endRule === t ? this : new e(this.parent, this.ruleId, this._enterPos, this._anchorPos, this.beginRuleCapturedEOL, t, this.nameScopesList, this.contentNameScopesList);
	}
	hasSameRuleAs(e) {
		let t = this;
		for (; t && t._enterPos === e._enterPos;) {
			if (t.ruleId === e.ruleId) return !0;
			t = t.parent;
		}
		return !1;
	}
	toStateStackFrame() {
		return {
			ruleId: K_(this.ruleId),
			beginRuleCapturedEOL: this.beginRuleCapturedEOL,
			endRule: this.endRule,
			nameScopesList: this.nameScopesList?.getExtensionIfDefined(this.parent?.nameScopesList ?? null) ?? [],
			contentNameScopesList: this.contentNameScopesList?.getExtensionIfDefined(this.nameScopesList) ?? []
		};
	}
	static pushFrame(t, n) {
		let r = Sv.fromExtension(t?.nameScopesList ?? null, n.nameScopesList);
		return new e(t, G_(n.ruleId), n.enterPos ?? -1, n.anchorPos ?? -1, n.beginRuleCapturedEOL, n.endRule, r, Sv.fromExtension(r, n.contentNameScopesList));
	}
}, wv = class {
	balancedBracketScopes;
	unbalancedBracketScopes;
	allowAny = !1;
	constructor(e, t) {
		this.balancedBracketScopes = e.flatMap((e) => e === "*" ? (this.allowAny = !0, []) : C_(e, vv).map((e) => e.matcher)), this.unbalancedBracketScopes = t.flatMap((e) => C_(e, vv).map((e) => e.matcher));
	}
	get matchesAlways() {
		return this.allowAny && this.unbalancedBracketScopes.length === 0;
	}
	get matchesNever() {
		return this.balancedBracketScopes.length === 0 && !this.allowAny;
	}
	match(e) {
		for (let t of this.unbalancedBracketScopes) if (t(e)) return !1;
		for (let t of this.balancedBracketScopes) if (t(e)) return !0;
		return this.allowAny;
	}
}, Tv = class {
	constructor(e, t, n, r) {
		this.balancedBracketSelectors = r, this._emitBinaryTokens = e, this._tokenTypeOverrides = n, this._lineText = null, this._tokens = [], this._binaryTokens = [], this._lastTokenEndIndex = 0;
	}
	_emitBinaryTokens;
	_lineText;
	_tokens;
	_binaryTokens;
	_lastTokenEndIndex;
	_tokenTypeOverrides;
	produce(e, t) {
		this.produceFromScopes(e.contentNameScopesList, t);
	}
	produceFromScopes(e, t) {
		if (this._lastTokenEndIndex >= t) return;
		if (this._emitBinaryTokens) {
			let n = e?.tokenAttributes ?? 0, r = !1;
			if (this.balancedBracketSelectors?.matchesAlways && (r = !0), this._tokenTypeOverrides.length > 0 || this.balancedBracketSelectors && !this.balancedBracketSelectors.matchesAlways && !this.balancedBracketSelectors.matchesNever) {
				let t = e?.getScopeNames() ?? [];
				for (let e of this._tokenTypeOverrides) e.matcher(t) && (n = b_.set(n, 0, x_(e.type), null, -1, 0, 0));
				this.balancedBracketSelectors && (r = this.balancedBracketSelectors.match(t));
			}
			if (r && (n = b_.set(n, 0, 8, r, -1, 0, 0)), this._binaryTokens.length > 0 && this._binaryTokens[this._binaryTokens.length - 1] === n) {
				this._lastTokenEndIndex = t;
				return;
			}
			this._binaryTokens.push(this._lastTokenEndIndex), this._binaryTokens.push(n), this._lastTokenEndIndex = t;
			return;
		}
		let n = e?.getScopeNames() ?? [];
		this._tokens.push({
			startIndex: this._lastTokenEndIndex,
			endIndex: t,
			scopes: n
		}), this._lastTokenEndIndex = t;
	}
	getResult(e, t) {
		return this._tokens.length > 0 && this._tokens[this._tokens.length - 1].startIndex === t - 1 && this._tokens.pop(), this._tokens.length === 0 && (this._lastTokenEndIndex = -1, this.produce(e, t), this._tokens[this._tokens.length - 1].startIndex = 0), this._tokens;
	}
	getBinaryResult(e, t) {
		this._binaryTokens.length > 0 && this._binaryTokens[this._binaryTokens.length - 2] === t - 1 && (this._binaryTokens.pop(), this._binaryTokens.pop()), this._binaryTokens.length === 0 && (this._lastTokenEndIndex = -1, this.produce(e, t), this._binaryTokens[this._binaryTokens.length - 2] = 0);
		let n = new Uint32Array(this._binaryTokens.length);
		for (let e = 0, t = this._binaryTokens.length; e < t; e++) n[e] = this._binaryTokens[e];
		return n;
	}
}, Ev = class {
	constructor(e, t) {
		this._onigLib = t, this._theme = e;
	}
	_grammars = /* @__PURE__ */ new Map();
	_rawGrammars = /* @__PURE__ */ new Map();
	_injectionGrammars = /* @__PURE__ */ new Map();
	_theme;
	dispose() {
		for (let e of this._grammars.values()) e.dispose();
	}
	setTheme(e) {
		this._theme = e;
	}
	getColorMap() {
		return this._theme.getColorMap();
	}
	addGrammar(e, t) {
		this._rawGrammars.set(e.scopeName, e), t && this._injectionGrammars.set(e.scopeName, t);
	}
	lookup(e) {
		return this._rawGrammars.get(e);
	}
	injections(e) {
		return this._injectionGrammars.get(e);
	}
	getDefaults() {
		return this._theme.getDefaults();
	}
	themeMatch(e) {
		return this._theme.match(e);
	}
	grammarForScopeName(e, t, n, r, i) {
		if (!this._grammars.has(e)) {
			let a = this._rawGrammars.get(e);
			if (!a) return null;
			this._grammars.set(e, gv(e, a, t, n, r, i, this, this._onigLib));
		}
		return this._grammars.get(e);
	}
}, Dv = class {
	_options;
	_syncRegistry;
	_ensureGrammarCache;
	constructor(e) {
		this._options = e, this._syncRegistry = new Ev(c_.createFromRawTheme(e.theme, e.colorMap), e.onigLib), this._ensureGrammarCache = /* @__PURE__ */ new Map();
	}
	dispose() {
		this._syncRegistry.dispose();
	}
	setTheme(e, t) {
		this._syncRegistry.setTheme(c_.createFromRawTheme(e, t));
	}
	getColorMap() {
		return this._syncRegistry.getColorMap();
	}
	loadGrammarWithEmbeddedLanguages(e, t, n) {
		return this.loadGrammarWithConfiguration(e, t, { embeddedLanguages: n });
	}
	loadGrammarWithConfiguration(e, t, n) {
		return this._loadGrammar(e, t, n.embeddedLanguages, n.tokenTypes, new wv(n.balancedBracketSelectors || [], n.unbalancedBracketSelectors || []));
	}
	loadGrammar(e) {
		return this._loadGrammar(e, 0, null, null, null);
	}
	_loadGrammar(e, t, n, r, i) {
		let a = new A_(this._syncRegistry, e);
		for (; a.Q.length > 0;) a.Q.map((e) => this._loadSingleGrammar(e.scopeName)), a.processQueue();
		return this._grammarForScopeName(e, t, n, r, i);
	}
	_loadSingleGrammar(e) {
		this._ensureGrammarCache.has(e) || (this._doLoadSingleGrammar(e), this._ensureGrammarCache.set(e, !0));
	}
	_doLoadSingleGrammar(e) {
		let t = this._options.loadGrammar(e);
		if (t) {
			let n = typeof this._options.getInjections == "function" ? this._options.getInjections(e) : void 0;
			this._syncRegistry.addGrammar(t, n);
		}
	}
	addGrammar(e, t = [], n = 0, r = null) {
		return this._syncRegistry.addGrammar(e, t), this._grammarForScopeName(e.scopeName, n, r);
	}
	_grammarForScopeName(e, t = 0, n = null, r = null, i = null) {
		return this._syncRegistry.grammarForScopeName(e, t, n, r, i);
	}
}, Ov = Cv.NULL;
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@shikijs+primitive@4.4.3/node_modules/@shikijs/primitive/dist/index.mjs
function kv(e, t) {
	let n = typeof e == "string" ? {} : { ...e.colorReplacements }, r = typeof e == "string" ? e : e.name;
	for (let [e, i] of Object.entries(t?.colorReplacements || {})) typeof i == "string" ? n[e] = i : e === r && Object.assign(n, i);
	return n;
}
function Av(e, t) {
	return e && (t?.[e?.toLowerCase()] || e);
}
function jv(e) {
	return Array.isArray(e) ? e : [e];
}
async function Mv(e) {
	return Promise.resolve(typeof e == "function" ? e() : e).then((e) => e.default || e);
}
function Nv(e) {
	return !e || [
		"plaintext",
		"txt",
		"text",
		"plain"
	].includes(e);
}
function Pv(e) {
	return e === "ansi" || Nv(e);
}
function Fv(e) {
	return e === "none";
}
function Iv(e) {
	return Fv(e);
}
var Lv = /(\r?\n)/g;
function Rv(e, t = !1) {
	if (e.length === 0) return [["", 0]];
	let n = e.split(Lv), r = 0, i = [];
	for (let e = 0; e < n.length; e += 2) {
		let a = t ? n[e] + (n[e + 1] || "") : n[e];
		i.push([a, r]), r += n[e].length, r += n[e + 1]?.length || 0;
	}
	return i;
}
var zv = {
	light: "#333333",
	dark: "#bbbbbb"
}, Bv = {
	light: "#fffffe",
	dark: "#1e1e1e"
}, Vv = "__shiki_resolved";
function Hv(e) {
	if (e?.[Vv]) return e;
	let t = { ...e };
	t.tokenColors && !t.settings && (t.settings = t.tokenColors, delete t.tokenColors), t.type ||= "dark", t.colorReplacements = { ...t.colorReplacements }, t.settings ||= [];
	let { bg: n, fg: r } = t;
	if (!n || !r) {
		let e = t.settings ? t.settings.find((e) => !e.name && !e.scope) : void 0;
		e?.settings?.foreground && (r = e.settings.foreground), e?.settings?.background && (n = e.settings.background), !r && t?.colors?.["editor.foreground"] && (r = t.colors["editor.foreground"]), !n && t?.colors?.["editor.background"] && (n = t.colors["editor.background"]), r ||= t.type === "light" ? zv.light : zv.dark, n ||= t.type === "light" ? Bv.light : Bv.dark, t.fg = r, t.bg = n;
	}
	t.settings[0] && t.settings[0].settings && !t.settings[0].scope || t.settings.unshift({ settings: {
		foreground: t.fg,
		background: t.bg
	} });
	let i = 0, a = /* @__PURE__ */ new Map();
	function o(e) {
		if (a.has(e)) return a.get(e);
		i += 1;
		let n = `#${i.toString(16).padStart(8, "0").toLowerCase()}`;
		return t.colorReplacements?.[`#${n}`] ? o(e) : (a.set(e, n), n);
	}
	t.settings = t.settings.map((e) => {
		let n = e.settings?.foreground && !e.settings.foreground.startsWith("#"), r = e.settings?.background && !e.settings.background.startsWith("#");
		if (!n && !r) return e;
		let i = {
			...e,
			settings: { ...e.settings }
		};
		if (n) {
			let n = o(e.settings.foreground);
			t.colorReplacements[n] = e.settings.foreground, i.settings.foreground = n;
		}
		if (r) {
			let n = o(e.settings.background);
			t.colorReplacements[n] = e.settings.background, i.settings.background = n;
		}
		return i;
	});
	for (let e of Object.keys(t.colors || {})) if ((e === "editor.foreground" || e === "editor.background" || e.startsWith("terminal.ansi")) && !t.colors[e]?.startsWith("#")) {
		let n = o(t.colors[e]);
		t.colorReplacements[n] = t.colors[e], t.colors[e] = n;
	}
	return Object.defineProperty(t, Vv, {
		enumerable: !1,
		writable: !1,
		value: !0
	}), t;
}
async function Uv(e) {
	return [...new Set((await Promise.all(e.filter((e) => !Pv(e)).map(async (e) => await Mv(e).then((e) => Array.isArray(e) ? e : [e])))).flat())];
}
async function Wv(e) {
	return (await Promise.all(e.map(async (e) => Iv(e) ? null : Hv(await Mv(e))))).filter((e) => !!e);
}
function Gv(e, t) {
	if (!t) return e;
	if (t[e]) {
		let n = /* @__PURE__ */ new Set([e]);
		for (; t[e];) {
			if (e = t[e], n.has(e)) throw new U(`Circular alias \`${[...n].join(" -> ")} -> ${e}\``);
			n.add(e);
		}
	}
	return e;
}
var Kv = class extends Dv {
	_resolver;
	_themes;
	_langs;
	_alias;
	_resolvedThemes = /* @__PURE__ */ new Map();
	_resolvedGrammars = /* @__PURE__ */ new Map();
	_langMap = /* @__PURE__ */ new Map();
	_langGraph = /* @__PURE__ */ new Map();
	_textmateThemeCache = /* @__PURE__ */ new WeakMap();
	_loadedThemesCache = null;
	_loadedLanguagesCache = null;
	constructor(e, t, n, r = {}) {
		super(e), this._resolver = e, this._themes = t, this._langs = n, this._alias = r, this._themes.map((e) => this.loadTheme(e)), this.loadLanguages(this._langs);
	}
	getTheme(e) {
		return typeof e == "string" ? this._resolvedThemes.get(e) : this.loadTheme(e);
	}
	loadTheme(e) {
		let t = Hv(e);
		return t.name && (this._resolvedThemes.set(t.name, t), this._loadedThemesCache = null), t;
	}
	getLoadedThemes() {
		return this._loadedThemesCache ||= [...this._resolvedThemes.keys()], this._loadedThemesCache;
	}
	setTheme(e) {
		let t = this._textmateThemeCache.get(e);
		t || (t = c_.createFromRawTheme(e), this._textmateThemeCache.set(e, t)), this._syncRegistry.setTheme(t);
	}
	getGrammar(e) {
		return e = Gv(e, this._alias), this._resolvedGrammars.get(e);
	}
	loadLanguage(e) {
		if (this.getGrammar(e.name)) return;
		let t = new Set([...this._langMap.values()].filter((t) => t.embeddedLangsLazy?.includes(e.name)));
		this._resolver.addLanguage(e);
		let n = {
			balancedBracketSelectors: e.balancedBracketSelectors || ["*"],
			unbalancedBracketSelectors: e.unbalancedBracketSelectors || []
		};
		this._syncRegistry._rawGrammars.set(e.scopeName, e);
		let r = this.loadGrammarWithConfiguration(e.scopeName, 1, n);
		if (r.name = e.name, this._resolvedGrammars.set(e.name, r), e.aliases && e.aliases.forEach((t) => {
			this._alias[t] = e.name;
		}), this._loadedLanguagesCache = null, t.size) for (let e of t) this._resolvedGrammars.delete(e.name), this._loadedLanguagesCache = null, this._syncRegistry?._injectionGrammars?.delete(e.scopeName), this._syncRegistry?._grammars?.delete(e.scopeName), this.loadLanguage(this._langMap.get(e.name));
	}
	dispose() {
		super.dispose(), this._resolvedThemes.clear(), this._resolvedGrammars.clear(), this._langMap.clear(), this._langGraph.clear(), this._loadedThemesCache = null;
	}
	loadLanguages(e) {
		for (let t of e) this.resolveEmbeddedLanguages(t);
		let t = [...this._langGraph.entries()], n = t.filter(([e, t]) => !t);
		if (n.length) {
			let e = t.filter(([e, t]) => t ? (t.embeddedLanguages || t.embeddedLangs)?.some((e) => n.map(([e]) => e).includes(e)) : !1).filter((e) => !n.includes(e));
			throw new U(`Missing languages ${n.map(([e]) => `\`${e}\``).join(", ")}, required by ${e.map(([e]) => `\`${e}\``).join(", ")}`);
		}
		for (let [e, n] of t) this._resolver.addLanguage(n);
		for (let [e, n] of t) this.loadLanguage(n);
	}
	getLoadedLanguages() {
		return this._loadedLanguagesCache ||= [.../* @__PURE__ */ new Set([...this._resolvedGrammars.keys(), ...Object.keys(this._alias)])], this._loadedLanguagesCache;
	}
	resolveEmbeddedLanguages(e) {
		this._langMap.set(e.name, e), this._langGraph.set(e.name, e);
		let t = e.embeddedLanguages ?? e.embeddedLangs;
		if (t) for (let e of t) this._langGraph.set(e, this._langMap.get(e));
	}
}, qv = class {
	_langs = /* @__PURE__ */ new Map();
	_scopeToLang = /* @__PURE__ */ new Map();
	_injections = /* @__PURE__ */ new Map();
	_onigLib;
	constructor(e, t) {
		this._onigLib = {
			createOnigScanner: (t) => e.createScanner(t),
			createOnigString: (t) => e.createString(t)
		}, t.forEach((e) => this.addLanguage(e));
	}
	get onigLib() {
		return this._onigLib;
	}
	getLangRegistration(e) {
		return this._langs.get(e);
	}
	loadGrammar(e) {
		return this._scopeToLang.get(e);
	}
	addLanguage(e) {
		this._langs.set(e.name, e), e.aliases && e.aliases.forEach((t) => {
			this._langs.set(t, e);
		}), this._scopeToLang.set(e.scopeName, e), e.injectTo && e.injectTo.forEach((t) => {
			this._injections.get(t) || this._injections.set(t, []), this._injections.get(t).push(e.scopeName);
		});
	}
	getInjections(e) {
		let t = e.split("."), n = [];
		for (let e = 1; e <= t.length; e++) {
			let r = t.slice(0, e).join(".");
			n = [...n, ...this._injections.get(r) || []];
		}
		return n;
	}
}, Jv = 0;
function Yv(e) {
	Jv += 1, e.warnings !== !1 && Jv >= 10 && Jv % 10 == 0 && console.warn(`[Shiki] ${Jv} instances have been created. Shiki is supposed to be used as a singleton, consider refactoring your code to cache your highlighter instance; Or call \`highlighter.dispose()\` to release unused instances.`);
	let t = !1;
	if (!e.engine) throw new U("`engine` option is required for synchronous mode");
	let n = (e.langs || []).flat(1), r = (e.themes || []).flat(1).map(Hv), i = new Kv(new qv(e.engine, n), r, n, e.langAlias), a;
	function o(t) {
		return Gv(t, e.langAlias);
	}
	function s(e) {
		g();
		let t = i.getGrammar(typeof e == "string" ? e : e.name);
		if (!t) throw new U(`Language \`${e}\` not found, you may need to load it first`);
		return t;
	}
	function c(e) {
		if (e === "none") return {
			bg: "",
			fg: "",
			name: "none",
			settings: [],
			type: "dark"
		};
		g();
		let t = i.getTheme(e);
		if (!t) throw new U(`Theme \`${e}\` not found, you may need to load it first`);
		return t;
	}
	function l(e) {
		g();
		let t = c(e);
		return a !== e && (i.setTheme(t), a = e), {
			theme: t,
			colorMap: i.getColorMap()
		};
	}
	function u() {
		return g(), i.getLoadedThemes();
	}
	function d() {
		return g(), i.getLoadedLanguages();
	}
	function f(...e) {
		g(), i.loadLanguages(e.flat(1));
	}
	async function p(...e) {
		return f(await Uv(e));
	}
	function m(...e) {
		g();
		for (let t of e.flat(1)) i.loadTheme(t);
	}
	async function h(...e) {
		return g(), m(await Wv(e));
	}
	function g() {
		if (t) throw new U("Shiki instance has been disposed");
	}
	function _() {
		t || (t = !0, i.dispose(), --Jv);
	}
	return {
		setTheme: l,
		getTheme: c,
		getLanguage: s,
		getLoadedThemes: u,
		getLoadedLanguages: d,
		resolveLangAlias: o,
		loadLanguage: p,
		loadLanguageSync: f,
		loadTheme: h,
		loadThemeSync: m,
		dispose: _,
		[Symbol.dispose]: _
	};
}
var Xv = Yv;
async function Zv(e) {
	e.engine || console.warn("`engine` option is required. Use `createOnigurumaEngine` or `createJavaScriptRegexEngine` to create an engine.");
	let [t, n, r] = await Promise.all([
		Wv(e.themes || []),
		Uv(e.langs || []),
		e.engine
	]);
	return Yv({
		...e,
		themes: t,
		langs: n,
		engine: r
	});
}
var Qv = Zv, $v = /* @__PURE__ */ new WeakMap();
function ey(e, t) {
	$v.set(e, t);
}
function ty(e) {
	return $v.get(e);
}
var ny = class e {
	_stacks = {};
	lang;
	get themes() {
		return Object.keys(this._stacks);
	}
	get theme() {
		return this.themes[0];
	}
	get _stack() {
		return this._stacks[this.theme];
	}
	static initial(t, n) {
		return new e(Object.fromEntries(jv(n).map((e) => [e, Ov])), t);
	}
	constructor(...e) {
		if (e.length === 2) {
			let [t, n] = e;
			this.lang = n, this._stacks = t;
		} else {
			let [t, n, r] = e;
			this.lang = n, this._stacks = { [r]: t };
		}
	}
	getInternalStack(e = this.theme) {
		return this._stacks[e];
	}
	getScopes(e = this.theme) {
		return ry(this._stacks[e]);
	}
	toJSON() {
		return {
			lang: this.lang,
			theme: this.theme,
			themes: this.themes,
			scopes: this.getScopes()
		};
	}
};
function ry(e) {
	let t = [], n = /* @__PURE__ */ new Set();
	function r(e) {
		if (n.has(e)) return;
		n.add(e);
		let i = e?.nameScopesList?.scopeName;
		i && t.push(i), e.parent && r(e.parent);
	}
	return r(e), t;
}
function iy(e, t) {
	if (!(e instanceof ny)) throw new U("Invalid grammar state");
	return e.getInternalStack(t);
}
var ay = /,/, oy = / /;
function sy(e, t, n = {}) {
	let { theme: r = e.getLoadedThemes()[0] } = n;
	if (Nv(e.resolveLangAlias(n.lang || "text")) || Fv(r)) return Rv(t).map((e) => [{
		content: e[0],
		offset: e[1]
	}]);
	let { theme: i, colorMap: a } = e.setTheme(r), o = e.getLanguage(n.lang || "text");
	if (n.grammarState) {
		if (n.grammarState.lang !== o.name) throw new U(`Grammar state language "${n.grammarState.lang}" does not match highlight language "${o.name}"`);
		if (!n.grammarState.themes.includes(i.name)) throw new U(`Grammar state themes "${n.grammarState.themes}" do not contain highlight theme "${i.name}"`);
	}
	return ly(t, o, i, a, n);
}
function cy(...e) {
	if (e.length === 2) return ty(e[1]);
	let [t, n, r = {}] = e, { lang: i = "text", theme: a = t.getLoadedThemes()[0] } = r;
	if (Nv(i) || Fv(a)) throw new U("Plain language does not have grammar state");
	if (i === "ansi") throw new U("ANSI language does not have grammar state");
	let { theme: o, colorMap: s } = t.setTheme(a), c = t.getLanguage(i);
	return new ny(uy(n, c, o, s, r).stateStack, c.name, o.name);
}
function ly(e, t, n, r, i) {
	let a = uy(e, t, n, r, i), o = new ny(a.stateStack, t.name, n.name);
	return ey(a.tokens, o), a.tokens;
}
function uy(e, t, n, r, i) {
	let a = kv(n, i), { tokenizeMaxLineLength: o = 0, tokenizeTimeLimit: s = 500, includeExplanation: c = !1 } = i, l = Rv(e), u = i.grammarState ? iy(i.grammarState, n.name) ?? Ov : i.grammarContextCode == null ? Ov : uy(i.grammarContextCode, t, n, r, {
		...i,
		grammarState: void 0,
		grammarContextCode: void 0
	}).stateStack, d = [], f = [];
	for (let e = 0, i = l.length; e < i; e++) {
		let [i, p] = l[e];
		if (i === "") {
			d = [], f.push([]);
			continue;
		}
		if (o > 0 && i.length >= o) {
			d = [], f.push([{
				content: i,
				offset: p,
				color: "",
				fontStyle: 0
			}]);
			continue;
		}
		let m, h, g;
		c && c !== "tokenType" && (m = t.tokenizeLine(i, u, s), h = m.tokens, g = 0);
		let _ = t.tokenizeLine2(i, u, s), v = _.tokens.length / 2;
		for (let e = 0; e < v; e++) {
			let t = _.tokens[2 * e], o = e + 1 < v ? _.tokens[2 * e + 2] : i.length;
			if (t === o) continue;
			let s = _.tokens[2 * e + 1], l = Av(r[b_.getForeground(s)], a), u = b_.getFontStyle(s), f = {
				content: i.substring(t, o),
				offset: p + t,
				color: l,
				fontStyle: u
			};
			if (c === "tokenType") f.type = b_.getTokenType(s);
			else if (c) {
				let e = [];
				if (c !== "scopeName") for (let t of n.settings) {
					let n;
					switch (typeof t.scope) {
						case "string":
							n = t.scope.split(ay).map((e) => e.trim());
							break;
						case "object":
							n = t.scope;
							break;
						default: continue;
					}
					e.push({
						settings: t,
						selectors: n.map((e) => e.split(oy))
					});
				}
				f.explanation = [];
				let r = 0;
				for (; t + r < o;) {
					let t = h[g], n = i.substring(t.startIndex, t.endIndex);
					r += n.length, f.explanation.push({
						content: n,
						scopes: c === "scopeName" ? dy(t.scopes) : fy(e, t.scopes)
					}), g += 1;
				}
			}
			d.push(f);
		}
		f.push(d), d = [], u = _.ruleStack;
	}
	return {
		tokens: f,
		stateStack: u
	};
}
function dy(e) {
	return e.map((e) => ({ scopeName: e }));
}
function fy(e, t) {
	let n = [];
	for (let r = 0, i = t.length; r < i; r++) {
		let i = t[r];
		n[r] = {
			scopeName: i,
			themeMatches: hy(e, i, t.slice(0, r))
		};
	}
	return n;
}
function py(e, t) {
	return e === t || t.substring(0, e.length) === e && t[e.length] === ".";
}
function my(e, t, n) {
	if (!py(e.at(-1), t)) return !1;
	let r = e.length - 2, i = n.length - 1;
	for (; r >= 0 && i >= 0;) py(e[r], n[i]) && --r, --i;
	return r === -1;
}
function hy(e, t, n) {
	let r = [];
	for (let { selectors: i, settings: a } of e) for (let e of i) if (my(e, t, n)) {
		r.push(a);
		break;
	}
	return r;
}
function gy(e, t, n, r = sy) {
	let i = Object.entries(n.themes).filter((e) => e[1]).map((e) => ({
		color: e[0],
		theme: e[1]
	})), a = i.map((i) => {
		let a = r(e, t, {
			...n,
			theme: i.theme
		});
		return {
			tokens: a,
			state: ty(a),
			theme: typeof i.theme == "string" ? i.theme : i.theme.name
		};
	}), o = _y(...a.map((e) => e.tokens)), s = o[0].map((e, t) => e.map((e, r) => {
		let a = {
			content: e.content,
			variants: {},
			offset: e.offset
		};
		return "includeExplanation" in n && n.includeExplanation && (a.explanation = e.explanation), o.forEach((e, n) => {
			let { content: o, explanation: s, offset: c, ...l } = e[t][r];
			a.variants[i[n].color] = l;
		}), a;
	})), c = a[0].state ? new ny(Object.fromEntries(a.map((e) => [e.theme, e.state?.getInternalStack(e.theme)])), a[0].state.lang) : void 0;
	return c && ey(s, c), s;
}
function _y(...e) {
	let t = e.map(() => []), n = e.length;
	for (let r = 0; r < e[0].length; r++) {
		let i = e.map((e) => e[r]), a = t.map(() => []);
		t.forEach((e, t) => e.push(a[t]));
		let o = i.map(() => 0), s = i.map((e) => e[0]);
		for (; s.every((e) => e);) {
			let e = Math.min(...s.map((e) => e.content.length));
			for (let t = 0; t < n; t++) {
				let n = s[t];
				n.content.length === e ? (a[t].push(n), o[t] += 1, s[t] = i[t][o[t]]) : (a[t].push({
					...n,
					content: n.content.slice(0, e)
				}), s[t] = {
					...n,
					content: n.content.slice(e),
					offset: n.offset + e
				});
			}
		}
	}
	return t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/html-void-elements@3.0.0/node_modules/html-void-elements/index.js
var vy = [
	"area",
	"base",
	"basefont",
	"bgsound",
	"br",
	"col",
	"command",
	"embed",
	"frame",
	"hr",
	"image",
	"img",
	"input",
	"keygen",
	"link",
	"meta",
	"param",
	"source",
	"track",
	"wbr"
], yy = class {
	constructor(e, t, n) {
		this.normal = t, this.property = e, n && (this.space = n);
	}
};
yy.prototype.normal = {}, yy.prototype.property = {}, yy.prototype.space = void 0;
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/property-information@7.2.0/node_modules/property-information/lib/util/merge.js
function by(e, t) {
	let n = {}, r = {};
	for (let t of e) Object.assign(n, t.property), Object.assign(r, t.normal);
	return new yy(n, r, t);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/property-information@7.2.0/node_modules/property-information/lib/normalize.js
function xy(e) {
	return e.toLowerCase();
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/property-information@7.2.0/node_modules/property-information/lib/util/info.js
var Sy = class {
	constructor(e, t) {
		this.attribute = t, this.property = e;
	}
};
Sy.prototype.attribute = "", Sy.prototype.booleanish = !1, Sy.prototype.boolean = !1, Sy.prototype.commaOrSpaceSeparated = !1, Sy.prototype.commaSeparated = !1, Sy.prototype.defined = !1, Sy.prototype.mustUseProperty = !1, Sy.prototype.number = !1, Sy.prototype.overloadedBoolean = !1, Sy.prototype.property = "", Sy.prototype.spaceSeparated = !1, Sy.prototype.space = void 0;
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/property-information@7.2.0/node_modules/property-information/lib/util/types.js
var Cy = /* @__PURE__ */ t({
	boolean: () => G,
	booleanish: () => K,
	commaOrSpaceSeparated: () => Dy,
	commaSeparated: () => Ey,
	number: () => q,
	overloadedBoolean: () => Ty,
	spaceSeparated: () => J
}), wy = 0, G = Oy(), K = Oy(), Ty = Oy(), q = Oy(), J = Oy(), Ey = Oy(), Dy = Oy();
function Oy() {
	return 2 ** ++wy;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/property-information@7.2.0/node_modules/property-information/lib/util/defined-info.js
var ky = Object.keys(Cy), Ay = class extends Sy {
	constructor(e, t, n, r) {
		let i = -1;
		if (super(e, t), jy(this, "space", r), typeof n == "number") for (; ++i < ky.length;) {
			let e = ky[i];
			jy(this, ky[i], (n & Cy[e]) === Cy[e]);
		}
	}
};
Ay.prototype.defined = !0;
function jy(e, t, n) {
	n && (e[t] = n);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/property-information@7.2.0/node_modules/property-information/lib/util/create.js
function My(e) {
	let t = {}, n = {};
	for (let [r, i] of Object.entries(e.properties)) {
		let a = new Ay(r, e.transform(e.attributes || {}, r), i, e.space);
		e.mustUseProperty && e.mustUseProperty.includes(r) && (a.mustUseProperty = !0), t[r] = a, n[xy(r)] = r, n[xy(a.attribute)] = r;
	}
	return new yy(t, n, e.space);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/property-information@7.2.0/node_modules/property-information/lib/aria.js
var Ny = My({
	properties: {
		ariaActiveDescendant: null,
		ariaAtomic: K,
		ariaAutoComplete: null,
		ariaBusy: K,
		ariaChecked: K,
		ariaColCount: q,
		ariaColIndex: q,
		ariaColSpan: q,
		ariaControls: J,
		ariaCurrent: null,
		ariaDescribedBy: J,
		ariaDetails: null,
		ariaDisabled: K,
		ariaDropEffect: J,
		ariaErrorMessage: null,
		ariaExpanded: K,
		ariaFlowTo: J,
		ariaGrabbed: K,
		ariaHasPopup: null,
		ariaHidden: K,
		ariaInvalid: null,
		ariaKeyShortcuts: null,
		ariaLabel: null,
		ariaLabelledBy: J,
		ariaLevel: q,
		ariaLive: null,
		ariaModal: K,
		ariaMultiLine: K,
		ariaMultiSelectable: K,
		ariaOrientation: null,
		ariaOwns: J,
		ariaPlaceholder: null,
		ariaPosInSet: q,
		ariaPressed: K,
		ariaReadOnly: K,
		ariaRelevant: null,
		ariaRequired: K,
		ariaRoleDescription: J,
		ariaRowCount: q,
		ariaRowIndex: q,
		ariaRowSpan: q,
		ariaSelected: K,
		ariaSetSize: q,
		ariaSort: null,
		ariaValueMax: q,
		ariaValueMin: q,
		ariaValueNow: q,
		ariaValueText: null,
		role: null
	},
	transform(e, t) {
		return t === "role" ? t : "aria-" + t.slice(4).toLowerCase();
	}
});
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/property-information@7.2.0/node_modules/property-information/lib/util/case-sensitive-transform.js
function Py(e, t) {
	return t in e ? e[t] : t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/property-information@7.2.0/node_modules/property-information/lib/util/case-insensitive-transform.js
function Fy(e, t) {
	return Py(e, t.toLowerCase());
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/property-information@7.2.0/node_modules/property-information/lib/html.js
var Iy = My({
	attributes: {
		acceptcharset: "accept-charset",
		classname: "class",
		htmlfor: "for",
		httpequiv: "http-equiv"
	},
	mustUseProperty: [
		"checked",
		"multiple",
		"muted",
		"selected"
	],
	properties: {
		abbr: null,
		accept: Ey,
		acceptCharset: J,
		accessKey: J,
		action: null,
		allow: null,
		allowFullScreen: G,
		allowPaymentRequest: G,
		allowUserMedia: G,
		alpha: G,
		alt: null,
		as: null,
		async: G,
		autoCapitalize: null,
		autoComplete: J,
		autoFocus: G,
		autoPlay: G,
		blocking: J,
		capture: null,
		charSet: null,
		checked: G,
		cite: null,
		className: J,
		closedBy: null,
		colorSpace: null,
		cols: q,
		colSpan: q,
		command: null,
		commandFor: null,
		content: null,
		contentEditable: K,
		controls: G,
		controlsList: J,
		coords: q | Ey,
		crossOrigin: null,
		data: null,
		dateTime: null,
		decoding: null,
		default: G,
		defer: G,
		dir: null,
		dirName: null,
		disabled: G,
		download: Ty,
		draggable: K,
		encType: null,
		enterKeyHint: null,
		fetchPriority: null,
		form: null,
		formAction: null,
		formEncType: null,
		formMethod: null,
		formNoValidate: G,
		formTarget: null,
		headers: J,
		height: q,
		hidden: Ty,
		high: q,
		href: null,
		hrefLang: null,
		htmlFor: J,
		httpEquiv: J,
		id: null,
		imageSizes: null,
		imageSrcSet: null,
		inert: G,
		inputMode: null,
		integrity: null,
		is: null,
		isMap: G,
		itemId: null,
		itemProp: J,
		itemRef: J,
		itemScope: G,
		itemType: J,
		kind: null,
		label: null,
		lang: null,
		language: null,
		list: null,
		loading: null,
		loop: G,
		low: q,
		manifest: null,
		max: null,
		maxLength: q,
		media: null,
		method: null,
		min: null,
		minLength: q,
		multiple: G,
		muted: G,
		name: null,
		nonce: null,
		noModule: G,
		noValidate: G,
		onAbort: null,
		onAfterPrint: null,
		onAuxClick: null,
		onBeforeMatch: null,
		onBeforePrint: null,
		onBeforeToggle: null,
		onBeforeUnload: null,
		onBlur: null,
		onCancel: null,
		onCanPlay: null,
		onCanPlayThrough: null,
		onChange: null,
		onClick: null,
		onClose: null,
		onContextLost: null,
		onContextMenu: null,
		onContextRestored: null,
		onCopy: null,
		onCueChange: null,
		onCut: null,
		onDblClick: null,
		onDrag: null,
		onDragEnd: null,
		onDragEnter: null,
		onDragExit: null,
		onDragLeave: null,
		onDragOver: null,
		onDragStart: null,
		onDrop: null,
		onDurationChange: null,
		onEmptied: null,
		onEnded: null,
		onError: null,
		onFocus: null,
		onFormData: null,
		onHashChange: null,
		onInput: null,
		onInvalid: null,
		onKeyDown: null,
		onKeyPress: null,
		onKeyUp: null,
		onLanguageChange: null,
		onLoad: null,
		onLoadedData: null,
		onLoadedMetadata: null,
		onLoadEnd: null,
		onLoadStart: null,
		onMessage: null,
		onMessageError: null,
		onMouseDown: null,
		onMouseEnter: null,
		onMouseLeave: null,
		onMouseMove: null,
		onMouseOut: null,
		onMouseOver: null,
		onMouseUp: null,
		onOffline: null,
		onOnline: null,
		onPageHide: null,
		onPageShow: null,
		onPaste: null,
		onPause: null,
		onPlay: null,
		onPlaying: null,
		onPopState: null,
		onProgress: null,
		onRateChange: null,
		onRejectionHandled: null,
		onReset: null,
		onResize: null,
		onScroll: null,
		onScrollEnd: null,
		onSecurityPolicyViolation: null,
		onSeeked: null,
		onSeeking: null,
		onSelect: null,
		onSlotChange: null,
		onStalled: null,
		onStorage: null,
		onSubmit: null,
		onSuspend: null,
		onTimeUpdate: null,
		onToggle: null,
		onUnhandledRejection: null,
		onUnload: null,
		onVolumeChange: null,
		onWaiting: null,
		onWheel: null,
		open: G,
		optimum: q,
		pattern: null,
		ping: J,
		placeholder: null,
		playsInline: G,
		popover: null,
		popoverTarget: null,
		popoverTargetAction: null,
		poster: null,
		preload: null,
		readOnly: G,
		referrerPolicy: null,
		rel: J,
		required: G,
		reversed: G,
		rows: q,
		rowSpan: q,
		sandbox: J,
		scope: null,
		scoped: G,
		seamless: G,
		selected: G,
		shadowRootClonable: G,
		shadowRootCustomElementRegistry: G,
		shadowRootDelegatesFocus: G,
		shadowRootMode: null,
		shadowRootSerializable: G,
		shape: null,
		size: q,
		sizes: null,
		slot: null,
		span: q,
		spellCheck: K,
		src: null,
		srcDoc: null,
		srcLang: null,
		srcSet: null,
		start: q,
		step: null,
		style: null,
		tabIndex: q,
		target: null,
		title: null,
		translate: null,
		type: null,
		typeMustMatch: G,
		useMap: null,
		value: K,
		width: q,
		wrap: null,
		writingSuggestions: null,
		align: null,
		aLink: null,
		archive: J,
		axis: null,
		background: null,
		bgColor: null,
		border: q,
		borderColor: null,
		bottomMargin: q,
		cellPadding: null,
		cellSpacing: null,
		char: null,
		charOff: null,
		classId: null,
		clear: null,
		code: null,
		codeBase: null,
		codeType: null,
		color: null,
		compact: G,
		declare: G,
		event: null,
		face: null,
		frame: null,
		frameBorder: null,
		hSpace: q,
		leftMargin: q,
		link: null,
		longDesc: null,
		lowSrc: null,
		marginHeight: q,
		marginWidth: q,
		noResize: G,
		noHref: G,
		noShade: G,
		noWrap: G,
		object: null,
		profile: null,
		prompt: null,
		rev: null,
		rightMargin: q,
		rules: null,
		scheme: null,
		scrolling: K,
		standby: null,
		summary: null,
		text: null,
		topMargin: q,
		valueType: null,
		version: null,
		vAlign: null,
		vLink: null,
		vSpace: q,
		allowTransparency: null,
		autoCorrect: null,
		autoSave: null,
		credentialless: G,
		disablePictureInPicture: G,
		disableRemotePlayback: G,
		exportParts: Ey,
		part: J,
		prefix: null,
		property: null,
		results: q,
		security: null,
		unselectable: null
	},
	space: "html",
	transform: Fy
}), Ly = My({
	attributes: {
		accentHeight: "accent-height",
		alignmentBaseline: "alignment-baseline",
		arabicForm: "arabic-form",
		baselineShift: "baseline-shift",
		capHeight: "cap-height",
		className: "class",
		clipPath: "clip-path",
		clipRule: "clip-rule",
		colorInterpolation: "color-interpolation",
		colorInterpolationFilters: "color-interpolation-filters",
		colorProfile: "color-profile",
		colorRendering: "color-rendering",
		crossOrigin: "crossorigin",
		dataType: "datatype",
		dominantBaseline: "dominant-baseline",
		enableBackground: "enable-background",
		fillOpacity: "fill-opacity",
		fillRule: "fill-rule",
		floodColor: "flood-color",
		floodOpacity: "flood-opacity",
		fontFamily: "font-family",
		fontSize: "font-size",
		fontSizeAdjust: "font-size-adjust",
		fontStretch: "font-stretch",
		fontStyle: "font-style",
		fontVariant: "font-variant",
		fontWeight: "font-weight",
		glyphName: "glyph-name",
		glyphOrientationHorizontal: "glyph-orientation-horizontal",
		glyphOrientationVertical: "glyph-orientation-vertical",
		hrefLang: "hreflang",
		horizAdvX: "horiz-adv-x",
		horizOriginX: "horiz-origin-x",
		horizOriginY: "horiz-origin-y",
		imageRendering: "image-rendering",
		letterSpacing: "letter-spacing",
		lightingColor: "lighting-color",
		markerEnd: "marker-end",
		markerMid: "marker-mid",
		markerStart: "marker-start",
		maskType: "mask-type",
		navDown: "nav-down",
		navDownLeft: "nav-down-left",
		navDownRight: "nav-down-right",
		navLeft: "nav-left",
		navNext: "nav-next",
		navPrev: "nav-prev",
		navRight: "nav-right",
		navUp: "nav-up",
		navUpLeft: "nav-up-left",
		navUpRight: "nav-up-right",
		onAbort: "onabort",
		onActivate: "onactivate",
		onAfterPrint: "onafterprint",
		onBeforePrint: "onbeforeprint",
		onBegin: "onbegin",
		onCancel: "oncancel",
		onCanPlay: "oncanplay",
		onCanPlayThrough: "oncanplaythrough",
		onChange: "onchange",
		onClick: "onclick",
		onClose: "onclose",
		onCopy: "oncopy",
		onCueChange: "oncuechange",
		onCut: "oncut",
		onDblClick: "ondblclick",
		onDrag: "ondrag",
		onDragEnd: "ondragend",
		onDragEnter: "ondragenter",
		onDragExit: "ondragexit",
		onDragLeave: "ondragleave",
		onDragOver: "ondragover",
		onDragStart: "ondragstart",
		onDrop: "ondrop",
		onDurationChange: "ondurationchange",
		onEmptied: "onemptied",
		onEnd: "onend",
		onEnded: "onended",
		onError: "onerror",
		onFocus: "onfocus",
		onFocusIn: "onfocusin",
		onFocusOut: "onfocusout",
		onHashChange: "onhashchange",
		onInput: "oninput",
		onInvalid: "oninvalid",
		onKeyDown: "onkeydown",
		onKeyPress: "onkeypress",
		onKeyUp: "onkeyup",
		onLoad: "onload",
		onLoadedData: "onloadeddata",
		onLoadedMetadata: "onloadedmetadata",
		onLoadStart: "onloadstart",
		onMessage: "onmessage",
		onMouseDown: "onmousedown",
		onMouseEnter: "onmouseenter",
		onMouseLeave: "onmouseleave",
		onMouseMove: "onmousemove",
		onMouseOut: "onmouseout",
		onMouseOver: "onmouseover",
		onMouseUp: "onmouseup",
		onMouseWheel: "onmousewheel",
		onOffline: "onoffline",
		onOnline: "ononline",
		onPageHide: "onpagehide",
		onPageShow: "onpageshow",
		onPaste: "onpaste",
		onPause: "onpause",
		onPlay: "onplay",
		onPlaying: "onplaying",
		onPopState: "onpopstate",
		onProgress: "onprogress",
		onRateChange: "onratechange",
		onRepeat: "onrepeat",
		onReset: "onreset",
		onResize: "onresize",
		onScroll: "onscroll",
		onSeeked: "onseeked",
		onSeeking: "onseeking",
		onSelect: "onselect",
		onShow: "onshow",
		onStalled: "onstalled",
		onStorage: "onstorage",
		onSubmit: "onsubmit",
		onSuspend: "onsuspend",
		onTimeUpdate: "ontimeupdate",
		onToggle: "ontoggle",
		onUnload: "onunload",
		onVolumeChange: "onvolumechange",
		onWaiting: "onwaiting",
		onZoom: "onzoom",
		overlinePosition: "overline-position",
		overlineThickness: "overline-thickness",
		paintOrder: "paint-order",
		panose1: "panose-1",
		pointerEvents: "pointer-events",
		referrerPolicy: "referrerpolicy",
		renderingIntent: "rendering-intent",
		shapeRendering: "shape-rendering",
		stopColor: "stop-color",
		stopOpacity: "stop-opacity",
		strikethroughPosition: "strikethrough-position",
		strikethroughThickness: "strikethrough-thickness",
		strokeDashArray: "stroke-dasharray",
		strokeDashOffset: "stroke-dashoffset",
		strokeLineCap: "stroke-linecap",
		strokeLineJoin: "stroke-linejoin",
		strokeMiterLimit: "stroke-miterlimit",
		strokeOpacity: "stroke-opacity",
		strokeWidth: "stroke-width",
		tabIndex: "tabindex",
		textAnchor: "text-anchor",
		textDecoration: "text-decoration",
		textRendering: "text-rendering",
		transformOrigin: "transform-origin",
		typeOf: "typeof",
		underlinePosition: "underline-position",
		underlineThickness: "underline-thickness",
		unicodeBidi: "unicode-bidi",
		unicodeRange: "unicode-range",
		unitsPerEm: "units-per-em",
		vAlphabetic: "v-alphabetic",
		vHanging: "v-hanging",
		vIdeographic: "v-ideographic",
		vMathematical: "v-mathematical",
		vectorEffect: "vector-effect",
		vertAdvY: "vert-adv-y",
		vertOriginX: "vert-origin-x",
		vertOriginY: "vert-origin-y",
		wordSpacing: "word-spacing",
		writingMode: "writing-mode",
		xHeight: "x-height",
		playbackOrder: "playbackorder",
		timelineBegin: "timelinebegin"
	},
	properties: {
		about: Dy,
		accentHeight: q,
		accumulate: null,
		additive: null,
		alignmentBaseline: null,
		alphabetic: q,
		amplitude: q,
		arabicForm: null,
		ascent: q,
		attributeName: null,
		attributeType: null,
		azimuth: q,
		bandwidth: null,
		baselineShift: null,
		baseFrequency: null,
		baseProfile: null,
		bbox: null,
		begin: null,
		bias: q,
		by: null,
		calcMode: null,
		capHeight: q,
		className: J,
		clip: null,
		clipPath: null,
		clipPathUnits: null,
		clipRule: null,
		color: null,
		colorInterpolation: null,
		colorInterpolationFilters: null,
		colorProfile: null,
		colorRendering: null,
		content: null,
		contentScriptType: null,
		contentStyleType: null,
		crossOrigin: null,
		cursor: null,
		cx: null,
		cy: null,
		d: null,
		dataType: null,
		defaultAction: null,
		descent: q,
		diffuseConstant: q,
		direction: null,
		display: null,
		dur: null,
		divisor: q,
		dominantBaseline: null,
		download: G,
		dx: null,
		dy: null,
		edgeMode: null,
		editable: null,
		elevation: q,
		enableBackground: null,
		end: null,
		event: null,
		exponent: q,
		externalResourcesRequired: null,
		fill: null,
		fillOpacity: q,
		fillRule: null,
		filter: null,
		filterRes: null,
		filterUnits: null,
		floodColor: null,
		floodOpacity: null,
		focusable: null,
		focusHighlight: null,
		fontFamily: null,
		fontSize: null,
		fontSizeAdjust: null,
		fontStretch: null,
		fontStyle: null,
		fontVariant: null,
		fontWeight: null,
		format: null,
		fr: null,
		from: null,
		fx: null,
		fy: null,
		g1: Ey,
		g2: Ey,
		glyphName: Ey,
		glyphOrientationHorizontal: null,
		glyphOrientationVertical: null,
		glyphRef: null,
		gradientTransform: null,
		gradientUnits: null,
		handler: null,
		hanging: q,
		hatchContentUnits: null,
		hatchUnits: null,
		height: null,
		href: null,
		hrefLang: null,
		horizAdvX: q,
		horizOriginX: q,
		horizOriginY: q,
		id: null,
		ideographic: q,
		imageRendering: null,
		initialVisibility: null,
		in: null,
		in2: null,
		intercept: q,
		k: q,
		k1: q,
		k2: q,
		k3: q,
		k4: q,
		kernelMatrix: Dy,
		kernelUnitLength: null,
		keyPoints: null,
		keySplines: null,
		keyTimes: null,
		kerning: null,
		lang: null,
		lengthAdjust: null,
		letterSpacing: null,
		lightingColor: null,
		limitingConeAngle: q,
		local: null,
		markerEnd: null,
		markerMid: null,
		markerStart: null,
		markerHeight: null,
		markerUnits: null,
		markerWidth: null,
		mask: null,
		maskContentUnits: null,
		maskType: null,
		maskUnits: null,
		mathematical: null,
		max: null,
		media: null,
		mediaCharacterEncoding: null,
		mediaContentEncodings: null,
		mediaSize: q,
		mediaTime: null,
		method: null,
		min: null,
		mode: null,
		name: null,
		navDown: null,
		navDownLeft: null,
		navDownRight: null,
		navLeft: null,
		navNext: null,
		navPrev: null,
		navRight: null,
		navUp: null,
		navUpLeft: null,
		navUpRight: null,
		numOctaves: null,
		observer: null,
		offset: null,
		onAbort: null,
		onActivate: null,
		onAfterPrint: null,
		onBeforePrint: null,
		onBegin: null,
		onCancel: null,
		onCanPlay: null,
		onCanPlayThrough: null,
		onChange: null,
		onClick: null,
		onClose: null,
		onCopy: null,
		onCueChange: null,
		onCut: null,
		onDblClick: null,
		onDrag: null,
		onDragEnd: null,
		onDragEnter: null,
		onDragExit: null,
		onDragLeave: null,
		onDragOver: null,
		onDragStart: null,
		onDrop: null,
		onDurationChange: null,
		onEmptied: null,
		onEnd: null,
		onEnded: null,
		onError: null,
		onFocus: null,
		onFocusIn: null,
		onFocusOut: null,
		onHashChange: null,
		onInput: null,
		onInvalid: null,
		onKeyDown: null,
		onKeyPress: null,
		onKeyUp: null,
		onLoad: null,
		onLoadedData: null,
		onLoadedMetadata: null,
		onLoadStart: null,
		onMessage: null,
		onMouseDown: null,
		onMouseEnter: null,
		onMouseLeave: null,
		onMouseMove: null,
		onMouseOut: null,
		onMouseOver: null,
		onMouseUp: null,
		onMouseWheel: null,
		onOffline: null,
		onOnline: null,
		onPageHide: null,
		onPageShow: null,
		onPaste: null,
		onPause: null,
		onPlay: null,
		onPlaying: null,
		onPopState: null,
		onProgress: null,
		onRateChange: null,
		onRepeat: null,
		onReset: null,
		onResize: null,
		onScroll: null,
		onSeeked: null,
		onSeeking: null,
		onSelect: null,
		onShow: null,
		onStalled: null,
		onStorage: null,
		onSubmit: null,
		onSuspend: null,
		onTimeUpdate: null,
		onToggle: null,
		onUnload: null,
		onVolumeChange: null,
		onWaiting: null,
		onZoom: null,
		opacity: null,
		operator: null,
		order: null,
		orient: null,
		orientation: null,
		origin: null,
		overflow: null,
		overlay: null,
		overlinePosition: q,
		overlineThickness: q,
		paintOrder: null,
		panose1: null,
		path: null,
		pathLength: q,
		patternContentUnits: null,
		patternTransform: null,
		patternUnits: null,
		phase: null,
		ping: J,
		pitch: null,
		playbackOrder: null,
		pointerEvents: null,
		points: null,
		pointsAtX: q,
		pointsAtY: q,
		pointsAtZ: q,
		preserveAlpha: null,
		preserveAspectRatio: null,
		primitiveUnits: null,
		propagate: null,
		property: Dy,
		r: null,
		radius: null,
		referrerPolicy: null,
		refX: null,
		refY: null,
		rel: Dy,
		rev: Dy,
		renderingIntent: null,
		repeatCount: null,
		repeatDur: null,
		requiredExtensions: Dy,
		requiredFeatures: Dy,
		requiredFonts: Dy,
		requiredFormats: Dy,
		resource: null,
		restart: null,
		result: null,
		rotate: null,
		rx: null,
		ry: null,
		scale: null,
		seed: null,
		shapeRendering: null,
		side: null,
		slope: null,
		snapshotTime: null,
		specularConstant: q,
		specularExponent: q,
		spreadMethod: null,
		spacing: null,
		startOffset: null,
		stdDeviation: null,
		stemh: null,
		stemv: null,
		stitchTiles: null,
		stopColor: null,
		stopOpacity: null,
		strikethroughPosition: q,
		strikethroughThickness: q,
		string: null,
		stroke: null,
		strokeDashArray: Dy,
		strokeDashOffset: null,
		strokeLineCap: null,
		strokeLineJoin: null,
		strokeMiterLimit: q,
		strokeOpacity: q,
		strokeWidth: null,
		style: null,
		surfaceScale: q,
		syncBehavior: null,
		syncBehaviorDefault: null,
		syncMaster: null,
		syncTolerance: null,
		syncToleranceDefault: null,
		systemLanguage: Dy,
		tabIndex: q,
		tableValues: null,
		target: null,
		targetX: q,
		targetY: q,
		textAnchor: null,
		textDecoration: null,
		textRendering: null,
		textLength: null,
		timelineBegin: null,
		title: null,
		transformBehavior: null,
		type: null,
		typeOf: Dy,
		to: null,
		transform: null,
		transformOrigin: null,
		u1: null,
		u2: null,
		underlinePosition: q,
		underlineThickness: q,
		unicode: null,
		unicodeBidi: null,
		unicodeRange: null,
		unitsPerEm: q,
		values: null,
		vAlphabetic: q,
		vMathematical: q,
		vectorEffect: null,
		vHanging: q,
		vIdeographic: q,
		version: null,
		vertAdvY: q,
		vertOriginX: q,
		vertOriginY: q,
		viewBox: null,
		viewTarget: null,
		visibility: null,
		width: null,
		widths: null,
		wordSpacing: null,
		writingMode: null,
		x: null,
		x1: null,
		x2: null,
		xChannelSelector: null,
		xHeight: q,
		y: null,
		y1: null,
		y2: null,
		yChannelSelector: null,
		z: null,
		zoomAndPan: null
	},
	space: "svg",
	transform: Py
}), Ry = My({
	properties: {
		xLinkActuate: null,
		xLinkArcRole: null,
		xLinkHref: null,
		xLinkRole: null,
		xLinkShow: null,
		xLinkTitle: null,
		xLinkType: null
	},
	space: "xlink",
	transform(e, t) {
		return "xlink:" + t.slice(5).toLowerCase();
	}
}), zy = My({
	attributes: { xmlnsxlink: "xmlns:xlink" },
	properties: {
		xmlnsXLink: null,
		xmlns: null
	},
	space: "xmlns",
	transform: Fy
}), By = My({
	properties: {
		xmlBase: null,
		xmlLang: null,
		xmlSpace: null
	},
	space: "xml",
	transform(e, t) {
		return "xml:" + t.slice(3).toLowerCase();
	}
}), Vy = /[A-Z]/g, Hy = /-[a-z]/g, Uy = /^data[-\w.:]+$/i;
function Wy(e, t) {
	let n = xy(t), r = t, i = Sy;
	if (n in e.normal) return e.property[e.normal[n]];
	if (n.length > 4 && n.slice(0, 4) === "data" && Uy.test(t)) {
		if (t.charAt(4) === "-") {
			let e = t.slice(5).replace(Hy, Ky);
			r = "data" + e.charAt(0).toUpperCase() + e.slice(1);
		} else {
			let e = t.slice(4);
			if (!Hy.test(e)) {
				let n = e.replace(Vy, Gy);
				n.charAt(0) !== "-" && (n = "-" + n), t = "data" + n;
			}
		}
		i = Ay;
	}
	return new i(r, t);
}
function Gy(e) {
	return "-" + e.toLowerCase();
}
function Ky(e) {
	return e.charAt(1).toUpperCase();
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/property-information@7.2.0/node_modules/property-information/index.js
var qy = by([
	Ny,
	Iy,
	Ry,
	zy,
	By
], "html"), Jy = by([
	Ny,
	Ly,
	Ry,
	zy,
	By
], "svg"), Yy = /["&'<>`]/g, Xy = /[\uD800-\uDBFF][\uDC00-\uDFFF]/g, Zy = /[\x01-\t\v\f\x0E-\x1F\x7F\x81\x8D\x8F\x90\x9D\xA0-\uFFFF]/g, Qy = /[|\\{}()[\]^$+*?.]/g, $y = /* @__PURE__ */ new WeakMap();
function eb(e, t) {
	return e = e.replace(t.subset ? tb(t.subset) : Yy, r), t.subset || t.escapeOnly ? e : e.replace(Xy, n).replace(Zy, r);
	function n(e, n, r) {
		return t.format((e.charCodeAt(0) - 55296) * 1024 + e.charCodeAt(1) - 56320 + 65536, r.charCodeAt(n + 2), t);
	}
	function r(e, n, r) {
		return t.format(e.charCodeAt(0), r.charCodeAt(n + 1), t);
	}
}
function tb(e) {
	let t = $y.get(e);
	return t || (t = nb(e), $y.set(e, t)), t;
}
function nb(e) {
	let t = [], n = -1;
	for (; ++n < e.length;) t.push(e[n].replace(Qy, "\\$&"));
	return RegExp("(?:" + t.join("|") + ")", "g");
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/stringify-entities@4.0.4/node_modules/stringify-entities/lib/util/to-hexadecimal.js
var rb = /[\dA-Fa-f]/;
function ib(e, t, n) {
	let r = "&#x" + e.toString(16).toUpperCase();
	return n && t && !rb.test(String.fromCharCode(t)) ? r : r + ";";
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/stringify-entities@4.0.4/node_modules/stringify-entities/lib/util/to-decimal.js
var ab = /\d/;
function ob(e, t, n) {
	let r = "&#" + String(e);
	return n && t && !ab.test(String.fromCharCode(t)) ? r : r + ";";
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/character-entities-legacy@3.0.0/node_modules/character-entities-legacy/index.js
var sb = /* @__PURE__ */ "AElig.AMP.Aacute.Acirc.Agrave.Aring.Atilde.Auml.COPY.Ccedil.ETH.Eacute.Ecirc.Egrave.Euml.GT.Iacute.Icirc.Igrave.Iuml.LT.Ntilde.Oacute.Ocirc.Ograve.Oslash.Otilde.Ouml.QUOT.REG.THORN.Uacute.Ucirc.Ugrave.Uuml.Yacute.aacute.acirc.acute.aelig.agrave.amp.aring.atilde.auml.brvbar.ccedil.cedil.cent.copy.curren.deg.divide.eacute.ecirc.egrave.eth.euml.frac12.frac14.frac34.gt.iacute.icirc.iexcl.igrave.iquest.iuml.laquo.lt.macr.micro.middot.nbsp.not.ntilde.oacute.ocirc.ograve.ordf.ordm.oslash.otilde.ouml.para.plusmn.pound.quot.raquo.reg.sect.shy.sup1.sup2.sup3.szlig.thorn.times.uacute.ucirc.ugrave.uml.uuml.yacute.yen.yuml".split("."), cb = {
	nbsp: "\xA0",
	iexcl: "¡",
	cent: "¢",
	pound: "£",
	curren: "¤",
	yen: "¥",
	brvbar: "¦",
	sect: "§",
	uml: "¨",
	copy: "©",
	ordf: "ª",
	laquo: "«",
	not: "¬",
	shy: "­",
	reg: "®",
	macr: "¯",
	deg: "°",
	plusmn: "±",
	sup2: "²",
	sup3: "³",
	acute: "´",
	micro: "µ",
	para: "¶",
	middot: "·",
	cedil: "¸",
	sup1: "¹",
	ordm: "º",
	raquo: "»",
	frac14: "¼",
	frac12: "½",
	frac34: "¾",
	iquest: "¿",
	Agrave: "À",
	Aacute: "Á",
	Acirc: "Â",
	Atilde: "Ã",
	Auml: "Ä",
	Aring: "Å",
	AElig: "Æ",
	Ccedil: "Ç",
	Egrave: "È",
	Eacute: "É",
	Ecirc: "Ê",
	Euml: "Ë",
	Igrave: "Ì",
	Iacute: "Í",
	Icirc: "Î",
	Iuml: "Ï",
	ETH: "Ð",
	Ntilde: "Ñ",
	Ograve: "Ò",
	Oacute: "Ó",
	Ocirc: "Ô",
	Otilde: "Õ",
	Ouml: "Ö",
	times: "×",
	Oslash: "Ø",
	Ugrave: "Ù",
	Uacute: "Ú",
	Ucirc: "Û",
	Uuml: "Ü",
	Yacute: "Ý",
	THORN: "Þ",
	szlig: "ß",
	agrave: "à",
	aacute: "á",
	acirc: "â",
	atilde: "ã",
	auml: "ä",
	aring: "å",
	aelig: "æ",
	ccedil: "ç",
	egrave: "è",
	eacute: "é",
	ecirc: "ê",
	euml: "ë",
	igrave: "ì",
	iacute: "í",
	icirc: "î",
	iuml: "ï",
	eth: "ð",
	ntilde: "ñ",
	ograve: "ò",
	oacute: "ó",
	ocirc: "ô",
	otilde: "õ",
	ouml: "ö",
	divide: "÷",
	oslash: "ø",
	ugrave: "ù",
	uacute: "ú",
	ucirc: "û",
	uuml: "ü",
	yacute: "ý",
	thorn: "þ",
	yuml: "ÿ",
	fnof: "ƒ",
	Alpha: "Α",
	Beta: "Β",
	Gamma: "Γ",
	Delta: "Δ",
	Epsilon: "Ε",
	Zeta: "Ζ",
	Eta: "Η",
	Theta: "Θ",
	Iota: "Ι",
	Kappa: "Κ",
	Lambda: "Λ",
	Mu: "Μ",
	Nu: "Ν",
	Xi: "Ξ",
	Omicron: "Ο",
	Pi: "Π",
	Rho: "Ρ",
	Sigma: "Σ",
	Tau: "Τ",
	Upsilon: "Υ",
	Phi: "Φ",
	Chi: "Χ",
	Psi: "Ψ",
	Omega: "Ω",
	alpha: "α",
	beta: "β",
	gamma: "γ",
	delta: "δ",
	epsilon: "ε",
	zeta: "ζ",
	eta: "η",
	theta: "θ",
	iota: "ι",
	kappa: "κ",
	lambda: "λ",
	mu: "μ",
	nu: "ν",
	xi: "ξ",
	omicron: "ο",
	pi: "π",
	rho: "ρ",
	sigmaf: "ς",
	sigma: "σ",
	tau: "τ",
	upsilon: "υ",
	phi: "φ",
	chi: "χ",
	psi: "ψ",
	omega: "ω",
	thetasym: "ϑ",
	upsih: "ϒ",
	piv: "ϖ",
	bull: "•",
	hellip: "…",
	prime: "′",
	Prime: "″",
	oline: "‾",
	frasl: "⁄",
	weierp: "℘",
	image: "ℑ",
	real: "ℜ",
	trade: "™",
	alefsym: "ℵ",
	larr: "←",
	uarr: "↑",
	rarr: "→",
	darr: "↓",
	harr: "↔",
	crarr: "↵",
	lArr: "⇐",
	uArr: "⇑",
	rArr: "⇒",
	dArr: "⇓",
	hArr: "⇔",
	forall: "∀",
	part: "∂",
	exist: "∃",
	empty: "∅",
	nabla: "∇",
	isin: "∈",
	notin: "∉",
	ni: "∋",
	prod: "∏",
	sum: "∑",
	minus: "−",
	lowast: "∗",
	radic: "√",
	prop: "∝",
	infin: "∞",
	ang: "∠",
	and: "∧",
	or: "∨",
	cap: "∩",
	cup: "∪",
	int: "∫",
	there4: "∴",
	sim: "∼",
	cong: "≅",
	asymp: "≈",
	ne: "≠",
	equiv: "≡",
	le: "≤",
	ge: "≥",
	sub: "⊂",
	sup: "⊃",
	nsub: "⊄",
	sube: "⊆",
	supe: "⊇",
	oplus: "⊕",
	otimes: "⊗",
	perp: "⊥",
	sdot: "⋅",
	lceil: "⌈",
	rceil: "⌉",
	lfloor: "⌊",
	rfloor: "⌋",
	lang: "〈",
	rang: "〉",
	loz: "◊",
	spades: "♠",
	clubs: "♣",
	hearts: "♥",
	diams: "♦",
	quot: "\"",
	amp: "&",
	lt: "<",
	gt: ">",
	OElig: "Œ",
	oelig: "œ",
	Scaron: "Š",
	scaron: "š",
	Yuml: "Ÿ",
	circ: "ˆ",
	tilde: "˜",
	ensp: " ",
	emsp: " ",
	thinsp: " ",
	zwnj: "‌",
	zwj: "‍",
	lrm: "‎",
	rlm: "‏",
	ndash: "–",
	mdash: "—",
	lsquo: "‘",
	rsquo: "’",
	sbquo: "‚",
	ldquo: "“",
	rdquo: "”",
	bdquo: "„",
	dagger: "†",
	Dagger: "‡",
	permil: "‰",
	lsaquo: "‹",
	rsaquo: "›",
	euro: "€"
}, lb = [
	"cent",
	"copy",
	"divide",
	"gt",
	"lt",
	"not",
	"para",
	"times"
], ub = {}.hasOwnProperty, db = {}, fb;
for (fb in cb) ub.call(cb, fb) && (db[cb[fb]] = fb);
var pb = /[^\dA-Za-z]/;
function mb(e, t, n, r) {
	let i = String.fromCharCode(e);
	if (ub.call(db, i)) {
		let e = db[i], a = "&" + e;
		return n && sb.includes(e) && !lb.includes(e) && (!r || t && t !== 61 && pb.test(String.fromCharCode(t))) ? a : a + ";";
	}
	return "";
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/stringify-entities@4.0.4/node_modules/stringify-entities/lib/util/format-smart.js
function hb(e, t, n) {
	let r = ib(e, t, n.omitOptionalSemicolons), i;
	if ((n.useNamedReferences || n.useShortestReferences) && (i = mb(e, t, n.omitOptionalSemicolons, n.attribute)), (n.useShortestReferences || !i) && n.useShortestReferences) {
		let i = ob(e, t, n.omitOptionalSemicolons);
		i.length < r.length && (r = i);
	}
	return i && (!n.useShortestReferences || i.length < r.length) ? i : r;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/stringify-entities@4.0.4/node_modules/stringify-entities/lib/index.js
function gb(e, t) {
	return eb(e, Object.assign({ format: hb }, t));
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/hast-util-to-html@9.0.5/node_modules/hast-util-to-html/lib/handle/comment.js
var _b = /^>|^->|<!--|-->|--!>|<!-$/g, vb = [">"], yb = ["<", ">"];
function bb(e, t, n, r) {
	return r.settings.bogusComments ? "<?" + gb(e.value, Object.assign({}, r.settings.characterReferences, { subset: vb })) + ">" : "<!--" + e.value.replace(_b, i) + "-->";
	function i(e) {
		return gb(e, Object.assign({}, r.settings.characterReferences, { subset: yb }));
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/hast-util-to-html@9.0.5/node_modules/hast-util-to-html/lib/handle/doctype.js
function xb(e, t, n, r) {
	return "<!" + (r.settings.upperDoctype ? "DOCTYPE" : "doctype") + (r.settings.tightDoctype ? "" : " ") + "html>";
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/comma-separated-tokens@2.0.3/node_modules/comma-separated-tokens/index.js
function Sb(e, t) {
	let n = t || {};
	return (e[e.length - 1] === "" ? [...e, ""] : e).join((n.padRight ? " " : "") + "," + (n.padLeft === !1 ? "" : " ")).trim();
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/space-separated-tokens@2.0.2/node_modules/space-separated-tokens/index.js
function Cb(e) {
	return e.join(" ").trim();
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/hast-util-whitespace@3.0.0/node_modules/hast-util-whitespace/lib/index.js
var wb = /[ \t\n\f\r]/g;
function Tb(e) {
	return typeof e == "object" ? e.type === "text" && Eb(e.value) : Eb(e);
}
function Eb(e) {
	return e.replace(wb, "") === "";
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/hast-util-to-html@9.0.5/node_modules/hast-util-to-html/lib/omission/util/siblings.js
var Y = kb(1), Db = kb(-1), Ob = [];
function kb(e) {
	return t;
	function t(t, n, r) {
		let i = t ? t.children : Ob, a = (n || 0) + e, o = i[a];
		if (!r) for (; o && Tb(o);) a += e, o = i[a];
		return o;
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/hast-util-to-html@9.0.5/node_modules/hast-util-to-html/lib/omission/omission.js
var Ab = {}.hasOwnProperty;
function jb(e) {
	return t;
	function t(t, n, r) {
		return Ab.call(e, t.tagName) && e[t.tagName](t, n, r);
	}
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/hast-util-to-html@9.0.5/node_modules/hast-util-to-html/lib/omission/closing.js
var Mb = jb({
	body: Fb,
	caption: Nb,
	colgroup: Nb,
	dd: zb,
	dt: Rb,
	head: Nb,
	html: Pb,
	li: Lb,
	optgroup: Vb,
	option: Hb,
	p: Ib,
	rp: Bb,
	rt: Bb,
	tbody: Wb,
	td: qb,
	tfoot: Gb,
	th: qb,
	thead: Ub,
	tr: Kb
});
function Nb(e, t, n) {
	let r = Y(n, t, !0);
	return !r || r.type !== "comment" && !(r.type === "text" && Tb(r.value.charAt(0)));
}
function Pb(e, t, n) {
	let r = Y(n, t);
	return !r || r.type !== "comment";
}
function Fb(e, t, n) {
	let r = Y(n, t);
	return !r || r.type !== "comment";
}
function Ib(e, t, n) {
	let r = Y(n, t);
	return r ? r.type === "element" && (r.tagName === "address" || r.tagName === "article" || r.tagName === "aside" || r.tagName === "blockquote" || r.tagName === "details" || r.tagName === "div" || r.tagName === "dl" || r.tagName === "fieldset" || r.tagName === "figcaption" || r.tagName === "figure" || r.tagName === "footer" || r.tagName === "form" || r.tagName === "h1" || r.tagName === "h2" || r.tagName === "h3" || r.tagName === "h4" || r.tagName === "h5" || r.tagName === "h6" || r.tagName === "header" || r.tagName === "hgroup" || r.tagName === "hr" || r.tagName === "main" || r.tagName === "menu" || r.tagName === "nav" || r.tagName === "ol" || r.tagName === "p" || r.tagName === "pre" || r.tagName === "section" || r.tagName === "table" || r.tagName === "ul") : !n || n.type !== "element" || n.tagName !== "a" && n.tagName !== "audio" && n.tagName !== "del" && n.tagName !== "ins" && n.tagName !== "map" && n.tagName !== "noscript" && n.tagName !== "video";
}
function Lb(e, t, n) {
	let r = Y(n, t);
	return !r || r.type === "element" && r.tagName === "li";
}
function Rb(e, t, n) {
	let r = Y(n, t);
	return !(!r || r.type !== "element" || r.tagName !== "dt" && r.tagName !== "dd");
}
function zb(e, t, n) {
	let r = Y(n, t);
	return !r || r.type === "element" && (r.tagName === "dt" || r.tagName === "dd");
}
function Bb(e, t, n) {
	let r = Y(n, t);
	return !r || r.type === "element" && (r.tagName === "rp" || r.tagName === "rt");
}
function Vb(e, t, n) {
	let r = Y(n, t);
	return !r || r.type === "element" && r.tagName === "optgroup";
}
function Hb(e, t, n) {
	let r = Y(n, t);
	return !r || r.type === "element" && (r.tagName === "option" || r.tagName === "optgroup");
}
function Ub(e, t, n) {
	let r = Y(n, t);
	return !(!r || r.type !== "element" || r.tagName !== "tbody" && r.tagName !== "tfoot");
}
function Wb(e, t, n) {
	let r = Y(n, t);
	return !r || r.type === "element" && (r.tagName === "tbody" || r.tagName === "tfoot");
}
function Gb(e, t, n) {
	return !Y(n, t);
}
function Kb(e, t, n) {
	let r = Y(n, t);
	return !r || r.type === "element" && r.tagName === "tr";
}
function qb(e, t, n) {
	let r = Y(n, t);
	return !r || r.type === "element" && (r.tagName === "td" || r.tagName === "th");
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/hast-util-to-html@9.0.5/node_modules/hast-util-to-html/lib/omission/opening.js
var Jb = jb({
	body: Zb,
	colgroup: Qb,
	head: Xb,
	html: Yb,
	tbody: $b
});
function Yb(e) {
	let t = Y(e, -1);
	return !t || t.type !== "comment";
}
function Xb(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e.children) if (n.type === "element" && (n.tagName === "base" || n.tagName === "title")) {
		if (t.has(n.tagName)) return !1;
		t.add(n.tagName);
	}
	let n = e.children[0];
	return !n || n.type === "element";
}
function Zb(e) {
	let t = Y(e, -1, !0);
	return !t || t.type !== "comment" && !(t.type === "text" && Tb(t.value.charAt(0))) && (t.type !== "element" || t.tagName !== "meta" && t.tagName !== "link" && t.tagName !== "script" && t.tagName !== "style" && t.tagName !== "template");
}
function Qb(e, t, n) {
	let r = Db(n, t), i = Y(e, -1, !0);
	return n && r && r.type === "element" && r.tagName === "colgroup" && Mb(r, n.children.indexOf(r), n) ? !1 : !!(i && i.type === "element" && i.tagName === "col");
}
function $b(e, t, n) {
	let r = Db(n, t), i = Y(e, -1);
	return n && r && r.type === "element" && (r.tagName === "thead" || r.tagName === "tbody") && Mb(r, n.children.indexOf(r), n) ? !1 : !!(i && i.type === "element" && i.tagName === "tr");
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/hast-util-to-html@9.0.5/node_modules/hast-util-to-html/lib/handle/element.js
var ex = {
	name: [["	\n\f\r &/=>".split(""), "	\n\f\r \"&'/=>`".split("")], ["\0	\n\f\r \"&'/<=>".split(""), "\0	\n\f\r \"&'/<=>`".split("")]],
	unquoted: [["	\n\f\r &>".split(""), "\0	\n\f\r \"&'<=>`".split("")], ["\0	\n\f\r \"&'<=>`".split(""), "\0	\n\f\r \"&'<=>`".split("")]],
	single: [["&'".split(""), "\"&'`".split("")], ["\0&'".split(""), "\0\"&'`".split("")]],
	double: [["\"&".split(""), "\"&'`".split("")], ["\0\"&".split(""), "\0\"&'`".split("")]]
};
function tx(e, t, n, r) {
	let i = r.schema, a = i.space !== "svg" && r.settings.omitOptionalTags, o = i.space === "svg" ? r.settings.closeEmptyElements : r.settings.voids.includes(e.tagName.toLowerCase()), s = [], c;
	i.space === "html" && e.tagName === "svg" && (r.schema = Jy);
	let l = nx(r, e.properties), u = r.all(i.space === "html" && e.tagName === "template" ? e.content : e);
	return r.schema = i, u && (o = !1), (l || !a || !Jb(e, t, n)) && (s.push("<", e.tagName, l ? " " + l : ""), o && (i.space === "svg" || r.settings.closeSelfClosing) && (c = l.charAt(l.length - 1), (!r.settings.tightSelfClosing || c === "/" || c && c !== "\"" && c !== "'") && s.push(" "), s.push("/")), s.push(">")), s.push(u), !o && (!a || !Mb(e, t, n)) && s.push("</" + e.tagName + ">"), s.join("");
}
function nx(e, t) {
	let n = [], r = -1, i;
	if (t) {
		for (i in t) if (t[i] !== null && t[i] !== void 0) {
			let r = rx(e, i, t[i]);
			r && n.push(r);
		}
	}
	for (; ++r < n.length;) {
		let t = e.settings.tightAttributes ? n[r].charAt(n[r].length - 1) : void 0;
		r !== n.length - 1 && t !== "\"" && t !== "'" && (n[r] += " ");
	}
	return n.join("");
}
function rx(e, t, n) {
	let r = Wy(e.schema, t), i = e.settings.allowParseErrors && e.schema.space === "html" ? 0 : 1, a = +!e.settings.allowDangerousCharacters, o = e.quote, s;
	if (r.overloadedBoolean && (n === r.attribute || n === "") ? n = !0 : (r.boolean || r.overloadedBoolean) && (typeof n != "string" || n === r.attribute || n === "") && (n = !!n), n == null || n === !1 || typeof n == "number" && Number.isNaN(n)) return "";
	let c = gb(r.attribute, Object.assign({}, e.settings.characterReferences, { subset: ex.name[i][a] }));
	return n === !0 || (n = Array.isArray(n) ? (r.commaSeparated ? Sb : Cb)(n, { padLeft: !e.settings.tightCommaSeparatedLists }) : String(n), e.settings.collapseEmptyAttributes && !n) ? c : (e.settings.preferUnquoted && (s = gb(n, Object.assign({}, e.settings.characterReferences, {
		attribute: !0,
		subset: ex.unquoted[i][a]
	}))), s !== n && (e.settings.quoteSmart && Xe(n, o) > Xe(n, e.alternative) && (o = e.alternative), s = o + gb(n, Object.assign({}, e.settings.characterReferences, {
		subset: (o === "'" ? ex.single : ex.double)[i][a],
		attribute: !0
	})) + o), c + (s && "=" + s));
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/hast-util-to-html@9.0.5/node_modules/hast-util-to-html/lib/handle/text.js
var ix = ["<", "&"];
function ax(e, t, n, r) {
	return n && n.type === "element" && (n.tagName === "script" || n.tagName === "style") ? e.value : gb(e.value, Object.assign({}, r.settings.characterReferences, { subset: ix }));
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/hast-util-to-html@9.0.5/node_modules/hast-util-to-html/lib/handle/raw.js
function ox(e, t, n, r) {
	return r.settings.allowDangerousHtml ? e.value : ax(e, t, n, r);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/hast-util-to-html@9.0.5/node_modules/hast-util-to-html/lib/handle/root.js
function sx(e, t, n, r) {
	return r.all(e);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/hast-util-to-html@9.0.5/node_modules/hast-util-to-html/lib/handle/index.js
var cx = tn("type", {
	invalid: lx,
	unknown: ux,
	handlers: {
		comment: bb,
		doctype: xb,
		element: tx,
		raw: ox,
		root: sx,
		text: ax
	}
});
function lx(e) {
	throw Error("Expected node, not `" + e + "`");
}
function ux(e) {
	throw Error("Cannot compile unknown node `" + e.type + "`");
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/hast-util-to-html@9.0.5/node_modules/hast-util-to-html/lib/index.js
var dx = {}, fx = {}, px = [];
function mx(e, t) {
	let n = t || dx, r = n.quote || "\"", i = r === "\"" ? "'" : "\"";
	if (r !== "\"" && r !== "'") throw Error("Invalid quote `" + r + "`, expected `'` or `\"`");
	return {
		one: hx,
		all: gx,
		settings: {
			omitOptionalTags: n.omitOptionalTags || !1,
			allowParseErrors: n.allowParseErrors || !1,
			allowDangerousCharacters: n.allowDangerousCharacters || !1,
			quoteSmart: n.quoteSmart || !1,
			preferUnquoted: n.preferUnquoted || !1,
			tightAttributes: n.tightAttributes || !1,
			upperDoctype: n.upperDoctype || !1,
			tightDoctype: n.tightDoctype || !1,
			bogusComments: n.bogusComments || !1,
			tightCommaSeparatedLists: n.tightCommaSeparatedLists || !1,
			tightSelfClosing: n.tightSelfClosing || !1,
			collapseEmptyAttributes: n.collapseEmptyAttributes || !1,
			allowDangerousHtml: n.allowDangerousHtml || !1,
			voids: n.voids || vy,
			characterReferences: n.characterReferences || fx,
			closeSelfClosing: n.closeSelfClosing || !1,
			closeEmptyElements: n.closeEmptyElements || !1
		},
		schema: n.space === "svg" ? Jy : qy,
		quote: r,
		alternative: i
	}.one(Array.isArray(e) ? {
		type: "root",
		children: e
	} : e, void 0, void 0);
}
function hx(e, t, n) {
	return cx(e, t, n, this);
}
function gx(e) {
	let t = [], n = e && e.children || px, r = -1;
	for (; ++r < n.length;) t[r] = this.one(n[r], r, e);
	return t.join("");
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@shikijs+core@4.4.3/node_modules/@shikijs/core/dist/index.mjs
var _x = /\s+/g;
function vx(e, t) {
	if (!t) return e;
	e.properties ||= {}, e.properties.class ||= [], typeof e.properties.class == "string" && (e.properties.class = e.properties.class.split(_x)), Array.isArray(e.properties.class) || (e.properties.class = []);
	let n = Array.isArray(t) ? t : t.split(_x);
	for (let t of n) t && !e.properties.class.includes(t) && e.properties.class.push(t);
	return e;
}
var yx = /:?lang=["']([^"']+)["']/g, bx = /(?:```|~~~)([\w-]+)/g, xx = /\\begin\{([\w-]+)\}/g, Sx = /<script\s+(?:type|lang)=["']([^"']+)["']/gi, Cx = /^\s*---\r?\n[\s\S]*?\r?\n---(?:\r?\n|\s*$)/;
function wx(e) {
	let t = Rv(e, !0).map(([e]) => e);
	function n(n) {
		if (n === e.length) return {
			line: t.length - 1,
			character: t.at(-1).length
		};
		let r = n, i = 0;
		for (let e of t) {
			if (r < e.length) break;
			r -= e.length, i++;
		}
		return {
			line: i,
			character: r
		};
	}
	function r(e, n) {
		let r = 0;
		for (let n = 0; n < e; n++) r += t[n].length;
		return r += n, r;
	}
	return {
		lines: t,
		indexToPos: n,
		posToIndex: r
	};
}
function Tx(e, t, n) {
	let r = /* @__PURE__ */ new Set();
	for (let t of e.matchAll(yx)) {
		let e = t[1].toLowerCase().trim();
		e && r.add(e);
	}
	for (let t of e.matchAll(bx)) {
		let e = t[1].toLowerCase().trim();
		e && r.add(e);
	}
	for (let t of e.matchAll(xx)) {
		let e = t[1].toLowerCase().trim();
		e && r.add(e);
	}
	for (let t of e.matchAll(Sx)) {
		let e = t[1].toLowerCase().trim(), n = e.includes("/") ? e.split("/").pop() : e;
		n && r.add(n);
	}
	if (Cx.test(e) && r.add("yaml"), !n) return [...r];
	let i = n.getBundledLanguages();
	return [...r].filter((e) => e && i[e]);
}
var Ex = ["color", "background-color"];
function Dx(e, t) {
	let n = 0, r = [];
	for (let i of t) i > n && r.push({
		...e,
		content: e.content.slice(n, i),
		offset: e.offset + n
	}), n = i;
	return n < e.content.length && r.push({
		...e,
		content: e.content.slice(n),
		offset: e.offset + n
	}), r;
}
function Ox(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = n + (r - n >> 1);
		e[i] <= t ? n = i + 1 : r = i;
	}
	return n;
}
function kx(e, t) {
	let n = [...t instanceof Set ? t : new Set(t)].sort((e, t) => e - t);
	return n.length ? e.map((e) => e.flatMap((e) => {
		let t = e.offset + e.content.length, r = Ox(n, e.offset), i = r;
		for (; i < n.length && n[i] < t;) i++;
		if (r === i) return e;
		let a = n.slice(r, i);
		for (let t = 0; t < a.length; t++) a[t] -= e.offset;
		return Dx(e, a);
	})) : e;
}
function Ax(e, t, n, r, i = "css-vars") {
	let a = {
		content: e.content,
		explanation: e.explanation,
		offset: e.offset
	}, o = t.map((t) => jx(e.variants[t])), s = new Set(o.flatMap((e) => Object.keys(e))), c = {}, l = (e, r) => {
		let i = r === "color" ? "" : r === "background-color" ? "-bg" : `-${r}`;
		return n + t[e] + (r === "color" ? "" : i);
	};
	return o.forEach((e, n) => {
		for (let a of s) {
			let s = e[a] || "inherit";
			if (n === 0 && r && Ex.includes(a)) {
				if (r === "light-dark()" && o.length > 1) {
					let e = t.findIndex((e) => e === "light"), r = t.findIndex((e) => e === "dark");
					if (e === -1 || r === -1) throw new U("When using `defaultColor: \"light-dark()\"`, you must provide both `light` and `dark` themes");
					let u = o[e][a] || "inherit", d = o[r][a] || "inherit";
					c[a] = `light-dark(${u}, ${d})`, i === "css-vars" && (c[l(n, a)] = s);
				} else c[a] = s;
			} else i === "css-vars" && (c[l(n, a)] = s);
		}
	}), a.htmlStyle = c, a;
}
function jx(e) {
	let t = {};
	if (e.color && (t.color = e.color), e.bgColor && (t["background-color"] = e.bgColor), e.fontStyle) {
		e.fontStyle & W.Italic && (t["font-style"] = "italic"), e.fontStyle & W.Bold && (t["font-weight"] = "bold");
		let n = [];
		e.fontStyle & W.Underline && n.push("underline"), e.fontStyle & W.Strikethrough && n.push("line-through"), n.length && (t["text-decoration"] = n.join(" "));
	}
	return t;
}
function Mx(e) {
	return typeof e == "string" ? e : Object.entries(e).map(([e, t]) => `${e}:${t}`).join(";");
}
function Nx() {
	let e = /* @__PURE__ */ new WeakMap();
	function t(t) {
		if (!e.has(t.meta)) {
			let n = wx(t.source);
			function r(e) {
				if (typeof e == "number") {
					if (e < 0 || e > t.source.length) throw new U(`Invalid decoration offset: ${e}. Code length: ${t.source.length}`);
					return {
						...n.indexToPos(e),
						offset: e
					};
				}
				{
					let t = n.lines[e.line];
					if (t === void 0) throw new U(`Invalid decoration position ${JSON.stringify(e)}. Lines length: ${n.lines.length}`);
					let r = e.character;
					if (r < 0 && (r = t.length + r), r < 0 || r > t.length) throw new U(`Invalid decoration position ${JSON.stringify(e)}. Line ${e.line} length: ${t.length}`);
					return {
						...e,
						character: r,
						offset: n.posToIndex(e.line, r)
					};
				}
			}
			let i = (t.options.decorations || []).map((e) => ({
				...e,
				start: r(e.start),
				end: r(e.end)
			}));
			Px(i), e.set(t.meta, {
				decorations: i,
				converter: n,
				source: t.source
			});
		}
		return e.get(t.meta);
	}
	return {
		name: "shiki:decorations",
		tokens(e) {
			if (this.options.decorations?.length) return kx(e, t(this).decorations.flatMap((e) => [e.start.offset, e.end.offset]));
		},
		code(e) {
			if (!this.options.decorations?.length) return;
			let n = t(this), r = [...e.children].filter((e) => e.type === "element" && e.tagName === "span");
			if (r.length !== n.converter.lines.length) throw new U(`Number of lines in code element (${r.length}) does not match the number of lines in the source (${n.converter.lines.length}). Failed to apply decorations.`);
			function i(e, t, n, i) {
				let a = r[e], s = "", c = -1, l = -1;
				if (t === 0 && (c = 0), n === 0 && (l = 0), n === Infinity && (l = a.children.length), c === -1 || l === -1) for (let e = 0; e < a.children.length; e++) s += Fx(a.children[e]), c === -1 && s.length === t && (c = e + 1), l === -1 && s.length === n && (l = e + 1);
				if (c === -1) throw new U(`Failed to find start index for decoration ${JSON.stringify(i.start)}`);
				if (l === -1) throw new U(`Failed to find end index for decoration ${JSON.stringify(i.end)}`);
				let u = a.children.slice(c, l);
				if (!i.alwaysWrap && u.length === a.children.length) o(a, i, "line");
				else if (!i.alwaysWrap && u.length === 1 && u[0].type === "element") o(u[0], i, "token");
				else {
					let e = {
						type: "element",
						tagName: "span",
						properties: {},
						children: u
					};
					o(e, i, "wrapper"), a.children.splice(c, u.length, e);
				}
			}
			function a(e, t) {
				r[e] = o(r[e], t, "line");
			}
			function o(e, t, n) {
				let r = t.properties || {}, i = t.transform || ((e) => e);
				return e.tagName = t.tagName || "span", e.properties = {
					...e.properties,
					...r,
					class: e.properties.class
				}, t.properties?.class && vx(e, t.properties.class), e = i(e, n) || e, e;
			}
			let s = [], c = n.decorations.sort((e, t) => t.start.offset - e.start.offset || e.end.offset - t.end.offset);
			for (let e of c) {
				let { start: t, end: n } = e;
				if (t.line === n.line) i(t.line, t.character, n.character, e);
				else if (t.line < n.line) {
					i(t.line, t.character, Infinity, e);
					for (let r = t.line + 1; r < n.line; r++) s.unshift(() => a(r, e));
					i(n.line, 0, n.character, e);
				}
			}
			s.forEach((e) => e());
		}
	};
}
function Px(e) {
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		if (n.start.offset > n.end.offset) throw new U(`Invalid decoration range: ${JSON.stringify(n.start)} - ${JSON.stringify(n.end)}`);
		for (let r = t + 1; r < e.length; r++) {
			let t = e[r], i = n.start.offset <= t.start.offset && t.start.offset < n.end.offset, a = n.start.offset < t.end.offset && t.end.offset <= n.end.offset, o = t.start.offset <= n.start.offset && n.start.offset < t.end.offset, s = t.start.offset < n.end.offset && n.end.offset <= t.end.offset;
			if (i || a || o || s) {
				if (i && a || o && s || o && n.start.offset === n.end.offset || a && t.start.offset === t.end.offset) continue;
				throw new U(`Decorations ${JSON.stringify(n.start)} and ${JSON.stringify(t.start)} intersect.`);
			}
		}
	}
}
function Fx(e) {
	return e.type === "text" ? e.value : e.type === "element" ? e.children.map(Fx).join("") : "";
}
var Ix = [/* @__PURE__ */ Nx()];
function Lx(e) {
	let t = Rx(e.transformers || []);
	return [
		...t.pre,
		...t.normal,
		...t.post,
		...Ix
	];
}
function Rx(e) {
	let t = [], n = [], r = [];
	for (let i of e) switch (i.enforce) {
		case "pre":
			t.push(i);
			break;
		case "post":
			n.push(i);
			break;
		default: r.push(i);
	}
	return {
		pre: t,
		post: n,
		normal: r
	};
}
var zx = [
	"black",
	"red",
	"green",
	"yellow",
	"blue",
	"magenta",
	"cyan",
	"white",
	"brightBlack",
	"brightRed",
	"brightGreen",
	"brightYellow",
	"brightBlue",
	"brightMagenta",
	"brightCyan",
	"brightWhite"
], Bx = {
	1: "bold",
	2: "dim",
	3: "italic",
	4: "underline",
	7: "reverse",
	8: "hidden",
	9: "strikethrough"
};
function Vx(e, t) {
	let n = e.indexOf("\x1B", t);
	if (n !== -1 && e[n + 1] === "[") {
		let t = e.indexOf("m", n);
		if (t !== -1) return {
			sequence: e.substring(n + 2, t).split(";"),
			startPosition: n,
			position: t + 1
		};
	}
	return { position: e.length };
}
function Hx(e) {
	let t = e.shift();
	if (t === "2") {
		let t = e.splice(0, 3).map((e) => Number.parseInt(e));
		return t.length !== 3 || t.some((e) => Number.isNaN(e)) ? void 0 : {
			type: "rgb",
			rgb: t
		};
	}
	if (t === "5") {
		let t = e.shift();
		if (t) return {
			type: "table",
			index: Number(t)
		};
	}
}
function Ux(e) {
	let t = [];
	for (; e.length > 0;) {
		let n = e.shift();
		if (!n) continue;
		let r = Number.parseInt(n);
		if (!Number.isNaN(r)) {
			if (r === 0) t.push({ type: "resetAll" });
			else if (r <= 9) Bx[r] && t.push({
				type: "setDecoration",
				value: Bx[r]
			});
			else if (r <= 29) {
				let e = Bx[r - 20];
				e && (t.push({
					type: "resetDecoration",
					value: e
				}), e === "dim" && t.push({
					type: "resetDecoration",
					value: "bold"
				}));
			} else if (r <= 37) t.push({
				type: "setForegroundColor",
				value: {
					type: "named",
					name: zx[r - 30]
				}
			});
			else if (r === 38) {
				let n = Hx(e);
				n && t.push({
					type: "setForegroundColor",
					value: n
				});
			} else if (r === 39) t.push({ type: "resetForegroundColor" });
			else if (r <= 47) t.push({
				type: "setBackgroundColor",
				value: {
					type: "named",
					name: zx[r - 40]
				}
			});
			else if (r === 48) {
				let n = Hx(e);
				n && t.push({
					type: "setBackgroundColor",
					value: n
				});
			} else r === 49 ? t.push({ type: "resetBackgroundColor" }) : r === 53 ? t.push({
				type: "setDecoration",
				value: "overline"
			}) : r === 55 ? t.push({
				type: "resetDecoration",
				value: "overline"
			}) : r >= 90 && r <= 97 ? t.push({
				type: "setForegroundColor",
				value: {
					type: "named",
					name: zx[r - 90 + 8]
				}
			}) : r >= 100 && r <= 107 && t.push({
				type: "setBackgroundColor",
				value: {
					type: "named",
					name: zx[r - 100 + 8]
				}
			});
		}
	}
	return t;
}
function Wx() {
	let e = null, t = null, n = /* @__PURE__ */ new Set();
	return { parse(r) {
		let i = [], a = 0;
		do {
			let o = Vx(r, a), s = o.sequence ? r.substring(a, o.startPosition) : r.substring(a);
			if (s.length > 0 && i.push({
				value: s,
				foreground: e,
				background: t,
				decorations: new Set(n)
			}), o.sequence) {
				let r = Ux(o.sequence);
				for (let i of r) i.type === "resetAll" ? (e = null, t = null, n.clear()) : i.type === "resetForegroundColor" ? e = null : i.type === "resetBackgroundColor" ? t = null : i.type === "resetDecoration" && n.delete(i.value);
				for (let i of r) i.type === "setForegroundColor" ? e = i.value : i.type === "setBackgroundColor" ? t = i.value : i.type === "setDecoration" && n.add(i.value);
			}
			a = o.position;
		} while (a < r.length);
		return i;
	} };
}
var Gx = {
	black: "#000000",
	red: "#bb0000",
	green: "#00bb00",
	yellow: "#bbbb00",
	blue: "#0000bb",
	magenta: "#ff00ff",
	cyan: "#00bbbb",
	white: "#eeeeee",
	brightBlack: "#555555",
	brightRed: "#ff5555",
	brightGreen: "#00ff00",
	brightYellow: "#ffff55",
	brightBlue: "#5555ff",
	brightMagenta: "#ff55ff",
	brightCyan: "#55ffff",
	brightWhite: "#ffffff"
};
function Kx(e = Gx) {
	function t(t) {
		return e[t];
	}
	function n(e) {
		return `#${e.map((e) => Math.max(0, Math.min(e, 255)).toString(16).padStart(2, "0")).join("")}`;
	}
	let r;
	function i() {
		if (r) return r;
		r = [];
		for (let e = 0; e < zx.length; e++) r.push(t(zx[e]));
		let e = [
			0,
			95,
			135,
			175,
			215,
			255
		];
		for (let t = 0; t < 6; t++) for (let i = 0; i < 6; i++) for (let a = 0; a < 6; a++) r.push(n([
			e[t],
			e[i],
			e[a]
		]));
		let i = 8;
		for (let e = 0; e < 24; e++, i += 10) r.push(n([
			i,
			i,
			i
		]));
		return r;
	}
	function a(e) {
		return i()[e];
	}
	function o(e) {
		switch (e.type) {
			case "named": return t(e.name);
			case "rgb": return n(e.rgb);
			case "table": return a(e.index);
		}
	}
	return { value: o };
}
var qx = /#([0-9a-f]{3,8})/i, Jx = /var\((--[\w-]+-ansi-[\w-]+)\)/, Yx = {
	black: "#000000",
	red: "#cd3131",
	green: "#0DBC79",
	yellow: "#E5E510",
	blue: "#2472C8",
	magenta: "#BC3FBC",
	cyan: "#11A8CD",
	white: "#E5E5E5",
	brightBlack: "#666666",
	brightRed: "#F14C4C",
	brightGreen: "#23D18B",
	brightYellow: "#F5F543",
	brightBlue: "#3B8EEA",
	brightMagenta: "#D670D6",
	brightCyan: "#29B8DB",
	brightWhite: "#FFFFFF"
};
function Xx(e, t, n) {
	let r = kv(e, n), i = Rv(t), a = Kx(Object.fromEntries(zx.map((t) => {
		let n = `terminal.ansi${t[0].toUpperCase()}${t.substring(1)}`;
		return [t, e.colors?.[n] || Yx[t]];
	}))), o = Wx();
	return i.map((t) => o.parse(t[0]).map((n) => {
		let i, o;
		n.decorations.has("reverse") ? (i = n.background ? a.value(n.background) : e.bg, o = n.foreground ? a.value(n.foreground) : e.fg) : (i = n.foreground ? a.value(n.foreground) : e.fg, o = n.background ? a.value(n.background) : void 0), i = Av(i, r), o = Av(o, r), n.decorations.has("dim") && (i = Zx(i));
		let s = W.None;
		return n.decorations.has("bold") && (s |= W.Bold), n.decorations.has("italic") && (s |= W.Italic), n.decorations.has("underline") && (s |= W.Underline), n.decorations.has("strikethrough") && (s |= W.Strikethrough), {
			content: n.value,
			offset: t[1],
			color: i,
			bgColor: o,
			fontStyle: s
		};
	}));
}
function Zx(e) {
	let t = e.match(qx);
	if (t) {
		let e = t[1];
		if (e.length === 8) {
			let t = Math.round(Number.parseInt(e.slice(6, 8), 16) / 2).toString(16).padStart(2, "0");
			return `#${e.slice(0, 6)}${t}`;
		}
		if (e.length === 6) return `#${e}80`;
		if (e.length === 4) {
			let t = e[0], n = e[1], r = e[2], i = e[3];
			return `#${t}${t}${n}${n}${r}${r}${Math.round(Number.parseInt(`${i}${i}`, 16) / 2).toString(16).padStart(2, "0")}`;
		}
		if (e.length === 3) {
			let t = e[0], n = e[1], r = e[2];
			return `#${t}${t}${n}${n}${r}${r}80`;
		}
	}
	let n = e.match(Jx);
	return n ? `var(${n[1]}-dim)` : e;
}
function Qx(e, t, n = {}) {
	let r = e.resolveLangAlias(n.lang || "text"), { theme: i = e.getLoadedThemes()[0] } = n;
	if (!Nv(r) && !Fv(i) && r === "ansi") {
		let { theme: r } = e.setTheme(i);
		return Xx(r, t, n);
	}
	return sy(e, t, n);
}
function $x(e, t, n) {
	let r, i, a, o, s, c;
	if ("themes" in n) {
		let { defaultColor: l = "light", cssVariablePrefix: u = "--shiki-", colorsRendering: d = "css-vars" } = n, f = Object.entries(n.themes).filter((e) => e[1]).map((e) => ({
			color: e[0],
			theme: e[1]
		})).sort((e, t) => e.color === l ? -1 : +(t.color === l));
		if (f.length === 0) throw new U("`themes` option must not be empty");
		let p = gy(e, t, n, Qx);
		if (c = ty(p), l && l !== "light-dark()" && !f.some((e) => e.color === l)) throw new U(`\`themes\` option must contain the defaultColor key \`${l}\``);
		let m = f.map((t) => e.getTheme(t.theme)), h = f.map((e) => e.color);
		a = p.map((e) => e.map((e) => Ax(e, h, u, l, d))), c && ey(a, c);
		let g = f.map((e) => kv(e.theme, n));
		i = eS(f, m, g, u, l, "fg", d), r = eS(f, m, g, u, l, "bg", d), o = `shiki-themes ${m.map((e) => e.name).join(" ")}`, s = l ? void 0 : [i, r].join(";");
	} else if ("theme" in n) {
		let s = kv(n.theme, n);
		a = Qx(e, t, n);
		let l = e.getTheme(n.theme);
		r = Av(l.bg, s), i = Av(l.fg, s), o = l.name, c = ty(a);
	} else throw new U("Invalid options, either `theme` or `themes` must be provided");
	return {
		tokens: a,
		fg: i,
		bg: r,
		themeName: o,
		rootStyle: s,
		grammarState: c
	};
}
function eS(e, t, n, r, i, a, o) {
	return e.map((s, c) => {
		let l = Av(t[c][a], n[c]) || "inherit", u = `${r + s.color}${a === "bg" ? "-bg" : ""}:${l}`;
		if (c === 0 && i) {
			if (i === "light-dark()" && e.length > 1) {
				let r = e.findIndex((e) => e.color === "light"), i = e.findIndex((e) => e.color === "dark");
				if (r === -1 || i === -1) throw new U("When using `defaultColor: \"light-dark()\"`, you must provide both `light` and `dark` themes");
				return `light-dark(${Av(t[r][a], n[r]) || "inherit"}, ${Av(t[i][a], n[i]) || "inherit"});${u}`;
			}
			return l;
		}
		return o === "css-vars" ? u : null;
	}).filter((e) => !!e).join(";");
}
var tS = /^\s+$/, nS = /^(\s*)(.*?)(\s*)$/;
function rS(e, t, n, r = {
	meta: {},
	options: n,
	codeToHast: (t, n) => rS(e, t, n),
	codeToTokens: (t, n) => $x(e, t, n)
}) {
	let i = t;
	for (let e of Lx(n)) i = e.preprocess?.call(r, i, n) || i;
	let { tokens: a, fg: o, bg: s, themeName: c, rootStyle: l, grammarState: u } = $x(e, i, n), { mergeWhitespaces: d = !0, mergeSameStyleTokens: f = !1 } = n;
	d === !0 ? a = aS(a) : d === "never" && (a = oS(a)), f && (a = sS(a));
	let p = {
		...r,
		get source() {
			return i;
		}
	};
	for (let e of Lx(n)) a = e.tokens?.call(p, a) || a;
	return iS(a, {
		...n,
		fg: o,
		bg: s,
		themeName: c,
		rootStyle: n.rootStyle === !1 ? !1 : n.rootStyle ?? l
	}, p, u);
}
function iS(e, t, n, r = ty(e)) {
	let i = Lx(t), a = [], o = {
		type: "root",
		children: []
	}, { structure: s = "classic", tabindex: c = "0" } = t, l = { class: `shiki ${t.themeName || ""}` };
	t.rootStyle !== !1 && (l.style = t.rootStyle == null ? `background-color:${t.bg};color:${t.fg}` : t.rootStyle), c !== !1 && c != null && (l.tabindex = c.toString());
	for (let [e, n] of Object.entries(t.meta || {})) e.startsWith("_") || (l[e] = n);
	let u = {
		type: "element",
		tagName: "pre",
		properties: l,
		children: [],
		data: t.data
	}, d = {
		type: "element",
		tagName: "code",
		properties: {},
		children: a
	}, f = [], p = {
		...n,
		structure: s,
		addClassToHast: vx,
		get source() {
			return n.source;
		},
		get tokens() {
			return e;
		},
		get options() {
			return t;
		},
		get root() {
			return o;
		},
		get pre() {
			return u;
		},
		get code() {
			return d;
		},
		get lines() {
			return f;
		}
	};
	if (e.forEach((e, t) => {
		t && (s === "inline" ? o.children.push({
			type: "element",
			tagName: "br",
			properties: {},
			children: []
		}) : s === "classic" && a.push({
			type: "text",
			value: "\n"
		}));
		let n = {
			type: "element",
			tagName: "span",
			properties: { class: "line" },
			children: []
		}, r = 0;
		for (let a of e) {
			let e = {
				type: "element",
				tagName: "span",
				properties: { ...a.htmlAttrs },
				children: [{
					type: "text",
					value: a.content
				}]
			}, c = Mx(a.htmlStyle || jx(a));
			c && (e.properties.style = c);
			for (let o of i) e = o?.span?.call(p, e, t + 1, r, n, a) || e;
			s === "inline" ? o.children.push(e) : s === "classic" && n.children.push(e), r += a.content.length;
		}
		if (s === "classic") {
			for (let e of i) n = e?.line?.call(p, n, t + 1) || n;
			f.push(n), a.push(n);
		} else s === "inline" && f.push(n);
	}), s === "classic") {
		for (let e of i) d = e?.code?.call(p, d) || d;
		u.children.push(d);
		for (let e of i) u = e?.pre?.call(p, u) || u;
		o.children.push(u);
	} else if (s === "inline") {
		let e = [], t = {
			type: "element",
			tagName: "span",
			properties: { class: "line" },
			children: []
		};
		for (let n of o.children) n.type === "element" && n.tagName === "br" ? (e.push(t), t = {
			type: "element",
			tagName: "span",
			properties: { class: "line" },
			children: []
		}) : (n.type === "element" || n.type === "text") && t.children.push(n);
		e.push(t);
		let n = {
			type: "element",
			tagName: "code",
			properties: {},
			children: e
		};
		for (let e of i) n = e?.code?.call(p, n) || n;
		o.children = [];
		for (let e = 0; e < n.children.length; e++) {
			e > 0 && o.children.push({
				type: "element",
				tagName: "br",
				properties: {},
				children: []
			});
			let t = n.children[e];
			t.type === "element" && o.children.push(...t.children);
		}
	}
	let m = o;
	for (let e of i) m = e?.root?.call(p, m) || m;
	return r && ey(m, r), m;
}
function aS(e) {
	return e.map((e) => {
		let t = [], n = "", r;
		return e.forEach((i, a) => {
			let o = !(i.fontStyle && (i.fontStyle & W.Underline || i.fontStyle & W.Strikethrough));
			o && tS.test(i.content) && e[a + 1] ? (r === void 0 && (r = i.offset), n += i.content) : n ? (o ? t.push({
				...i,
				offset: r,
				content: n + i.content
			}) : t.push({
				content: n,
				offset: r
			}, i), r = void 0, n = "") : t.push(i);
		}), t;
	});
}
function oS(e) {
	return e.map((e) => e.flatMap((e) => {
		if (tS.test(e.content)) return e;
		let t = e.content.match(nS);
		if (!t) return e;
		let [, n, r, i] = t;
		if (!n && !i) return e;
		let a = [{
			...e,
			offset: e.offset + n.length,
			content: r
		}];
		return n && a.unshift({
			content: n,
			offset: e.offset
		}), i && a.push({
			content: i,
			offset: e.offset + n.length + r.length
		}), a;
	}));
}
function sS(e) {
	return e.map((e) => {
		let t = [];
		for (let n of e) {
			if (t.length === 0) {
				t.push({ ...n });
				continue;
			}
			let e = t.at(-1), r = Mx(e.htmlStyle || jx(e)), i = Mx(n.htmlStyle || jx(n)), a = e.fontStyle && (e.fontStyle & W.Underline || e.fontStyle & W.Strikethrough), o = n.fontStyle && (n.fontStyle & W.Underline || n.fontStyle & W.Strikethrough);
			!a && !o && r === i ? e.content += n.content : t.push({ ...n });
		}
		return t;
	});
}
var cS = mx;
function lS(e, t, n) {
	let r = {
		meta: {},
		options: n,
		codeToHast: (t, n) => rS(e, t, n),
		codeToTokens: (t, n) => $x(e, t, n)
	}, i = cS(rS(e, t, n, r));
	for (let e of Lx(n)) i = e.postprocess?.call(r, i, n) || i;
	return i;
}
async function uS(e) {
	let t = await Zv(e);
	return {
		getLastGrammarState: (...e) => cy(t, ...e),
		codeToTokensBase: (e, n) => Qx(t, e, n),
		codeToTokensWithThemes: (e, n) => gy(t, e, n),
		codeToTokens: (e, n) => $x(t, e, n),
		codeToHast: (e, n) => rS(t, e, n),
		codeToHtml: (e, n) => lS(t, e, n),
		getBundledLanguages: () => ({}),
		getBundledThemes: () => ({}),
		...t,
		getInternalContext: () => t
	};
}
function dS(e) {
	let t = Yv(e);
	return {
		getLastGrammarState: (...e) => cy(t, ...e),
		codeToTokensBase: (e, n) => Qx(t, e, n),
		codeToTokensWithThemes: (e, n) => gy(t, e, n),
		codeToTokens: (e, n) => $x(t, e, n),
		codeToHast: (e, n) => rS(t, e, n),
		codeToHtml: (e, n) => lS(t, e, n),
		getBundledLanguages: () => ({}),
		getBundledThemes: () => ({}),
		...t,
		getInternalContext: () => t
	};
}
function fS(e) {
	let t;
	async function n(n) {
		if (t) {
			let e = await t;
			return await Promise.all([e.loadTheme(...n.themes || []), e.loadLanguage(...n.langs || [])]), e;
		}
		return t = e({
			...n,
			themes: n.themes || [],
			langs: n.langs || []
		}), t;
	}
	return n;
}
var pS = /* @__PURE__ */ fS(uS);
function mS(e) {
	let t = e.langs, n = e.themes, r = e.engine;
	async function i(e) {
		function i(n) {
			if (typeof n == "string") {
				if (n = e.langAlias?.[n] || n, Pv(n)) return [];
				let r = t[n];
				if (!r) throw new U(`Language \`${n}\` is not included in this bundle. You may want to load it from external source.`);
				return r;
			}
			return n;
		}
		function a(e) {
			if (Iv(e)) return "none";
			if (typeof e == "string") {
				let t = n[e];
				if (!t) throw new U(`Theme \`${e}\` is not included in this bundle. You may want to load it from external source.`);
				return t;
			}
			return e;
		}
		let o = (e.themes ?? []).map((e) => a(e)), s = (e.langs ?? []).map((e) => i(e)), c = await uS({
			engine: e.engine ?? r(),
			...e,
			themes: o,
			langs: s
		});
		return {
			...c,
			loadLanguage(...e) {
				return c.loadLanguage(...e.map(i));
			},
			loadTheme(...e) {
				return c.loadTheme(...e.map(a));
			},
			getBundledLanguages() {
				return t;
			},
			getBundledThemes() {
				return n;
			}
		};
	}
	return i;
}
function hS(e) {
	let t;
	async function n(n = {}) {
		if (t) {
			let e = await t;
			return await Promise.all([e.loadTheme(...n.themes || []), e.loadLanguage(...n.langs || [])]), e;
		}
		{
			t = e({
				...n,
				themes: [],
				langs: []
			});
			let r = await t;
			return await Promise.all([r.loadTheme(...n.themes || []), r.loadLanguage(...n.langs || [])]), r;
		}
	}
	return n;
}
function gS(e, t) {
	let n = hS(e);
	async function r(e, r) {
		let i = await n({
			langs: [r.lang],
			themes: "theme" in r ? [r.theme] : Object.values(r.themes)
		}), a = await t?.guessEmbeddedLanguages?.(e, r.lang, i);
		return a && await i.loadLanguage(...a), i;
	}
	return {
		getSingletonHighlighter(e) {
			return n(e);
		},
		async codeToHtml(e, t) {
			return (await r(e, t)).codeToHtml(e, t);
		},
		async codeToHast(e, t) {
			return (await r(e, t)).codeToHast(e, t);
		},
		async codeToTokens(e, t) {
			return (await r(e, t)).codeToTokens(e, t);
		},
		async codeToTokensBase(e, t) {
			return (await r(e, t)).codeToTokensBase(e, t);
		},
		async codeToTokensWithThemes(e, t) {
			return (await r(e, t)).codeToTokensWithThemes(e, t);
		},
		async getLastGrammarState(e, t) {
			return (await n({
				langs: [t.lang],
				themes: [t.theme]
			})).getLastGrammarState(e, t);
		}
	};
}
function _S(e = {}) {
	let { name: t = "css-variables", variablePrefix: n = "--shiki-", fontStyle: r = !0 } = e, i = (t) => e.variableDefaults?.[t] ? `var(${n}${t}, ${e.variableDefaults[t]})` : `var(${n}${t})`, a = {
		name: t,
		type: "dark",
		colors: {
			"editor.foreground": i("foreground"),
			"editor.background": i("background"),
			"terminal.ansiBlack": i("ansi-black"),
			"terminal.ansiRed": i("ansi-red"),
			"terminal.ansiGreen": i("ansi-green"),
			"terminal.ansiYellow": i("ansi-yellow"),
			"terminal.ansiBlue": i("ansi-blue"),
			"terminal.ansiMagenta": i("ansi-magenta"),
			"terminal.ansiCyan": i("ansi-cyan"),
			"terminal.ansiWhite": i("ansi-white"),
			"terminal.ansiBrightBlack": i("ansi-bright-black"),
			"terminal.ansiBrightRed": i("ansi-bright-red"),
			"terminal.ansiBrightGreen": i("ansi-bright-green"),
			"terminal.ansiBrightYellow": i("ansi-bright-yellow"),
			"terminal.ansiBrightBlue": i("ansi-bright-blue"),
			"terminal.ansiBrightMagenta": i("ansi-bright-magenta"),
			"terminal.ansiBrightCyan": i("ansi-bright-cyan"),
			"terminal.ansiBrightWhite": i("ansi-bright-white")
		},
		tokenColors: [
			{
				scope: [
					"keyword.operator.accessor",
					"meta.group.braces.round.function.arguments",
					"meta.template.expression",
					"markup.fenced_code meta.embedded.block"
				],
				settings: { foreground: i("foreground") }
			},
			{
				scope: "emphasis",
				settings: { fontStyle: "italic" }
			},
			{
				scope: [
					"strong",
					"markup.heading.markdown",
					"markup.bold.markdown"
				],
				settings: { fontStyle: "bold" }
			},
			{
				scope: ["markup.italic.markdown"],
				settings: { fontStyle: "italic" }
			},
			{
				scope: "meta.link.inline.markdown",
				settings: {
					fontStyle: "underline",
					foreground: i("token-link")
				}
			},
			{
				scope: [
					"string",
					"markup.fenced_code",
					"markup.inline"
				],
				settings: { foreground: i("token-string") }
			},
			{
				scope: ["comment", "string.quoted.docstring.multi"],
				settings: { foreground: i("token-comment") }
			},
			{
				scope: [
					"constant.numeric",
					"constant.language",
					"constant.other.placeholder",
					"constant.character.format.placeholder",
					"variable.language.this",
					"variable.other.object",
					"variable.other.class",
					"variable.other.constant",
					"meta.property-name",
					"meta.property-value",
					"support"
				],
				settings: { foreground: i("token-constant") }
			},
			{
				scope: [
					"keyword",
					"storage.modifier",
					"storage.type",
					"storage.control.clojure",
					"entity.name.function.clojure",
					"entity.name.tag.yaml",
					"support.function.node",
					"support.type.property-name.json",
					"punctuation.separator.key-value",
					"punctuation.definition.template-expression"
				],
				settings: { foreground: i("token-keyword") }
			},
			{
				scope: "variable.parameter.function",
				settings: { foreground: i("token-parameter") }
			},
			{
				scope: [
					"support.function",
					"entity.name.type",
					"entity.other.inherited-class",
					"meta.function-call",
					"meta.instance.constructor",
					"entity.other.attribute-name",
					"entity.name.function",
					"constant.keyword.clojure"
				],
				settings: { foreground: i("token-function") }
			},
			{
				scope: [
					"entity.name.tag",
					"string.quoted",
					"string.regexp",
					"string.interpolated",
					"string.template",
					"string.unquoted.plain.out.yaml",
					"keyword.other.template"
				],
				settings: { foreground: i("token-string-expression") }
			},
			{
				scope: [
					"punctuation.definition.arguments",
					"punctuation.definition.dict",
					"punctuation.separator",
					"meta.function-call.arguments"
				],
				settings: { foreground: i("token-punctuation") }
			},
			{
				scope: ["markup.underline.link", "punctuation.definition.metadata.markdown"],
				settings: { foreground: i("token-link") }
			},
			{
				scope: ["beginning.punctuation.definition.list.markdown"],
				settings: { foreground: i("token-string") }
			},
			{
				scope: [
					"punctuation.definition.string.begin.markdown",
					"punctuation.definition.string.end.markdown",
					"string.other.link.title.markdown",
					"string.other.link.description.markdown"
				],
				settings: { foreground: i("token-keyword") }
			},
			{
				scope: [
					"markup.inserted",
					"meta.diff.header.to-file",
					"punctuation.definition.inserted"
				],
				settings: { foreground: i("token-inserted") }
			},
			{
				scope: [
					"markup.deleted",
					"meta.diff.header.from-file",
					"punctuation.definition.deleted"
				],
				settings: { foreground: i("token-deleted") }
			},
			{
				scope: ["markup.changed", "punctuation.definition.changed"],
				settings: { foreground: i("token-changed") }
			}
		]
	};
	return r || (a.tokenColors = a.tokenColors?.map((e) => (e.settings?.fontStyle && delete e.settings.fontStyle, e))), a;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/shiki@4.4.3/node_modules/shiki/dist/bundle-web.mjs
var vS = [
	{
		id: "angular-html",
		name: "Angular HTML",
		import: (() => import("./angular-html-N7le4305.js").then((e) => e.n))
	},
	{
		id: "angular-ts",
		name: "Angular TypeScript",
		import: (() => import("./angular-ts-CVS9WkPE.js"))
	},
	{
		id: "astro",
		name: "Astro",
		import: (() => import("./astro-Bqz8I1Vg.js"))
	},
	{
		id: "blade",
		name: "Blade",
		import: (() => import("./blade-RRHzp4vR.js"))
	},
	{
		id: "c",
		name: "C",
		import: (() => import("./c-cZ1Mrb-i.js").then((e) => e.n))
	},
	{
		id: "coffee",
		name: "CoffeeScript",
		aliases: ["coffeescript"],
		import: (() => import("./coffee-LATzDOg7.js"))
	},
	{
		id: "cpp",
		name: "C++",
		aliases: ["c++"],
		import: (() => import("./cpp-DsKigWJj.js"))
	},
	{
		id: "css",
		name: "CSS",
		import: (() => import("./css-gypsJjC2.js").then((e) => e.n))
	},
	{
		id: "csv",
		name: "CSV",
		import: (() => import("./csv-DFU5sVkH.js"))
	},
	{
		id: "glsl",
		name: "GLSL",
		import: (() => import("./glsl-Hxj73z8Q.js").then((e) => e.n))
	},
	{
		id: "graphql",
		name: "GraphQL",
		aliases: ["gql"],
		import: (() => import("./graphql-DlRR93NT.js"))
	},
	{
		id: "haml",
		name: "Ruby Haml",
		import: (() => import("./haml-Dc7hrTZm.js"))
	},
	{
		id: "handlebars",
		name: "Handlebars",
		aliases: ["hbs"],
		import: (() => import("./handlebars-BRIl9Ddk.js"))
	},
	{
		id: "html",
		name: "HTML",
		import: (() => import("./html-BtaC4h0Z.js").then((e) => e.n))
	},
	{
		id: "html-derivative",
		name: "HTML (Derivative)",
		import: (() => import("./html-derivative-CAbrbs5O.js"))
	},
	{
		id: "http",
		name: "HTTP",
		import: (() => import("./http-BAndb2ee.js"))
	},
	{
		id: "hurl",
		name: "Hurl",
		import: (() => import("./hurl-BjpIpDnS.js"))
	},
	{
		id: "imba",
		name: "Imba",
		import: (() => import("./imba-DdhTsO9l.js"))
	},
	{
		id: "java",
		name: "Java",
		import: (() => import("./java-SNZNYYfJ.js").then((e) => e.n))
	},
	{
		id: "javascript",
		name: "JavaScript",
		aliases: [
			"js",
			"cjs",
			"mjs"
		],
		import: (() => import("./javascript-DhULTf7a.js").then((e) => e.n))
	},
	{
		id: "jinja",
		name: "Jinja",
		import: (() => import("./jinja-DhIF-M1x.js"))
	},
	{
		id: "jison",
		name: "Jison",
		import: (() => import("./jison-BfQIrZKe.js"))
	},
	{
		id: "json",
		name: "JSON",
		import: (() => import("./json-CAwkMa5O.js"))
	},
	{
		id: "json5",
		name: "JSON5",
		import: (() => import("./json5-D2Eltym1.js"))
	},
	{
		id: "jsonc",
		name: "JSON with Comments",
		import: (() => import("./jsonc-BPIJyZ7u.js"))
	},
	{
		id: "jsonl",
		name: "JSON Lines",
		import: (() => import("./jsonl-BGkjXns2.js"))
	},
	{
		id: "jsx",
		name: "JSX",
		import: (() => import("./jsx-Cv2I12FE.js").then((e) => e.n))
	},
	{
		id: "julia",
		name: "Julia",
		aliases: ["jl"],
		import: (() => import("./julia-BmhJ_M2B.js"))
	},
	{
		id: "less",
		name: "Less",
		import: (() => import("./less-9LYkHheD.js"))
	},
	{
		id: "markdown",
		name: "Markdown",
		aliases: ["md"],
		import: (() => import("./markdown-nUtTZkU8.js"))
	},
	{
		id: "marko",
		name: "Marko",
		import: (() => import("./marko-BeeNON1R.js"))
	},
	{
		id: "mdc",
		name: "MDC",
		import: (() => import("./mdc-fs8ZCTVk.js"))
	},
	{
		id: "mdx",
		name: "MDX",
		import: (() => import("./mdx-DswfiFg4.js"))
	},
	{
		id: "php",
		name: "PHP",
		import: (() => import("./php-DRiIqaMQ.js"))
	},
	{
		id: "postcss",
		name: "PostCSS",
		import: (() => import("./postcss-BZib8l4b.js"))
	},
	{
		id: "pug",
		name: "Pug",
		aliases: ["jade"],
		import: (() => import("./pug-j3HTxQDm.js"))
	},
	{
		id: "python",
		name: "Python",
		aliases: ["py"],
		import: (() => import("./python-D0AaDoWC.js"))
	},
	{
		id: "r",
		name: "R",
		import: (() => import("./r-My6szZOb.js"))
	},
	{
		id: "regexp",
		name: "RegExp",
		aliases: ["regex"],
		import: (() => import("./regexp-BPa-C2zy.js").then((e) => e.n))
	},
	{
		id: "sass",
		name: "Sass",
		import: (() => import("./sass-CL6GLiPQ.js"))
	},
	{
		id: "scss",
		name: "SCSS",
		import: (() => import("./scss-CnDet5wC.js").then((e) => e.n))
	},
	{
		id: "shellscript",
		name: "Shell",
		aliases: [
			"bash",
			"sh",
			"shell",
			"zsh"
		],
		import: (() => import("./shellscript-Cm4CVo6v.js"))
	},
	{
		id: "smithy",
		name: "Smithy",
		import: (() => import("./smithy-CseSvY8s.js"))
	},
	{
		id: "sql",
		name: "SQL",
		import: (() => import("./sql-DgqAk-EX.js").then((e) => e.n))
	},
	{
		id: "stylus",
		name: "Stylus",
		aliases: ["styl"],
		import: (() => import("./stylus-Kh83dApl.js"))
	},
	{
		id: "svelte",
		name: "Svelte",
		import: (() => import("./svelte-IxNIvyx5.js"))
	},
	{
		id: "ts-tags",
		name: "TypeScript with Tags",
		aliases: ["lit"],
		import: (() => import("./ts-tags-8RimbXSE.js"))
	},
	{
		id: "tsx",
		name: "TSX",
		import: (() => import("./tsx-DWcFNBZY.js").then((e) => e.n))
	},
	{
		id: "typescript",
		name: "TypeScript",
		aliases: [
			"ts",
			"cts",
			"mts"
		],
		import: (() => import("./typescript-C1QBLEvD.js").then((e) => e.n))
	},
	{
		id: "vue",
		name: "Vue",
		import: (() => import("./vue-Bmg8G99D.js"))
	},
	{
		id: "vue-html",
		name: "Vue HTML",
		import: (() => import("./vue-html-DKSyETCt.js"))
	},
	{
		id: "vue-vine",
		name: "Vue Vine",
		import: (() => import("./vue-vine-BZHhiJ0t.js"))
	},
	{
		id: "wasm",
		name: "WebAssembly",
		import: (() => import("./wasm-DXa1gtBd.js"))
	},
	{
		id: "wgsl",
		name: "WGSL",
		import: (() => import("./wgsl-Vcm3Lg52.js"))
	},
	{
		id: "wit",
		name: "WebAssembly Interface Types",
		import: (() => import("./wit-hbIPZwZR.js"))
	},
	{
		id: "xml",
		name: "XML",
		import: (() => import("./xml-DkNbfuPz.js").then((e) => e.n))
	},
	{
		id: "yaml",
		name: "YAML",
		aliases: ["yml"],
		import: (() => import("./yaml-DXmkPuRD.js"))
	}
], yS = Object.fromEntries(vS.map((e) => [e.id, e.import])), bS = Object.fromEntries(vS.flatMap((e) => e.aliases?.map((t) => [t, e.import]) || [])), xS = {
	...yS,
	...bS
}, SS = /* @__PURE__ */ mS({
	langs: xS,
	themes: Jg,
	engine: () => (0, Kg.createOnigurumaEngine)(import("./wasm-BbU-Uwtj.js"))
}), { codeToHtml: CS, codeToHast: wS, codeToTokensBase: TS, codeToTokens: ES, codeToTokensWithThemes: DS, getSingletonHighlighter: OS, getLastGrammarState: kS } = /* @__PURE__ */ gS(SS, { guessEmbeddedLanguages: Tx }), AS = 4294967295, jS = class {
	patterns;
	options;
	regexps;
	constructor(e, t = {}) {
		this.patterns = e, this.options = t;
		let { forgiving: n = !1, cache: r, regexConstructor: i } = t;
		if (!i) throw Error("Option `regexConstructor` is not provided");
		this.regexps = e.map((e) => {
			if (typeof e != "string") return e;
			let t = r?.get(e);
			if (t) {
				if (t instanceof RegExp) return t;
				if (n) return null;
				throw t;
			}
			try {
				let t = i(e);
				return r?.set(e, t), t;
			} catch (t) {
				if (r?.set(e, t), n) return null;
				throw t;
			}
		});
	}
	findNextMatchSync(e, t, n) {
		let r = typeof e == "string" ? e : e.content, i = [];
		function a(e, t, n = 0) {
			return {
				index: e,
				captureIndices: t.indices.map((e) => e == null ? {
					start: AS,
					end: AS,
					length: 0
				} : {
					start: e[0] + n,
					end: e[1] + n,
					length: e[1] - e[0]
				})
			};
		}
		for (let e = 0; e < this.regexps.length; e++) {
			let n = this.regexps[e];
			if (n) try {
				n.lastIndex = t;
				let o = n.exec(r);
				if (!o) continue;
				if (o.index === t) return a(e, o, 0);
				i.push([
					e,
					o,
					0
				]);
			} catch (e) {
				if (this.options.forgiving) continue;
				throw e;
			}
		}
		if (i.length) {
			let e = Math.min(...i.map((e) => e[1].index));
			for (let [t, n, r] of i) if (n.index === e) return a(t, n, r);
		}
		return null;
	}
};
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/oniguruma-parser@0.12.2/node_modules/oniguruma-parser/dist/utils.js
function MS(e) {
	if ([...e].length !== 1) throw Error(`Expected "${e}" to be a single code point`);
	return e.codePointAt(0);
}
function NS(e, t, n) {
	return e.has(t) || e.set(t, n), e.get(t);
}
var PS = /* @__PURE__ */ new Set([
	"alnum",
	"alpha",
	"ascii",
	"blank",
	"cntrl",
	"digit",
	"graph",
	"lower",
	"print",
	"punct",
	"space",
	"upper",
	"word",
	"xdigit"
]), X = String.raw;
function FS(e, t) {
	if (e == null) throw Error(t ?? "Value expected");
	return e;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/oniguruma-parser@0.12.2/node_modules/oniguruma-parser/dist/tokenizer/tokenize.js
var IS = X`\[\^?`, LS = `c.? | C(?:-.?)?|${X`[pP]\{(?:\^?[-\x20_]*[A-Za-z][-\x20\w]*\})?`}|${X`x[89A-Fa-f]\p{AHex}(?:\\x[89A-Fa-f]\p{AHex})*`}|${X`u(?:\p{AHex}{4})? | x\{[^\}]*\}? | x\p{AHex}{0,2}`}|${X`o\{[^\}]*\}?`}|${X`\d{1,3}`}`, RS = /[?*+][?+]?|\{(?:\d+(?:,\d*)?|,\d+)\}\??/, zS = new RegExp(X`
  \\ (?:
    ${LS}
    | [gk]<[^>]*>?
    | [gk]'[^']*'?
    | .
  )
  | \( (?:
    \? (?:
      [:=!>({]
      | <[=!]
      | <[^>]*>
      | '[^']*'
      | ~\|?
      | #(?:[^)\\]|\\.?)*
      | [^:)]*[:)]
    )?
    | \*[^\)]*\)?
  )?
  | (?:${RS.source})+
  | ${IS}
  | .
`.replace(/\s+/g, ""), "gsu"), BS = new RegExp(X`
  \\ (?:
    ${LS}
    | .
  )
  | \[:(?:\^?\p{Alpha}+|\^):\]
  | ${IS}
  | &&
  | .
`.replace(/\s+/g, ""), "gsu");
function VS(e, t = {}) {
	let n = {
		flags: "",
		...t,
		rules: {
			captureGroup: !1,
			singleline: !1,
			...t.rules
		}
	};
	if (typeof e != "string") throw Error("String expected as pattern");
	let r = _C(n.flags), i = [r.extended], a = {
		captureGroup: n.rules.captureGroup,
		getCurrentModX() {
			return i.at(-1);
		},
		numOpenGroups: 0,
		popModX() {
			i.pop();
		},
		pushModX(e) {
			i.push(e);
		},
		replaceCurrentModX(e) {
			i[i.length - 1] = e;
		},
		singleline: n.rules.singleline
	}, o = [], s;
	for (zS.lastIndex = 0; s = zS.exec(e);) {
		let t = HS(a, e, s[0], zS.lastIndex);
		t.tokens ? o.push(...t.tokens) : t.token && o.push(t.token), t.lastIndex !== void 0 && (zS.lastIndex = t.lastIndex);
	}
	let c = [], l = 0;
	o.filter((e) => e.type === "GroupOpen").forEach((e) => {
		e.kind === "capturing" ? e.number = ++l : e.raw === "(" && c.push(e);
	}), l || c.forEach((e, t) => {
		e.kind = "capturing", e.number = t + 1;
	});
	let u = l || c.length;
	return {
		tokens: o.map((e) => e.type === "EscapedNumber" ? yC(e, u) : e).flat(),
		flags: r
	};
}
function HS(e, t, n, r) {
	let [i, a] = n;
	if (n === "[" || n === "[^") {
		let e = US(t, n, r);
		return {
			tokens: e.tokens,
			lastIndex: e.lastIndex
		};
	}
	if (i === "\\") {
		if ("AbBGyYzZ".includes(a)) return { token: qS(n, n) };
		if (/^\\g[<']/.test(n)) {
			if (!/^\\g(?:<[^>]+>|'[^']+')$/.test(n)) throw Error(`Invalid group name "${n}"`);
			return { token: sC(n) };
		}
		if (/^\\k[<']/.test(n)) {
			if (!/^\\k(?:<[^>]+>|'[^']+')$/.test(n)) throw Error(`Invalid group name "${n}"`);
			return { token: JS(n) };
		}
		if (a === "K") return { token: tC("keep", n) };
		if (a === "N" || a === "R") return { token: eC("newline", n, { negate: a === "N" }) };
		if (a === "O") return { token: eC("any", n) };
		if (a === "X") return { token: eC("text_segment", n) };
		let e = GS(n, { inCharClass: !1 });
		return Array.isArray(e) ? { tokens: e } : { token: e };
	}
	if (i === "(") {
		if (a === "*") return { token: fC(n) };
		if (n === "(?{") throw Error(`Unsupported callout "${n}"`);
		if (n.startsWith("(?#")) {
			if (t[r] !== ")") throw Error("Unclosed comment group \"(?#\"");
			return { lastIndex: r + 1 };
		}
		if (/^\(\?[-imx]+[:)]$/.test(n)) return { token: dC(n, e) };
		if (e.pushModX(e.getCurrentModX()), e.numOpenGroups++, n === "(" && !e.captureGroup || n === "(?:") return { token: iC("group", n) };
		if (n === "(?>") return { token: iC("atomic", n) };
		if (n === "(?=" || n === "(?!" || n === "(?<=" || n === "(?<!") return { token: iC(n[2] === "<" ? "lookbehind" : "lookahead", n, { negate: n.endsWith("!") }) };
		if (n === "(" && e.captureGroup || n.startsWith("(?<") && n.endsWith(">") || n.startsWith("(?'") && n.endsWith("'")) return { token: iC("capturing", n, { ...n !== "(" && { name: n.slice(3, -1) } }) };
		if (n.startsWith("(?~")) {
			if (n === "(?~|") throw Error(`Unsupported absence function kind "${n}"`);
			return { token: iC("absence_repeater", n) };
		}
		throw Error(n === "(?(" ? `Unsupported conditional "${n}"` : `Invalid or unsupported group option "${n}"`);
	}
	if (n === ")") {
		if (e.popModX(), e.numOpenGroups--, e.numOpenGroups < 0) throw Error("Unmatched \")\"");
		return { token: rC(n) };
	}
	if (e.getCurrentModX()) {
		if (n === "#") {
			let e = t.indexOf("\n", r);
			return { lastIndex: e === -1 ? t.length : e };
		}
		if (/^\s$/.test(n)) {
			let e = /\s+/y;
			return e.lastIndex = r, { lastIndex: e.exec(t) ? e.lastIndex : r };
		}
	}
	return n === "." ? { token: eC("dot", n) } : n === "^" || n === "$" ? { token: qS(e.singleline ? {
		"^": X`\A`,
		$: X`\Z`
	}[n] : n, n) } : n === "|" ? { token: KS(n) } : RS.test(n) ? { tokens: bC(n) } : { token: YS(MS(n), n) };
}
function US(e, t, n) {
	let r = [$S(t[1] === "^", t)], i = 1, a;
	for (BS.lastIndex = n; a = BS.exec(e);) {
		let e = a[0];
		if (e[0] === "[" && e[1] !== ":") i++, r.push($S(e[1] === "^", e));
		else if (e === "]") {
			if (r.at(-1).type === "CharacterClassOpen") r.push(YS(93, e));
			else if (i--, r.push(XS(e)), !i) break;
		} else {
			let t = WS(e);
			Array.isArray(t) ? r.push(...t) : r.push(t);
		}
	}
	return {
		tokens: r,
		lastIndex: BS.lastIndex || e.length
	};
}
function WS(e) {
	if (e[0] === "\\") return GS(e, { inCharClass: !0 });
	if (e[0] === "[") {
		let t = /\[:(?<negate>\^?)(?<name>[a-z]+):\]/.exec(e);
		if (!t || !PS.has(t.groups.name)) throw Error(`Invalid POSIX class "${e}"`);
		return eC("posix", e, {
			value: t.groups.name,
			negate: !!t.groups.negate
		});
	}
	return e === "-" ? ZS(e) : e === "&&" ? QS(e) : YS(MS(e), e);
}
function GS(e, { inCharClass: t }) {
	let n = e[1];
	if (n === "c" || n === "C") return uC(e);
	if ("dDhHsSwW".includes(n)) return mC(e);
	if (e.startsWith(X`\o{`)) throw Error(`Incomplete, invalid, or unsupported octal code point "${e}"`);
	if (/^\\[pP]\{/.test(e)) {
		if (e.length === 3) throw Error(`Incomplete or invalid Unicode property "${e}"`);
		return hC(e);
	}
	if (/^\\x[89A-Fa-f]\p{AHex}/u.test(e)) try {
		let t = e.split(/\\x/).slice(1).map((e) => parseInt(e, 16)), n = new TextDecoder("utf-8", {
			ignoreBOM: !0,
			fatal: !0
		}).decode(new Uint8Array(t)), r = new TextEncoder();
		return [...n].map((e) => {
			let t = [...r.encode(e)].map((e) => `\\x${e.toString(16)}`).join("");
			return YS(MS(e), t);
		});
	} catch {
		throw Error(`Multibyte code "${e}" incomplete or invalid in Oniguruma`);
	}
	if (n === "u" || n === "x") return YS(vC(e), e);
	if (lC.has(n)) return YS(lC.get(n), e);
	if (/\d/.test(n)) return nC(t, e);
	if (e === "\\") throw Error(X`Incomplete escape "\"`);
	if (n === "M") throw Error(`Unsupported meta "${e}"`);
	if ([...e].length === 2) return YS(e.codePointAt(1), e);
	throw Error(`Unexpected escape "${e}"`);
}
function KS(e) {
	return {
		type: "Alternator",
		raw: e
	};
}
function qS(e, t) {
	return {
		type: "Assertion",
		kind: e,
		raw: t
	};
}
function JS(e) {
	return {
		type: "Backreference",
		raw: e
	};
}
function YS(e, t) {
	return {
		type: "Character",
		value: e,
		raw: t
	};
}
function XS(e) {
	return {
		type: "CharacterClassClose",
		raw: e
	};
}
function ZS(e) {
	return {
		type: "CharacterClassHyphen",
		raw: e
	};
}
function QS(e) {
	return {
		type: "CharacterClassIntersector",
		raw: e
	};
}
function $S(e, t) {
	return {
		type: "CharacterClassOpen",
		negate: e,
		raw: t
	};
}
function eC(e, t, n = {}) {
	return {
		type: "CharacterSet",
		kind: e,
		...n,
		raw: t
	};
}
function tC(e, t, n = {}) {
	return e === "keep" ? {
		type: "Directive",
		kind: e,
		raw: t
	} : {
		type: "Directive",
		kind: e,
		flags: FS(n.flags),
		raw: t
	};
}
function nC(e, t) {
	return {
		type: "EscapedNumber",
		inCharClass: e,
		raw: t
	};
}
function rC(e) {
	return {
		type: "GroupClose",
		raw: e
	};
}
function iC(e, t, n = {}) {
	return {
		type: "GroupOpen",
		kind: e,
		...n,
		raw: t
	};
}
function aC(e, t, n, r) {
	return {
		type: "NamedCallout",
		kind: e,
		tag: t,
		arguments: n,
		raw: r
	};
}
function oC(e, t, n, r) {
	return {
		type: "Quantifier",
		kind: e,
		min: t,
		max: n,
		raw: r
	};
}
function sC(e) {
	return {
		type: "Subroutine",
		raw: e
	};
}
var cC = /* @__PURE__ */ new Set([
	"COUNT",
	"CMP",
	"ERROR",
	"FAIL",
	"MAX",
	"MISMATCH",
	"SKIP",
	"TOTAL_COUNT"
]), lC = /* @__PURE__ */ new Map([
	["a", 7],
	["b", 8],
	["e", 27],
	["f", 12],
	["n", 10],
	["r", 13],
	["t", 9],
	["v", 11]
]);
function uC(e) {
	let t = e[1] === "c" ? e[2] : e[3];
	if (!t || !/[A-Za-z]/.test(t)) throw Error(`Unsupported control character "${e}"`);
	return YS(MS(t.toUpperCase()) - 64, e);
}
function dC(e, t) {
	let { on: n, off: r } = /^\(\?(?<on>[imx]*)(?:-(?<off>[-imx]*))?/.exec(e).groups;
	r ??= "";
	let i = (t.getCurrentModX() || n.includes("x")) && !r.includes("x"), a = gC(n), o = gC(r), s = {};
	if (a && (s.enable = a), o && (s.disable = o), e.endsWith(")")) return t.replaceCurrentModX(i), tC("flags", e, { flags: s });
	if (e.endsWith(":")) return t.pushModX(i), t.numOpenGroups++, iC("group", e, { ...(a || o) && { flags: s } });
	throw Error(`Unexpected flag modifier "${e}"`);
}
function fC(e) {
	let t = /\(\*(?<name>[A-Za-z_]\w*)?(?:\[(?<tag>(?:[A-Za-z_]\w*)?)\])?(?:\{(?<args>[^}]*)\})?\)/.exec(e);
	if (!t) throw Error(`Incomplete or invalid named callout "${e}"`);
	let { name: n, tag: r, args: i } = t.groups;
	if (!n) throw Error(`Invalid named callout "${e}"`);
	if (r === "") throw Error(`Named callout tag with empty value not allowed "${e}"`);
	let a = i ? i.split(",").filter((e) => e !== "").map((e) => /^[+-]?\d+$/.test(e) ? +e : e) : [], [o, s, c] = a, l = cC.has(n) ? n.toLowerCase() : "custom";
	switch (l) {
		case "fail":
		case "mismatch":
		case "skip":
			if (a.length > 0) throw Error(`Named callout arguments not allowed "${a}"`);
			break;
		case "error":
			if (a.length > 1) throw Error(`Named callout allows only one argument "${a}"`);
			if (typeof o == "string") throw Error(`Named callout argument must be a number "${o}"`);
			break;
		case "max":
			if (!a.length || a.length > 2) throw Error(`Named callout must have one or two arguments "${a}"`);
			if (typeof o == "string" && !/^[A-Za-z_]\w*$/.test(o)) throw Error(`Named callout argument one must be a tag or number "${o}"`);
			if (a.length === 2 && (typeof s == "number" || !/^[<>X]$/.test(s))) throw Error(`Named callout optional argument two must be '<', '>', or 'X' "${s}"`);
			break;
		case "count":
		case "total_count":
			if (a.length > 1) throw Error(`Named callout allows only one argument "${a}"`);
			if (a.length === 1 && (typeof o == "number" || !/^[<>X]$/.test(o))) throw Error(`Named callout optional argument must be '<', '>', or 'X' "${o}"`);
			break;
		case "cmp":
			if (a.length !== 3) throw Error(`Named callout must have three arguments "${a}"`);
			if (typeof o == "string" && !/^[A-Za-z_]\w*$/.test(o)) throw Error(`Named callout argument one must be a tag or number "${o}"`);
			if (typeof s == "number" || !/^(?:[<>!=]=|[<>])$/.test(s)) throw Error(`Named callout argument two must be '==', '!=', '>', '<', '>=', or '<=' "${s}"`);
			if (typeof c == "string" && !/^[A-Za-z_]\w*$/.test(c)) throw Error(`Named callout argument three must be a tag or number "${c}"`);
			break;
		case "custom": throw Error(`Undefined callout name "${n}"`);
		default: throw Error(`Unexpected named callout kind "${l}"`);
	}
	return aC(l, r ?? null, i?.split(",") ?? null, e);
}
function pC(e) {
	let t = null, n, r;
	if (e[0] === "{") {
		let { minStr: i, maxStr: a } = /^\{(?<minStr>\d*)(?:,(?<maxStr>\d*))?/.exec(e).groups, o = 1e5;
		if (+i > o || a && +a > o) throw Error("Quantifier value unsupported in Oniguruma");
		if (n = +i, r = a === void 0 ? +i : a === "" ? 1 / 0 : +a, n > r && (t = "possessive", [n, r] = [r, n]), e.endsWith("?")) {
			if (t === "possessive") throw Error("Unsupported possessive interval quantifier chain with \"?\"");
			t = "lazy";
		} else t ||= "greedy";
	} else n = +(e[0] === "+"), r = e[0] === "?" ? 1 : 1 / 0, t = e[1] === "+" ? "possessive" : e[1] === "?" ? "lazy" : "greedy";
	return oC(t, n, r, e);
}
function mC(e) {
	let t = e[1].toLowerCase();
	return eC({
		d: "digit",
		h: "hex",
		s: "space",
		w: "word"
	}[t], e, { negate: e[1] !== t });
}
function hC(e) {
	let { p: t, neg: n, value: r } = /^\\(?<p>[pP])\{(?<neg>\^?)(?<value>[^}]+)/.exec(e).groups;
	return eC("property", e, {
		value: r,
		negate: t === "P" && !n || t === "p" && !!n
	});
}
function gC(e) {
	let t = {};
	return e.includes("i") && (t.ignoreCase = !0), e.includes("m") && (t.dotAll = !0), e.includes("x") && (t.extended = !0), Object.keys(t).length ? t : null;
}
function _C(e) {
	let t = {
		ignoreCase: !1,
		dotAll: !1,
		extended: !1,
		digitIsAscii: !1,
		posixIsAscii: !1,
		spaceIsAscii: !1,
		wordIsAscii: !1,
		textSegmentMode: null
	};
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		if (!"imxDPSWy".includes(r)) throw Error(`Invalid flag "${r}"`);
		if (r === "y") {
			if (!/^y{[gw]}/.test(e.slice(n))) throw Error("Invalid or unspecified flag \"y\" mode");
			t.textSegmentMode = e[n + 2] === "g" ? "grapheme" : "word", n += 3;
			continue;
		}
		t[{
			i: "ignoreCase",
			m: "dotAll",
			x: "extended",
			D: "digitIsAscii",
			P: "posixIsAscii",
			S: "spaceIsAscii",
			W: "wordIsAscii"
		}[r]] = !0;
	}
	return t;
}
function vC(e) {
	if (/^(?:\\u(?!\p{AHex}{4})|\\x(?!\p{AHex}{1,2}|\{\p{AHex}{1,8}\}))/u.test(e)) throw Error(`Incomplete or invalid escape "${e}"`);
	let t = e[2] === "{" ? /^\\x\{\s*(?<hex>\p{AHex}+)/u.exec(e).groups.hex : e.slice(2);
	return parseInt(t, 16);
}
function yC(e, t) {
	let { raw: n, inCharClass: r } = e, i = n.slice(1);
	if (!r && (i !== "0" && i.length === 1 || i[0] !== "0" && +i <= t)) return [JS(n)];
	let a = [], o = i.match(/^[0-7]+|\d/g);
	for (let e = 0; e < o.length; e++) {
		let t = o[e], r;
		if (e === 0 && t !== "8" && t !== "9") {
			if (r = parseInt(t, 8), r > 127) throw Error(X`Octal encoded byte above 177 unsupported "${n}"`);
		} else r = MS(t);
		a.push(YS(r, (e === 0 ? "\\" : "") + t));
	}
	return a;
}
function bC(e) {
	let t = [], n = new RegExp(RS, "gy"), r;
	for (; r = n.exec(e);) {
		let e = r[0];
		if (e[0] === "{") {
			let r = /^\{(?<min>\d+),(?<max>\d+)\}\??$/.exec(e);
			if (r) {
				let { min: i, max: a } = r.groups;
				if (+i > +a && e.endsWith("?")) {
					n.lastIndex--, t.push(pC(e.slice(0, -1)));
					continue;
				}
			}
		}
		t.push(pC(e));
	}
	return t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/oniguruma-parser@0.12.2/node_modules/oniguruma-parser/dist/parser/node-utils.js
function xC(e, t) {
	if (!Array.isArray(e.body)) throw Error("Expected node with body array");
	if (e.body.length !== 1) return !1;
	let n = e.body[0];
	return !t || Object.keys(t).every((e) => t[e] === n[e]);
}
function SC(e) {
	return CC.has(e.type);
}
var CC = /* @__PURE__ */ new Set([
	"AbsenceFunction",
	"Backreference",
	"CapturingGroup",
	"Character",
	"CharacterClass",
	"CharacterSet",
	"Group",
	"Quantifier",
	"Subroutine"
]);
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/oniguruma-parser@0.12.2/node_modules/oniguruma-parser/dist/parser/parse.js
function wC(e, t = {}) {
	let n = {
		flags: "",
		normalizeUnknownPropertyNames: !1,
		skipBackrefValidation: !1,
		skipLookbehindValidation: !1,
		skipPropertyNameValidation: !1,
		unicodePropertyMap: null,
		...t,
		rules: {
			captureGroup: !1,
			singleline: !1,
			...t.rules
		}
	}, r = VS(e, {
		flags: n.flags,
		rules: {
			captureGroup: n.rules.captureGroup,
			singleline: n.rules.singleline
		}
	}), i = (e, t) => {
		let n = r.tokens[a.nextIndex];
		switch (a.parent = e, a.nextIndex++, n.type) {
			case "Alternator": return PC();
			case "Assertion": return TC(n);
			case "Backreference": return EC(n, a);
			case "Character": return RC(n.value, { useLastValid: !!t.isCheckingRangeEnd });
			case "CharacterClassHyphen": return DC(n, a, t);
			case "CharacterClassOpen": return OC(n, a, t);
			case "CharacterSet": return kC(n, a);
			case "Directive": return HC(n.kind, { flags: n.flags });
			case "GroupOpen": return AC(n, a, t);
			case "NamedCallout": return KC(n.kind, n.tag, n.arguments);
			case "Quantifier": return jC(n, a);
			case "Subroutine": return MC(n, a);
			default: throw Error(`Unexpected token type "${n.type}"`);
		}
	}, a = {
		capturingGroups: [],
		hasNumberedRef: !1,
		namedGroupsByName: /* @__PURE__ */ new Map(),
		nextIndex: 0,
		normalizeUnknownPropertyNames: n.normalizeUnknownPropertyNames,
		parent: null,
		skipBackrefValidation: n.skipBackrefValidation,
		skipLookbehindValidation: n.skipLookbehindValidation,
		skipPropertyNameValidation: n.skipPropertyNameValidation,
		subroutines: [],
		tokens: r.tokens,
		unicodePropertyMap: n.unicodePropertyMap,
		walk: i
	}, o = YC(UC(r.flags)), s = o.body[0];
	for (; a.nextIndex < r.tokens.length;) {
		let e = i(s, {});
		e.type === "Alternative" ? (o.body.push(e), s = e) : s.body.push(e);
	}
	let { capturingGroups: c, hasNumberedRef: l, namedGroupsByName: u, subroutines: d } = a;
	if (l && u.size && !n.rules.captureGroup) throw Error("Numbered backref/subroutine not allowed when using named capture");
	for (let { ref: e } of d) if (typeof e == "number") {
		if (e > c.length) throw Error("Subroutine uses a group number that's not defined");
		e && (c[e - 1].isSubroutined = !0);
	} else if (u.has(e)) {
		if (u.get(e).length > 1) throw Error(X`Subroutine uses a duplicate group name "\g<${e}>"`);
		u.get(e)[0].isSubroutined = !0;
	} else throw Error(X`Subroutine uses a group name that's not defined "\g<${e}>"`);
	return o;
}
function TC({ kind: e }) {
	return FC(FS({
		"^": "line_start",
		$: "line_end",
		"\\A": "string_start",
		"\\b": "word_boundary",
		"\\B": "word_boundary",
		"\\G": "search_start",
		"\\y": "text_segment_boundary",
		"\\Y": "text_segment_boundary",
		"\\z": "string_end",
		"\\Z": "string_end_newline"
	}[e], `Unexpected assertion kind "${e}"`), { negate: e === X`\B` || e === X`\Y` });
}
function EC({ raw: e }, t) {
	let n = /^\\k[<']/.test(e), r = n ? e.slice(3, -1) : e.slice(1), i = (n, r = !1) => {
		let i = t.capturingGroups.length, a = !1;
		if (n > i) {
			if (t.skipBackrefValidation) a = !0;
			else throw Error(`Not enough capturing groups defined to the left "${e}"`);
		}
		return t.hasNumberedRef = !0, IC(r ? i + 1 - n : n, { orphan: a });
	};
	if (n) {
		let n = /^(?<sign>-?)0*(?<num>[1-9]\d*)$/.exec(r);
		if (n) return i(+n.groups.num, !!n.groups.sign);
		if (/[-+]/.test(r)) throw Error(`Invalid backref name "${e}"`);
		if (!t.namedGroupsByName.has(r)) throw Error(`Group name not defined to the left "${e}"`);
		return IC(r);
	}
	return i(+r);
}
function DC(e, t, n) {
	let { tokens: r, walk: i } = t, a = t.parent, o = a.body.at(-1), s = r[t.nextIndex];
	if (!n.isCheckingRangeEnd && o && o.type !== "CharacterClass" && o.type !== "CharacterClassRange" && s && s.type !== "CharacterClassOpen" && s.type !== "CharacterClassClose" && s.type !== "CharacterClassIntersector") {
		let e = i(a, {
			...n,
			isCheckingRangeEnd: !0
		});
		if (o.type === "Character" && e.type === "Character") return a.body.pop(), BC(o, e);
		throw Error("Invalid character class range");
	}
	return RC(MS("-"));
}
function OC({ negate: e }, t, n) {
	let { tokens: r, walk: i } = t, a = [zC()], o = r[t.nextIndex], s = ow(o);
	for (; s.type !== "CharacterClassClose";) {
		if (s.type === "CharacterClassIntersector") a.push(zC()), t.nextIndex++;
		else {
			let e = a.at(-1);
			e.body.push(i(e, n));
		}
		s = ow(r[t.nextIndex], o);
	}
	let c = zC({ negate: e });
	return a.length === 1 ? c.body = a[0].body : (c.kind = "intersection", c.body = a.map((e) => e.body.length === 1 ? e.body[0] : e)), t.nextIndex++, c;
}
function kC({ kind: e, negate: t, value: n }, r) {
	let { normalizeUnknownPropertyNames: i, skipPropertyNameValidation: a, unicodePropertyMap: o } = r;
	if (e === "property") {
		let r = aw(n);
		if (PS.has(r) && !o?.has(r)) e = "posix", n = r;
		else return ZC(n, {
			negate: t,
			normalizeUnknownPropertyNames: i,
			skipPropertyNameValidation: a,
			unicodePropertyMap: o
		});
	}
	return e === "posix" ? qC(n, { negate: t }) : VC(e, { negate: t });
}
function AC(e, t, n) {
	let { tokens: r, capturingGroups: i, namedGroupsByName: a, skipLookbehindValidation: o, walk: s } = t, c = QC(e), l = c.type === "AbsenceFunction", u = nw(c), d = u && c.negate;
	if (c.type === "CapturingGroup" && (i.push(c), c.name && NS(a, c.name, []).push(c)), l && n.isInAbsenceFunction) throw Error("Nested absence function not supported by Oniguruma");
	let f = sw(r[t.nextIndex]);
	for (; f.type !== "GroupClose";) {
		if (f.type === "Alternator") c.body.push(PC()), t.nextIndex++;
		else {
			let e = c.body.at(-1), t = s(e, {
				...n,
				isInAbsenceFunction: n.isInAbsenceFunction || l,
				isInLookbehind: n.isInLookbehind || u,
				isInNegLookbehind: n.isInNegLookbehind || d
			});
			if (e.body.push(t), (u || n.isInLookbehind) && !o) {
				let e = "Lookbehind includes a pattern not allowed by Oniguruma";
				if (d || n.isInNegLookbehind) {
					if (tw(t) || t.type === "CapturingGroup") throw Error(e);
				} else if (tw(t) || nw(t) && t.negate) throw Error(e);
			}
		}
		f = sw(r[t.nextIndex]);
	}
	return t.nextIndex++, c;
}
function jC({ kind: e, min: t, max: n }, r) {
	let i = r.parent, a = i.body.at(-1);
	if (!a || !SC(a)) throw Error("Quantifier requires a repeatable token");
	let o = JC(e, t, n, a);
	return i.body.pop(), o;
}
function MC({ raw: e }, t) {
	let { capturingGroups: n, subroutines: r } = t, i = e.slice(3, -1), a = /^(?<sign>[-+]?)0*(?<num>[1-9]\d*)$/.exec(i);
	if (a) {
		let e = +a.groups.num, r = n.length;
		if (t.hasNumberedRef = !0, i = {
			"": e,
			"+": r + e,
			"-": r + 1 - e
		}[a.groups.sign], i < 1) throw Error("Invalid subroutine number");
	} else i === "0" && (i = 0);
	let o = XC(i);
	return r.push(o), o;
}
function NC(e, t) {
	if (e !== "repeater") throw Error(`Unexpected absence function kind "${e}"`);
	return {
		type: "AbsenceFunction",
		kind: e,
		body: $C(t?.body)
	};
}
function PC(e) {
	return {
		type: "Alternative",
		body: ew(e?.body)
	};
}
function FC(e, t) {
	let n = {
		type: "Assertion",
		kind: e
	};
	return (e === "word_boundary" || e === "text_segment_boundary") && (n.negate = !!t?.negate), n;
}
function IC(e, t) {
	let n = !!t?.orphan;
	return {
		type: "Backreference",
		ref: e,
		...n && { orphan: n }
	};
}
function LC(e, t) {
	let n = {
		name: void 0,
		isSubroutined: !1,
		...t
	};
	if (n.name !== void 0 && !rw(n.name)) throw Error(`Group name "${n.name}" invalid in Oniguruma`);
	return {
		type: "CapturingGroup",
		number: e,
		...n.name && { name: n.name },
		...n.isSubroutined && { isSubroutined: n.isSubroutined },
		body: $C(t?.body)
	};
}
function RC(e, t) {
	let n = {
		useLastValid: !1,
		...t
	};
	if (e > 1114111) {
		let t = e.toString(16);
		if (n.useLastValid) e = 1114111;
		else throw Error(e > 1310719 ? `Invalid code point out of range "\\x{${t}}"` : `Invalid code point out of range in JS "\\x{${t}}"`);
	}
	return {
		type: "Character",
		value: e
	};
}
function zC(e) {
	let t = {
		kind: "union",
		negate: !1,
		...e
	};
	return {
		type: "CharacterClass",
		kind: t.kind,
		negate: t.negate,
		body: ew(e?.body)
	};
}
function BC(e, t) {
	if (t.value < e.value) throw Error("Character class range out of order");
	return {
		type: "CharacterClassRange",
		min: e,
		max: t
	};
}
function VC(e, t) {
	let n = !!t?.negate, r = {
		type: "CharacterSet",
		kind: e
	};
	return (e === "digit" || e === "hex" || e === "newline" || e === "space" || e === "word") && (r.negate = n), (e === "text_segment" || e === "newline" && !n) && (r.variableLength = !0), r;
}
function HC(e, t = {}) {
	if (e === "keep") return {
		type: "Directive",
		kind: e
	};
	if (e === "flags") return {
		type: "Directive",
		kind: e,
		flags: FS(t.flags)
	};
	throw Error(`Unexpected directive kind "${e}"`);
}
function UC(e) {
	return {
		type: "Flags",
		...e
	};
}
function WC(e) {
	let t = e?.atomic, n = e?.flags;
	if (t && n) throw Error("Atomic group cannot have flags");
	return {
		type: "Group",
		...t && { atomic: t },
		...n && { flags: n },
		body: $C(e?.body)
	};
}
function GC(e) {
	let t = {
		behind: !1,
		negate: !1,
		...e
	};
	return {
		type: "LookaroundAssertion",
		kind: t.behind ? "lookbehind" : "lookahead",
		negate: t.negate,
		body: $C(e?.body)
	};
}
function KC(e, t, n) {
	return {
		type: "NamedCallout",
		kind: e,
		tag: t,
		arguments: n
	};
}
function qC(e, t) {
	let n = !!t?.negate;
	if (!PS.has(e)) throw Error(`Invalid POSIX class "${e}"`);
	return {
		type: "CharacterSet",
		kind: "posix",
		value: e,
		negate: n
	};
}
function JC(e, t, n, r) {
	if (t > n) throw Error("Invalid reversed quantifier range");
	return {
		type: "Quantifier",
		kind: e,
		min: t,
		max: n,
		body: r
	};
}
function YC(e, t) {
	return {
		type: "Regex",
		body: $C(t?.body),
		flags: e
	};
}
function XC(e) {
	return {
		type: "Subroutine",
		ref: e
	};
}
function ZC(e, t) {
	let n = {
		negate: !1,
		normalizeUnknownPropertyNames: !1,
		skipPropertyNameValidation: !1,
		unicodePropertyMap: null,
		...t
	}, r = n.unicodePropertyMap?.get(aw(e));
	if (!r) {
		if (n.normalizeUnknownPropertyNames) r = iw(e);
		else if (n.unicodePropertyMap && !n.skipPropertyNameValidation) throw Error(X`Invalid Unicode property "\p{${e}}"`);
	}
	return {
		type: "CharacterSet",
		kind: "property",
		value: r ?? e,
		negate: n.negate
	};
}
function QC({ flags: e, kind: t, name: n, negate: r, number: i }) {
	switch (t) {
		case "absence_repeater": return NC("repeater");
		case "atomic": return WC({ atomic: !0 });
		case "capturing": return LC(i, { name: n });
		case "group": return WC({ flags: e });
		case "lookahead":
		case "lookbehind": return GC({
			behind: t === "lookbehind",
			negate: r
		});
		default: throw Error(`Unexpected group kind "${t}"`);
	}
}
function $C(e) {
	if (e === void 0) e = [PC()];
	else if (!Array.isArray(e) || !e.length || !e.every((e) => e.type === "Alternative")) throw Error("Invalid body; expected array of one or more Alternative nodes");
	return e;
}
function ew(e) {
	if (e === void 0) e = [];
	else if (!Array.isArray(e) || !e.every((e) => !!e.type)) throw Error("Invalid body; expected array of nodes");
	return e;
}
function tw(e) {
	return e.type === "LookaroundAssertion" && e.kind === "lookahead";
}
function nw(e) {
	return e.type === "LookaroundAssertion" && e.kind === "lookbehind";
}
function rw(e) {
	return /^[\p{Alpha}\p{Pc}][^)]*$/u.test(e);
}
function iw(e) {
	return e.trim().replace(/[- _]+/g, "_").replace(/[A-Z][a-z]+(?=[A-Z])/g, "$&_").replace(/[A-Za-z]+/g, (e) => e[0].toUpperCase() + e.slice(1).toLowerCase());
}
function aw(e) {
	return e.replace(/[- _]+/g, "").toLowerCase();
}
function ow(e, t) {
	let n = t;
	return FS(e, `Unclosed character class${n?.type === "Character" && n.value === 93 && n.raw === "]" ? " (started with \"]\")" : ""}`);
}
function sw(e) {
	return FS(e, "Unclosed group");
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/oniguruma-parser@0.12.2/node_modules/oniguruma-parser/dist/traverser/traverse.js
function cw(e, t, n = null) {
	function r(e, t) {
		for (let n = 0; n < e.length; n++) {
			let r = i(e[n], t, n, e);
			n = Math.max(-1, n + r);
		}
	}
	function i(a, o = null, s = null, c = null) {
		let l = 0, u = !1, d = {
			node: a,
			parent: o,
			key: s,
			container: c,
			root: e,
			remove() {
				lw(c).splice(Math.max(0, uw(s) + l), 1), l--, u = !0;
			},
			removeAllNextSiblings() {
				return lw(c).splice(uw(s) + 1);
			},
			removeAllPrevSiblings() {
				let e = uw(s) + l;
				return l -= e, lw(c).splice(0, Math.max(0, e));
			},
			replaceWith(e, t = {}) {
				let n = !!t.traverse;
				c ? c[Math.max(0, uw(s) + l)] = e : FS(o, "Can't replace root node")[s] = e, n && i(e, o, s, c), u = !0;
			},
			replaceWithMultiple(e, t = {}) {
				let n = !!t.traverse;
				if (lw(c).splice(Math.max(0, uw(s) + l), 1, ...e), l += e.length - 1, n) {
					let t = 0;
					for (let n = 0; n < e.length; n++) t += i(e[n], o, uw(s) + n + t, c);
				}
				u = !0;
			},
			skip() {
				u = !0;
			}
		}, { type: f } = a, p = t["*"], m = t[f], h = typeof p == "function" ? p : p?.enter, g = typeof m == "function" ? m : m?.enter;
		if (h?.(d, n), g?.(d, n), !u) switch (f) {
			case "AbsenceFunction":
			case "Alternative":
			case "CapturingGroup":
			case "CharacterClass":
			case "Group":
			case "LookaroundAssertion":
				r(a.body, a);
				break;
			case "Assertion":
			case "Backreference":
			case "Character":
			case "CharacterSet":
			case "Directive":
			case "Flags":
			case "NamedCallout":
			case "Subroutine": break;
			case "CharacterClassRange":
				i(a.min, a, "min"), i(a.max, a, "max");
				break;
			case "Quantifier":
				i(a.body, a, "body");
				break;
			case "Regex":
				r(a.body, a), i(a.flags, a, "flags");
				break;
			default: throw Error(`Unexpected node type "${f}"`);
		}
		return m?.exit?.(d, n), p?.exit?.(d, n), l;
	}
	return i(e), e;
}
function lw(e) {
	if (!Array.isArray(e)) throw Error("Container expected");
	return e;
}
function uw(e) {
	if (typeof e != "number") throw Error("Numeric key expected");
	return e;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/regex@6.1.0/node_modules/regex/src/utils-internals.js
var dw = String.raw`\(\?(?:[:=!>A-Za-z\-]|<[=!]|\(DEFINE\))`;
function fw(e, t) {
	for (let n = 0; n < e.length; n++) e[n] >= t && e[n]++;
}
function pw(e, t, n, r) {
	return e.slice(0, t) + r + e.slice(t + n.length);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/regex-utilities@2.3.0/node_modules/regex-utilities/src/index.js
var mw = Object.freeze({
	DEFAULT: "DEFAULT",
	CHAR_CLASS: "CHAR_CLASS"
});
function hw(e, t, n, r) {
	let i = new RegExp(String.raw`${t}|(?<$skip>\[\^?|\\?.)`, "gsu"), a = [!1], o = 0, s = "";
	for (let t of e.matchAll(i)) {
		let { 0: e, groups: { $skip: i } } = t;
		if (!i && (!r || r === mw.DEFAULT == !o)) {
			n instanceof Function ? s += n(t, {
				context: o ? mw.CHAR_CLASS : mw.DEFAULT,
				negated: a[a.length - 1]
			}) : s += n;
			continue;
		}
		e[0] === "[" ? (o++, a.push(e[1] === "^")) : e === "]" && o && (o--, a.pop()), s += e;
	}
	return s;
}
function gw(e, t, n, r) {
	hw(e, t, n, r);
}
function _w(e, t, n = 0, r) {
	if (!new RegExp(t, "su").test(e)) return null;
	let i = RegExp(`${t}|(?<$skip>\\\\?.)`, "gsu");
	i.lastIndex = n;
	let a = 0, o;
	for (; o = i.exec(e);) {
		let { 0: e, groups: { $skip: t } } = o;
		if (!t && (!r || r === mw.DEFAULT == !a)) return o;
		e === "[" ? a++ : e === "]" && a && a--, i.lastIndex == o.index && i.lastIndex++;
	}
	return null;
}
function vw(e, t, n) {
	return !!_w(e, t, 0, n);
}
function yw(e, t) {
	let n = /\\?./gsu;
	n.lastIndex = t;
	let r = e.length, i = 0, a = 1, o;
	for (; o = n.exec(e);) {
		let [e] = o;
		if (e === "[") i++;
		else if (i) e === "]" && i--;
		else if (e === "(") a++;
		else if (e === ")" && (a--, !a)) {
			r = o.index;
			break;
		}
	}
	return e.slice(t, r);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/regex@6.1.0/node_modules/regex/src/atomic.js
var bw = new RegExp(String.raw`(?<noncapturingStart>${dw})|(?<capturingStart>\((?:\?<[^>]+>)?)|\\?.`, "gsu");
function xw(e, t) {
	let n = t?.hiddenCaptures ?? [], r = t?.captureTransfers ?? /* @__PURE__ */ new Map();
	if (!/\(\?>/.test(e)) return {
		pattern: e,
		captureTransfers: r,
		hiddenCaptures: n
	};
	let i = [0], a = [], o = 0, s = 0, c = NaN, l;
	do {
		l = !1;
		let t = 0, u = 0, d = !1, f;
		for (bw.lastIndex = Number.isNaN(c) ? 0 : c + 7; f = bw.exec(e);) {
			let { 0: p, index: m, groups: { capturingStart: h, noncapturingStart: g } } = f;
			if (p === "[") t++;
			else if (t) p === "]" && t--;
			else if (p === "(?>" && !d) c = m, d = !0;
			else if (d && g) u++;
			else if (h) d ? u++ : (o++, i.push(o + s));
			else if (p === ")" && d) {
				if (!u) {
					s++;
					let t = o + s;
					if (e = `${e.slice(0, c)}(?:(?=(${e.slice(c + 3, m)}))<$$${t}>)${e.slice(m + 1)}`, l = !0, a.push(t), fw(n, t), r.size) {
						let e = /* @__PURE__ */ new Map();
						r.forEach((n, r) => {
							e.set(r >= t ? r + 1 : r, n.map((e) => e >= t ? e + 1 : e));
						}), r = e;
					}
					break;
				}
				u--;
			}
		}
	} while (l);
	return n.push(...a), e = hw(e, String.raw`\\(?<backrefNum>[1-9]\d*)|<\$\$(?<wrappedBackrefNum>\d+)>`, ({ 0: e, groups: { backrefNum: t, wrappedBackrefNum: n } }) => {
		if (t) {
			let n = +t;
			if (n > i.length - 1) throw Error(`Backref "${e}" greater than number of captures`);
			return `\\${i[n]}`;
		}
		return `\\${n}`;
	}, mw.DEFAULT), {
		pattern: e,
		captureTransfers: r,
		hiddenCaptures: n
	};
}
var Sw = String.raw`(?:[?*+]|\{\d+(?:,\d*)?\})`, Cw = new RegExp(String.raw`
\\(?: \d+
  | c[A-Za-z]
  | [gk]<[^>]+>
  | [pPu]\{[^\}]+\}
  | u[A-Fa-f\d]{4}
  | x[A-Fa-f\d]{2}
  )
| \((?: \? (?: [:=!>]
  | <(?:[=!]|[^>]+>)
  | [A-Za-z\-]+:
  | \(DEFINE\)
  ))?
| (?<qBase>${Sw})(?<qMod>[?+]?)(?<invalidQ>[?*+\{]?)
| \\?.
`.replace(/\s+/g, ""), "gsu");
function ww(e) {
	if (!RegExp(`${Sw}\\+`).test(e)) return { pattern: e };
	let t = [], n = null, r = null, i = "", a = 0, o;
	for (Cw.lastIndex = 0; o = Cw.exec(e);) {
		let { 0: s, index: c, groups: { qBase: l, qMod: u, invalidQ: d } } = o;
		if (s === "[") a || (r = c), a++;
		else if (s === "]") a ? a-- : r = null;
		else if (!a) {
			if (u === "+" && i && !i.startsWith("(")) {
				if (d) throw Error(`Invalid quantifier "${s}"`);
				let t = -1;
				if (/^\{\d+\}$/.test(l)) e = pw(e, c + l.length, u, "");
				else {
					if (i === ")" || i === "]") {
						let t = i === ")" ? n : r;
						if (t === null) throw Error(`Invalid unmatched "${i}"`);
						e = `${e.slice(0, t)}(?>${e.slice(t, c)}${l})${e.slice(c + s.length)}`;
					} else e = `${e.slice(0, c - i.length)}(?>${i}${l})${e.slice(c + s.length)}`;
					t += 4;
				}
				Cw.lastIndex += t;
			} else s[0] === "(" ? t.push(c) : s === ")" && (n = t.length ? t.pop() : null);
		}
		i = s;
	}
	return { pattern: e };
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/regex-recursion@6.0.2/node_modules/regex-recursion/src/index.js
var Tw = String.raw, Ew = Tw`\(\?R=(?<rDepth>[^\)]+)\)|${Tw`\\g<(?<gRNameOrNum>[^>&]+)&R=(?<gRDepth>[^>]+)>`}`, Dw = Tw`\(\?<(?![=!])(?<captureName>[^>]+)>`, Ow = Tw`${Dw}|(?<unnamed>\()(?!\?)`, kw = new RegExp(Tw`${Dw}|${Ew}|\(\?|\\?.`, "gsu"), Aw = "Cannot use multiple overlapping recursions";
function jw(e, t) {
	let { hiddenCaptures: n, mode: r } = {
		hiddenCaptures: [],
		mode: "plugin",
		...t
	}, i = t?.captureTransfers ?? /* @__PURE__ */ new Map();
	if (!new RegExp(Ew, "su").test(e)) return {
		pattern: e,
		captureTransfers: i,
		hiddenCaptures: n
	};
	if (r === "plugin" && vw(e, Tw`\(\?\(DEFINE\)`, mw.DEFAULT)) throw Error("DEFINE groups cannot be used with recursion");
	let a = [], o = vw(e, Tw`\\[1-9]`, mw.DEFAULT), s = /* @__PURE__ */ new Map(), c = [], l = !1, u = 0, d = 0, f;
	for (kw.lastIndex = 0; f = kw.exec(e);) {
		let { 0: t, groups: { captureName: p, rDepth: m, gRNameOrNum: h, gRDepth: g } } = f;
		if (t === "[") u++;
		else if (u) t === "]" && u--;
		else {
			if (m) {
				if (Mw(m), l) throw Error(Aw);
				if (o) throw Error(`${r === "external" ? "Backrefs" : "Numbered backrefs"} cannot be used with global recursion`);
				let t = e.slice(0, f.index), s = e.slice(kw.lastIndex);
				if (vw(s, Ew, mw.DEFAULT)) throw Error(Aw);
				let c = m - 1;
				e = Nw(t, s, c, !1, n, a, d), i = Iw(i, t, c, a.length, 0, d);
				break;
			}
			if (h) {
				Mw(g);
				let u = !1;
				for (let e of c) if (e.name === h || e.num === +h) {
					if (u = !0, e.hasRecursedWithin) throw Error(Aw);
					break;
				}
				if (!u) throw Error(Tw`Recursive \g cannot be used outside the referenced group "${r === "external" ? h : Tw`\g<${h}&R=${g}>`}"`);
				let p = s.get(h), m = yw(e, p);
				if (o && vw(m, Tw`${Dw}|\((?!\?)`, mw.DEFAULT)) throw Error(`${r === "external" ? "Backrefs" : "Numbered backrefs"} cannot be used with recursion of capturing groups`);
				let _ = e.slice(p, f.index), v = m.slice(_.length + t.length), y = a.length, b = g - 1, x = Nw(_, v, b, !0, n, a, d);
				i = Iw(i, _, b, a.length - y, y, d), e = `${e.slice(0, p)}${x}${e.slice(p + m.length)}`, kw.lastIndex += x.length - t.length - _.length - v.length, c.forEach((e) => e.hasRecursedWithin = !0), l = !0;
			} else if (p) d++, s.set(String(d), kw.lastIndex), s.set(p, kw.lastIndex), c.push({
				num: d,
				name: p
			});
			else if (t[0] === "(") {
				let e = t === "(";
				e && (d++, s.set(String(d), kw.lastIndex)), c.push(e ? { num: d } : {});
			} else t === ")" && c.pop();
		}
	}
	return n.push(...a), {
		pattern: e,
		captureTransfers: i,
		hiddenCaptures: n
	};
}
function Mw(e) {
	let t = `Max depth must be integer between 2 and 100; used ${e}`;
	if (!/^[1-9]\d*$/.test(e) || (e = +e, e < 2 || e > 100)) throw Error(t);
}
function Nw(e, t, n, r, i, a, o) {
	let s = /* @__PURE__ */ new Set();
	r && gw(e + t, Dw, ({ groups: { captureName: e } }) => {
		s.add(e);
	}, mw.DEFAULT);
	let c = [
		n,
		r ? s : null,
		i,
		a,
		o
	];
	return `${e}${Pw(`(?:${e}`, "forward", ...c)}(?:)${Pw(`${t})`, "backward", ...c)}${t}`;
}
function Pw(e, t, n, r, i, a, o) {
	let s = (e) => t === "forward" ? e + 2 : n - e + 2 - 1, c = "";
	for (let t = 0; t < n; t++) {
		let n = s(t);
		c += hw(e, Tw`${Ow}|\\k<(?<backref>[^>]+)>`, ({ 0: e, groups: { captureName: t, unnamed: s, backref: c } }) => {
			if (c && r && !r.has(c)) return e;
			let l = `_$${n}`;
			if (s || t) {
				let n = o + a.length + 1;
				return a.push(n), Fw(i, n), s ? e : `(?<${t}${l}>`;
			}
			return Tw`\k<${c}${l}>`;
		}, mw.DEFAULT);
	}
	return c;
}
function Fw(e, t) {
	for (let n = 0; n < e.length; n++) e[n] >= t && e[n]++;
}
function Iw(e, t, n, r, i, a) {
	if (e.size && r) {
		let o = 0;
		gw(t, Ow, () => o++, mw.DEFAULT);
		let s = a - o + i, c = /* @__PURE__ */ new Map();
		return e.forEach((e, t) => {
			let i = (r - o * n) / n, a = o * n, l = t > s + o ? t + r : t, u = [];
			for (let t of e) if (t <= s) u.push(t);
			else if (t > s + o + i) u.push(t + r);
			else if (t <= s + o) for (let e = 0; e <= n; e++) u.push(t + o * e);
			else for (let e = 0; e <= n; e++) u.push(t + a + i * e);
			c.set(l, u);
		}), c;
	}
	return e;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/oniguruma-to-es@4.3.6/node_modules/oniguruma-to-es/dist/esm/index.js
var Z = String.fromCodePoint, Q = String.raw, Lw = {}, Rw = globalThis.RegExp;
Lw.flagGroups = (() => {
	try {
		new Rw("(?i:)");
	} catch {
		return !1;
	}
	return !0;
})(), Lw.unicodeSets = (() => {
	try {
		new Rw("[[]]", "v");
	} catch {
		return !1;
	}
	return !0;
})(), Lw.bugFlagVLiteralHyphenIsRange = Lw.unicodeSets ? (() => {
	try {
		new Rw(Q`[\d\-a]`, "v");
	} catch {
		return !0;
	}
	return !1;
})() : !1, Lw.bugNestedClassIgnoresNegation = Lw.unicodeSets && new Rw("[[^a]]", "v").test("a");
function zw(e, { enable: t, disable: n }) {
	return {
		dotAll: !n?.dotAll && !!(t?.dotAll || e.dotAll),
		ignoreCase: !n?.ignoreCase && !!(t?.ignoreCase || e.ignoreCase)
	};
}
function Bw(e, t, n) {
	return e.has(t) || e.set(t, n), e.get(t);
}
function Vw(e, t) {
	return Uw[e] >= Uw[t];
}
function Hw(e, t) {
	if (e == null) throw Error(t ?? "Value expected");
	return e;
}
var Uw = {
	ES2025: 2025,
	ES2024: 2024,
	ES2018: 2018
}, Ww = {
	auto: "auto",
	ES2025: "ES2025",
	ES2024: "ES2024",
	ES2018: "ES2018"
};
function Gw(e = {}) {
	if ({}.toString.call(e) !== "[object Object]") throw Error("Unexpected options");
	if (e.target !== void 0 && !Ww[e.target]) throw Error(`Unexpected target "${e.target}"`);
	let t = {
		accuracy: "default",
		avoidSubclass: !1,
		flags: "",
		global: !1,
		hasIndices: !1,
		lazyCompileLength: Infinity,
		target: "auto",
		verbose: !1,
		...e,
		rules: {
			allowOrphanBackrefs: !1,
			asciiWordBoundaries: !1,
			captureGroup: !1,
			recursionLimit: 20,
			singleline: !1,
			...e.rules
		}
	};
	return t.target === "auto" && (t.target = Lw.flagGroups ? "ES2025" : Lw.unicodeSets ? "ES2024" : "ES2018"), t;
}
var Kw = "[	-\r ]", qw = /* @__PURE__ */ new Set([Z(304), Z(305)]), Jw = Q`[\p{L}\p{M}\p{N}\p{Pc}]`;
function Yw(e) {
	if (qw.has(e)) return [e];
	let t = /* @__PURE__ */ new Set(), n = e.toLowerCase(), r = n.toUpperCase(), i = $w.get(n), a = Zw.get(n), o = Qw.get(n);
	return [...r].length === 1 && t.add(r), o && t.add(o), i && t.add(i), t.add(n), a && t.add(a), [...t];
}
var Xw = /* @__PURE__ */ new Map("C Other\nCc Control cntrl\nCf Format\nCn Unassigned\nCo Private_Use\nCs Surrogate\nL Letter\nLC Cased_Letter\nLl Lowercase_Letter\nLm Modifier_Letter\nLo Other_Letter\nLt Titlecase_Letter\nLu Uppercase_Letter\nM Mark Combining_Mark\nMc Spacing_Mark\nMe Enclosing_Mark\nMn Nonspacing_Mark\nN Number\nNd Decimal_Number digit\nNl Letter_Number\nNo Other_Number\nP Punctuation punct\nPc Connector_Punctuation\nPd Dash_Punctuation\nPe Close_Punctuation\nPf Final_Punctuation\nPi Initial_Punctuation\nPo Other_Punctuation\nPs Open_Punctuation\nS Symbol\nSc Currency_Symbol\nSk Modifier_Symbol\nSm Math_Symbol\nSo Other_Symbol\nZ Separator\nZl Line_Separator\nZp Paragraph_Separator\nZs Space_Separator\nASCII\nASCII_Hex_Digit AHex\nAlphabetic Alpha\nAny\nAssigned\nBidi_Control Bidi_C\nBidi_Mirrored Bidi_M\nCase_Ignorable CI\nCased\nChanges_When_Casefolded CWCF\nChanges_When_Casemapped CWCM\nChanges_When_Lowercased CWL\nChanges_When_NFKC_Casefolded CWKCF\nChanges_When_Titlecased CWT\nChanges_When_Uppercased CWU\nDash\nDefault_Ignorable_Code_Point DI\nDeprecated Dep\nDiacritic Dia\nEmoji\nEmoji_Component EComp\nEmoji_Modifier EMod\nEmoji_Modifier_Base EBase\nEmoji_Presentation EPres\nExtended_Pictographic ExtPict\nExtender Ext\nGrapheme_Base Gr_Base\nGrapheme_Extend Gr_Ext\nHex_Digit Hex\nIDS_Binary_Operator IDSB\nIDS_Trinary_Operator IDST\nID_Continue IDC\nID_Start IDS\nIdeographic Ideo\nJoin_Control Join_C\nLogical_Order_Exception LOE\nLowercase Lower\nMath\nNoncharacter_Code_Point NChar\nPattern_Syntax Pat_Syn\nPattern_White_Space Pat_WS\nQuotation_Mark QMark\nRadical\nRegional_Indicator RI\nSentence_Terminal STerm\nSoft_Dotted SD\nTerminal_Punctuation Term\nUnified_Ideograph UIdeo\nUppercase Upper\nVariation_Selector VS\nWhite_Space space\nXID_Continue XIDC\nXID_Start XIDS".split(/\s/).map((e) => [aw(e), e])), Zw = /* @__PURE__ */ new Map([["s", Z(383)], [Z(383), "s"]]), Qw = /* @__PURE__ */ new Map([
	[Z(223), Z(7838)],
	[Z(107), Z(8490)],
	[Z(229), Z(8491)],
	[Z(969), Z(8486)]
]), $w = new Map([
	nT(453),
	nT(456),
	nT(459),
	nT(498),
	...rT(8072, 8079),
	...rT(8088, 8095),
	...rT(8104, 8111),
	nT(8124),
	nT(8140),
	nT(8188)
]), eT = /* @__PURE__ */ new Map([
	["alnum", Q`[\p{Alpha}\p{Nd}]`],
	["alpha", Q`\p{Alpha}`],
	["ascii", Q`\p{ASCII}`],
	["blank", Q`[\p{Zs}\t]`],
	["cntrl", Q`\p{Cc}`],
	["digit", Q`\p{Nd}`],
	["graph", Q`[\P{space}&&\P{Cc}&&\P{Cn}&&\P{Cs}]`],
	["lower", Q`\p{Lower}`],
	["print", Q`[[\P{space}&&\P{Cc}&&\P{Cn}&&\P{Cs}]\p{Zs}]`],
	["punct", Q`[\p{P}\p{S}]`],
	["space", Q`\p{space}`],
	["upper", Q`\p{Upper}`],
	["word", Q`[\p{Alpha}\p{M}\p{Nd}\p{Pc}]`],
	["xdigit", Q`\p{AHex}`]
]);
function tT(e, t) {
	let n = [];
	for (let r = e; r <= t; r++) n.push(r);
	return n;
}
function nT(e) {
	let t = Z(e);
	return [t.toLowerCase(), t];
}
function rT(e, t) {
	return tT(e, t).map((e) => nT(e));
}
var iT = /* @__PURE__ */ new Set([
	"Lower",
	"Lowercase",
	"Upper",
	"Uppercase",
	"Ll",
	"Lowercase_Letter",
	"Lt",
	"Titlecase_Letter",
	"Lu",
	"Uppercase_Letter"
]);
function aT(e, t) {
	let n = {
		accuracy: "default",
		asciiWordBoundaries: !1,
		avoidSubclass: !1,
		bestEffortTarget: "ES2025",
		...t
	};
	lT(e);
	let r = {
		accuracy: n.accuracy,
		asciiWordBoundaries: n.asciiWordBoundaries,
		avoidSubclass: n.avoidSubclass,
		flagDirectivesByAlt: /* @__PURE__ */ new Map(),
		jsGroupNameMap: /* @__PURE__ */ new Map(),
		minTargetEs2024: Vw(n.bestEffortTarget, "ES2024"),
		passedLookbehind: !1,
		strategy: null,
		subroutineRefMap: /* @__PURE__ */ new Map(),
		supportedGNodes: /* @__PURE__ */ new Set(),
		digitIsAscii: e.flags.digitIsAscii,
		spaceIsAscii: e.flags.spaceIsAscii,
		wordIsAscii: e.flags.wordIsAscii
	};
	cw(e, oT, r);
	let i = {
		dotAll: e.flags.dotAll,
		ignoreCase: e.flags.ignoreCase
	}, a = {
		currentFlags: i,
		prevFlags: null,
		globalFlags: i,
		groupOriginByCopy: /* @__PURE__ */ new Map(),
		groupsByName: /* @__PURE__ */ new Map(),
		multiplexCapturesToLeftByRef: /* @__PURE__ */ new Map(),
		openRefs: /* @__PURE__ */ new Map(),
		reffedNodesByReferencer: /* @__PURE__ */ new Map(),
		subroutineRefMap: r.subroutineRefMap
	};
	return cw(e, sT, a), cw(e, cT, {
		groupsByName: a.groupsByName,
		highestOrphanBackref: 0,
		numCapturesToLeft: 0,
		reffedNodesByReferencer: a.reffedNodesByReferencer
	}), e._originMap = a.groupOriginByCopy, e._strategy = r.strategy, e;
}
var oT = {
	AbsenceFunction({ node: e, parent: t, replaceWith: n }) {
		let { body: r, kind: i } = e;
		if (i === "repeater") {
			let e = WC();
			e.body[0].body.push(GC({
				negate: !0,
				body: r
			}), ZC("Any"));
			let i = WC();
			i.body[0].body.push(JC("greedy", 0, Infinity, e)), n($(i, t), { traverse: !0 });
		} else throw Error("Unsupported absence function \"(?~|\"");
	},
	Alternative: {
		enter({ node: e, parent: t, key: n }, { flagDirectivesByAlt: r }) {
			let i = e.body.filter((e) => e.kind === "flags");
			for (let e = n + 1; e < t.body.length; e++) {
				let n = t.body[e];
				Bw(r, n, []).push(...i);
			}
		},
		exit({ node: e }, { flagDirectivesByAlt: t }) {
			if (t.get(e)?.length) {
				let n = gT(t.get(e));
				if (n) {
					let t = WC({ flags: n });
					t.body[0].body = e.body, e.body = [$(t, e)];
				}
			}
		}
	},
	Assertion({ node: e, parent: t, key: n, container: r, root: i, remove: a, replaceWith: o }, s) {
		let { kind: c, negate: l } = e, { asciiWordBoundaries: u, avoidSubclass: d, supportedGNodes: f, wordIsAscii: p } = s;
		if (c === "text_segment_boundary") throw Error(`Unsupported text segment boundary "\\${l ? "Y" : "y"}"`);
		if (c === "line_end") o($(GC({ body: [PC({ body: [FC("string_end")] }), PC({ body: [RC(10)] })] }), t));
		else if (c === "line_start") o($(TT(Q`(?<=\A|\n(?!\z))`, { skipLookbehindValidation: !0 }), t));
		else if (c === "search_start") {
			if (f.has(e)) i.flags.sticky = !0, a();
			else {
				let e = r[n - 1];
				if (e && ST(e)) o($(GC({ negate: !0 }), t));
				else if (d) throw Error(Q`Uses "\G" in a way that requires a subclass`);
				else o(DT(FC("string_start"), t)), s.strategy = "clip_search";
			}
		} else if (c !== "string_end" && c !== "string_start") {
			if (c === "string_end_newline") o($(TT(Q`(?=\n?\z)`), t));
			else if (c === "word_boundary") {
				if (!p && !u) {
					let e = `(?:(?<=${Jw})(?!${Jw})|(?<!${Jw})(?=${Jw}))`, n = `(?:(?<=${Jw})(?=${Jw})|(?<!${Jw})(?!${Jw}))`;
					o($(TT(l ? n : e), t));
				}
			} else throw Error(`Unexpected assertion kind "${c}"`);
		}
	},
	Backreference({ node: e }, { jsGroupNameMap: t }) {
		let { ref: n } = e;
		typeof n == "string" && !wT(n) && (n = hT(n, t), e.ref = n);
	},
	CapturingGroup({ node: e }, { jsGroupNameMap: t, subroutineRefMap: n }) {
		let { name: r } = e;
		r && !wT(r) && (r = hT(r, t), e.name = r), n.set(e.number, e), r && n.set(r, e);
	},
	CharacterClassRange({ node: e, parent: t, replaceWith: n }) {
		t.kind === "intersection" && n($(zC({ body: [e] }), t), { traverse: !0 });
	},
	CharacterSet({ node: e, parent: t, replaceWith: n }, { accuracy: r, minTargetEs2024: i, digitIsAscii: a, spaceIsAscii: o, wordIsAscii: s }) {
		let { kind: c, negate: l, value: u } = e;
		if (a && (c === "digit" || u === "digit")) {
			n(DT(VC("digit", { negate: l }), t));
			return;
		}
		if (o && (c === "space" || u === "space")) {
			n($(ET(TT(Kw), l), t));
			return;
		}
		if (s && (c === "word" || u === "word")) {
			n(DT(VC("word", { negate: l }), t));
			return;
		}
		if (c === "any") n(DT(ZC("Any"), t));
		else if (c === "digit") n(DT(ZC("Nd", { negate: l }), t));
		else if (c !== "dot") {
			if (c === "text_segment") {
				if (r === "strict") throw Error(Q`Use of "\X" requires non-strict accuracy`);
				let e = "\\p{Emoji}(?:\\p{EMod}|\\uFE0F\\u20E3?|[\\x{E0020}-\\x{E007E}]+\\x{E007F})?", a = Q`\p{RI}{2}|${e}(?:\u200D${e})*`;
				n($(TT(Q`(?>\r\n|${i ? Q`\p{RGI_Emoji}` : a}|\P{M}\p{M}*)`, { skipPropertyNameValidation: !0 }), t));
			} else if (c === "hex") n(DT(ZC("AHex", { negate: l }), t));
			else if (c === "newline") n($(TT(l ? "[^\n]" : "(?>\r\n?|[\n\v\f\u2028\u2029])"), t));
			else if (c === "posix") {
				if (!i && (u === "graph" || u === "print")) {
					if (r === "strict") throw Error(`POSIX class "${u}" requires min target ES2024 or non-strict accuracy`);
					let e = {
						graph: "!-~",
						print: " -~"
					}[u];
					l && (e = `\0-${Z(e.codePointAt(0) - 1)}${Z(e.codePointAt(2) + 1)}-\u{10FFFF}`), n($(TT(`[${e}]`), t));
				} else n($(ET(TT(eT.get(u)), l), t));
			} else if (c === "property") Xw.has(aw(u)) || (e.key = "sc");
			else if (c === "space") n(DT(ZC("space", { negate: l }), t));
			else if (c === "word") n($(ET(TT(Jw), l), t));
			else throw Error(`Unexpected character set kind "${c}"`);
		}
	},
	Directive({ node: e, parent: t, root: n, remove: r, replaceWith: i, removeAllPrevSiblings: a, removeAllNextSiblings: o }) {
		let { kind: s, flags: c } = e;
		if (s === "flags") {
			if (!c.enable && !c.disable) r();
			else {
				let e = WC({ flags: c });
				e.body[0].body = o(), i($(e, t), { traverse: !0 });
			}
		} else if (s === "keep") {
			let e = n.body[0], r = n.body.length === 1 && xC(e, { type: "Group" }) && e.body[0].body.length === 1 ? e.body[0] : n;
			if (t.parent !== r || r.body.length > 1) throw Error(Q`Uses "\K" in a way that's unsupported`);
			let o = GC({ behind: !0 });
			o.body[0].body = a(), i($(o, t));
		} else throw Error(`Unexpected directive kind "${s}"`);
	},
	Flags({ node: e, parent: t }) {
		if (e.posixIsAscii) throw Error("Unsupported flag \"P\"");
		if (e.textSegmentMode === "word") throw Error("Unsupported flag \"y{w}\"");
		[
			"digitIsAscii",
			"extended",
			"posixIsAscii",
			"spaceIsAscii",
			"wordIsAscii",
			"textSegmentMode"
		].forEach((t) => delete e[t]), Object.assign(e, {
			global: !1,
			hasIndices: !1,
			multiline: !1,
			sticky: e.sticky ?? !1
		}), t.options = {
			disable: {
				x: !0,
				n: !0
			},
			force: { v: !0 }
		};
	},
	Group({ node: e }) {
		if (!e.flags) return;
		let { enable: t, disable: n } = e.flags;
		t?.extended && delete t.extended, n?.extended && delete n.extended, t?.dotAll && n?.dotAll && delete t.dotAll, t?.ignoreCase && n?.ignoreCase && delete t.ignoreCase, t && !Object.keys(t).length && delete e.flags.enable, n && !Object.keys(n).length && delete e.flags.disable, !e.flags.enable && !e.flags.disable && delete e.flags;
	},
	LookaroundAssertion({ node: e }, t) {
		let { kind: n } = e;
		n === "lookbehind" && (t.passedLookbehind = !0);
	},
	NamedCallout({ node: e, parent: t, replaceWith: n }) {
		let { kind: r } = e;
		if (r === "fail") n($(GC({ negate: !0 }), t));
		else throw Error(`Unsupported named callout "(*${r.toUpperCase()}"`);
	},
	Quantifier({ node: e }) {
		if (e.body.type === "Quantifier") {
			let t = WC();
			t.body[0].body.push(e.body), e.body = $(t, e);
		}
	},
	Regex: {
		enter({ node: e }, { supportedGNodes: t }) {
			let n = [], r = !1, i = !1;
			for (let t of e.body) if (t.body.length === 1 && t.body[0].kind === "search_start") t.body.pop();
			else {
				let e = yT(t.body);
				e ? (r = !0, Array.isArray(e) ? n.push(...e) : n.push(e)) : i = !0;
			}
			r && !i && n.forEach((e) => t.add(e));
		},
		exit(e, { accuracy: t, passedLookbehind: n, strategy: r }) {
			if (t === "strict" && n && r) throw Error(Q`Uses "\G" in a way that requires non-strict accuracy`);
		}
	},
	Subroutine({ node: e }, { jsGroupNameMap: t }) {
		let { ref: n } = e;
		typeof n == "string" && !wT(n) && (n = hT(n, t), e.ref = n);
	}
}, sT = {
	Backreference({ node: e }, { multiplexCapturesToLeftByRef: t, reffedNodesByReferencer: n }) {
		let { orphan: r, ref: i } = e;
		r || n.set(e, [...t.get(i).map(({ node: e }) => e)]);
	},
	CapturingGroup: {
		enter({ node: e, parent: t, replaceWith: n, skip: r }, { groupOriginByCopy: i, groupsByName: a, multiplexCapturesToLeftByRef: o, openRefs: s, reffedNodesByReferencer: c }) {
			let l = i.get(e);
			if (l && s.has(e.number)) {
				let r = DT(pT(e.number), t);
				c.set(r, s.get(e.number)), n(r);
				return;
			}
			s.set(e.number, e), o.set(e.number, []), e.name && Bw(o, e.name, []);
			let u = o.get(e.name ?? e.number);
			for (let t = 0; t < u.length; t++) {
				let n = u[t];
				if (l === n.node || l && l === n.origin || e === n.origin) {
					u.splice(t, 1);
					break;
				}
			}
			if (o.get(e.number).push({
				node: e,
				origin: l
			}), e.name && o.get(e.name).push({
				node: e,
				origin: l
			}), e.name) {
				let t = Bw(a, e.name, /* @__PURE__ */ new Map()), n = !1;
				if (l) n = !0;
				else for (let e of t.values()) if (!e.hasDuplicateNameToRemove) {
					n = !0;
					break;
				}
				a.get(e.name).set(e, {
					node: e,
					hasDuplicateNameToRemove: n
				});
			}
		},
		exit({ node: e }, { openRefs: t }) {
			t.get(e.number) === e && t.delete(e.number);
		}
	},
	Group: {
		enter({ node: e }, t) {
			t.prevFlags = t.currentFlags, e.flags && (t.currentFlags = zw(t.currentFlags, e.flags));
		},
		exit(e, t) {
			t.currentFlags = t.prevFlags;
		}
	},
	Subroutine({ node: e, parent: t, replaceWith: n }, r) {
		let { isRecursive: i, ref: a } = e;
		if (i) {
			let n = t;
			for (; (n = n.parent) && (n.type !== "CapturingGroup" || n.name !== a && n.number !== a););
			r.reffedNodesByReferencer.set(e, n);
			return;
		}
		let o = r.subroutineRefMap.get(a), s = a === 0, c = s ? pT(0) : fT(o, r.groupOriginByCopy, null), l = c;
		if (!s) {
			let e = gT(mT(o, (e) => e.type === "Group" && !!e.flags)), t = e ? zw(r.globalFlags, e) : r.globalFlags;
			uT(t, r.currentFlags) || (l = WC({ flags: _T(t) }), l.body[0].body.push(c));
		}
		n($(l, t), { traverse: !s });
	}
}, cT = {
	Backreference({ node: e, parent: t, replaceWith: n }, r) {
		if (e.orphan) {
			r.highestOrphanBackref = Math.max(r.highestOrphanBackref, e.ref);
			return;
		}
		let i = r.reffedNodesByReferencer.get(e).filter((t) => dT(t, e));
		i.length ? i.length > 1 ? n($(WC({
			atomic: !0,
			body: i.reverse().map((e) => PC({ body: [IC(e.number)] }))
		}), t)) : e.ref = i[0].number : n($(GC({ negate: !0 }), t));
	},
	CapturingGroup({ node: e }, t) {
		e.number = ++t.numCapturesToLeft, e.name && t.groupsByName.get(e.name).get(e).hasDuplicateNameToRemove && delete e.name;
	},
	Regex: { exit({ node: e }, t) {
		let n = Math.max(t.highestOrphanBackref - t.numCapturesToLeft, 0);
		for (let t = 0; t < n; t++) {
			let t = LC();
			e.body.at(-1).body.push(t);
		}
	} },
	Subroutine({ node: e }, t) {
		e.isRecursive && e.ref !== 0 && (e.ref = t.reffedNodesByReferencer.get(e).number);
	}
};
function lT(e) {
	cw(e, { "*"({ node: e, parent: t }) {
		e.parent = t;
	} });
}
function uT(e, t) {
	return e.dotAll === t.dotAll && e.ignoreCase === t.ignoreCase;
}
function dT(e, t) {
	let n = t;
	do {
		if (n.type === "Regex") return !1;
		if (n.type === "Alternative") continue;
		if (n === e) return !1;
		let t = vT(n.parent);
		for (let r of t) {
			if (r === n) break;
			if (r === e || bT(r, e)) return !0;
		}
	} while (n = n.parent);
	throw Error("Unexpected path");
}
function fT(e, t, n, r) {
	let i = Array.isArray(e) ? [] : {};
	for (let [a, o] of Object.entries(e)) a === "parent" ? i.parent = Array.isArray(n) ? r : n : o && typeof o == "object" ? i[a] = fT(o, t, i, n) : (a === "type" && o === "CapturingGroup" && t.set(i, t.get(e) ?? e), i[a] = o);
	return i;
}
function pT(e) {
	let t = XC(e);
	return t.isRecursive = !0, t;
}
function mT(e, t) {
	let n = [];
	for (; e = e.parent;) (!t || t(e)) && n.push(e);
	return n;
}
function hT(e, t) {
	if (t.has(e)) return t.get(e);
	let n = `$${t.size}_${e.replace(/^[^$_\p{IDS}]|[^$\u200C\u200D\p{IDC}]/gu, "_")}`;
	return t.set(e, n), n;
}
function gT(e) {
	let t = ["dotAll", "ignoreCase"], n = {
		enable: {},
		disable: {}
	};
	return e.forEach(({ flags: e }) => {
		t.forEach((t) => {
			e.enable?.[t] && (delete n.disable[t], n.enable[t] = !0), e.disable?.[t] && (n.disable[t] = !0);
		});
	}), Object.keys(n.enable).length || delete n.enable, Object.keys(n.disable).length || delete n.disable, n.enable || n.disable ? n : null;
}
function _T({ dotAll: e, ignoreCase: t }) {
	let n = {};
	return (e || t) && (n.enable = {}, e && (n.enable.dotAll = !0), t && (n.enable.ignoreCase = !0)), (!e || !t) && (n.disable = {}, !e && (n.disable.dotAll = !0), !t && (n.disable.ignoreCase = !0)), n;
}
function vT(e) {
	if (!e) throw Error("Node expected");
	let { body: t } = e;
	return Array.isArray(t) ? t : t ? [t] : null;
}
function yT(e) {
	let t = e.find((e) => e.kind === "search_start" || CT(e, { negate: !1 }) || !xT(e));
	if (!t) return null;
	if (t.kind === "search_start") return t;
	if (t.type === "LookaroundAssertion") return t.body[0].body[0];
	if (t.type === "CapturingGroup" || t.type === "Group") {
		let e = [];
		for (let n of t.body) {
			let t = yT(n.body);
			if (!t) return null;
			Array.isArray(t) ? e.push(...t) : e.push(t);
		}
		return e;
	}
	return null;
}
function bT(e, t) {
	let n = vT(e) ?? [];
	for (let e of n) if (e === t || bT(e, t)) return !0;
	return !1;
}
function xT({ type: e }) {
	return e === "Assertion" || e === "Directive" || e === "LookaroundAssertion";
}
function ST(e) {
	let t = [
		"Character",
		"CharacterClass",
		"CharacterSet"
	];
	return t.includes(e.type) || e.type === "Quantifier" && e.min && t.includes(e.body.type);
}
function CT(e, t) {
	let n = {
		negate: null,
		...t
	};
	return e.type === "LookaroundAssertion" && (n.negate === null || e.negate === n.negate) && e.body.length === 1 && xC(e.body[0], {
		type: "Assertion",
		kind: "search_start"
	});
}
function wT(e) {
	return /^[$_\p{IDS}][$\u200C\u200D\p{IDC}]*$/u.test(e);
}
function TT(e, t) {
	let n = wC(e, {
		...t,
		unicodePropertyMap: Xw
	}).body;
	return n.length > 1 || n[0].body.length > 1 ? WC({ body: n }) : n[0].body[0];
}
function ET(e, t) {
	return e.negate = t, e;
}
function DT(e, t) {
	return e.parent = t, e;
}
function $(e, t) {
	return lT(e), e.parent = t, e;
}
function OT(e, t) {
	let n = Gw(t), r = Vw(n.target, "ES2024"), i = Vw(n.target, "ES2025"), a = n.rules.recursionLimit;
	if (!Number.isInteger(a) || a < 2 || a > 20) throw Error("Invalid recursionLimit; use 2-20");
	let o = null, s = null;
	if (!i) {
		let t = [e.flags.ignoreCase];
		cw(e, kT, {
			getCurrentModI: () => t.at(-1),
			popModI() {
				t.pop();
			},
			pushModI(e) {
				t.push(e);
			},
			setHasCasedChar() {
				t.at(-1) ? o = !0 : s = !0;
			}
		});
	}
	let c = {
		dotAll: e.flags.dotAll,
		ignoreCase: !(!e.flags.ignoreCase && !o || s)
	}, l = e, u = {
		accuracy: n.accuracy,
		appliedGlobalFlags: c,
		captureMap: /* @__PURE__ */ new Map(),
		currentFlags: {
			dotAll: e.flags.dotAll,
			ignoreCase: e.flags.ignoreCase
		},
		inCharClass: !1,
		lastNode: l,
		originMap: e._originMap,
		recursionLimit: a,
		useAppliedIgnoreCase: !!(!i && o && s),
		useFlagMods: i,
		useFlagV: r,
		verbose: n.verbose
	};
	function d(e) {
		return u.lastNode = l, l = e, Hw(AT[e.type], `Unexpected node type "${e.type}"`)(e, u, d);
	}
	let f = {
		pattern: e.body.map(d).join("|"),
		flags: d(e.flags),
		options: { ...e.options }
	};
	return r || (delete f.options.force.v, f.options.disable.v = !0, f.options.unicodeSetsPlugin = null), f._captureTransfers = /* @__PURE__ */ new Map(), f._hiddenCaptures = [], u.captureMap.forEach((e, t) => {
		e.hidden && f._hiddenCaptures.push(t), e.transferTo && Bw(f._captureTransfers, e.transferTo, []).push(t);
	}), f;
}
var kT = {
	"*": {
		enter({ node: e }, t) {
			if (HT(e)) {
				let n = t.getCurrentModI();
				t.pushModI(e.flags ? zw({ ignoreCase: n }, e.flags).ignoreCase : n);
			}
		},
		exit({ node: e }, t) {
			HT(e) && t.popModI();
		}
	},
	Backreference(e, t) {
		t.setHasCasedChar();
	},
	Character({ node: e }, t) {
		IT(Z(e.value)) && t.setHasCasedChar();
	},
	CharacterClassRange({ node: e, skip: t }, n) {
		t(), LT(e, { firstOnly: !0 }).length && n.setHasCasedChar();
	},
	CharacterSet({ node: e }, t) {
		e.kind === "property" && iT.has(e.value) && t.setHasCasedChar();
	}
}, AT = {
	Alternative({ body: e }, t, n) {
		return e.map(n).join("");
	},
	Assertion({ kind: e, negate: t }) {
		if (e === "string_end") return "$";
		if (e === "string_start") return "^";
		if (e === "word_boundary") return t ? Q`\B` : Q`\b`;
		throw Error(`Unexpected assertion kind "${e}"`);
	},
	Backreference({ ref: e }, t) {
		if (typeof e != "number") throw Error("Unexpected named backref in transformed AST");
		if (!t.useFlagMods && t.accuracy === "strict" && t.currentFlags.ignoreCase && !t.captureMap.get(e).ignoreCase) throw Error("Use of case-insensitive backref to case-sensitive group requires target ES2025 or non-strict accuracy");
		return "\\" + e;
	},
	CapturingGroup(e, t, n) {
		let { body: r, name: i, number: a } = e, o = { ignoreCase: t.currentFlags.ignoreCase }, s = t.originMap.get(e);
		return s && (o.hidden = !0, a > s.number && (o.transferTo = s.number)), t.captureMap.set(a, o), `(${i ? `?<${i}>` : ""}${r.map(n).join("|")})`;
	},
	Character({ value: e }, t) {
		let n = Z(e), r = RT(e, {
			escDigit: t.lastNode.type === "Backreference",
			inCharClass: t.inCharClass,
			useFlagV: t.useFlagV
		});
		if (r !== n) return r;
		if (t.useAppliedIgnoreCase && t.currentFlags.ignoreCase && IT(n)) {
			let e = Yw(n);
			return t.inCharClass ? e.join("") : e.length > 1 ? `[${e.join("")}]` : e[0];
		}
		return n;
	},
	CharacterClass(e, t, n) {
		let { kind: r, negate: i, parent: a } = e, { body: o } = e;
		if (r === "intersection" && !t.useFlagV) throw Error("Use of character class intersection requires min target ES2024");
		Lw.bugFlagVLiteralHyphenIsRange && t.useFlagV && o.some(WT) && (o = [RC(45), ...o.filter((e) => !WT(e))]);
		let s = () => `[${i ? "^" : ""}${o.map(n).join(r === "intersection" ? "&&" : "")}]`;
		if (!t.inCharClass) {
			if ((!t.useFlagV || Lw.bugNestedClassIgnoresNegation) && !i) {
				let t = o.filter((e) => e.type === "CharacterClass" && e.kind === "union" && e.negate);
				if (t.length) {
					let r = WC(), i = r.body[0];
					return r.parent = a, i.parent = r, o = o.filter((e) => !t.includes(e)), e.body = o, o.length ? (e.parent = i, i.body.push(e)) : r.body.pop(), t.forEach((e) => {
						let t = PC({ body: [e] });
						e.parent = t, t.parent = r, r.body.push(t);
					}), n(r);
				}
			}
			t.inCharClass = !0;
			let r = s();
			return t.inCharClass = !1, r;
		}
		let c = o[0];
		if (r === "union" && !i && c && ((!t.useFlagV || !t.verbose) && a.kind === "union" && !(Lw.bugFlagVLiteralHyphenIsRange && t.useFlagV) || !t.verbose && a.kind === "intersection" && o.length === 1 && c.type !== "CharacterClassRange")) return o.map(n).join("");
		if (!t.useFlagV && a.type === "CharacterClass") throw Error("Uses nested character class in a way that requires min target ES2024");
		return s();
	},
	CharacterClassRange(e, t) {
		let n = e.min.value, r = e.max.value, i = {
			escDigit: !1,
			inCharClass: !0,
			useFlagV: t.useFlagV
		}, a = RT(n, i), o = RT(r, i), s = /* @__PURE__ */ new Set();
		return t.useAppliedIgnoreCase && t.currentFlags.ignoreCase && zT(LT(e)).forEach((e) => {
			s.add(Array.isArray(e) ? `${RT(e[0], i)}-${RT(e[1], i)}` : RT(e, i));
		}), `${a}-${o}${[...s].join("")}`;
	},
	CharacterSet({ kind: e, negate: t, value: n, key: r }, i) {
		if (e === "dot") return i.currentFlags.dotAll ? i.appliedGlobalFlags.dotAll || i.useFlagMods ? "." : "[^]" : Q`[^\n]`;
		if (e === "digit") return t ? Q`\D` : Q`\d`;
		if (e === "property") {
			if (i.useAppliedIgnoreCase && i.currentFlags.ignoreCase && iT.has(n)) throw Error(`Unicode property "${n}" can't be case-insensitive when other chars have specific case`);
			return `${t ? Q`\P` : Q`\p`}{${r ? `${r}=` : ""}${n}}`;
		}
		if (e === "word") return t ? Q`\W` : Q`\w`;
		throw Error(`Unexpected character set kind "${e}"`);
	},
	Flags(e, t) {
		return (t.appliedGlobalFlags.ignoreCase ? "i" : "") + (e.dotAll ? "s" : "") + (e.sticky ? "y" : "");
	},
	Group({ atomic: e, body: t, flags: n, parent: r }, i, a) {
		let o = i.currentFlags;
		n && (i.currentFlags = zw(o, n));
		let s = t.map(a).join("|"), c = !i.verbose && t.length === 1 && r.type !== "Quantifier" && !e && (!i.useFlagMods || !n) ? s : `(?${BT(e, n, i.useFlagMods)}${s})`;
		return i.currentFlags = o, c;
	},
	LookaroundAssertion({ body: e, kind: t, negate: n }, r, i) {
		return `(?${`${t === "lookahead" ? "" : "<"}${n ? "!" : "="}`}${e.map(i).join("|")})`;
	},
	Quantifier(e, t, n) {
		return n(e.body) + VT(e);
	},
	Subroutine({ isRecursive: e, ref: t }, n) {
		if (!e) throw Error("Unexpected non-recursive subroutine in transformed AST");
		let r = n.recursionLimit;
		return t === 0 ? `(?R=${r})` : Q`\g<${t}&R=${r}>`;
	}
}, jT = /* @__PURE__ */ new Set([
	"$",
	"(",
	")",
	"*",
	"+",
	".",
	"?",
	"[",
	"\\",
	"]",
	"^",
	"{",
	"|",
	"}"
]), MT = /* @__PURE__ */ new Set([
	"-",
	"\\",
	"]",
	"^",
	"["
]), NT = /* @__PURE__ */ new Set(/* @__PURE__ */ "()-/[\\]^{|}!#$%&*+,.:;<=>?@`~".split("")), PT = /* @__PURE__ */ new Map([
	[9, Q`\t`],
	[10, Q`\n`],
	[11, Q`\v`],
	[12, Q`\f`],
	[13, Q`\r`],
	[8232, Q`\u2028`],
	[8233, Q`\u2029`],
	[65279, Q`\uFEFF`]
]), FT = /^\p{Cased}$/u;
function IT(e) {
	return FT.test(e);
}
function LT(e, t) {
	let n = !!t?.firstOnly, r = e.min.value, i = e.max.value, a = [];
	if (r < 65 && (i === 65535 || i >= 131071) || r === 65536 && i >= 131071) return a;
	for (let e = r; e <= i; e++) {
		let t = Z(e);
		if (!IT(t)) continue;
		let o = Yw(t).filter((e) => {
			let t = e.codePointAt(0);
			return t < r || t > i;
		});
		if (o.length && (a.push(...o), n)) break;
	}
	return a;
}
function RT(e, { escDigit: t, inCharClass: n, useFlagV: r }) {
	if (PT.has(e)) return PT.get(e);
	if (e < 32 || e > 126 && e < 160 || e > 262143 || t && UT(e)) return e > 255 ? `\\u{${e.toString(16).toUpperCase()}}` : `\\x${e.toString(16).toUpperCase().padStart(2, "0")}`;
	let i = n ? r ? NT : MT : jT, a = Z(e);
	return (i.has(a) ? "\\" : "") + a;
}
function zT(e) {
	let t = e.map((e) => e.codePointAt(0)).sort((e, t) => e - t), n = [], r = null;
	for (let e = 0; e < t.length; e++) t[e + 1] === t[e] + 1 ? r ??= t[e] : r === null ? n.push(t[e]) : (n.push([r, t[e]]), r = null);
	return n;
}
function BT(e, t, n) {
	if (e) return ">";
	let r = "";
	if (t && n) {
		let { enable: e, disable: n } = t;
		r = (e?.ignoreCase ? "i" : "") + (e?.dotAll ? "s" : "") + (n ? "-" : "") + (n?.ignoreCase ? "i" : "") + (n?.dotAll ? "s" : "");
	}
	return `${r}:`;
}
function VT({ kind: e, max: t, min: n }) {
	let r;
	return r = !n && t === 1 ? "?" : !n && t === Infinity ? "*" : n === 1 && t === Infinity ? "+" : n === t ? `{${n}}` : `{${n},${t === Infinity ? "" : t}}`, r + {
		greedy: "",
		lazy: "?",
		possessive: "+"
	}[e];
}
function HT({ type: e }) {
	return e === "CapturingGroup" || e === "Group" || e === "LookaroundAssertion";
}
function UT(e) {
	return e > 47 && e < 58;
}
function WT({ type: e, value: t }) {
	return e === "Character" && t === 45;
}
var GT = class e extends RegExp {
	#e = /* @__PURE__ */ new Map();
	#t = null;
	#n;
	#r = null;
	#i = null;
	rawOptions = {};
	get source() {
		return this.#n || "(?:)";
	}
	constructor(t, n, r) {
		let i = !!r?.lazyCompile;
		if (t instanceof RegExp) {
			if (r) throw Error("Cannot provide options when copying a regexp");
			let i = t;
			super(i, n), this.#n = i.source, i instanceof e && (this.#e = i.#e, this.#r = i.#r, this.#i = i.#i, this.rawOptions = i.rawOptions);
		} else {
			let e = {
				hiddenCaptures: [],
				strategy: null,
				transfers: [],
				...r
			};
			super(i ? "" : t, n), this.#n = t, this.#e = qT(e.hiddenCaptures, e.transfers), this.#i = e.strategy, this.rawOptions = r ?? {};
		}
		i || (this.#t = this);
	}
	exec(t) {
		if (!this.#t) {
			let { lazyCompile: t, ...n } = this.rawOptions;
			this.#t = new e(this.#n, this.flags, n);
		}
		let n = this.global || this.sticky, r = this.lastIndex;
		if (this.#i === "clip_search" && n && r) {
			this.lastIndex = 0;
			let e = this.#a(t.slice(r));
			return e && (KT(e, r, t, this.hasIndices), this.lastIndex += r), e;
		}
		return this.#a(t);
	}
	#a(e) {
		this.#t.lastIndex = this.lastIndex;
		let t = super.exec.call(this.#t, e);
		if (this.lastIndex = this.#t.lastIndex, !t || !this.#e.size) return t;
		let n = [...t];
		t.length = 1;
		let r;
		this.hasIndices && (r = [...t.indices], t.indices.length = 1);
		let i = [0];
		for (let e = 1; e < n.length; e++) {
			let { hidden: a, transferTo: o } = this.#e.get(e) ?? {};
			if (a ? i.push(null) : (i.push(t.length), t.push(n[e]), this.hasIndices && t.indices.push(r[e])), o && n[e] !== void 0) {
				let a = i[o];
				if (!a) throw Error(`Invalid capture transfer to "${a}"`);
				if (t[a] = n[e], this.hasIndices && (t.indices[a] = r[e]), t.groups) {
					this.#r ||= JT(this.source);
					let i = this.#r.get(o);
					i && (t.groups[i] = n[e], this.hasIndices && (t.indices.groups[i] = r[e]));
				}
			}
		}
		return t;
	}
};
function KT(e, t, n, r) {
	if (e.index += t, e.input = n, r) {
		let n = e.indices;
		for (let e = 0; e < n.length; e++) {
			let r = n[e];
			r && (n[e] = [r[0] + t, r[1] + t]);
		}
		let r = n.groups;
		r && Object.keys(r).forEach((e) => {
			let n = r[e];
			n && (r[e] = [n[0] + t, n[1] + t]);
		});
	}
}
function qT(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let t of e) n.set(t, { hidden: !0 });
	for (let [e, r] of t) for (let t of r) Bw(n, t, {}).transferTo = e;
	return n;
}
function JT(e) {
	let t = /(?<capture>\((?:\?<(?![=!])(?<name>[^>]+)>|(?!\?)))|\\?./gsu, n = /* @__PURE__ */ new Map(), r = 0, i = 0, a;
	for (; a = t.exec(e);) {
		let { 0: e, groups: { capture: t, name: o } } = a;
		e === "[" ? r++ : r ? e === "]" && r-- : t && (i++, o && n.set(i, o));
	}
	return n;
}
function YT(e, t) {
	let n = XT(e, t);
	return n.options ? new GT(n.pattern, n.flags, n.options) : new RegExp(n.pattern, n.flags);
}
function XT(e, t) {
	let n = Gw(t), r = aT(wC(e, {
		flags: n.flags,
		normalizeUnknownPropertyNames: !0,
		rules: {
			captureGroup: n.rules.captureGroup,
			singleline: n.rules.singleline
		},
		skipBackrefValidation: n.rules.allowOrphanBackrefs,
		unicodePropertyMap: Xw
	}), {
		accuracy: n.accuracy,
		asciiWordBoundaries: n.rules.asciiWordBoundaries,
		avoidSubclass: n.avoidSubclass,
		bestEffortTarget: n.target
	}), i = OT(r, n), a = jw(i.pattern, {
		captureTransfers: i._captureTransfers,
		hiddenCaptures: i._hiddenCaptures,
		mode: "external"
	}), o = xw(ww(a.pattern).pattern, {
		captureTransfers: a.captureTransfers,
		hiddenCaptures: a.hiddenCaptures
	}), s = {
		pattern: o.pattern,
		flags: `${n.hasIndices ? "d" : ""}${n.global ? "g" : ""}${i.flags}${i.options.disable.v ? "u" : "v"}`
	};
	if (n.avoidSubclass) {
		if (n.lazyCompileLength !== Infinity) throw Error("Lazy compilation requires subclass");
	} else {
		let e = o.hiddenCaptures.sort((e, t) => e - t), t = Array.from(o.captureTransfers), i = r._strategy, a = s.pattern.length >= n.lazyCompileLength;
		(e.length || t.length || i || a) && (s.options = {
			...e.length && { hiddenCaptures: e },
			...t.length && { transfers: t },
			...i && { strategy: i },
			...a && { lazyCompile: a }
		});
	}
	return s;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@shikijs+engine-javascript@4.4.3/node_modules/@shikijs/engine-javascript/dist/engine-compile.mjs
function ZT(e, t) {
	return YT(e, {
		global: !0,
		hasIndices: !0,
		lazyCompileLength: 3e3,
		rules: {
			allowOrphanBackrefs: !0,
			asciiWordBoundaries: !0,
			captureGroup: !0,
			recursionLimit: 5,
			singleline: !0
		},
		...t
	});
}
function QT(e = {}) {
	let t = {
		target: "auto",
		cache: /* @__PURE__ */ new Map(),
		...e
	};
	return t.regexConstructor ||= (e) => ZT(e, { target: t.target }), {
		createScanner(e) {
			return new jS(e, t);
		},
		createString(e) {
			return { content: e };
		}
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/apps/web/src/lib/shiki.ts
var $T = /* @__PURE__ */ t({
	ShikiError: () => U,
	addClassToHast: () => vx,
	applyColorReplacements: () => Av,
	bundledLanguages: () => xS,
	bundledLanguagesAlias: () => bS,
	bundledLanguagesBase: () => yS,
	bundledLanguagesInfo: () => vS,
	bundledThemes: () => Jg,
	bundledThemesInfo: () => qg,
	codeToHast: () => wS,
	codeToHtml: () => CS,
	codeToTokens: () => ES,
	codeToTokensBase: () => TS,
	codeToTokensWithThemes: () => DS,
	createBundledHighlighter: () => mS,
	createCssVariablesTheme: () => _S,
	createHighlighter: () => SS,
	createHighlighterCore: () => uS,
	createHighlighterCoreSync: () => dS,
	createJavaScriptRegexEngine: () => QT,
	createPositionConverter: () => wx,
	createShikiInternal: () => Qv,
	createShikiInternalSync: () => Xv,
	createShikiPrimitive: () => Yv,
	createShikiPrimitiveAsync: () => Zv,
	createSingletonShorthands: () => gS,
	flatTokenVariants: () => Ax,
	getLastGrammarState: () => kS,
	getSingletonHighlighter: () => OS,
	getSingletonHighlighterCore: () => pS,
	getTokenStyleObject: () => jx,
	guessEmbeddedLanguages: () => Tx,
	hastToHtml: () => cS,
	isNoneTheme: () => Fv,
	isPlainLang: () => Nv,
	isSpecialLang: () => Pv,
	isSpecialTheme: () => Iv,
	makeSingletonHighlighter: () => hS,
	makeSingletonHighlighterCore: () => fS,
	normalizeGetter: () => Mv,
	normalizeTheme: () => Hv,
	resolveColorReplacements: () => kv,
	splitLines: () => Rv,
	splitToken: () => Dx,
	splitTokens: () => kx,
	stringifyTokenStyle: () => Mx,
	toArray: () => jv,
	tokenizeAnsiWithTheme: () => Xx,
	tokenizeWithTheme: () => ly,
	tokensToHast: () => iS,
	transformerDecorations: () => Nx
}), eE = yp({
	"@stream-markdown/core": "workspace:*",
	shiki: "^4.0.2"
}.shiki), tE = null;
function nE(e) {
	function t() {
		let t = B(e?.cdnOptions), n = af(t?.shiki), r = t?.baseUrl ? Sf(t.baseUrl) : "", i = !!t?.getUrl;
		if (n && (r || i) && !(typeof window < "u" && (!("supports" in HTMLScriptElement) || !HTMLScriptElement.supports?.("importmap")))) {
			if (i) {
				let e = t?.getUrl?.("shiki", eE);
				if (e) return e;
			}
			return `${r}/shiki@${eE}/+esm`;
		}
	}
	async function n() {
		if (tE) return tE;
		let e = t();
		if (!e) return;
		let n = await nf(e);
		return tE = n, n;
	}
	return {
		getCdnUrl: t,
		loadCdn: n
	};
}
var rE = null, iE = null, aE = null;
function oE() {
	return aE ??= QT({ forgiving: !0 }), aE;
}
async function sE(e) {
	return await (B(e) ?? oE());
}
function cE(e) {
	let t;
	try {
		t = e.default;
	} catch {
		t = void 0;
	}
	return t && typeof t == "object" ? {
		...e,
		...t
	} : e;
}
async function lE() {
	try {
		return await Promise.resolve().then(() => $T), !0;
	} catch {
		return !1;
	}
}
function uE(e = {}) {
	let t = nE({ cdnOptions: e.cdnOptions }), n = () => B(e.theme) ?? ["github-light", "github-dark"], r = () => ({
		...Pd,
		...B(e.langAlias) ?? {}
	}), i = () => B(e.langs) ?? [], a = () => B(e.codeToTokenOptions) ?? {}, o = () => B(e.lang) ?? "plaintext";
	async function s() {
		return cE(await t.loadCdn() ?? await Promise.resolve().then(() => $T));
	}
	async function c() {
		return t.getCdnUrl() ? !0 : await lE();
	}
	async function l() {
		let [e, t] = n(), { bundledThemesInfo: r } = await s();
		return [e, t].filter((e) => r.find((t) => t.id === e));
	}
	async function u() {
		let { bundledThemesInfo: e } = await s(), [t, r] = n();
		return {
			light: e.find((e) => e.id === t)?.id ?? "github-light",
			dark: e.find((e) => e.id === r)?.id ?? "github-dark"
		};
	}
	async function d() {
		let e = o(), t = r();
		if (t[e]) return t[e];
		let { bundledLanguagesInfo: n } = await s(), i = n.find((t) => t.id === e || t.aliases?.includes(e));
		return i ? i.id : "plaintext";
	}
	async function f(e) {
		let t = await d(), n = await l(), r = e.getLoadedLanguages(), i = e.getLoadedThemes();
		r.includes(t) || await e.loadLanguage(t);
		for (let t of n) i.includes(t) || await e.loadTheme(t);
	}
	async function p() {
		let t = rE;
		if (!t) {
			iE ||= (async () => {
				let { createHighlighter: t } = await s(), n = await sE(e.engine);
				return t({
					themes: await l(),
					langs: i(),
					langAlias: r(),
					engine: n
				});
			})();
			try {
				t = await iE, rE = t;
			} finally {
				iE = null;
			}
		}
		return await f(t), t;
	}
	async function m(e) {
		return (await p()).codeToTokens(e, {
			themes: await u(),
			lang: await d(),
			...a()
		});
	}
	async function h() {
		rE || await c() && await p();
	}
	return {
		installed: c(),
		preload: h,
		dispose: () => {},
		getShiki: s,
		getHighlighter: p,
		codeToTokens: m,
		getLanguage: d
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@stream-markdown+math@1.1.0+e7d1d379cb9eb879/node_modules/@stream-markdown/math/dist/index.mjs
var dE = yp({
	"@stream-markdown/core": "workspace:*",
	katex: "^0.16.38"
}.katex), fE = null, pE = !1;
function mE(e) {
	function t() {
		let t = B(e?.cdnOptions), n = af(t?.katex), r = rf(t?.katex), i = t?.baseUrl ? Sf(t.baseUrl) : "", a = !!t?.getUrl;
		if (!n || !i && !a) return;
		if (a) {
			let e = t?.getUrl?.("katex", dE);
			if (e) return e;
		}
		let o = `${i}/katex@${dE}/dist/katex.min.js`;
		return r === "umd" ? o : typeof window < "u" && "supports" in HTMLScriptElement && HTMLScriptElement.supports?.("importmap") ? `${i}/katex@${dE}/+esm` : o;
	}
	async function n() {
		if (fE) return fE;
		let e = t();
		if (!e) return;
		let n = await nf(e);
		return fE = of(n, "katex"), fE ?? n;
	}
	function r() {
		let t = B(e?.cdnOptions), n = af(t?.katex), r = t?.baseUrl ? Sf(t.baseUrl) : "", i = !!t?.getUrl;
		if (n && (r || i)) {
			if (i) {
				let e = t?.getUrl?.("katex-css", dE);
				if (e) return e;
			}
			return `${r}/katex@${dE}/dist/katex.min.css`;
		}
	}
	function i() {
		if (pE || typeof document > "u") return;
		let e = r();
		if (!e) return;
		let t = document.createElement("link");
		t.rel = "stylesheet", t.href = e, document.head.appendChild(t), pE = !0;
	}
	return {
		getCdnUrl: t,
		loadCdn: n,
		getCdnCssUrl: r,
		loadCss: i
	};
}
async function hE() {
	try {
		return await import("./katex-Djj8EhDp.js"), !0;
	} catch {
		return !1;
	}
}
function gE(e = {}) {
	let t = mE({ cdnOptions: e.cdnOptions });
	async function n() {
		return t.getCdnUrl() ? !0 : await hE();
	}
	async function r() {
		return await t.loadCdn() ?? await import("./katex-Djj8EhDp.js");
	}
	async function i(e, t) {
		let { renderToString: n } = await r();
		try {
			return { html: n(e, {
				output: "html",
				strict: "ignore",
				...t?.config ?? {},
				displayMode: t?.displayMode
			}) };
		} catch (e) {
			return { error: e.message };
		}
	}
	async function a() {
		await n() && await r();
	}
	return {
		installed: n(),
		preload: a,
		dispose: () => {},
		ensureCss: () => t.loadCss(),
		getKatex: r,
		renderToHtml: i
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@antfu+utils@9.3.0/node_modules/@antfu/utils/dist/index.mjs
var _E = "useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict";
function vE(e = 16, t = _E) {
	let n = "", r = e, i = t.length;
	for (; r--;) n += t[Math.random() * i | 0];
	return n;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@stream-markdown+mermaid@1.1.0+e7d1d379cb9eb879/node_modules/@stream-markdown/mermaid/dist/index.mjs
var yE = {
	"@antfu/utils": "catalog:inlined",
	"@stream-markdown/core": "workspace:*",
	"beautiful-mermaid": "^1.1.3",
	mermaid: "^11.13.0"
}, bE = yp(yE.mermaid), xE = yp(yE["beautiful-mermaid"]), SE = [
	"flowchart",
	"graph",
	"stateDiagram",
	"sequence",
	"classDiagram",
	"erDiagram",
	"xychart"
], CE = ["neutral", "dark"], wE = { padding: 8 }, TE = ["github-light", "github-dark"], EE = null;
function DE(e) {
	function t() {
		let t = B(e?.cdnOptions), n = af(t?.beautifulMermaid), r = rf(t?.beautifulMermaid), i = t?.baseUrl ? Sf(t.baseUrl) : "", a = !!t?.getUrl;
		if (!n || !i && !a) return;
		if (a) {
			let e = t?.getUrl?.("beautiful-mermaid", xE);
			if (e) return e;
		}
		let o = `${i}/beautiful-mermaid@${xE}/dist/beautiful-mermaid.browser.global.min.js`;
		return r === "umd" ? o : tf() ? `${i}/beautiful-mermaid@${xE}/+esm` : o;
	}
	async function n() {
		if (EE) return EE;
		let e = t();
		if (!e) return;
		let n = await nf(e);
		return EE = of(n, "beautifulMermaid"), EE ?? n;
	}
	return {
		getCdnUrl: t,
		loadCdn: n
	};
}
var OE = null;
function kE(e) {
	function t() {
		let t = B(e?.cdnOptions), n = af(t?.mermaid), r = rf(t?.mermaid), i = t?.baseUrl ? Sf(t.baseUrl) : "", a = !!t?.getUrl;
		if (!n || !i && !a) return;
		if (a) {
			let e = t?.getUrl?.("mermaid", bE);
			if (e) return e;
		}
		let o = `${i}/mermaid@${bE}/dist/mermaid.min.js`;
		return r === "umd" ? o : tf() ? `${i}/mermaid@${bE}/+esm` : o;
	}
	async function n() {
		if (OE) return OE;
		let e = t();
		if (!e) return;
		let n = await nf(e);
		return OE = of(n, "mermaid"), OE ?? n;
	}
	return {
		getCdnUrl: t,
		loadCdn: n
	};
}
var AE = class {
	options;
	loaded = !1;
	constructor(e = {}) {
		this.options = e;
	}
	isLoaded() {
		return this.loaded;
	}
	async ensureLoaded() {
		this.loaded ||= (await this.load(), !0);
	}
	toError(e) {
		return e instanceof Error ? e.message : String(e);
	}
};
async function jE() {
	try {
		return await import("./mermaid.core-BUsGt3xS.js").then((e) => e.t), !0;
	} catch {
		return !1;
	}
}
var ME = class extends AE {
	mermaid = null;
	get currentTheme() {
		let [e, t] = B(this.options.theme) ?? CE;
		return B(this.options.isDark) ? t : e;
	}
	wrapThemeCode(e) {
		return e.startsWith("%%{") ? e : `%%{init: {"theme": "${this.currentTheme}"}}%%\n${e}`;
	}
	async load() {
		if (this.mermaid) return;
		let e = kE({ cdnOptions: this.options.cdnOptions });
		if (!(e.getCdnUrl() || await jE())) throw Error("Mermaid module is not available");
		let t = (await e.loadCdn() ?? await import("./mermaid.core-BUsGt3xS.js").then((e) => e.t)).default;
		t.initialize({
			startOnLoad: !1,
			securityLevel: "loose",
			...B(this.options.config) ?? {}
		}), this.mermaid = t;
	}
	isSupported() {
		return !0;
	}
	async parse(e) {
		try {
			return await this.ensureLoaded(), await this.mermaid.parse(this.wrapThemeCode(e)), { valid: !0 };
		} catch (e) {
			return {
				valid: !1,
				error: this.toError(e)
			};
		}
	}
	async render(e) {
		let t = await this.parse(e);
		if (!t.valid || !z()) return {
			error: t.error,
			valid: !1
		};
		let n = `mermaid-${vE()}`;
		try {
			return {
				svg: (await this.mermaid.render(n, this.wrapThemeCode(e))).svg,
				valid: !0
			};
		} catch (e) {
			return document.getElementById(`d${n}`)?.remove(), {
				valid: !1,
				error: this.toError(e)
			};
		}
	}
	async isEnabled() {
		let e = kE({ cdnOptions: this.options.cdnOptions });
		try {
			return await jE() ? !0 : !!e.getCdnUrl();
		} catch {
			return !1;
		}
	}
}, NE = RegExp(`^(${SE.join("|")})`);
async function PE() {
	try {
		return await import("./dist-xiNFF57a.js"), !0;
	} catch {
		return !1;
	}
}
function FE(e) {
	let t = e.trim().split("\n");
	for (let e of t) {
		let t = e.trim();
		if (t && !t.startsWith("%%")) return t.match(NE)?.[1] ?? "unknown";
	}
	return "unknown";
}
function IE(e) {
	return SE.some((t) => e.startsWith(t));
}
var LE = class extends AE {
	beautifulMermaid = null;
	vanillaRenderer = null;
	getVanillaRenderer() {
		return this.vanillaRenderer ||= new ME(this.options), this.vanillaRenderer;
	}
	get currentTheme() {
		let [e, t] = B(this.options.beautifulTheme) ?? TE;
		return B(this.options.isDark) ? t : e;
	}
	get mergedOptions() {
		return {
			...wE,
			...B(this.options.beautifulConfig) ?? {}
		};
	}
	async getRenderOptions() {
		let e = this.beautifulMermaid?.THEMES[this.currentTheme];
		if (e) return {
			...e,
			...this.mergedOptions
		};
		let t = await this.options.getThemeColors?.();
		return t ? {
			...t,
			...this.mergedOptions
		} : this.mergedOptions;
	}
	async load() {
		if (this.beautifulMermaid) return;
		let e = DE({ cdnOptions: this.options.cdnOptions });
		this.beautifulMermaid = await e.loadCdn() ?? await import("./dist-xiNFF57a.js");
	}
	isSupported(e) {
		return IE(e);
	}
	async parse(e) {
		if (!IE(FE(e))) return this.getVanillaRenderer().parse(e);
		try {
			return await this.ensureLoaded(), { valid: !0 };
		} catch (e) {
			return {
				valid: !1,
				error: this.toError(e)
			};
		}
	}
	async render(e) {
		if (!IE(FE(e))) return this.getVanillaRenderer().render(e);
		try {
			await this.ensureLoaded();
			let t = await this.getRenderOptions();
			return {
				svg: await this.beautifulMermaid.renderMermaidSVGAsync(e, t),
				valid: !0
			};
		} catch (e) {
			return {
				valid: !1,
				error: this.toError(e)
			};
		}
	}
	async isEnabled() {
		let e = DE({ cdnOptions: this.options.cdnOptions });
		try {
			return await PE() ? !0 : !!e.getCdnUrl();
		} catch {
			return !1;
		}
	}
};
async function RE() {
	try {
		return await import("./dist-xiNFF57a.js"), !0;
	} catch {
		return !1;
	}
}
async function zE(e = {}, t = RE) {
	let n = DE({ cdnOptions: e.cdnOptions }), r = B(e.renderer);
	return r === "beautiful" ? "beautiful" : r === "vanilla" ? "vanilla" : n.getCdnUrl() || await t() ? "beautiful" : "vanilla";
}
function BE(e = {}) {
	let t = null, n = null, r = null, i = null, a = (r) => r === "beautiful" ? (t ||= new LE(e), t) : (n ||= new ME(e), n), o = async () => {
		let t = await zE(e);
		if (r && i === t) return r;
		let n = a(t);
		return r = n, i = t, n;
	};
	async function s() {
		await (await o()).load();
	}
	async function c(e) {
		return await (await o()).parse(e);
	}
	async function l(e) {
		return await (await o()).render(e);
	}
	async function u(e, t, n = "diagram") {
		let { svg: r } = await l(t);
		if (!r) throw Error("SVG not found. Please wait for the diagram to render.");
		let i = Tf(r);
		if (e === "svg") {
			Cf(`${n}.svg`, i, "image/svg+xml");
			return;
		}
		let a = await Ef(i);
		if (!a) throw Error("Failed to export PNG image");
		Cf(`${n}.png`, a, "image/png");
	}
	async function d() {
		let e = await o();
		await e.isEnabled() && (e.isLoaded() || await e.load());
	}
	return {
		installed: o().then((e) => e.isEnabled()),
		preload: d,
		load: s,
		dispose() {
			r = null, i = null;
		},
		parse: c,
		render: l,
		save: u
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/vue-stream-markdown@1.1.0+e0f0c7cd618ad628/node_modules/vue-stream-markdown/dist/composables-8Bz3Jjzb.js
var VE = {
	html: l(() => import("./html-wOlXXuRb-C9vdS_eY.js")),
	mermaid: l(() => import("./mermaid-CMetGjR8-Dsz78piN.js"))
};
function HE(e, t, n, r) {
	return t.renderChildren(r, {
		deep: e.deep + 1,
		nodeKey: e.nodeKey,
		parentNode: n
	});
}
function UE(e, t) {
	return i("blockquote", {
		"data-stream-markdown": "blockquote",
		dir: yf(e.node, t.direction),
		class: "text-muted-foreground mx-0 my-4 pl-4 border-l-4 border-l-muted-foreground/30 italic relative [&_p]:mb-0"
	}, HE(e, t, e.node, e.node.children));
}
function WE(e) {
	return i("br", { "data-stream-markdown": "break" });
}
function GE(e, t) {
	return i("del", {
		"data-stream-markdown": "delete",
		class: "line-through"
	}, HE(e, t, e.node, e.node.children));
}
function KE(e, t) {
	return i("em", {
		"data-stream-markdown": "emphasis",
		class: "italic"
	}, HE(e, t, e.node, e.node.children));
}
function qE(e, t) {
	let { depth: n, id: r, tag: a } = ym(e.node), o = n === 1 ? "text-3xl" : n === 2 ? "text-2xl" : n === 3 ? "text-xl" : n === 4 ? "text-lg" : n === 5 ? "text-base" : "text-sm";
	return i(a, {
		"data-stream-markdown": r,
		dir: yf(e.node, t.direction),
		class: ["font-semibold mb-2 mt-6", o]
	}, HE(e, t, e.parentNode, e.node.children));
}
function JE(e) {
	return i("code", {
		"data-stream-markdown": "inline-code",
		dir: "ltr",
		class: "text-sm font-mono px-1.5 py-0.5 rounded bg-muted whitespace-normal break-words"
	}, e.node.value);
}
function YE(e, t) {
	let { id: n, tag: r } = bm(e.node);
	return i(r, {
		"data-stream-markdown": n,
		class: ["leading-6 pl-5 whitespace-normal", n === "ordered-list" ? "list-decimal" : "list-disc"]
	}, HE(e, t, e.node, e.node.children));
}
function XE(e, t) {
	let { checked: n, isTaskListItem: r } = xm(e.node), a = HE(e, t, e.node, e.node.children);
	return i("li", {
		"data-stream-markdown": "list-item",
		dir: yf(e.node, t.direction),
		class: "py-1 pl-1 [&_p]:m-0"
	}, r ? i("p", {
		"data-stream-markdown": "task-list-item",
		class: "[&_p]:inline-block"
	}, [i("input", {
		"data-stream-markdown": "task-list-item-checkbox",
		class: "mr-2 align-middle",
		type: "checkbox",
		checked: n,
		disabled: !0
	}), ...a]) : a);
}
function ZE(e, t) {
	let { lineHeight: n, marginBottom: r } = vm(e), a = [];
	return r && a.push(`margin-bottom:${r}`), n && a.push(`line-height:${n}`), i("p", {
		"data-stream-markdown": "paragraph",
		dir: yf(e.node, t.direction),
		class: "my-4 align-middle transition-[height] duration-[var(--default-transition-duration)] ease",
		style: a.join(";")
	}, HE(e, t, e.node, e.node.children));
}
function QE(e, t) {
	return i("strong", {
		"data-stream-markdown": "strong",
		class: "font-semibold"
	}, HE(e, t, e.node, e.node.children));
}
var $E = /* @__PURE__ */ new Set([
	"blur-in",
	"fade-in",
	"slide-up"
]);
function eD(e, t) {
	t.renderedTextKeys.add(e.nodeKey);
	let n = rg({
		node: e.node,
		nodeKey: e.nodeKey,
		enableAnimate: t.enableAnimate,
		animation: t.animation,
		animationSplit: t.animationSplit,
		hideCaret: e.hideCaret
	});
	n.shouldAnimate && t.animatedTextKeys.add(e.nodeKey);
	let r = n.showCaret && t.enableCaret ? i("span", {
		key: "stream-markdown-caret",
		"data-stream-markdown": "caret"
	}, t.caret) : void 0;
	if (!t.animatedTextKeys.has(e.nodeKey) && !r) return a(e.node.value);
	if (t.animatedTextKeys.has(e.nodeKey)) {
		let a = $E.has(t.animation), o = () => [...n.parts.map((e) => i("span", {
			key: e.key,
			"data-stream-markdown": e.whitespace ? "text-space" : `text-${e.animationSplit}`,
			class: [
				"[text-decoration:inherit]",
				!e.whitespace && "inline-block max-w-full whitespace-pre-wrap break-words",
				a && `stream-markdown-text-${t.animation}`
			]
		}, e.value)), r];
		return a ? i("span", {
			key: e.nodeKey,
			"data-stream-markdown": "text",
			class: "whitespace-pre-wrap break-words [text-decoration:inherit]"
		}, o()) : i(ie, {
			key: e.nodeKey,
			name: n.shouldAnimate ? n.transitionName : zd,
			tag: "span",
			"data-stream-markdown": "text",
			class: "whitespace-pre-wrap break-words [text-decoration:inherit]"
		}, o);
	}
	return i("span", {
		key: e.nodeKey,
		"data-stream-markdown": "text",
		class: "whitespace-pre-wrap break-words [text-decoration:inherit]"
	}, [e.node.value, r]);
}
function tD(e) {
	return i("hr", {
		"data-stream-markdown": "thematic-break",
		class: "my-6 border-t border-border"
	});
}
var nD = {
	blockquote: UE,
	break: WE,
	delete: GE,
	emphasis: KE,
	heading: qE,
	inlineCode: JE,
	list: YE,
	listItem: XE,
	paragraph: ZE,
	strong: QE,
	text: eD,
	thematicBreak: tD
}, rD = {
	code: l(() => import("./code-TE80M-uF-D6W1X6Yy.js")),
	footnoteDefinition: l(() => import("./footnote-definition-DCmA6zZU-BeKgMnRh.js")),
	footnoteReference: l(() => import("./footnote-reference-Bzs0VYi--1wjdlQX-.js")),
	html: l(() => import("./html-DwZcC2hj-o8MgdRi1.js")),
	image: l(() => import("./image-DacVk3M4-COGRdrYv.js")),
	inlineMath: l(() => import("./inline-math-DXsZkcD9-CucmQqIV.js")),
	link: l(() => import("./link-B4i80GlG-BnOFX9qG.js")),
	math: l(() => import("./math-HWaHchtn-Bd1f37wG.js")),
	table: l(() => import("./table-DoalR-BE-y8qh9NGg.js")),
	yaml: l(() => import("./yaml-BRD7Ck1_-CUUck0F_.js"))
}, iD = {
	Alert: l(() => import("./alert-BLKtm_mK-Biz0mrPI.js")),
	Button: l(() => import("./button--KQ-t6Kp-CdTOsBua.js")),
	Caret: l(() => import("./caret--fIGj8_a-DY4Jj5qP.js")),
	CodeBlock: l(() => import("./code-block-DHMOMJDf-eZo1LNbZ.js")),
	Dropdown: l(() => import("./dropdown-C1VVicv6-DINmMkeO.js")),
	ErrorComponent: l(() => import("./error-component-DtKM0hGV-DChP5L4A.js")),
	Icon: l(() => import("./icon-B9ufy3Wq-CY-hAGAZ.js")),
	Image: l(() => import("./image-5kVEigfx-6ldp_uy0.js")),
	Modal: l(() => import("./modal-_s_8RqAI-BrJSp3zT.js")),
	Segmented: l(() => import("./segmented-lXL-xmY0-0kHzw8nf.js").then((e) => e.n)),
	Spin: l(() => import("./spin-C3ePk5f6-CG6dSMFd.js")),
	Table: l(() => import("./table-CcOHuOw--ocCcgZFC.js")),
	Tooltip: l(() => import("./tooltip-Dqytx65e-Cf8ql49g.js")),
	ZoomContainer: l(() => import("./zoom-container-1u9Y9848-alZxPVfJ.js"))
}, aD = l(() => Promise.resolve().then(() => BD).then((e) => e.n));
function oD(e) {
	let t = b(() => o(e.language) || ""), n = b(() => o(e.codeOptions)), r = b(() => Om(n.value, t.value));
	return {
		languageCodeOptions: b(() => r.value.languageCodeOptions),
		showLanguageIcon: b(() => r.value.showLanguageIcon),
		showLanguageName: b(() => r.value.showLanguageName),
		showLineNumbers: b(() => r.value.showLineNumbers)
	};
}
var sD = {
	arrowLeft: l(() => import("./arrow-left-BlFlQL_b-DVk64xNH.js")),
	check: l(() => import("./check-CWR5Mc7z-Bx5Q3HYv.js")),
	code: l(() => import("./code-xml-BGJGLYMj-Cam3rUeh.js")),
	collapse: l(() => import("./chevron-down-DBZjsS6s-DXrMn0ll.js")),
	copy: l(() => import("./copy-CYKPdLIY-o-_qZKbE.js")),
	cornerDownLeft: l(() => import("./corner-down-left-D5NVl7Mv-BSgygt_5.js")),
	download: l(() => import("./download-IEBMf5SB-ENv8mgvK.js")),
	error: l(() => import("./circle-alert-5qWwHyoe-C0cZ6E-g.js")),
	externalLink: l(() => import("./external-link-mi9N8eYN-Dde9sqjA.js")),
	flipHorizontal: l(() => import("./flip-horizontal-BS61uVWm-D5Z583X_.js")),
	image: l(() => import("./image-BorkVDfh-DWkhcVOP.js")),
	link: l(() => import("./link-nMGg7yXc-8PKnDk-v.js")),
	maximize: l(() => import("./maximize-qWpTApAz-Dk94enJE.js")),
	mermaid: l(() => import("./mermaid-B7SED66X-BiKCIYqA.js")),
	minimize: l(() => import("./minimize-M5sY4dAZ-DuwqkIoq.js")),
	preview: l(() => import("./eye-rhp3J6TQ-B48IhsWq.js")),
	rotateLeft: l(() => import("./rotate-ccw-square-DwFyRw3A-BcPQAnNy.js")),
	x: l(() => import("./x-Do4ofBE9-Bl-DDpfh.js")),
	zoomIn: l(() => import("./zoomIn-DC8BPviw-Pgj_x02h.js")),
	zoomOut: l(() => import("./zoomOut-CGOPDw5I-BeMCLpIG.js"))
}, cD = Symbol("stream-markdown-context"), lD = /* @__PURE__ */ new WeakMap();
function uD() {
	return fD(dD());
}
function dD() {
	return c(cD, {}) || {};
}
function fD(e) {
	let t = lD.get(e);
	if (t) return t;
	let n = b(() => o(e.mode) ?? "streaming"), r = b(() => o(e.dir)), i = b(() => o(e.controls)), a = b(() => o(e.previewers)), s = b(() => o(e.shikiOptions)), c = b(() => o(e.mermaidOptions)), l = b(() => o(e.katexOptions)), u = b(() => o(e.hardenOptions)), d = b(() => o(e.codeOptions)), f = b(() => o(e.tableOptions)), p = b(() => o(e.imageOptions)), m = b(() => o(e.linkOptions)), h = b(() => o(e.cdnOptions)), g = b(() => o(e.icons) ?? sD), _ = b(() => o(e.nodeRenderers) ?? {}), v = b(() => o(e.uiComponents) ?? iD), y = b(() => o(e.uiOptions) ?? {}), S = b(() => y.value.hideTooltip ?? !1), C = b(() => o(e.isDark) ?? !1), w = b(() => Wh(n.value, o(e.enableAnimate))), T = b(() => Kh(o(e.animation))), E = b(() => qh(o(e.animationSplit))), ee = b(() => o(e.enableCaret)), D = b(() => Jh(o(e.caret))), te = b(() => o(e.parsedNodes) ?? []), ne = b(() => o(e.blocks) ?? []);
	function O(t) {
		let n = {
			...e,
			...t
		};
		fD(n), x(cD, n);
	}
	let re = {
		context: e,
		provideContext: O,
		injectContext: dD,
		mode: n,
		dir: r,
		controls: i,
		previewers: a,
		shikiOptions: s,
		mermaidOptions: c,
		katexOptions: l,
		hardenOptions: u,
		codeOptions: d,
		tableOptions: f,
		imageOptions: p,
		linkOptions: m,
		cdnOptions: h,
		hideTooltip: S,
		icons: g,
		nodeRenderers: _,
		uiComponents: v,
		isDark: C,
		enableAnimate: w,
		animation: T,
		animationSplit: E,
		enableCaret: ee,
		caret: D,
		parsedNodes: te,
		blocks: ne,
		get markdownParser() {
			return e.markdownParser;
		},
		get getContainer() {
			return e.getContainer || (() => void 0);
		},
		get beforeDownload() {
			return e.beforeDownload || (() => !0);
		},
		get onCopied() {
			return e.onCopied || (() => {});
		}
	};
	return lD.set(e, re), re;
}
function pD(e) {
	let t = b(() => o(e.controls) ?? !0);
	function n(e) {
		return uf(t.value, e);
	}
	function r(e) {
		return lf(t.value, e);
	}
	function i(e, n, r) {
		return pf(t.value, e, n, r);
	}
	return {
		isControlEnabled: n,
		getControlValue: r,
		resolveControls: i
	};
}
function mD(e, t) {
	let n = O(), r = b(() => o(t)), i = b(() => typeof o(e) == "boolean"), a = O(!1), c = b(() => i.value ? o(e) : a.value);
	function l() {
		a.value = Bp();
	}
	function u() {
		rm(qf(), {
			isDark: c.value,
			cssVariables: r.value
		});
	}
	let { stop: d } = fe(n, l, {
		attributes: !0,
		attributeFilter: ["class"],
		subtree: !1
	});
	return s(() => [c.value, r.value], () => u()), s(i, () => {
		i.value && (n.value = null);
	}), _(() => {
		tm({
			isDark: c.value,
			cssVariables: r.value
		}), i.value || (l(), n.value = Rp());
	}), {
		isDark: c,
		isDarkProvided: i,
		stop: d
	};
}
function hD(e) {
	let { immediate: t = !1, debounceDelay: n = 300, rootMargin: r = "300px", idleTimeout: i = 500 } = e, a = O(t), s = O(null), c = O(null), l = b(() => o(e.targetRef)), { request: u, cancel: d } = Uf(), f = () => {
		s.value !== null && (clearTimeout(s.value), s.value = null), c.value !== null && (d(c.value), c.value = null);
	}, p = (e) => {
		c.value = u((t) => {
			t.timeRemaining() > 0 || t.didTimeout ? (a.value = !0, e()) : c.value = u(() => {
				a.value = !0, e();
			}, i / 2);
		}, i);
	}, { stop: m } = pe(l, ([e]) => {
		a.value || t || (e?.isIntersecting ? (f(), s.value = window.setTimeout(() => {
			e.isIntersecting && !a.value && p(m);
		}, n)) : f());
	}, { rootMargin: r });
	return y(() => {
		f(), m();
	}), { shouldRender: a };
}
function gD(e) {
	let t = b(() => o(e.hideTooltip) ?? !1), n = b(() => o(e.trigger) ?? "hover"), r = b(() => o(e.placement) ?? "top"), i = b(() => o(e.delay) ?? [100, 100]), a = O(), c = O(), l = null, u = null, d = O(!1), p = O(null), m = O(null), h = O("absolute"), g = O(), v = null;
	async function y() {
		if (a.value && c.value && z()) try {
			let e = await _e(a.value, c.value, {
				placement: r.value,
				middleware: [
					ge(6),
					me(),
					ve({ padding: 5 })
				]
			});
			p.value = e.x, m.value = e.y, h.value = e.strategy;
		} catch {}
	}
	f(() => {
		v &&= (v(), null), a.value && c.value && z() && (v = he(a.value, c.value, y));
	}), s(r, () => {
		d.value && y();
	});
	let x = b(() => z() && a.value?.parentElement || null), S = () => {
		if (!z()) return e.getContainer?.() || "body";
		let t = e.getContainer?.() || x.value;
		return t instanceof HTMLElement && !Vp(t) ? "body" : t || "body";
	}, C = b(() => Gm({
		x: p.value,
		y: m.value,
		strategy: h.value
	}));
	function w() {
		ie();
		let { show: e } = Wm(i.value);
		l = window.setTimeout(() => {
			d.value = !0, y();
		}, e);
	}
	function T() {
		ie();
		let { hide: e } = Wm(i.value);
		u = window.setTimeout(() => {
			d.value = !1;
		}, e);
	}
	function E() {
		d.value = !d.value, y();
	}
	function ee() {
		t.value || n.value === "hover" && w();
	}
	function D() {
		n.value === "hover" && T();
	}
	function te() {
		n.value === "click" && E();
	}
	function ne(e) {
		if (!d.value) return;
		let t = e.target;
		Km(t, a.value, c.value) || (d.value = !1);
	}
	function re() {
		u &&= (clearTimeout(u), null);
	}
	function k() {
		let { hide: e } = Wm(i.value);
		n.value === "hover" && (u = window.setTimeout(() => {
			T();
		}, e));
	}
	function ie() {
		l &&= (clearTimeout(l), null), u &&= (clearTimeout(u), null);
	}
	return _(() => {
		g.value = S(), ue(Ip(), "click", ne);
	}), {
		referenceEl: a,
		floatingEl: c,
		open: d,
		appendTo: g,
		floatingStyle: C,
		show: w,
		hide: T,
		onMouseEnter: ee,
		onMouseLeave: D,
		onClick: te,
		onFloatingEnter: re,
		onFloatingLeave: k
	};
}
var _D = O(), vD = O(qd);
async function yD(e) {
	try {
		_D.value = await Bf(e), typeof e == "string" && (vD.value = Vf(e));
	} catch {
		_D.value = await Bf(qd), vD.value = qd;
	}
}
yD(qd);
function bD() {
	function e(e, t) {
		let n = If(_D.value, e);
		return n === e && t ? If(_D.value, t) : n;
	}
	return { t: e };
}
function xD(e) {
	let { mdastOptions: t, cdnOptions: n } = e ?? {}, r = b(() => o(e.markdown) ?? ""), i = t?.builtin?.micromark?.math !== !1, a = t?.singleDollarTextMath === !0, c = b(() => Ks(r.value, a)), l = O(!1), u = gE({ cdnOptions: () => n });
	async function d(e, t = {}) {
		return await u.renderToHtml(e, { config: t });
	}
	async function f() {
		l.value = await u.installed, l.value && await u.preload();
	}
	return s(() => c.value, (e) => {
		e && i && u.ensureCss();
	}, { immediate: !0 }), z() && (async () => {
		l.value = await u.installed;
	})(), {
		installed: l,
		render: d,
		preload: f,
		dispose: u.dispose,
		loadCdnKatexCss: u.ensureCss
	};
}
function SD(e) {
	let { language: t } = de(), n = O(), r = b(() => Hf(o(e), {
		htmlLanguage: n.value,
		navigatorLanguage: t.value
	}));
	function i() {
		return zp();
	}
	return _(() => {
		n.value = i();
	}), { locale: r };
}
function CD(e, t, n) {
	var r = n || {}, i = r.noTrailing, a = i !== void 0 && i, o = r.noLeading, s = o !== void 0 && o, c = r.debounceMode, l = c === void 0 ? void 0 : c, u, d = !1, f = 0;
	function p() {
		u && clearTimeout(u);
	}
	function m(e) {
		var t = (e || {}).upcomingOnly, n = t !== void 0 && t;
		p(), d = !n;
	}
	function h() {
		var n = [...arguments], r = this, i = Date.now() - f;
		if (d) return;
		function o() {
			f = Date.now(), t.apply(r, n);
		}
		function c() {
			u = void 0;
		}
		!s && l && !u && o(), p(), l === void 0 && i > e ? s ? (f = Date.now(), a || (u = setTimeout(l ? c : o, e))) : o() : a !== !0 && (u = setTimeout(l ? c : o, l === void 0 ? e - i : e));
	}
	return h.cancel = m, h;
}
function wD(...e) {
	return CD(...e);
}
function TD(e) {
	let { installed: t, render: n } = xD({ cdnOptions: e.cdnOptions }), r = O(Dh()), i = b(() => o(e.node)), a = b(() => o(e.katexOptions)?.config ?? {}), c = b(() => o(e.throttle) ?? 150), l = b(() => Eh({
		node: i.value,
		installed: t.value,
		renderFlag: r.value.renderFlag,
		renderingCode: r.value.renderingCode,
		errorMessage: r.value.errorMessage
	})), u = b(() => l.value.code), d = b(() => l.value.loading), f = b(() => l.value.isDisplayMode), p = b(() => l.value.error), m = b(() => r.value.html), h = b(() => r.value.errorMessage), g = wD(c, async () => {
		let e = await n(u.value, {
			...a,
			displayMode: f.value
		});
		r.value = Oh(r.value, u.value, e);
	});
	return s(() => [u.value, d.value], g, { immediate: !0 }), {
		html: m,
		error: p,
		errorMessage: h
	};
}
function ED(e) {
	let t = b(() => o(e.margin) ?? 0), n = O(), r = O(), i = O(), a = O(!1), s = O(!1), c = O(""), l = O(""), u = b(() => z() ? { opacity: +!s.value } : { opacity: 1 });
	function d() {
		let e = n.value;
		if (e) return Gp(e);
	}
	function f() {
		let e = n.value;
		if (!e || !r.value) return;
		let i = Xp({
			original: e,
			cloned: r.value,
			margin: t.value
		});
		c.value = i.initialTransform, l.value = i.targetTransform;
	}
	async function p() {
		let t = n.value;
		if (!t) return;
		let i = d();
		if (!i) return;
		if (Jp(t, !1), !Kp(i)) {
			Jp(t, !0);
			return;
		}
		r.value = i, s.value = !0, await te(), f(), r.value && Zp(r.value, c.value), r.value?.offsetHeight, await te(), a.value = !0, r.value && Qp(r.value, l.value), e.open?.();
		let o = () => {
			a.value = !1, r.value && (r.value.style.opacity = "0"), s.value = !1, i.removeEventListener("transitionend", o);
		};
		i.addEventListener("transitionend", o, { once: !0 });
	}
	async function m() {
		if (!r.value) {
			e.close?.();
			return;
		}
		if (await te(), s.value = !0, r.value && (r.value.style.opacity = "1"), await te(), !r.value) return;
		let t = n.value, o = i.value;
		if (!t || !o) return;
		let c = r.value, l = Yp(o);
		$p({
			cloned: c,
			zoomElement: o,
			currentTransform: l
		}), c.offsetHeight, await te(), a.value = !0, em({
			cloned: c,
			original: t,
			zoomElement: o,
			currentTransform: l
		}), c.addEventListener("transitionend", () => {
			let t = r.value;
			t && qp(t), r.value = void 0, n.value && Jp(n.value, !0), e.close?.(), a.value = !1, s.value = !1;
		}, { once: !0 });
	}
	return {
		isAnimating: a,
		elementStyle: u,
		elementRef: n,
		zoomElementRef: i,
		zoomIn: p,
		zoomOut: m
	};
}
function DD(e) {
	async function t() {
		try {
			let t = o(e?.shikiOptions)?.theme ?? ["github-light", "github-dark"], n = o(e?.isDark) ?? !1 ? t[1] : t[0], r = uE({
				cdnOptions: () => o(e?.cdnOptions),
				isDark: () => o(e?.isDark) ?? !1,
				theme: () => t,
				langs: () => o(e?.shikiOptions)?.langs ?? [],
				langAlias: () => o(e?.shikiOptions)?.langAlias ?? {},
				engine: () => o(e?.shikiOptions)?.engine,
				codeToTokenOptions: () => o(e?.shikiOptions)?.codeToTokenOptions
			}), [{ fromShikiTheme: i }, a] = await Promise.all([import("./dist-xiNFF57a.js"), r.getHighlighter()]);
			return i(a.getTheme(n ?? "github-light"));
		} catch {
			return null;
		}
	}
	let n = BE({
		renderer: () => o(e?.mermaidOptions)?.renderer,
		theme: () => o(e?.mermaidOptions)?.theme,
		beautifulTheme: () => o(e?.mermaidOptions)?.beautifulTheme,
		config: () => o(e?.mermaidOptions)?.config,
		beautifulConfig: () => o(e?.mermaidOptions)?.beautifulConfig,
		cdnOptions: () => o(e?.cdnOptions),
		isDark: () => o(e?.isDark) ?? !1,
		getThemeColors: t
	});
	async function r(e) {
		return await n.parse(e);
	}
	async function i(e) {
		return await n.render(e);
	}
	async function a(e, t, r, i) {
		try {
			await n.save(e, t, i);
		} catch (e) {
			r?.(e);
		}
	}
	let s = O(!1);
	async function c() {
		s.value = await n.installed, s.value && await n.preload();
	}
	return z() && (async () => {
		s.value = await n.installed;
	})(), {
		installed: s,
		getMermaid: n.load,
		parseMermaid: r,
		renderMermaid: i,
		saveMermaid: a,
		preload: c,
		dispose: n.dispose
	};
}
function OD(e, t = 8) {
	return e.scrollHeight - e.scrollTop - e.clientHeight < t;
}
function kD(e) {
	let t = O(!0);
	return ue(() => o(e.target), "scroll", () => {
		let n = o(e.target);
		n && (t.value = OD(n));
	}, { passive: !0 }), s(() => o(e.active), (e, n) => {
		(!e || e && !n) && (t.value = !0);
	}, { immediate: !0 }), s(() => [
		o(e.target),
		o(e.active),
		o(e.enabled),
		o(e.contentKey)
	], async () => {
		await te();
		let n = o(e.target);
		!n || !o(e.enabled) || !o(e.active) || !t.value || (n.scrollTop = n.scrollHeight);
	}, {
		flush: "post",
		immediate: !0
	}), { pinned: t };
}
function AD(e) {
	let t = b(() => o(e.hardenOptions) ?? Ud), n = b(() => o(e.loading) ?? !1), r = b(() => o(e.isImage) ?? !1), i = b(() => o(e.url) ?? ""), a = b(() => c(i.value)), s = b(() => a.value === null);
	function c(e) {
		return Nf(e, t.value, {
			isImage: r.value,
			loading: n.value
		});
	}
	return {
		hardenOptions: t,
		transformHardenUrl: c,
		transformedUrl: a,
		isHardenUrl: s
	};
}
function jD(e) {
	let t = O(!1), n = b(() => o(e?.lang) ?? "plaintext"), r = uE({
		lang: () => n.value,
		cdnOptions: () => o(e?.cdnOptions),
		isDark: () => o(e?.isDark) ?? !1,
		theme: () => o(e?.shikiOptions)?.theme ?? ["github-light", "github-dark"],
		langs: () => o(e?.shikiOptions)?.langs ?? [],
		langAlias: () => ({
			...Pd,
			...o(e?.shikiOptions)?.langAlias ?? {}
		}),
		engine: () => o(e?.shikiOptions)?.engine,
		codeToTokenOptions: () => o(e?.shikiOptions)?.codeToTokenOptions
	});
	async function i() {
		t.value = await r.installed, t.value && await r.preload();
	}
	return z() && (async () => {
		t.value = await r.installed;
	})(), {
		installed: t,
		getShiki: r.getShiki,
		getHighlighter: r.getHighlighter,
		codeToTokens: r.codeToTokens,
		preload: i,
		dispose: r.dispose
	};
}
var MD = /* @__PURE__ */ new WeakMap();
function ND(e) {
	let t = Rp();
	return [
		e.getAttribute("class"),
		e.getAttribute("style"),
		t === e ? null : t?.getAttribute("class"),
		t === e ? null : t?.getAttribute("style")
	].join("\0");
}
function PD(e) {
	let t = ND(e), n = MD.get(e);
	if (n?.signature === t) return n.variables;
	let r = lm(e);
	return MD.set(e, {
		signature: t,
		variables: r
	}), r;
}
function FD(e) {
	let t = O({}), n = b(() => cm(e.element));
	function r() {
		let e = n.value;
		t.value = e ? PD(e) : {};
	}
	f(r);
	let { stop: i } = fe(() => {
		let e = Rp();
		return n.value && e ? [n.value, e] : [];
	}, r, {
		attributes: !0,
		attributeFilter: ["style", "class"],
		subtree: !1
	});
	return {
		element: n,
		cssVariables: t,
		generateCSS: r,
		stop: i
	};
}
function ID(e) {
	let { dir: t } = uD();
	return b(() => yf(o(e), t.value));
}
function LD(e = {}) {
	let t = Cp(e), n = O(t.zoom), r = O(t.translateX), i = O(t.translateY), a = O(!1), o = O({
		x: 0,
		y: 0
	}), s = O(!1), c = O(null), l = b(() => Pp(C()));
	function u() {
		m(wp(C(), e));
	}
	function d() {
		m(Tp(C(), e));
	}
	function f() {
		m(Ep(e));
	}
	function p(t) {
		m(Dp(C(), t, e));
	}
	function m(e) {
		n.value = e.zoom, r.value = e.translateX, i.value = e.translateY;
	}
	function h(e) {
		s.value || (a.value = !0, o.value = fm(e, C()), mm(e));
	}
	function g(e) {
		if (!a.value || s.value) return;
		let t = pm(e, o.value);
		r.value = t.translateX, i.value = t.translateY;
	}
	function _() {
		a.value = !1;
	}
	function v(t, n) {
		let r = hm({
			event: t,
			element: n,
			state: C(),
			options: e
		});
		r && (t.preventDefault(), m(r));
	}
	function y(e, t) {
		if (e.touches.length === 2) {
			let n = gm({
				event: e,
				element: t,
				state: C()
			});
			if (!n) return;
			e.preventDefault(), s.value = !0, c.value = n;
		}
	}
	function x(t, n) {
		if (t.touches.length === 2 && c.value) {
			let r = _m({
				event: t,
				element: n,
				touchState: c.value,
				options: e
			});
			if (!r) return;
			t.preventDefault(), m(r);
		}
	}
	function S(e) {
		e.touches.length < 2 && (c.value = null, s.value = !1);
	}
	function C() {
		return {
			zoom: n.value,
			translateX: r.value,
			translateY: i.value
		};
	}
	function w(t) {
		typeof t.zoom == "number" && (n.value = Dp(C(), t.zoom, e).zoom), typeof t.translateX == "number" && (r.value = t.translateX), typeof t.translateY == "number" && (i.value = t.translateY);
	}
	return {
		zoom: n,
		translateX: r,
		translateY: i,
		isDragging: a,
		transformStyle: l,
		zoomIn: u,
		zoomOut: d,
		resetZoom: f,
		setZoom: p,
		startDrag: h,
		onDrag: g,
		stopDrag: _,
		handleWheel: v,
		getState: C,
		setState: w,
		handleTouchStart: y,
		handleTouchMove: x,
		handleTouchEnd: S
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/vue-stream-markdown@1.1.0+e0f0c7cd618ad628/node_modules/vue-stream-markdown/dist/rolldown-runtime-DK3Fl9T5.js
var RD = Object.defineProperty, zD = (e, t) => {
	let n = {};
	for (var r in e) RD(n, r, {
		get: e[r],
		enumerable: !0
	});
	return t || RD(n, Symbol.toStringTag, { value: "Module" }), n;
}, BD = /* @__PURE__ */ t({
	n: () => HD,
	t: () => UD
}), VD = C({
	name: "NodeList",
	inheritAttrs: !1,
	props: {
		markdownParser: Object,
		nodeRenderers: Object,
		nodes: {
			type: Array,
			default: () => []
		},
		nodeKey: String,
		blockIndex: {
			type: Number,
			default: 0
		},
		deep: {
			type: Number,
			required: !0
		},
		parentNode: Object,
		prevNode: Object,
		prevNodeType: String,
		nextNode: Object,
		nextNodeType: String,
		hideCaret: Boolean,
		blocks: Array
	},
	setup(e) {
		let t = uD(), n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Map();
		function o(e, t) {
			if (e || !t) return e;
			let n = a.get(t);
			return n || (n = { type: t }, a.set(t, n)), n;
		}
		function s(t, r, a) {
			let s = Rh({
				nodes: t,
				blocks: a.blocks,
				blockIndex: e.blockIndex,
				deep: r.deep,
				nodeKey: r.nodeKey,
				nodeRenderers: a.nodeRenderers,
				enableAnimate: a.enableAnimate,
				animation: a.animation
			});
			return s.items.map((t) => {
				let c = {
					markdownParser: a.markdownParser,
					nodeRenderers: a.nodeRenderers,
					deep: r.deep,
					node: t.node,
					parentNode: r.parentNode,
					prevNode: t.prevNode ?? (r.deep === e.deep ? o(e.prevNode, e.prevNodeType) : void 0),
					nextNode: t.nextNode ?? (r.deep === e.deep ? o(e.nextNode, e.nextNodeType) : void 0),
					nodeKey: t.key,
					hideCaret: e.hideCaret
				}, l = nD[t.node.type], u = !t.renderer && !!l, d = t.renderer ? i(t.renderer, {
					...c,
					key: t.key
				}) : l ? l(c, a.vnodeContext) : i(ee, { key: t.key });
				return t.shouldTransition && n.add(t.key), t.supportsTransition && a.renderedTransitionKeys.add(t.key), n.has(t.key) && (!u || r.deep === 0) ? i(ae, {
					key: t.key,
					name: t.shouldTransition ? s.transitionName : zd,
					appear: !0
				}, { default: () => d }) : d;
			});
		}
		return () => {
			let i, a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), c = {
				animatedTextKeys: r,
				animation: t.animation.value,
				animationSplit: t.animationSplit.value,
				caret: t.caret.value,
				direction: t.dir.value,
				enableAnimate: t.enableAnimate.value,
				enableCaret: t.enableCaret.value,
				renderedTextKeys: o,
				renderChildren: (e, t) => s(e, t, i)
			};
			i = {
				animation: c.animation,
				blocks: e.blocks ?? t.blocks.value,
				enableAnimate: c.enableAnimate,
				markdownParser: e.markdownParser ?? t.markdownParser,
				nodeRenderers: e.nodeRenderers ?? t.nodeRenderers.value,
				renderedTransitionKeys: a,
				vnodeContext: c
			};
			let l = s(e.nodes, {
				deep: e.deep,
				nodeKey: e.nodeKey,
				parentNode: e.parentNode
			}, i);
			for (let e of r) o.has(e) || r.delete(e);
			for (let e of n) a.has(e) || n.delete(e);
			return l.length === 0 ? null : l.length === 1 ? l[0] : l;
		};
	}
}), HD = zD({ default: () => UD }), UD = VD;
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/vue-stream-markdown@1.1.0+e0f0c7cd618ad628/node_modules/vue-stream-markdown/dist/index.js
async function WD(e, t = [], n = []) {
	let r = [];
	Object.entries(e).forEach(([e, i]) => {
		i && GD(i) && (t.length > 0 && !t.includes(e) || n.length > 0 && n.includes(e) || r.push(i.__asyncLoader()));
	}), await Promise.all(r);
}
function GD(e) {
	return typeof e == "object" && "__asyncLoader" in e;
}
var KD = ["dir"], qD = C({
	__name: "index",
	props: {
		controls: {
			type: null,
			required: !1,
			default: !0
		},
		previewers: {
			type: null,
			required: !1,
			default: !0
		},
		shikiOptions: {
			type: null,
			required: !1
		},
		mermaidOptions: {
			type: null,
			required: !1
		},
		katexOptions: {
			type: null,
			required: !1
		},
		hardenOptions: {
			type: null,
			required: !1
		},
		codeOptions: {
			type: null,
			required: !1
		},
		tableOptions: {
			type: Object,
			required: !1
		},
		imageOptions: {
			type: null,
			required: !1
		},
		linkOptions: {
			type: null,
			required: !1
		},
		uiOptions: {
			type: null,
			required: !1
		},
		cdnOptions: {
			type: Object,
			required: !1
		},
		isDark: {
			type: Boolean,
			required: !1,
			default: void 0
		},
		mode: {
			type: String,
			required: !1,
			default: "streaming"
		},
		dir: {
			type: String,
			required: !1
		},
		content: {
			type: String,
			required: !1,
			default: ""
		},
		nodeRenderers: {
			type: Object,
			required: !1,
			default: () => ({})
		},
		icons: {
			type: Object,
			required: !1,
			default: () => ({})
		},
		components: {
			type: Object,
			required: !1
		},
		preload: {
			type: null,
			required: !1
		},
		locale: {
			type: [String, Object],
			required: !1
		},
		enableAnimate: {
			type: Boolean,
			required: !1,
			default: void 0
		},
		animation: {
			type: null,
			required: !1,
			default: Id
		},
		animationSplit: {
			type: null,
			required: !1,
			default: Ld
		},
		animationDuration: {
			type: [Number, String],
			required: !1
		},
		caret: {
			type: null,
			required: !1
		},
		themeElement: {
			type: Function,
			required: !1
		},
		beforeDownload: {
			type: Function,
			required: !1
		},
		mdastOptions: {
			type: Object,
			required: !1
		},
		postnormalize: {
			type: Function,
			required: !1
		},
		postprocess: {
			type: Function,
			required: !1
		},
		normalize: {
			type: Function,
			required: !1
		},
		preprocess: {
			type: Function,
			required: !1
		},
		preprocessOptions: {
			type: Object,
			required: !1
		},
		preprocessSteps: {
			type: Object,
			required: !1
		},
		parseMarkdownIntoBlocks: {
			type: Function,
			required: !1
		}
	},
	emits: ["copied"],
	setup(e, { expose: t, emit: n }) {
		let i = e, a = n, o = [], { controls: c, previewers: l, mode: f, dir: p, content: m, isDark: v, locale: y, codeOptions: x, tableOptions: C, imageOptions: ee, linkOptions: D, katexOptions: te, hardenOptions: re, shikiOptions: k, mermaidOptions: ie, uiOptions: ae, cdnOptions: oe, animation: se, animationSplit: ce, caret: le } = d(i), { provideContext: ue } = uD(), { cssVariables: de, stop: fe } = FD({ element: i.themeElement }), { isDark: pe, stop: me } = mD(v, de), { locale: he } = SD(y), { preload: ge, dispose: _e } = jD({
			shikiOptions: k,
			cdnOptions: i.cdnOptions
		}), { preload: ve, dispose: ye } = DD({
			mermaidOptions: ie,
			cdnOptions: i.cdnOptions
		}), { preload: be, dispose: xe } = xD({
			markdown: m,
			mdastOptions: i.mdastOptions,
			cdnOptions: i.cdnOptions
		}), A = O(), { markdownParser: j, parse: Se, updateMode: Ce } = Hh({
			...i,
			mode: i.mode
		}), we = b(() => Wh(f.value, i.enableAnimate)), Te = b(() => Gh(f.value, i.caret)), Ee = b(() => (Ce(f.value), Uh(Se(i.content)))), M = b(() => Ee.value.blocks), N = b(() => Ee.value.parsedNodes), P = b(() => Ee.value.processedContent), De = b(() => {
			let e = [], t;
			return M.value.forEach((n, r) => {
				if (!n.children.length) return;
				let a = e.at(-1), o = n.children[0];
				if (a) {
					a.nextNodeType = o.type;
					let e = a.block.children.at(-1);
					i.nodeRenderers[e.type] && (a.nextNode = o);
				}
				e.push({
					block: n,
					index: r,
					prevNode: i.nodeRenderers[o.type] ? t : void 0,
					prevNodeType: t?.type
				}), t = n.children.at(-1);
			}), e;
		}), Oe = b(() => Yh(de.value, i.animationDuration)), ke = b(() => ({
			...rD,
			...i.nodeRenderers
		})), Ae = b(() => Xh(i.preload)), je = b(() => ({
			...sD,
			...i.icons
		})), Me = b(() => ({
			...iD,
			...i.components
		}));
		function Ne() {
			return A.value;
		}
		async function Pe() {
			let e = [
				ge(),
				ve(),
				be(),
				WD(je.value),
				WD(Me.value)
			];
			i.locale !== "en-US" && e.push(yD(he.value)), Ae.value.length && e.push(WD(ke.value, Ae.value)), await Promise.all(e);
		}
		return _(Pe), s(he, () => yD(he.value)), ue({
			controls: c,
			previewers: l,
			shikiOptions: k,
			mermaidOptions: ie,
			katexOptions: te,
			hardenOptions: re,
			codeOptions: x,
			tableOptions: C,
			imageOptions: ee,
			linkOptions: D,
			cdnOptions: oe,
			mode: f,
			dir: p,
			nodeRenderers: ke,
			icons: je,
			uiComponents: Me,
			uiOptions: ae,
			isDark: pe,
			enableAnimate: we,
			animation: se,
			animationSplit: ce,
			enableCaret: Te,
			caret: le,
			blocks: M,
			parsedNodes: N,
			markdownParser: j,
			getContainer: Ne,
			beforeDownload: i.beforeDownload,
			onCopied: (e) => {
				a("copied", e);
			}
		}), S(() => {
			_e(), ye(), xe(), fe(), me();
		}), t({
			getMarkdownParser: () => j,
			getParsedNodes: () => N.value,
			getProcessedContent: () => P.value
		}), (e, t) => (w(), h("div", {
			ref_key: "containerRef",
			ref: A,
			class: r(["stream-markdown", [u(pe) ? "dark" : "light"]]),
			dir: u(p) === "auto" ? void 0 : u(p),
			style: T(Oe.value)
		}, [(w(!0), h(E, null, g(De.value, ({ block: e, index: t, nextNode: n, nextNodeType: r, prevNode: i, prevNodeType: a }) => (w(), ne(UD, {
			key: t,
			blocks: o,
			nodes: e.children,
			"block-index": t,
			"node-key": `stream-markdown-block-${t}`,
			deep: 0,
			"prev-node": i,
			"prev-node-type": a,
			"next-node": n,
			"next-node-type": r
		}, null, 8, [
			"nodes",
			"block-index",
			"node-key",
			"prev-node",
			"prev-node-type",
			"next-node",
			"next-node-type"
		]))), 128))], 14, KD));
	}
}), JD = /* @__PURE__ */ new Map();
function YD(e, t = !1) {
	return C({
		inheritAttrs: !1,
		props: {
			open: Boolean,
			close: Function
		},
		emits: ["update:open", "cancel"],
		setup(n, { attrs: r, emit: a, slots: o }) {
			let c = Symbol(), { nextZIndex: l } = le(), u = O(0);
			return s(() => n.open, (e, r, i) => {
				if (!e) return;
				l(), u.value = l(), JD.set(c, u.value);
				let o = !1, s = (e) => {
					e.key !== "Escape" || e.isComposing || u.value !== Math.max(...JD.values()) || e.type === "keydown" && (o = !Array.from(document.querySelectorAll(".el-overlay, .el-drawer")).some((e) => e.getClientRects().length && Number(getComputedStyle(e).zIndex) > u.value), !o) || (e.stopImmediatePropagation(), e.type === "keyup" && o && (n.close ? n.close() : (t && a("cancel"), a("update:open", !1))));
				};
				window.addEventListener("keydown", s, !0), window.addEventListener("keyup", s, !0), i(() => {
					JD.delete(c), window.removeEventListener("keydown", s, !0), window.removeEventListener("keyup", s, !0);
				});
			}, { immediate: !0 }), () => i(e, {
				...r,
				open: n.open,
				close: n.close,
				zIndex: u.value,
				"onUpdate:open": (e) => a("update:open", e),
				onCancel: () => a("cancel")
			}, o);
		}
	});
}
var XD = {
	Alert: YD(iD.Alert, !0),
	Modal: YD(iD.Modal)
}, ZD = {
	key: 0,
	class: "imagePlaceholder",
	"aria-hidden": "true"
}, QD = {
	key: 0,
	class: "imageCaption"
}, $D = /* @__PURE__ */ new Map(), eO = /*#__PURE__*/ oe(/* @__PURE__ */ C({
	__name: "markdownImage",
	props: {
		image: {},
		directory: {}
	},
	setup(e) {
		let t = e, n = O(""), i = O(!1), a = O(""), o = O(!1), c = O(), l = b(() => JSON.stringify([t.directory, t.image.node.url])), d = b(() => /^(?:https?:)?\/\//i.test(t.image.node.url)), f = b(() => d.value || !!t.image.node.url && !/^(?:[a-z][a-z\d+.-]*:|[\\/]|#)/i.test(t.image.node.url)), p = b(() => f.value ? {
			...t.image.node,
			url: n.value,
			loading: !!t.image.node.loading || i.value
		} : t.image.node), { parsedNodes: g, provideContext: _, imageOptions: y } = uD(), x = b(() => !o.value && !a.value && !t.image.node.loading ? c.value : void 0), S = b(() => y.value?.caption === !1 ? "" : String(t.image.node.title ?? t.image.node.alt ?? ""));
		_({ parsedNodes: b(() => f.value ? [p.value] : g.value) });
		function C(e) {
			let t = e.target;
			t instanceof HTMLImageElement && t.dataset.streamMarkdown === "image" && t.getAttribute("src") === p.value.url && (o.value = !0, f.value && t.naturalWidth && t.naturalHeight && ($D.delete(l.value), $D.set(l.value, {
				width: t.naturalWidth,
				height: t.naturalHeight
			}), $D.size > 512 && $D.delete($D.keys().next().value)));
		}
		function E(e) {
			let t = e.target;
			t instanceof HTMLImageElement && t.dataset.streamMarkdown === "image" && t.getAttribute("src") === p.value.url && (c.value = void 0, $D.delete(l.value));
		}
		return s([
			() => t.directory,
			() => t.image.node.url,
			() => !!t.image.node.loading
		], async ([e, t, r], s, u) => {
			if (n.value = "", i.value = !1, a.value = "", o.value = !1, c.value = $D.get(l.value), !f.value || r) return;
			i.value = !0;
			let p = !1, m = () => {};
			u(() => {
				p = !0, m();
			});
			try {
				let r = be(e), i = d.value ? await r.importImage(t.startsWith("//") ? `https:${t}` : t) : void 0;
				if (p) return;
				let a = i?.path ?? decodeURIComponent(t.split(/[?#]/, 1)[0]), o = r.acquireUrl(a, i?.mimeType);
				m = o.release;
				let s = await o.url;
				p || (n.value = s);
			} catch (e) {
				p || (c.value = void 0, $D.delete(l.value), a.value = ce.isAxiosError(e) ? e.response?.data?.message || se("图片保存或读取失败") : e instanceof Error ? e.message : se("图片保存或读取失败"));
			} finally {
				p || (i.value = !1);
			}
		}, { immediate: !0 }), (t, n) => (w(), h("span", {
			class: r(["markdownImage", { imagePending: x.value }]),
			onLoadCapture: C,
			onErrorCapture: E
		}, [x.value ? (w(), h("figure", ZD, [m("span", {
			class: "imageDimensions",
			style: T({
				width: `${x.value.width}px`,
				aspectRatio: `${x.value.width} / ${x.value.height}`
			})
		}, null, 4), S.value ? (w(), h("figcaption", QD, D(S.value), 1)) : k("v-if", !0)])) : k("v-if", !0), a.value ? (w(), ne(re(u(iD).ErrorComponent), {
			key: 1,
			variant: "image",
			message: a.value
		}, null, 8, ["message"])) : (w(), ne(re(u(rD).image), v({
			key: l.value,
			class: "imageRenderer"
		}, e.image, { node: p.value }), null, 16, ["node"]))], 34));
	}
}), [["__scopeId", "data-v-d7a2c589"]]), tO = { class: "messageMarkdown" }, nO = /*@__PURE__*/ C({
	__name: "messageMarkdown",
	props: {
		content: {},
		streaming: {
			type: Boolean,
			default: !1
		},
		codeOptions: {},
		directory: {}
	},
	setup(e) {
		let t = (t) => i(eO, {
			image: { ...t },
			directory: e.directory
		}), n = b(() => ({
			link: m,
			...e.directory ? { image: t } : {}
		})), r = { theme: ["github-light", "github-dark"] }, a = { shiki: !1 }, { transformHardenUrl: o } = AD({}), s = (e) => [e], c = b(() => du(e.content)), l = new Nd({ mode: "static" }), d = (e) => /^ {0,3}\[(?!\^)[^\]\n]+\]:/.test(e) && l.markdownToAst(e).children.every((e) => e.type === "definition"), f = b(() => c.value.length > 1 ? c.value.filter(d).join("\n\n") : "");
		function m(n) {
			let r = n.node.url.replace(/^(https?:\/\/[^/?#（）]+:\d+)（[^（）]*）$/i, "$1"), a = o(r) !== null, s = e.streaming && n.markdownParser.hasLoadingNode([n.node]), c = i("a", {
				class: "messageLink",
				href: s || !a ? void 0 : r,
				title: n.node.title,
				target: "_blank",
				rel: "noreferrer",
				"data-stream-markdown": "link",
				"data-stream-markdown-loading": s
			}, i(aD, {
				...n,
				parentNode: n.node,
				nodes: n.node.children,
				deep: n.deep + 1
			}));
			if (!e.directory || !a) return c;
			let l;
			try {
				l = new URL(r.startsWith("//") ? `https:${r}` : r);
			} catch {
				return c;
			}
			return !/^https?:$/.test(l.protocol) || !/\.(?:png|jpe?g|webp|gif|avif|bmp)$/i.test(l.pathname) || !n.node.children.every((e) => e.type === "text") ? c : i("span", { class: "imageLink" }, [
				c,
				i("br"),
				t({
					...n,
					nodeKey: `${n.nodeKey}:image`,
					node: {
						type: "image",
						url: l.href,
						alt: se("网络图片"),
						loading: n.markdownParser.hasLoadingNode([n.node])
					}
				})
			]);
		}
		function _(e) {
			let t = /* @__PURE__ */ new Map();
			function n(e) {
				for (let r of e) r.type === "definition" && !t.has(r.identifier) && t.set(r.identifier, r), "children" in r && n(r.children);
			}
			function r(e) {
				for (let [n, i] of e.entries()) {
					if (i.type === "imageReference") {
						let r = t.get(i.identifier);
						r && (e[n] = {
							type: "image",
							alt: i.alt,
							title: r.title,
							url: r.url,
							loading: i.loading || r.loading
						});
					}
					"children" in i && r(i.children);
				}
			}
			return n(e.children), e = bd(e), r(e.children), e;
		}
		let v = b(() => {
			if (c.value.length < 2) return c.value;
			let e = [], t = "";
			for (let n of c.value) d(n) || (t && t.length + n.length > 8192 && (e.push(t), t = ""), t += n);
			return t && e.push(t), f.value ? e.map((e) => `${f.value}\n\n${e}`) : e;
		});
		return (t, i) => (w(), h("div", tO, [(w(!0), h(E, null, g(v.value, (t, i, o, c) => {
			let l = [
				t,
				e.streaming && i === v.value.length - 1,
				e.codeOptions,
				e.directory,
				u(ye)
			];
			if (c && c.el && c.key === i + "-" + !!f.value && p(c, l)) return c;
			let d = (w(), ne(u(qD), {
				key: i + "-" + !!f.value,
				class: "markdownChunk",
				content: t,
				mode: e.streaming && i === v.value.length - 1 ? "streaming" : "static",
				enableAnimate: !1,
				shikiOptions: r,
				codeOptions: e.codeOptions,
				cdnOptions: a,
				components: u(XD),
				nodeRenderers: n.value,
				postnormalize: _,
				parseMarkdownIntoBlocks: f.value ? s : void 0,
				locale: u(ye)
			}, null, 8, [
				"content",
				"mode",
				"codeOptions",
				"components",
				"nodeRenderers",
				"parseMarkdownIntoBlocks",
				"locale"
			]));
			return d.memo = l, d;
		}, i, 0), 128))]));
	}
}), rO = /* @__PURE__ */ t({ default: () => iO }), iO = /*#__PURE__*/ oe(nO, [["__scopeId", "data-v-d2eaa06c"]]);
//#endregion
export { qf as $, Xm as A, og as B, oh as C, Ih as Ct, ig as D, Rm as E, dh as F, tp as G, Qh as H, Ch as I, Ip as J, mh as K, Nh as L, ag as M, lh as N, wm as O, xh as P, Wp as Q, kh as R, wh as S, Up as St, km as T, Ph as Tt, Sm as U, eg as V, cg as W, df as X, Lp as Y, ah as Z, oD as _, bf as _t, DD as a, om as at, gD as b, Cf as bt, wD as c, Nm as ct, AD as d, th as dt, $h as et, TD as f, nh as ft, hD as g, Xf as gt, uD as h, yf as ht, zD as i, Hp as it, ih as j, Cm as k, jD as l, $m as lt, LD as m, Qm as mt, rO as n, zm as nt, ID as o, um as ot, VE as p, rh as pt, hh as q, UD as r, tg as rt, bD as s, vh as st, iO as t, np as tt, kD as u, eh as ut, ED as v, gh as vt, Im as w, Lh as wt, Fh as x, wf as xt, pD as y, _h as yt, sg as z };
