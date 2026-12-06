import { n as e } from "./rolldown-runtime-DArdT4gl.js";
import { B as t, Cn as n, L as r, On as i, Ut as a, ct as o, fn as s, gn as c, gt as l, it as u, jn as d, k as f, nn as p, tt as m, vn as h, xn as g } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { f as _ } from "./runtime-dom.esm-bundler-1XdSNyTz.js";
import { t as ee } from "./marked.esm-Bg-lDD9z.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@tiptap+core@3.31.3+ef29727eaaf819d3/node_modules/@tiptap/core/dist/rolldown-runtime-D7D4PA-g.js
var te = Object.defineProperty, v = (e, t) => {
	let n = {};
	for (var r in e) te(n, r, {
		get: e[r],
		enumerable: !0
	});
	return t || te(n, Symbol.toStringTag, { value: "Module" }), n;
};
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/orderedmap@2.1.1/node_modules/orderedmap/dist/index.js
function y(e) {
	this.content = e;
}
y.prototype = {
	constructor: y,
	find: function(e) {
		for (var t = 0; t < this.content.length; t += 2) if (this.content[t] === e) return t;
		return -1;
	},
	get: function(e) {
		var t = this.find(e);
		return t == -1 ? void 0 : this.content[t + 1];
	},
	update: function(e, t, n) {
		var r = n && n != e ? this.remove(n) : this, i = r.find(e), a = r.content.slice();
		return i == -1 ? a.push(n || e, t) : (a[i + 1] = t, n && (a[i] = n)), new y(a);
	},
	remove: function(e) {
		var t = this.find(e);
		if (t == -1) return this;
		var n = this.content.slice();
		return n.splice(t, 2), new y(n);
	},
	addToStart: function(e, t) {
		return new y([e, t].concat(this.remove(e).content));
	},
	addToEnd: function(e, t) {
		var n = this.remove(e).content.slice();
		return n.push(e, t), new y(n);
	},
	addBefore: function(e, t, n) {
		var r = this.remove(t), i = r.content.slice(), a = r.find(e);
		return i.splice(a == -1 ? i.length : a, 0, t, n), new y(i);
	},
	forEach: function(e) {
		for (var t = 0; t < this.content.length; t += 2) e(this.content[t], this.content[t + 1]);
	},
	prepend: function(e) {
		return e = y.from(e), e.size ? new y(e.content.concat(this.subtract(e).content)) : this;
	},
	append: function(e) {
		return e = y.from(e), e.size ? new y(this.subtract(e).content.concat(e.content)) : this;
	},
	subtract: function(e) {
		var t = this;
		e = y.from(e);
		for (var n = 0; n < e.content.length; n += 2) t = t.remove(e.content[n]);
		return t;
	},
	toObject: function() {
		var e = {};
		return this.forEach(function(t, n) {
			e[t] = n;
		}), e;
	},
	get size() {
		return this.content.length >> 1;
	}
}, y.from = function(e) {
	if (e instanceof y) return e;
	var t = [];
	if (e) for (var n in e) t.push(n, e[n]);
	return new y(t);
};
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/prosemirror-model@1.25.11/node_modules/prosemirror-model/dist/index.js
function ne(e, t, n) {
	for (let r = 0;; r++) {
		if (r == e.childCount || r == t.childCount) return e.childCount == t.childCount ? null : n;
		let i = e.child(r), a = t.child(r);
		if (i == a) {
			n += i.nodeSize;
			continue;
		}
		if (!i.sameMarkup(a)) return n;
		if (i.isText && i.text != a.text) {
			let e = i.text, t = a.text, r = 0;
			for (; e[r] == t[r]; r++) n++;
			return r && r < e.length && r < t.length && ae(e.charCodeAt(r - 1)) && ie(e.charCodeAt(r)) && n--, n;
		}
		if (i.content.size || a.content.size) {
			let e = ne(i.content, a.content, n + 1);
			if (e != null) return e;
		}
		n += i.nodeSize;
	}
}
function re(e, t, n, r) {
	for (let i = e.childCount, a = t.childCount;;) {
		if (i == 0 || a == 0) return i == a ? null : {
			a: n,
			b: r
		};
		let o = e.child(--i), s = t.child(--a), c = o.nodeSize;
		if (o == s) {
			n -= c, r -= c;
			continue;
		}
		if (!o.sameMarkup(s)) return {
			a: n,
			b: r
		};
		if (o.isText && o.text != s.text) {
			let e = o.text, t = s.text, i = e.length, a = t.length;
			for (; i > 0 && a > 0 && e[i - 1] == t[a - 1];) i--, a--, n--, r--;
			return i && a && i < e.length && ae(e.charCodeAt(i - 1)) && ie(e.charCodeAt(i)) && (n++, r++), {
				a: n,
				b: r
			};
		}
		if (o.content.size || s.content.size) {
			let e = re(o.content, s.content, n - 1, r - 1);
			if (e) return e;
		}
		n -= c, r -= c;
	}
}
function ie(e) {
	return e >= 56320 && e < 57344;
}
function ae(e) {
	return e >= 55296 && e < 56320;
}
var b = class e {
	constructor(e, t) {
		if (this.content = e, this.size = t || 0, t == null) for (let t = 0; t < e.length; t++) this.size += e[t].nodeSize;
	}
	nodesBetween(e, t, n, r = 0, i) {
		for (let a = 0, o = 0; o < t; a++) {
			let s = this.content[a], c = o + s.nodeSize;
			if (c > e && n(s, r + o, i || null, a) !== !1 && s.content.size) {
				let i = o + 1;
				s.nodesBetween(Math.max(0, e - i), Math.min(s.content.size, t - i), n, r + i);
			}
			o = c;
		}
	}
	descendants(e) {
		this.nodesBetween(0, this.size, e);
	}
	textBetween(e, t, n, r) {
		let i = "", a = !0;
		return this.nodesBetween(e, t, (o, s) => {
			let c = o.isText ? o.text.slice(Math.max(e, s) - s, t - s) : o.isLeaf ? r ? typeof r == "function" ? r(o) : r : o.type.spec.leafText ? o.type.spec.leafText(o) : "" : "";
			o.isBlock && (o.isLeaf && c || o.isTextblock) && n && (a ? a = !1 : i += n), i += c;
		}, 0), i;
	}
	append(t) {
		if (!t.size) return this;
		if (!this.size) return t;
		let n = this.lastChild, r = t.firstChild, i = this.content.slice(), a = 0;
		for (n.isText && n.sameMarkup(r) && (i[i.length - 1] = n.withText(n.text + r.text), a = 1); a < t.content.length; a++) i.push(t.content[a]);
		return new e(i, this.size + t.size);
	}
	cut(t, n = this.size) {
		if (t == 0 && n == this.size) return this;
		let r = [], i = 0;
		if (n > t) for (let e = 0, a = 0; a < n; e++) {
			let o = this.content[e], s = a + o.nodeSize;
			s > t && ((a < t || s > n) && (o = o.isText ? o.cut(Math.max(0, t - a), Math.min(o.text.length, n - a)) : o.cut(Math.max(0, t - a - 1), Math.min(o.content.size, n - a - 1))), r.push(o), i += o.nodeSize), a = s;
		}
		return new e(r, i);
	}
	cutByIndex(t, n) {
		return t == n ? e.empty : t == 0 && n == this.content.length ? this : new e(this.content.slice(t, n));
	}
	replaceChild(t, n) {
		let r = this.content[t];
		if (r == n) return this;
		let i = this.content.slice(), a = this.size + n.nodeSize - r.nodeSize;
		return i[t] = n, new e(i, a);
	}
	addToStart(t) {
		return new e([t].concat(this.content), this.size + t.nodeSize);
	}
	addToEnd(t) {
		return new e(this.content.concat(t), this.size + t.nodeSize);
	}
	eq(e) {
		if (this.content.length != e.content.length) return !1;
		for (let t = 0; t < this.content.length; t++) if (!this.content[t].eq(e.content[t])) return !1;
		return !0;
	}
	get firstChild() {
		return this.content.length ? this.content[0] : null;
	}
	get lastChild() {
		return this.content.length ? this.content[this.content.length - 1] : null;
	}
	get childCount() {
		return this.content.length;
	}
	child(e) {
		let t = this.content[e];
		if (!t) throw RangeError("Index " + e + " out of range for " + this);
		return t;
	}
	maybeChild(e) {
		return this.content[e] || null;
	}
	forEach(e) {
		for (let t = 0, n = 0; t < this.content.length; t++) {
			let r = this.content[t];
			e(r, n, t), n += r.nodeSize;
		}
	}
	findDiffStart(e, t = 0) {
		return ne(this, e, t);
	}
	findDiffEnd(e, t = this.size, n = e.size) {
		return re(this, e, t, n);
	}
	findIndex(e) {
		if (e == 0) return se(0, e);
		if (e == this.size) return se(this.content.length, e);
		if (e > this.size || e < 0) throw RangeError(`Position ${e} outside of fragment (${this})`);
		for (let t = 0, n = 0;; t++) {
			let r = this.child(t), i = n + r.nodeSize;
			if (i >= e) return i == e ? se(t + 1, i) : se(t, n);
			n = i;
		}
	}
	toString() {
		return "<" + this.toStringInner() + ">";
	}
	toStringInner() {
		return this.content.join(", ");
	}
	toJSON() {
		return this.content.length ? this.content.map((e) => e.toJSON()) : null;
	}
	static fromJSON(t, n) {
		if (!n) return e.empty;
		if (!Array.isArray(n)) throw RangeError("Invalid input for Fragment.fromJSON");
		return e.fromArray(n.map(t.nodeFromJSON));
	}
	static fromArray(t) {
		if (!t.length) return e.empty;
		let n, r = 0;
		for (let e = 0; e < t.length; e++) {
			let i = t[e];
			r += i.nodeSize, e && i.isText && t[e - 1].sameMarkup(i) ? (n ||= t.slice(0, e), n[n.length - 1] = i.withText(n[n.length - 1].text + i.text)) : n && n.push(i);
		}
		return new e(n || t, r);
	}
	static from(t) {
		if (!t) return e.empty;
		if (t instanceof e) return t;
		if (Array.isArray(t)) return this.fromArray(t);
		if (t.attrs) return new e([t], t.nodeSize);
		throw RangeError("Can not convert " + t + " to a Fragment" + (t.nodesBetween ? " (looks like multiple versions of prosemirror-model were loaded)" : ""));
	}
};
b.empty = new b([], 0);
var oe = {
	index: 0,
	offset: 0
};
function se(e, t) {
	return oe.index = e, oe.offset = t, oe;
}
function ce(e, t) {
	if (e === t) return !0;
	if (!(e && typeof e == "object") || !(t && typeof t == "object")) return !1;
	let n = Array.isArray(e);
	if (Array.isArray(t) != n) return !1;
	if (n) {
		if (e.length != t.length) return !1;
		for (let n = 0; n < e.length; n++) if (!ce(e[n], t[n])) return !1;
	} else {
		for (let n in e) if (!(n in t) || !ce(e[n], t[n])) return !1;
		for (let n in t) if (!(n in e)) return !1;
	}
	return !0;
}
var x = class e {
	constructor(e, t) {
		this.type = e, this.attrs = t;
	}
	addToSet(e) {
		let t, n = !1;
		for (let r = 0; r < e.length; r++) {
			let i = e[r];
			if (this.eq(i)) return e;
			if (this.type.excludes(i.type)) t ||= e.slice(0, r);
			else if (i.type.excludes(this.type)) return e;
			else !n && i.type.rank > this.type.rank && (t ||= e.slice(0, r), t.push(this), n = !0), t && t.push(i);
		}
		return t ||= e.slice(), n || t.push(this), t;
	}
	removeFromSet(e) {
		for (let t = 0; t < e.length; t++) if (this.eq(e[t])) return e.slice(0, t).concat(e.slice(t + 1));
		return e;
	}
	isInSet(e) {
		for (let t = 0; t < e.length; t++) if (this.eq(e[t])) return !0;
		return !1;
	}
	eq(e) {
		return this == e || this.type == e.type && ce(this.attrs, e.attrs);
	}
	toJSON() {
		let e = { type: this.type.name };
		for (let t in this.attrs) {
			e.attrs = this.attrs;
			break;
		}
		return e;
	}
	static fromJSON(e, t) {
		if (!t) throw RangeError("Invalid input for Mark.fromJSON");
		let n = e.marks[t.type];
		if (!n) throw RangeError(`There is no mark type ${t.type} in this schema`);
		let r = n.create(t.attrs);
		return n.checkAttrs(r.attrs), r;
	}
	static sameSet(e, t) {
		if (e == t) return !0;
		if (e.length != t.length) return !1;
		for (let n = 0; n < e.length; n++) if (!e[n].eq(t[n])) return !1;
		return !0;
	}
	static setFrom(t) {
		if (!t || Array.isArray(t) && t.length == 0) return e.none;
		if (t instanceof e) return [t];
		let n = t.slice();
		return n.sort((e, t) => e.type.rank - t.type.rank), n;
	}
};
x.none = [];
var le = class extends Error {}, S = class e {
	constructor(e, t, n) {
		this.content = e, this.openStart = t, this.openEnd = n;
	}
	get size() {
		return this.content.size - this.openStart - this.openEnd;
	}
	insertAt(t, n) {
		let r = de(this.content, t + this.openStart, n, this.openStart + 1, this.openEnd + 1);
		return r && new e(r, this.openStart, this.openEnd);
	}
	removeBetween(t, n) {
		return new e(ue(this.content, t + this.openStart, n + this.openStart), this.openStart, this.openEnd);
	}
	eq(e) {
		return this.content.eq(e.content) && this.openStart == e.openStart && this.openEnd == e.openEnd;
	}
	toString() {
		return this.content + "(" + this.openStart + "," + this.openEnd + ")";
	}
	toJSON() {
		if (!this.content.size) return null;
		let e = { content: this.content.toJSON() };
		return this.openStart > 0 && (e.openStart = this.openStart), this.openEnd > 0 && (e.openEnd = this.openEnd), e;
	}
	static fromJSON(t, n) {
		if (!n) return e.empty;
		let r = n.openStart || 0, i = n.openEnd || 0;
		if (typeof r != "number" || typeof i != "number") throw RangeError("Invalid input for Slice.fromJSON");
		return new e(b.fromJSON(t, n.content), r, i);
	}
	static maxOpen(t, n = !0) {
		let r = 0, i = 0;
		for (let e = t.firstChild; e && !e.isLeaf && (n || !e.type.spec.isolating); e = e.firstChild) r++;
		for (let e = t.lastChild; e && !e.isLeaf && (n || !e.type.spec.isolating); e = e.lastChild) i++;
		return new e(t, r, i);
	}
};
S.empty = new S(b.empty, 0, 0);
function ue(e, t, n) {
	let { index: r, offset: i } = e.findIndex(t), a = e.maybeChild(r), { index: o, offset: s } = e.findIndex(n);
	if (i == t || a.isText) {
		if (s != n && !e.child(o).isText) throw RangeError("Removing non-flat range");
		return e.cut(0, t).append(e.cut(n));
	}
	if (r != o) throw RangeError("Removing non-flat range");
	return e.replaceChild(r, a.copy(ue(a.content, t - i - 1, n - i - 1)));
}
function de(e, t, n, r, i, a) {
	let { index: o, offset: s } = e.findIndex(t), c = e.maybeChild(o);
	if (s == t || c.isText) return a && r <= 0 && i <= 0 && !a.canReplace(o, o, n) ? null : e.cut(0, t).append(n).append(e.cut(t));
	let l = de(c.content, t - s - 1, n, o == 0 ? r - 1 : 0, o == e.childCount - 1 ? i - 1 : 0, c);
	return l && e.replaceChild(o, c.copy(l));
}
function fe(e, t, n) {
	if (n.openStart > e.depth) throw new le("Inserted content deeper than insertion position");
	if (e.depth - n.openStart != t.depth - n.openEnd) throw new le("Inconsistent open depths");
	return pe(e, t, n, 0);
}
function pe(e, t, n, r) {
	let i = e.index(r), a = e.node(r);
	if (i == t.index(r) && r < e.depth - n.openStart) {
		let o = pe(e, t, n, r + 1);
		return a.copy(a.content.replaceChild(i, o));
	}
	if (!n.content.size) return _e(a, ye(e, t, r));
	if (!n.openStart && !n.openEnd && e.depth == r && t.depth == r) {
		let r = e.parent, i = r.content;
		return _e(r, i.cut(0, e.parentOffset).append(n.content).append(i.cut(t.parentOffset)));
	}
	{
		let { start: i, end: o } = be(n, e);
		return _e(a, ve(e, i, o, t, r));
	}
}
function me(e, t) {
	if (!t.type.compatibleContent(e.type)) throw new le("Cannot join " + t.type.name + " onto " + e.type.name);
}
function he(e, t, n) {
	let r = e.node(n);
	return me(r, t.node(n)), r;
}
function ge(e, t) {
	let n = t.length - 1;
	n >= 0 && e.isText && e.sameMarkup(t[n]) ? t[n] = e.withText(t[n].text + e.text) : t.push(e);
}
function C(e, t, n, r) {
	let i = (t || e).node(n), a = 0, o = t ? t.index(n) : i.childCount;
	e && (a = e.index(n), e.depth > n ? a++ : e.textOffset && (ge(e.nodeAfter, r), a++));
	for (let e = a; e < o; e++) ge(i.child(e), r);
	t && t.depth == n && t.textOffset && ge(t.nodeBefore, r);
}
function _e(e, t) {
	if (!e.type.validContent(t)) throw new le("Invalid content for node " + e.type.name);
	return e.copy(t);
}
function ve(e, t, n, r, i) {
	let a = e.depth > i && he(e, t, i + 1), o = r.depth > i && he(n, r, i + 1), s = [];
	return C(null, e, i, s), a && o && t.index(i) == n.index(i) ? (me(a, o), ge(_e(a, ve(e, t, n, r, i + 1)), s)) : (a && ge(_e(a, ye(e, t, i + 1)), s), C(t, n, i, s), o && ge(_e(o, ye(n, r, i + 1)), s)), C(r, null, i, s), new b(s);
}
function ye(e, t, n) {
	let r = [];
	return C(null, e, n, r), e.depth > n && ge(_e(he(e, t, n + 1), ye(e, t, n + 1)), r), C(t, null, n, r), new b(r);
}
function be(e, t) {
	let n = t.depth - e.openStart, r = t.node(n).copy(e.content);
	for (let e = n - 1; e >= 0; e--) r = t.node(e).copy(b.from(r));
	return {
		start: r.resolveNoCache(e.openStart + n),
		end: r.resolveNoCache(r.content.size - e.openEnd - n)
	};
}
var xe = class e {
	constructor(e, t, n) {
		this.pos = e, this.path = t, this.parentOffset = n, this.depth = t.length / 3 - 1;
	}
	resolveDepth(e) {
		return e == null ? this.depth : e < 0 ? this.depth + e : e;
	}
	get parent() {
		return this.node(this.depth);
	}
	get doc() {
		return this.node(0);
	}
	node(e) {
		return this.path[this.resolveDepth(e) * 3];
	}
	index(e) {
		return this.path[this.resolveDepth(e) * 3 + 1];
	}
	indexAfter(e) {
		return e = this.resolveDepth(e), this.index(e) + (e == this.depth && !this.textOffset ? 0 : 1);
	}
	start(e) {
		return e = this.resolveDepth(e), e == 0 ? 0 : this.path[e * 3 - 1] + 1;
	}
	end(e) {
		return e = this.resolveDepth(e), this.start(e) + this.node(e).content.size;
	}
	before(e) {
		if (e = this.resolveDepth(e), !e) throw RangeError("There is no position before the top-level node");
		return e == this.depth + 1 ? this.pos : this.path[e * 3 - 1];
	}
	after(e) {
		if (e = this.resolveDepth(e), !e) throw RangeError("There is no position after the top-level node");
		return e == this.depth + 1 ? this.pos : this.path[e * 3 - 1] + this.path[e * 3].nodeSize;
	}
	get textOffset() {
		return this.pos - this.path[this.path.length - 1];
	}
	get nodeAfter() {
		let e = this.parent, t = this.index(this.depth);
		if (t == e.childCount) return null;
		let n = this.pos - this.path[this.path.length - 1], r = e.child(t);
		return n ? e.child(t).cut(n) : r;
	}
	get nodeBefore() {
		let e = this.index(this.depth), t = this.pos - this.path[this.path.length - 1];
		return t ? this.parent.child(e).cut(0, t) : e == 0 ? null : this.parent.child(e - 1);
	}
	posAtIndex(e, t) {
		t = this.resolveDepth(t);
		let n = this.path[t * 3], r = t == 0 ? 0 : this.path[t * 3 - 1] + 1;
		for (let t = 0; t < e; t++) r += n.child(t).nodeSize;
		return r;
	}
	marks() {
		let e = this.parent, t = this.index();
		if (e.content.size == 0) return x.none;
		if (this.textOffset) return e.child(t).marks;
		let n = e.maybeChild(t - 1), r = e.maybeChild(t);
		if (!n) {
			let e = n;
			n = r, r = e;
		}
		let i = n.marks;
		for (var a = 0; a < i.length; a++) i[a].type.spec.inclusive === !1 && (!r || !i[a].isInSet(r.marks)) && (i = i[a--].removeFromSet(i));
		return i;
	}
	marksAcross(e) {
		let t = this.parent.maybeChild(this.index());
		if (!t || !t.isInline) return null;
		let n = t.marks, r = e.parent.maybeChild(e.index());
		for (var i = 0; i < n.length; i++) n[i].type.spec.inclusive === !1 && (!r || !n[i].isInSet(r.marks)) && (n = n[i--].removeFromSet(n));
		return n;
	}
	sharedDepth(e) {
		for (let t = this.depth; t > 0; t--) if (this.start(t) <= e && this.end(t) >= e) return t;
		return 0;
	}
	blockRange(e = this, t) {
		if (e.pos < this.pos) return e.blockRange(this);
		for (let n = this.depth - (this.parent.inlineContent || this.pos == e.pos ? 1 : 0); n >= 0; n--) if (e.pos <= this.end(n) && (!t || t(this.node(n)))) return new Te(this, e, n);
		return null;
	}
	sameParent(e) {
		return this.pos - this.parentOffset == e.pos - e.parentOffset;
	}
	max(e) {
		return e.pos > this.pos ? e : this;
	}
	min(e) {
		return e.pos < this.pos ? e : this;
	}
	toString() {
		let e = "";
		for (let t = 1; t <= this.depth; t++) e += (e ? "/" : "") + this.node(t).type.name + "_" + this.index(t - 1);
		return e + ":" + this.parentOffset;
	}
	static resolve(t, n) {
		if (!(n >= 0 && n <= t.content.size)) throw RangeError("Position " + n + " out of range");
		let r = [], i = 0, a = n;
		for (let e = t;;) {
			let { index: t, offset: n } = e.content.findIndex(a), o = a - n;
			if (r.push(e, t, i + n), !o || (e = e.child(t), e.isText)) break;
			a = o - 1, i += n + 1;
		}
		return new e(n, r, a);
	}
	static resolveCached(t, n) {
		let r = we.get(t);
		if (r) for (let e = 0; e < r.elts.length; e++) {
			let t = r.elts[e];
			if (t.pos == n) return t;
		}
		else we.set(t, r = new Se());
		let i = r.elts[r.i] = e.resolve(t, n);
		return r.i = (r.i + 1) % Ce, i;
	}
}, Se = class {
	constructor() {
		this.elts = [], this.i = 0;
	}
}, Ce = 12, we = /* @__PURE__ */ new WeakMap(), Te = class {
	constructor(e, t, n) {
		this.$from = e, this.$to = t, this.depth = n;
	}
	get start() {
		return this.$from.before(this.depth + 1);
	}
	get end() {
		return this.$to.after(this.depth + 1);
	}
	get parent() {
		return this.$from.node(this.depth);
	}
	get startIndex() {
		return this.$from.index(this.depth);
	}
	get endIndex() {
		return this.$to.indexAfter(this.depth);
	}
}, w = Object.create(null), Ee = class e {
	constructor(e, t, n, r = x.none) {
		this.type = e, this.attrs = t, this.marks = r, this.content = n || b.empty;
	}
	get children() {
		return this.content.content;
	}
	get nodeSize() {
		return this.isLeaf ? 1 : 2 + this.content.size;
	}
	get childCount() {
		return this.content.childCount;
	}
	child(e) {
		return this.content.child(e);
	}
	maybeChild(e) {
		return this.content.maybeChild(e);
	}
	forEach(e) {
		this.content.forEach(e);
	}
	nodesBetween(e, t, n, r = 0) {
		this.content.nodesBetween(e, t, n, r, this);
	}
	descendants(e) {
		this.nodesBetween(0, this.content.size, e);
	}
	get textContent() {
		return this.isLeaf && this.type.spec.leafText ? this.type.spec.leafText(this) : this.textBetween(0, this.content.size, "");
	}
	textBetween(e, t, n, r) {
		return this.content.textBetween(e, t, n, r);
	}
	get firstChild() {
		return this.content.firstChild;
	}
	get lastChild() {
		return this.content.lastChild;
	}
	eq(e) {
		return this == e || this.sameMarkup(e) && this.content.eq(e.content);
	}
	sameMarkup(e) {
		return this.hasMarkup(e.type, e.attrs, e.marks);
	}
	hasMarkup(e, t, n) {
		return this.type == e && ce(this.attrs, t || e.defaultAttrs || w) && x.sameSet(this.marks, n || x.none);
	}
	copy(t = null) {
		return t == this.content ? this : new e(this.type, this.attrs, t, this.marks);
	}
	mark(t) {
		return t == this.marks ? this : new e(this.type, this.attrs, this.content, t);
	}
	cut(e, t = this.content.size) {
		return e == 0 && t == this.content.size ? this : this.copy(this.content.cut(e, t));
	}
	slice(e, t = this.content.size, n = !1) {
		if (e == t) return S.empty;
		let r = this.resolve(e), i = this.resolve(t), a = n ? 0 : r.sharedDepth(t), o = r.start(a);
		return new S(r.node(a).content.cut(r.pos - o, i.pos - o), r.depth - a, i.depth - a);
	}
	replace(e, t, n) {
		return fe(this.resolve(e), this.resolve(t), n);
	}
	nodeAt(e) {
		for (let t = this;;) {
			let { index: n, offset: r } = t.content.findIndex(e);
			if (t = t.maybeChild(n), !t) return null;
			if (r == e || t.isText) return t;
			e -= r + 1;
		}
	}
	childAfter(e) {
		let { index: t, offset: n } = this.content.findIndex(e);
		return {
			node: this.content.maybeChild(t),
			index: t,
			offset: n
		};
	}
	childBefore(e) {
		if (e == 0) return {
			node: null,
			index: 0,
			offset: 0
		};
		let { index: t, offset: n } = this.content.findIndex(e);
		if (n < e) return {
			node: this.content.child(t),
			index: t,
			offset: n
		};
		let r = this.content.child(t - 1);
		return {
			node: r,
			index: t - 1,
			offset: n - r.nodeSize
		};
	}
	resolve(e) {
		return xe.resolveCached(this, e);
	}
	resolveNoCache(e) {
		return xe.resolve(this, e);
	}
	rangeHasMark(e, t, n) {
		let r = !1;
		return t > e && this.nodesBetween(e, t, (e) => (n.isInSet(e.marks) && (r = !0), !r)), r;
	}
	get isBlock() {
		return this.type.isBlock;
	}
	get isTextblock() {
		return this.type.isTextblock;
	}
	get inlineContent() {
		return this.type.inlineContent;
	}
	get isInline() {
		return this.type.isInline;
	}
	get isText() {
		return this.type.isText;
	}
	get isLeaf() {
		return this.type.isLeaf;
	}
	get isAtom() {
		return this.type.isAtom;
	}
	toString() {
		if (this.type.spec.toDebugString) return this.type.spec.toDebugString(this);
		let e = this.type.name;
		return this.content.size && (e += "(" + this.content.toStringInner() + ")"), De(this.marks, e);
	}
	contentMatchAt(e) {
		let t = this.type.contentMatch.matchFragment(this.content, 0, e);
		if (!t) throw Error("Called contentMatchAt on a node with invalid content");
		return t;
	}
	canReplace(e, t, n = b.empty, r = 0, i = n.childCount) {
		let a = this.contentMatchAt(e).matchFragment(n, r, i), o = a && a.matchFragment(this.content, t);
		if (!o || !o.validEnd) return !1;
		for (let e = r; e < i; e++) if (!this.type.allowsMarks(n.child(e).marks)) return !1;
		return !0;
	}
	canReplaceWith(e, t, n, r) {
		if (r && !this.type.allowsMarks(r)) return !1;
		let i = this.contentMatchAt(e).matchType(n), a = i && i.matchFragment(this.content, t);
		return a ? a.validEnd : !1;
	}
	canAppend(e) {
		return e.content.size ? this.canReplace(this.childCount, this.childCount, e.content) : this.type.compatibleContent(e.type);
	}
	check() {
		this.type.checkContent(this.content), this.type.checkAttrs(this.attrs);
		let e = x.none;
		for (let t = 0; t < this.marks.length; t++) {
			let n = this.marks[t];
			n.type.checkAttrs(n.attrs), e = n.addToSet(e);
		}
		if (!x.sameSet(e, this.marks)) throw RangeError(`Invalid collection of marks for node ${this.type.name}: ${this.marks.map((e) => e.type.name)}`);
		this.content.forEach((e) => e.check());
	}
	toJSON() {
		let e = { type: this.type.name };
		for (let t in this.attrs) {
			e.attrs = this.attrs;
			break;
		}
		return this.content.size && (e.content = this.content.toJSON()), this.marks.length && (e.marks = this.marks.map((e) => e.toJSON())), e;
	}
	static fromJSON(e, t) {
		if (!t) throw RangeError("Invalid input for Node.fromJSON");
		let n;
		if (t.marks) {
			if (!Array.isArray(t.marks)) throw RangeError("Invalid mark data for Node.fromJSON");
			n = t.marks.map(e.markFromJSON);
		}
		if (t.type == "text") {
			if (typeof t.text != "string") throw RangeError("Invalid text node in JSON");
			return e.text(t.text, n);
		}
		let r = b.fromJSON(e, t.content), i = e.nodeType(t.type).create(t.attrs, r, n);
		return i.type.checkAttrs(i.attrs), i;
	}
};
Ee.prototype.text = void 0;
var T = class e extends Ee {
	constructor(e, t, n, r) {
		if (super(e, t, null, r), !n) throw RangeError("Empty text nodes are not allowed");
		this.text = n;
	}
	toString() {
		return this.type.spec.toDebugString ? this.type.spec.toDebugString(this) : De(this.marks, JSON.stringify(this.text));
	}
	get textContent() {
		return this.text;
	}
	textBetween(e, t) {
		return this.text.slice(e, t);
	}
	get nodeSize() {
		return this.text.length;
	}
	mark(t) {
		return t == this.marks ? this : new e(this.type, this.attrs, this.text, t);
	}
	withText(t) {
		return t == this.text ? this : new e(this.type, this.attrs, t, this.marks);
	}
	cut(e = 0, t = this.text.length) {
		return e == 0 && t == this.text.length ? this : this.withText(this.text.slice(e, t));
	}
	eq(e) {
		return this.sameMarkup(e) && this.text == e.text;
	}
	toJSON() {
		let e = super.toJSON();
		return e.text = this.text, e;
	}
};
function De(e, t) {
	for (let n = e.length - 1; n >= 0; n--) t = e[n].type.name + "(" + t + ")";
	return t;
}
var Oe = class e {
	constructor(e) {
		this.validEnd = e, this.next = [], this.wrapCache = [];
	}
	static parse(t, n) {
		let r = new ke(t, n);
		if (r.next == null) return e.empty;
		let i = Ae(r);
		r.next && r.err("Unexpected trailing text");
		let a = Be(Le(i));
		return Ve(a, r), a;
	}
	matchType(e) {
		for (let t = 0; t < this.next.length; t++) if (this.next[t].type == e) return this.next[t].next;
		return null;
	}
	matchFragment(e, t = 0, n = e.childCount) {
		let r = this;
		for (let i = t; r && i < n; i++) r = r.matchType(e.child(i).type);
		return r;
	}
	get inlineContent() {
		return this.next.length != 0 && this.next[0].type.isInline;
	}
	get defaultType() {
		for (let e = 0; e < this.next.length; e++) {
			let { type: t } = this.next[e];
			if (!(t.isText || t.hasRequiredAttrs())) return t;
		}
		return null;
	}
	compatible(e) {
		for (let t = 0; t < this.next.length; t++) for (let n = 0; n < e.next.length; n++) if (this.next[t].type == e.next[n].type) return !0;
		return !1;
	}
	fillBefore(e, t = !1, n = 0) {
		let r = [this];
		function i(a, o) {
			let s = a.matchFragment(e, n);
			if (s && (!t || s.validEnd)) return b.from(o.map((e) => e.createAndFill()));
			for (let e = 0; e < a.next.length; e++) {
				let { type: t, next: n } = a.next[e];
				if (!(t.isText || t.hasRequiredAttrs()) && r.indexOf(n) == -1) {
					r.push(n);
					let e = i(n, o.concat(t));
					if (e) return e;
				}
			}
			return null;
		}
		return i(this, []);
	}
	findWrapping(e) {
		for (let t = 0; t < this.wrapCache.length; t += 2) if (this.wrapCache[t] == e) return this.wrapCache[t + 1];
		let t = this.computeWrapping(e);
		return this.wrapCache.push(e, t), t;
	}
	computeWrapping(e) {
		let t = Object.create(null), n = [{
			match: this,
			type: null,
			via: null
		}];
		for (; n.length;) {
			let r = n.shift(), i = r.match;
			if (i.matchType(e)) {
				let e = [];
				for (let t = r; t.type; t = t.via) e.push(t.type);
				return e.reverse();
			}
			for (let e = 0; e < i.next.length; e++) {
				let { type: a, next: o } = i.next[e];
				!a.isLeaf && !a.hasRequiredAttrs() && !(a.name in t) && (!r.type || o.validEnd) && (n.push({
					match: a.contentMatch,
					type: a,
					via: r
				}), t[a.name] = !0);
			}
		}
		return null;
	}
	get edgeCount() {
		return this.next.length;
	}
	edge(e) {
		if (e >= this.next.length) throw RangeError(`There's no ${e}th edge in this content match`);
		return this.next[e];
	}
	toString() {
		let e = [];
		function t(n) {
			e.push(n);
			for (let r = 0; r < n.next.length; r++) e.indexOf(n.next[r].next) == -1 && t(n.next[r].next);
		}
		return t(this), e.map((t, n) => {
			let r = n + (t.validEnd ? "*" : " ") + " ";
			for (let n = 0; n < t.next.length; n++) r += (n ? ", " : "") + t.next[n].type.name + "->" + e.indexOf(t.next[n].next);
			return r;
		}).join("\n");
	}
};
Oe.empty = new Oe(!0);
var ke = class {
	constructor(e, t) {
		this.string = e, this.nodeTypes = t, this.inline = null, this.pos = 0, this.tokens = e.split(/\s*(?=\b|\W|$)/), this.tokens[this.tokens.length - 1] == "" && this.tokens.pop(), this.tokens[0] == "" && this.tokens.shift();
	}
	get next() {
		return this.tokens[this.pos];
	}
	eat(e) {
		return this.next == e && (this.pos++ || !0);
	}
	err(e) {
		throw SyntaxError(e + " (in content expression '" + this.string + "')");
	}
};
function Ae(e) {
	let t = [];
	do
		t.push(je(e));
	while (e.eat("|"));
	return t.length == 1 ? t[0] : {
		type: "choice",
		exprs: t
	};
}
function je(e) {
	let t = [];
	do
		t.push(Me(e));
	while (e.next && e.next != ")" && e.next != "|");
	return t.length == 1 ? t[0] : {
		type: "seq",
		exprs: t
	};
}
function Me(e) {
	let t = Ie(e);
	for (;;) if (e.eat("+")) t = {
		type: "plus",
		expr: t
	};
	else if (e.eat("*")) t = {
		type: "star",
		expr: t
	};
	else if (e.eat("?")) t = {
		type: "opt",
		expr: t
	};
	else if (e.eat("{")) t = Pe(e, t);
	else break;
	return t;
}
function Ne(e) {
	/\D/.test(e.next) && e.err("Expected number, got '" + e.next + "'");
	let t = Number(e.next);
	return e.pos++, t;
}
function Pe(e, t) {
	let n = Ne(e), r = n;
	return e.eat(",") && (r = e.next == "}" ? -1 : Ne(e)), e.eat("}") || e.err("Unclosed braced range"), {
		type: "range",
		min: n,
		max: r,
		expr: t
	};
}
function Fe(e, t) {
	let n = e.nodeTypes, r = n[t];
	if (r) return [r];
	let i = [];
	for (let e in n) {
		let r = n[e];
		r.isInGroup(t) && i.push(r);
	}
	return i.length == 0 && e.err("No node type or group '" + t + "' found"), i;
}
function Ie(e) {
	if (e.eat("(")) {
		let t = Ae(e);
		return e.eat(")") || e.err("Missing closing paren"), t;
	}
	if (/\W/.test(e.next)) e.err("Unexpected token '" + e.next + "'");
	else {
		let t = Fe(e, e.next).map((t) => (e.inline == null ? e.inline = t.isInline : e.inline != t.isInline && e.err("Mixing inline and block content"), {
			type: "name",
			value: t
		}));
		return e.pos++, t.length == 1 ? t[0] : {
			type: "choice",
			exprs: t
		};
	}
}
function Le(e) {
	let t = [[]];
	return i(a(e, 0), n()), t;
	function n() {
		return t.push([]) - 1;
	}
	function r(e, n, r) {
		let i = {
			term: r,
			to: n
		};
		return t[e].push(i), i;
	}
	function i(e, t) {
		e.forEach((e) => e.to = t);
	}
	function a(e, t) {
		if (e.type == "choice") return e.exprs.reduce((e, n) => e.concat(a(n, t)), []);
		if (e.type == "seq") for (let r = 0;; r++) {
			let o = a(e.exprs[r], t);
			if (r == e.exprs.length - 1) return o;
			i(o, t = n());
		}
		else if (e.type == "star") {
			let o = n();
			return r(t, o), i(a(e.expr, o), o), [r(o)];
		} else if (e.type == "plus") {
			let o = n();
			return i(a(e.expr, t), o), i(a(e.expr, o), o), [r(o)];
		} else if (e.type == "opt") return [r(t)].concat(a(e.expr, t));
		else if (e.type == "range") {
			let o = t;
			for (let t = 0; t < e.min; t++) {
				let t = n();
				i(a(e.expr, o), t), o = t;
			}
			if (e.max == -1) i(a(e.expr, o), o);
			else for (let t = e.min; t < e.max; t++) {
				let t = n();
				r(o, t), i(a(e.expr, o), t), o = t;
			}
			return [r(o)];
		} else if (e.type == "name") return [r(t, void 0, e.value)];
		else throw Error("Unknown expr type");
	}
}
function Re(e, t) {
	return t - e;
}
function ze(e, t) {
	let n = [];
	return r(t), n.sort(Re);
	function r(t) {
		let i = e[t];
		if (i.length == 1 && !i[0].term) return r(i[0].to);
		n.push(t);
		for (let e = 0; e < i.length; e++) {
			let { term: t, to: a } = i[e];
			!t && n.indexOf(a) == -1 && r(a);
		}
	}
}
function Be(e) {
	let t = Object.create(null);
	return n(ze(e, 0));
	function n(r) {
		let i = [];
		r.forEach((t) => {
			e[t].forEach(({ term: t, to: n }) => {
				if (!t) return;
				let r;
				for (let e = 0; e < i.length; e++) i[e][0] == t && (r = i[e][1]);
				ze(e, n).forEach((e) => {
					r || i.push([t, r = []]), r.indexOf(e) == -1 && r.push(e);
				});
			});
		});
		let a = t[r.join(",")] = new Oe(r.indexOf(e.length - 1) > -1);
		for (let e = 0; e < i.length; e++) {
			let r = i[e][1].sort(Re);
			a.next.push({
				type: i[e][0],
				next: t[r.join(",")] || n(r)
			});
		}
		return a;
	}
}
function Ve(e, t) {
	for (let n = 0, r = [e]; n < r.length; n++) {
		let e = r[n], i = !e.validEnd, a = [];
		for (let t = 0; t < e.next.length; t++) {
			let { type: n, next: o } = e.next[t];
			a.push(n.name), i && !(n.isText || n.hasRequiredAttrs()) && (i = !1), r.indexOf(o) == -1 && r.push(o);
		}
		i && t.err("Only non-generatable nodes (" + a.join(", ") + ") in a required position (see https://prosemirror.net/docs/guide/#generatable)");
	}
}
function He(e) {
	let t = Object.create(null);
	for (let n in e) {
		let r = e[n];
		if (!r.hasDefault) return null;
		t[n] = r.default;
	}
	return t;
}
function Ue(e, t) {
	let n = Object.create(null);
	for (let r in e) {
		let i = t && t[r];
		if (i === void 0) {
			let t = e[r];
			if (t.hasDefault) i = t.default;
			else throw RangeError("No value supplied for attribute " + r);
		}
		n[r] = i;
	}
	return n;
}
function We(e, t, n, r) {
	for (let i in t) if (!(i in e)) throw RangeError(`Unsupported attribute ${i} for ${n} of type ${r}`);
	for (let n in e) e[n].validate && e[n].validate(t[n]);
}
function Ge(e, t) {
	let n = Object.create(null);
	if (t) for (let r in t) n[r] = new Je(e, r, t[r]);
	return n;
}
var Ke = class e {
	constructor(e, t, n) {
		this.name = e, this.schema = t, this.spec = n, this.markSet = null, this.groups = n.group ? n.group.split(" ") : [], this.attrs = Ge(e, n.attrs), this.defaultAttrs = He(this.attrs), this.contentMatch = null, this.inlineContent = null, this.isBlock = !(n.inline || e == "text"), this.isText = e == "text";
	}
	get isInline() {
		return !this.isBlock;
	}
	get isTextblock() {
		return this.isBlock && this.inlineContent;
	}
	get isLeaf() {
		return this.contentMatch == Oe.empty;
	}
	get isAtom() {
		return this.isLeaf || !!this.spec.atom;
	}
	isInGroup(e) {
		return this.groups.indexOf(e) > -1;
	}
	get whitespace() {
		return this.spec.whitespace || (this.spec.code ? "pre" : "normal");
	}
	hasRequiredAttrs() {
		for (let e in this.attrs) if (this.attrs[e].isRequired) return !0;
		return !1;
	}
	compatibleContent(e) {
		return this == e || this.contentMatch.compatible(e.contentMatch);
	}
	computeAttrs(e) {
		return !e && this.defaultAttrs ? this.defaultAttrs : Ue(this.attrs, e);
	}
	create(e = null, t, n) {
		if (this.isText) throw Error("NodeType.create can't construct text nodes");
		return new Ee(this, this.computeAttrs(e), b.from(t), x.setFrom(n));
	}
	createChecked(e = null, t, n) {
		return t = b.from(t), this.checkContent(t), new Ee(this, this.computeAttrs(e), t, x.setFrom(n));
	}
	createAndFill(e = null, t, n) {
		if (e = this.computeAttrs(e), t = b.from(t), t.size) {
			let e = this.contentMatch.fillBefore(t);
			if (!e) return null;
			t = e.append(t);
		}
		let r = this.contentMatch.matchFragment(t), i = r && r.fillBefore(b.empty, !0);
		return i ? new Ee(this, e, t.append(i), x.setFrom(n)) : null;
	}
	validContent(e) {
		let t = this.contentMatch.matchFragment(e);
		if (!t || !t.validEnd) return !1;
		for (let t = 0; t < e.childCount; t++) if (!this.allowsMarks(e.child(t).marks)) return !1;
		return !0;
	}
	checkContent(e) {
		if (!this.validContent(e)) throw RangeError(`Invalid content for node ${this.name}: ${e.toString().slice(0, 50)}`);
	}
	checkAttrs(e) {
		We(this.attrs, e, "node", this.name);
	}
	allowsMarkType(e) {
		return this.markSet == null || this.markSet.indexOf(e) > -1;
	}
	allowsMarks(e) {
		if (this.markSet == null) return !0;
		for (let t = 0; t < e.length; t++) if (!this.allowsMarkType(e[t].type)) return !1;
		return !0;
	}
	allowedMarks(e) {
		if (this.markSet == null) return e;
		let t;
		for (let n = 0; n < e.length; n++) this.allowsMarkType(e[n].type) ? t && t.push(e[n]) : t ||= e.slice(0, n);
		return t ? t.length ? t : x.none : e;
	}
	static compile(t, n) {
		let r = Object.create(null);
		t.forEach((t, i) => r[t] = new e(t, n, i));
		let i = n.spec.topNode || "doc";
		if (!r[i]) throw RangeError("Schema is missing its top node type ('" + i + "')");
		if (!r.text) throw RangeError("Every schema needs a 'text' type");
		for (let e in r.text.attrs) throw RangeError("The text node type should not have attributes");
		return r;
	}
};
function qe(e, t, n) {
	let r = n.split("|");
	return (n) => {
		let i = n === null ? "null" : typeof n;
		if (r.indexOf(i) < 0) throw RangeError(`Expected value of type ${r} for attribute ${t} on type ${e}, got ${i}`);
	};
}
var Je = class {
	constructor(e, t, n) {
		this.hasDefault = Object.prototype.hasOwnProperty.call(n, "default"), this.default = n.default, this.validate = typeof n.validate == "string" ? qe(e, t, n.validate) : n.validate;
	}
	get isRequired() {
		return !this.hasDefault;
	}
}, Ye = class e {
	constructor(e, t, n, r) {
		this.name = e, this.rank = t, this.schema = n, this.spec = r, this.attrs = Ge(e, r.attrs), this.excluded = null;
		let i = He(this.attrs);
		this.instance = i ? new x(this, i) : null;
	}
	create(e = null) {
		return !e && this.instance ? this.instance : new x(this, Ue(this.attrs, e));
	}
	static compile(t, n) {
		let r = Object.create(null), i = 0;
		return t.forEach((t, a) => r[t] = new e(t, i++, n, a)), r;
	}
	removeFromSet(e) {
		for (var t = 0; t < e.length; t++) e[t].type == this && (e = e.slice(0, t).concat(e.slice(t + 1)), t--);
		return e;
	}
	isInSet(e) {
		for (let t = 0; t < e.length; t++) if (e[t].type == this) return e[t];
	}
	checkAttrs(e) {
		We(this.attrs, e, "mark", this.name);
	}
	excludes(e) {
		return this.excluded.indexOf(e) > -1;
	}
}, Xe = class {
	constructor(e) {
		this.linebreakReplacement = null, this.cached = Object.create(null);
		let t = this.spec = {};
		for (let n in e) t[n] = e[n];
		t.nodes = y.from(e.nodes), t.marks = y.from(e.marks || {}), this.nodes = Ke.compile(this.spec.nodes, this), this.marks = Ye.compile(this.spec.marks, this);
		let n = Object.create(null);
		for (let e in this.nodes) {
			if (e in this.marks) throw RangeError(e + " can not be both a node and a mark");
			let t = this.nodes[e], r = t.spec.content || "", i = t.spec.marks;
			if (t.contentMatch = n[r] || (n[r] = Oe.parse(r, this.nodes)), t.inlineContent = t.contentMatch.inlineContent, t.spec.linebreakReplacement) {
				if (this.linebreakReplacement) throw RangeError("Multiple linebreak nodes defined");
				if (!t.isInline || !t.isLeaf) throw RangeError("Linebreak replacement nodes must be inline leaf nodes");
				this.linebreakReplacement = t;
			}
			t.markSet = i == "_" ? null : i ? Ze(this, i.split(" ")) : i == "" || !t.inlineContent ? [] : null;
		}
		for (let e in this.marks) {
			let t = this.marks[e], n = t.spec.excludes;
			t.excluded = n == null ? [t] : n == "" ? [] : Ze(this, n.split(" "));
		}
		this.nodeFromJSON = (e) => Ee.fromJSON(this, e), this.markFromJSON = (e) => x.fromJSON(this, e), this.topNodeType = this.nodes[this.spec.topNode || "doc"], this.cached.wrappings = Object.create(null);
	}
	node(e, t = null, n, r) {
		if (typeof e == "string") e = this.nodeType(e);
		else if (!(e instanceof Ke)) throw RangeError("Invalid node type: " + e);
		else if (e.schema != this) throw RangeError("Node type from different schema used (" + e.name + ")");
		return e.createChecked(t, n, r);
	}
	text(e, t) {
		let n = this.nodes.text;
		return new T(n, n.defaultAttrs, e, x.setFrom(t));
	}
	mark(e, t) {
		return typeof e == "string" && (e = this.marks[e]), e.create(t);
	}
	nodeType(e) {
		let t = this.nodes[e];
		if (!t) throw RangeError("Unknown node type: " + e);
		return t;
	}
};
function Ze(e, t) {
	let n = [];
	for (let r = 0; r < t.length; r++) {
		let i = t[r], a = e.marks[i], o = a;
		if (a) n.push(a);
		else for (let t in e.marks) {
			let r = e.marks[t];
			(i == "_" || r.spec.group && r.spec.group.split(" ").indexOf(i) > -1) && n.push(o = r);
		}
		if (!o) throw SyntaxError("Unknown mark type: '" + t[r] + "'");
	}
	return n;
}
function Qe(e) {
	return e.tag != null;
}
function $e(e) {
	return e.style != null;
}
var et = class e {
	constructor(e, t) {
		this.schema = e, this.rules = t, this.tags = [], this.styles = [];
		let n = this.matchedStyles = [];
		t.forEach((e) => {
			if (Qe(e)) this.tags.push(e);
			else if ($e(e)) {
				let t = /[^=]*/.exec(e.style)[0];
				n.indexOf(t) < 0 && n.push(t), this.styles.push(e);
			}
		}), this.normalizeLists = !this.tags.some((t) => {
			if (!/^(ul|ol)\b/.test(t.tag) || !t.node) return !1;
			let n = e.nodes[t.node];
			return n.contentMatch.matchType(n);
		});
	}
	parse(e, t = {}) {
		let n = new lt(this, t, !1);
		return n.addAll(e, x.none, t.from, t.to), n.finish();
	}
	parseSlice(e, t = {}) {
		let n = new lt(this, t, !0);
		return n.addAll(e, x.none, t.from, t.to), S.maxOpen(n.finish());
	}
	matchTag(e, t, n) {
		for (let r = n ? this.tags.indexOf(n) + 1 : 0; r < this.tags.length; r++) {
			let n = this.tags[r];
			if (dt(e, n.tag) && (n.namespace === void 0 || e.namespaceURI == n.namespace) && (!n.context || t.matchesContext(n.context))) {
				if (n.getAttrs) {
					let t = n.getAttrs(e);
					if (t === !1) continue;
					n.attrs = t || void 0;
				}
				return n;
			}
		}
	}
	matchStyle(e, t, n, r) {
		for (let i = r ? this.styles.indexOf(r) + 1 : 0; i < this.styles.length; i++) {
			let r = this.styles[i], a = r.style;
			if (!(a.indexOf(e) != 0 || r.context && !n.matchesContext(r.context) || a.length > e.length && (a.charCodeAt(e.length) != 61 || a.slice(e.length + 1) != t))) {
				if (r.getAttrs) {
					let e = r.getAttrs(t);
					if (e === !1) continue;
					r.attrs = e || void 0;
				}
				return r;
			}
		}
	}
	static schemaRules(e) {
		let t = [];
		function n(e) {
			let n = e.priority == null ? 50 : e.priority, r = 0;
			for (; r < t.length; r++) {
				let e = t[r];
				if ((e.priority == null ? 50 : e.priority) < n) break;
			}
			t.splice(r, 0, e);
		}
		for (let t in e.marks) {
			let r = e.marks[t].spec.parseDOM;
			r && r.forEach((e) => {
				n(e = ft(e)), e.mark || e.ignore || e.clearMark || (e.mark = t);
			});
		}
		for (let t in e.nodes) {
			let r = e.nodes[t].spec.parseDOM;
			r && r.forEach((e) => {
				n(e = ft(e)), e.node || e.ignore || e.mark || (e.node = t);
			});
		}
		return t;
	}
	static fromSchema(t) {
		return t.cached.domParser || (t.cached.domParser = new e(t, e.schemaRules(t)));
	}
}, tt = {
	address: !0,
	article: !0,
	aside: !0,
	blockquote: !0,
	body: !0,
	canvas: !0,
	dd: !0,
	div: !0,
	dl: !0,
	fieldset: !0,
	figcaption: !0,
	figure: !0,
	footer: !0,
	form: !0,
	h1: !0,
	h2: !0,
	h3: !0,
	h4: !0,
	h5: !0,
	h6: !0,
	header: !0,
	hgroup: !0,
	hr: !0,
	li: !0,
	noscript: !0,
	ol: !0,
	output: !0,
	p: !0,
	pre: !0,
	section: !0,
	table: !0,
	tfoot: !0,
	ul: !0
}, nt = {
	head: !0,
	noscript: !0,
	object: !0,
	script: !0,
	style: !0,
	title: !0
}, rt = {
	ol: !0,
	ul: !0
}, it = 1, at = 2, ot = 4;
function st(e, t, n) {
	return t == null ? e && e.whitespace == "pre" ? 3 : n & -5 : (t ? it : 0) | (t === "full" ? at : 0);
}
var ct = class {
	constructor(e, t, n, r, i, a) {
		this.type = e, this.attrs = t, this.marks = n, this.solid = r, this.options = a, this.content = [], this.activeMarks = x.none, this.match = i || (a & ot ? null : e.contentMatch);
	}
	findWrapping(e) {
		if (!this.match) {
			if (!this.type) return [];
			let t = this.type.contentMatch.fillBefore(b.from(e));
			if (t) this.match = this.type.contentMatch.matchFragment(t);
			else {
				let t = this.type.contentMatch, n;
				return (n = t.findWrapping(e.type)) ? (this.match = t, n) : null;
			}
		}
		return this.match.findWrapping(e.type);
	}
	finish(e) {
		if (!(this.options & it)) {
			let e = this.content[this.content.length - 1], t;
			if (e && e.isText && (t = /[ \t\r\n\u000c]+$/.exec(e.text))) {
				let n = e;
				e.text.length == t[0].length ? this.content.pop() : this.content[this.content.length - 1] = n.withText(n.text.slice(0, n.text.length - t[0].length));
			}
		}
		let t = b.from(this.content);
		return !e && this.match && (t = t.append(this.match.fillBefore(b.empty, !0))), this.type ? this.type.create(this.attrs, t, this.marks) : t;
	}
	inlineContext(e) {
		return this.type ? this.type.inlineContent : this.content.length ? this.content[0].isInline : e.parentNode && !tt.hasOwnProperty(e.parentNode.nodeName.toLowerCase());
	}
}, lt = class {
	constructor(e, t, n) {
		this.parser = e, this.options = t, this.isOpen = n, this.open = 0, this.localPreserveWS = !1;
		let r = t.topNode, i, a = st(null, t.preserveWhitespace, 0) | (n ? ot : 0);
		i = r ? new ct(r.type, r.attrs, x.none, !0, t.topMatch || r.type.contentMatch, a) : n ? new ct(null, null, x.none, !0, null, a) : new ct(e.schema.topNodeType, null, x.none, !0, null, a), this.nodes = [i], this.find = t.findPositions, this.needsBlock = !1;
	}
	get top() {
		return this.nodes[this.open];
	}
	addDOM(e, t) {
		e.nodeType == 3 ? this.addTextNode(e, t) : e.nodeType == 1 && this.addElement(e, t);
	}
	addTextNode(e, t) {
		let n = e.nodeValue, r = this.top, i = r.options & at ? "full" : this.localPreserveWS || (r.options & it) > 0, { schema: a } = this.parser;
		if (i === "full" || r.inlineContext(e) || /[^ \t\r\n\u000c]/.test(n)) {
			if (!i) {
				if (n = n.replace(/[ \t\r\n\u000c]+/g, " "), /^[ \t\r\n\u000c]/.test(n) && this.open == this.nodes.length - 1) {
					let t = r.content[r.content.length - 1], i = e.previousSibling;
					(!t || i && i.nodeName == "BR" || t.isText && /[ \t\r\n\u000c]$/.test(t.text)) && (n = n.slice(1));
				}
			} else if (i === "full") n = n.replace(/\r\n?/g, "\n");
			else if (a.linebreakReplacement && /[\r\n]/.test(n) && this.top.findWrapping(a.linebreakReplacement.create())) {
				let e = n.split(/\r?\n|\r/);
				for (let n = 0; n < e.length; n++) n && this.insertNode(a.linebreakReplacement.create(), t, !0), e[n] && this.insertNode(a.text(e[n]), t, !/\S/.test(e[n]));
				n = "";
			} else n = n.replace(/\r?\n|\r/g, " ");
			n && this.insertNode(a.text(n), t, !/\S/.test(n)), this.findInText(e);
		} else this.findInside(e);
	}
	addElement(e, t, n) {
		let r = this.localPreserveWS, i = this.top;
		(e.tagName == "PRE" || /pre/.test(e.style && e.style.whiteSpace)) && (this.localPreserveWS = !0);
		let a = e.nodeName.toLowerCase(), o;
		rt.hasOwnProperty(a) && this.parser.normalizeLists && ut(e);
		let s = this.options.ruleFromNode && this.options.ruleFromNode(e) || (o = this.parser.matchTag(e, this, n));
		out: if (s ? s.ignore : nt.hasOwnProperty(a)) this.findInside(e), this.ignoreFallback(e, t);
		else if (!s || s.skip || s.closeParent) {
			s && s.closeParent ? this.open = Math.max(0, this.open - 1) : s && s.skip.nodeType && (e = s.skip);
			let n, r = this.needsBlock;
			if (tt.hasOwnProperty(a)) i.content.length && i.content[0].isInline && this.open && (this.open--, i = this.top), n = !0, i.type || (this.needsBlock = !0);
			else if (!e.firstChild) {
				this.leafFallback(e, t);
				break out;
			}
			let o = s && s.skip ? t : this.readStyles(e, t);
			o && this.addAll(e, o), n && this.sync(i), this.needsBlock = r;
		} else {
			let n = this.readStyles(e, t);
			n && this.addElementByRule(e, s, n, s.consuming === !1 ? o : void 0);
		}
		this.localPreserveWS = r;
	}
	leafFallback(e, t) {
		e.nodeName == "BR" && this.top.type && this.top.type.inlineContent && this.addTextNode(e.ownerDocument.createTextNode("\n"), t);
	}
	ignoreFallback(e, t) {
		e.nodeName == "BR" && (!this.top.type || !this.top.type.inlineContent) && this.findPlace(this.parser.schema.text("-"), t, !0);
	}
	readStyles(e, t) {
		let n = e.style;
		if (n && n.length) for (let e = 0; e < this.parser.matchedStyles.length; e++) {
			let r = this.parser.matchedStyles[e], i = n.getPropertyValue(r);
			if (i) for (let e;;) {
				let n = this.parser.matchStyle(r, i, this, e);
				if (!n) break;
				if (n.ignore) return null;
				if (t = n.clearMark ? t.filter((e) => !n.clearMark(e)) : t.concat(this.parser.schema.marks[n.mark].create(n.attrs)), n.consuming === !1) e = n;
				else break;
			}
		}
		return t;
	}
	addElementByRule(e, t, n, r) {
		let i, a;
		if (t.node) {
			if (a = this.parser.schema.nodes[t.node], a.isLeaf) this.insertNode(a.create(t.attrs), n, e.nodeName == "BR") || this.leafFallback(e, n);
			else {
				let e = this.enter(a, t.attrs || null, n, t.preserveWhitespace);
				e && (i = !0, n = e);
			}
		} else {
			let e = this.parser.schema.marks[t.mark];
			n = n.concat(e.create(t.attrs));
		}
		let o = this.top;
		if (a && a.isLeaf) this.findInside(e);
		else if (r) this.addElement(e, n, r);
		else if (t.getContent) this.findInside(e), t.getContent(e, this.parser.schema).forEach((e) => this.insertNode(e, n, !1));
		else {
			let r = e;
			typeof t.contentElement == "string" ? r = e.querySelector(t.contentElement) : typeof t.contentElement == "function" ? r = t.contentElement(e) : t.contentElement && (r = t.contentElement), this.findAround(e, r, !0), this.addAll(r, n), this.findAround(e, r, !1);
		}
		i && this.sync(o) && this.open--;
	}
	addAll(e, t, n, r) {
		let i = n || 0;
		for (let a = n ? e.childNodes[n] : e.firstChild, o = r == null ? null : e.childNodes[r]; a != o; a = a.nextSibling, ++i) this.findAtPoint(e, i), this.addDOM(a, t);
		this.findAtPoint(e, i);
	}
	findPlace(e, t, n) {
		let r, i;
		for (let t = this.open, a = 0; t >= 0; t--) {
			let o = this.nodes[t], s = o.findWrapping(e);
			if (s && (!r || r.length > s.length + a) && (r = s, i = o, !s.length)) break;
			if (o.solid) {
				if (n) break;
				a += 2;
			}
		}
		if (!r) return null;
		this.sync(i);
		for (let e = 0; e < r.length; e++) t = this.enterInner(r[e], null, t, !1);
		return t;
	}
	insertNode(e, t, n) {
		if (e.isInline && this.needsBlock && !this.top.type) {
			let e = this.textblockFromContext();
			e && (t = this.enterInner(e, null, t));
		}
		let r = this.findPlace(e, t, n);
		if (r) {
			this.closeExtra();
			let t = this.top;
			t.match &&= t.match.matchType(e.type);
			let n = x.none;
			for (let i of r.concat(e.marks)) (t.type ? t.type.allowsMarkType(i.type) : pt(i.type, e.type)) && (n = i.addToSet(n));
			return t.content.push(e.mark(n)), !0;
		}
		return !1;
	}
	enter(e, t, n, r) {
		let i = this.findPlace(e.create(t), n, !1);
		return i &&= this.enterInner(e, t, n, !0, r), i;
	}
	enterInner(e, t, n, r = !1, i) {
		this.closeExtra();
		let a = this.top;
		a.match = a.match && a.match.matchType(e);
		let o = st(e, i, a.options);
		a.options & ot && a.content.length == 0 && (o |= ot);
		let s = x.none;
		return n = n.filter((t) => !(a.type ? a.type.allowsMarkType(t.type) : pt(t.type, e)) || (s = t.addToSet(s), !1)), this.nodes.push(new ct(e, t, s, r, null, o)), this.open++, n;
	}
	closeExtra(e = !1) {
		let t = this.nodes.length - 1;
		if (t > this.open) {
			for (; t > this.open; t--) this.nodes[t - 1].content.push(this.nodes[t].finish(e));
			this.nodes.length = this.open + 1;
		}
	}
	finish() {
		return this.open = 0, this.closeExtra(this.isOpen), this.nodes[0].finish(!!(this.isOpen || this.options.topOpen));
	}
	sync(e) {
		for (let t = this.open; t >= 0; t--) if (this.nodes[t] == e) return this.open = t, !0;
		else this.localPreserveWS && (this.nodes[t].options |= it);
		return !1;
	}
	get currentPos() {
		this.closeExtra();
		let e = 0;
		for (let t = this.open; t >= 0; t--) {
			let n = this.nodes[t].content;
			for (let t = n.length - 1; t >= 0; t--) e += n[t].nodeSize;
			t && e++;
		}
		return e;
	}
	findAtPoint(e, t) {
		if (this.find) for (let n = 0; n < this.find.length; n++) this.find[n].node == e && this.find[n].offset == t && (this.find[n].pos = this.currentPos);
	}
	findInside(e) {
		if (this.find) for (let t = 0; t < this.find.length; t++) this.find[t].pos == null && e.nodeType == 1 && e.contains(this.find[t].node) && (this.find[t].pos = this.currentPos);
	}
	findAround(e, t, n) {
		if (e != t && this.find) for (let r = 0; r < this.find.length; r++) this.find[r].pos == null && e.nodeType == 1 && e.contains(this.find[r].node) && t.compareDocumentPosition(this.find[r].node) & (n ? 2 : 4) && (this.find[r].pos = this.currentPos);
	}
	findInText(e) {
		if (this.find) for (let t = 0; t < this.find.length; t++) this.find[t].node == e && (this.find[t].pos = this.currentPos - (e.nodeValue.length - this.find[t].offset));
	}
	matchesContext(e) {
		if (e.indexOf("|") > -1) return e.split(/\s*\|\s*/).some(this.matchesContext, this);
		let t = e.split("/"), n = this.options.context, r = !this.isOpen && (!n || n.parent.type == this.nodes[0].type), i = -(n ? n.depth + 1 : 0) + +!r, a = (e, o) => {
			for (; e >= 0; e--) {
				let s = t[e];
				if (s == "") {
					if (e == t.length - 1 || e == 0) continue;
					for (; o >= i; o--) if (a(e - 1, o)) return !0;
					return !1;
				}
				{
					let e = o > 0 || o == 0 && r ? this.nodes[o].type : n && o >= i ? n.node(o - i).type : null;
					if (!e || e.name != s && !e.isInGroup(s)) return !1;
					o--;
				}
			}
			return !0;
		};
		return a(t.length - 1, this.open);
	}
	textblockFromContext() {
		let e = this.options.context;
		if (e) for (let t = e.depth; t >= 0; t--) {
			let n = e.node(t).contentMatchAt(e.indexAfter(t)).defaultType;
			if (n && n.isTextblock && n.defaultAttrs) return n;
		}
		for (let e in this.parser.schema.nodes) {
			let t = this.parser.schema.nodes[e];
			if (t.isTextblock && t.defaultAttrs) return t;
		}
	}
};
function ut(e) {
	for (let t = e.firstChild, n = null; t; t = t.nextSibling) {
		let e = t.nodeType == 1 ? t.nodeName.toLowerCase() : null;
		e && rt.hasOwnProperty(e) && n ? (n.appendChild(t), t = n) : e == "li" ? n = t : e && (n = null);
	}
}
function dt(e, t) {
	return (e.matches || e.msMatchesSelector || e.webkitMatchesSelector || e.mozMatchesSelector).call(e, t);
}
function ft(e) {
	let t = {};
	for (let n in e) t[n] = e[n];
	return t;
}
function pt(e, t) {
	let n = t.schema.nodes;
	for (let r in n) {
		let i = n[r];
		if (!i.allowsMarkType(e)) continue;
		let a = [], o = (e) => {
			a.push(e);
			for (let n = 0; n < e.edgeCount; n++) {
				let { type: r, next: i } = e.edge(n);
				if (r == t || a.indexOf(i) < 0 && o(i)) return !0;
			}
		};
		if (o(i.contentMatch)) return !0;
	}
}
var mt = class e {
	constructor(e, t) {
		this.nodes = e, this.marks = t;
	}
	serializeFragment(e, t = {}, n) {
		n ||= gt(t).createDocumentFragment();
		let r = n, i = [];
		return e.forEach((e) => {
			if (i.length || e.marks.length) {
				let n = 0, a = 0;
				for (; n < i.length && a < e.marks.length;) {
					let t = e.marks[a];
					if (!this.marks[t.type.name]) {
						a++;
						continue;
					}
					if (!t.eq(i[n][0]) || t.type.spec.spanning === !1) break;
					n++, a++;
				}
				for (; n < i.length;) r = i.pop()[1];
				for (; a < e.marks.length;) {
					let n = e.marks[a++], o = this.serializeMark(n, e.isInline, t);
					o && (i.push([n, r]), r.appendChild(o.dom), r = o.contentDOM || o.dom);
				}
			}
			r.appendChild(this.serializeNodeInner(e, t));
		}), n;
	}
	serializeNodeInner(e, t) {
		if (e.isText) return gt(t).createTextNode(e.text);
		let { dom: n, contentDOM: r } = bt(gt(t), this.nodes[e.type.name](e), null, e.attrs);
		if (r) {
			if (e.isLeaf) throw RangeError("Content hole not allowed in a leaf node spec");
			this.serializeFragment(e.content, t, r);
		}
		return n;
	}
	serializeNode(e, t = {}) {
		let n = this.serializeNodeInner(e, t);
		for (let r = e.marks.length - 1; r >= 0; r--) {
			let i = this.serializeMark(e.marks[r], e.isInline, t);
			i && ((i.contentDOM || i.dom).appendChild(n), n = i.dom);
		}
		return n;
	}
	serializeMark(e, t, n = {}) {
		let r = this.marks[e.type.name];
		return r && bt(gt(n), r(e, t), null, e.attrs);
	}
	static renderSpec(e, t, n = null, r) {
		return typeof t == "string" ? { dom: e.createTextNode(t) } : bt(e, t, n, r);
	}
	static fromSchema(t) {
		return t.cached.domSerializer || (t.cached.domSerializer = new e(this.nodesFromSchema(t), this.marksFromSchema(t)));
	}
	static nodesFromSchema(e) {
		let t = ht(e.nodes);
		return t.text ||= (e) => e.text, t;
	}
	static marksFromSchema(e) {
		return ht(e.marks);
	}
};
function ht(e) {
	let t = {};
	for (let n in e) {
		let r = e[n].spec.toDOM;
		r && (t[n] = r);
	}
	return t;
}
function gt(e) {
	return e.document || window.document;
}
var _t = /* @__PURE__ */ new WeakMap();
function vt(e) {
	let t = _t.get(e);
	return t === void 0 && _t.set(e, t = yt(e)), t;
}
function yt(e) {
	let t = null;
	function n(e) {
		if (e && typeof e == "object") {
			if (Array.isArray(e)) {
				if (typeof e[0] == "string") t ||= [], t.push(e);
				else for (let t = 0; t < e.length; t++) n(e[t]);
			} else for (let t in e) n(e[t]);
		}
	}
	return n(e), t;
}
function bt(e, t, n, r) {
	if (t.nodeType == 1) return { dom: t };
	if (t.dom && t.dom.nodeType == 1) return t;
	let i = t[0], a;
	if (typeof i != "string") throw RangeError("Invalid array passed to renderSpec");
	if (r && (a = vt(r)) && a.indexOf(t) > -1) throw RangeError("Using an array from an attribute object as a DOM spec. This may be an attempted cross site scripting attack.");
	let o = i.indexOf(" ");
	o > 0 && (n = i.slice(0, o), i = i.slice(o + 1));
	let s, c = n ? e.createElementNS(n, i) : e.createElement(i), l = t[1], u = 1;
	if (l && typeof l == "object" && l.nodeType == null && !Array.isArray(l)) {
		u = 2;
		for (let e in l) if (l[e] != null) {
			let t = e.indexOf(" ");
			t > 0 ? c.setAttributeNS(e.slice(0, t), e.slice(t + 1), l[e]) : e == "style" && c.style ? c.style.cssText = l[e] : c.setAttribute(e, l[e]);
		}
	}
	for (let i = u; i < t.length; i++) {
		let a = t[i];
		if (a === 0) {
			if (i < t.length - 1 || i > u) throw RangeError("Content hole must be the only child of its parent node");
			return {
				dom: c,
				contentDOM: c
			};
		}
		if (typeof a == "string") c.appendChild(e.createTextNode(a));
		else {
			let { dom: t, contentDOM: i } = bt(e, a, n, r);
			if (c.appendChild(t), i) {
				if (s) throw RangeError("Multiple content holes");
				s = i;
			}
		}
	}
	return {
		dom: c,
		contentDOM: s
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/prosemirror-transform@1.12.1/node_modules/prosemirror-transform/dist/index.js
var xt = 65535, St = 2 ** 16;
function Ct(e, t) {
	return e + t * St;
}
function wt(e) {
	return e & xt;
}
function Tt(e) {
	return (e - (e & xt)) / St;
}
var Et = 1, Dt = 2, Ot = 4, kt = 8, At = class {
	constructor(e, t, n) {
		this.pos = e, this.delInfo = t, this.recover = n;
	}
	get deleted() {
		return (this.delInfo & kt) > 0;
	}
	get deletedBefore() {
		return (this.delInfo & 5) > 0;
	}
	get deletedAfter() {
		return (this.delInfo & 6) > 0;
	}
	get deletedAcross() {
		return (this.delInfo & Ot) > 0;
	}
}, jt = class e {
	constructor(t, n = !1) {
		if (this.ranges = t, this.inverted = n, !t.length && e.empty) return e.empty;
	}
	recover(e) {
		let t = 0, n = wt(e);
		if (!this.inverted) for (let e = 0; e < n; e++) t += this.ranges[e * 3 + 2] - this.ranges[e * 3 + 1];
		return this.ranges[n * 3] + t + Tt(e);
	}
	mapResult(e, t = 1) {
		return this._map(e, t, !1);
	}
	map(e, t = 1) {
		return this._map(e, t, !0);
	}
	_map(e, t, n) {
		let r = 0, i = this.inverted ? 2 : 1, a = this.inverted ? 1 : 2;
		for (let o = 0; o < this.ranges.length; o += 3) {
			let s = this.ranges[o] - (this.inverted ? r : 0);
			if (s > e) break;
			let c = this.ranges[o + i], l = this.ranges[o + a], u = s + c;
			if (e <= u) {
				let i = c ? e == s ? -1 : e == u ? 1 : t : t, a = s + r + (i < 0 ? 0 : l);
				if (n) return a;
				let d = e == (t < 0 ? s : u) ? null : Ct(o / 3, e - s), f = e == s ? Dt : e == u ? Et : Ot;
				return (t < 0 ? e != s : e != u) && (f |= kt), new At(a, f, d);
			}
			r += l - c;
		}
		return n ? e + r : new At(e + r, 0, null);
	}
	touches(e, t) {
		let n = 0, r = wt(t), i = this.inverted ? 2 : 1, a = this.inverted ? 1 : 2;
		for (let t = 0; t < this.ranges.length; t += 3) {
			let o = this.ranges[t] - (this.inverted ? n : 0);
			if (o > e) break;
			let s = this.ranges[t + i];
			if (e <= o + s && t == r * 3) return !0;
			n += this.ranges[t + a] - s;
		}
		return !1;
	}
	forEach(e) {
		let t = this.inverted ? 2 : 1, n = this.inverted ? 1 : 2;
		for (let r = 0, i = 0; r < this.ranges.length; r += 3) {
			let a = this.ranges[r], o = a - (this.inverted ? i : 0), s = a + (this.inverted ? 0 : i), c = this.ranges[r + t], l = this.ranges[r + n];
			e(o, o + c, s, s + l), i += l - c;
		}
	}
	invert() {
		return new e(this.ranges, !this.inverted);
	}
	toString() {
		return (this.inverted ? "-" : "") + JSON.stringify(this.ranges);
	}
	static offset(t) {
		return t == 0 ? e.empty : new e(t < 0 ? [
			0,
			-t,
			0
		] : [
			0,
			0,
			t
		]);
	}
};
jt.empty = new jt([]);
var Mt = class e {
	constructor(e, t, n = 0, r = e ? e.length : 0) {
		this.mirror = t, this.from = n, this.to = r, this._maps = e || [], this.ownData = !(e || t);
	}
	get maps() {
		return this._maps;
	}
	slice(t = 0, n = this.maps.length) {
		return new e(this._maps, this.mirror, t, n);
	}
	appendMap(e, t) {
		this.ownData ||= (this._maps = this._maps.slice(), this.mirror = this.mirror && this.mirror.slice(), !0), this.to = this._maps.push(e), t != null && this.setMirror(this._maps.length - 1, t);
	}
	appendMapping(e) {
		for (let t = 0, n = this._maps.length; t < e._maps.length; t++) {
			let r = e.getMirror(t);
			this.appendMap(e._maps[t], r != null && r < t ? n + r : void 0);
		}
	}
	getMirror(e) {
		if (this.mirror) {
			for (let t = 0; t < this.mirror.length; t++) if (this.mirror[t] == e) return this.mirror[t + (t % 2 ? -1 : 1)];
		}
	}
	setMirror(e, t) {
		this.mirror ||= [], this.mirror.push(e, t);
	}
	appendMappingInverted(e) {
		for (let t = e.maps.length - 1, n = this._maps.length + e._maps.length; t >= 0; t--) {
			let r = e.getMirror(t);
			this.appendMap(e._maps[t].invert(), r != null && r > t ? n - r - 1 : void 0);
		}
	}
	invert() {
		let t = new e();
		return t.appendMappingInverted(this), t;
	}
	map(e, t = 1) {
		if (this.mirror) return this._map(e, t, !0);
		for (let n = this.from; n < this.to; n++) e = this._maps[n].map(e, t);
		return e;
	}
	mapResult(e, t = 1) {
		return this._map(e, t, !1);
	}
	_map(e, t, n) {
		let r = 0;
		for (let n = this.from; n < this.to; n++) {
			let i = this._maps[n].mapResult(e, t);
			if (i.recover != null) {
				let t = this.getMirror(n);
				if (t != null && t > n && t < this.to) {
					n = t, e = this._maps[t].recover(i.recover);
					continue;
				}
			}
			r |= i.delInfo, e = i.pos;
		}
		return n ? e : new At(e, r, null);
	}
}, Nt = Object.create(null), Pt = class {
	getMap() {
		return jt.empty;
	}
	merge(e) {
		return null;
	}
	static fromJSON(e, t) {
		if (!t || !t.stepType) throw RangeError("Invalid input for Step.fromJSON");
		let n = Nt[t.stepType];
		if (!n) throw RangeError(`No step type ${t.stepType} defined`);
		return n.fromJSON(e, t);
	}
	static jsonID(e, t) {
		if (e in Nt) throw RangeError("Duplicate use of step JSON ID " + e);
		return Nt[e] = t, t.prototype.jsonID = e, t;
	}
}, Ft = class e {
	constructor(e, t) {
		this.doc = e, this.failed = t;
	}
	static ok(t) {
		return new e(t, null);
	}
	static fail(t) {
		return new e(null, t);
	}
	static fromReplace(t, n, r, i) {
		try {
			return e.ok(t.replace(n, r, i));
		} catch (t) {
			if (t instanceof le) return e.fail(t.message);
			throw t;
		}
	}
};
function It(e, t, n) {
	let r = [];
	for (let i = 0; i < e.childCount; i++) {
		let a = e.child(i);
		a.content.size && (a = a.copy(It(a.content, t, a))), a.isInline && (a = t(a, n, i)), r.push(a);
	}
	return b.fromArray(r);
}
var Lt = class e extends Pt {
	constructor(e, t, n) {
		super(), this.from = e, this.to = t, this.mark = n;
	}
	apply(e) {
		let t = e.slice(this.from, this.to), n = e.resolve(this.from), r = n.node(n.sharedDepth(this.to)), i = new S(It(t.content, (e, t) => !e.isAtom || !t.type.allowsMarkType(this.mark.type) ? e : e.mark(this.mark.addToSet(e.marks)), r), t.openStart, t.openEnd);
		return Ft.fromReplace(e, this.from, this.to, i);
	}
	invert() {
		return new Rt(this.from, this.to, this.mark);
	}
	map(t) {
		let n = t.mapResult(this.from, 1), r = t.mapResult(this.to, -1);
		return n.deleted && r.deleted || n.pos >= r.pos ? null : new e(n.pos, r.pos, this.mark);
	}
	merge(t) {
		return t instanceof e && t.mark.eq(this.mark) && this.from <= t.to && this.to >= t.from ? new e(Math.min(this.from, t.from), Math.max(this.to, t.to), this.mark) : null;
	}
	toJSON() {
		return {
			stepType: "addMark",
			mark: this.mark.toJSON(),
			from: this.from,
			to: this.to
		};
	}
	static fromJSON(t, n) {
		if (typeof n.from != "number" || typeof n.to != "number") throw RangeError("Invalid input for AddMarkStep.fromJSON");
		return new e(n.from, n.to, t.markFromJSON(n.mark));
	}
};
Pt.jsonID("addMark", Lt);
var Rt = class e extends Pt {
	constructor(e, t, n) {
		super(), this.from = e, this.to = t, this.mark = n;
	}
	apply(e) {
		let t = e.slice(this.from, this.to), n = new S(It(t.content, (e) => e.mark(this.mark.removeFromSet(e.marks)), e), t.openStart, t.openEnd);
		return Ft.fromReplace(e, this.from, this.to, n);
	}
	invert() {
		return new Lt(this.from, this.to, this.mark);
	}
	map(t) {
		let n = t.mapResult(this.from, 1), r = t.mapResult(this.to, -1);
		return n.deleted && r.deleted || n.pos >= r.pos ? null : new e(n.pos, r.pos, this.mark);
	}
	merge(t) {
		return t instanceof e && t.mark.eq(this.mark) && this.from <= t.to && this.to >= t.from ? new e(Math.min(this.from, t.from), Math.max(this.to, t.to), this.mark) : null;
	}
	toJSON() {
		return {
			stepType: "removeMark",
			mark: this.mark.toJSON(),
			from: this.from,
			to: this.to
		};
	}
	static fromJSON(t, n) {
		if (typeof n.from != "number" || typeof n.to != "number") throw RangeError("Invalid input for RemoveMarkStep.fromJSON");
		return new e(n.from, n.to, t.markFromJSON(n.mark));
	}
};
Pt.jsonID("removeMark", Rt);
var zt = class e extends Pt {
	constructor(e, t) {
		super(), this.pos = e, this.mark = t;
	}
	apply(e) {
		let t = e.nodeAt(this.pos);
		if (!t) return Ft.fail("No node at mark step's position");
		let n = t.type.create(t.attrs, null, this.mark.addToSet(t.marks));
		return Ft.fromReplace(e, this.pos, this.pos + 1, new S(b.from(n), 0, +!t.isLeaf));
	}
	invert(t) {
		let n = t.nodeAt(this.pos);
		if (n) {
			let t = this.mark.addToSet(n.marks);
			if (t.length == n.marks.length) {
				for (let r = 0; r < n.marks.length; r++) if (!n.marks[r].isInSet(t)) return new e(this.pos, n.marks[r]);
				return new e(this.pos, this.mark);
			}
		}
		return new Bt(this.pos, this.mark);
	}
	map(t) {
		let n = t.mapResult(this.pos, 1);
		return n.deletedAfter ? null : new e(n.pos, this.mark);
	}
	toJSON() {
		return {
			stepType: "addNodeMark",
			pos: this.pos,
			mark: this.mark.toJSON()
		};
	}
	static fromJSON(t, n) {
		if (typeof n.pos != "number") throw RangeError("Invalid input for AddNodeMarkStep.fromJSON");
		return new e(n.pos, t.markFromJSON(n.mark));
	}
};
Pt.jsonID("addNodeMark", zt);
var Bt = class e extends Pt {
	constructor(e, t) {
		super(), this.pos = e, this.mark = t;
	}
	apply(e) {
		let t = e.nodeAt(this.pos);
		if (!t) return Ft.fail("No node at mark step's position");
		let n = t.type.create(t.attrs, null, this.mark.removeFromSet(t.marks));
		return Ft.fromReplace(e, this.pos, this.pos + 1, new S(b.from(n), 0, +!t.isLeaf));
	}
	invert(e) {
		let t = e.nodeAt(this.pos);
		return !t || !this.mark.isInSet(t.marks) ? this : new zt(this.pos, this.mark);
	}
	map(t) {
		let n = t.mapResult(this.pos, 1);
		return n.deletedAfter ? null : new e(n.pos, this.mark);
	}
	toJSON() {
		return {
			stepType: "removeNodeMark",
			pos: this.pos,
			mark: this.mark.toJSON()
		};
	}
	static fromJSON(t, n) {
		if (typeof n.pos != "number") throw RangeError("Invalid input for RemoveNodeMarkStep.fromJSON");
		return new e(n.pos, t.markFromJSON(n.mark));
	}
};
Pt.jsonID("removeNodeMark", Bt);
var Vt = class e extends Pt {
	constructor(e, t, n, r = !1) {
		super(), this.from = e, this.to = t, this.slice = n, this.structure = r;
	}
	apply(e) {
		return this.structure && Ut(e, this.from, this.to) ? Ft.fail("Structure replace would overwrite content") : Ft.fromReplace(e, this.from, this.to, this.slice);
	}
	getMap() {
		return new jt([
			this.from,
			this.to - this.from,
			this.slice.size
		]);
	}
	invert(t) {
		return new e(this.from, this.from + this.slice.size, t.slice(this.from, this.to));
	}
	map(t) {
		let n = t.mapResult(this.to, -1), r = this.from == this.to && e.MAP_BIAS < 0 ? n : t.mapResult(this.from, 1);
		return r.deletedAcross && n.deletedAcross ? null : new e(r.pos, Math.max(r.pos, n.pos), this.slice, this.structure);
	}
	merge(t) {
		if (!(t instanceof e) || t.structure || this.structure) return null;
		if (this.from + this.slice.size == t.from && !this.slice.openEnd && !t.slice.openStart) {
			let n = this.slice.size + t.slice.size == 0 ? S.empty : new S(this.slice.content.append(t.slice.content), this.slice.openStart, t.slice.openEnd);
			return new e(this.from, this.to + (t.to - t.from), n, this.structure);
		}
		if (t.to == this.from && !this.slice.openStart && !t.slice.openEnd) {
			let n = this.slice.size + t.slice.size == 0 ? S.empty : new S(t.slice.content.append(this.slice.content), t.slice.openStart, this.slice.openEnd);
			return new e(t.from, this.to, n, this.structure);
		}
		return null;
	}
	toJSON() {
		let e = {
			stepType: "replace",
			from: this.from,
			to: this.to
		};
		return this.slice.size && (e.slice = this.slice.toJSON()), this.structure && (e.structure = !0), e;
	}
	static fromJSON(t, n) {
		if (typeof n.from != "number" || typeof n.to != "number") throw RangeError("Invalid input for ReplaceStep.fromJSON");
		return new e(n.from, n.to, S.fromJSON(t, n.slice), !!n.structure);
	}
};
Vt.MAP_BIAS = 1, Pt.jsonID("replace", Vt);
var Ht = class e extends Pt {
	constructor(e, t, n, r, i, a, o = !1) {
		super(), this.from = e, this.to = t, this.gapFrom = n, this.gapTo = r, this.slice = i, this.insert = a, this.structure = o;
	}
	apply(e) {
		if (this.structure && (Ut(e, this.from, this.gapFrom) || Ut(e, this.gapTo, this.to))) return Ft.fail("Structure gap-replace would overwrite content");
		let t = e.slice(this.gapFrom, this.gapTo);
		if (t.openStart || t.openEnd) return Ft.fail("Gap is not a flat range");
		let n = this.slice.insertAt(this.insert, t.content);
		return n ? Ft.fromReplace(e, this.from, this.to, n) : Ft.fail("Content does not fit in gap");
	}
	getMap() {
		return new jt([
			this.from,
			this.gapFrom - this.from,
			this.insert,
			this.gapTo,
			this.to - this.gapTo,
			this.slice.size - this.insert
		]);
	}
	invert(t) {
		let n = this.gapTo - this.gapFrom;
		return new e(this.from, this.from + this.slice.size + n, this.from + this.insert, this.from + this.insert + n, t.slice(this.from, this.to).removeBetween(this.gapFrom - this.from, this.gapTo - this.from), this.gapFrom - this.from, this.structure);
	}
	map(t) {
		let n = t.mapResult(this.from, 1), r = t.mapResult(this.to, -1), i = this.from == this.gapFrom ? n.pos : t.map(this.gapFrom, -1), a = this.to == this.gapTo ? r.pos : t.map(this.gapTo, 1);
		return n.deletedAcross && r.deletedAcross || i < n.pos || a > r.pos ? null : new e(n.pos, r.pos, i, a, this.slice, this.insert, this.structure);
	}
	toJSON() {
		let e = {
			stepType: "replaceAround",
			from: this.from,
			to: this.to,
			gapFrom: this.gapFrom,
			gapTo: this.gapTo,
			insert: this.insert
		};
		return this.slice.size && (e.slice = this.slice.toJSON()), this.structure && (e.structure = !0), e;
	}
	static fromJSON(t, n) {
		if (typeof n.from != "number" || typeof n.to != "number" || typeof n.gapFrom != "number" || typeof n.gapTo != "number" || typeof n.insert != "number") throw RangeError("Invalid input for ReplaceAroundStep.fromJSON");
		return new e(n.from, n.to, n.gapFrom, n.gapTo, S.fromJSON(t, n.slice), n.insert, !!n.structure);
	}
};
Pt.jsonID("replaceAround", Ht);
function Ut(e, t, n) {
	let r = e.resolve(t), i = n - t, a = r.depth;
	for (; i > 0 && a > 0 && r.indexAfter(a) == r.node(a).childCount;) a--, i--;
	if (i > 0) {
		let e = r.node(a).maybeChild(r.indexAfter(a));
		for (; i > 0;) {
			if (!e || e.isLeaf) return !0;
			e = e.firstChild, i--;
		}
	}
	return !1;
}
function Wt(e, t, n, r) {
	let i = [], a = [], o, s;
	e.doc.nodesBetween(t, n, (e, c, l) => {
		if (!e.isInline) return;
		let u = e.marks;
		if (!r.isInSet(u) && l.type.allowsMarkType(r.type)) {
			let l = Math.max(c, t), d = Math.min(c + e.nodeSize, n), f = r.addToSet(u);
			for (let e = 0; e < u.length; e++) u[e].isInSet(f) || (o && o.to == l && o.mark.eq(u[e]) ? o.to = d : i.push(o = new Rt(l, d, u[e])));
			s && s.to == l ? s.to = d : a.push(s = new Lt(l, d, r));
		}
	}), i.forEach((t) => e.step(t)), a.forEach((t) => e.step(t));
}
function Gt(e, t, n, r) {
	let i = [], a = 0;
	e.doc.nodesBetween(t, n, (e, o) => {
		if (!e.isInline) return;
		a++;
		let s = null;
		if (r instanceof Ye) {
			let t = e.marks, n;
			for (; n = r.isInSet(t);) (s ||= []).push(n), t = n.removeFromSet(t);
		} else r ? r.isInSet(e.marks) && (s = [r]) : s = e.marks;
		if (s && s.length) {
			let r = Math.min(o + e.nodeSize, n);
			for (let e = 0; e < s.length; e++) {
				let n = s[e], c;
				for (let e = 0; e < i.length; e++) {
					let t = i[e];
					t.step == a - 1 && n.eq(i[e].style) && (c = t);
				}
				c ? (c.to = r, c.step = a) : i.push({
					style: n,
					from: Math.max(o, t),
					to: r,
					step: a
				});
			}
		}
	}), i.forEach((t) => e.step(new Rt(t.from, t.to, t.style)));
}
function Kt(e, t, n, r = n.contentMatch, i = !0) {
	let a = e.doc.nodeAt(t), o = [], s = t + 1;
	for (let t = 0; t < a.childCount; t++) {
		let c = a.child(t), l = s + c.nodeSize, u = r.matchType(c.type);
		if (!u) o.push(new Vt(s, l, S.empty));
		else {
			r = u;
			for (let t = 0; t < c.marks.length; t++) n.allowsMarkType(c.marks[t].type) || e.step(new Rt(s, l, c.marks[t]));
			if (i && c.isText && n.whitespace != "pre") {
				let e, t = /\r?\n|\r/g, r;
				for (; e = t.exec(c.text);) r ||= new S(b.from(n.schema.text(" ", n.allowedMarks(c.marks))), 0, 0), o.push(new Vt(s + e.index, s + e.index + e[0].length, r));
			}
		}
		s = l;
	}
	if (!r.validEnd) {
		let t = r.fillBefore(b.empty, !0);
		e.replace(s, s, new S(t, 0, 0));
	}
	for (let t = o.length - 1; t >= 0; t--) e.step(o[t]);
}
function qt(e, t, n) {
	return (t == 0 || e.canReplace(t, e.childCount)) && (n == e.childCount || e.canReplace(0, n));
}
function Jt(e) {
	let t = e.parent.content.cutByIndex(e.startIndex, e.endIndex);
	for (let n = e.depth, r = 0, i = 0;; --n) {
		let a = e.$from.node(n), o = e.$from.index(n) + r, s = e.$to.indexAfter(n) - i;
		if (n < e.depth && a.canReplace(o, s, t)) return n;
		if (n == 0 || a.type.spec.isolating || !qt(a, o, s)) break;
		o && (r = 1), s < a.childCount && (i = 1);
	}
	return null;
}
function Yt(e, t, n) {
	let { $from: r, $to: i, depth: a } = t, o = r.before(a + 1), s = i.after(a + 1), c = o, l = s, u = b.empty, d = 0;
	for (let e = a, t = !1; e > n; e--) t || r.index(e) > 0 ? (t = !0, u = b.from(r.node(e).copy(u)), d++) : c--;
	let f = b.empty, p = 0;
	for (let e = a, t = !1; e > n; e--) t || i.after(e + 1) < i.end(e) ? (t = !0, f = b.from(i.node(e).copy(f)), p++) : l++;
	e.step(new Ht(c, l, o, s, new S(u.append(f), d, p), u.size - d, !0));
}
function Xt(e, t, n = null, r = e) {
	let i = Qt(e, t), a = i && $t(r, t);
	return a ? i.map(Zt).concat({
		type: t,
		attrs: n
	}).concat(a.map(Zt)) : null;
}
function Zt(e) {
	return {
		type: e,
		attrs: null
	};
}
function Qt(e, t) {
	let { parent: n, startIndex: r, endIndex: i } = e, a = n.contentMatchAt(r).findWrapping(t);
	if (!a) return null;
	let o = a.length ? a[0] : t;
	return n.canReplaceWith(r, i, o) ? a : null;
}
function $t(e, t) {
	let { parent: n, startIndex: r, endIndex: i } = e, a = n.child(r), o = t.contentMatch.findWrapping(a.type);
	if (!o) return null;
	let s = (o.length ? o[o.length - 1] : t).contentMatch;
	for (let e = r; s && e < i; e++) s = s.matchType(n.child(e).type);
	return !s || !s.validEnd ? null : o;
}
function en(e, t, n) {
	let r = b.empty;
	for (let e = n.length - 1; e >= 0; e--) {
		if (r.size) {
			let t = n[e].type.contentMatch.matchFragment(r);
			if (!t || !t.validEnd) throw RangeError("Wrapper type given to Transform.wrap does not form valid content of its parent wrapper");
		}
		r = b.from(n[e].type.create(n[e].attrs, r));
	}
	let i = t.start, a = t.end;
	e.step(new Ht(i, a, i, a, new S(r, 0, 0), n.length, !0));
}
function tn(e, t, n, r, i) {
	if (!r.isTextblock) throw RangeError("Type given to setBlockType should be a textblock");
	let a = e.steps.length;
	e.doc.nodesBetween(t, n, (t, n) => {
		let o = typeof i == "function" ? i(t) : i;
		if (t.isTextblock && !t.hasMarkup(r, o) && an(e.doc, e.mapping.slice(a).map(n), r)) {
			let i = null;
			if (r.schema.linebreakReplacement) {
				let e = r.whitespace == "pre", t = !!r.contentMatch.matchType(r.schema.linebreakReplacement);
				e && !t ? i = !1 : !e && t && (i = !0);
			}
			i === !1 && rn(e, t, n, a), Kt(e, e.mapping.slice(a).map(n, 1), r, void 0, i === null);
			let s = e.mapping.slice(a), c = s.map(n, 1), l = s.map(n + t.nodeSize, 1);
			return e.step(new Ht(c, l, c + 1, l - 1, new S(b.from(r.create(o, null, t.marks)), 0, 0), 1, !0)), i === !0 && nn(e, t, n, a), !1;
		}
	});
}
function nn(e, t, n, r) {
	t.forEach((i, a) => {
		if (i.isText) {
			let o, s = /\r?\n|\r/g;
			for (; o = s.exec(i.text);) {
				let i = e.mapping.slice(r).map(n + 1 + a + o.index);
				e.replaceWith(i, i + 1, t.type.schema.linebreakReplacement.create());
			}
		}
	});
}
function rn(e, t, n, r) {
	t.forEach((i, a) => {
		if (i.type == i.type.schema.linebreakReplacement) {
			let i = e.mapping.slice(r).map(n + 1 + a);
			e.replaceWith(i, i + 1, t.type.schema.text("\n"));
		}
	});
}
function an(e, t, n) {
	let r = e.resolve(t), i = r.index();
	return r.parent.canReplaceWith(i, i + 1, n);
}
function on(e, t, n, r, i) {
	let a = e.doc.nodeAt(t);
	if (!a) throw RangeError("No node at given position");
	n ||= a.type;
	let o = n.create(r, null, i || a.marks);
	if (a.isLeaf) return e.replaceWith(t, t + a.nodeSize, o);
	if (!n.validContent(a.content)) throw RangeError("Invalid content for node type " + n.name);
	e.step(new Ht(t, t + a.nodeSize, t + 1, t + a.nodeSize - 1, new S(b.from(o), 0, 0), 1, !0));
}
function sn(e, t, n = 1, r) {
	let i = e.resolve(t), a = i.depth - n, o = r && r[r.length - 1] || i.parent;
	if (a < 0 || i.parent.type.spec.isolating || !i.parent.canReplace(i.index(), i.parent.childCount) || !o.type.validContent(i.parent.content.cutByIndex(i.index(), i.parent.childCount))) return !1;
	for (let e = i.depth - 1, t = n - 2; e > a; e--, t--) {
		let n = i.node(e), a = i.index(e);
		if (n.type.spec.isolating) return !1;
		let o = n.content.cutByIndex(a, n.childCount), s = r && r[t + 1];
		s && (o = o.replaceChild(0, s.type.create(s.attrs)));
		let c = r && r[t] || n;
		if (!n.canReplace(a + 1, n.childCount) || !c.type.validContent(o)) return !1;
	}
	let s = i.indexAfter(a), c = r && r[0];
	return i.node(a).canReplaceWith(s, s, c ? c.type : i.node(a + 1).type);
}
function cn(e, t, n = 1, r) {
	let i = e.doc.resolve(t), a = b.empty, o = b.empty;
	for (let e = i.depth, t = i.depth - n, s = n - 1; e > t; e--, s--) {
		a = b.from(i.node(e).copy(a));
		let t = r && r[s];
		o = b.from(t ? t.type.create(t.attrs, o) : i.node(e).copy(o));
	}
	e.step(new Vt(t, t, new S(a.append(o), n, n), !0));
}
function ln(e, t) {
	let n = e.resolve(t), r = n.index();
	return dn(n.nodeBefore, n.nodeAfter) && n.parent.canReplace(r, r + 1);
}
function un(e, t) {
	t.content.size || e.type.compatibleContent(t.type);
	let n = e.contentMatchAt(e.childCount), { linebreakReplacement: r } = e.type.schema;
	for (let i = 0; i < t.childCount; i++) {
		let a = t.child(i), o = a.type == r ? e.type.schema.nodes.text : a.type;
		if (n = n.matchType(o), !n || !e.type.allowsMarks(a.marks)) return !1;
	}
	return n.validEnd;
}
function dn(e, t) {
	return !!(e && t && !e.isLeaf && un(e, t));
}
function fn(e, t, n = -1) {
	let r = e.resolve(t);
	for (let e = r.depth;; e--) {
		let i, a, o = r.index(e);
		if (e == r.depth ? (i = r.nodeBefore, a = r.nodeAfter) : n > 0 ? (i = r.node(e + 1), o++, a = r.node(e).maybeChild(o)) : (i = r.node(e).maybeChild(o - 1), a = r.node(e + 1)), i && !i.isTextblock && dn(i, a) && r.node(e).canReplace(o, o + 1)) return t;
		if (e == 0) break;
		t = n < 0 ? r.before(e) : r.after(e);
	}
}
function pn(e, t, n) {
	let r = null, { linebreakReplacement: i } = e.doc.type.schema, a = e.doc.resolve(t - n), o = a.node().type;
	if (i && o.inlineContent) {
		let e = o.whitespace == "pre", t = !!o.contentMatch.matchType(i);
		e && !t ? r = !1 : !e && t && (r = !0);
	}
	let s = e.steps.length;
	if (r === !1) {
		let r = e.doc.resolve(t + n);
		rn(e, r.node(), r.before(), s);
	}
	o.inlineContent && Kt(e, t + n - 1, o, a.node().contentMatchAt(a.index()), r == null);
	let c = e.mapping.slice(s), l = c.map(t - n);
	if (e.step(new Vt(l, c.map(t + n, -1), S.empty, !0)), r === !0) {
		let t = e.doc.resolve(l);
		nn(e, t.node(), t.before(), e.steps.length);
	}
	return e;
}
function mn(e, t, n) {
	let r = e.resolve(t);
	if (r.parent.canReplaceWith(r.index(), r.index(), n)) return t;
	if (r.parentOffset == 0) for (let e = r.depth - 1; e >= 0; e--) {
		let t = r.index(e);
		if (r.node(e).canReplaceWith(t, t, n)) return r.before(e + 1);
		if (t > 0) return null;
	}
	if (r.parentOffset == r.parent.content.size) for (let e = r.depth - 1; e >= 0; e--) {
		let t = r.indexAfter(e);
		if (r.node(e).canReplaceWith(t, t, n)) return r.after(e + 1);
		if (t < r.node(e).childCount) return null;
	}
	return null;
}
function hn(e, t, n) {
	let r = e.resolve(t);
	if (!n.content.size) return t;
	let i = n.content;
	for (let e = 0; e < n.openStart; e++) i = i.firstChild.content;
	for (let e = 1; e <= (n.openStart == 0 && n.size ? 2 : 1); e++) for (let t = r.depth; t >= 0; t--) {
		let n = t == r.depth ? 0 : r.pos <= (r.start(t + 1) + r.end(t + 1)) / 2 ? -1 : 1, a = r.index(t) + +(n > 0), o = r.node(t), s = !1;
		if (e == 1) s = o.canReplace(a, a, i);
		else {
			let e = o.contentMatchAt(a).findWrapping(i.firstChild.type);
			s = e && o.canReplaceWith(a, a, e[0]);
		}
		if (s) return n == 0 ? r.pos : n < 0 ? r.before(t + 1) : r.after(t + 1);
	}
	return null;
}
function gn(e, t, n = t, r = S.empty) {
	if (t == n && !r.size) return null;
	let i = e.resolve(t), a = e.resolve(n);
	return _n(i, a, r) ? new Vt(t, n, r) : new vn(i, a, r).fit();
}
function _n(e, t, n) {
	return !n.openStart && !n.openEnd && e.start() == t.start() && e.parent.canReplace(e.index(), t.index(), n.content);
}
var vn = class {
	constructor(e, t, n) {
		this.$from = e, this.$to = t, this.unplaced = n, this.frontier = [], this.placed = b.empty;
		for (let t = 0; t <= e.depth; t++) {
			let n = e.node(t);
			this.frontier.push({
				type: n.type,
				match: n.contentMatchAt(e.indexAfter(t))
			});
		}
		for (let t = e.depth; t > 0; t--) this.placed = b.from(e.node(t).copy(this.placed));
	}
	get depth() {
		return this.frontier.length - 1;
	}
	fit() {
		for (; this.unplaced.size;) {
			let e = this.findFittable();
			e ? this.placeNodes(e) : this.openMore() || this.dropNode();
		}
		let e = this.mustMoveInline(), t = this.placed.size - this.depth - this.$from.depth, n = this.$from, r = this.close(e < 0 ? this.$to : n.doc.resolve(e));
		if (!r) return null;
		let i = this.placed, a = n.depth, o = r.depth;
		for (; a && o && i.childCount == 1;) i = i.firstChild.content, a--, o--;
		let s = new S(i, a, o);
		return e > -1 ? new Ht(n.pos, e, this.$to.pos, this.$to.end(), s, t) : s.size || n.pos != this.$to.pos ? new Vt(n.pos, r.pos, s) : null;
	}
	findFittable() {
		let e = this.unplaced.openStart;
		for (let t = this.unplaced.content, n = 0, r = this.unplaced.openEnd; n < e; n++) {
			let i = t.firstChild;
			if (t.childCount > 1 && (r = 0), i.type.spec.isolating && r <= n) {
				e = n;
				break;
			}
			t = i.content;
		}
		for (let t = 1; t <= 2; t++) for (let n = t == 1 ? e : this.unplaced.openStart; n >= 0; n--) {
			let e, r = null;
			n ? (r = xn(this.unplaced.content, n - 1).firstChild, e = r.content) : e = this.unplaced.content;
			let i = e.firstChild;
			for (let e = this.depth; e >= 0; e--) {
				let { type: a, match: o } = this.frontier[e], s, c = null;
				if (t == 1 && (i ? o.matchType(i.type) || (c = o.fillBefore(b.from(i), !1)) : r && a.compatibleContent(r.type))) return {
					sliceDepth: n,
					frontierDepth: e,
					parent: r,
					inject: c
				};
				if (t == 2 && i && (s = o.findWrapping(i.type))) return {
					sliceDepth: n,
					frontierDepth: e,
					parent: r,
					wrap: s
				};
				if (r && o.matchType(r.type)) break;
			}
		}
	}
	openMore() {
		let { content: e, openStart: t, openEnd: n } = this.unplaced;
		return En(e, -1) <= t ? !1 : (this.unplaced.size > 1 && En(e, 1) > n && n++, this.unplaced = new S(e, t + 1, n), !0);
	}
	dropNode() {
		let { content: e, openStart: t, openEnd: n } = this.unplaced, r = xn(e, t);
		if (r.childCount <= 1 && t > 0) {
			let i = e.size - t <= t + r.size;
			this.unplaced = new S(yn(e, t - 1, 1), t - 1, i ? t - 1 : n);
		} else this.unplaced = new S(yn(e, t, 1), t, n);
	}
	placeNodes({ sliceDepth: e, frontierDepth: t, parent: n, inject: r, wrap: i }) {
		for (; this.depth > t;) this.closeFrontierNode();
		if (i) for (let e = 0; e < i.length; e++) this.openFrontierNode(i[e]);
		let a = this.unplaced, o = n ? n.content : a.content, s = a.openStart - e, c = 0, l = [], { match: u, type: d } = this.frontier[t];
		if (r) {
			for (let e = 0; e < r.childCount; e++) l.push(r.child(e));
			u = u.matchFragment(r);
		}
		let f = o.size + e - (a.content.size - a.openEnd);
		for (; c < o.childCount;) {
			let e = o.child(c), t = u.matchType(e.type);
			if (!t) break;
			c++, (c > 1 || s == 0 || e.content.size) && (u = t, l.push(Sn(e.mark(d.allowedMarks(e.marks)), c == 1 ? s : 0, c == o.childCount ? f : -1)));
		}
		let p = c == o.childCount;
		p || (f = -1), this.placed = bn(this.placed, t, b.from(l)), this.frontier[t].match = u, p && f < 0 && n && n.type == this.frontier[this.depth].type && this.frontier.length > 1 && this.closeFrontierNode();
		for (let e = 0, t = o; e < f; e++) {
			let e = t.lastChild;
			this.frontier.push({
				type: e.type,
				match: e.contentMatchAt(e.childCount)
			}), t = e.content;
		}
		this.unplaced = p ? e == 0 ? S.empty : new S(yn(a.content, e - 1, 1), e - 1, f < 0 ? a.openEnd : e - 1) : new S(yn(a.content, e, c), a.openStart, a.openEnd);
	}
	mustMoveInline() {
		if (!this.$to.parent.isTextblock) return -1;
		let e = this.frontier[this.depth], t;
		if (!e.type.isTextblock || !Cn(this.$to, this.$to.depth, e.type, e.match, !1) || this.$to.depth == this.depth && (t = this.findCloseLevel(this.$to)) && t.depth == this.depth) return -1;
		let { depth: n } = this.$to, r = this.$to.after(n);
		for (; n > 1 && r == this.$to.end(--n);) ++r;
		return r;
	}
	findCloseLevel(e) {
		scan: for (let t = Math.min(this.depth, e.depth); t >= 0; t--) {
			let { match: n, type: r } = this.frontier[t], i = t < e.depth && e.end(t + 1) == e.pos + (e.depth - (t + 1)), a = Cn(e, t, r, n, i);
			if (a) {
				for (let n = t - 1; n >= 0; n--) {
					let { match: t, type: r } = this.frontier[n], i = Cn(e, n, r, t, !0);
					if (!i || i.childCount) continue scan;
				}
				return {
					depth: t,
					fit: a,
					move: i ? e.doc.resolve(e.after(t + 1)) : e
				};
			}
		}
	}
	close(e) {
		let t = this.findCloseLevel(e);
		if (!t) return null;
		for (; this.depth > t.depth;) this.closeFrontierNode();
		t.fit.childCount && (this.placed = bn(this.placed, t.depth, t.fit)), e = t.move;
		for (let n = t.depth + 1; n <= e.depth; n++) {
			let t = e.node(n), r = t.type.contentMatch.fillBefore(t.content, !0, e.index(n));
			this.openFrontierNode(t.type, t.attrs, r);
		}
		return e;
	}
	openFrontierNode(e, t = null, n) {
		let r = this.frontier[this.depth];
		r.match = r.match.matchType(e), this.placed = bn(this.placed, this.depth, b.from(e.create(t, n))), this.frontier.push({
			type: e,
			match: e.contentMatch
		});
	}
	closeFrontierNode() {
		let e = this.frontier.pop().match.fillBefore(b.empty, !0);
		e.childCount && (this.placed = bn(this.placed, this.frontier.length, e));
	}
};
function yn(e, t, n) {
	return t == 0 ? e.cutByIndex(n, e.childCount) : e.replaceChild(0, e.firstChild.copy(yn(e.firstChild.content, t - 1, n)));
}
function bn(e, t, n) {
	return t == 0 ? e.append(n) : e.replaceChild(e.childCount - 1, e.lastChild.copy(bn(e.lastChild.content, t - 1, n)));
}
function xn(e, t) {
	for (let n = 0; n < t; n++) e = e.firstChild.content;
	return e;
}
function Sn(e, t, n) {
	if (t <= 0) return e;
	let r = e.content;
	return t > 1 && (r = r.replaceChild(0, Sn(r.firstChild, t - 1, r.childCount == 1 ? n - 1 : 0))), t > 0 && (r = e.type.contentMatch.fillBefore(r).append(r), n <= 0 && (r = r.append(e.type.contentMatch.matchFragment(r).fillBefore(b.empty, !0)))), e.copy(r);
}
function Cn(e, t, n, r, i) {
	let a = e.node(t), o = i ? e.indexAfter(t) : e.index(t);
	if (o == a.childCount && !n.compatibleContent(a.type)) return null;
	let s = r.fillBefore(a.content, !0, o);
	return s && !wn(n, a.content, o) ? s : null;
}
function wn(e, t, n) {
	for (let r = n; r < t.childCount; r++) if (!e.allowsMarks(t.child(r).marks)) return !0;
	return !1;
}
function Tn(e) {
	return e.spec.defining || e.spec.definingForContent;
}
function En(e, t) {
	for (let n = 0;; n++) {
		let r = t < 0 ? e.firstChild : e.lastChild;
		if (!r || r.isAtom) return n;
		e = r.content;
	}
}
function Dn(e, t, n, r) {
	if (!r.size) return e.deleteRange(t, n);
	let i = e.doc.resolve(t), a = e.doc.resolve(n);
	if (_n(i, a, r)) return e.step(new Vt(t, n, r));
	let o = jn(i, a);
	o[o.length - 1] == 0 && o.pop();
	let s = -(i.depth + 1);
	o.unshift(s);
	for (let e = i.depth, t = i.pos - 1; e > 0; e--, t--) {
		let n = i.node(e).type.spec;
		if (n.defining || n.definingAsContext || n.isolating) break;
		o.indexOf(e) > -1 ? s = e : i.before(e) == t && o.splice(1, 0, -e);
	}
	let c = o.indexOf(s), l = [], u = r.openStart;
	for (let e = r.content, t = 0;; t++) {
		let n = e.firstChild;
		if (l.push(n), t == r.openStart) break;
		e = n.content;
	}
	for (let e = u - 1; e >= 0; e--) {
		let t = l[e], n = Tn(t.type);
		if (n && !t.sameMarkup(i.node(Math.abs(s) - 1))) u = e;
		else if (n || !t.type.isTextblock) break;
	}
	for (let t = r.openStart; t >= 0; t--) {
		let s = (t + u + 1) % (r.openStart + 1), d = l[s];
		if (d) for (let t = 0; t < o.length; t++) {
			let l = o[(t + c) % o.length], u = !0;
			l < 0 && (u = !1, l = -l);
			let f = i.node(l - 1), p = i.index(l - 1);
			if (f.canReplaceWith(p, p, d.type, d.marks)) return e.replace(i.before(l), u ? a.after(l) : n, new S(On(r.content, 0, r.openStart, s), s, r.openEnd));
		}
	}
	let d = e.steps.length;
	for (let s = o.length - 1; s >= 0 && (e.replace(t, n, r), !(e.steps.length > d)); s--) {
		let e = o[s];
		e < 0 || (t = i.before(e), n = a.after(e));
	}
}
function On(e, t, n, r, i) {
	if (t < n) {
		let i = e.firstChild;
		e = e.replaceChild(0, i.copy(On(i.content, t + 1, n, r, i)));
	}
	if (t > r) {
		let t = i.contentMatchAt(0), n = t.fillBefore(e).append(e);
		e = n.append(t.matchFragment(n).fillBefore(b.empty, !0));
	}
	return e;
}
function kn(e, t, n, r) {
	if (!r.isInline && t == n && e.doc.resolve(t).parent.content.size) {
		let i = mn(e.doc, t, r.type);
		i != null && (t = n = i);
	}
	e.replaceRange(t, n, new S(b.from(r), 0, 0));
}
function An(e, t, n) {
	let r = e.doc.resolve(t), i = e.doc.resolve(n);
	if (r.parent.isTextblock && i.parent.isTextblock && r.start() != i.start() && r.parentOffset == 0 && i.parentOffset == 0) {
		let a = r.sharedDepth(n), o = !1;
		for (let e = r.depth; e > a; e--) r.node(e).type.spec.isolating && (o = !0);
		for (let e = i.depth; e > a; e--) i.node(e).type.spec.isolating && (o = !0);
		if (!o) {
			for (let e = r.depth; e > 0 && t == r.start(e); e--) t = r.before(e);
			for (let e = i.depth; e > 0 && n == i.start(e); e--) n = i.before(e);
			r = e.doc.resolve(t), i = e.doc.resolve(n);
		}
	}
	let a = jn(r, i);
	for (let t = 0; t < a.length; t++) {
		let n = a[t], o = t == a.length - 1;
		if (o && n == 0 || r.node(n).type.contentMatch.validEnd) return e.delete(r.start(n), i.end(n));
		if (n > 0 && (o || r.node(n - 1).canReplace(r.index(n - 1), i.indexAfter(n - 1)))) return e.delete(r.before(n), i.after(n));
	}
	for (let a = 1; a <= r.depth && a <= i.depth; a++) if (t - r.start(a) == r.depth - a && n > r.end(a) && i.end(a) - n != i.depth - a && r.start(a - 1) == i.start(a - 1) && r.node(a - 1).canReplace(r.index(a - 1), i.index(a - 1))) return e.delete(r.before(a), n);
	e.delete(t, n);
}
function jn(e, t) {
	let n = [], r = Math.min(e.depth, t.depth);
	for (let i = r; i >= 0; i--) {
		let r = e.start(i);
		if (r < e.pos - (e.depth - i) || t.end(i) > t.pos + (t.depth - i) || e.node(i).type.spec.isolating || t.node(i).type.spec.isolating) break;
		(r == t.start(i) || i == e.depth && i == t.depth && e.parent.inlineContent && t.parent.inlineContent && i && t.start(i - 1) == r - 1) && n.push(i);
	}
	return n;
}
var Mn = class e extends Pt {
	constructor(e, t, n) {
		super(), this.pos = e, this.attr = t, this.value = n;
	}
	apply(e) {
		let t = e.nodeAt(this.pos);
		if (!t) return Ft.fail("No node at attribute step's position");
		let n = Object.create(null);
		for (let e in t.attrs) n[e] = t.attrs[e];
		n[this.attr] = this.value;
		let r = t.type.create(n, null, t.marks);
		return Ft.fromReplace(e, this.pos, this.pos + 1, new S(b.from(r), 0, +!t.isLeaf));
	}
	getMap() {
		return jt.empty;
	}
	invert(t) {
		return new e(this.pos, this.attr, t.nodeAt(this.pos).attrs[this.attr]);
	}
	map(t) {
		let n = t.mapResult(this.pos, 1);
		return n.deletedAfter ? null : new e(n.pos, this.attr, this.value);
	}
	toJSON() {
		return {
			stepType: "attr",
			pos: this.pos,
			attr: this.attr,
			value: this.value
		};
	}
	static fromJSON(t, n) {
		if (typeof n.pos != "number" || typeof n.attr != "string") throw RangeError("Invalid input for AttrStep.fromJSON");
		return new e(n.pos, n.attr, n.value);
	}
};
Pt.jsonID("attr", Mn);
var Nn = class e extends Pt {
	constructor(e, t) {
		super(), this.attr = e, this.value = t;
	}
	apply(e) {
		let t = Object.create(null);
		for (let n in e.attrs) t[n] = e.attrs[n];
		t[this.attr] = this.value;
		let n = e.type.create(t, e.content, e.marks);
		return Ft.ok(n);
	}
	getMap() {
		return jt.empty;
	}
	invert(t) {
		return new e(this.attr, t.attrs[this.attr]);
	}
	map(e) {
		return this;
	}
	toJSON() {
		return {
			stepType: "docAttr",
			attr: this.attr,
			value: this.value
		};
	}
	static fromJSON(t, n) {
		if (typeof n.attr != "string") throw RangeError("Invalid input for DocAttrStep.fromJSON");
		return new e(n.attr, n.value);
	}
};
Pt.jsonID("docAttr", Nn);
var Pn = class extends Error {};
Pn = function e(t) {
	let n = Error.call(this, t);
	return n.__proto__ = e.prototype, n;
}, Pn.prototype = Object.create(Error.prototype), Pn.prototype.constructor = Pn, Pn.prototype.name = "TransformError";
var Fn = class {
	constructor(e) {
		this.doc = e, this.steps = [], this.docs = [], this.mapping = new Mt();
	}
	get before() {
		return this.docs.length ? this.docs[0] : this.doc;
	}
	step(e) {
		let t = this.maybeStep(e);
		if (t.failed) throw new Pn(t.failed);
		return this;
	}
	maybeStep(e) {
		let t = e.apply(this.doc);
		return t.failed || this.addStep(e, t.doc), t;
	}
	get docChanged() {
		return this.steps.length > 0;
	}
	changedRange() {
		let e = 1e9, t = -1e9;
		for (let n = 0; n < this.mapping.maps.length; n++) {
			let r = this.mapping.maps[n];
			n && (e = r.map(e, 1), t = r.map(t, -1)), r.forEach((n, r, i, a) => {
				e = Math.min(e, i), t = Math.max(t, a);
			});
		}
		return e == 1e9 ? null : {
			from: e,
			to: t
		};
	}
	addStep(e, t) {
		this.docs.push(this.doc), this.steps.push(e), this.mapping.appendMap(e.getMap()), this.doc = t;
	}
	replace(e, t = e, n = S.empty) {
		let r = gn(this.doc, e, t, n);
		return r && this.step(r), this;
	}
	replaceWith(e, t, n) {
		return this.replace(e, t, new S(b.from(n), 0, 0));
	}
	delete(e, t) {
		return this.replace(e, t, S.empty);
	}
	insert(e, t) {
		return this.replaceWith(e, e, t);
	}
	replaceRange(e, t, n) {
		return Dn(this, e, t, n), this;
	}
	replaceRangeWith(e, t, n) {
		return kn(this, e, t, n), this;
	}
	deleteRange(e, t) {
		return An(this, e, t), this;
	}
	lift(e, t) {
		return Yt(this, e, t), this;
	}
	join(e, t = 1) {
		return pn(this, e, t), this;
	}
	wrap(e, t) {
		return en(this, e, t), this;
	}
	setBlockType(e, t = e, n, r = null) {
		return tn(this, e, t, n, r), this;
	}
	setNodeMarkup(e, t, n = null, r) {
		return on(this, e, t, n, r), this;
	}
	setNodeAttribute(e, t, n) {
		return this.step(new Mn(e, t, n)), this;
	}
	setDocAttribute(e, t) {
		return this.step(new Nn(e, t)), this;
	}
	addNodeMark(e, t) {
		return this.step(new zt(e, t)), this;
	}
	removeNodeMark(e, t) {
		let n = this.doc.nodeAt(e);
		if (!n) throw RangeError("No node at position " + e);
		if (t instanceof x) t.isInSet(n.marks) && this.step(new Bt(e, t));
		else {
			let r = n.marks, i, a = [];
			for (; i = t.isInSet(r);) a.push(new Bt(e, i)), r = i.removeFromSet(r);
			for (let e = a.length - 1; e >= 0; e--) this.step(a[e]);
		}
		return this;
	}
	split(e, t = 1, n) {
		return cn(this, e, t, n), this;
	}
	addMark(e, t, n) {
		return Wt(this, e, t, n), this;
	}
	removeMark(e, t, n) {
		return Gt(this, e, t, n), this;
	}
	clearIncompatible(e, t, n) {
		return Kt(this, e, t, n), this;
	}
}, In = Object.create(null), E = class {
	constructor(e, t, n) {
		this.$anchor = e, this.$head = t, this.ranges = n || [new Ln(e.min(t), e.max(t))];
	}
	get anchor() {
		return this.$anchor.pos;
	}
	get head() {
		return this.$head.pos;
	}
	get from() {
		return this.$from.pos;
	}
	get to() {
		return this.$to.pos;
	}
	get $from() {
		return this.ranges[0].$from;
	}
	get $to() {
		return this.ranges[0].$to;
	}
	get empty() {
		let e = this.ranges;
		for (let t = 0; t < e.length; t++) if (e[t].$from.pos != e[t].$to.pos) return !1;
		return !0;
	}
	content() {
		return this.$from.doc.slice(this.from, this.to, !0);
	}
	replace(e, t = S.empty) {
		let n = t.content.lastChild, r = null;
		for (let e = 0; e < t.openEnd; e++) r = n, n = n.lastChild;
		let i = e.steps.length, a = this.ranges;
		for (let o = 0; o < a.length; o++) {
			let { $from: s, $to: c } = a[o], l = e.mapping.slice(i);
			e.replaceRange(l.map(s.pos), l.map(c.pos), o ? S.empty : t), o == 0 && Gn(e, i, (n ? n.isInline : r && r.isTextblock) ? -1 : 1);
		}
	}
	replaceWith(e, t) {
		let n = e.steps.length, r = this.ranges;
		for (let i = 0; i < r.length; i++) {
			let { $from: a, $to: o } = r[i], s = e.mapping.slice(n), c = s.map(a.pos), l = s.map(o.pos);
			i ? e.deleteRange(c, l) : (e.replaceRangeWith(c, l, t), Gn(e, n, t.isInline ? -1 : 1));
		}
	}
	static findFrom(e, t, n = !1) {
		let r = e.parent.inlineContent ? new D(e) : Wn(e.node(0), e.parent, e.pos, e.index(), t, n);
		if (r) return r;
		for (let r = e.depth - 1; r >= 0; r--) {
			let i = t < 0 ? Wn(e.node(0), e.node(r), e.before(r + 1), e.index(r), t, n) : Wn(e.node(0), e.node(r), e.after(r + 1), e.index(r) + 1, t, n);
			if (i) return i;
		}
		return null;
	}
	static near(e, t = 1) {
		return this.findFrom(e, t) || this.findFrom(e, -t) || new Hn(e.node(0));
	}
	static atStart(e) {
		return Wn(e, e, 0, 0, 1) || new Hn(e);
	}
	static atEnd(e) {
		return Wn(e, e, e.content.size, e.childCount, -1) || new Hn(e);
	}
	static fromJSON(e, t) {
		if (!t || !t.type) throw RangeError("Invalid input for Selection.fromJSON");
		let n = In[t.type];
		if (!n) throw RangeError(`No selection type ${t.type} defined`);
		return n.fromJSON(e, t);
	}
	static jsonID(e, t) {
		if (e in In) throw RangeError("Duplicate use of selection JSON ID " + e);
		return In[e] = t, t.prototype.jsonID = e, t;
	}
	getBookmark() {
		return D.between(this.$anchor, this.$head).getBookmark();
	}
};
E.prototype.visible = !0;
var Ln = class {
	constructor(e, t) {
		this.$from = e, this.$to = t;
	}
}, Rn = !1;
function zn(e) {
	!Rn && !e.parent.inlineContent && (Rn = !0, console.warn("TextSelection endpoint not pointing into a node with inline content (" + e.parent.type.name + ")"));
}
var D = class e extends E {
	constructor(e, t = e) {
		zn(e), zn(t), super(e, t);
	}
	get $cursor() {
		return this.$anchor.pos == this.$head.pos ? this.$head : null;
	}
	map(t, n) {
		let r = t.resolve(n.map(this.head));
		if (!r.parent.inlineContent) return E.near(r);
		let i = t.resolve(n.map(this.anchor));
		return new e(i.parent.inlineContent ? i : r, r);
	}
	replace(e, t = S.empty) {
		if (super.replace(e, t), t == S.empty) {
			let t = this.$from.marksAcross(this.$to);
			t && e.ensureMarks(t);
		}
	}
	eq(t) {
		return t instanceof e && t.anchor == this.anchor && t.head == this.head;
	}
	getBookmark() {
		return new Bn(this.anchor, this.head);
	}
	toJSON() {
		return {
			type: "text",
			anchor: this.anchor,
			head: this.head
		};
	}
	static fromJSON(t, n) {
		if (typeof n.anchor != "number" || typeof n.head != "number") throw RangeError("Invalid input for TextSelection.fromJSON");
		return new e(t.resolve(n.anchor), t.resolve(n.head));
	}
	static create(e, t, n = t) {
		let r = e.resolve(t);
		return new this(r, n == t ? r : e.resolve(n));
	}
	static between(t, n, r) {
		let i = t.pos - n.pos;
		if ((!r || i) && (r = i >= 0 ? 1 : -1), !n.parent.inlineContent) {
			let e = E.findFrom(n, r, !0) || E.findFrom(n, -r, !0);
			if (e) n = e.$head;
			else return E.near(n, r);
		}
		return t.parent.inlineContent || (i == 0 ? t = n : (t = (E.findFrom(t, -r, !0) || E.findFrom(t, r, !0)).$anchor, t.pos < n.pos != i < 0 && (t = n))), new e(t, n);
	}
};
E.jsonID("text", D);
var Bn = class e {
	constructor(e, t) {
		this.anchor = e, this.head = t;
	}
	map(t) {
		return new e(t.map(this.anchor), t.map(this.head));
	}
	resolve(e) {
		return D.between(e.resolve(this.anchor), e.resolve(this.head));
	}
}, O = class e extends E {
	constructor(e) {
		let t = e.nodeAfter, n = e.node(0).resolve(e.pos + t.nodeSize);
		super(e, n), this.node = t;
	}
	map(t, n) {
		let { deleted: r, pos: i } = n.mapResult(this.anchor), a = t.resolve(i);
		return r ? E.near(a) : new e(a);
	}
	content() {
		return new S(b.from(this.node), 0, 0);
	}
	eq(t) {
		return t instanceof e && t.anchor == this.anchor;
	}
	toJSON() {
		return {
			type: "node",
			anchor: this.anchor
		};
	}
	getBookmark() {
		return new Vn(this.anchor);
	}
	static fromJSON(t, n) {
		if (typeof n.anchor != "number") throw RangeError("Invalid input for NodeSelection.fromJSON");
		return new e(t.resolve(n.anchor));
	}
	static create(t, n) {
		return new e(t.resolve(n));
	}
	static isSelectable(e) {
		return !e.isText && e.type.spec.selectable !== !1;
	}
};
O.prototype.visible = !1, E.jsonID("node", O);
var Vn = class e {
	constructor(e) {
		this.anchor = e;
	}
	map(t) {
		let { deleted: n, pos: r } = t.mapResult(this.anchor);
		return n ? new Bn(r, r) : new e(r);
	}
	resolve(e) {
		let t = e.resolve(this.anchor), n = t.nodeAfter;
		return n && O.isSelectable(n) ? new O(t) : E.near(t);
	}
}, Hn = class e extends E {
	constructor(e) {
		super(e.resolve(0), e.resolve(e.content.size));
	}
	replace(e, t = S.empty) {
		if (t == S.empty) {
			e.delete(0, e.doc.content.size);
			let t = E.atStart(e.doc);
			t.eq(e.selection) || e.setSelection(t);
		} else super.replace(e, t);
	}
	toJSON() {
		return { type: "all" };
	}
	static fromJSON(t) {
		return new e(t);
	}
	map(t) {
		return new e(t);
	}
	eq(t) {
		return t instanceof e;
	}
	getBookmark() {
		return Un;
	}
};
E.jsonID("all", Hn);
var Un = {
	map() {
		return this;
	},
	resolve(e) {
		return new Hn(e);
	}
};
function Wn(e, t, n, r, i, a = !1) {
	if (t.inlineContent) return D.create(e, n);
	for (let o = r - (i > 0 ? 0 : 1); i > 0 ? o < t.childCount : o >= 0; o += i) {
		let r = t.child(o);
		if (!r.isAtom) {
			let t = Wn(e, r, n + i, i < 0 ? r.childCount : 0, i, a);
			if (t) return t;
		} else if (!a && O.isSelectable(r)) return O.create(e, n - (i < 0 ? r.nodeSize : 0));
		n += r.nodeSize * i;
	}
	return null;
}
function Gn(e, t, n) {
	let r = e.steps.length - 1;
	if (r < t) return;
	let i = e.steps[r];
	if (!(i instanceof Vt || i instanceof Ht)) return;
	let a = e.mapping.maps[r], o;
	a.forEach((e, t, n, r) => {
		o ??= r;
	}), e.setSelection(E.near(e.doc.resolve(o), n));
}
var Kn = 1, qn = 2, Jn = 4, Yn = class extends Fn {
	constructor(e) {
		super(e.doc), this.curSelectionFor = 0, this.updated = 0, this.meta = Object.create(null), this.time = Date.now(), this.curSelection = e.selection, this.storedMarks = e.storedMarks;
	}
	get selection() {
		return this.curSelectionFor < this.steps.length && (this.curSelection = this.curSelection.map(this.doc, this.mapping.slice(this.curSelectionFor)), this.curSelectionFor = this.steps.length), this.curSelection;
	}
	setSelection(e) {
		if (e.$from.doc != this.doc) throw RangeError("Selection passed to setSelection must point at the current document");
		return this.curSelection = e, this.curSelectionFor = this.steps.length, this.updated = (this.updated | Kn) & -3, this.storedMarks = null, this;
	}
	get selectionSet() {
		return (this.updated & Kn) > 0;
	}
	setStoredMarks(e) {
		return this.storedMarks = e, this.updated |= qn, this;
	}
	ensureMarks(e) {
		return x.sameSet(this.storedMarks || this.selection.$from.marks(), e) || this.setStoredMarks(e), this;
	}
	addStoredMark(e) {
		return this.ensureMarks(e.addToSet(this.storedMarks || this.selection.$head.marks()));
	}
	removeStoredMark(e) {
		return this.ensureMarks(e.removeFromSet(this.storedMarks || this.selection.$head.marks()));
	}
	get storedMarksSet() {
		return (this.updated & qn) > 0;
	}
	addStep(e, t) {
		super.addStep(e, t), this.updated &= -3, this.storedMarks = null;
	}
	setTime(e) {
		return this.time = e, this;
	}
	replaceSelection(e) {
		return this.selection.replace(this, e), this;
	}
	replaceSelectionWith(e, t = !0) {
		let n = this.selection;
		return t && (e = e.mark(this.storedMarks || (n.empty ? n.$from.marks() : n.$from.marksAcross(n.$to) || x.none))), n.replaceWith(this, e), this;
	}
	deleteSelection() {
		return this.selection.replace(this), this;
	}
	insertText(e, t, n) {
		let r = this.doc.type.schema;
		if (t == null) return e ? this.replaceSelectionWith(r.text(e), !0) : this.deleteSelection();
		{
			if (n ??= t, !e) return this.deleteRange(t, n);
			let i = this.storedMarks;
			if (!i) {
				let e = this.doc.resolve(t);
				i = n == t ? e.marks() : e.marksAcross(this.doc.resolve(n));
			}
			return this.replaceRangeWith(t, n, r.text(e, i)), !this.selection.empty && this.selection.to == t + e.length && this.setSelection(E.near(this.selection.$to)), this;
		}
	}
	setMeta(e, t) {
		return this.meta[typeof e == "string" ? e : e.key] = t, this;
	}
	getMeta(e) {
		return this.meta[typeof e == "string" ? e : e.key];
	}
	get isGeneric() {
		for (let e in this.meta) return !1;
		return !0;
	}
	scrollIntoView() {
		return this.updated |= Jn, this;
	}
	get scrolledIntoView() {
		return (this.updated & Jn) > 0;
	}
};
function Xn(e, t) {
	return !t || !e ? e : e.bind(t);
}
var Zn = class {
	constructor(e, t, n) {
		this.name = e, this.init = Xn(t.init, n), this.apply = Xn(t.apply, n);
	}
}, Qn = [
	new Zn("doc", {
		init(e) {
			return e.doc || e.schema.topNodeType.createAndFill();
		},
		apply(e) {
			return e.doc;
		}
	}),
	new Zn("selection", {
		init(e, t) {
			return e.selection || E.atStart(t.doc);
		},
		apply(e) {
			return e.selection;
		}
	}),
	new Zn("storedMarks", {
		init(e) {
			return e.storedMarks || null;
		},
		apply(e, t, n, r) {
			return r.selection.$cursor ? e.storedMarks : null;
		}
	}),
	new Zn("scrollToSelection", {
		init() {
			return 0;
		},
		apply(e, t) {
			return e.scrolledIntoView ? t + 1 : t;
		}
	})
], $n = class {
	constructor(e, t) {
		this.schema = e, this.plugins = [], this.pluginsByKey = Object.create(null), this.fields = Qn.slice(), t && t.forEach((e) => {
			if (this.pluginsByKey[e.key]) throw RangeError("Adding different instances of a keyed plugin (" + e.key + ")");
			this.plugins.push(e), this.pluginsByKey[e.key] = e, e.spec.state && this.fields.push(new Zn(e.key, e.spec.state, e));
		});
	}
}, er = class e {
	constructor(e) {
		this.config = e;
	}
	get schema() {
		return this.config.schema;
	}
	get plugins() {
		return this.config.plugins;
	}
	apply(e) {
		return this.applyTransaction(e).state;
	}
	filterTransaction(e, t = -1) {
		for (let n = 0; n < this.config.plugins.length; n++) if (n != t) {
			let t = this.config.plugins[n];
			if (t.spec.filterTransaction && !t.spec.filterTransaction.call(t, e, this)) return !1;
		}
		return !0;
	}
	applyTransaction(e) {
		if (!this.filterTransaction(e)) return {
			state: this,
			transactions: []
		};
		let t = [e], n = this.applyInner(e), r = null;
		for (;;) {
			let i = !1;
			for (let a = 0; a < this.config.plugins.length; a++) {
				let o = this.config.plugins[a];
				if (o.spec.appendTransaction) {
					let s = r ? r[a].n : 0, c = r ? r[a].state : this, l = s < t.length && o.spec.appendTransaction.call(o, s ? t.slice(s) : t, c, n);
					if (l && n.filterTransaction(l, a)) {
						if (l.setMeta("appendedTransaction", e), !r) {
							r = [];
							for (let e = 0; e < this.config.plugins.length; e++) r.push(e < a ? {
								state: n,
								n: t.length
							} : {
								state: this,
								n: 0
							});
						}
						t.push(l), n = n.applyInner(l), i = !0;
					}
					r && (r[a] = {
						state: n,
						n: t.length
					});
				}
			}
			if (!i) return {
				state: n,
				transactions: t
			};
		}
	}
	applyInner(t) {
		if (!t.before.eq(this.doc)) throw RangeError("Applying a mismatched transaction");
		let n = new e(this.config), r = this.config.fields;
		for (let e = 0; e < r.length; e++) {
			let i = r[e];
			n[i.name] = i.apply(t, this[i.name], this, n);
		}
		return n;
	}
	get tr() {
		return new Yn(this);
	}
	static create(t) {
		let n = new $n(t.doc ? t.doc.type.schema : t.schema, t.plugins), r = new e(n);
		for (let e = 0; e < n.fields.length; e++) r[n.fields[e].name] = n.fields[e].init(t, r);
		return r;
	}
	reconfigure(t) {
		let n = new $n(this.schema, t.plugins), r = n.fields, i = new e(n);
		for (let e = 0; e < r.length; e++) {
			let n = r[e].name;
			i[n] = this.hasOwnProperty(n) ? this[n] : r[e].init(t, i);
		}
		return i;
	}
	toJSON(e) {
		let t = {
			doc: this.doc.toJSON(),
			selection: this.selection.toJSON()
		};
		if (this.storedMarks && (t.storedMarks = this.storedMarks.map((e) => e.toJSON())), e && typeof e == "object") for (let n in e) {
			if (n == "doc" || n == "selection") throw RangeError("The JSON fields `doc` and `selection` are reserved");
			let r = e[n], i = r.spec.state;
			i && i.toJSON && (t[n] = i.toJSON.call(r, this[r.key]));
		}
		return t;
	}
	static fromJSON(t, n, r) {
		if (!n) throw RangeError("Invalid input for EditorState.fromJSON");
		if (!t.schema) throw RangeError("Required config field 'schema' missing");
		let i = new $n(t.schema, t.plugins), a = new e(i);
		return i.fields.forEach((e) => {
			if (e.name == "doc") a.doc = Ee.fromJSON(t.schema, n.doc);
			else if (e.name == "selection") a.selection = E.fromJSON(a.doc, n.selection);
			else if (e.name == "storedMarks") n.storedMarks && (a.storedMarks = n.storedMarks.map(t.schema.markFromJSON));
			else {
				if (r) for (let i in r) {
					let o = r[i], s = o.spec.state;
					if (o.key == e.name && s && s.fromJSON && Object.prototype.hasOwnProperty.call(n, i)) {
						a[e.name] = s.fromJSON.call(o, t, n[i], a);
						return;
					}
				}
				a[e.name] = e.init(t, a);
			}
		}), a;
	}
};
function tr(e, t, n) {
	for (let r in e) {
		let i = e[r];
		i instanceof Function ? i = i.bind(t) : r == "handleDOMEvents" && (i = tr(i, t, {})), n[r] = i;
	}
	return n;
}
var k = class {
	constructor(e) {
		this.spec = e, this.props = {}, e.props && tr(e.props, this, this.props), this.key = e.key ? e.key.key : rr("plugin");
	}
	getState(e) {
		return e[this.key];
	}
}, nr = Object.create(null);
function rr(e) {
	return e in nr ? e + "$" + ++nr[e] : (nr[e] = 0, e + "$");
}
var ir = class {
	constructor(e = "key") {
		this.key = rr(e);
	}
	get(e) {
		return e.config.pluginsByKey[this.key];
	}
	getState(e) {
		return e[this.key];
	}
}, ar = (e, t) => !e.selection.empty && (t && t(e.tr.deleteSelection().scrollIntoView()), !0);
function or(e, t) {
	let { $cursor: n } = e.selection;
	return !n || (t ? !t.endOfTextblock("backward", e) : n.parentOffset > 0) ? null : n;
}
var sr = (e, t, n) => {
	let r = or(e, n);
	if (!r) return !1;
	let i = pr(r);
	if (!i) {
		let n = r.blockRange(), i = n && Jt(n);
		return i != null && (t && t(e.tr.lift(n, i).scrollIntoView()), !0);
	}
	let a = i.nodeBefore;
	if (jr(e, i, t, -1)) return !0;
	if (r.parent.content.size == 0 && (dr(a, "end") || O.isSelectable(a))) for (let n = r.depth;; n--) {
		let o = gn(e.doc, r.before(n), r.after(n), S.empty);
		if (o && o.slice.size < o.to - o.from) {
			if (t) {
				let n = e.tr.step(o);
				n.setSelection(dr(a, "end") ? E.findFrom(n.doc.resolve(n.mapping.map(i.pos, -1)), -1) : O.create(n.doc, i.pos - a.nodeSize)), t(n.scrollIntoView());
			}
			return !0;
		}
		if (n == 1 || r.node(n - 1).childCount > 1) break;
	}
	return a.isAtom && i.depth == r.depth - 1 ? (t && t(e.tr.delete(i.pos - a.nodeSize, i.pos).scrollIntoView()), !0) : !1;
}, cr = (e, t, n) => {
	let r = or(e, n);
	if (!r) return !1;
	let i = pr(r);
	return i ? ur(e, i, t) : !1;
}, lr = (e, t, n) => {
	let r = mr(e, n);
	if (!r) return !1;
	let i = _r(r);
	return i ? ur(e, i, t) : !1;
};
function ur(e, t, n) {
	let r = t.nodeBefore, i = t.pos - 1;
	for (; !r.isTextblock; i--) {
		if (r.type.spec.isolating) return !1;
		let e = r.lastChild;
		if (!e) return !1;
		r = e;
	}
	let a = t.nodeAfter, o = t.pos + 1;
	for (; !a.isTextblock; o++) {
		if (a.type.spec.isolating) return !1;
		let e = a.firstChild;
		if (!e) return !1;
		a = e;
	}
	let s = gn(e.doc, i, o, S.empty);
	if (!s || s.from != i || s instanceof Vt && s.slice.size >= o - i) return !1;
	if (n) {
		let t = e.tr.step(s);
		t.setSelection(D.create(t.doc, i)), n(t.scrollIntoView());
	}
	return !0;
}
function dr(e, t, n = !1) {
	for (let r = e; r; r = t == "start" ? r.firstChild : r.lastChild) {
		if (r.isTextblock) return !0;
		if (n && r.childCount != 1) return !1;
	}
	return !1;
}
var fr = (e, t, n) => {
	let { $head: r, empty: i } = e.selection, a = r;
	if (!i) return !1;
	if (r.parent.isTextblock) {
		if (n ? !n.endOfTextblock("backward", e) : r.parentOffset > 0) return !1;
		a = pr(r);
	}
	let o = a && a.nodeBefore;
	return !o || !O.isSelectable(o) ? !1 : (t && t(e.tr.setSelection(O.create(e.doc, a.pos - o.nodeSize)).scrollIntoView()), !0);
};
function pr(e) {
	if (!e.parent.type.spec.isolating) for (let t = e.depth - 1; t >= 0; t--) {
		if (e.index(t) > 0) return e.doc.resolve(e.before(t + 1));
		if (e.node(t).type.spec.isolating) break;
	}
	return null;
}
function mr(e, t) {
	let { $cursor: n } = e.selection;
	return !n || (t ? !t.endOfTextblock("forward", e) : n.parentOffset < n.parent.content.size) ? null : n;
}
var hr = (e, t, n) => {
	let r = mr(e, n);
	if (!r) return !1;
	let i = _r(r);
	if (!i) return !1;
	let a = i.nodeAfter;
	if (jr(e, i, t, 1)) return !0;
	if (r.parent.content.size == 0 && (dr(a, "start") || O.isSelectable(a))) {
		let n = gn(e.doc, r.before(), r.after(), S.empty);
		if (n && n.slice.size < n.to - n.from) {
			if (t) {
				let r = e.tr.step(n);
				r.setSelection(dr(a, "start") ? E.findFrom(r.doc.resolve(r.mapping.map(i.pos)), 1) : O.create(r.doc, r.mapping.map(i.pos))), t(r.scrollIntoView());
			}
			return !0;
		}
	}
	return a.isAtom && i.depth == r.depth - 1 ? (t && t(e.tr.delete(i.pos, i.pos + a.nodeSize).scrollIntoView()), !0) : !1;
}, gr = (e, t, n) => {
	let { $head: r, empty: i } = e.selection, a = r;
	if (!i) return !1;
	if (r.parent.isTextblock) {
		if (n ? !n.endOfTextblock("forward", e) : r.parentOffset < r.parent.content.size) return !1;
		a = _r(r);
	}
	let o = a && a.nodeAfter;
	return !o || !O.isSelectable(o) ? !1 : (t && t(e.tr.setSelection(O.create(e.doc, a.pos)).scrollIntoView()), !0);
};
function _r(e) {
	if (!e.parent.type.spec.isolating) for (let t = e.depth - 1; t >= 0; t--) {
		let n = e.node(t);
		if (e.index(t) + 1 < n.childCount) return e.doc.resolve(e.after(t + 1));
		if (n.type.spec.isolating) break;
	}
	return null;
}
var vr = (e, t) => {
	let n = e.selection, r = n instanceof O, i;
	if (r) {
		if (n.node.isTextblock || !ln(e.doc, n.from)) return !1;
		i = n.from;
	} else if (i = fn(e.doc, n.from, -1), i == null) return !1;
	if (t) {
		let n = e.tr.join(i);
		r && n.setSelection(O.create(n.doc, i - e.doc.resolve(i).nodeBefore.nodeSize)), t(n.scrollIntoView());
	}
	return !0;
}, yr = (e, t) => {
	let n = e.selection, r;
	if (n instanceof O) {
		if (n.node.isTextblock || !ln(e.doc, n.to)) return !1;
		r = n.to;
	} else if (r = fn(e.doc, n.to, 1), r == null) return !1;
	return t && t(e.tr.join(r).scrollIntoView()), !0;
}, br = (e, t) => {
	let { $from: n, $to: r } = e.selection, i = n.blockRange(r), a = i && Jt(i);
	return a != null && (t && t(e.tr.lift(i, a).scrollIntoView()), !0);
}, xr = (e, t) => {
	let { $head: n, $anchor: r } = e.selection;
	return !n.parent.type.spec.code || !n.sameParent(r) ? !1 : (t && t(e.tr.insertText("\n").scrollIntoView()), !0);
};
function Sr(e) {
	for (let t = 0; t < e.edgeCount; t++) {
		let { type: n } = e.edge(t);
		if (n.isTextblock && !n.hasRequiredAttrs()) return n;
	}
	return null;
}
var Cr = (e, t) => {
	let { $head: n, $anchor: r } = e.selection;
	if (!n.parent.type.spec.code || !n.sameParent(r)) return !1;
	let i = n.node(-1), a = n.indexAfter(-1), o = Sr(i.contentMatchAt(a));
	if (!o || !i.canReplaceWith(a, a, o)) return !1;
	if (t) {
		let r = n.after(), i = e.tr.replaceWith(r, r, o.createAndFill());
		i.setSelection(E.near(i.doc.resolve(r), 1)), t(i.scrollIntoView());
	}
	return !0;
}, wr = (e, t) => {
	let n = e.selection, { $from: r, $to: i } = n;
	if (n instanceof Hn || r.parent.inlineContent || i.parent.inlineContent) return !1;
	let a = Sr(i.parent.contentMatchAt(i.indexAfter()));
	if (!a || !a.isTextblock) return !1;
	if (t) {
		let n = (!r.parentOffset && i.index() < i.parent.childCount ? r : i).pos, o = e.tr.insert(n, a.createAndFill());
		o.setSelection(D.create(o.doc, n + 1)), t(o.scrollIntoView());
	}
	return !0;
}, Tr = (e, t) => {
	let { $cursor: n } = e.selection;
	if (!n || n.parent.content.size) return !1;
	if (n.depth > 1 && n.after() != n.end(-1)) {
		let r = n.before();
		if (sn(e.doc, r)) return t && t(e.tr.split(r).scrollIntoView()), !0;
	}
	let r = n.blockRange(), i = r && Jt(r);
	return i != null && (t && t(e.tr.lift(r, i).scrollIntoView()), !0);
};
function Er(e) {
	return (t, n) => {
		if (t.selection instanceof O && t.selection.node.isBlock) {
			let { $from: e } = t.selection;
			return !e.parentOffset || !sn(t.doc, e.pos) ? !1 : (n && n(t.tr.split(e.pos).scrollIntoView()), !0);
		}
		if (!t.selection.$from.depth) return !1;
		let r = t.tr;
		!t.selection.empty && (t.selection instanceof D || t.selection instanceof Hn) && r.deleteSelection();
		let { $from: i } = r.selection, a = r.steps.length, o = [], s, c, l = !1, u = !1;
		for (let t = i.depth;; t--) if (i.node(t).isBlock) {
			l = i.end(t) == i.pos + (i.depth - t), u = i.start(t) == i.pos - (i.depth - t), c = Sr(i.node(t - 1).contentMatchAt(i.indexAfter(t - 1)));
			let n = e && e(i.parent, l, i);
			o.unshift(n || (l && c ? { type: c } : null)), s = t;
			break;
		} else {
			if (t == 1) return !1;
			o.unshift(null);
		}
		let d = i.pos, f = sn(r.doc, d, o.length, o);
		if (f ||= (o[0] = c ? { type: c } : null, sn(r.doc, d, o.length, o)), !f) return !1;
		if (r.split(d, o.length, o), !l && u && i.node(s).type != c) {
			let e = r.mapping.slice(a), t = e.map(i.before(s)), n = r.doc.resolve(t);
			c && i.node(s - 1).canReplaceWith(n.index(), n.index() + 1, c) && r.setNodeMarkup(e.map(i.before(s)), c);
		}
		return n && n(r.scrollIntoView()), !0;
	};
}
var Dr = Er(), Or = (e, t) => {
	let { $from: n, to: r } = e.selection, i, a = n.sharedDepth(r);
	return a != 0 && (i = n.before(a), t && t(e.tr.setSelection(O.create(e.doc, i))), !0);
}, kr = (e, t) => (t && t(e.tr.setSelection(new Hn(e.doc))), !0);
function Ar(e, t, n) {
	let r = t.nodeBefore, i = t.nodeAfter, a = t.index();
	return !r || !i || !r.type.compatibleContent(i.type) ? !1 : !r.content.size && t.parent.canReplace(a - 1, a) ? (n && n(e.tr.delete(t.pos - r.nodeSize, t.pos).scrollIntoView()), !0) : !t.parent.canReplace(a, a + 1) || !(i.isTextblock || ln(e.doc, t.pos)) ? !1 : (n && n(e.tr.join(t.pos).scrollIntoView()), !0);
}
function jr(e, t, n, r) {
	let i = t.nodeBefore, a = t.nodeAfter, o, s, c = i.type.spec.isolating || a.type.spec.isolating;
	if (!c && Ar(e, t, n)) return !0;
	let l = !c && t.parent.canReplace(t.index(), t.index() + 1);
	if (l && (o = (s = i.contentMatchAt(i.childCount)).findWrapping(a.type)) && s.matchType(o[0] || a.type).validEnd) {
		if (n) {
			let r = t.pos + a.nodeSize, s = b.empty;
			for (let e = o.length - 1; e >= 0; e--) s = b.from(o[e].create(null, s));
			s = b.from(i.copy(s));
			let c = e.tr.step(new Ht(t.pos - 1, r, t.pos, r, new S(s, 1, 0), o.length, !0)), l = c.doc.resolve(r + 2 * o.length);
			l.nodeAfter && l.nodeAfter.type == i.type && ln(c.doc, l.pos) && c.join(l.pos), n(c.scrollIntoView());
		}
		return !0;
	}
	let u = a.type.spec.isolating || r > 0 && c ? null : E.findFrom(t, 1), d = u && u.$from.blockRange(u.$to), f = d && Jt(d);
	if (f != null && f >= t.depth) return n && n(e.tr.lift(d, f).scrollIntoView()), !0;
	if (l && dr(a, "start", !0) && dr(i, "end")) {
		let r = i, o = [];
		for (; o.push(r), !r.isTextblock;) r = r.lastChild;
		let s = a, c = 1;
		for (; !s.isTextblock; s = s.firstChild) c++;
		if (r.canReplace(r.childCount, r.childCount, s.content)) {
			if (n) {
				let r = b.empty;
				for (let e = o.length - 1; e >= 0; e--) r = b.from(o[e].copy(r));
				n(e.tr.step(new Ht(t.pos - o.length, t.pos + a.nodeSize, t.pos + c, t.pos + a.nodeSize - c, new S(r, o.length, 0), 0, !0)).scrollIntoView());
			}
			return !0;
		}
	}
	return !1;
}
function Mr(e) {
	return function(t, n) {
		let r = t.selection, i = e < 0 ? r.$from : r.$to, a = i.depth;
		for (; i.node(a).isInline;) {
			if (!a) return !1;
			a--;
		}
		return i.node(a).isTextblock ? (n && n(t.tr.setSelection(D.create(t.doc, e < 0 ? i.start(a) : i.end(a)))), !0) : !1;
	};
}
var Nr = Mr(-1), Pr = Mr(1);
function Fr(e, t = null) {
	return function(n, r) {
		let { $from: i, $to: a } = n.selection, o = i.blockRange(a), s = o && Xt(o, e, t);
		return s ? (r && r(n.tr.wrap(o, s).scrollIntoView()), !0) : !1;
	};
}
function Ir(e, t = null) {
	return function(n, r) {
		let i = !1;
		for (let r = 0; r < n.selection.ranges.length && !i; r++) {
			let { $from: { pos: a }, $to: { pos: o } } = n.selection.ranges[r];
			n.doc.nodesBetween(a, o, (r, a) => {
				if (i) return !1;
				if (r.isTextblock && !r.hasMarkup(e, t)) {
					if (r.type == e) i = !0;
					else {
						let t = n.doc.resolve(a), r = t.index();
						i = t.parent.canReplaceWith(r, r + 1, e);
					}
				}
			});
		}
		if (!i) return !1;
		if (r) {
			let i = n.tr;
			for (let r = 0; r < n.selection.ranges.length; r++) {
				let { $from: { pos: a }, $to: { pos: o } } = n.selection.ranges[r];
				i.setBlockType(a, o, e, t);
			}
			r(i.scrollIntoView());
		}
		return !0;
	};
}
function Lr(...e) {
	return function(t, n, r) {
		for (let i = 0; i < e.length; i++) if (e[i](t, n, r)) return !0;
		return !1;
	};
}
var Rr = Lr(ar, sr, fr), zr = Lr(ar, hr, gr), Br = {
	Enter: Lr(xr, wr, Tr, Dr),
	"Mod-Enter": Cr,
	Backspace: Rr,
	"Mod-Backspace": Rr,
	"Shift-Backspace": Rr,
	Delete: zr,
	"Mod-Delete": zr,
	"Mod-a": kr
}, Vr = {
	"Ctrl-h": Br.Backspace,
	"Alt-Backspace": Br["Mod-Backspace"],
	"Ctrl-d": Br.Delete,
	"Ctrl-Alt-Backspace": Br["Mod-Delete"],
	"Alt-Delete": Br["Mod-Delete"],
	"Alt-d": Br["Mod-Delete"],
	"Ctrl-a": Nr,
	"Ctrl-e": Pr
};
for (let e in Br) Vr[e] = Br[e];
typeof navigator < "u" ? /Mac|iP(hone|[oa]d)/.test(navigator.platform) : typeof os < "u" && os.platform && os.platform();
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@tiptap+pm@3.31.3/node_modules/@tiptap/pm/dist/state/index.js
var Hr = /* @__PURE__ */ e({
	AllSelection: () => Hn,
	EditorState: () => er,
	NodeSelection: () => O,
	Plugin: () => k,
	PluginKey: () => ir,
	Selection: () => E,
	SelectionRange: () => Ln,
	TextSelection: () => D,
	Transaction: () => Yn
}), Ur = /* @__PURE__ */ e({
	ContentMatch: () => Oe,
	DOMParser: () => et,
	DOMSerializer: () => mt,
	Fragment: () => b,
	Mark: () => x,
	MarkType: () => Ye,
	Node: () => Ee,
	NodeRange: () => Te,
	NodeType: () => Ke,
	ReplaceError: () => le,
	ResolvedPos: () => xe,
	Schema: () => Xe,
	Slice: () => S
});
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/prosemirror-schema-list@1.5.1/node_modules/prosemirror-schema-list/dist/index.js
function Wr(e, t = null) {
	return function(n, r) {
		let { $from: i, $to: a } = n.selection, o = i.blockRange(a);
		if (!o) return !1;
		let s = r ? n.tr : null;
		return Gr(s, o, e, t) ? (r && r(s.scrollIntoView()), !0) : !1;
	};
}
function Gr(e, t, n, r = null) {
	let i = !1, a = t, o = t.$from.doc;
	if (t.depth >= 2 && t.$from.node(t.depth - 1).type.compatibleContent(n) && t.startIndex == 0) {
		if (t.$from.index(t.depth - 1) == 0) return !1;
		let e = o.resolve(t.start - 2);
		a = new Te(e, e, t.depth), t.endIndex < t.parent.childCount && (t = new Te(t.$from, o.resolve(t.$to.end(t.depth)), t.depth)), i = !0;
	}
	let s = Xt(a, n, r, t);
	return s ? (e && Kr(e, t, s, i, n), !0) : !1;
}
function Kr(e, t, n, r, i) {
	let a = b.empty;
	for (let e = n.length - 1; e >= 0; e--) a = b.from(n[e].type.create(n[e].attrs, a));
	e.step(new Ht(t.start - (r ? 2 : 0), t.end, t.start, t.end, new S(a, 0, 0), n.length, !0));
	let o = 0;
	for (let e = 0; e < n.length; e++) n[e].type == i && (o = e + 1);
	let s = n.length - o, c = t.start + n.length - (r ? 2 : 0), l = t.parent;
	for (let n = t.startIndex, r = t.endIndex, i = !0; n < r; n++, i = !1) !i && sn(e.doc, c, s) && (e.split(c, s), c += 2 * s), c += l.child(n).nodeSize;
	return e;
}
function qr(e) {
	return function(t, n) {
		let { $from: r, $to: i } = t.selection, a = r.blockRange(i, (t) => t.childCount > 0 && t.firstChild.type == e);
		return a ? n ? r.node(a.depth - 1).type == e ? Jr(t, n, e, a) : Yr(t, n, a) : !0 : !1;
	};
}
function Jr(e, t, n, r) {
	let i = e.tr, a = r.end, o = r.$to.end(r.depth);
	a < o && (i.step(new Ht(a - 1, o, a, o, new S(b.from(n.create(null, r.parent.copy())), 1, 0), 1, !0)), r = new Te(i.doc.resolve(r.$from.pos), i.doc.resolve(o), r.depth));
	let s = Jt(r);
	if (s == null) return !1;
	i.lift(r, s);
	let c = i.doc.resolve(i.mapping.map(a, -1) - 1);
	return ln(i.doc, c.pos) && c.nodeBefore.type == c.nodeAfter.type && i.join(c.pos), t(i.scrollIntoView()), !0;
}
function Yr(e, t, n) {
	let r = e.tr, i = n.parent;
	for (let e = n.end, t = n.endIndex - 1, a = n.startIndex; t > a; t--) e -= i.child(t).nodeSize, r.delete(e - 1, e + 1);
	let a = r.doc.resolve(n.start), o = a.nodeAfter;
	if (r.mapping.map(n.end) != n.start + a.nodeAfter.nodeSize) return !1;
	let s = n.startIndex == 0, c = n.endIndex == i.childCount, l = a.node(-1), u = a.index(-1);
	if (!l.canReplace(u + +!s, u + 1, o.content.append(c ? b.empty : b.from(i)))) return !1;
	let d = a.pos, f = d + o.nodeSize;
	return r.step(new Ht(d - +!!s, f + +!!c, d + 1, f - 1, new S((s ? b.empty : b.from(i.copy(b.empty))).append(c ? b.empty : b.from(i.copy(b.empty))), +!s, +!c), +!s)), t(r.scrollIntoView()), !0;
}
function Xr(e) {
	return function(t, n) {
		let { $from: r, $to: i } = t.selection, a = r.blockRange(i, (t) => t.childCount > 0 && t.firstChild.type == e);
		if (!a) return !1;
		let o = a.startIndex;
		if (o == 0) return !1;
		let s = a.parent, c = s.child(o - 1);
		if (c.type != e) return !1;
		if (n) {
			let r = c.lastChild && c.lastChild.type == s.type, i = b.from(r ? e.create() : null), o = new S(b.from(e.create(null, b.from(s.type.create(null, i)))), r ? 3 : 1, 0), l = a.start, u = a.end;
			n(t.tr.step(new Ht(l - (r ? 3 : 1), u, l, u, o, 1, !0)).scrollIntoView());
		}
		return !0;
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/prosemirror-view@1.42.3/node_modules/prosemirror-view/dist/index.js
var Zr = function(e) {
	for (var t = 0;; t++) if (e = e.previousSibling, !e) return t;
}, Qr = function(e) {
	let t = e.assignedSlot || e.parentNode;
	return t && t.nodeType == 11 ? t.host : t;
}, $r = null, ei = function(e, t, n) {
	let r = $r ||= document.createRange();
	return r.setEnd(e, n ?? e.nodeValue.length), r.setStart(e, t || 0), r;
}, ti = function() {
	$r = null;
}, ni = function(e, t, n, r) {
	return n && (ii(e, t, n, r, -1) || ii(e, t, n, r, 1));
}, ri = /^(img|br|input|textarea|hr)$/i;
function ii(e, t, n, r, i) {
	for (;;) {
		if (e == n && t == r) return !0;
		if (t == (i < 0 ? 0 : ai(e))) {
			let n = e.parentNode;
			if (!n || n.nodeType != 1 || li(e) || ri.test(e.nodeName) || e.contentEditable == "false") return !1;
			t = Zr(e) + (i < 0 ? 0 : 1), e = n;
		} else if (e.nodeType == 1) {
			let n = e.childNodes[t + (i < 0 ? -1 : 0)];
			if (n.nodeType == 1 && n.contentEditable == "false") {
				if (n.pmViewDesc?.ignoreForSelection) t += i;
				else return !1;
			} else e = n, t = i < 0 ? ai(e) : 0;
		} else return !1;
	}
}
function ai(e) {
	return e.nodeType == 3 ? e.nodeValue.length : e.childNodes.length;
}
function oi(e, t) {
	for (;;) {
		if (e.nodeType == 3 && t) return e;
		if (e.nodeType == 1 && t > 0) {
			if (e.contentEditable == "false") return null;
			e = e.childNodes[t - 1], t = ai(e);
		} else if (e.parentNode && !li(e)) t = Zr(e), e = e.parentNode;
		else return null;
	}
}
function si(e, t) {
	for (;;) {
		if (e.nodeType == 3 && t < e.nodeValue.length) return e;
		if (e.nodeType == 1 && t < e.childNodes.length) {
			if (e.contentEditable == "false") return null;
			e = e.childNodes[t], t = 0;
		} else if (e.parentNode && !li(e)) t = Zr(e) + 1, e = e.parentNode;
		else return null;
	}
}
function ci(e, t, n) {
	for (let r = t == 0, i = t == ai(e); r || i;) {
		if (e == n) return !0;
		let t = Zr(e);
		if (e = e.parentNode, !e) return !1;
		r &&= t == 0, i &&= t == ai(e);
	}
}
function li(e) {
	let t;
	for (let n = e; n && !(t = n.pmViewDesc); n = n.parentNode);
	return t && t.node && t.node.isBlock && (t.dom == e || t.contentDOM == e);
}
var ui = function(e) {
	return e.focusNode && ni(e.focusNode, e.focusOffset, e.anchorNode, e.anchorOffset);
};
function di(e, t) {
	let n = document.createEvent("Event");
	return n.initEvent("keydown", !0, !0), n.keyCode = e, n.key = n.code = t, n;
}
function fi(e) {
	let t = e.activeElement;
	for (; t && t.shadowRoot;) t = t.shadowRoot.activeElement;
	return t;
}
function pi(e, t, n) {
	if (e.caretPositionFromPoint) try {
		let r = e.caretPositionFromPoint(t, n);
		if (r) return {
			node: r.offsetNode,
			offset: Math.min(ai(r.offsetNode), r.offset)
		};
	} catch {}
	if (e.caretRangeFromPoint) {
		let r = e.caretRangeFromPoint(t, n);
		if (r) return {
			node: r.startContainer,
			offset: Math.min(ai(r.startContainer), r.startOffset)
		};
	}
}
var mi = typeof navigator < "u" ? navigator : null, hi = typeof document < "u" ? document : null, gi = mi && mi.userAgent || "", _i = /Edge\/(\d+)/.exec(gi), vi = /MSIE \d/.exec(gi), yi = /Trident\/(?:[7-9]|\d{2,})\..*rv:(\d+)/.exec(gi), bi = !!(vi || yi || _i), xi = vi ? document.documentMode : yi ? +yi[1] : _i ? +_i[1] : 0, Si = !bi && /gecko\/(\d+)/i.test(gi);
Si && +(/Firefox\/(\d+)/.exec(gi) || [0, 0])[1];
var Ci = !bi && /Chrome\/(\d+)/.exec(gi), wi = !!Ci, Ti = Ci ? +Ci[1] : 0, Ei = !bi && !!mi && /Apple Computer/.test(mi.vendor), Di = Ei && (/Mobile\/\w+/.test(gi) || !!mi && mi.maxTouchPoints > 2), Oi = Di || (mi ? /Mac/.test(mi.platform) : !1), ki = mi ? /Win/.test(mi.platform) : !1, Ai = /Android \d/.test(gi), ji = !!hi && "webkitFontSmoothing" in hi.documentElement.style, Mi = ji ? +(/\bAppleWebKit\/(\d+)/.exec(navigator.userAgent) || [0, 0])[1] : 0;
function Ni(e) {
	let t = e.defaultView && e.defaultView.visualViewport;
	return t ? {
		left: 0,
		right: t.width,
		top: 0,
		bottom: t.height
	} : {
		left: 0,
		right: e.documentElement.clientWidth,
		top: 0,
		bottom: e.documentElement.clientHeight
	};
}
function Pi(e, t) {
	return typeof e == "number" ? e : e[t];
}
function Fi(e) {
	let t = e.getBoundingClientRect(), n = t.width / e.offsetWidth || 1, r = t.height / e.offsetHeight || 1;
	return {
		left: t.left,
		right: t.left + e.clientWidth * n,
		top: t.top,
		bottom: t.top + e.clientHeight * r
	};
}
function Ii(e, t, n) {
	if (!Zi(t) && t.left == 0) return;
	let r = e.someProp("scrollThreshold") || 0, i = e.someProp("scrollMargin") || 5, a = e.dom.ownerDocument;
	for (let o = n || e.dom; o;) {
		if (o.nodeType != 1) {
			o = Qr(o);
			continue;
		}
		let e = o, n = e == a.body, s = n ? Ni(a) : Fi(e), c = 0, l = 0;
		if (t.top < s.top + Pi(r, "top") ? l = -(s.top - t.top + Pi(i, "top")) : t.bottom > s.bottom - Pi(r, "bottom") && (l = t.bottom - t.top > s.bottom - s.top ? t.top + Pi(i, "top") - s.top : t.bottom - s.bottom + Pi(i, "bottom")), t.left < s.left + Pi(r, "left") ? c = -(s.left - t.left + Pi(i, "left")) : t.right > s.right - Pi(r, "right") && (c = t.right - s.right + Pi(i, "right")), c || l) {
			if (n) a.defaultView.scrollBy(c, l);
			else {
				let n = e.scrollLeft, r = e.scrollTop;
				l && (e.scrollTop += l), c && (e.scrollLeft += c);
				let i = e.scrollLeft - n, a = e.scrollTop - r;
				t = {
					left: t.left - i,
					top: t.top - a,
					right: t.right - i,
					bottom: t.bottom - a
				};
			}
		}
		let u = n ? "fixed" : getComputedStyle(o).position;
		if (/^(fixed|sticky)$/.test(u)) break;
		o = u == "absolute" ? o.offsetParent : Qr(o);
	}
}
function Li(e) {
	let t = e.dom.getBoundingClientRect(), n = Math.max(0, t.top), r, i;
	for (let a = (t.left + t.right) / 2, o = n + 1; o < Math.min(innerHeight, t.bottom); o += 5) {
		let t = e.root.elementFromPoint(a, o);
		if (!t || t == e.dom || !e.dom.contains(t)) continue;
		let s = t.getBoundingClientRect();
		if (s.top >= n - 20) {
			r = t, i = s.top;
			break;
		}
	}
	return {
		refDOM: r,
		refTop: i,
		stack: Ri(e.dom)
	};
}
function Ri(e) {
	let t = [], n = e.ownerDocument;
	for (let r = e; r && (t.push({
		dom: r,
		top: r.scrollTop,
		left: r.scrollLeft
	}), e != n); r = Qr(r));
	return t;
}
function zi({ refDOM: e, refTop: t, stack: n }) {
	let r = e ? e.getBoundingClientRect().top : 0;
	Bi(n, r == 0 ? 0 : r - t);
}
function Bi(e, t) {
	for (let n = 0; n < e.length; n++) {
		let { dom: r, top: i, left: a } = e[n];
		r.scrollTop != i + t && (r.scrollTop = i + t), r.scrollLeft != a && (r.scrollLeft = a);
	}
}
var Vi = null;
function Hi(e) {
	if (e.setActive) return e.setActive();
	if (Vi) return e.focus(Vi);
	let t = Ri(e);
	e.focus(Vi == null ? { get preventScroll() {
		return Vi = { preventScroll: !0 }, !0;
	} } : void 0), Vi || (Vi = !1, Bi(t, 0));
}
function Ui(e, t) {
	let n, r = 2e8, i, a = 0, o = t.top, s = t.top, c, l;
	for (let u = e.firstChild, d = 0; u; u = u.nextSibling, d++) {
		let e;
		if (u.nodeType == 1) e = u.getClientRects();
		else if (u.nodeType == 3) e = ei(u).getClientRects();
		else continue;
		for (let f = 0; f < e.length; f++) {
			let p = e[f];
			if (p.top <= o && p.bottom >= s) {
				o = Math.max(p.bottom, o), s = Math.min(p.top, s);
				let e = p.left > t.left ? p.left - t.left : p.right < t.left ? t.left - p.right : 0;
				if (e < r) {
					n = u, r = e, i = e && n.nodeType == 3 ? {
						left: p.right < t.left ? p.right : p.left,
						top: t.top
					} : t, u.nodeType == 1 && e && (a = d + +(t.left >= (p.left + p.right) / 2));
					continue;
				}
			} else p.top > t.top && !c && p.left <= t.left && p.right >= t.left && (c = u, l = {
				left: Math.max(p.left, Math.min(p.right, t.left)),
				top: p.top
			});
			!n && (t.left >= p.right && t.top >= p.top || t.left >= p.left && t.top >= p.bottom) && (a = d + 1);
		}
	}
	return !n && c && (n = c, i = l, r = 0), n && n.nodeType == 3 ? Wi(n, i) : !n || r && n.nodeType == 1 ? {
		node: e,
		offset: a
	} : Ui(n, i);
}
function Wi(e, t) {
	let n = e.nodeValue.length, r = document.createRange(), i;
	for (let a = 0; a < n; a++) {
		r.setEnd(e, a + 1), r.setStart(e, a);
		let n = Qi(r, 1);
		if (n.top != n.bottom && Gi(t, n)) {
			i = {
				node: e,
				offset: a + +(t.left >= (n.left + n.right) / 2)
			};
			break;
		}
	}
	return r.detach(), i || {
		node: e,
		offset: 0
	};
}
function Gi(e, t) {
	return e.left >= t.left - 1 && e.left <= t.right + 1 && e.top >= t.top - 1 && e.top <= t.bottom + 1;
}
function Ki(e, t) {
	let n = e.parentNode;
	return n && /^li$/i.test(n.nodeName) && t.left < e.getBoundingClientRect().left ? n : e;
}
function qi(e, t, n) {
	let { node: r, offset: i } = Ui(t, n), a = -1;
	if (r.nodeType == 1 && !r.firstChild) {
		let e = r.getBoundingClientRect();
		a = e.left != e.right && n.left > (e.left + e.right) / 2 ? 1 : -1;
	}
	return e.docView.posFromDOM(r, i, a);
}
function Ji(e, t, n, r) {
	let i = -1;
	for (let n = t, a = !1; n != e.dom;) {
		let t = e.docView.nearestDesc(n, !0), o;
		if (!t) return null;
		if (t.dom.nodeType == 1 && (t.node.isBlock && t.parent || !t.contentDOM) && ((o = t.dom.getBoundingClientRect()).width || o.height) && (t.node.isBlock && t.parent && !/^T(R|BODY|HEAD|FOOT)$/.test(t.dom.nodeName) && (!a && o.left > r.left || o.top > r.top ? i = t.posBefore : (!a && o.right < r.left || o.bottom < r.top) && (i = t.posAfter), a = !0), !t.contentDOM && i < 0 && !t.node.isText)) return (t.node.isBlock ? r.top < (o.top + o.bottom) / 2 : r.left < (o.left + o.right) / 2) ? t.posBefore : t.posAfter;
		n = t.dom.parentNode;
	}
	return i > -1 ? i : e.docView.posFromDOM(t, n, -1);
}
function Yi(e, t, n) {
	let r = e.childNodes.length;
	if (r && n.top < n.bottom) for (let i = Math.max(0, Math.min(r - 1, Math.floor(r * (t.top - n.top) / (n.bottom - n.top)) - 2)), a = i;;) {
		let n = e.childNodes[a];
		if (n.nodeType == 1) {
			let e = n.getClientRects();
			for (let r = 0; r < e.length; r++) {
				let i = e[r];
				if (Gi(t, i)) return Yi(n, t, i);
			}
		}
		if ((a = (a + 1) % r) == i) break;
	}
	return e;
}
function Xi(e, t) {
	let n = e.dom.ownerDocument, r, i = 0, a = pi(n, t.left, t.top);
	a && ({node: r, offset: i} = a);
	let o = (e.root.elementFromPoint ? e.root : n).elementFromPoint(t.left, t.top), s;
	if (!o || !e.dom.contains(o.nodeType == 1 ? o : o.parentNode)) {
		let n = e.dom.getBoundingClientRect();
		if (!Gi(t, n) || (o = Yi(e.dom, t, n), !o)) return null;
	}
	if (Ei) for (let e = o; r && e; e = Qr(e)) e.draggable && (r = void 0);
	if (o = Ki(o, t), r) {
		if (Si && r.nodeType == 1 && (i = Math.min(i, r.childNodes.length), i < r.childNodes.length)) {
			let e = r.childNodes[i], n;
			e.nodeName == "IMG" && (n = e.getBoundingClientRect()).right <= t.left && n.bottom > t.top && i++;
		}
		let n;
		ji && i && r.nodeType == 1 && (n = r.childNodes[i - 1]).nodeType == 1 && n.contentEditable == "false" && n.getBoundingClientRect().top >= t.top && i--, r == e.dom && i == r.childNodes.length - 1 && r.lastChild.nodeType == 1 && t.top > r.lastChild.getBoundingClientRect().bottom ? s = e.state.doc.content.size : (i == 0 || r.nodeType != 1 || r.childNodes[i - 1].nodeName != "BR") && (s = Ji(e, r, i, t));
	}
	s ??= qi(e, o, t);
	let c = e.docView.nearestDesc(o, !0);
	return {
		pos: s,
		inside: c ? c.posAtStart - c.border : -1
	};
}
function Zi(e) {
	return e.top < e.bottom || e.left < e.right;
}
function Qi(e, t) {
	let n = e.getClientRects();
	if (n.length) {
		let e = n[t < 0 ? 0 : n.length - 1];
		if (Zi(e)) return e;
	}
	return Array.prototype.find.call(n, Zi) || e.getBoundingClientRect();
}
var $i = /[\u0590-\u05f4\u0600-\u06ff\u0700-\u08ac]/;
function ea(e, t, n) {
	let { node: r, offset: i, atom: a } = e.docView.domFromPos(t, n < 0 ? -1 : 1), o = ji || Si;
	if (r.nodeType == 3) {
		if (o && ($i.test(r.nodeValue) || (n < 0 ? !i : i == r.nodeValue.length))) {
			let e = Qi(ei(r, i, i), n);
			if (Si && i && /\s/.test(r.nodeValue[i - 1]) && i < r.nodeValue.length) {
				let t = Qi(ei(r, i - 1, i - 1), -1);
				if (t.top == e.top) {
					let n = Qi(ei(r, i, i + 1), -1);
					if (n.top != e.top) return ta(n, n.left < t.left);
				}
			}
			return e;
		}
		{
			let e = i, t = i, a = n < 0 ? 1 : -1;
			return n < 0 && !i ? (t++, a = -1) : n >= 0 && i == r.nodeValue.length ? (e--, a = 1) : n < 0 ? e-- : t++, ta(Qi(ei(r, e, t), a), a < 0);
		}
	}
	if (!e.state.doc.resolve(t - (a || 0)).parent.inlineContent) {
		if (a == null && i && (n < 0 || i == ai(r))) {
			let e = r.childNodes[i - 1];
			if (e.nodeType == 1) return na(e.getBoundingClientRect(), !1);
		}
		if (a == null && i < ai(r)) {
			let e = r.childNodes[i];
			if (e.nodeType == 1) return na(e.getBoundingClientRect(), !0);
		}
		return na(r.getBoundingClientRect(), n >= 0);
	}
	if (a == null && i && (n < 0 || i == ai(r))) {
		let e = r.childNodes[i - 1], t = e.nodeType == 3 ? ei(e, ai(e) - +!o) : e.nodeType == 1 && (e.nodeName != "BR" || !e.nextSibling) ? e : null;
		if (t) return ta(Qi(t, 1), !1);
	}
	if (a == null && i < ai(r)) {
		let e = r.childNodes[i];
		for (; e.pmViewDesc && e.pmViewDesc.ignoreForCoords;) e = e.nextSibling;
		let t = e ? e.nodeType == 3 ? ei(e, 0, +!o) : e.nodeType == 1 ? e : null : null;
		if (t) return ta(Qi(t, -1), !0);
	}
	return ta(Qi(r.nodeType == 3 ? ei(r) : r, -n), n >= 0);
}
function ta(e, t) {
	if (e.width == 0) return e;
	let n = t ? e.left : e.right;
	return {
		top: e.top,
		bottom: e.bottom,
		left: n,
		right: n
	};
}
function na(e, t) {
	if (e.height == 0) return e;
	let n = t ? e.top : e.bottom;
	return {
		top: n,
		bottom: n,
		left: e.left,
		right: e.right
	};
}
function ra(e, t, n) {
	let r = e.state, i = e.root.activeElement;
	r != t && e.updateState(t), i != e.dom && e.focus();
	try {
		return n();
	} finally {
		r != t && e.updateState(r), i != e.dom && i && i.focus();
	}
}
function ia(e, t, n) {
	let r = t.selection, i = n == "up" ? r.$from : r.$to;
	return ra(e, t, () => {
		let { node: t } = e.docView.domFromPos(i.pos, n == "up" ? -1 : 1);
		for (;;) {
			let n = e.docView.nearestDesc(t, !0);
			if (!n) break;
			if (n.node.isBlock) {
				t = n.contentDOM || n.dom;
				break;
			}
			t = n.dom.parentNode;
		}
		let r = ea(e, i.pos, 1);
		for (let e = t.firstChild; e; e = e.nextSibling) {
			let t;
			if (e.nodeType == 1) t = e.getClientRects();
			else if (e.nodeType == 3) t = ei(e, 0, e.nodeValue.length).getClientRects();
			else continue;
			for (let e = 0; e < t.length; e++) {
				let i = t[e];
				if (i.bottom > i.top + 1 && (n == "up" ? r.top - i.top > (i.bottom - r.top) * 2 : i.bottom - r.bottom > (r.bottom - i.top) * 2)) return !1;
			}
		}
		return !0;
	});
}
var aa = /[\u0590-\u08ac]/;
function oa(e, t, n) {
	let { $head: r } = t.selection;
	if (!r.parent.isTextblock) return !1;
	let i = r.parentOffset, a = !i, o = i == r.parent.content.size, s = e.domSelection();
	return s ? !aa.test(r.parent.textContent) || !s.modify ? n == "left" || n == "backward" ? a : o : ra(e, t, () => {
		let { focusNode: t, focusOffset: i, anchorNode: a, anchorOffset: o } = e.domSelectionRange(), c = s.caretBidiLevel;
		s.modify("move", n, "character");
		let l = r.depth ? e.docView.domAfterPos(r.before()) : e.dom, { focusNode: u, focusOffset: d } = e.domSelectionRange(), f = u && !l.contains(u.nodeType == 1 ? u : u.parentNode) || t == u && i == d;
		try {
			s.collapse(a, o), t && (t != a || i != o) && s.extend && s.extend(t, i);
		} catch {}
		return c != null && (s.caretBidiLevel = c), f;
	}) : r.pos == r.start() || r.pos == r.end();
}
var sa = null, ca = null, la = !1;
function ua(e, t, n) {
	return sa == t && ca == n ? la : (sa = t, ca = n, la = n == "up" || n == "down" ? ia(e, t, n) : oa(e, t, n));
}
var da = 0, fa = 1, pa = 2, ma = 3, ha = class {
	constructor(e, t, n, r) {
		this.parent = e, this.children = t, this.dom = n, this.contentDOM = r, this.dirty = da, n.pmViewDesc = this;
	}
	matchesWidget(e) {
		return !1;
	}
	matchesMark(e) {
		return !1;
	}
	matchesNode(e, t, n) {
		return !1;
	}
	matchesHack(e) {
		return !1;
	}
	parseRule(e) {
		return null;
	}
	stopEvent(e) {
		return !1;
	}
	get size() {
		let e = 0;
		for (let t = 0; t < this.children.length; t++) e += this.children[t].size;
		return e;
	}
	get border() {
		return 0;
	}
	destroy() {
		this.parent = void 0, this.dom.pmViewDesc == this && (this.dom.pmViewDesc = void 0);
		for (let e = 0; e < this.children.length; e++) this.children[e].destroy();
	}
	posBeforeChild(e) {
		for (let t = 0, n = this.posAtStart;; t++) {
			let r = this.children[t];
			if (r == e) return n;
			n += r.size;
		}
	}
	get posBefore() {
		return this.parent.posBeforeChild(this);
	}
	get posAtStart() {
		return this.parent ? this.parent.posBeforeChild(this) + this.border : 0;
	}
	get posAfter() {
		return this.posBefore + this.size;
	}
	get posAtEnd() {
		return this.posAtStart + this.size - 2 * this.border;
	}
	localPosFromDOM(e, t, n) {
		if (this.contentDOM && this.contentDOM.contains(e.nodeType == 1 ? e : e.parentNode)) {
			if (n < 0) {
				let n, r;
				if (e == this.contentDOM) n = e.childNodes[t - 1];
				else {
					for (; e.parentNode != this.contentDOM;) e = e.parentNode;
					n = e.previousSibling;
				}
				for (; n && !((r = n.pmViewDesc) && r.parent == this);) n = n.previousSibling;
				return n ? this.posBeforeChild(r) + r.size : this.posAtStart;
			}
			{
				let n, r;
				if (e == this.contentDOM) n = e.childNodes[t];
				else {
					for (; e.parentNode != this.contentDOM;) e = e.parentNode;
					n = e.nextSibling;
				}
				for (; n && !((r = n.pmViewDesc) && r.parent == this);) n = n.nextSibling;
				return n ? this.posBeforeChild(r) : this.posAtEnd;
			}
		}
		let r;
		if (e == this.dom && this.contentDOM) r = t > Zr(this.contentDOM);
		else if (this.contentDOM && this.contentDOM != this.dom && this.dom.contains(this.contentDOM)) r = e.compareDocumentPosition(this.contentDOM) & 2;
		else if (this.dom.firstChild) {
			if (t == 0) for (let t = e;; t = t.parentNode) {
				if (t == this.dom) {
					r = !1;
					break;
				}
				if (t.previousSibling) break;
			}
			if (r == null && t == e.childNodes.length) for (let t = e;; t = t.parentNode) {
				if (t == this.dom) {
					r = !0;
					break;
				}
				if (t.nextSibling) break;
			}
		}
		return r ?? n > 0 ? this.posAtEnd : this.posAtStart;
	}
	nearestDesc(e, t = !1) {
		for (let n = !0, r = e; r; r = r.parentNode) {
			let i = this.getDesc(r), a;
			if (i && (!t || i.node)) {
				if (n && (a = i.nodeDOM) && !(a.nodeType == 1 ? a.contains(e.nodeType == 1 ? e : e.parentNode) : a == e)) n = !1;
				else return i;
			}
		}
	}
	getDesc(e) {
		let t = e.pmViewDesc;
		for (let e = t; e; e = e.parent) if (e == this) return t;
	}
	posFromDOM(e, t, n) {
		for (let r = e; r; r = r.parentNode) {
			let i = this.getDesc(r);
			if (i) return i.localPosFromDOM(e, t, n);
		}
		return -1;
	}
	descAt(e) {
		for (let t = 0, n = 0; t < this.children.length; t++) {
			let r = this.children[t], i = n + r.size;
			if (n == e && i != n) {
				for (; !r.border && r.children.length;) for (let e = 0; e < r.children.length; e++) {
					let t = r.children[e];
					if (t.size) {
						r = t;
						break;
					}
				}
				return r;
			}
			if (e < i) return r.descAt(e - n - r.border);
			n = i;
		}
	}
	domFromPos(e, t) {
		if (!this.contentDOM) return {
			node: this.dom,
			offset: 0,
			atom: e + 1
		};
		let n = 0, r = 0;
		for (let t = 0; n < this.children.length; n++) {
			let i = this.children[n], a = t + i.size;
			if (a > e || i instanceof Sa) {
				r = e - t;
				break;
			}
			t = a;
		}
		if (r) return this.children[n].domFromPos(r - this.children[n].border, t);
		for (let e; n && !(e = this.children[n - 1]).size && e instanceof ga && e.side >= 0; n--);
		if (t <= 0) {
			let e, r = !0;
			for (; e = n ? this.children[n - 1] : null, e && e.dom.parentNode != this.contentDOM; n--, r = !1);
			return e && t && r && !e.border && !e.domAtom ? e.domFromPos(e.size, t) : {
				node: this.contentDOM,
				offset: e ? Zr(e.dom) + 1 : 0
			};
		}
		{
			let e, r = !0;
			for (; e = n < this.children.length ? this.children[n] : null, e && e.dom.parentNode != this.contentDOM; n++, r = !1);
			return e && r && !e.border && !e.domAtom ? e.domFromPos(0, t) : {
				node: this.contentDOM,
				offset: e ? Zr(e.dom) : this.contentDOM.childNodes.length
			};
		}
	}
	parseRange(e, t, n = 0) {
		if (this.children.length == 0) return {
			node: this.contentDOM,
			from: e,
			to: t,
			fromOffset: 0,
			toOffset: this.contentDOM.childNodes.length
		};
		let r = -1, i = -1;
		for (let a = n, o = 0;; o++) {
			let n = this.children[o], s = a + n.size;
			if (r == -1 && e <= s) {
				let i = a + n.border;
				if (e >= i && t <= s - n.border && n.node && n.contentDOM && this.contentDOM.contains(n.contentDOM)) return n.parseRange(e, t, i);
				e = a;
				for (let t = o; t > 0; t--) {
					let n = this.children[t - 1];
					if (n.size && n.dom.parentNode == this.contentDOM && !n.emptyChildAt(1)) {
						r = Zr(n.dom) + 1;
						break;
					}
					e -= n.size;
				}
				r == -1 && (r = 0);
			}
			if (r > -1 && (s > t || o == this.children.length - 1)) {
				t = s;
				for (let e = o + 1; e < this.children.length; e++) {
					let n = this.children[e];
					if (n.size && n.dom.parentNode == this.contentDOM && !n.emptyChildAt(-1)) {
						i = Zr(n.dom);
						break;
					}
					t += n.size;
				}
				i == -1 && (i = this.contentDOM.childNodes.length);
				break;
			}
			a = s;
		}
		return {
			node: this.contentDOM,
			from: e,
			to: t,
			fromOffset: r,
			toOffset: i
		};
	}
	emptyChildAt(e) {
		if (this.border || !this.contentDOM || !this.children.length) return !1;
		let t = this.children[e < 0 ? 0 : this.children.length - 1];
		return t.size == 0 || t.emptyChildAt(e);
	}
	domAfterPos(e) {
		let { node: t, offset: n } = this.domFromPos(e, 0);
		if (t.nodeType != 1 || n == t.childNodes.length) throw RangeError("No node after pos " + e);
		return t.childNodes[n];
	}
	setSelection(e, t, n, r = !1) {
		let i = Math.min(e, t), a = Math.max(e, t);
		for (let o = 0, s = 0; o < this.children.length; o++) {
			let c = this.children[o], l = s + c.size;
			if (i > s && a < l) return c.setSelection(e - s - c.border, t - s - c.border, n, r);
			s = l;
		}
		let o = this.domFromPos(e, e ? -1 : 1), s = t == e ? o : this.domFromPos(t, t ? -1 : 1), c = n.root.getSelection(), l = n.domSelectionRange(), u = !1;
		if ((Si || Ei) && e == t) {
			let { node: e, offset: t } = o;
			if (e.nodeType == 3) {
				if (u = !!(t && e.nodeValue[t - 1] == "\n"), u && t == e.nodeValue.length) for (let t = e, n; t; t = t.parentNode) {
					if (n = t.nextSibling) {
						n.nodeName == "BR" && (o = s = {
							node: n.parentNode,
							offset: Zr(n) + 1
						});
						break;
					}
					let e = t.pmViewDesc;
					if (e && e.node && e.node.isBlock) break;
				}
			} else {
				let n = e.childNodes[t - 1];
				u = n && (n.nodeName == "BR" || n.contentEditable == "false");
			}
		}
		if (Si && l.focusNode && l.focusNode != s.node && l.focusNode.nodeType == 1) {
			let e = l.focusNode.childNodes[l.focusOffset];
			e && e.contentEditable == "false" && (r = !0);
		}
		if (!(r || u && Ei) && ni(o.node, o.offset, l.anchorNode, l.anchorOffset) && ni(s.node, s.offset, l.focusNode, l.focusOffset)) return;
		let d = !1;
		if ((c.extend || e == t) && !(u && Si)) {
			c.collapse(o.node, o.offset);
			try {
				e != t && c.extend(s.node, s.offset), d = !0;
			} catch {}
		}
		if (!d) {
			if (e > t) {
				let e = o;
				o = s, s = e;
			}
			let n = document.createRange();
			n.setEnd(s.node, s.offset), n.setStart(o.node, o.offset), c.removeAllRanges(), c.addRange(n);
		}
	}
	ignoreMutation(e) {
		return !this.contentDOM && e.type != "selection";
	}
	get contentLost() {
		return this.contentDOM && this.contentDOM != this.dom && !this.dom.contains(this.contentDOM);
	}
	markDirty(e, t) {
		for (let n = 0, r = 0; r < this.children.length; r++) {
			let i = this.children[r], a = n + i.size;
			if (n == a ? e <= a && t >= n : e < a && t > n) {
				let r = n + i.border, o = a - i.border;
				if (e >= r && t <= o) {
					this.dirty = e == n || t == a ? pa : fa, e == r && t == o && (i.contentLost || i.dom.parentNode != this.contentDOM) ? i.dirty = ma : i.markDirty(e - r, t - r);
					return;
				}
				i.dirty = i.dom == i.contentDOM && i.dom.parentNode == this.contentDOM && !i.children.length ? pa : ma;
			}
			n = a;
		}
		this.dirty = pa;
	}
	markParentsDirty() {
		let e = 1;
		for (let t = this.parent; t; t = t.parent, e++) {
			let n = e == 1 ? pa : fa;
			t.dirty < n && (t.dirty = n);
		}
	}
	get domAtom() {
		return !1;
	}
	get ignoreForCoords() {
		return !1;
	}
	get ignoreForSelection() {
		return !1;
	}
	isText(e) {
		return !1;
	}
}, ga = class extends ha {
	constructor(e, t, n, r) {
		let i, a = t.type.toDOM;
		if (typeof a == "function" && (a = a(n, () => {
			if (!i) return r;
			if (i.parent) return i.parent.posBeforeChild(i);
		})), !t.type.spec.raw) {
			if (a.nodeType != 1) {
				let e = document.createElement("span");
				e.appendChild(a), a = e;
			}
			a.hasAttribute("contenteditable") || (a.contentEditable = "false"), a.classList.add("ProseMirror-widget");
		}
		super(e, [], a, null), this.widget = t, this.widget = t, i = this;
	}
	matchesWidget(e) {
		return this.dirty == da && e.type.eq(this.widget.type);
	}
	parseRule() {
		return { ignore: !0 };
	}
	stopEvent(e) {
		let t = this.widget.spec.stopEvent;
		return t ? t(e) : !1;
	}
	ignoreMutation(e) {
		return e.type != "selection" || this.widget.spec.ignoreSelection;
	}
	destroy() {
		this.widget.type.destroy(this.dom), super.destroy();
	}
	get domAtom() {
		return !0;
	}
	get ignoreForSelection() {
		return !!this.widget.type.spec.relaxedSide;
	}
	get side() {
		return this.widget.type.side;
	}
}, _a = class extends ha {
	constructor(e, t, n, r) {
		super(e, [], t, null), this.textDOM = n, this.text = r;
	}
	get size() {
		return this.text.length;
	}
	localPosFromDOM(e, t) {
		return e == this.textDOM ? this.posAtStart + t : this.posAtStart + (t ? this.size : 0);
	}
	domFromPos(e) {
		return {
			node: this.textDOM,
			offset: e
		};
	}
	ignoreMutation(e) {
		return e.type === "characterData" && e.target.nodeValue == e.oldValue;
	}
}, va = class e extends ha {
	constructor(e, t, n, r, i) {
		super(e, [], n, r), this.mark = t, this.spec = i;
	}
	static create(t, n, r, i) {
		let a = i.nodeViews[n.type.name], o = a && a(n, i, r);
		return (!o || !o.dom) && (o = mt.renderSpec(document, n.type.spec.toDOM(n, r), null, n.attrs)), new e(t, n, o.dom, o.contentDOM || o.dom, o);
	}
	parseRule() {
		return this.dirty & ma || this.mark.type.spec.reparseInView ? null : {
			mark: this.mark.type.name,
			attrs: this.mark.attrs,
			contentElement: this.contentDOM
		};
	}
	matchesMark(e) {
		return this.dirty != ma && this.mark.eq(e);
	}
	markDirty(e, t) {
		if (super.markDirty(e, t), this.dirty != da) {
			let e = this.parent;
			for (; !e.node;) e = e.parent;
			e.dirty < this.dirty && (e.dirty = this.dirty), this.dirty = da;
		}
	}
	slice(t, n, r) {
		let i = e.create(this.parent, this.mark, !0, r), a = this.children, o = this.size;
		n < o && (a = za(a, n, o, r)), t > 0 && (a = za(a, 0, t, r));
		for (let e = 0; e < a.length; e++) a[e].parent = i;
		return i.children = a, i;
	}
	ignoreMutation(e) {
		return this.spec.ignoreMutation ? this.spec.ignoreMutation(e) : super.ignoreMutation(e);
	}
	destroy() {
		this.spec.destroy && this.spec.destroy(), super.destroy();
	}
}, ya = class e extends ha {
	constructor(e, t, n, r, i, a, o) {
		super(e, [], i, a), this.node = t, this.outerDeco = n, this.innerDeco = r, this.nodeDOM = o;
	}
	static create(t, n, r, i, a, o) {
		let s = a.nodeViews[n.type.name], c, l = s && s(n, a, () => {
			if (!c) return o;
			if (c.parent) return c.parent.posBeforeChild(c);
		}, r, i), u = l && l.dom, d = l && l.contentDOM;
		if (n.isText) {
			if (!u) u = document.createTextNode(n.text);
			else if (u.nodeType != 3) throw RangeError("Text must be rendered as a DOM text node");
		} else if (!u) {
			let e = mt.renderSpec(document, n.type.spec.toDOM(n), null, n.attrs);
			({dom: u, contentDOM: d} = e);
		}
		!d && !n.isText && u.nodeName != "BR" && (u.hasAttribute("contenteditable") || (u.contentEditable = "false"), n.type.spec.draggable && (u.draggable = !0));
		let f = u;
		return u = Aa(u, r, n), l ? c = new Ca(t, n, r, i, u, d || null, f, l) : n.isText ? new xa(t, n, r, i, u, f) : new e(t, n, r, i, u, d || null, f);
	}
	parseRule(e) {
		if (this.node.type.spec.reparseInView) return null;
		let t = {
			node: this.node.type.name,
			attrs: this.node.attrs
		};
		if (this.node.type.whitespace == "pre" && (t.preserveWhitespace = "full"), !this.contentDOM) t.getContent = () => this.node.content;
		else if (!this.contentLost) t.contentElement = this.contentDOM;
		else {
			for (let e = this.children.length - 1; e >= 0; e--) {
				let n = this.children[e];
				if (this.dom.contains(n.dom.parentNode)) {
					t.contentElement = n.dom.parentNode;
					break;
				}
			}
			if (!t.contentElement) {
				let n = e && e.find((t) => t.nodeType == 1 && e.indexOf(t.parentNode) < 0 && this.dom.contains(t));
				n ? t.contentElement = n : t.getContent = () => b.empty;
			}
		}
		return t;
	}
	matchesNode(e, t, n) {
		return this.dirty == da && e.eq(this.node) && ja(t, this.outerDeco) && n.eq(this.innerDeco);
	}
	get size() {
		return this.node.nodeSize;
	}
	get border() {
		return +!this.node.isLeaf;
	}
	updateChildren(e, t) {
		let n = this.node.inlineContent, r = t, i = e.composing ? this.localCompositionInfo(e, t) : null, a = i && i.pos > -1 ? i : null, o = i && i.pos < 0, s = new Na(this, a && a.node, e);
		Ia(this.node, this.innerDeco, (t, i, a) => {
			t.spec.marks ? s.syncToMarks(t.spec.marks, n, e, i) : t.type.side >= 0 && !a && s.syncToMarks(i == this.node.childCount ? x.none : this.node.child(i).marks, n, e, i), s.placeWidget(t, e, r);
		}, (t, a, c, l) => {
			s.syncToMarks(t.marks, n, e, l);
			let u;
			s.findNodeMatch(t, a, c, l) || o && e.state.selection.from > r && e.state.selection.to < r + t.nodeSize && (u = s.findIndexWithChild(i.node)) > -1 && s.updateNodeAt(t, a, c, u, e) || s.updateNextNode(t, a, c, e, l, r) || s.addNode(t, a, c, e, r), r += t.nodeSize;
		}), s.syncToMarks([], n, e, 0), this.node.isTextblock && s.addTextblockHacks(), s.destroyRest(), (s.changed || this.dirty == pa) && (a && this.protectLocalComposition(e, a), wa(this.contentDOM, this.children, e), Di && La(this.dom));
	}
	localCompositionInfo(e, t) {
		let { from: n, to: r } = e.state.selection;
		if (!(e.state.selection instanceof D) || n < t || r > t + this.node.content.size) return null;
		let i = e.input.compositionNode;
		if (!i || !this.dom.contains(i.parentNode)) return null;
		if (this.node.inlineContent) {
			let e = i.nodeValue, a = Ra(this.node.content, e, n - t, r - t);
			return a < 0 ? null : {
				node: i,
				pos: a,
				text: e
			};
		}
		return {
			node: i,
			pos: -1,
			text: ""
		};
	}
	protectLocalComposition(e, { node: t, pos: n, text: r }) {
		if (this.getDesc(t)) return;
		let i = t;
		for (; i.parentNode != this.contentDOM; i = i.parentNode) {
			for (; i.previousSibling;) i.parentNode.removeChild(i.previousSibling);
			for (; i.nextSibling;) i.parentNode.removeChild(i.nextSibling);
			i.pmViewDesc && (i.pmViewDesc = void 0);
		}
		let a = new _a(this, i, t, r);
		e.input.compositionNodes.push(a), this.children = za(this.children, n, n + r.length, e, a);
	}
	update(e, t, n, r) {
		return this.dirty == ma || !e.sameMarkup(this.node) ? !1 : (this.updateInner(e, t, n, r), !0);
	}
	updateInner(e, t, n, r) {
		this.updateOuterDeco(t), this.node = e, this.innerDeco = n, this.contentDOM && this.updateChildren(r, this.posAtStart), this.dirty = da;
	}
	updateOuterDeco(e) {
		if (ja(e, this.outerDeco)) return;
		let t = this.nodeDOM.nodeType != 1, n = this.dom;
		this.dom = Oa(this.dom, this.nodeDOM, Da(this.outerDeco, this.node, t), Da(e, this.node, t)), this.dom != n && (n.pmViewDesc = void 0, this.dom.pmViewDesc = this), this.outerDeco = e;
	}
	selectNode() {
		this.nodeDOM.nodeType == 1 && (this.nodeDOM.classList.add("ProseMirror-selectednode"), (this.contentDOM || !this.node.type.spec.draggable) && (this.nodeDOM.draggable = !0));
	}
	deselectNode() {
		this.nodeDOM.nodeType == 1 && (this.nodeDOM.classList.remove("ProseMirror-selectednode"), (this.contentDOM || !this.node.type.spec.draggable) && this.nodeDOM.removeAttribute("draggable"));
	}
	get domAtom() {
		return this.node.isAtom;
	}
};
function ba(e, t, n, r, i) {
	Aa(r, t, e);
	let a = new ya(void 0, e, t, n, r, r, r);
	return a.contentDOM && a.updateChildren(i, 0), a;
}
var xa = class e extends ya {
	constructor(e, t, n, r, i, a) {
		super(e, t, n, r, i, null, a);
	}
	parseRule() {
		let e = this.nodeDOM.parentNode;
		for (; e && e != this.dom && !e.pmIsDeco;) e = e.parentNode;
		return { skip: e || !0 };
	}
	update(e, t, n, r) {
		return this.dirty == ma || this.dirty != da && !this.inParent() || !e.sameMarkup(this.node) ? !1 : (this.updateOuterDeco(t), (this.dirty != da || e.text != this.node.text) && e.text != this.nodeDOM.nodeValue && (this.nodeDOM.nodeValue = e.text, r.trackWrites == this.nodeDOM && (r.trackWrites = null)), this.node = e, this.dirty = da, !0);
	}
	inParent() {
		let e = this.parent.contentDOM;
		for (let t = this.nodeDOM; t; t = t.parentNode) if (t == e) return !0;
		return !1;
	}
	domFromPos(e) {
		return {
			node: this.nodeDOM,
			offset: e
		};
	}
	localPosFromDOM(e, t, n) {
		return e == this.nodeDOM ? this.posAtStart + Math.min(t, this.node.text.length) : super.localPosFromDOM(e, t, n);
	}
	ignoreMutation(e) {
		return e.type != "characterData" && e.type != "selection";
	}
	slice(t, n, r) {
		let i = this.node.cut(t, n), a = document.createTextNode(i.text);
		return new e(this.parent, i, this.outerDeco, this.innerDeco, a, a);
	}
	markDirty(e, t) {
		super.markDirty(e, t), this.dom != this.nodeDOM && (e == 0 || t == this.nodeDOM.nodeValue.length) && (this.dirty = ma);
	}
	get domAtom() {
		return !1;
	}
	isText(e) {
		return this.node.text == e;
	}
}, Sa = class extends ha {
	parseRule() {
		return { ignore: !0 };
	}
	matchesHack(e) {
		return this.dirty == da && this.dom.nodeName == e;
	}
	get domAtom() {
		return !0;
	}
	get ignoreForCoords() {
		return this.dom.nodeName == "IMG";
	}
}, Ca = class extends ya {
	constructor(e, t, n, r, i, a, o, s) {
		super(e, t, n, r, i, a, o), this.spec = s;
	}
	update(e, t, n, r) {
		if (this.dirty == ma) return !1;
		if (this.spec.update && (this.node.type == e.type || this.spec.multiType)) {
			let i = this.spec.update(e, t, n);
			return i && this.updateInner(e, t, n, r), i;
		}
		return !this.contentDOM && !e.isLeaf ? !1 : super.update(e, t, n, r);
	}
	selectNode() {
		this.spec.selectNode ? this.spec.selectNode() : super.selectNode();
	}
	deselectNode() {
		this.spec.deselectNode ? this.spec.deselectNode() : super.deselectNode();
	}
	setSelection(e, t, n, r) {
		this.spec.setSelection ? this.spec.setSelection(e, t, n.root) : super.setSelection(e, t, n, r);
	}
	destroy() {
		this.spec.destroy && this.spec.destroy(), super.destroy();
	}
	stopEvent(e) {
		return this.spec.stopEvent ? this.spec.stopEvent(e) : !1;
	}
	ignoreMutation(e) {
		return this.spec.ignoreMutation ? this.spec.ignoreMutation(e) : super.ignoreMutation(e);
	}
};
function wa(e, t, n) {
	let r = e.firstChild, i = !1;
	for (let a = 0; a < t.length; a++) {
		let o = t[a], s = o.dom;
		if (s.parentNode == e) {
			for (; s != r;) r = Ma(r), i = !0;
			r = r.nextSibling;
		} else i = !0, e.insertBefore(s, r);
		if (o instanceof va) {
			let t = r ? r.previousSibling : e.lastChild;
			wa(o.contentDOM, o.children, n), r = t ? t.nextSibling : e.firstChild;
		}
	}
	for (; r;) r = Ma(r), i = !0;
	i && n.trackWrites == e && (n.trackWrites = null);
}
var Ta = function(e) {
	e && (this.nodeName = e);
};
Ta.prototype = Object.create(null);
var Ea = [new Ta()];
function Da(e, t, n) {
	if (e.length == 0) return Ea;
	let r = n ? Ea[0] : new Ta(), i = [r];
	for (let a = 0; a < e.length; a++) {
		let o = e[a].type.attrs;
		if (o) {
			o.nodeName && i.push(r = new Ta(o.nodeName));
			for (let e in o) {
				let a = o[e];
				a != null && (n && i.length == 1 && i.push(r = new Ta(t.isInline ? "span" : "div")), e == "class" ? r.class = (r.class ? r.class + " " : "") + a : e == "style" ? r.style = (r.style ? r.style + ";" : "") + a : e != "nodeName" && (r[e] = a));
			}
		}
	}
	return i;
}
function Oa(e, t, n, r) {
	if (n == Ea && r == Ea) return t;
	let i = t;
	for (let t = 0; t < r.length; t++) {
		let a = r[t], o = n[t];
		if (t) {
			let t;
			o && o.nodeName == a.nodeName && i != e && (t = i.parentNode) && t.nodeName.toLowerCase() == a.nodeName ? i = t : (t = document.createElement(a.nodeName), t.pmIsDeco = !0, t.appendChild(i), o = Ea[0], i = t);
		}
		ka(i, o || Ea[0], a);
	}
	return i;
}
function ka(e, t, n) {
	for (let r in t) r != "class" && r != "style" && r != "nodeName" && !(r in n) && e.removeAttribute(r);
	for (let r in n) r != "class" && r != "style" && r != "nodeName" && n[r] != t[r] && e.setAttribute(r, n[r]);
	if (t.class != n.class) {
		let r = t.class ? t.class.split(" ").filter(Boolean) : [], i = n.class ? n.class.split(" ").filter(Boolean) : [];
		for (let t = 0; t < r.length; t++) i.indexOf(r[t]) == -1 && e.classList.remove(r[t]);
		for (let t = 0; t < i.length; t++) r.indexOf(i[t]) == -1 && e.classList.add(i[t]);
		e.classList.length == 0 && e.removeAttribute("class");
	}
	if (t.style != n.style) {
		if (t.style) {
			let n = /\s*([\w\-\xa1-\uffff]+)\s*:(?:"(?:\\.|[^"])*"|'(?:\\.|[^'])*'|\(.*?\)|[^;])*/g, r;
			for (; r = n.exec(t.style);) e.style.removeProperty(r[1]);
		}
		n.style && (e.style.cssText += n.style);
	}
}
function Aa(e, t, n) {
	return Oa(e, e, Ea, Da(t, n, e.nodeType != 1));
}
function ja(e, t) {
	if (e.length != t.length) return !1;
	for (let n = 0; n < e.length; n++) if (!e[n].type.eq(t[n].type)) return !1;
	return !0;
}
function Ma(e) {
	let t = e.nextSibling;
	return e.parentNode.removeChild(e), t;
}
var Na = class {
	constructor(e, t, n) {
		this.lock = t, this.view = n, this.index = 0, this.stack = [], this.changed = !1, this.top = e, this.preMatch = Pa(e.node.content, e);
	}
	destroyBetween(e, t) {
		if (e != t) {
			for (let n = e; n < t; n++) this.top.children[n].destroy();
			this.top.children.splice(e, t - e), this.changed = !0;
		}
	}
	destroyRest() {
		this.destroyBetween(this.index, this.top.children.length);
	}
	syncToMarks(e, t, n, r) {
		let i = 0, a = this.stack.length >> 1, o = Math.min(a, e.length);
		for (; i < o && (i == a - 1 ? this.top : this.stack[i + 1 << 1]).matchesMark(e[i]) && e[i].type.spec.spanning !== !1;) i++;
		for (; i < a;) this.destroyRest(), this.top.dirty = da, this.index = this.stack.pop(), this.top = this.stack.pop(), a--;
		for (; a < e.length;) {
			this.stack.push(this.top, this.index + 1);
			let i = -1, o = this.top.children.length;
			r < this.preMatch.index && (o = Math.min(this.index + 3, o));
			for (let t = this.index; t < o; t++) {
				let n = this.top.children[t];
				if (n.matchesMark(e[a]) && !this.isLocked(n.dom)) {
					i = t;
					break;
				}
			}
			if (i < 0 && this.index < this.top.children.length) {
				let t = this.top.children[this.index];
				t instanceof va && t.dirty != ma && t.mark.type == e[a].type && t.spec.update && !this.isLocked(t.dom) && t.spec.update(e[a]) && (t.mark = e[a], i = this.index, this.changed = !0);
			}
			if (i > -1) i > this.index && (this.changed = !0, this.destroyBetween(this.index, i)), this.top = this.top.children[this.index];
			else {
				let r = va.create(this.top, e[a], t, n);
				this.top.children.splice(this.index, 0, r), this.top = r, this.changed = !0;
			}
			this.index = 0, a++;
		}
	}
	findNodeMatch(e, t, n, r) {
		let i = -1, a;
		if (r >= this.preMatch.index && (a = this.preMatch.matches[r - this.preMatch.index]).parent == this.top && a.matchesNode(e, t, n)) i = this.top.children.indexOf(a, this.index);
		else for (let r = this.index, a = Math.min(this.top.children.length, r + 5); r < a; r++) {
			let a = this.top.children[r];
			if (a.matchesNode(e, t, n) && !this.preMatch.matched.has(a)) {
				i = r;
				break;
			}
		}
		return i < 0 ? !1 : (this.destroyBetween(this.index, i), this.index++, !0);
	}
	updateNodeAt(e, t, n, r, i) {
		let a = this.top.children[r];
		return a.dirty == ma && a.dom == a.contentDOM && (a.dirty = pa), a.update(e, t, n, i) ? (this.destroyBetween(this.index, r), this.index++, !0) : !1;
	}
	findIndexWithChild(e) {
		for (;;) {
			let t = e.parentNode;
			if (!t) return -1;
			if (t == this.top.contentDOM) {
				let t = e.pmViewDesc;
				if (t) {
					for (let e = this.index; e < this.top.children.length; e++) if (this.top.children[e] == t) return e;
				}
				return -1;
			}
			e = t;
		}
	}
	updateNextNode(e, t, n, r, i, a) {
		for (let o = this.index; o < this.top.children.length; o++) {
			let s = this.top.children[o];
			if (s instanceof ya) {
				let c = this.preMatch.matched.get(s);
				if (c != null && c != i) return !1;
				let l = s.dom, u, d = this.isLocked(l) && !(e.isText && s.node && s.node.isText && s.nodeDOM.nodeValue == e.text && s.dirty != ma && ja(t, s.outerDeco));
				if (!d && s.update(e, t, n, r)) return this.destroyBetween(this.index, o), s.dom != l && (this.changed = !0), this.index++, !0;
				if (!d && (u = this.recreateWrapper(s, e, t, n, r, a))) return this.destroyBetween(this.index, o), this.top.children[this.index] = u, u.contentDOM && (u.dirty = pa, u.updateChildren(r, a + 1), u.dirty = da), this.changed = !0, this.index++, !0;
				break;
			}
		}
		return !1;
	}
	recreateWrapper(e, t, n, r, i, a) {
		if (e.dirty || t.isAtom || !e.children.length || !e.node.content.eq(t.content) || !ja(n, e.outerDeco) || !r.eq(e.innerDeco)) return null;
		let o = ya.create(this.top, t, n, r, i, a);
		if (o.contentDOM) {
			o.children = e.children, e.children = [];
			for (let e of o.children) e.parent = o;
		}
		return e.destroy(), o;
	}
	addNode(e, t, n, r, i) {
		let a = ya.create(this.top, e, t, n, r, i);
		a.contentDOM && a.updateChildren(r, i + 1), this.top.children.splice(this.index++, 0, a), this.changed = !0;
	}
	placeWidget(e, t, n) {
		let r = this.index < this.top.children.length ? this.top.children[this.index] : null;
		if (r && r.matchesWidget(e) && (e == r.widget || !r.widget.type.toDOM.parentNode)) this.index++;
		else {
			let r = new ga(this.top, e, t, n);
			this.top.children.splice(this.index++, 0, r), this.changed = !0;
		}
	}
	addTextblockHacks() {
		let e = this.top.children[this.index - 1], t = this.top;
		for (; e instanceof va;) t = e, e = t.children[t.children.length - 1];
		(!e || !(e instanceof xa) || /\n$/.test(e.node.text) || this.view.requiresGeckoHackNode && /\s$/.test(e.node.text)) && ((Ei || wi) && e && e.dom.contentEditable == "false" && this.addHackNode("IMG", t), this.addHackNode("BR", this.top));
	}
	addHackNode(e, t) {
		if (t == this.top && this.index < t.children.length && t.children[this.index].matchesHack(e)) this.index++;
		else {
			let n = document.createElement(e);
			e == "IMG" && (n.className = "ProseMirror-separator", n.alt = ""), e == "BR" && (n.className = "ProseMirror-trailingBreak");
			let r = new Sa(this.top, [], n, null);
			t == this.top ? t.children.splice(this.index++, 0, r) : t.children.push(r), this.changed = !0;
		}
	}
	isLocked(e) {
		return this.lock && (e == this.lock || e.nodeType == 1 && e.contains(this.lock.parentNode));
	}
};
function Pa(e, t) {
	let n = t, r = n.children.length, i = e.childCount, a = /* @__PURE__ */ new Map(), o = [];
	outer: for (; i > 0;) {
		let s;
		for (;;) if (r) {
			let e = n.children[r - 1];
			if (e instanceof va) n = e, r = e.children.length;
			else {
				s = e, r--;
				break;
			}
		} else if (n == t) break outer;
		else r = n.parent.children.indexOf(n), n = n.parent;
		let c = s.node;
		if (c) {
			if (c != e.child(i - 1)) break;
			--i, a.set(s, i), o.push(s);
		}
	}
	return {
		index: i,
		matched: a,
		matches: o.reverse()
	};
}
function Fa(e, t) {
	return e.type.side - t.type.side;
}
function Ia(e, t, n, r) {
	let i = t.locals(e), a = 0;
	if (i.length == 0) {
		for (let n = 0; n < e.childCount; n++) {
			let o = e.child(n);
			r(o, i, t.forChild(a, o), n), a += o.nodeSize;
		}
		return;
	}
	let o = 0, s = [], c = null;
	for (let l = 0;;) {
		let u, d;
		for (; o < i.length && i[o].to == a;) {
			let e = i[o++];
			e.widget && (u ? (d ||= [u]).push(e) : u = e);
		}
		if (u) {
			if (d) {
				d.sort(Fa);
				for (let e = 0; e < d.length; e++) n(d[e], l, !!c);
			} else n(u, l, !!c);
		}
		let f, p;
		if (c) p = -1, f = c, c = null;
		else if (l < e.childCount) p = l, f = e.child(l++);
		else break;
		for (let e = 0; e < s.length; e++) s[e].to <= a && s.splice(e--, 1);
		for (; o < i.length && i[o].from <= a && i[o].to > a;) s.push(i[o++]);
		let m = a + f.nodeSize;
		if (f.isText) {
			let e = m;
			o < i.length && i[o].from < e && (e = i[o].from);
			for (let t = 0; t < s.length; t++) s[t].to < e && (e = s[t].to);
			e < m && (c = f.cut(e - a), f = f.cut(0, e - a), m = e, p = -1);
		} else for (; o < i.length && i[o].to < m;) o++;
		let h = f.isInline && !f.isLeaf ? s.filter((e) => !e.inline) : s.slice();
		r(f, h, t.forChild(a, f), p), a = m;
	}
}
function La(e) {
	if (e.nodeName == "UL" || e.nodeName == "OL") {
		let t = e.style.cssText;
		e.style.cssText = t + "; list-style: square !important", window.getComputedStyle(e).listStyle, e.style.cssText = t;
	}
}
function Ra(e, t, n, r) {
	for (let i = 0, a = 0; i < e.childCount && a <= r;) {
		let o = e.child(i++), s = a;
		if (a += o.nodeSize, !o.isText) continue;
		let c = o.text;
		for (; i < e.childCount;) {
			let t = e.child(i++);
			if (a += t.nodeSize, !t.isText) break;
			c += t.text;
		}
		if (a >= n) {
			if (a >= r && c.slice(r - t.length - s, r - s) == t) return r - t.length;
			let e = s < r ? c.lastIndexOf(t, r - s - 1) : -1;
			if (e >= 0 && e + t.length + s >= n) return s + e;
			if (n == r && c.length >= r + t.length - s && c.slice(r - s, r - s + t.length) == t) return r;
		}
	}
	return -1;
}
function za(e, t, n, r, i) {
	let a = [];
	for (let o = 0, s = 0; o < e.length; o++) {
		let c = e[o], l = s, u = s += c.size;
		l >= n || u <= t ? a.push(c) : (l < t && a.push(c.slice(0, t - l, r)), i &&= (a.push(i), void 0), u > n && a.push(c.slice(n - l, c.size, r)));
	}
	return a;
}
function Ba(e, t = null) {
	let n = e.domSelectionRange(), r = e.state.doc;
	if (!n.focusNode) return null;
	let i = e.docView.nearestDesc(n.focusNode), a = i && i.size == 0, o = e.docView.posFromDOM(n.focusNode, n.focusOffset, 1);
	if (o < 0) return null;
	let s = r.resolve(o), c, l;
	if (ui(n)) {
		for (c = o; i && !i.node;) i = i.parent;
		let e = i.node;
		if (i && e.isAtom && O.isSelectable(e) && i.parent && !(e.isInline && ci(n.focusNode, n.focusOffset, i.dom))) {
			let e = i.posBefore;
			l = new O(o == e ? s : r.resolve(e));
		}
	} else {
		if (n instanceof e.dom.ownerDocument.defaultView.Selection && n.rangeCount > 1) {
			let t = o, i = o;
			for (let r = 0; r < n.rangeCount; r++) {
				let a = n.getRangeAt(r);
				t = Math.min(t, e.docView.posFromDOM(a.startContainer, a.startOffset, 1)), i = Math.max(i, e.docView.posFromDOM(a.endContainer, a.endOffset, -1));
			}
			if (t < 0) return null;
			[c, o] = i == e.state.selection.anchor ? [i, t] : [t, i], s = r.resolve(o);
		} else c = e.docView.posFromDOM(n.anchorNode, n.anchorOffset, 1);
		if (c < 0) return null;
	}
	let u = r.resolve(c);
	if (!l) {
		let n = t == "pointer" || e.state.selection.head < s.pos && !a ? 1 : -1;
		l = Za(e, u, s, n);
	}
	return l;
}
function Va(e) {
	return e.editable ? e.hasFocus() : $a(e) && document.activeElement && document.activeElement.contains(e.dom);
}
function Ha(e, t = !1) {
	let n = e.state.selection;
	if (Ya(e, n), !Va(e)) return;
	let r = e.input.mouseDown;
	if (!t && wi && r) {
		let t = e.domSelectionRange(), n = e.domObserver.currentSelection;
		if (t.anchorNode && n.anchorNode && ni(t.anchorNode, t.anchorOffset, n.anchorNode, n.anchorOffset) && r.delaySelUpdate()) {
			e.domObserver.setCurSelection();
			return;
		}
	}
	if (e.domObserver.disconnectSelection(), e.cursorWrapper) Ja(e);
	else {
		let { anchor: r, head: i } = n, a, o;
		Ua && !(n instanceof D) && (n.$from.parent.inlineContent || (a = Wa(e, n.from)), !n.empty && !n.$from.parent.inlineContent && (o = Wa(e, n.to))), e.docView.setSelection(r, i, e, t), Ua && (a && Ka(a), o && Ka(o)), n.visible ? e.dom.classList.remove("ProseMirror-hideselection") : (e.dom.classList.add("ProseMirror-hideselection"), "onselectionchange" in document && qa(e));
	}
	e.domObserver.setCurSelection(), e.domObserver.connectSelection();
}
var Ua = Ei || wi && Ti < 63;
function Wa(e, t) {
	let { node: n, offset: r } = e.docView.domFromPos(t, 0), i = r < n.childNodes.length ? n.childNodes[r] : null, a = r ? n.childNodes[r - 1] : null;
	if (Ei && i && i.contentEditable == "false") return Ga(i);
	if ((!i || i.contentEditable == "false") && (!a || a.contentEditable == "false")) {
		if (i) return Ga(i);
		if (a) return Ga(a);
	}
}
function Ga(e) {
	return e.contentEditable = "true", Ei && e.draggable && (e.draggable = !1, e.wasDraggable = !0), e;
}
function Ka(e) {
	e.contentEditable = "false", e.wasDraggable &&= (e.draggable = !0, null);
}
function qa(e) {
	let t = e.dom.ownerDocument;
	t.removeEventListener("selectionchange", e.input.hideSelectionGuard);
	let n = e.domSelectionRange(), r = n.anchorNode, i = n.anchorOffset;
	t.addEventListener("selectionchange", e.input.hideSelectionGuard = () => {
		(n.anchorNode != r || n.anchorOffset != i) && (t.removeEventListener("selectionchange", e.input.hideSelectionGuard), setTimeout(() => {
			(!Va(e) || e.state.selection.visible) && e.dom.classList.remove("ProseMirror-hideselection");
		}, 20));
	});
}
function Ja(e) {
	let t = e.domSelection();
	if (!t) return;
	let n = e.cursorWrapper.dom, r = n.nodeName == "IMG";
	r ? t.collapse(n.parentNode, Zr(n) + 1) : t.collapse(n, 0), !r && !e.state.selection.visible && bi && xi <= 11 && (n.disabled = !0, n.disabled = !1);
}
function Ya(e, t) {
	if (t instanceof O) {
		let n = e.docView.descAt(t.from);
		n != e.lastSelectedViewDesc && (Xa(e), n && n.selectNode(), e.lastSelectedViewDesc = n);
	} else Xa(e);
}
function Xa(e) {
	e.lastSelectedViewDesc &&= (e.lastSelectedViewDesc.parent && e.lastSelectedViewDesc.deselectNode(), void 0);
}
function Za(e, t, n, r) {
	return e.someProp("createSelectionBetween", (r) => r(e, t, n)) || D.between(t, n, r);
}
function Qa(e) {
	return e.editable && !e.hasFocus() ? !1 : $a(e);
}
function $a(e) {
	let t = e.domSelectionRange();
	if (!t.anchorNode) return !1;
	try {
		return e.dom.contains(t.anchorNode.nodeType == 3 ? t.anchorNode.parentNode : t.anchorNode) && (e.editable || e.dom.contains(t.focusNode.nodeType == 3 ? t.focusNode.parentNode : t.focusNode));
	} catch {
		return !1;
	}
}
function eo(e) {
	let t = e.docView.domFromPos(e.state.selection.anchor, 0), n = e.domSelectionRange();
	return ni(t.node, t.offset, n.anchorNode, n.anchorOffset);
}
function to(e, t) {
	let { $anchor: n, $head: r } = e.selection, i = t > 0 ? n.max(r) : n.min(r), a = i.parent.inlineContent ? i.depth ? e.doc.resolve(t > 0 ? i.after() : i.before()) : null : i;
	return a && E.findFrom(a, t);
}
function no(e, t) {
	return e.dispatch(e.state.tr.setSelection(t).scrollIntoView()), !0;
}
function ro(e, t, n) {
	let r = e.state.selection;
	if (r instanceof D) {
		if (n.indexOf("s") > -1) {
			let { $head: n } = r, i = n.textOffset ? null : t < 0 ? n.nodeBefore : n.nodeAfter;
			if (!i || i.isText || !i.isLeaf) return !1;
			let a = e.state.doc.resolve(n.pos + i.nodeSize * (t < 0 ? -1 : 1));
			return no(e, new D(r.$anchor, a));
		}
		if (!r.empty) return !1;
		if (e.endOfTextblock(t > 0 ? "forward" : "backward")) {
			let n = to(e.state, t);
			return n && n instanceof O ? no(e, n) : !1;
		}
		if (!(Oi && n.indexOf("m") > -1)) {
			let n = r.$head, i = n.textOffset ? null : t < 0 ? n.nodeBefore : n.nodeAfter, a;
			if (!i || i.isText) return !1;
			let o = t < 0 ? n.pos - i.nodeSize : n.pos;
			return i.isAtom || (a = e.docView.descAt(o)) && !a.contentDOM ? O.isSelectable(i) ? no(e, new O(t < 0 ? e.state.doc.resolve(n.pos - i.nodeSize) : n)) : ji ? no(e, new D(e.state.doc.resolve(t < 0 ? o : o + i.nodeSize))) : !1 : !1;
		}
	} else if (r instanceof O && r.node.isInline) return no(e, new D(t > 0 ? r.$to : r.$from));
	else {
		let n = to(e.state, t);
		return n ? no(e, n) : !1;
	}
}
function io(e) {
	return e.nodeType == 3 ? e.nodeValue.length : e.childNodes.length;
}
function ao(e, t) {
	let n = e.pmViewDesc;
	return n && n.size == 0 && (t < 0 || e.nextSibling || e.nodeName != "BR");
}
function oo(e, t) {
	return t < 0 ? so(e) : co(e);
}
function so(e) {
	let t = e.domSelectionRange(), n = t.focusNode, r = t.focusOffset;
	if (!n) return;
	let i, a, o = !1;
	for (Si && n.nodeType == 1 && r < io(n) && ao(n.childNodes[r], -1) && (o = !0);;) if (r > 0) {
		if (n.nodeType != 1) break;
		{
			let e = n.childNodes[r - 1];
			if (ao(e, -1)) i = n, a = --r;
			else if (e.nodeType == 3) n = e, r = n.nodeValue.length;
			else break;
		}
	} else if (lo(n)) break;
	else {
		let t = n.previousSibling;
		for (; t && ao(t, -1);) i = n.parentNode, a = Zr(t), t = t.previousSibling;
		if (t) n = t, r = io(n);
		else {
			if (n = n.parentNode, n == e.dom) break;
			r = 0;
		}
	}
	o ? po(e, n, r) : i && po(e, i, a);
}
function co(e) {
	let t = e.domSelectionRange(), n = t.focusNode, r = t.focusOffset;
	if (!n) return;
	let i = io(n), a, o;
	for (;;) if (r < i) {
		if (n.nodeType != 1) break;
		let e = n.childNodes[r];
		if (ao(e, 1)) a = n, o = ++r;
		else break;
	} else if (lo(n)) break;
	else {
		let t = n.nextSibling;
		for (; t && ao(t, 1);) a = t.parentNode, o = Zr(t) + 1, t = t.nextSibling;
		if (t) n = t, r = 0, i = io(n);
		else {
			if (n = n.parentNode, n == e.dom) break;
			r = i = 0;
		}
	}
	a && po(e, a, o);
}
function lo(e) {
	let t = e.pmViewDesc;
	return t && t.node && t.node.isBlock;
}
function uo(e, t) {
	for (; e && t == e.childNodes.length && !li(e);) t = Zr(e) + 1, e = e.parentNode;
	for (; e && t < e.childNodes.length;) {
		let n = e.childNodes[t];
		if (n.nodeType == 3) return n;
		if (n.nodeType == 1 && n.contentEditable == "false") break;
		e = n, t = 0;
	}
}
function fo(e, t) {
	for (; e && !t && !li(e);) t = Zr(e), e = e.parentNode;
	for (; e && t;) {
		let n = e.childNodes[t - 1];
		if (n.nodeType == 3) return n;
		if (n.nodeType == 1 && n.contentEditable == "false") break;
		e = n, t = e.childNodes.length;
	}
}
function po(e, t, n) {
	if (t.nodeType != 3) {
		let e, r;
		(r = uo(t, n)) ? (t = r, n = 0) : (e = fo(t, n)) && (t = e, n = e.nodeValue.length);
	}
	let r = e.domSelection();
	if (!r) return;
	if (ui(r)) {
		let e = document.createRange();
		e.setEnd(t, n), e.setStart(t, n), r.removeAllRanges(), r.addRange(e);
	} else r.extend && r.extend(t, n);
	e.domObserver.setCurSelection();
	let { state: i } = e;
	setTimeout(() => {
		e.state == i && Ha(e);
	}, 50);
}
function mo(e, t) {
	let n = e.state.doc.resolve(t);
	if (!(wi || ki) && n.parent.inlineContent) {
		let r = e.coordsAtPos(t);
		if (t > n.start()) {
			let n = e.coordsAtPos(t - 1), i = (n.top + n.bottom) / 2;
			if (i > r.top && i < r.bottom && Math.abs(n.left - r.left) > 1) return n.left < r.left ? "ltr" : "rtl";
		}
		if (t < n.end()) {
			let n = e.coordsAtPos(t + 1), i = (n.top + n.bottom) / 2;
			if (i > r.top && i < r.bottom && Math.abs(n.left - r.left) > 1) return n.left > r.left ? "ltr" : "rtl";
		}
	}
	return getComputedStyle(e.dom).direction == "rtl" ? "rtl" : "ltr";
}
function ho(e, t, n) {
	let r = e.state.selection;
	if (r instanceof D && !r.empty || n.indexOf("s") > -1 || Oi && n.indexOf("m") > -1) return !1;
	let { $from: i, $to: a } = r;
	if (!i.parent.inlineContent || e.endOfTextblock(t < 0 ? "up" : "down")) {
		let n = to(e.state, t);
		if (n && n instanceof O) return no(e, n);
	}
	if (!i.parent.inlineContent) {
		let n = t < 0 ? i : a, o = r instanceof Hn ? E.near(n, t) : E.findFrom(n, t);
		return o ? no(e, o) : !1;
	}
	return !1;
}
function go(e, t) {
	if (!(e.state.selection instanceof D)) return !0;
	let { $head: n, $anchor: r, empty: i } = e.state.selection;
	if (!n.sameParent(r)) return !0;
	if (!i) return !1;
	if (e.endOfTextblock(t > 0 ? "forward" : "backward")) return !0;
	let a = !n.textOffset && (t < 0 ? n.nodeBefore : n.nodeAfter);
	if (a && !a.isText) {
		let r = e.state.tr;
		return t < 0 ? r.delete(n.pos - a.nodeSize, n.pos) : r.delete(n.pos, n.pos + a.nodeSize), e.dispatch(r), !0;
	}
	return !1;
}
function _o(e, t, n) {
	e.domObserver.stop(), t.contentEditable = n, e.domObserver.start();
}
function vo(e) {
	if (!Ei || e.state.selection.$head.parentOffset > 0) return !1;
	let { focusNode: t, focusOffset: n } = e.domSelectionRange();
	if (t && t.nodeType == 1 && n == 0 && t.firstChild && t.firstChild.contentEditable == "false") {
		let n = t.firstChild;
		_o(e, n, "true"), setTimeout(() => _o(e, n, "false"), 20);
	}
	return !1;
}
function yo(e) {
	let t = "";
	return e.ctrlKey && (t += "c"), e.metaKey && (t += "m"), e.altKey && (t += "a"), e.shiftKey && (t += "s"), t;
}
function bo(e, t) {
	let n = t.keyCode, r = yo(t);
	if (n == 8 || Oi && n == 72 && r == "c") return go(e, -1) || oo(e, -1);
	if (n == 46 && !t.shiftKey || Oi && n == 68 && r == "c") return go(e, 1) || oo(e, 1);
	if (n == 13 || n == 27) return !0;
	if (n == 37 || Oi && n == 66 && r == "c") {
		let t = n == 37 ? mo(e, e.state.selection.from) == "ltr" ? -1 : 1 : -1;
		return ro(e, t, r) || oo(e, t);
	}
	if (n == 39 || Oi && n == 70 && r == "c") {
		let t = n == 39 ? mo(e, e.state.selection.from) == "ltr" ? 1 : -1 : 1;
		return ro(e, t, r) || oo(e, t);
	}
	return n == 38 || Oi && n == 80 && r == "c" ? ho(e, -1, r) || oo(e, -1) : n == 40 || Oi && n == 78 && r == "c" ? vo(e) || ho(e, 1, r) || oo(e, 1) : !(r != (Oi ? "m" : "c") || n != 66 && n != 73 && n != 89 && n != 90);
}
function xo(e, t) {
	e.someProp("transformCopied", (n) => {
		t = n(t, e);
	});
	let n = [], { content: r, openStart: i, openEnd: a } = t;
	for (; i > 1 && a > 1 && r.childCount == 1 && r.firstChild.childCount == 1;) {
		i--, a--;
		let e = r.firstChild;
		n.push(e.type.name, e.attrs == e.type.defaultAttrs ? null : e.attrs), r = e.content;
	}
	let o = e.someProp("clipboardSerializer") || mt.fromSchema(e.state.schema), s = jo(), c = s.createElement("div");
	c.appendChild(o.serializeFragment(r, { document: s }));
	let l = c.firstChild, u, d = 0;
	for (; l && l.nodeType == 1 && (u = Ao[l.nodeName.toLowerCase()]);) {
		for (let e = u.length - 1; e >= 0; e--) {
			let t = s.createElement(u[e]);
			for (; c.firstChild;) t.appendChild(c.firstChild);
			c.appendChild(t), d++;
		}
		l = c.firstChild;
	}
	return l && l.nodeType == 1 && l.setAttribute("data-pm-slice", `${i} ${a}${d ? ` -${d}` : ""} ${JSON.stringify(n)}`), {
		dom: c,
		text: e.someProp("clipboardTextSerializer", (n) => n(t, e)) || t.content.textBetween(0, t.content.size, "\n\n"),
		slice: t
	};
}
function So(e, t, n, r, i) {
	let a = i.parent.type.spec.code, o, s;
	if (!n && !t) return null;
	let c = !!t && (r || a || !n);
	if (c) {
		if (e.someProp("transformPastedText", (n) => {
			t = n(t, a || r, e);
		}), a) return s = new S(b.from(e.state.schema.text(t.replace(/\r\n?/g, "\n"))), 0, 0), e.someProp("transformPasted", (t) => {
			s = t(s, e, !0);
		}), s;
		let n = e.someProp("clipboardTextParser", (n) => n(t, i, r, e));
		if (n) s = n;
		else {
			let n = i.marks(), { schema: r } = e.state, a = mt.fromSchema(r);
			o = document.createElement("div"), t.split(/(?:\r\n?|\n)+/).forEach((e) => {
				let t = o.appendChild(document.createElement("p"));
				e && t.appendChild(a.serializeNode(r.text(e, n)));
			});
		}
	} else e.someProp("transformPastedHTML", (t) => {
		n = t(n, e);
	}), o = Po(n), ji && Fo(o);
	let l = o && o.querySelector("[data-pm-slice]"), u = l && /^(\d+) (\d+)(?: -(\d+))? (.*)/.exec(l.getAttribute("data-pm-slice") || "");
	if (u && u[3]) for (let e = +u[3]; e > 0; e--) {
		let e = o.firstChild;
		for (; e && e.nodeType != 1;) e = e.nextSibling;
		if (!e) break;
		o = e;
	}
	if (s ||= (e.someProp("clipboardParser") || e.someProp("domParser") || et.fromSchema(e.state.schema)).parseSlice(o, {
		preserveWhitespace: !!(c || u),
		context: i,
		ruleFromNode(e) {
			return e.nodeName == "BR" && !e.nextSibling && e.parentNode && !Co.test(e.parentNode.nodeName) ? { ignore: !0 } : null;
		}
	}), u) s = Io(ko(s, +u[1], +u[2]), u[4]);
	else if (s = S.maxOpen(wo(s.content, i), !0), s.openStart || s.openEnd) {
		let e = 0, t = 0;
		for (let t = s.content.firstChild; e < s.openStart && !t.type.spec.isolating; e++, t = t.firstChild);
		for (let e = s.content.lastChild; t < s.openEnd && !e.type.spec.isolating; t++, e = e.lastChild);
		s = ko(s, e, t);
	}
	return e.someProp("transformPasted", (t) => {
		s = t(s, e, c);
	}), s;
}
var Co = /^(a|abbr|acronym|b|cite|code|del|em|i|ins|kbd|label|output|q|ruby|s|samp|span|strong|sub|sup|time|u|tt|var)$/i;
function wo(e, t) {
	if (e.childCount < 2) return e;
	for (let n = t.depth; n >= 0; n--) {
		let r = t.node(n).contentMatchAt(t.index(n)), i, a = [];
		if (e.forEach((e) => {
			if (!a) return;
			let t = r.findWrapping(e.type), n;
			if (!t) return a = null;
			if (n = a.length && i.length && Eo(t, i, e, a[a.length - 1], 0)) a[a.length - 1] = n;
			else {
				a.length && (a[a.length - 1] = Do(a[a.length - 1], i.length));
				let n = To(e, t);
				a.push(n), r = r.matchType(n.type), i = t;
			}
		}), a) return b.from(a);
	}
	return e;
}
function To(e, t, n = 0) {
	for (let r = t.length - 1; r >= n; r--) e = t[r].create(null, b.from(e));
	return e;
}
function Eo(e, t, n, r, i) {
	if (i < e.length && i < t.length && e[i] == t[i]) {
		let a = Eo(e, t, n, r.lastChild, i + 1);
		if (a) return r.copy(r.content.replaceChild(r.childCount - 1, a));
		if (r.contentMatchAt(r.childCount).matchType(i == e.length - 1 ? n.type : e[i + 1])) return r.copy(r.content.append(b.from(To(n, e, i + 1))));
	}
}
function Do(e, t) {
	if (t == 0) return e;
	let n = e.content.replaceChild(e.childCount - 1, Do(e.lastChild, t - 1)), r = e.contentMatchAt(e.childCount).fillBefore(b.empty, !0);
	return e.copy(n.append(r));
}
function Oo(e, t, n, r, i, a) {
	let o = t < 0 ? e.firstChild : e.lastChild, s = o.content;
	return e.childCount > 1 && (a = 0), i < r - 1 && (s = Oo(s, t, n, r, i + 1, a)), i >= n && (s = t < 0 ? o.contentMatchAt(0).fillBefore(s, a <= i).append(s) : s.append(o.contentMatchAt(o.childCount).fillBefore(b.empty, !0))), e.replaceChild(t < 0 ? 0 : e.childCount - 1, o.copy(s));
}
function ko(e, t, n) {
	return t < e.openStart && (e = new S(Oo(e.content, -1, t, e.openStart, 0, e.openEnd), t, e.openEnd)), n < e.openEnd && (e = new S(Oo(e.content, 1, n, e.openEnd, 0, 0), e.openStart, n)), e;
}
var Ao = {
	thead: ["table"],
	tbody: ["table"],
	tfoot: ["table"],
	caption: ["table"],
	colgroup: ["table"],
	col: ["table", "colgroup"],
	tr: ["table", "tbody"],
	td: [
		"table",
		"tbody",
		"tr"
	],
	th: [
		"table",
		"tbody",
		"tr"
	]
};
function jo() {
	return document.implementation.createHTMLDocument("title");
}
var Mo = null;
function No(e) {
	let t = window.trustedTypes;
	if (!t) return e;
	if (!Mo) {
		if (Mo = t.defaultPolicy) try {
			return Mo.createHTML(e);
		} catch {}
		Mo = t.createPolicy("ProseMirrorClipboard", { createHTML: (e) => e });
	}
	return Mo.createHTML(e);
}
function Po(e) {
	let t = /^(\s*<meta [^>]*>)*/.exec(e);
	t && (e = e.slice(t[0].length));
	let n = jo(), r = n.body, i = /<([a-z][^>\s]+)/i.exec(e), a;
	if ((a = i && Ao[i[1].toLowerCase()]) && (e = a.map((e) => "<" + e + ">").join("") + e + a.map((e) => "</" + e + ">").reverse().join("")), r.innerHTML = No(e), a) for (let e = 0; e < a.length; e++) r = r.querySelector(a[e]) || r;
	for (let e = 0; e < n.styleSheets.length; e++) {
		let t = n.styleSheets[e];
		for (let e = 0; e < t.rules.length; e++) {
			let n = t.rules[e];
			if (n instanceof CSSStyleRule) {
				let e = r.querySelectorAll(n.selectorText);
				for (let t = 0; t < e.length; t++) e[t].style.cssText += n.style.cssText;
			}
		}
	}
	return r;
}
function Fo(e) {
	let t = e.querySelectorAll(wi ? "span:not([class]):not([style])" : "span.Apple-converted-space");
	for (let n = 0; n < t.length; n++) {
		let r = t[n];
		r.childNodes.length == 1 && r.textContent == "\xA0" && r.parentNode && r.parentNode.replaceChild(e.ownerDocument.createTextNode(" "), r);
	}
}
function Io(e, t) {
	if (!e.size) return e;
	let n = e.content.firstChild.type.schema, r;
	try {
		r = JSON.parse(t);
	} catch {
		return e;
	}
	let { content: i, openStart: a, openEnd: o } = e;
	for (let e = r.length - 2; e >= 0; e -= 2) {
		let t = n.nodes[r[e]];
		if (!t || t.hasRequiredAttrs()) break;
		try {
			t.checkAttrs(r[e + 1]);
		} catch {
			break;
		}
		i = b.from(t.create(r[e + 1], i)), a++, o++;
	}
	return new S(i, a, o);
}
var Lo = {}, Ro = {}, zo = {
	touchstart: !0,
	touchmove: !0
}, Bo = class {
	constructor() {
		this.shiftKey = !1, this.mouseDown = null, this.lastKeyCode = null, this.lastKeyCodeTime = 0, this.lastClick = {
			time: 0,
			x: 0,
			y: 0,
			type: "",
			button: 0
		}, this.lastSelectionOrigin = null, this.lastSelectionTime = 0, this.lastIOSEnter = 0, this.lastIOSEnterFallbackTimeout = -1, this.lastFocus = 0, this.lastTouch = 0, this.lastChromeDelete = 0, this.composing = !1, this.compositionNode = null, this.composingTimeout = -1, this.compositionNodes = [], this.compositionEndedAt = -2e8, this.compositionID = 1, this.badSafariComposition = !1, this.compositionPendingChanges = 0, this.domChangeCount = 0, this.eventHandlers = Object.create(null), this.hideSelectionGuard = null;
	}
};
function Vo(e) {
	for (let t in Lo) {
		let n = Lo[t];
		e.dom.addEventListener(t, e.input.eventHandlers[t] = (t) => {
			Ko(e, t) && !Go(e, t) && (e.editable || !(t.type in Ro)) && n(e, t);
		}, zo[t] ? { passive: !0 } : void 0);
	}
	Ei && e.dom.addEventListener("input", () => null), Wo(e);
}
function Ho(e, t) {
	e.input.lastSelectionOrigin = t, e.input.lastSelectionTime = Date.now();
}
function Uo(e) {
	e.input.mouseDown && e.input.mouseDown.done(), e.domObserver.stop();
	for (let t in e.input.eventHandlers) e.dom.removeEventListener(t, e.input.eventHandlers[t]);
	clearTimeout(e.input.composingTimeout), clearTimeout(e.input.lastIOSEnterFallbackTimeout);
}
function Wo(e) {
	e.someProp("handleDOMEvents", (t) => {
		for (let n in t) e.input.eventHandlers[n] || e.dom.addEventListener(n, e.input.eventHandlers[n] = (t) => Go(e, t));
	});
}
function Go(e, t) {
	return e.someProp("handleDOMEvents", (n) => {
		let r = n[t.type];
		return r ? r(e, t) || t.defaultPrevented : !1;
	});
}
function Ko(e, t) {
	if (!t.bubbles) return !0;
	if (t.defaultPrevented) return !1;
	for (let n = t.target; n != e.dom; n = n.parentNode) if (!n || n.nodeType == 11 || n.pmViewDesc && n.pmViewDesc.stopEvent(t)) return !1;
	return !0;
}
function qo(e, t) {
	!Go(e, t) && Lo[t.type] && (e.editable || !(t.type in Ro)) && Lo[t.type](e, t);
}
Ro.keydown = (e, t) => {
	let n = t;
	if (e.input.shiftKey = n.keyCode == 16 || n.shiftKey, !ds(e) && (e.input.lastKeyCode = n.keyCode, e.input.lastKeyCodeTime = Date.now(), !(Ai && wi && n.keyCode == 13))) {
		if (n.keyCode != 229 && e.domObserver.forceFlush(), Di && n.keyCode == 13 && !n.ctrlKey && !n.altKey && !n.metaKey) {
			let t = Date.now();
			e.input.lastIOSEnter = t, e.input.lastIOSEnterFallbackTimeout = setTimeout(() => {
				e.input.lastIOSEnter == t && (e.someProp("handleKeyDown", (t) => t(e, di(13, "Enter"))), e.input.lastIOSEnter = 0);
			}, 200);
		} else e.someProp("handleKeyDown", (t) => t(e, n)) || bo(e, n) ? n.preventDefault() : Ho(e, "key");
	}
}, Ro.keyup = (e, t) => {
	t.keyCode == 16 && (e.input.shiftKey = !1);
}, Ro.keypress = (e, t) => {
	let n = t;
	if (ds(e) || !n.charCode || n.ctrlKey && !n.altKey || Oi && n.metaKey) return;
	if (e.someProp("handleKeyPress", (t) => t(e, n))) {
		n.preventDefault();
		return;
	}
	let r = e.state.selection;
	if (!(r instanceof D) || !r.$from.sameParent(r.$to)) {
		let t = String.fromCharCode(n.charCode), i = () => e.state.tr.insertText(t).scrollIntoView();
		!/[\r\n]/.test(t) && !e.someProp("handleTextInput", (n) => n(e, r.$from.pos, r.$to.pos, t, i)) && e.dispatch(i()), n.preventDefault();
	}
};
function Jo(e) {
	return {
		left: e.clientX,
		top: e.clientY
	};
}
function Yo(e, t) {
	let n = t.x - e.clientX, r = t.y - e.clientY;
	return n * n + r * r < 100;
}
function Xo(e, t, n, r, i) {
	if (r == -1) return !1;
	let a = e.state.doc.resolve(r);
	for (let r = a.depth + 1; r > 0; r--) if (e.someProp(t, (t) => r > a.depth ? t(e, n, a.nodeAfter, a.before(r), i, !0) : t(e, n, a.node(r), a.before(r), i, !1))) return !0;
	return !1;
}
function Zo(e, t, n) {
	if (e.focused || e.focus(), e.state.selection.eq(t)) return;
	let r = e.state.tr.setSelection(t);
	n == "pointer" && r.setMeta("pointer", !0), e.dispatch(r);
}
function Qo(e, t) {
	if (t == -1) return !1;
	let n = e.state.doc.resolve(t), r = n.nodeAfter;
	return r && r.isAtom && O.isSelectable(r) ? (Zo(e, new O(n), "pointer"), !0) : !1;
}
function $o(e, t) {
	if (t == -1) return !1;
	let n = e.state.selection, r, i;
	n instanceof O && (r = n.node);
	let a = e.state.doc.resolve(t);
	for (let e = a.depth + 1; e > 0; e--) {
		let t = e > a.depth ? a.nodeAfter : a.node(e);
		if (O.isSelectable(t)) {
			i = r && n.$from.depth > 0 && e >= n.$from.depth && a.before(n.$from.depth + 1) == n.$from.pos ? a.before(n.$from.depth) : a.before(e);
			break;
		}
	}
	return i != null && (Zo(e, O.create(e.state.doc, i), "pointer"), !0);
}
function es(e, t, n, r, i) {
	return Xo(e, "handleClickOn", t, n, r) || e.someProp("handleClick", (n) => n(e, t, r)) || (i ? $o(e, n) : Qo(e, n));
}
function ts(e, t, n, r) {
	return Xo(e, "handleDoubleClickOn", t, n, r) || e.someProp("handleDoubleClick", (n) => n(e, t, r));
}
function ns(e, t, n, r) {
	return Xo(e, "handleTripleClickOn", t, n, r) || e.someProp("handleTripleClick", (n) => n(e, t, r)) || rs(e, n, r);
}
function rs(e, t, n) {
	if (n.button != 0) return !1;
	let r = is(e, t, !0), i = e.state.doc;
	return r ? (Zo(e, r, "pointer"), r instanceof D && i.eq(e.state.doc) && (e.input.mouseDown = new us(e, r)), !0) : !1;
}
function is(e, t, n) {
	let r = e.state.doc;
	if (t == -1) return r.inlineContent ? D.create(r, 0, r.content.size) : null;
	let i = r.resolve(t);
	for (let e = i.depth + 1; e > 0; e--) {
		let t = e > i.depth ? i.nodeAfter : i.node(e), a = i.before(e);
		if (t.inlineContent) return D.create(r, a + 1, a + 1 + t.content.size);
		if (n && O.isSelectable(t)) return O.create(r, a);
	}
	return null;
}
function as(e) {
	return _s(e);
}
var ss = Oi ? "metaKey" : "ctrlKey";
Lo.mousedown = (e, t) => {
	let n = t;
	e.input.shiftKey = n.shiftKey;
	let r = as(e), i = Date.now(), a = "singleClick";
	i - e.input.lastClick.time < 500 && Yo(n, e.input.lastClick) && !n[ss] && e.input.lastClick.button == n.button && (e.input.lastClick.type == "singleClick" ? a = "doubleClick" : e.input.lastClick.type == "doubleClick" && (a = "tripleClick")), e.input.lastClick = {
		time: i,
		x: n.clientX,
		y: n.clientY,
		type: a,
		button: n.button
	}, e.input.mouseDown && e.input.mouseDown.done();
	let o = e.posAtCoords(Jo(n));
	o && (a == "singleClick" ? e.input.mouseDown = new ls(e, o, n, !!r) : (a == "doubleClick" ? ts : ns)(e, o.pos, o.inside, n) ? n.preventDefault() : Ho(e, "pointer"));
};
var cs = class {
	constructor(e) {
		this.view = e, this.mightDrag = null, e.root.addEventListener("mouseup", this.up = this.up.bind(this)), e.root.addEventListener("mousemove", this.move = this.move.bind(this));
	}
	up(e) {
		this.done();
	}
	move(e) {
		e.buttons == 0 && this.done();
	}
	done() {
		this.view.root.removeEventListener("mouseup", this.up), this.view.root.removeEventListener("mousemove", this.move), this.view.input.mouseDown == this && (this.view.input.mouseDown = null);
	}
	delaySelUpdate() {
		return !1;
	}
}, ls = class extends cs {
	constructor(e, t, n, r) {
		super(e), this.pos = t, this.event = n, this.flushed = r, this.delayedSelectionSync = !1, this.startDoc = e.state.doc, this.selectNode = !!n[ss], this.allowDefault = n.shiftKey;
		let i, a;
		if (t.inside > -1) i = e.state.doc.nodeAt(t.inside), a = t.inside;
		else {
			let n = e.state.doc.resolve(t.pos);
			i = n.parent, a = n.depth ? n.before() : 0;
		}
		let o = r ? null : n.target, s = o ? e.docView.nearestDesc(o, !0) : null;
		this.target = s && s.nodeDOM.nodeType == 1 ? s.nodeDOM : null;
		let { selection: c } = e.state;
		n.button == 0 && (i.type.spec.draggable && i.type.spec.selectable !== !1 || c instanceof O && c.from <= a && c.to > a) && (this.mightDrag = {
			node: i,
			pos: a,
			addAttr: !(!this.target || this.target.draggable),
			setUneditable: !!(this.target && Si && !this.target.hasAttribute("contentEditable"))
		}), this.target && this.mightDrag && (this.mightDrag.addAttr || this.mightDrag.setUneditable) && (this.view.domObserver.stop(), this.mightDrag.addAttr && (this.target.draggable = !0), this.mightDrag.setUneditable && setTimeout(() => {
			this.view.input.mouseDown == this && this.target.setAttribute("contentEditable", "false");
		}, 20), this.view.domObserver.start()), Ho(e, "pointer");
	}
	done() {
		super.done(), this.mightDrag && this.target && (this.view.domObserver.stop(), this.mightDrag.addAttr && this.target.removeAttribute("draggable"), this.mightDrag.setUneditable && this.target.removeAttribute("contentEditable"), this.view.domObserver.start()), this.delayedSelectionSync && setTimeout(() => {
			this.view.isDestroyed || Ha(this.view);
		});
	}
	up(e) {
		if (this.done(), !this.view.dom.contains(e.target)) return;
		let t = this.pos;
		this.view.state.doc != this.startDoc && (t = this.view.posAtCoords(Jo(e))), this.updateAllowDefault(e), this.allowDefault || !t ? Ho(this.view, "pointer") : es(this.view, t.pos, t.inside, e, this.selectNode) ? e.preventDefault() : e.button == 0 && (this.flushed || Ei && this.mightDrag && !this.mightDrag.node.isAtom || wi && !this.view.state.selection.visible && Math.min(Math.abs(t.pos - this.view.state.selection.from), Math.abs(t.pos - this.view.state.selection.to)) <= 2) ? (Zo(this.view, E.near(this.view.state.doc.resolve(t.pos)), "pointer"), e.preventDefault()) : Ho(this.view, "pointer");
	}
	move(e) {
		this.updateAllowDefault(e), Ho(this.view, "pointer"), super.move(e);
	}
	updateAllowDefault(e) {
		!this.allowDefault && (Math.abs(this.event.x - e.clientX) > 4 || Math.abs(this.event.y - e.clientY) > 4) && (this.allowDefault = !0);
	}
	delaySelUpdate() {
		return this.allowDefault ? (this.delayedSelectionSync = !0, !0) : !1;
	}
}, us = class extends cs {
	constructor(e, t) {
		super(e), this.startSelection = t, this.startDoc = e.state.doc;
	}
	move(e) {
		if (e.buttons == 0 || this.view.isDestroyed || !this.view.state.doc.eq(this.startDoc)) {
			this.done();
			return;
		}
		e.preventDefault(), Ho(this.view, "pointer");
		let t = this.view.posAtCoords(Jo(e)), n = t && is(this.view, t.inside, !1);
		if (!n) return;
		let { doc: r } = this.view.state, i = this.startSelection, [a, o] = n.from < i.from ? [i.to, n.from] : [i.from, n.to];
		Zo(this.view, D.create(r, a, o), "pointer");
	}
};
Lo.touchstart = (e) => {
	e.input.lastTouch = Date.now(), as(e), Ho(e, "pointer");
}, Lo.touchmove = (e) => {
	e.input.lastTouch = Date.now(), Ho(e, "pointer");
}, Lo.contextmenu = (e) => as(e);
function ds(e, t) {
	return e.composing ? !0 : Ei && Math.abs(Date.now() - e.input.compositionEndedAt) < 500 ? (e.input.compositionEndedAt = -2e8, !0) : !1;
}
var fs = Ai ? 5e3 : -1;
Ro.compositionstart = Ro.compositionupdate = (e) => {
	if (!e.composing) {
		e.domObserver.flush();
		let { state: t } = e, n = t.selection.$to;
		if (t.selection instanceof D && (t.storedMarks || !n.textOffset && n.parentOffset && n.nodeBefore.marks.some((e) => e.type.spec.inclusive === !1) || wi && ki && ps(e))) e.markCursor = e.state.storedMarks || n.marks(), _s(e, !0), e.markCursor = null;
		else if (_s(e, !t.selection.empty), Si && t.selection.empty && n.parentOffset && !n.textOffset && n.nodeBefore.marks.length) {
			let t = e.domSelectionRange();
			for (let n = t.focusNode, r = t.focusOffset; n && n.nodeType == 1 && r != 0;) {
				let t = r < 0 ? n.lastChild : n.childNodes[r - 1];
				if (!t) break;
				if (t.nodeType == 3) {
					let n = e.domSelection();
					n && n.collapse(t, t.nodeValue.length);
					break;
				}
				n = t, r = -1;
			}
		}
		e.input.composing = !0;
	}
	ms(e, fs);
};
function ps(e) {
	let { focusNode: t, focusOffset: n } = e.domSelectionRange();
	if (!t || t.nodeType != 1 || n >= t.childNodes.length) return !1;
	let r = t.childNodes[n];
	return r.nodeType == 1 && r.contentEditable == "false";
}
Ro.compositionend = (e, t) => {
	e.composing && (e.input.composing = !1, e.input.compositionEndedAt = Date.now(), e.input.compositionPendingChanges = e.domObserver.pendingRecords().length ? e.input.compositionID : 0, e.input.compositionNode = null, e.input.badSafariComposition ? e.domObserver.forceFlush() : e.input.compositionPendingChanges && Promise.resolve().then(() => e.domObserver.flush()), e.input.compositionID++, ms(e, 20));
};
function ms(e, t) {
	clearTimeout(e.input.composingTimeout), t > -1 && (e.input.composingTimeout = setTimeout(() => _s(e), t));
}
function hs(e) {
	for (e.composing && (e.input.composing = !1, e.input.compositionEndedAt = Date.now()); e.input.compositionNodes.length > 0;) e.input.compositionNodes.pop().markParentsDirty();
}
function gs(e) {
	let t = e.domSelectionRange();
	if (!t.focusNode) return null;
	let n = oi(t.focusNode, t.focusOffset), r = si(t.focusNode, t.focusOffset);
	if (n && r && n != r) {
		let t = r.pmViewDesc, i = e.domObserver.lastChangedTextNode;
		if (n == i || r == i) return i;
		if (!t || !t.isText(r.nodeValue)) return r;
		if (e.input.compositionNode == r) {
			let e = n.pmViewDesc;
			if (e && e.isText(n.nodeValue)) return r;
		}
	}
	return n || r;
}
function _s(e, t = !1) {
	if (!(Ai && e.domObserver.flushingSoon >= 0)) {
		if (e.domObserver.forceFlush(), hs(e), t || e.docView && e.docView.dirty) {
			let n = Ba(e), r = e.state.selection;
			return n && !n.eq(r) ? e.dispatch(e.state.tr.setSelection(n)) : (e.markCursor || t) && !r.$from.node(r.$from.sharedDepth(r.to)).inlineContent ? e.dispatch(e.state.tr.deleteSelection()) : e.updateState(e.state), !0;
		}
		return !1;
	}
}
function vs(e, t) {
	if (!e.dom.parentNode) return;
	let n = e.dom.parentNode.appendChild(document.createElement("div"));
	n.appendChild(t), n.style.cssText = "position: fixed; left: -10000px; top: 10px";
	let r = getSelection(), i = document.createRange();
	i.selectNodeContents(t), e.dom.blur(), r.removeAllRanges(), r.addRange(i), setTimeout(() => {
		n.parentNode && n.parentNode.removeChild(n), e.focus();
	}, 50);
}
var ys = bi && xi < 15 || Di && Mi < 604;
Lo.copy = Ro.cut = (e, t) => {
	let n = t, r = e.state.selection, i = n.type == "cut";
	if (r.empty) return;
	let a = ys ? null : n.clipboardData, { dom: o, text: s } = xo(e, r.content());
	a ? (n.preventDefault(), a.clearData(), a.setData("text/html", o.innerHTML), a.setData("text/plain", s)) : vs(e, o), i && e.dispatch(e.state.tr.deleteSelection().scrollIntoView().setMeta("uiEvent", "cut"));
};
function bs(e) {
	return e.openStart == 0 && e.openEnd == 0 && e.content.childCount == 1 ? e.content.firstChild : null;
}
function xs(e, t) {
	if (!e.dom.parentNode) return;
	let n = e.input.shiftKey || e.state.selection.$from.parent.type.spec.code, r = e.dom.parentNode.appendChild(document.createElement(n ? "textarea" : "div"));
	n || (r.contentEditable = "true"), r.style.cssText = "position: fixed; left: -10000px; top: 10px", r.focus();
	let i = e.input.shiftKey && e.input.lastKeyCode != 45;
	setTimeout(() => {
		e.focus(), r.parentNode && r.parentNode.removeChild(r), n ? Ss(e, r.value, null, i, t) : Ss(e, r.textContent, r.innerHTML, i, t);
	}, 50);
}
function Ss(e, t, n, r, i) {
	let a = So(e, t, n, r, e.state.selection.$from);
	if (e.someProp("handlePaste", (t) => t(e, i, a || S.empty))) return !0;
	if (!a) return !1;
	let o = bs(a), s = o ? e.state.tr.replaceSelectionWith(o, r) : e.state.tr.replaceSelection(a);
	return e.dispatch(s.scrollIntoView().setMeta("paste", !0).setMeta("uiEvent", "paste")), !0;
}
function Cs(e) {
	let t = e.getData("text/plain") || e.getData("Text");
	if (t) return t;
	let n = e.getData("text/uri-list");
	return n ? n.replace(/\r?\n/g, " ") : "";
}
Ro.paste = (e, t) => {
	let n = t;
	if (e.composing && !Ai) return;
	let r = ys ? null : n.clipboardData, i = e.input.shiftKey && e.input.lastKeyCode != 45;
	r && Ss(e, Cs(r), r.getData("text/html"), i, n) ? n.preventDefault() : xs(e, n);
};
var ws = class {
	constructor(e, t, n) {
		this.slice = e, this.move = t, this.node = n;
	}
}, Ts = Oi ? "altKey" : "ctrlKey";
function Es(e, t) {
	let n;
	return e.someProp("dragCopies", (e) => {
		n ||= e(t);
	}), n == null ? !t[Ts] : !n;
}
Lo.dragstart = (e, t) => {
	let n = t, r = e.input.mouseDown;
	if (r && r.done(), !n.dataTransfer) return;
	let i = e.state.selection, a = i.empty ? null : e.posAtCoords(Jo(n)), o;
	if (!(a && a.pos >= i.from && a.pos <= (i instanceof O ? i.to - 1 : i.to))) {
		if (r && r.mightDrag) o = O.create(e.state.doc, r.mightDrag.pos);
		else if (n.target && n.target.nodeType == 1) {
			let t = e.docView.nearestDesc(n.target, !0);
			t && t.node.type.spec.draggable && t != e.docView && (o = O.create(e.state.doc, t.posBefore));
		}
	}
	let { dom: s, text: c, slice: l } = xo(e, (o || e.state.selection).content());
	(!n.dataTransfer.files.length || !wi || Ti > 120) && n.dataTransfer.clearData(), n.dataTransfer.setData(ys ? "Text" : "text/html", s.innerHTML), n.dataTransfer.effectAllowed = "copyMove", ys || n.dataTransfer.setData("text/plain", c), e.dragging = new ws(l, Es(e, n), o);
}, Lo.dragend = (e) => {
	let t = e.dragging;
	window.setTimeout(() => {
		e.dragging == t && (e.dragging = null);
	}, 50);
}, Ro.dragover = Ro.dragenter = (e, t) => t.preventDefault(), Ro.drop = (e, t) => {
	try {
		Ds(e, t, e.dragging);
	} finally {
		e.dragging = null;
	}
};
function Ds(e, t, n) {
	if (!t.dataTransfer) return;
	let r = e.posAtCoords(Jo(t));
	if (!r) return;
	let i = e.state.doc.resolve(r.pos), a = n && n.slice;
	a ? e.someProp("transformPasted", (t) => {
		a = t(a, e, !1);
	}) : a = So(e, Cs(t.dataTransfer), ys ? null : t.dataTransfer.getData("text/html"), !1, i);
	let o = !!(n && Es(e, t));
	if (e.someProp("handleDrop", (n) => n(e, t, a || S.empty, o))) {
		t.preventDefault();
		return;
	}
	if (!a) return;
	t.preventDefault();
	let s = a ? hn(e.state.doc, i.pos, a) : i.pos;
	s ??= i.pos;
	let c = e.state.tr;
	if (o) {
		let { node: e } = n;
		e ? e.replace(c) : c.deleteSelection();
	}
	let l = c.mapping.map(s), u = a.openStart == 0 && a.openEnd == 0 && a.content.childCount == 1, d = c.doc;
	if (u ? c.replaceRangeWith(l, l, a.content.firstChild) : c.replaceRange(l, l, a), c.doc.eq(d)) return;
	let f = c.doc.resolve(l);
	if (u && O.isSelectable(a.content.firstChild) && f.nodeAfter && f.nodeAfter.sameMarkup(a.content.firstChild)) c.setSelection(new O(f));
	else {
		let t = c.mapping.map(s);
		c.mapping.maps[c.mapping.maps.length - 1].forEach((e, n, r, i) => t = i), c.setSelection(Za(e, f, c.doc.resolve(t)));
	}
	e.focus(), e.dispatch(c.setMeta("uiEvent", "drop"));
}
Lo.focus = (e) => {
	e.input.lastFocus = Date.now(), e.focused || (e.domObserver.stop(), e.dom.classList.add("ProseMirror-focused"), e.domObserver.start(), e.focused = !0, setTimeout(() => {
		e.docView && e.hasFocus() && !e.domObserver.currentSelection.eq(e.domSelectionRange()) && Ha(e);
	}, 20));
}, Lo.blur = (e, t) => {
	let n = t;
	e.focused &&= (e.domObserver.stop(), e.dom.classList.remove("ProseMirror-focused"), e.domObserver.start(), n.relatedTarget && e.dom.contains(n.relatedTarget) && e.domObserver.currentSelection.clear(), !1);
}, Lo.beforeinput = (e, t) => {
	if (Ai && t.inputType == "deleteContentBackward") {
		e.domObserver.flushSoon();
		let { domChangeCount: t } = e.input;
		setTimeout(() => {
			if (e.input.domChangeCount != t || (e.dom.blur(), e.focus(), e.someProp("handleKeyDown", (t) => t(e, di(8, "Backspace"))))) return;
			let { $cursor: n } = e.state.selection;
			n && n.pos > 0 && e.dispatch(e.state.tr.delete(n.pos - 1, n.pos).scrollIntoView());
		}, 50);
	}
};
for (let e in Ro) Lo[e] = Ro[e];
function Os(e, t) {
	if (e == t) return !0;
	for (let n in e) if (e[n] !== t[n]) return !1;
	for (let n in t) if (!(n in e)) return !1;
	return !0;
}
var ks = class e {
	constructor(e, t) {
		this.toDOM = e, this.spec = t || Ps, this.side = this.spec.side || 0;
	}
	map(e, t, n, r) {
		let { pos: i, deleted: a } = e.mapResult(t.from + r, this.side < 0 ? -1 : 1);
		return a ? null : new Ms(i - n, i - n, this);
	}
	valid() {
		return !0;
	}
	eq(t) {
		return this == t || t instanceof e && (this.spec.key && this.spec.key == t.spec.key || this.toDOM == t.toDOM && Os(this.spec, t.spec));
	}
	destroy(e) {
		this.spec.destroy && this.spec.destroy(e);
	}
}, As = class e {
	constructor(e, t) {
		this.attrs = e, this.spec = t || Ps;
	}
	map(e, t, n, r) {
		let i = e.map(t.from + r, this.spec.inclusiveStart ? -1 : 1) - n, a = e.map(t.to + r, this.spec.inclusiveEnd ? 1 : -1) - n;
		return i >= a ? null : new Ms(i, a, this);
	}
	valid(e, t) {
		return t.from < t.to;
	}
	eq(t) {
		return this == t || t instanceof e && Os(this.attrs, t.attrs) && Os(this.spec, t.spec);
	}
	static is(t) {
		return t.type instanceof e;
	}
	destroy() {}
}, js = class e {
	constructor(e, t) {
		this.attrs = e, this.spec = t || Ps;
	}
	map(e, t, n, r) {
		let i = e.mapResult(t.from + r, 1);
		if (i.deleted) return null;
		let a = e.mapResult(t.to + r, -1);
		return a.deleted || a.pos <= i.pos ? null : new Ms(i.pos - n, a.pos - n, this);
	}
	valid(e, t) {
		let { index: n, offset: r } = e.content.findIndex(t.from), i;
		return r == t.from && !(i = e.child(n)).isText && r + i.nodeSize == t.to;
	}
	eq(t) {
		return this == t || t instanceof e && Os(this.attrs, t.attrs) && Os(this.spec, t.spec);
	}
	destroy() {}
}, Ms = class e {
	constructor(e, t, n) {
		this.from = e, this.to = t, this.type = n;
	}
	copy(t, n) {
		return new e(t, n, this.type);
	}
	eq(e, t = 0) {
		return this.type.eq(e.type) && this.from + t == e.from && this.to + t == e.to;
	}
	map(e, t, n) {
		return this.type.map(e, this, t, n);
	}
	static widget(t, n, r) {
		return new e(t, t, new ks(n, r));
	}
	static inline(t, n, r, i) {
		return new e(t, n, new As(r, i));
	}
	static node(t, n, r, i) {
		return new e(t, n, new js(r, i));
	}
	get spec() {
		return this.type.spec;
	}
	get inline() {
		return this.type instanceof As;
	}
	get widget() {
		return this.type instanceof ks;
	}
}, Ns = [], Ps = {}, A = class e {
	constructor(e, t) {
		this.local = e.length ? e : Ns, this.children = t.length ? t : Ns;
	}
	static create(e, t) {
		return t.length ? Hs(t, e, 0, Ps) : Fs;
	}
	find(e, t, n) {
		let r = [];
		return this.findInner(e ?? 0, t ?? 1e9, r, 0, n), r;
	}
	findInner(e, t, n, r, i) {
		for (let a = 0; a < this.local.length; a++) {
			let o = this.local[a];
			o.from <= t && o.to >= e && (!i || i(o.spec)) && n.push(o.copy(o.from + r, o.to + r));
		}
		for (let a = 0; a < this.children.length; a += 3) if (this.children[a] < t && this.children[a + 1] > e) {
			let o = this.children[a] + 1;
			this.children[a + 2].findInner(e - o, t - o, n, r + o, i);
		}
	}
	map(e, t, n) {
		return this == Fs || e.maps.length == 0 ? this : this.mapInner(e, t, 0, 0, n || Ps);
	}
	mapInner(t, n, r, i, a) {
		let o;
		for (let e = 0; e < this.local.length; e++) {
			let s = this.local[e].map(t, r, i);
			s && s.type.valid(n, s) ? (o ||= []).push(s) : a.onRemove && a.onRemove(this.local[e].spec);
		}
		return this.children.length ? Ls(this.children, o || [], t, n, r, i, a) : o ? new e(o.sort(Us), Ns) : Fs;
	}
	add(t, n) {
		return n.length ? this == Fs ? e.create(t, n) : this.addInner(t, n, 0) : this;
	}
	addInner(t, n, r) {
		let i, a = 0;
		t.forEach((e, t) => {
			let o = t + r, s;
			if (s = Bs(n, e, o)) {
				for (i ||= this.children.slice(); a < i.length && i[a] < t;) a += 3;
				i[a] == t ? i[a + 2] = i[a + 2].addInner(e, s, o + 1) : i.splice(a, 0, t, t + e.nodeSize, Hs(s, e, o + 1, Ps)), a += 3;
			}
		});
		let o = Rs(a ? Vs(n) : n, -r);
		for (let e = 0; e < o.length; e++) o[e].type.valid(t, o[e]) || o.splice(e--, 1);
		return new e(o.length ? this.local.concat(o).sort(Us) : this.local, i || this.children);
	}
	remove(e) {
		return e.length == 0 || this == Fs ? this : this.removeInner(e, 0);
	}
	removeInner(t, n) {
		let r = this.children, i = this.local;
		for (let e = 0; e < r.length; e += 3) {
			let i, a = r[e] + n, o = r[e + 1] + n;
			for (let e = 0, n; e < t.length; e++) (n = t[e]) && n.from > a && n.to < o && (t[e] = null, (i ||= []).push(n));
			if (!i) continue;
			r == this.children && (r = this.children.slice());
			let s = r[e + 2].removeInner(i, a + 1);
			s == Fs ? (r.splice(e, 3), e -= 3) : r[e + 2] = s;
		}
		if (i.length) {
			for (let e = 0, r; e < t.length; e++) if (r = t[e]) for (let e = 0; e < i.length; e++) i[e].eq(r, n) && (i == this.local && (i = this.local.slice()), i.splice(e--, 1));
		}
		return r == this.children && i == this.local ? this : i.length || r.length ? new e(i, r) : Fs;
	}
	forChild(t, n) {
		if (this == Fs) return this;
		if (n.isLeaf) return e.empty;
		let r, i;
		for (let e = 0; e < this.children.length; e += 3) if (this.children[e] >= t) {
			this.children[e] == t && (r = this.children[e + 2]);
			break;
		}
		let a = t + 1, o = a + n.content.size;
		for (let e = 0; e < this.local.length; e++) {
			let t = this.local[e];
			if (t.from < o && t.to > a && t.type instanceof As) {
				let e = Math.max(a, t.from) - a, n = Math.min(o, t.to) - a;
				e < n && (i ||= []).push(t.copy(e, n));
			}
		}
		if (i) {
			let t = new e(i.sort(Us), Ns);
			return r ? new Is([t, r]) : t;
		}
		return r || Fs;
	}
	eq(t) {
		if (this == t) return !0;
		if (!(t instanceof e) || this.local.length != t.local.length || this.children.length != t.children.length) return !1;
		for (let e = 0; e < this.local.length; e++) if (!this.local[e].eq(t.local[e])) return !1;
		for (let e = 0; e < this.children.length; e += 3) if (this.children[e] != t.children[e] || this.children[e + 1] != t.children[e + 1] || !this.children[e + 2].eq(t.children[e + 2])) return !1;
		return !0;
	}
	locals(e) {
		return Ws(this.localsInner(e));
	}
	localsInner(e) {
		if (this == Fs) return Ns;
		if (e.inlineContent || !this.local.some(As.is)) return this.local;
		let t = [];
		for (let e = 0; e < this.local.length; e++) this.local[e].type instanceof As || t.push(this.local[e]);
		return t;
	}
	forEachSet(e) {
		e(this);
	}
};
A.empty = new A([], []), A.removeOverlap = Ws;
var Fs = A.empty, Is = class e {
	constructor(e) {
		this.members = e;
	}
	map(t, n) {
		let r = this.members.map((e) => e.map(t, n, Ps));
		return e.from(r);
	}
	forChild(t, n) {
		if (n.isLeaf) return A.empty;
		let r = [];
		for (let i = 0; i < this.members.length; i++) {
			let a = this.members[i].forChild(t, n);
			a != Fs && (a instanceof e ? r = r.concat(a.members) : r.push(a));
		}
		return e.from(r);
	}
	eq(t) {
		if (!(t instanceof e) || t.members.length != this.members.length) return !1;
		for (let e = 0; e < this.members.length; e++) if (!this.members[e].eq(t.members[e])) return !1;
		return !0;
	}
	locals(e) {
		let t, n = !0;
		for (let r = 0; r < this.members.length; r++) {
			let i = this.members[r].localsInner(e);
			if (i.length) {
				if (!t) t = i;
				else {
					n &&= (t = t.slice(), !1);
					for (let e = 0; e < i.length; e++) t.push(i[e]);
				}
			}
		}
		return t ? Ws(n ? t : t.sort(Us)) : Ns;
	}
	static from(t) {
		switch (t.length) {
			case 0: return Fs;
			case 1: return t[0];
			default: return new e(t.every((e) => e instanceof A) ? t : t.reduce((e, t) => e.concat(t instanceof A ? t : t.members), []));
		}
	}
	forEachSet(e) {
		for (let t = 0; t < this.members.length; t++) this.members[t].forEachSet(e);
	}
};
function Ls(e, t, n, r, i, a, o) {
	let s = e.slice();
	for (let e = 0, t = a; e < n.maps.length; e++) {
		let r = 0;
		n.maps[e].forEach((e, n, i, a) => {
			let o = a - i - (n - e);
			for (let i = 0; i < s.length; i += 3) {
				let a = s[i + 1];
				if (a < 0 || e > a + t - r) continue;
				let c = s[i] + t - r;
				n >= c ? s[i + 1] = e <= c ? -2 : -1 : e >= t && o && (s[i] += o, s[i + 1] += o);
			}
			r += o;
		}), t = n.maps[e].map(t, -1);
	}
	let c = !1;
	for (let t = 0; t < s.length; t += 3) if (s[t + 1] < 0) {
		if (s[t + 1] == -2) {
			c = !0, s[t + 1] = -1;
			continue;
		}
		let l = n.map(e[t] + a), u = l - i;
		if (u < 0 || u >= r.content.size) {
			c = !0;
			continue;
		}
		let d = n.map(e[t + 1] + a, -1) - i, { index: f, offset: p } = r.content.findIndex(u), m = r.maybeChild(f);
		if (m && p == u && p + m.nodeSize == d) {
			let r = s[t + 2].mapInner(n, m, l + 1, e[t] + a + 1, o);
			r == Fs ? (s[t + 1] = -2, c = !0) : (s[t] = u, s[t + 1] = d, s[t + 2] = r);
		} else c = !0;
	}
	if (c) {
		let c = Hs(zs(s, e, t, n, i, a, o), r, 0, o);
		t = c.local;
		for (let e = 0; e < s.length; e += 3) s[e + 1] < 0 && (s.splice(e, 3), e -= 3);
		for (let e = 0, t = 0; e < c.children.length; e += 3) {
			let n = c.children[e];
			for (; t < s.length && s[t] < n;) t += 3;
			s.splice(t, 0, c.children[e], c.children[e + 1], c.children[e + 2]);
		}
	}
	return new A(t.sort(Us), s);
}
function Rs(e, t) {
	if (!t || !e.length) return e;
	let n = [];
	for (let r = 0; r < e.length; r++) {
		let i = e[r];
		n.push(new Ms(i.from + t, i.to + t, i.type));
	}
	return n;
}
function zs(e, t, n, r, i, a, o) {
	function s(e, t) {
		for (let a = 0; a < e.local.length; a++) {
			let s = e.local[a].map(r, i, t);
			s ? n.push(s) : o.onRemove && o.onRemove(e.local[a].spec);
		}
		for (let n = 0; n < e.children.length; n += 3) s(e.children[n + 2], e.children[n] + t + 1);
	}
	for (let n = 0; n < e.length; n += 3) e[n + 1] == -1 && s(e[n + 2], t[n] + a + 1);
	return n;
}
function Bs(e, t, n) {
	if (t.isLeaf) return null;
	let r = n + t.nodeSize, i = null;
	for (let t = 0, a; t < e.length; t++) (a = e[t]) && a.from > n && a.to < r && ((i ||= []).push(a), e[t] = null);
	return i;
}
function Vs(e) {
	let t = [];
	for (let n = 0; n < e.length; n++) e[n] != null && t.push(e[n]);
	return t;
}
function Hs(e, t, n, r) {
	let i = [], a = !1;
	t.forEach((t, o) => {
		let s = Bs(e, t, o + n);
		if (s) {
			a = !0;
			let e = Hs(s, t, n + o + 1, r);
			e != Fs && i.push(o, o + t.nodeSize, e);
		}
	});
	let o = Rs(a ? Vs(e) : e, -n).sort(Us);
	for (let e = 0; e < o.length; e++) o[e].type.valid(t, o[e]) || (r.onRemove && r.onRemove(o[e].spec), o.splice(e--, 1));
	return o.length || i.length ? new A(o, i) : Fs;
}
function Us(e, t) {
	return e.from - t.from || e.to - t.to;
}
function Ws(e) {
	let t = e;
	for (let n = 0; n < t.length - 1; n++) {
		let r = t[n];
		if (r.from != r.to) for (let i = n + 1; i < t.length; i++) {
			let a = t[i];
			if (a.from == r.from) {
				a.to != r.to && (t == e && (t = e.slice()), t[i] = a.copy(a.from, r.to), Gs(t, i + 1, a.copy(r.to, a.to)));
				continue;
			}
			a.from < r.to && (t == e && (t = e.slice()), t[n] = r.copy(r.from, a.from), Gs(t, i, r.copy(a.from, r.to)));
			break;
		}
	}
	return t;
}
function Gs(e, t, n) {
	for (; t < e.length && Us(n, e[t]) > 0;) t++;
	e.splice(t, 0, n);
}
function Ks(e) {
	let t = [];
	return e.someProp("decorations", (n) => {
		let r = n(e.state);
		r && r != Fs && t.push(r);
	}), e.cursorWrapper && t.push(A.create(e.state.doc, [e.cursorWrapper.deco])), Is.from(t);
}
var qs = {
	childList: !0,
	characterData: !0,
	characterDataOldValue: !0,
	attributes: !0,
	attributeOldValue: !0,
	subtree: !0
}, Js = bi && xi <= 11, Ys = class {
	constructor() {
		this.anchorNode = null, this.anchorOffset = 0, this.focusNode = null, this.focusOffset = 0;
	}
	set(e) {
		this.anchorNode = e.anchorNode, this.anchorOffset = e.anchorOffset, this.focusNode = e.focusNode, this.focusOffset = e.focusOffset;
	}
	clear() {
		this.anchorNode = this.focusNode = null;
	}
	eq(e) {
		return e.anchorNode == this.anchorNode && e.anchorOffset == this.anchorOffset && e.focusNode == this.focusNode && e.focusOffset == this.focusOffset;
	}
}, Xs = class {
	constructor(e, t) {
		this.view = e, this.handleDOMChange = t, this.queue = [], this.flushingSoon = -1, this.observer = null, this.currentSelection = new Ys(), this.onCharData = null, this.suppressingSelectionUpdates = !1, this.lastChangedTextNode = null, this.observer = window.MutationObserver && new window.MutationObserver((t) => {
			for (let e = 0; e < t.length; e++) this.queue.push(t[e]);
			bi && xi <= 11 && t.some((e) => e.type == "childList" && e.removedNodes.length || e.type == "characterData" && e.oldValue.length > e.target.nodeValue.length) ? this.flushSoon() : Ei && e.composing && t.some((e) => e.type == "childList" && e.target.nodeName == "TR") ? (e.input.badSafariComposition = !0, this.flushSoon()) : this.flush();
		}), Js && (this.onCharData = (e) => {
			this.queue.push({
				target: e.target,
				type: "characterData",
				oldValue: e.prevValue
			}), this.flushSoon();
		}), this.onSelectionChange = this.onSelectionChange.bind(this);
	}
	flushSoon() {
		this.flushingSoon < 0 && (this.flushingSoon = window.setTimeout(() => {
			this.flushingSoon = -1, this.flush();
		}, 20));
	}
	forceFlush() {
		this.flushingSoon > -1 && (window.clearTimeout(this.flushingSoon), this.flushingSoon = -1, this.flush());
	}
	start() {
		this.observer && (this.observer.takeRecords(), this.observer.observe(this.view.dom, qs)), this.onCharData && this.view.dom.addEventListener("DOMCharacterDataModified", this.onCharData), this.connectSelection();
	}
	stop() {
		if (this.observer) {
			let e = this.observer.takeRecords();
			if (e.length) {
				for (let t = 0; t < e.length; t++) this.queue.push(e[t]);
				window.setTimeout(() => this.flush(), 20);
			}
			this.observer.disconnect();
		}
		this.onCharData && this.view.dom.removeEventListener("DOMCharacterDataModified", this.onCharData), this.disconnectSelection();
	}
	connectSelection() {
		this.view.dom.ownerDocument.addEventListener("selectionchange", this.onSelectionChange);
	}
	disconnectSelection() {
		this.view.dom.ownerDocument.removeEventListener("selectionchange", this.onSelectionChange);
	}
	suppressSelectionUpdates() {
		this.suppressingSelectionUpdates = !0, setTimeout(() => this.suppressingSelectionUpdates = !1, 50);
	}
	onSelectionChange() {
		if (Qa(this.view)) {
			if (this.suppressingSelectionUpdates) return Ha(this.view);
			if (bi && xi <= 11 && !this.view.state.selection.empty) {
				let e = this.view.domSelectionRange();
				if (e.focusNode && ni(e.focusNode, e.focusOffset, e.anchorNode, e.anchorOffset)) return this.flushSoon();
			}
			this.flush();
		}
	}
	setCurSelection() {
		this.currentSelection.set(this.view.domSelectionRange());
	}
	ignoreSelectionChange(e) {
		if (!e.focusNode) return !0;
		let t = /* @__PURE__ */ new Set(), n;
		for (let n = e.focusNode; n; n = Qr(n)) t.add(n);
		for (let r = e.anchorNode; r; r = Qr(r)) if (t.has(r)) {
			n = r;
			break;
		}
		let r = n && this.view.docView.nearestDesc(n);
		if (r && r.ignoreMutation({
			type: "selection",
			target: n.nodeType == 3 ? n.parentNode : n
		})) return this.setCurSelection(), !0;
	}
	pendingRecords() {
		if (this.observer) for (let e of this.observer.takeRecords()) this.queue.push(e);
		return this.queue;
	}
	flush() {
		let { view: e } = this;
		if (!e.docView || this.flushingSoon > -1) return;
		let t = this.pendingRecords();
		t.length && (this.queue = []);
		let n = e.domSelectionRange(), r = !this.suppressingSelectionUpdates && !this.currentSelection.eq(n) && Qa(e) && !this.ignoreSelectionChange(n), i = -1, a = -1, o = !1, s = [];
		if (e.editable) for (let e = 0; e < t.length; e++) {
			let n = this.registerMutation(t[e], s);
			n && (i = i < 0 ? n.from : Math.min(n.from, i), a = a < 0 ? n.to : Math.max(n.to, a), n.typeOver && (o = !0));
		}
		if (s.some((e) => e.nodeName == "BR") && (e.input.lastKeyCode == 8 || e.input.lastKeyCode == 46 || wi && (e.composing || e.input.compositionEndedAt > Date.now() - 50) && t.some((e) => e.type == "childList" && e.removedNodes.length))) {
			for (let e of s) if (e.nodeName == "BR" && e.parentNode) {
				let t = e.nextSibling;
				for (; t && t.nodeType == 1;) {
					if (t.contentEditable == "false") {
						e.parentNode.removeChild(e);
						break;
					}
					t = t.firstChild;
				}
			}
		} else if (Si && s.length) {
			let t = s.filter((e) => e.nodeName == "BR");
			if (t.length == 2) {
				let [e, n] = t;
				e.parentNode && e.parentNode.parentNode == n.parentNode ? n.remove() : e.remove();
			} else {
				let { focusNode: n } = this.currentSelection;
				for (let r of t) {
					let t = r.parentNode;
					t && t.nodeName == "LI" && (!n || nc(e, n) != t) && r.remove();
				}
			}
		}
		let c = null;
		i < 0 && r && e.input.lastFocus > Date.now() - 200 && Math.max(e.input.lastTouch, e.input.lastClick.time) < Date.now() - 300 && ui(n) && (c = Ba(e)) && c.eq(E.near(e.state.doc.resolve(0), 1)) ? (e.input.lastFocus = 0, Ha(e), this.currentSelection.set(n), e.scrollToSelection()) : (i > -1 || r) && (i > -1 && (e.docView.markDirty(i, a), $s(e)), e.input.badSafariComposition && (e.input.badSafariComposition = !1, rc(e, s)), this.handleDOMChange(i, a, o, s), e.docView && e.docView.dirty ? e.updateState(e.state) : this.currentSelection.eq(n) || Ha(e), this.currentSelection.set(n));
	}
	registerMutation(e, t) {
		if (t.indexOf(e.target) > -1) return null;
		let n = this.view.docView.nearestDesc(e.target);
		if (e.type == "attributes" && (n == this.view.docView || e.attributeName == "contenteditable" || e.attributeName == "style" && !e.oldValue && !e.target.getAttribute("style")) || !n || n.ignoreMutation(e)) return null;
		if (e.type == "childList") {
			for (let n = 0; n < e.addedNodes.length; n++) {
				let r = e.addedNodes[n];
				t.push(r), r.nodeType == 3 && (this.lastChangedTextNode = r);
			}
			if (n.contentDOM && n.contentDOM != n.dom && !n.contentDOM.contains(e.target)) return {
				from: n.posBefore,
				to: n.posAfter
			};
			let r = e.previousSibling, i = e.nextSibling;
			if (bi && xi <= 11 && e.addedNodes.length) for (let t = 0; t < e.addedNodes.length; t++) {
				let { previousSibling: n, nextSibling: a } = e.addedNodes[t];
				(!n || Array.prototype.indexOf.call(e.addedNodes, n) < 0) && (r = n), (!a || Array.prototype.indexOf.call(e.addedNodes, a) < 0) && (i = a);
			}
			let a = r && r.parentNode == e.target ? Zr(r) + 1 : 0, o = n.localPosFromDOM(e.target, a, -1), s = i && i.parentNode == e.target ? Zr(i) : e.target.childNodes.length;
			return {
				from: o,
				to: n.localPosFromDOM(e.target, s, 1)
			};
		}
		return e.type == "attributes" ? {
			from: n.posAtStart - n.border,
			to: n.posAtEnd + n.border
		} : (this.lastChangedTextNode = e.target, {
			from: n.posAtStart,
			to: n.posAtEnd,
			typeOver: e.target.nodeValue == e.oldValue
		});
	}
}, Zs = /* @__PURE__ */ new WeakMap(), Qs = !1;
function $s(e) {
	if (!Zs.has(e) && (Zs.set(e, null), [
		"normal",
		"nowrap",
		"pre-line"
	].indexOf(getComputedStyle(e.dom).whiteSpace) !== -1)) {
		if (e.requiresGeckoHackNode = Si, Qs) return;
		console.warn("ProseMirror expects the CSS white-space property to be set, preferably to 'pre-wrap'. It is recommended to load style/prosemirror.css from the prosemirror-view package."), Qs = !0;
	}
}
function ec(e, t) {
	let n = t.startContainer, r = t.startOffset, i = t.endContainer, a = t.endOffset, o = e.domAtPos(e.state.selection.anchor);
	return ni(o.node, o.offset, i, a) && ([n, r, i, a] = [
		i,
		a,
		n,
		r
	]), {
		anchorNode: n,
		anchorOffset: r,
		focusNode: i,
		focusOffset: a
	};
}
function tc(e, t) {
	if (t.getComposedRanges) {
		let n = t.getComposedRanges(e.root)[0];
		if (n) return ec(e, n);
	}
	let n;
	function r(e) {
		e.preventDefault(), e.stopImmediatePropagation(), n = e.getTargetRanges()[0];
	}
	return e.dom.addEventListener("beforeinput", r, !0), document.execCommand("indent"), e.dom.removeEventListener("beforeinput", r, !0), n ? ec(e, n) : null;
}
function nc(e, t) {
	for (let n = t.parentNode; n && n != e.dom; n = n.parentNode) {
		let t = e.docView.nearestDesc(n, !0);
		if (t && t.node.isBlock) return n;
	}
	return null;
}
function rc(e, t) {
	let { focusNode: n, focusOffset: r } = e.domSelectionRange();
	for (let i of t) if (i.parentNode?.nodeName == "TR") {
		let t = i.nextSibling;
		for (; t && t.nodeName != "TD" && t.nodeName != "TH";) t = t.nextSibling;
		if (t) {
			let a = t;
			for (;;) {
				let e = a.firstChild;
				if (!e || e.nodeType != 1 || e.contentEditable == "false" || /^(BR|IMG)$/.test(e.nodeName)) break;
				a = e;
			}
			a.insertBefore(i, a.firstChild), n == i && e.domSelection().collapse(i, r);
		} else i.parentNode.removeChild(i);
	}
}
function ic(e, t, n, r) {
	let { node: i, fromOffset: a, toOffset: o, from: s, to: c } = e.docView.parseRange(t, n), l = e.domSelectionRange(), u, d = l.anchorNode;
	if (d && e.dom.contains(d.nodeType == 1 ? d : d.parentNode) && (u = [{
		node: d,
		offset: l.anchorOffset
	}], ui(l) || u.push({
		node: l.focusNode,
		offset: l.focusOffset
	})), wi && e.input.lastKeyCode === 8) for (let e = o; e > a; e--) {
		let t = i.childNodes[e - 1], n = t.pmViewDesc;
		if (t.nodeName == "BR" && !n) {
			o = e;
			break;
		}
		if (!n || n.size) break;
	}
	let f = e.state.doc, p = e.someProp("domParser") || et.fromSchema(e.state.schema), m = f.resolve(s), h = null, g = p.parse(i, {
		topNode: m.parent,
		topMatch: m.parent.contentMatchAt(m.index()),
		topOpen: !0,
		from: a,
		to: o,
		preserveWhitespace: m.parent.type.whitespace != "pre" || "full",
		findPositions: u,
		ruleFromNode: ac(r),
		context: m
	});
	if (u && u[0].pos != null) {
		let e = u[0].pos, t = u[1] && u[1].pos;
		t ??= e, h = {
			anchor: e + s,
			head: t + s
		};
	}
	return {
		doc: g,
		sel: h,
		from: s,
		to: c
	};
}
var ac = (e) => (t) => {
	let n = t.pmViewDesc;
	if (n) return n.parseRule(e);
	if (t.nodeName == "BR" && t.parentNode) {
		if (Ei && /^(ul|ol)$/i.test(t.parentNode.nodeName)) {
			let e = document.createElement("div");
			return e.appendChild(document.createElement("li")), { skip: e };
		}
		if (t.parentNode.lastChild == t || Ei && /^(tr|table)$/i.test(t.parentNode.nodeName)) return { ignore: !0 };
	} else if (t.nodeName == "IMG" && t.getAttribute("mark-placeholder")) return { ignore: !0 };
	return null;
}, oc = /^(a|abbr|acronym|b|bd[io]|big|br|button|cite|code|data(list)?|del|dfn|em|i|img|ins|kbd|label|map|mark|meter|output|q|ruby|s|samp|small|span|strong|su[bp]|time|u|tt|var)$/i;
function sc(e, t, n, r, i) {
	let a = e.input.compositionPendingChanges || (e.composing ? e.input.compositionID : 0);
	if (e.input.compositionPendingChanges = 0, t < 0) {
		let t = e.input.lastSelectionTime > Date.now() - 50 ? e.input.lastSelectionOrigin : null, n = Ba(e, t);
		if (n && !e.state.selection.eq(n)) {
			if (wi && Ai && e.input.lastKeyCode === 13 && Date.now() - 100 < e.input.lastKeyCodeTime && e.someProp("handleKeyDown", (t) => t(e, di(13, "Enter")))) return;
			let r = e.state.tr.setSelection(n);
			t == "pointer" ? r.setMeta("pointer", !0) : t == "key" && r.scrollIntoView(), a && r.setMeta("composition", a), e.dispatch(r);
		}
		return;
	}
	let o = e.state.doc.resolve(t), s = o.sharedDepth(n);
	t = o.before(s + 1), n = e.state.doc.resolve(n).after(s + 1);
	let c = e.state.selection, l = ic(e, t, n, i), u = e.state.doc, d = u.slice(l.from, l.to), f, p;
	e.input.lastKeyCode === 8 && Date.now() - 100 < e.input.lastKeyCodeTime ? (f = e.state.selection.to, p = "end") : (f = e.state.selection.from, p = "start"), e.input.lastKeyCode = null;
	let m = fc(d.content, l.doc.content, l.from, f, p);
	if (m && e.input.domChangeCount++, (Di && e.input.lastIOSEnter > Date.now() - 225 || Ai) && i.some((e) => e.nodeType == 1 && !oc.test(e.nodeName)) && (!m || m.endA >= m.endB) && e.someProp("handleKeyDown", (t) => t(e, di(13, "Enter")))) {
		e.input.lastIOSEnter = 0;
		return;
	}
	if (!m) {
		if (r && c instanceof D && !c.empty && c.$head.sameParent(c.$anchor) && !e.composing && !(l.sel && l.sel.anchor != l.sel.head)) m = {
			start: c.from,
			endA: c.to,
			endB: c.to
		};
		else {
			if (l.sel) {
				let t = cc(e, e.state.doc, l.sel);
				if (t && !t.eq(e.state.selection)) {
					let n = e.state.tr.setSelection(t);
					a && n.setMeta("composition", a), e.dispatch(n);
				}
			}
			return;
		}
	}
	e.state.selection.from < e.state.selection.to && m.start == m.endB && e.state.selection instanceof D && (m.start > e.state.selection.from && m.start <= e.state.selection.from + 2 && e.state.selection.from >= l.from ? m.start = e.state.selection.from : m.endA < e.state.selection.to && m.endA >= e.state.selection.to - 2 && e.state.selection.to <= l.to && (m.endB += e.state.selection.to - m.endA, m.endA = e.state.selection.to)), bi && xi <= 11 && m.endB == m.start + 1 && m.endA == m.start && m.start > l.from && l.doc.textBetween(m.start - l.from - 1, m.start - l.from + 1) == " \xA0" && (m.start--, m.endA--, m.endB--);
	let h = l.doc.resolveNoCache(m.start - l.from), g = l.doc.resolveNoCache(m.endB - l.from), _ = u.resolve(m.start), ee = h.sameParent(g) && h.parent.inlineContent && _.end() >= m.endA;
	if ((Di && e.input.lastIOSEnter > Date.now() - 225 && (!ee || i.some((e) => e.nodeName == "DIV" || e.nodeName == "P")) || !ee && h.pos < l.doc.content.size && (!h.sameParent(g) || !h.parent.inlineContent) && h.pos < g.pos && !/\S/.test(l.doc.textBetween(h.pos, g.pos, "", ""))) && e.someProp("handleKeyDown", (t) => t(e, di(13, "Enter")))) {
		e.input.lastIOSEnter = 0;
		return;
	}
	if (e.state.selection.anchor > m.start && uc(u, m.start, m.endA, h, g) && e.someProp("handleKeyDown", (t) => t(e, di(8, "Backspace")))) {
		Ai && wi && e.domObserver.suppressSelectionUpdates();
		return;
	}
	wi && m.endB == m.start && (e.input.lastChromeDelete = Date.now()), Ai && !ee && h.start() != g.start() && g.parentOffset == 0 && h.depth == g.depth && l.sel && l.sel.anchor == l.sel.head && l.sel.head == m.endA && (m.endB -= 2, g = l.doc.resolveNoCache(m.endB - l.from), setTimeout(() => {
		e.someProp("handleKeyDown", function(t) {
			return t(e, di(13, "Enter"));
		});
	}, 20));
	let te = m.start, v = m.endA, y = (t) => {
		let n = t || e.state.tr.replace(te, v, l.doc.slice(m.start - l.from, m.endB - l.from));
		if (l.sel) {
			let t = cc(e, n.doc, l.sel);
			t && !(wi && e.composing && t.empty && (m.start != m.endB || e.input.lastChromeDelete < Date.now() - 100) && (t.head == te || t.head == n.mapping.map(v) - 1) || bi && t.empty && t.head == te) && n.setSelection(t);
		}
		return a && n.setMeta("composition", a), n.scrollIntoView();
	}, ne;
	if (ee) {
		if (h.pos == g.pos) {
			bi && xi <= 11 && h.parentOffset == 0 && (e.domObserver.suppressSelectionUpdates(), setTimeout(() => Ha(e), 20));
			let t = y(e.state.tr.delete(te, v)), n = u.resolve(m.start).marksAcross(u.resolve(m.endA));
			n && t.ensureMarks(n), e.dispatch(t);
		} else if (m.endA == m.endB && (ne = lc(h.parent.content.cut(h.parentOffset, g.parentOffset), _.parent.content.cut(_.parentOffset, m.endA - _.start())))) {
			let t = y(e.state.tr);
			ne.type == "add" ? t.addMark(te, v, ne.mark) : t.removeMark(te, v, ne.mark), e.dispatch(t);
		} else if (h.parent.child(h.index()).isText && h.index() == g.index() - +!g.textOffset) {
			let t = h.parent.textBetween(h.parentOffset, g.parentOffset), n = () => y(e.state.tr.insertText(t, te, v));
			e.someProp("handleTextInput", (r) => r(e, te, v, t, n)) || e.dispatch(n());
		} else e.dispatch(y());
	} else e.dispatch(y());
}
function cc(e, t, n) {
	return Math.max(n.anchor, n.head) > t.content.size ? null : Za(e, t.resolve(n.anchor), t.resolve(n.head));
}
function lc(e, t) {
	let n = e.firstChild.marks, r = t.firstChild.marks, i = n, a = r, o, s, c;
	for (let e = 0; e < r.length; e++) i = r[e].removeFromSet(i);
	for (let e = 0; e < n.length; e++) a = n[e].removeFromSet(a);
	if (i.length == 1 && a.length == 0) s = i[0], o = "add", c = (e) => e.mark(s.addToSet(e.marks));
	else if (i.length == 0 && a.length == 1) s = a[0], o = "remove", c = (e) => e.mark(s.removeFromSet(e.marks));
	else return null;
	let l = [];
	for (let e = 0; e < t.childCount; e++) l.push(c(t.child(e)));
	if (b.from(l).eq(e)) return {
		mark: s,
		type: o
	};
}
function uc(e, t, n, r, i) {
	if (n - t <= i.pos - r.pos || dc(r, !0, !1) < i.pos) return !1;
	let a = e.resolve(t);
	if (!r.parent.isTextblock) {
		let e = a.nodeAfter;
		return e != null && n == t + e.nodeSize;
	}
	if (a.parentOffset < a.parent.content.size || !a.parent.isTextblock) return !1;
	let o = e.resolve(dc(a, !0, !0));
	return !o.parent.isTextblock || o.pos > n || dc(o, !0, !1) < n ? !1 : r.parent.content.cut(r.parentOffset).eq(o.parent.content);
}
function dc(e, t, n) {
	let r = e.depth, i = t ? e.end() : e.pos;
	for (; r > 0 && (t || e.indexAfter(r) == e.node(r).childCount);) r--, i++, t = !1;
	if (n) {
		let t = e.node(r).maybeChild(e.indexAfter(r));
		for (; t && !t.isLeaf;) t = t.firstChild, i++;
	}
	return i;
}
function fc(e, t, n, r, i) {
	let a = e.findDiffStart(t, n), o = n + e.size, s = n + t.size;
	if (a == null) return null;
	let { a: c, b: l } = e.findDiffEnd(t, o, s);
	if (i == "end") {
		let e = Math.max(0, a - Math.min(c, l));
		r -= c + e - a;
	}
	if (c < a && o < s) {
		let e = r <= a && r >= c ? a - r : 0;
		a -= e, l = a + (l - c), c = a;
	} else if (l < a) {
		let e = r <= a && r >= l ? a - r : 0;
		a -= e, c = a + (c - l), l = a;
	}
	return {
		start: a,
		endA: c,
		endB: l
	};
}
var pc = So, mc = _s, hc = class {
	constructor(e, t) {
		this._root = null, this.focused = !1, this.trackWrites = null, this.mounted = !1, this.markCursor = null, this.cursorWrapper = null, this.lastSelectedViewDesc = void 0, this.input = new Bo(), this.prevDirectPlugins = [], this.pluginViews = [], this.requiresGeckoHackNode = !1, this.dragging = null, this._props = t, this.state = t.state, this.directPlugins = t.plugins || [], this.directPlugins.forEach(Sc), this.dispatch = this.dispatch.bind(this), this.dom = e && e.mount || document.createElement("div"), e && (e.appendChild ? e.appendChild(this.dom) : typeof e == "function" ? e(this.dom) : e.mount && (this.mounted = !0)), this.editable = vc(this), _c(this), this.nodeViews = bc(this), this.docView = ba(this.state.doc, gc(this), Ks(this), this.dom, this), this.domObserver = new Xs(this, (e, t, n, r) => sc(this, e, t, n, r)), this.domObserver.start(), Vo(this), this.updatePluginViews();
	}
	get composing() {
		return this.input.composing;
	}
	get props() {
		if (this._props.state != this.state) {
			let e = this._props;
			this._props = {};
			for (let t in e) this._props[t] = e[t];
			this._props.state = this.state;
		}
		return this._props;
	}
	update(e) {
		e.handleDOMEvents != this._props.handleDOMEvents && Wo(this);
		let t = this._props;
		this._props = e, e.plugins && (e.plugins.forEach(Sc), this.directPlugins = e.plugins), this.updateStateInner(e.state, t);
	}
	setProps(e) {
		let t = {};
		for (let e in this._props) t[e] = this._props[e];
		t.state = this.state;
		for (let n in e) t[n] = e[n];
		this.update(t);
	}
	updateState(e) {
		this.updateStateInner(e, this._props);
	}
	updateStateInner(e, t) {
		let n = this.state, r = !1, i = !1;
		e.storedMarks && this.composing && (hs(this), i = !0), this.state = e;
		let a = n.plugins != e.plugins || this._props.plugins != t.plugins;
		if (a || this._props.plugins != t.plugins || this._props.nodeViews != t.nodeViews) {
			let e = bc(this);
			xc(e, this.nodeViews) && (this.nodeViews = e, r = !0);
		}
		(a || t.handleDOMEvents != this._props.handleDOMEvents) && Wo(this), this.editable = vc(this), _c(this);
		let o = Ks(this), s = gc(this), c = n.plugins != e.plugins && !n.doc.eq(e.doc) ? "reset" : e.scrollToSelection > n.scrollToSelection ? "to selection" : "preserve", l = r || !this.docView.matchesNode(e.doc, s, o);
		(l || !e.selection.eq(n.selection)) && (i = !0);
		let u = c == "preserve" && i && this.dom.style.overflowAnchor == null && Li(this);
		if (i) {
			this.domObserver.stop();
			let t = l && (bi || wi) && !this.composing && !n.selection.empty && !e.selection.empty && yc(n.selection, e.selection);
			if (l) {
				let n = wi ? this.trackWrites = this.domSelectionRange().focusNode : null;
				this.composing && (this.input.compositionNode = gs(this)), (r || !this.docView.update(e.doc, s, o, this)) && (this.docView.updateOuterDeco(s), this.docView.destroy(), this.docView = ba(e.doc, s, o, this.dom, this)), n && (!this.trackWrites || !this.dom.contains(this.trackWrites)) && (t = !0);
			}
			let i = this.input.mouseDown;
			t || !(i && this.domObserver.currentSelection.eq(this.domSelectionRange()) && eo(this) && i.delaySelUpdate()) ? Ha(this, t) : (Ya(this, e.selection), this.domObserver.setCurSelection()), this.domObserver.start();
		}
		this.updatePluginViews(n), this.dragging?.node && !n.doc.eq(e.doc) && this.updateDraggedNode(this.dragging, n), c == "reset" ? this.dom.scrollTop = 0 : c == "to selection" ? this.scrollToSelection() : u && zi(u);
	}
	scrollToSelection() {
		let e = this.domSelectionRange().focusNode;
		if (e && this.dom.contains(e.nodeType == 1 ? e : e.parentNode) && !this.someProp("handleScrollToSelection", (e) => e(this))) {
			if (this.state.selection instanceof O) {
				let t = this.docView.domAfterPos(this.state.selection.from);
				t.nodeType == 1 && Ii(this, t.getBoundingClientRect(), e);
			} else Ii(this, this.coordsAtPos(this.state.selection.head, 1), e);
		}
	}
	destroyPluginViews() {
		let e;
		for (; e = this.pluginViews.pop();) e.destroy && e.destroy();
	}
	updatePluginViews(e) {
		if (!e || e.plugins != this.state.plugins || this.directPlugins != this.prevDirectPlugins) {
			this.prevDirectPlugins = this.directPlugins, this.destroyPluginViews();
			for (let e = 0; e < this.directPlugins.length; e++) {
				let t = this.directPlugins[e];
				t.spec.view && this.pluginViews.push(t.spec.view(this));
			}
			for (let e = 0; e < this.state.plugins.length; e++) {
				let t = this.state.plugins[e];
				t.spec.view && this.pluginViews.push(t.spec.view(this));
			}
		} else for (let t = 0; t < this.pluginViews.length; t++) {
			let n = this.pluginViews[t];
			n.update && n.update(this, e);
		}
	}
	updateDraggedNode(e, t) {
		let n = e.node, r = -1;
		if (n.from < this.state.doc.content.size && this.state.doc.nodeAt(n.from) == n.node) r = n.from;
		else {
			let e = n.from + (this.state.doc.content.size - t.doc.content.size);
			(e > 0 && e < this.state.doc.content.size && this.state.doc.nodeAt(e)) == n.node && (r = e);
		}
		this.dragging = new ws(e.slice, e.move, r < 0 ? void 0 : O.create(this.state.doc, r));
	}
	someProp(e, t) {
		let n = this._props && this._props[e], r;
		if (n != null && (r = t ? t(n) : n)) return r;
		for (let n = 0; n < this.directPlugins.length; n++) {
			let i = this.directPlugins[n].props[e];
			if (i != null && (r = t ? t(i) : i)) return r;
		}
		let i = this.state.plugins;
		if (i) for (let n = 0; n < i.length; n++) {
			let a = i[n].props[e];
			if (a != null && (r = t ? t(a) : a)) return r;
		}
	}
	hasFocus() {
		if (bi) {
			let e = this.root.activeElement;
			if (e == this.dom) return !0;
			if (!e || !this.dom.contains(e)) return !1;
			for (; e && this.dom != e && this.dom.contains(e);) {
				if (e.contentEditable == "false") return !1;
				e = e.parentElement;
			}
			return !0;
		}
		return this.root.activeElement == this.dom;
	}
	focus() {
		this.domObserver.stop(), this.editable && Hi(this.dom), Ha(this), this.domObserver.start();
	}
	get root() {
		let e = this._root;
		if (e == null) {
			for (let e = this.dom.parentNode; e; e = e.parentNode) if (e.nodeType == 9 || e.nodeType == 11 && e.host) return e.getSelection || (Object.getPrototypeOf(e).getSelection = () => e.ownerDocument.getSelection()), this._root = e;
		}
		return e || document;
	}
	updateRoot() {
		this._root = null;
	}
	posAtCoords(e) {
		return Xi(this, e);
	}
	coordsAtPos(e, t = 1) {
		return ea(this, e, t);
	}
	domAtPos(e, t = 0) {
		return this.docView.domFromPos(e, t);
	}
	nodeDOM(e) {
		let t = this.docView.descAt(e);
		return t ? t.nodeDOM : null;
	}
	posAtDOM(e, t, n = -1) {
		let r = this.docView.posFromDOM(e, t, n);
		if (r == null) throw RangeError("DOM position not inside the editor");
		return r;
	}
	endOfTextblock(e, t) {
		return ua(this, t || this.state, e);
	}
	pasteHTML(e, t) {
		return Ss(this, "", e, !1, t || new ClipboardEvent("paste"));
	}
	pasteText(e, t) {
		return Ss(this, e, null, !0, t || new ClipboardEvent("paste"));
	}
	serializeForClipboard(e) {
		return xo(this, e);
	}
	destroy() {
		this.docView && (Uo(this), this.destroyPluginViews(), this.mounted ? (this.docView.update(this.state.doc, [], Ks(this), this), this.dom.textContent = "") : this.dom.parentNode && this.dom.parentNode.removeChild(this.dom), this.docView.destroy(), this.docView = null, ti());
	}
	get isDestroyed() {
		return this.docView == null;
	}
	dispatchEvent(e) {
		return qo(this, e);
	}
	domSelectionRange() {
		let e = this.domSelection();
		return e ? Ei && this.root.nodeType === 11 && fi(this.dom.ownerDocument) == this.dom && tc(this, e) || e : {
			focusNode: null,
			focusOffset: 0,
			anchorNode: null,
			anchorOffset: 0
		};
	}
	domSelection() {
		return this.root.getSelection();
	}
};
hc.prototype.dispatch = function(e) {
	let t = this._props.dispatchTransaction;
	t ? t.call(this, e) : this.updateState(this.state.apply(e));
};
function gc(e) {
	let t = Object.create(null);
	return t.class = "ProseMirror", t.contenteditable = String(e.editable), e.someProp("attributes", (n) => {
		if (typeof n == "function" && (n = n(e.state)), n) for (let e in n) e == "class" ? t.class += " " + n[e] : e == "style" ? t.style = (t.style ? t.style + ";" : "") + n[e] : !t[e] && e != "contenteditable" && e != "nodeName" && (t[e] = String(n[e]));
	}), t.translate ||= "no", [Ms.node(0, e.state.doc.content.size, t)];
}
function _c(e) {
	if (e.markCursor) {
		let t = document.createElement("img");
		t.className = "ProseMirror-separator", t.setAttribute("mark-placeholder", "true"), t.setAttribute("alt", ""), e.cursorWrapper = {
			dom: t,
			deco: Ms.widget(e.state.selection.from, t, {
				raw: !0,
				marks: e.markCursor
			})
		};
	} else e.cursorWrapper = null;
}
function vc(e) {
	return !e.someProp("editable", (t) => t(e.state) === !1);
}
function yc(e, t) {
	let n = Math.min(e.$anchor.sharedDepth(e.head), t.$anchor.sharedDepth(t.head));
	return e.$anchor.start(n) != t.$anchor.start(n);
}
function bc(e) {
	let t = Object.create(null);
	function n(e) {
		for (let n in e) Object.prototype.hasOwnProperty.call(t, n) || (t[n] = e[n]);
	}
	return e.someProp("nodeViews", n), e.someProp("markViews", n), t;
}
function xc(e, t) {
	let n = 0, r = 0;
	for (let r in e) {
		if (e[r] != t[r]) return !0;
		n++;
	}
	for (let e in t) r++;
	return n != r;
}
function Sc(e) {
	if (e.spec.state || e.spec.filterTransaction || e.spec.appendTransaction) throw RangeError("Plugins passed directly to the view must not have a state component");
}
for (var Cc = /* @__PURE__ */ e({
	Decoration: () => Ms,
	DecorationSet: () => A,
	EditorView: () => hc,
	__endComposition: () => mc,
	__parseFromClipboard: () => pc
}), wc = {
	8: "Backspace",
	9: "Tab",
	10: "Enter",
	12: "NumLock",
	13: "Enter",
	16: "Shift",
	17: "Control",
	18: "Alt",
	20: "CapsLock",
	27: "Escape",
	32: " ",
	33: "PageUp",
	34: "PageDown",
	35: "End",
	36: "Home",
	37: "ArrowLeft",
	38: "ArrowUp",
	39: "ArrowRight",
	40: "ArrowDown",
	44: "PrintScreen",
	45: "Insert",
	46: "Delete",
	59: ";",
	61: "=",
	91: "Meta",
	92: "Meta",
	106: "*",
	107: "+",
	108: ",",
	109: "-",
	110: ".",
	111: "/",
	144: "NumLock",
	145: "ScrollLock",
	160: "Shift",
	161: "Shift",
	162: "Control",
	163: "Control",
	164: "Alt",
	165: "Alt",
	173: "-",
	186: ";",
	187: "=",
	188: ",",
	189: "-",
	190: ".",
	191: "/",
	192: "`",
	219: "[",
	220: "\\",
	221: "]",
	222: "'"
}, Tc = {
	48: ")",
	49: "!",
	50: "@",
	51: "#",
	52: "$",
	53: "%",
	54: "^",
	55: "&",
	56: "*",
	57: "(",
	59: ":",
	61: "+",
	173: "_",
	186: ":",
	187: "+",
	188: "<",
	189: "_",
	190: ">",
	191: "?",
	192: "~",
	219: "{",
	220: "|",
	221: "}",
	222: "\""
}, Ec = typeof navigator < "u" && /Mac/.test(navigator.platform), Dc = typeof navigator < "u" && /MSIE \d|Trident\/(?:[7-9]|\d{2,})\..*rv:(\d+)/.exec(navigator.userAgent), Oc = 0; Oc < 10; Oc++) wc[48 + Oc] = wc[96 + Oc] = String(Oc);
for (var Oc = 1; Oc <= 24; Oc++) wc[Oc + 111] = "F" + Oc;
for (var Oc = 65; Oc <= 90; Oc++) wc[Oc] = String.fromCharCode(Oc + 32), Tc[Oc] = String.fromCharCode(Oc);
for (var kc in wc) Tc.hasOwnProperty(kc) || (Tc[kc] = wc[kc]);
function Ac(e) {
	var t = !(Ec && e.metaKey && e.shiftKey && !e.ctrlKey && !e.altKey || Dc && e.shiftKey && e.key && e.key.length == 1 || e.key == "Unidentified") && e.key || (e.shiftKey ? Tc : wc)[e.keyCode] || e.key || "Unidentified";
	return t == "Esc" && (t = "Escape"), t == "Del" && (t = "Delete"), t == "Left" && (t = "ArrowLeft"), t == "Up" && (t = "ArrowUp"), t == "Right" && (t = "ArrowRight"), t == "Down" && (t = "ArrowDown"), t;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/prosemirror-keymap@1.2.3/node_modules/prosemirror-keymap/dist/index.js
var jc = typeof navigator < "u" && /Mac|iP(hone|[oa]d)/.test(navigator.platform), Mc = typeof navigator < "u" && /Win/.test(navigator.platform);
function Nc(e) {
	let t = e.split(/-(?!$)/), n = t[t.length - 1];
	n == "Space" && (n = " ");
	let r, i, a, o;
	for (let e = 0; e < t.length - 1; e++) {
		let n = t[e];
		if (/^(cmd|meta|m)$/i.test(n)) o = !0;
		else if (/^a(lt)?$/i.test(n)) r = !0;
		else if (/^(c|ctrl|control)$/i.test(n)) i = !0;
		else if (/^s(hift)?$/i.test(n)) a = !0;
		else if (/^mod$/i.test(n)) jc ? o = !0 : i = !0;
		else throw Error("Unrecognized modifier name: " + n);
	}
	return r && (n = "Alt-" + n), i && (n = "Ctrl-" + n), o && (n = "Meta-" + n), a && (n = "Shift-" + n), n;
}
function Pc(e) {
	let t = Object.create(null);
	for (let n in e) t[Nc(n)] = e[n];
	return t;
}
function Fc(e, t, n = !0) {
	return t.altKey && (e = "Alt-" + e), t.ctrlKey && (e = "Ctrl-" + e), t.metaKey && (e = "Meta-" + e), n && t.shiftKey && (e = "Shift-" + e), e;
}
function Ic(e) {
	return new k({ props: { handleKeyDown: Lc(e) } });
}
function Lc(e) {
	let t = Pc(e);
	return function(e, n) {
		let r = Ac(n), i, a = t[Fc(r, n)];
		if (a && a(e.state, e.dispatch, e)) return !0;
		if (r.length == 1 && r != " ") {
			if (n.shiftKey) {
				let i = t[Fc(r, n, !1)];
				if (i && i(e.state, e.dispatch, e)) return !0;
			}
			if ((n.altKey || n.metaKey || n.ctrlKey) && !(Mc && n.ctrlKey && n.altKey) && (i = wc[n.keyCode]) && i != r) {
				let r = t[Fc(i, n)];
				if (r && r(e.state, e.dispatch, e)) return !0;
			}
		}
		return !1;
	};
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@tiptap+core@3.31.3+ef29727eaaf819d3/node_modules/@tiptap/core/dist/index.js
var Rc = /* @__PURE__ */ e({
	CommandManager: () => Bc,
	DECORATION_MANAGER_PLUGIN_KEY: () => Gd,
	Decoration: () => Bp,
	DecorationManager: () => xf,
	Editor: () => zp,
	Extendable: () => mp,
	Extension: () => P,
	Fragment: () => rm,
	InlineDecoration: () => Vp,
	InputRule: () => up,
	MappablePosition: () => md,
	Mark: () => hp,
	MarkView: () => lp,
	Node: () => lm,
	NodeDecoration: () => Hp,
	NodePos: () => Lp,
	NodeView: () => um,
	PasteRule: () => gp,
	ResizableNodeView: () => sm,
	ResizableNodeview: () => cm,
	Tracker: () => mm,
	WidgetDecoration: () => Up,
	attrsEqual: () => Sf,
	callOrReturn: () => M,
	canInsertNode: () => Cf,
	combineTransactionSteps: () => iu,
	commands: () => Yd,
	createAtomBlockMarkdownSpec: () => Yf,
	createBlockMarkdownSpec: () => Xf,
	createChainableState: () => zc,
	createDocument: () => tu,
	createElement: () => am,
	createInlineMarkdownSpec: () => $f,
	createMappablePosition: () => gd,
	createNodeFromContent: () => Cl,
	createStyleTag: () => wf,
	createWidgetDecoration: () => Kp,
	decodeHtmlEntities: () => Df,
	defaultBlockAt: () => Dl,
	deleteProps: () => Kl,
	elementFromString: () => xl,
	encodeHtmlEntities: () => Of,
	escapeForRegEx: () => Tf,
	extensions: () => Pp,
	findChildren: () => au,
	findChildrenInRange: () => ou,
	findDuplicates: () => Cu,
	findParentNode: () => cu,
	findParentNodeClosestToPos: () => su,
	flattenExtensions: () => lu,
	fromString: () => vu,
	generateHTML: () => Du,
	generateJSON: () => Ou,
	generateText: () => Mu,
	getAttributes: () => Pu,
	getAttributesFromExtensions: () => mu,
	getChangedRanges: () => Lu,
	getDebugJSON: () => Ru,
	getExtensionField: () => j,
	getHTMLFromFragment: () => uu,
	getMarkAttributes: () => ru,
	getMarkRange: () => sl,
	getMarkType: () => cl,
	getMarksBetween: () => zu,
	getNodeAtPosition: () => Bu,
	getNodeAttributes: () => Nu,
	getNodeType: () => Jc,
	getPreviousBlockSibling: () => Vu,
	getRenderedAttributes: () => _u,
	getSchema: () => Eu,
	getSchemaByResolvedExtensions: () => Su,
	getSchemaTypeByName: () => Hu,
	getSchemaTypeNameByName: () => Gl,
	getSplittedAttributes: () => Uu,
	getStyleProperty: () => Ef,
	getText: () => Au,
	getTextBetween: () => ku,
	getTextContentFromNodes: () => Wu,
	getTextSerializersFromSchema: () => ju,
	getUpdatedPosition: () => hd,
	h: () => am,
	injectExtensionAttributesToParseRule: () => yu,
	inputRulesPlugin: () => pp,
	isActive: () => Ku,
	isAndroid: () => ml,
	isAtEndOfNode: () => qu,
	isAtStartOfNode: () => Ju,
	isEmptyObject: () => fu,
	isExtensionRulesEnabled: () => Yu,
	isFirefox: () => kf,
	isFunction: () => du,
	isList: () => Xu,
	isMacOS: () => Ll,
	isMarkActive: () => Gu,
	isNodeActive: () => Bl,
	isNodeEmpty: () => Zu,
	isNodeSelection: () => Qu,
	isNodeViewSelected: () => $u,
	isNumber: () => Af,
	isPlainObject: () => Mf,
	isProseMirrorAddMarkStep: () => td,
	isProseMirrorAddNodeMarkStep: () => nd,
	isProseMirrorAttrStep: () => rd,
	isProseMirrorCellSelection: () => id,
	isProseMirrorDocAttrStep: () => ad,
	isProseMirrorFragment: () => od,
	isProseMirrorNodeSelection: () => sd,
	isProseMirrorRemoveMarkStep: () => cd,
	isProseMirrorRemoveNodeMarkStep: () => ld,
	isProseMirrorReplaceAroundStep: () => ud,
	isProseMirrorReplaceStep: () => dd,
	isProseMirrorSlice: () => fd,
	isProseMirrorStep: () => ed,
	isProseMirrorStepResult: () => pd,
	isRegExp: () => rl,
	isSafari: () => gl,
	isString: () => Nf,
	isTextSelection: () => dl,
	isiOS: () => hl,
	liveWidgetKeys: () => bf,
	markInputRule: () => qp,
	markPasteRule: () => dm,
	markdown: () => ip,
	marksEqual: () => op,
	mergeAttributes: () => N,
	mergeDeep: () => sp,
	minMax: () => fl,
	nodeInputRule: () => Jp,
	nodePasteRule: () => fm,
	objectIncludes: () => il,
	parseAttributes: () => qf,
	parseIndentedBlocks: () => ep,
	pasteRulesPlugin: () => xp,
	posToDOMRect: () => _d,
	removeDuplicates: () => Fu,
	renderNestedMarkdownContent: () => rp,
	resolveExtensions: () => Tu,
	resolveFocusPosition: () => pl,
	rewriteUnknownContent: () => yd,
	selectionToInsertionEnd: () => Tl,
	serializeAttributes: () => Jf,
	sortExtensions: () => wu,
	splitExtensions: () => pu,
	textInputRule: () => Xp,
	textPasteRule: () => pm,
	textblockTypeInputRule: () => Yp,
	updateMarkViewAttributes: () => cp,
	wrappingInputRule: () => Zp
});
function zc(e) {
	let { state: t, transaction: n } = e, { selection: r } = n, { doc: i } = n, { storedMarks: a } = n;
	return {
		...t,
		apply: t.apply.bind(t),
		applyTransaction: t.applyTransaction.bind(t),
		plugins: t.plugins,
		schema: t.schema,
		reconfigure: t.reconfigure.bind(t),
		toJSON: t.toJSON.bind(t),
		get storedMarks() {
			return a;
		},
		get selection() {
			return r;
		},
		get doc() {
			return i;
		},
		get tr() {
			return r = n.selection, i = n.doc, a = n.storedMarks, n;
		}
	};
}
var Bc = class e {
	constructor(e) {
		this.editor = e.editor, this.rawCommands = this.editor.extensionManager.commands, this.customState = e.state;
	}
	get hasCustomState() {
		return !!this.customState;
	}
	get state() {
		return this.customState || this.editor.state;
	}
	get commands() {
		let { rawCommands: e, editor: t, state: n } = this, { view: r } = t, { tr: i } = n, a = this.buildProps(i);
		return Object.fromEntries(Object.entries(e).map(([e, t]) => [e, (...e) => {
			let n = t(...e)(a);
			return !i.getMeta("preventDispatch") && !this.hasCustomState && r.dispatch(i), n;
		}]));
	}
	get chain() {
		return () => this.createChain();
	}
	get can() {
		return () => this.createCan();
	}
	createChain(e, t = !0) {
		let { rawCommands: n, editor: r, state: i } = this, { view: a } = r, o = [], s = !!e, c = e || i.tr, l = () => (!s && t && !c.getMeta("preventDispatch") && !this.hasCustomState && a.dispatch(c), o.every((e) => e === !0)), u = {
			...Object.fromEntries(Object.entries(n).map(([e, n]) => [e, (...e) => {
				let r = this.buildProps(c, t), i = n(...e)(r);
				return o.push(i), u;
			}])),
			run: l
		};
		return u;
	}
	static createFakeChain() {
		let e = new Proxy({}, { get: (t, n) => {
			if (n !== "then") return n === "run" ? () => !1 : () => e;
		} });
		return e;
	}
	createCan(e) {
		let { rawCommands: t, state: n } = this, r = e || n.tr, i = this.buildProps(r, !1);
		return {
			...Object.fromEntries(Object.entries(t).map(([e, t]) => [e, (...e) => t(...e)({
				...i,
				dispatch: void 0
			})])),
			chain: () => this.createChain(r, !1)
		};
	}
	static createFallbackCan() {
		let t = e.createFakeChain();
		return new Proxy({ chain: () => t }, { get: (e, t) => {
			if (t !== "then") return t === "chain" ? e.chain : () => !1;
		} });
	}
	buildProps(e, t = !0) {
		let { rawCommands: n, editor: r, state: i } = this, { view: a } = r, o = {
			tr: e,
			editor: r,
			view: a,
			state: zc({
				state: i,
				transaction: e
			}),
			dispatch: t ? () => void 0 : void 0,
			chain: () => this.createChain(e, t),
			can: () => this.createCan(e),
			get commands() {
				return Object.fromEntries(Object.entries(n).map(([e, t]) => [e, (...e) => t(...e)(o)]));
			}
		};
		return o;
	}
}, Vc = () => ({ editor: e, view: t }) => (requestAnimationFrame(() => {
	if (!e.isDestroyed) {
		var n;
		t.dom.blur(), (n = window) == null || (n = n.getSelection()) == null || n.removeAllRanges();
	}
}), !0), Hc = (e = !0) => ({ commands: t }) => t.setContent("", { emitUpdate: e }), Uc = () => ({ state: e, tr: t, dispatch: n }) => {
	let { selection: r } = t, { ranges: i } = r;
	return n && i.forEach(({ $from: n, $to: r }) => {
		e.doc.nodesBetween(n.pos, r.pos, (e, n) => {
			if (e.type.isText) return;
			let { doc: r, mapping: i } = t, a = r.resolve(i.map(n)), o = r.resolve(i.map(n + e.nodeSize)), s = a.blockRange(o);
			if (!s) return;
			let c = Jt(s);
			if (e.type.isTextblock) {
				let { defaultType: e } = a.parent.contentMatchAt(a.index());
				t.setNodeMarkup(s.start, e);
			}
			(c || c === 0) && t.lift(s, c);
		});
	}), !0;
}, Wc = (e) => (t) => e(t), Gc = () => ({ state: e, dispatch: t }) => wr(e, t), Kc = (e, t) => ({ editor: n, tr: r }) => {
	let { state: i } = n, a = i.doc.slice(e.from, e.to);
	r.deleteRange(e.from, e.to);
	let o = r.mapping.map(t);
	return r.insert(o, a.content), r.setSelection(new D(r.doc.resolve(Math.max(o - 1, 0)))), !0;
}, qc = () => ({ tr: e, dispatch: t }) => {
	let { selection: n } = e, r = n.$anchor.node();
	if (r.content.size > 0) return !1;
	let i = e.selection.$anchor;
	for (let n = i.depth; n > 0; --n) if (i.node(n).type === r.type) {
		if (t) {
			let t = i.before(n), r = i.after(n);
			e.delete(t, r).scrollIntoView();
		}
		return !0;
	}
	return !1;
};
function Jc(e, t) {
	if (typeof e == "string") {
		if (!t.nodes[e]) throw Error(`There is no node type named '${e}'. Maybe you forgot to add the extension?`);
		return t.nodes[e];
	}
	return e;
}
var Yc = (e) => ({ tr: t, state: n, dispatch: r }) => {
	let i = Jc(e, n.schema), a = t.selection.$anchor;
	for (let e = a.depth; e > 0; --e) if (a.node(e).type === i) {
		if (r) {
			let n = a.before(e), r = a.after(e);
			t.delete(n, r).scrollIntoView();
		}
		return !0;
	}
	return !1;
}, Xc = (e) => ({ tr: t, dispatch: n }) => {
	let { from: r, to: i } = e;
	return n && t.delete(r, i), !0;
}, Zc = (e) => e.content ? /^text(\*|\+)/.test(e.content) : !1, Qc = (e, t, n) => {
	if (!e.parent.isInline || n === "left" && e.pos > e.start() || n === "right" && e.pos < e.end()) return e.pos;
	let r = t.nodes[e.parent.type.name].spec;
	return Zc(r) ? n === "left" ? e.start() - 1 : e.end() + 1 : e.pos;
}, $c = (e, t, n) => ({
	from: Qc(e, n, "left"),
	to: Qc(t, n, "right")
}), el = () => ({ state: e, dispatch: t }) => {
	if (e.selection.empty) return !1;
	if (t) {
		let n = e.tr, { ranges: r } = e.selection, i = n.steps.length;
		r.forEach((t) => {
			let r = n.mapping.slice(i), { from: a, to: o } = $c(n.doc.resolve(r.map(t.$from.pos)), n.doc.resolve(r.map(t.$to.pos)), e.schema);
			n.deleteRange(a, o);
		}), n.selection.empty || n.setSelection(D.near(n.doc.resolve(n.selection.from))), n.scrollIntoView(), t(n);
	}
	return !0;
}, tl = () => ({ commands: e }) => e.keyboardShortcut("Enter"), nl = () => ({ state: e, dispatch: t }) => Cr(e, t);
function rl(e) {
	return Object.prototype.toString.call(e) === "[object RegExp]";
}
function il(e, t, n = { strict: !0 }) {
	let r = Object.keys(t);
	return !r.length || r.every((r) => n.strict ? t[r] === e[r] : rl(t[r]) ? t[r].test(e[r]) : t[r] === e[r]);
}
function al(e, t, n = {}) {
	return e.find((e) => e.type === t && il(Object.fromEntries(Object.keys(n).map((t) => [t, e.attrs[t]])), n));
}
function ol(e, t, n = {}) {
	return !!al(e, t, n);
}
function sl(e, t, n) {
	if (!e || !t) return;
	let r = e.parent.childAfter(e.parentOffset);
	if ((!r.node || !r.node.marks.some((e) => e.type === t)) && (r = e.parent.childBefore(e.parentOffset)), !r.node || !r.node.marks.some((e) => e.type === t)) return;
	if (!n) {
		let e = r.node.marks.find((e) => e.type === t);
		e && (n = e.attrs);
	}
	if (!al([...r.node.marks], t, n)) return;
	let i = r.index, a = e.start() + r.offset, o = i + 1, s = a + r.node.nodeSize;
	for (; i > 0 && ol([...e.parent.child(i - 1).marks], t, n);) --i, a -= e.parent.child(i).nodeSize;
	for (; o < e.parent.childCount && ol([...e.parent.child(o).marks], t, n);) s += e.parent.child(o).nodeSize, o += 1;
	return {
		from: a,
		to: s
	};
}
function cl(e, t) {
	if (typeof e == "string") {
		if (!t.marks[e]) throw Error(`There is no mark type named '${e}'. Maybe you forgot to add the extension?`);
		return t.marks[e];
	}
	return e;
}
var ll = (e, t) => ({ tr: n, state: r, dispatch: i }) => {
	let a = cl(e, r.schema), { doc: o, selection: s } = n, { $from: c, from: l, to: u } = s;
	if (i) {
		let e = sl(c, a, t);
		if (e && e.from <= l && e.to >= u) {
			let t = D.create(o, e.from, e.to);
			n.setSelection(t);
		}
	}
	return !0;
}, ul = (e) => (t) => {
	let n = typeof e == "function" ? e(t) : e;
	for (let e = 0; e < n.length; e += 1) if (n[e](t)) return !0;
	return !1;
};
function dl(e) {
	return e instanceof D;
}
function fl(e = 0, t = 0, n = 0) {
	return Math.min(Math.max(e, t), n);
}
function pl(e, t = null) {
	if (!t) return null;
	let n = E.atStart(e), r = E.atEnd(e);
	if (t === "start" || t === !0) return n;
	if (t === "end") return r;
	let i = n.from, a = r.to;
	return t === "all" ? D.create(e, fl(0, i, a), fl(e.content.size, i, a)) : D.create(e, fl(t, i, a), fl(t, i, a));
}
function ml() {
	return ["Android"].includes(navigator.platform) || /android/i.test(navigator.userAgent);
}
function hl() {
	return [
		"iPad Simulator",
		"iPhone Simulator",
		"iPod Simulator",
		"iPad",
		"iPhone",
		"iPod"
	].includes(navigator.platform) || navigator.userAgent.includes("Mac") && "ontouchend" in document;
}
function gl() {
	return typeof navigator < "u" && /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
}
var _l = (e = null, t = {}) => ({ editor: n, view: r, tr: i, dispatch: a }) => {
	t = {
		scrollIntoView: !0,
		...t
	};
	let o = () => {
		(hl() || ml()) && r.dom.focus(), gl() && !hl() && !ml() && r.dom.focus({ preventScroll: !0 }), requestAnimationFrame(() => {
			n.isDestroyed || (r.focus(), t?.scrollIntoView && n.commands.scrollIntoView());
		});
	};
	try {
		if (r.hasFocus() && e === null || e === !1) return !0;
	} catch {
		return !1;
	}
	if (a && e === null && !dl(n.state.selection)) return o(), !0;
	let s = pl(i.doc, e) || n.state.selection, c = n.state.selection.eq(s);
	return a && (c || i.setSelection(s), c && i.storedMarks && i.setStoredMarks(i.storedMarks), o()), !0;
}, vl = (e, t) => (n) => e.every((e, r) => t(e, {
	...n,
	index: r
})), yl = (e, t) => ({ tr: n, commands: r }) => r.insertContentAt({
	from: n.selection.from,
	to: n.selection.to
}, e, t), bl = (e) => {
	let t = e.childNodes;
	for (let n = t.length - 1; n >= 0; --n) {
		let r = t[n];
		r.nodeType === 3 && r.nodeValue && /^(\n\s\s|\n)$/.test(r.nodeValue) ? e.removeChild(r) : r.nodeType === 1 && bl(r);
	}
	return e;
};
function xl(e) {
	if (typeof window > "u") throw Error("[tiptap error]: there is no window object available, so this function cannot be used");
	let t = `<body>${e}</body>`, n = new window.DOMParser().parseFromString(t, "text/html").body;
	return bl(n);
}
function Sl(e) {
	return typeof e?.nodesBetween == "function";
}
function Cl(e, t, n) {
	if (Sl(e)) return e;
	let r = typeof e == "object" && !!e;
	n = {
		slice: !0,
		parseOptions: {},
		...n
	};
	let i = typeof e == "string";
	if (r) try {
		if (Array.isArray(e) && e.length > 0) return b.fromArray(e.map((e) => t.nodeFromJSON(e)));
		let r = t.nodeFromJSON(e);
		return n.errorOnInvalidContent && r.check(), r;
	} catch (r) {
		if (n.errorOnInvalidContent) throw Error("[tiptap error]: Invalid JSON content", { cause: r });
		return console.warn("[tiptap warn]: Invalid content.", "Passed value:", e, "Error:", r), Cl("", t, n);
	}
	if (i) {
		if (n.errorOnInvalidContent) {
			let r = !1, i = "", a = new Xe({
				topNode: t.spec.topNode,
				marks: t.spec.marks,
				nodes: t.spec.nodes.append({ __tiptap__private__unknown__catch__all__node: {
					content: "inline*",
					group: "block",
					parseDOM: [{
						tag: "*",
						getAttrs: (e) => (r = !0, i = typeof e == "string" ? e : e.outerHTML, null)
					}]
				} })
			});
			if (n.slice ? et.fromSchema(a).parseSlice(xl(e), n.parseOptions) : et.fromSchema(a).parse(xl(e), n.parseOptions), n.errorOnInvalidContent && r) throw Error("[tiptap error]: Invalid HTML content", { cause: /* @__PURE__ */ Error(`Invalid element found: ${i}`) });
		}
		let r = et.fromSchema(t);
		return n.slice ? r.parseSlice(xl(e), n.parseOptions).content : r.parse(xl(e), n.parseOptions);
	}
	return Cl("", t, n);
}
function wl(e) {
	return !("type" in e);
}
function Tl(e, t, n) {
	let r = e.steps.length - 1;
	if (r < t) return;
	let i = e.steps[r];
	if (!(i instanceof Vt || i instanceof Ht)) return;
	let a = e.mapping.maps[r], o = 0;
	a.forEach((e, t, n, r) => {
		o === 0 && (o = r);
	}), e.setSelection(E.near(e.doc.resolve(o), n));
}
var El = (e, t, n) => ({ tr: r, dispatch: i, editor: a }) => {
	if (i) {
		n = {
			parseOptions: a.options.parseOptions,
			updateSelection: !0,
			applyInputRules: !1,
			applyPasteRules: !1,
			...n
		};
		let i, o = (e) => {
			a.emit("contentError", {
				editor: a,
				error: e,
				disableCollaboration: () => {
					"collaboration" in a.storage && typeof a.storage.collaboration == "object" && a.storage.collaboration && (a.storage.collaboration.isDisabled = !0);
				}
			});
		}, s = {
			preserveWhitespace: "full",
			...n.parseOptions
		};
		if (!n.errorOnInvalidContent && !a.options.enableContentCheck && a.options.emitContentError) try {
			Cl(t, a.schema, {
				parseOptions: s,
				errorOnInvalidContent: !0
			});
		} catch (e) {
			o(e);
		}
		try {
			i = Cl(t, a.schema, {
				parseOptions: s,
				errorOnInvalidContent: n.errorOnInvalidContent ?? a.options.enableContentCheck
			});
		} catch (e) {
			return o(e), !1;
		}
		let { from: c, to: l } = typeof e == "number" ? {
			from: e,
			to: e
		} : {
			from: e.from,
			to: e.to
		}, u = !0, d = !0, f = wl(i) ? i.content : [i];
		if (f.forEach((e) => {
			e.check(), u = u ? e.isText && e.marks.length === 0 : !1, d = d ? e.isBlock : !1;
		}), c === l && d) {
			let { parent: e } = r.doc.resolve(c);
			e.isTextblock && !e.type.spec.code && !e.childCount && (--c, l += 1);
		}
		let p;
		if (u) p = Array.isArray(t) ? t.map((e) => e.text || "").join("") : Sl(t) ? f.map((e) => e.text ?? "").join("") : typeof t == "object" && t && t.text ? t.text : t, r.insertText(p, c, l);
		else {
			p = b.from(f);
			let e = r.doc.resolve(c), t = e.node(), n = e.parentOffset === 0, i = t.isText || t.isTextblock, a = t.content.size > 0;
			n && i && a && d && (c = Math.max(0, c - 1)), r.replaceWith(c, l, f);
		}
		n.updateSelection && Tl(r, r.steps.length - 1, -1), n.applyInputRules && r.setMeta("applyInputRules", {
			from: c,
			text: p
		}), n.applyPasteRules && r.setMeta("applyPasteRules", {
			from: c,
			text: p
		});
	}
	return !0;
};
function Dl(e) {
	for (let t = 0; t < e.edgeCount; t += 1) {
		let { type: n } = e.edge(t);
		if (n.isTextblock && !n.hasRequiredAttrs()) return n;
	}
	return null;
}
var Ol = (e = {}) => ({ tr: t, dispatch: n, editor: r }) => {
	let { pos: i, attrs: a, content: o, updateSelection: s = !0 } = e, c;
	c = typeof i == "number" ? t.doc.resolve(i) : i || t.selection.$from;
	let l = Dl(c.parent.contentMatchAt(c.index()));
	if (!l) return !1;
	let u = Object.keys(l.spec.attrs || {}), d = a ? Object.fromEntries(Object.entries(a).filter(([e]) => u.includes(e))) : {}, f;
	if (o) {
		let e = Cl(o, r.schema);
		f = l.createAndFill(d, e);
	} else f = l.createAndFill(d);
	return f ? (n && (t.insert(c.pos, f), s && Tl(t, t.steps.length - 1, -1)), !0) : !1;
}, kl = () => ({ state: e, dispatch: t }) => vr(e, t), Al = () => ({ state: e, dispatch: t }) => yr(e, t), jl = () => ({ state: e, dispatch: t }) => sr(e, t), Ml = () => ({ state: e, dispatch: t }) => hr(e, t), Nl = () => ({ state: e, dispatch: t, tr: n }) => {
	try {
		let r = fn(e.doc, e.selection.$from.pos, -1);
		return r != null && (n.join(r, 2), t && t(n), !0);
	} catch {
		return !1;
	}
}, Pl = () => ({ state: e, dispatch: t, tr: n }) => {
	try {
		let r = fn(e.doc, e.selection.$from.pos, 1);
		return r != null && (n.join(r, 2), t && t(n), !0);
	} catch {
		return !1;
	}
}, Fl = () => ({ state: e, dispatch: t }) => cr(e, t), Il = () => ({ state: e, dispatch: t }) => lr(e, t);
function Ll() {
	return typeof navigator < "u" && /Mac/.test(navigator.platform);
}
function Rl(e) {
	let t = e.split(/-(?!$)/), n = t[t.length - 1];
	n === "Space" && (n = " ");
	let r, i, a, o;
	for (let e = 0; e < t.length - 1; e += 1) {
		let n = t[e];
		if (/^(cmd|meta|m)$/i.test(n)) o = !0;
		else if (/^a(lt)?$/i.test(n)) r = !0;
		else if (/^(c|ctrl|control)$/i.test(n)) i = !0;
		else if (/^s(hift)?$/i.test(n)) a = !0;
		else if (/^mod$/i.test(n)) hl() || Ll() ? o = !0 : i = !0;
		else throw Error(`Unrecognized modifier name: ${n}`);
	}
	return r && (n = `Alt-${n}`), i && (n = `Ctrl-${n}`), o && (n = `Meta-${n}`), a && (n = `Shift-${n}`), n;
}
var zl = (e) => ({ editor: t, view: n, tr: r, dispatch: i }) => {
	let a = Rl(e).split(/-(?!$)/), o = a.find((e) => ![
		"Alt",
		"Ctrl",
		"Meta",
		"Shift"
	].includes(e)), s = new KeyboardEvent("keydown", {
		key: o === "Space" ? " " : o,
		altKey: a.includes("Alt"),
		ctrlKey: a.includes("Ctrl"),
		metaKey: a.includes("Meta"),
		shiftKey: a.includes("Shift"),
		bubbles: !0,
		cancelable: !0
	});
	return t.captureTransaction(() => {
		n.someProp("handleKeyDown", (e) => e(n, s));
	})?.steps.forEach((e) => {
		let t = e.map(r.mapping);
		t && i && r.maybeStep(t);
	}), !0;
};
function Bl(e, t, n = {}) {
	let { from: r, to: i, empty: a } = e.selection, o = t ? Jc(t, e.schema) : null, s = [];
	e.doc.nodesBetween(r, i, (e, t) => {
		if (e.isText) return;
		let n = Math.max(r, t), a = Math.min(i, t + e.nodeSize);
		s.push({
			node: e,
			from: n,
			to: a
		});
	});
	let c = i - r, l = s.filter((e) => !o || o.name === e.node.type.name).filter((e) => il(e.node.attrs, n, { strict: !1 }));
	return a ? !!l.length : l.reduce((e, t) => e + t.to - t.from, 0) >= c;
}
var Vl = (e, t = {}) => ({ state: n, dispatch: r }) => Bl(n, Jc(e, n.schema), t) ? br(n, r) : !1, Hl = () => ({ state: e, dispatch: t }) => Tr(e, t), Ul = (e) => ({ state: t, dispatch: n }) => qr(Jc(e, t.schema))(t, n), Wl = () => ({ state: e, dispatch: t }) => xr(e, t);
function Gl(e, t) {
	return t.nodes[e] ? "node" : t.marks[e] ? "mark" : null;
}
function Kl(e, t) {
	let n = typeof t == "string" ? [t] : t;
	return Object.keys(e).reduce((t, r) => (n.includes(r) || (t[r] = e[r]), t), {});
}
var ql = (e, t) => ({ tr: n, state: r, dispatch: i }) => {
	let a = null, o = null, s = Gl(typeof e == "string" ? e : e.name, r.schema);
	if (!s) return !1;
	s === "node" && (a = Jc(e, r.schema)), s === "mark" && (o = cl(e, r.schema));
	let c = !1;
	return n.selection.ranges.forEach((e) => {
		r.doc.nodesBetween(e.$from.pos, e.$to.pos, (e, r) => {
			a && a === e.type && (c = !0, i && n.setNodeMarkup(r, void 0, Kl(e.attrs, t))), o && e.marks.length && e.marks.forEach((a) => {
				o === a.type && (c = !0, i && n.addMark(r, r + e.nodeSize, o.create(Kl(a.attrs, t))));
			});
		});
	}), c;
}, Jl = () => ({ tr: e, dispatch: t }) => (t && e.scrollIntoView(), !0), Yl = () => ({ tr: e, dispatch: t }) => {
	if (t) {
		let t = new Hn(e.doc);
		e.setSelection(t);
	}
	return !0;
}, Xl = () => ({ state: e, dispatch: t }) => fr(e, t), Zl = () => ({ state: e, dispatch: t }) => gr(e, t), Ql = () => ({ state: e, dispatch: t }) => Or(e, t), $l = () => ({ state: e, dispatch: t }) => Pr(e, t), eu = () => ({ state: e, dispatch: t }) => Nr(e, t);
function tu(e, t, n = {}, r = {}) {
	return Cl(e, t, {
		slice: !1,
		parseOptions: n,
		errorOnInvalidContent: r.errorOnInvalidContent
	});
}
var nu = (e, { errorOnInvalidContent: t, emitUpdate: n = !0, parseOptions: r = {} } = {}) => ({ editor: i, tr: a, dispatch: o, commands: s }) => {
	let { doc: c } = a;
	if (r.preserveWhitespace !== "full") {
		let s = tu(e, i.schema, r, { errorOnInvalidContent: t ?? i.options.enableContentCheck });
		if (o) {
			let e = wl(s) ? s.content : [s];
			a.replaceWith(0, c.content.size, e).setMeta("preventUpdate", !n);
		}
		return !0;
	}
	return o && a.setMeta("preventUpdate", !n), s.insertContentAt({
		from: 0,
		to: c.content.size
	}, e, {
		parseOptions: r,
		errorOnInvalidContent: t ?? i.options.enableContentCheck
	});
};
function ru(e, t) {
	let n = cl(t, e.schema), { from: r, to: i, empty: a } = e.selection, o = [];
	a ? (e.storedMarks && o.push(...e.storedMarks), o.push(...e.selection.$head.marks())) : e.doc.nodesBetween(r, i, (e) => {
		o.push(...e.marks);
	});
	let s = o.find((e) => e.type.name === n.name);
	return s ? { ...s.attrs } : {};
}
function iu(e, t) {
	let n = new Fn(e);
	return t.forEach((e) => {
		e.steps.forEach((e) => {
			n.step(e);
		});
	}), n;
}
function au(e, t) {
	let n = [];
	return e.descendants((e, r) => {
		t(e) && n.push({
			node: e,
			pos: r
		});
	}), n;
}
function ou(e, t, n) {
	let r = [];
	return e.nodesBetween(t.from, t.to, (e, t) => {
		n(e) && r.push({
			node: e,
			pos: t
		});
	}), r;
}
function su(e, t) {
	for (let n = e.depth; n > 0; --n) {
		let r = e.node(n);
		if (t(r)) return {
			pos: n > 0 ? e.before(n) : 0,
			start: e.start(n),
			depth: n,
			node: r
		};
	}
}
function cu(e) {
	return (t) => su(t.$from, e);
}
function j(e, t, n) {
	return e.config[t] === void 0 && e.parent ? j(e.parent, t, n) : typeof e.config[t] == "function" ? e.config[t].bind({
		...n,
		parent: e.parent ? j(e.parent, t, n) : null
	}) : e.config[t];
}
function lu(e) {
	return e.map((e) => {
		let t = j(e, "addExtensions", {
			name: e.name,
			options: e.options,
			storage: e.storage
		});
		return t ? [e, ...lu(t())] : e;
	}).flat(10);
}
function uu(e, t) {
	let n = mt.fromSchema(t).serializeFragment(e), r = document.implementation.createHTMLDocument().createElement("div");
	return r.appendChild(n), r.innerHTML;
}
function du(e) {
	return typeof e == "function";
}
function M(e, t = void 0, ...n) {
	return du(e) ? t ? e.bind(t)(...n) : e(...n) : e;
}
function fu(e = {}) {
	return Object.keys(e).length === 0 && e.constructor === Object;
}
function pu(e) {
	return {
		baseExtensions: e.filter((e) => e.type === "extension"),
		nodeExtensions: e.filter((e) => e.type === "node"),
		markExtensions: e.filter((e) => e.type === "mark")
	};
}
function mu(e) {
	let t = [], { nodeExtensions: n, markExtensions: r } = pu(e), i = [...n, ...r], a = {
		default: null,
		validate: void 0,
		rendered: !0,
		renderHTML: null,
		parseHTML: null,
		keepOnSplit: !0,
		isRequired: !1
	}, o = n.filter((e) => e.name !== "text").map((e) => e.name), s = r.map((e) => e.name), c = [...o, ...s];
	return e.forEach((e) => {
		let n = j(e, "addGlobalAttributes", {
			name: e.name,
			options: e.options,
			storage: e.storage,
			extensions: i
		});
		n && n().forEach((e) => {
			let n;
			n = Array.isArray(e.types) ? e.types : e.types === "*" ? c : e.types === "nodes" ? o : e.types === "marks" ? s : [], n.forEach((n) => {
				Object.entries(e.attributes).forEach(([e, r]) => {
					t.push({
						type: n,
						name: e,
						attribute: {
							...a,
							...r
						}
					});
				});
			});
		});
	}), i.forEach((e) => {
		let n = j(e, "addAttributes", {
			name: e.name,
			options: e.options,
			storage: e.storage
		});
		if (!n) return;
		let r = n();
		Object.entries(r).forEach(([n, r]) => {
			let i = {
				...a,
				...r
			};
			typeof i?.default == "function" && (i.default = i.default()), i?.isRequired && i?.default === void 0 && delete i.default, t.push({
				type: e.name,
				name: n,
				attribute: i
			});
		});
	}), t;
}
function hu(e) {
	let t = [], n = "", r = !1, i = !1, a = 0, o = e.length;
	for (let s = 0; s < o; s += 1) {
		let o = e[s];
		if (o === "'" && !i) {
			r = !r, n += o;
			continue;
		}
		if (o === "\"" && !r) {
			i = !i, n += o;
			continue;
		}
		if (!r && !i) {
			if (o === "(") {
				a += 1, n += o;
				continue;
			}
			if (o === ")" && a > 0) {
				--a, n += o;
				continue;
			}
			if (o === ";" && a === 0) {
				t.push(n), n = "";
				continue;
			}
		}
		n += o;
	}
	return n && t.push(n), t;
}
function gu(e) {
	let t = [], n = hu(e || ""), r = n.length;
	for (let e = 0; e < r; e += 1) {
		let r = n[e], i = r.indexOf(":");
		if (i === -1) continue;
		let a = r.slice(0, i).trim(), o = r.slice(i + 1).trim();
		a && o && t.push([a, o]);
	}
	return t;
}
function N(...e) {
	return e.filter((e) => !!e).reduce((e, t) => {
		let n = { ...e };
		return Object.entries(t).forEach(([e, t]) => {
			if (e === "__proto__") {
				Object.defineProperty(n, e, {
					configurable: !0,
					enumerable: !0,
					value: t,
					writable: !0
				});
				return;
			}
			if (!n[e]) {
				n[e] = t;
				return;
			}
			if (e === "class") {
				let r = t ? String(t).split(" ") : [], i = n[e] ? n[e].split(" ") : [], a = r.filter((e) => !i.includes(e));
				n[e] = [...i, ...a].join(" ");
			} else if (e === "style") {
				let r = new Map([...gu(n[e]), ...gu(t)]);
				n[e] = Array.from(r.entries()).map(([e, t]) => `${e}: ${t}`).join("; ");
			} else n[e] = t;
		}), n;
	}, {});
}
function _u(e, t) {
	return t.filter((t) => t.type === e.type.name).filter((e) => e.attribute.rendered).map((t) => t.attribute.renderHTML ? t.attribute.renderHTML(e.attrs) || {} : { [t.name]: e.attrs[t.name] }).reduce((e, t) => N(e, t), {});
}
function vu(e) {
	return typeof e == "string" ? e.match(/^[+-]?(?:\d*\.)?\d+$/) ? Number(e) : e === "true" || e !== "false" && e : e;
}
function yu(e, t) {
	return "style" in e ? e : {
		...e,
		getAttrs: (n) => {
			let r = e.getAttrs ? e.getAttrs(n) : e.attrs;
			if (r === !1) return !1;
			let i = t.reduce((e, t) => {
				let r = t.attribute.parseHTML ? t.attribute.parseHTML(n) : vu(n.getAttribute(t.name));
				return r == null ? e : {
					...e,
					[t.name]: r
				};
			}, {});
			return {
				...r,
				...i
			};
		}
	};
}
function bu(e) {
	return Object.fromEntries(Object.entries(e).filter(([e, t]) => e === "attrs" && fu(t) ? !1 : t != null));
}
function xu(e) {
	var t, n;
	let r = {};
	return !(e != null && (t = e.attribute) != null && t.isRequired) && "default" in (e?.attribute || {}) && (r.default = e.attribute.default), (e == null || (n = e.attribute) == null ? void 0 : n.validate) !== void 0 && (r.validate = e.attribute.validate), [e.name, r];
}
function Su(e, t) {
	let n = mu(e), { nodeExtensions: r, markExtensions: i } = pu(e), a = r.find((e) => j(e, "topNode"))?.name;
	return new Xe({
		topNode: a,
		nodes: Object.fromEntries(r.map((r) => {
			let i = n.filter((e) => e.type === r.name), a = {
				name: r.name,
				options: r.options,
				storage: r.storage,
				editor: t
			}, o = bu({
				...e.reduce((e, t) => {
					let n = j(t, "extendNodeSchema", a);
					return {
						...e,
						...n ? n(r) : {}
					};
				}, {}),
				content: M(j(r, "content", a)),
				marks: M(j(r, "marks", a)),
				group: M(j(r, "group", a)),
				inline: M(j(r, "inline", a)),
				atom: M(j(r, "atom", a)),
				selectable: M(j(r, "selectable", a)),
				draggable: M(j(r, "draggable", a)),
				code: M(j(r, "code", a)),
				whitespace: M(j(r, "whitespace", a)),
				linebreakReplacement: M(j(r, "linebreakReplacement", a)),
				defining: M(j(r, "defining", a)),
				isolating: M(j(r, "isolating", a)),
				attrs: Object.fromEntries(i.map(xu))
			}), s = M(j(r, "parseHTML", a));
			s && (o.parseDOM = s.map((e) => yu(e, i)));
			let c = j(r, "renderHTML", a);
			c && (o.toDOM = (e) => c({
				node: e,
				HTMLAttributes: _u(e, i)
			}));
			let l = j(r, "renderText", a);
			return l && (o.toText = l), [r.name, o];
		})),
		marks: Object.fromEntries(i.map((r) => {
			let i = n.filter((e) => e.type === r.name), a = {
				name: r.name,
				options: r.options,
				storage: r.storage,
				editor: t
			}, o = bu({
				...e.reduce((e, t) => {
					let n = j(t, "extendMarkSchema", a);
					return {
						...e,
						...n ? n(r) : {}
					};
				}, {}),
				inclusive: M(j(r, "inclusive", a)),
				excludes: M(j(r, "excludes", a)),
				group: M(j(r, "group", a)),
				spanning: M(j(r, "spanning", a)),
				code: M(j(r, "code", a)),
				attrs: Object.fromEntries(i.map(xu))
			}), s = M(j(r, "parseHTML", a));
			s && (o.parseDOM = s.map((e) => yu(e, i)));
			let c = j(r, "renderHTML", a);
			return c && (o.toDOM = (e) => c({
				mark: e,
				HTMLAttributes: _u(e, i)
			})), [r.name, o];
		}))
	});
}
function Cu(e) {
	let t = e.filter((t, n) => e.indexOf(t) !== n);
	return Array.from(new Set(t));
}
function wu(e) {
	return e.sort((e, t) => {
		let n = j(e, "priority") || 100, r = j(t, "priority") || 100;
		return n > r ? -1 : +(n < r);
	});
}
function Tu(e) {
	let t = wu(lu(e)), n = Cu(t.map((e) => e.name));
	return n.length && console.warn(`[tiptap warn]: Duplicate extension names found: [${n.map((e) => `'${e}'`).join(", ")}]. This can lead to issues.`), t;
}
function Eu(e, t) {
	return Su(Tu(e), t);
}
function Du(e, t) {
	let n = Eu(t);
	return uu(Ee.fromJSON(n, e).content, n);
}
function Ou(e, t) {
	let n = Eu(t), r = xl(e);
	return et.fromSchema(n).parse(r).toJSON();
}
function ku(e, t, n) {
	let { from: r, to: i } = t, { blockSeparator: a = "\n\n", textSerializers: o = {} } = n || {}, s = "";
	return e.nodesBetween(r, i, (e, n, c, l) => {
		e.isBlock && n > r && (s += a);
		let u = o?.[e.type.name];
		if (u) return c && (s += u({
			node: e,
			pos: n,
			parent: c,
			index: l,
			range: t
		})), !1;
		if (e.isText) {
			var d;
			s += e == null || (d = e.text) == null ? void 0 : d.slice(Math.max(r, n) - n, i - n);
		}
	}), s;
}
function Au(e, t) {
	return ku(e, {
		from: 0,
		to: e.content.size
	}, t);
}
function ju(e) {
	return Object.fromEntries(Object.entries(e.nodes).filter(([, e]) => e.spec.toText).map(([e, t]) => [e, t.spec.toText]));
}
function Mu(e, t, n) {
	let { blockSeparator: r = "\n\n", textSerializers: i = {} } = n || {}, a = Eu(t);
	return Au(Ee.fromJSON(a, e), {
		blockSeparator: r,
		textSerializers: {
			...ju(a),
			...i
		}
	});
}
function Nu(e, t) {
	let n = Jc(t, e.schema), { from: r, to: i } = e.selection, a = [];
	e.doc.nodesBetween(r, i, (e) => {
		a.push(e);
	});
	let o = a.reverse().find((e) => e.type.name === n.name);
	return o ? { ...o.attrs } : {};
}
function Pu(e, t) {
	let n = Gl(typeof t == "string" ? t : t.name, e.schema);
	return n === "node" ? Nu(e, t) : n === "mark" ? ru(e, t) : {};
}
function Fu(e, t = JSON.stringify) {
	let n = {};
	return e.filter((e) => {
		let r = t(e);
		return Object.prototype.hasOwnProperty.call(n, r) ? !1 : n[r] = !0;
	});
}
function Iu(e) {
	let t = Fu(e);
	return t.length === 1 ? t : t.filter((e, n) => !t.filter((e, t) => t !== n).some((t) => e.oldRange.from >= t.oldRange.from && e.oldRange.to <= t.oldRange.to && e.newRange.from >= t.newRange.from && e.newRange.to <= t.newRange.to));
}
function Lu(e) {
	let { mapping: t, steps: n } = e, r = [];
	return t.maps.forEach((e, i) => {
		let a = [];
		if (e.ranges.length) e.forEach((e, t) => {
			a.push({
				from: e,
				to: t
			});
		});
		else {
			let { from: e, to: t } = n[i];
			if (e === void 0 || t === void 0) return;
			a.push({
				from: e,
				to: t
			});
		}
		a.forEach(({ from: e, to: n }) => {
			let a = t.slice(i).map(e, -1), o = t.slice(i).map(n), s = t.invert().map(a, -1), c = t.invert().map(o);
			r.push({
				oldRange: {
					from: s,
					to: c
				},
				newRange: {
					from: a,
					to: o
				}
			});
		});
	}), Iu(r);
}
function Ru(e, t = 0) {
	let n = e.type === e.type.schema.topNodeType ? 0 : 1, r = t, i = r + e.nodeSize, a = e.marks.map((e) => {
		let t = { type: e.type.name };
		return Object.keys(e.attrs).length && (t.attrs = { ...e.attrs }), t;
	}), o = { ...e.attrs }, s = {
		type: e.type.name,
		from: r,
		to: i
	};
	return Object.keys(o).length && (s.attrs = o), a.length && (s.marks = a), e.content.childCount && (s.content = [], e.forEach((e, r) => {
		var i;
		(i = s.content) == null || i.push(Ru(e, t + r + n));
	})), e.text && (s.text = e.text), s;
}
function zu(e, t, n) {
	let r = [];
	return e === t ? n.resolve(e).marks().forEach((t) => {
		let i = sl(n.resolve(e), t.type);
		i && r.push({
			mark: t,
			...i
		});
	}) : n.nodesBetween(e, t, (e, t) => {
		e && e?.nodeSize !== void 0 && r.push(...e.marks.map((n) => ({
			from: t,
			to: t + e.nodeSize,
			mark: n
		})));
	}), r;
}
var Bu = (e, t, n, r = 20) => {
	let i = e.doc.resolve(n), a = r, o = null;
	for (; a > 0 && o === null;) {
		let e = i.node(a);
		e?.type.name === t ? o = e : --a;
	}
	return [o, a];
}, Vu = (e) => {
	let t = e.depth - 1;
	if (t < 0) return null;
	let n = e.index(t);
	return n === 0 ? null : e.node(t).child(n - 1);
};
function Hu(e, t) {
	return t.nodes[e] || t.marks[e] || null;
}
function Uu(e, t, n) {
	return Object.fromEntries(Object.entries(n).filter(([n]) => {
		let r = e.find((e) => e.type === t && e.name === n);
		return r ? r.attribute.keepOnSplit : !1;
	}));
}
var Wu = (e, t = 500) => {
	let n = "", r = e.parentOffset;
	return e.parent.nodesBetween(Math.max(0, r - t), r, (e, t, i, a) => {
		var o;
		let s = (o = e.type.spec).toText?.call(o, {
			node: e,
			pos: t,
			parent: i,
			index: a
		}) || e.textContent || "%leaf%";
		n += e.isAtom && !e.isText ? s : s.slice(0, Math.max(0, r - t));
	}), n;
};
function Gu(e, t, n = {}) {
	let { empty: r, ranges: i } = e.selection, a = t ? cl(t, e.schema) : null;
	if (r) return !!(e.storedMarks || e.selection.$from.marks()).filter((e) => !a || a.name === e.type.name).find((e) => il(e.attrs, n, { strict: !1 }));
	let o = 0, s = [];
	if (i.forEach(({ $from: t, $to: n }) => {
		let r = t.pos, i = n.pos;
		e.doc.nodesBetween(r, i, (e, t) => {
			if (a && e.inlineContent && !e.type.allowsMarkType(a)) return !1;
			if (!e.isText && !e.marks.length) return;
			let n = Math.max(r, t), c = Math.min(i, t + e.nodeSize), l = c - n;
			o += l, s.push(...e.marks.map((e) => ({
				mark: e,
				from: n,
				to: c
			})));
		});
	}), o === 0) return !1;
	let c = s.filter((e) => !a || a.name === e.mark.type.name).filter((e) => il(e.mark.attrs, n, { strict: !1 })).reduce((e, t) => e + t.to - t.from, 0), l = s.filter((e) => !a || e.mark.type !== a && e.mark.type.excludes(a)).reduce((e, t) => e + t.to - t.from, 0);
	return (c > 0 ? c + l : c) >= o;
}
function Ku(e, t, n = {}) {
	if (!t) return Bl(e, null, n) || Gu(e, null, n);
	let r = Gl(t, e.schema);
	return r === "node" ? Bl(e, t, n) : r === "mark" && Gu(e, t, n);
}
var qu = (e, t) => {
	let { $from: n, $to: r, $anchor: i } = e.selection;
	if (t) {
		let n = cu((e) => e.type.name === t)(e.selection);
		if (!n) return !1;
		let r = e.doc.resolve(n.pos + 1);
		return i.pos + 1 === r.end();
	}
	return !(r.parentOffset < r.parent.nodeSize - 2 || n.pos !== r.pos);
}, Ju = (e) => {
	let { $from: t, $to: n } = e.selection;
	return !(t.parentOffset > 0 || t.pos !== n.pos);
};
function Yu(e, t) {
	return Array.isArray(t) ? t.some((t) => (typeof t == "string" ? t : t.name) === e.name) : t;
}
function Xu(e, t) {
	let { nodeExtensions: n } = pu(t), r = n.find((t) => t.name === e);
	if (!r) return !1;
	let i = M(j(r, "group", {
		name: r.name,
		options: r.options,
		storage: r.storage
	}));
	return typeof i == "string" && i.split(" ").includes("list");
}
function Zu(e, { checkChildren: t = !0, ignoreWhitespace: n = !1 } = {}) {
	if (n) {
		if (e.type.name === "hardBreak") return !0;
		if (e.isText) return !/\S/.test(e.text ?? "");
	}
	if (e.isText) return !e.text;
	if (e.isAtom || e.isLeaf) return !1;
	if (e.content.childCount === 0) return !0;
	if (t) {
		let r = !0;
		return e.content.forEach((e) => {
			r !== !1 && (Zu(e, {
				ignoreWhitespace: n,
				checkChildren: t
			}) || (r = !1));
		}), r;
	}
	return !1;
}
function Qu(e) {
	return e instanceof O;
}
function $u({ selection: e, pos: t, nodeSize: n, selectedOnTextSelection: r = !1 }) {
	let { from: i, to: a } = e;
	return !!(i <= t && a >= t + n || r && dl(e) && i > t && a < t + n);
}
function ed(e) {
	if (typeof e != "object" || !e) return !1;
	let t = e;
	return typeof t.apply == "function" && typeof t.getMap == "function" && typeof t.invert == "function" && typeof t.map == "function" && typeof t.merge == "function" && typeof t.toJSON == "function";
}
function td(e) {
	if (typeof e != "object" || !e) return !1;
	let t = e;
	if (!ed(t)) return !1;
	let n = t.toJSON();
	return !(typeof n != "object" || !n || n.stepType !== "addMark");
}
function nd(e) {
	if (typeof e != "object" || !e) return !1;
	let t = e;
	if (!ed(t)) return !1;
	let n = t.toJSON();
	return !(typeof n != "object" || !n || n.stepType !== "addNodeMark");
}
function rd(e) {
	if (typeof e != "object" || !e) return !1;
	let t = e;
	if (!ed(t)) return !1;
	let n = t.toJSON();
	return !(typeof n != "object" || !n || n.stepType !== "attr");
}
function id(e) {
	return typeof e != "object" || !e ? !1 : "forEachCell" in e && typeof e.forEachCell == "function";
}
function ad(e) {
	if (typeof e != "object" || !e) return !1;
	let t = e;
	if (!ed(t)) return !1;
	let n = t.toJSON();
	return !(typeof n != "object" || !n || n.stepType !== "docAttr");
}
function od(e) {
	if (typeof e != "object" || !e) return !1;
	let t = e;
	return !(!Array.isArray(t.content) || typeof t.size != "number" || typeof t.nodesBetween != "function" || typeof t.descendants != "function" || typeof t.textBetween != "function" || typeof t.append != "function" || typeof t.cut != "function" || typeof t.eq != "function" || typeof t.child != "function" || typeof t.forEach != "function");
}
function sd(e) {
	return typeof e != "object" || !e ? !1 : "node" in e && e.node != null;
}
function cd(e) {
	if (typeof e != "object" || !e) return !1;
	let t = e;
	if (!ed(t)) return !1;
	let n = t.toJSON();
	return !(typeof n != "object" || !n || n.stepType !== "removeMark");
}
function ld(e) {
	if (typeof e != "object" || !e) return !1;
	let t = e;
	if (!ed(t)) return !1;
	let n = t.toJSON();
	return !(typeof n != "object" || !n || n.stepType !== "removeNodeMark");
}
function ud(e) {
	if (typeof e != "object" || !e) return !1;
	let t = e;
	if (!ed(t)) return !1;
	let n = t.toJSON();
	return !(typeof n != "object" || !n || n.stepType !== "replaceAround");
}
function dd(e) {
	if (typeof e != "object" || !e) return !1;
	let t = e;
	if (!ed(t)) return !1;
	let n = t.toJSON();
	return !(typeof n != "object" || !n || n.stepType !== "replace");
}
function fd(e) {
	if (typeof e != "object" || !e) return !1;
	let t = e, n = Number.isInteger(t.openStart) && t.openStart >= 0, r = Number.isInteger(t.openEnd) && t.openEnd >= 0, i = typeof t.size == "number" && typeof t.eq == "function" && typeof t.toJSON == "function";
	if (!n || !r || !i) return !1;
	let a = t.content;
	return !(typeof a != "object" || !a || !od(a));
}
function pd(e) {
	if (typeof e != "object" || !e) return !1;
	let t = e, n = t.doc !== null && typeof t.doc == "object" && t.failed === null, r = typeof t.failed == "string" && t.doc === null;
	return !(!n && !r);
}
var md = class e {
	constructor(e) {
		this.position = e;
	}
	static fromJSON(t) {
		return new e(t.position);
	}
	toJSON() {
		return { position: this.position };
	}
};
function hd(e, t) {
	let n = t.mapping.mapResult(e.position);
	return {
		position: new md(n.pos),
		mapResult: n
	};
}
function gd(e) {
	return new md(e);
}
function _d(e, t, n) {
	let r = e.state.doc.content.size, i = fl(t, 0, r), a = fl(n, 0, r), o = e.coordsAtPos(i), s = e.coordsAtPos(a, -1), c = Math.min(o.top, s.top), l = Math.max(o.bottom, s.bottom), u = Math.min(o.left, s.left), d = Math.max(o.right, s.right), f = {
		top: c,
		bottom: l,
		left: u,
		right: d,
		width: d - u,
		height: l - c,
		x: u,
		y: c
	};
	return {
		...f,
		toJSON: () => f
	};
}
function vd({ json: e, validMarks: t, validNodes: n, options: r, rewrittenContent: i = [] }) {
	return e.marks && Array.isArray(e.marks) && (e.marks = e.marks.filter((e) => {
		if (e == null) return !1;
		let n = typeof e == "string" ? e : e.type;
		return t.has(n) ? !0 : (i.push({
			original: JSON.parse(JSON.stringify(e)),
			unsupported: n
		}), !1);
	})), e.content && Array.isArray(e.content) && (e.content = e.content.map((e) => e == null ? null : vd({
		json: e,
		validMarks: t,
		validNodes: n,
		options: r,
		rewrittenContent: i
	}).json).filter((e) => e != null)), e.type && !n.has(e.type) ? (i.push({
		original: JSON.parse(JSON.stringify(e)),
		unsupported: e.type
	}), e.content && Array.isArray(e.content) && r?.fallbackToParagraph !== !1 ? (e.type = "paragraph", {
		json: e,
		rewrittenContent: i
	}) : {
		json: null,
		rewrittenContent: i
	}) : {
		json: e,
		rewrittenContent: i
	};
}
function yd(e, t, n) {
	return vd({
		json: e,
		validNodes: new Set(Object.keys(t.nodes)),
		validMarks: new Set(Object.keys(t.marks)),
		options: n
	});
}
function bd(e, t, n) {
	let { selection: r } = t, i = null;
	if (dl(r) && (i = r.$cursor), i) {
		let t = e.storedMarks ?? i.marks();
		return i.parent.type.allowsMarkType(n) && (!!n.isInSet(t) || !t.some((e) => e.type.excludes(n)));
	}
	let { ranges: a } = r;
	return a.some(({ $from: t, $to: r }) => {
		let i = t.depth === 0 && e.doc.inlineContent && e.doc.type.allowsMarkType(n);
		return e.doc.nodesBetween(t.pos, r.pos, (e, t, r) => {
			if (i) return !1;
			if (e.isInline) {
				let t = !r || r.type.allowsMarkType(n), a = !!n.isInSet(e.marks) || !e.marks.some((e) => e.type.excludes(n));
				i = t && a;
			}
			return !i;
		}), i;
	});
}
var xd = (e, t = {}) => ({ tr: n, state: r, dispatch: i }) => {
	let { selection: a } = n, { empty: o, ranges: s } = a, c = cl(e, r.schema);
	if (i) {
		if (o) {
			let e = ru(r, c);
			n.addStoredMark(c.create({
				...e,
				...t
			}));
		} else s.forEach((e) => {
			let i = e.$from.pos, a = e.$to.pos;
			r.doc.nodesBetween(i, a, (e, r) => {
				let o = Math.max(r, i), s = Math.min(r + e.nodeSize, a);
				e.marks.find((e) => e.type === c) ? e.marks.forEach((e) => {
					c === e.type && n.addMark(o, s, c.create({
						...e.attrs,
						...t
					}));
				}) : n.addMark(o, s, c.create(t));
			});
		});
	}
	return bd(r, n, c);
}, Sd = (e, t) => ({ tr: n }) => (n.setMeta(e, t), !0), Cd = (e, t = {}) => ({ state: n, dispatch: r, chain: i }) => {
	let a = Jc(e, n.schema), o;
	return n.selection.$anchor.sameParent(n.selection.$head) && (o = n.selection.$anchor.parent.attrs), a.isTextblock ? i().command(({ commands: e }) => Ir(a, {
		...o,
		...t
	})(n) ? !0 : e.clearNodes()).command(({ state: e }) => Ir(a, {
		...o,
		...t
	})(e, r)).run() : (console.warn("[tiptap warn]: Currently \"setNode()\" only supports text block nodes."), !1);
}, wd = (e) => ({ tr: t, dispatch: n }) => {
	if (n) {
		let { doc: n } = t, r = fl(e, 0, n.content.size), i = O.create(n, r);
		t.setSelection(i);
	}
	return !0;
}, Td = (e, t) => ({ tr: n, state: r, dispatch: i }) => {
	let { selection: a } = r, o, s;
	return typeof t == "number" ? (o = t, s = t) : t && "from" in t && "to" in t ? (o = t.from, s = t.to) : (o = a.from, s = a.to), i && n.doc.nodesBetween(o, s, (t, r) => {
		t.isText || n.setNodeMarkup(r, void 0, {
			...t.attrs,
			dir: e
		});
	}), !0;
}, Ed = (e) => ({ tr: t, dispatch: n }) => {
	if (n) {
		let { doc: n } = t, { from: r, to: i } = typeof e == "number" ? {
			from: e,
			to: e
		} : e, a = D.atStart(n).from, o = D.atEnd(n).to, s = fl(r, a, o), c = fl(i, a, o), l = D.create(n, s, c);
		t.setSelection(l);
	}
	return !0;
}, Dd = (e) => ({ state: t, dispatch: n }) => Xr(Jc(e, t.schema))(t, n);
function Od(e, t) {
	let n = e.storedMarks || e.selection.$to.parentOffset && e.selection.$from.marks();
	if (n) {
		let r = n.filter((e) => t?.includes(e.type.name));
		e.tr.ensureMarks(r);
	}
}
var kd = ({ keepMarks: e = !0 } = {}) => ({ tr: t, state: n, dispatch: r, editor: i }) => {
	let { selection: a, doc: o } = t, { $from: s, $to: c } = a, l = i.extensionManager.attributes, u = Uu(l, s.node().type.name, s.node().attrs);
	if (a instanceof O && a.node.isBlock) return !s.parentOffset || !sn(o, s.pos) ? !1 : (r && (e && Od(n, i.extensionManager.splittableMarks), t.split(s.pos).scrollIntoView()), !0);
	if (!s.parent.isBlock) return !1;
	let d = c.parentOffset === c.parent.content.size, f = s.depth === 0 ? void 0 : Dl(s.node(-1).contentMatchAt(s.indexAfter(-1))), p = d && f ? [{
		type: f,
		attrs: u
	}] : void 0, m = sn(t.doc, t.mapping.map(s.pos), 1, p);
	if (!p && !m && sn(t.doc, t.mapping.map(s.pos), 1, f ? [{ type: f }] : void 0) && (m = !0, p = f ? [{
		type: f,
		attrs: u
	}] : void 0), r) {
		if (m && (a instanceof D && t.deleteSelection(), t.split(t.mapping.map(s.pos), 1, p), f && !d && !s.parentOffset && s.parent.type !== f)) {
			let e = t.mapping.map(s.before()), n = t.doc.resolve(e);
			s.node(-1).canReplaceWith(n.index(), n.index() + 1, f) && t.setNodeMarkup(t.mapping.map(s.before()), f);
		}
		e && Od(n, i.extensionManager.splittableMarks), t.scrollIntoView();
	}
	return m;
}, Ad = (e, t = {}) => ({ tr: n, state: r, dispatch: i, editor: a }) => {
	let o = Jc(e, r.schema), { $from: s, $to: c } = r.selection, l = r.selection.node;
	if (l && l.isBlock || s.depth < 2 || !s.sameParent(c)) return !1;
	let u = s.node(-1);
	if (u.type !== o) return !1;
	let d = a.extensionManager.attributes;
	if (s.parent.content.size === 0 && s.node(-1).childCount === s.indexAfter(-1)) {
		if (s.depth === 2 || s.node(-3).type !== o || s.index(-2) !== s.node(-2).childCount - 1) return !1;
		if (i) {
			let e = b.empty, r = s.index(-1) ? 1 : s.index(-2) ? 2 : 3;
			for (let t = s.depth - r; t >= s.depth - 3; --t) e = b.from(s.node(t).copy(e));
			let i = s.indexAfter(-1) < s.node(-2).childCount ? 1 : s.indexAfter(-2) < s.node(-3).childCount ? 2 : 3, a = {
				...Uu(d, s.node().type.name, s.node().attrs),
				...t
			}, c = o.contentMatch.defaultType?.createAndFill(a) || void 0;
			e = e.append(b.from(o.createAndFill(null, c) || void 0));
			let l = s.before(s.depth - (r - 1));
			n.replace(l, s.after(-i), new S(e, 4 - r, 0));
			let u = -1;
			n.doc.nodesBetween(l, n.doc.content.size, (e, t) => {
				if (u > -1) return !1;
				e.isTextblock && e.content.size === 0 && (u = t + 1);
			}), u > -1 && n.setSelection(D.near(n.doc.resolve(u))), n.scrollIntoView();
		}
		return !0;
	}
	let f = c.pos === s.end() ? u.contentMatchAt(0).defaultType : null, p = {
		...Uu(d, u.type.name, u.attrs),
		...t
	}, m = {
		...Uu(d, s.node().type.name, s.node().attrs),
		...t
	};
	n.delete(s.pos, c.pos);
	let h = f ? [{
		type: o,
		attrs: p
	}, {
		type: f,
		attrs: m
	}] : [{
		type: o,
		attrs: p
	}];
	if (!sn(n.doc, s.pos, 2)) return !1;
	if (i) {
		let { selection: e, storedMarks: t } = r, { splittableMarks: o } = a.extensionManager, c = t || e.$to.parentOffset && e.$from.marks();
		if (n.split(s.pos, 2, h).scrollIntoView(), !c || !i) return !0;
		let l = c.filter((e) => o.includes(e.type.name));
		n.ensureMarks(l);
	}
	return !0;
};
function jd(e) {
	return !e || e === "1" ? null : e;
}
function Md(e, t) {
	return jd(e) === jd(t);
}
var Nd = (e, t) => {
	let n = cu((e) => e.type === t)(e.selection);
	if (!n) return !0;
	let r = e.doc.resolve(Math.max(0, n.pos - 1)).before(n.depth);
	if (r === void 0) return !0;
	let i = e.doc.nodeAt(r);
	return !(n.node.type === i?.type && ln(e.doc, n.pos)) || !Md(n.node.attrs.type, i?.attrs.type) || e.join(n.pos), !0;
}, Pd = (e, t) => {
	let n = cu((e) => e.type === t)(e.selection);
	if (!n) return !0;
	let r = e.doc.resolve(n.start).after(n.depth);
	if (r === void 0) return !0;
	let i = e.doc.nodeAt(r);
	return !(n.node.type === i?.type && ln(e.doc, r)) || !Md(n.node.attrs.type, i?.attrs.type) || e.join(r), !0;
};
function Fd(e) {
	let t = e.doc, n = t.firstChild;
	if (!n) return null;
	let r = t.resolve(1), i = t.resolve(n.nodeSize - 1);
	return D.between(r, i);
}
var Id = (e, t, n, r = {}) => ({ editor: i, tr: a, state: o, dispatch: s, chain: c, commands: l, can: u }) => {
	let { extensions: d, splittableMarks: f } = i.extensionManager, p = Jc(e, o.schema), m = Jc(t, o.schema), { selection: h, storedMarks: g } = o, { $from: _, $to: ee } = h, te = _.blockRange(ee), v = g || h.$to.parentOffset && h.$from.marks();
	if (!te) return !1;
	let y = cu((e) => Xu(e.type.name, d))(h), ne = h.from === 0 && h.to === o.doc.content.size, re = o.doc.content.content, ie = re.length === 1 ? re[0] : null, ae = ne && ie && Xu(ie.type.name, d) ? {
		node: ie,
		pos: 0,
		depth: 0
	} : null, b = y ?? ae, oe = !!y && te.depth >= 1 && te.depth - y.depth <= 1, se = !!ae;
	if ((oe || se) && b) {
		if (b.node.type === p) return ne && se ? c().command(({ tr: e, dispatch: t }) => {
			let n = Fd(e);
			return n ? (e.setSelection(n), t && t(e), !0) : !1;
		}).liftListItem(m).run() : l.liftListItem(m);
		if (Xu(b.node.type.name, d) && p.validContent(b.node.content)) return c().command(() => (a.setNodeMarkup(b.pos, p), !0)).command(() => Nd(a, p)).command(() => Pd(a, p)).run();
	}
	return !n || !v || !s ? c().command(() => u().wrapInList(p, r) ? !0 : l.clearNodes()).wrapInList(p, r).command(() => Nd(a, p)).command(() => Pd(a, p)).run() : c().command(() => {
		let e = u().wrapInList(p, r), t = v.filter((e) => f.includes(e.type.name));
		return a.ensureMarks(t), e ? !0 : l.clearNodes();
	}).wrapInList(p, r).command(() => Nd(a, p)).command(() => Pd(a, p)).run();
}, Ld = (e, t = {}, n = {}) => ({ state: r, commands: i }) => {
	let { extendEmptyMarkRange: a = !1 } = n, o = cl(e, r.schema);
	return Gu(r, o, t) ? i.unsetMark(o, { extendEmptyMarkRange: a }) : i.setMark(o, t);
}, Rd = (e, t, n = {}) => ({ state: r, commands: i }) => {
	let a = Jc(e, r.schema), o = Jc(t, r.schema), s = Bl(r, a, n), c;
	return r.selection.$anchor.sameParent(r.selection.$head) && (c = r.selection.$anchor.parent.attrs), s ? i.setNode(o, c) : i.setNode(a, {
		...c,
		...n
	});
}, zd = (e, t = {}) => ({ state: n, commands: r }) => {
	let i = Jc(e, n.schema);
	return Bl(n, i, t) ? r.lift(i) : r.wrapIn(i, t);
}, Bd = () => ({ state: e, dispatch: t }) => {
	let n = e.plugins;
	for (let r = 0; r < n.length; r += 1) {
		let i = n[r], a;
		if (i.spec.isInputRules && (a = i.getState(e))) {
			if (t) {
				let t = e.tr, n = a.transform;
				for (let e = n.steps.length - 1; e >= 0; --e) t.step(n.steps[e].invert(n.docs[e]));
				if (a.text) {
					let n = t.doc.resolve(a.from).marks();
					t.replaceWith(a.from, a.to, e.schema.text(a.text, n));
				} else t.delete(a.from, a.to);
			}
			return !0;
		}
	}
	return !1;
}, Vd = (e = {}) => ({ tr: t, dispatch: n, editor: r }) => {
	let { ignoreClearable: i = !1 } = e, { selection: a } = t, { empty: o, ranges: s } = a;
	if (o) return !0;
	let { nonClearableMarks: c } = r.extensionManager;
	if (n) {
		let e = Object.values(r.schema.marks).filter((e) => i || !c.includes(e.name));
		s.forEach((n) => {
			for (let r of e) t.removeMark(n.$from.pos, n.$to.pos, r);
		});
	}
	return !0;
}, Hd = (e, t = {}) => ({ tr: n, state: r, dispatch: i }) => {
	let { extendEmptyMarkRange: a = !1 } = t, { selection: o } = n, s = cl(e, r.schema), { $from: c, empty: l, ranges: u } = o;
	if (!i) return !0;
	if (l && a) {
		let { from: e, to: t } = o, r = sl(c, s, c.marks().find((e) => e.type === s)?.attrs);
		r && (e = r.from, t = r.to), n.removeMark(e, t, s);
	} else u.forEach((e) => {
		n.removeMark(e.$from.pos, e.$to.pos, s);
	});
	return n.removeStoredMark(s), !0;
}, Ud = (e) => ({ tr: t, state: n, dispatch: r }) => {
	let { selection: i } = n, a, o;
	return typeof e == "number" ? (a = e, o = e) : e && "from" in e && "to" in e ? (a = e.from, o = e.to) : (a = i.from, o = i.to), r && t.doc.nodesBetween(a, o, (e, n) => {
		if (e.isText) return;
		let r = { ...e.attrs };
		delete r.dir, t.setNodeMarkup(n, void 0, r);
	}), !0;
}, Wd = (e, t = {}) => ({ tr: n, state: r, dispatch: i }) => {
	let a = null, o = null, s = Gl(typeof e == "string" ? e : e.name, r.schema);
	if (!s) return !1;
	s === "node" && (a = Jc(e, r.schema)), s === "mark" && (o = cl(e, r.schema));
	let c = !1;
	return n.selection.ranges.forEach((e) => {
		let s = e.$from.pos, l = e.$to.pos, u, d, f, p;
		n.selection.empty ? r.doc.nodesBetween(s, l, (e, t) => {
			a && a === e.type && (c = !0, f = Math.max(t, s), p = Math.min(t + e.nodeSize, l), u = t, d = e);
		}) : r.doc.nodesBetween(s, l, (e, r) => {
			r < s && a && a === e.type && (c = !0, f = Math.max(r, s), p = Math.min(r + e.nodeSize, l), u = r, d = e), r >= s && r <= l && (a && a === e.type && (c = !0, i && n.setNodeMarkup(r, void 0, {
				...e.attrs,
				...t
			})), o && e.marks.length && e.marks.forEach((a) => {
				if (o === a.type && (c = !0, i)) {
					let i = Math.max(r, s), c = Math.min(r + e.nodeSize, l);
					n.addMark(i, c, o.create({
						...a.attrs,
						...t
					}));
				}
			}));
		}), d && (u !== void 0 && i && n.setNodeMarkup(u, void 0, {
			...d.attrs,
			...t
		}), o && d.marks.length && d.marks.forEach((e) => {
			o === e.type && i && n.addMark(f, p, o.create({
				...e.attrs,
				...t
			}));
		}));
	}), c;
}, Gd = new ir("__tiptap_decorations__"), Kd = (e) => ({ tr: t, dispatch: n }) => (n && t.setMeta(Gd, {
	type: "force",
	name: e
}), !0), qd = (e, t = {}) => ({ state: n, dispatch: r }) => Fr(Jc(e, n.schema), t)(n, r), Jd = (e, t = {}) => ({ state: n, dispatch: r }) => Wr(Jc(e, n.schema), t)(n, r), Yd = /* @__PURE__ */ v({
	blur: () => Vc,
	clearContent: () => Hc,
	clearNodes: () => Uc,
	command: () => Wc,
	createParagraphNear: () => Gc,
	cut: () => Kc,
	deleteCurrentNode: () => qc,
	deleteNode: () => Yc,
	deleteRange: () => Xc,
	deleteSelection: () => el,
	enter: () => tl,
	exitCode: () => nl,
	extendMarkRange: () => ll,
	first: () => ul,
	focus: () => _l,
	forEach: () => vl,
	insertContent: () => yl,
	insertContentAt: () => El,
	insertDefaultBlock: () => Ol,
	joinBackward: () => jl,
	joinDown: () => Al,
	joinForward: () => Ml,
	joinItemBackward: () => Nl,
	joinItemForward: () => Pl,
	joinTextblockBackward: () => Fl,
	joinTextblockForward: () => Il,
	joinUp: () => kl,
	keyboardShortcut: () => zl,
	lift: () => Vl,
	liftEmptyBlock: () => Hl,
	liftListItem: () => Ul,
	newlineInCode: () => Wl,
	resetAttributes: () => ql,
	scrollIntoView: () => Jl,
	selectAll: () => Yl,
	selectNodeBackward: () => Xl,
	selectNodeForward: () => Zl,
	selectParentNode: () => Ql,
	selectTextblockEnd: () => $l,
	selectTextblockStart: () => eu,
	setContent: () => nu,
	setMark: () => xd,
	setMeta: () => Sd,
	setNode: () => Cd,
	setNodeSelection: () => wd,
	setTextDirection: () => Td,
	setTextSelection: () => Ed,
	sinkListItem: () => Dd,
	splitBlock: () => kd,
	splitListItem: () => Ad,
	toggleList: () => Id,
	toggleMark: () => Ld,
	toggleNode: () => Rd,
	toggleWrap: () => zd,
	undoInputRule: () => Bd,
	unsetAllMarks: () => Vd,
	unsetMark: () => Hd,
	unsetTextDirection: () => Ud,
	updateAttributes: () => Wd,
	updateDecorations: () => Kd,
	wrapIn: () => qd,
	wrapInList: () => Jd
}), Xd = /* @__PURE__ */ new WeakMap();
function Zd(e, t) {
	Xd.set(e, (Xd.get(e) ?? 0) + 1);
	try {
		return t();
	} finally {
		let t = (Xd.get(e) ?? 1) - 1;
		t > 0 ? Xd.set(e, t) : Xd.delete(e);
	}
}
function Qd(e) {
	return Xd.has(e);
}
var $d = class {
	constructor() {
		this.callbacks = {};
	}
	on(e, t) {
		return this.callbacks[e] || (this.callbacks[e] = []), this.callbacks[e].push(t), this;
	}
	emit(e, ...t) {
		let n = this.callbacks[e];
		return n && n.forEach((e) => e.apply(this, t)), this;
	}
	off(e, t) {
		let n = this.callbacks[e];
		return n && (t ? this.callbacks[e] = n.filter((e) => e !== t) : delete this.callbacks[e]), this;
	}
	once(e, t) {
		let n = (...r) => {
			this.off(e, n), t.apply(this, r);
		};
		return this.on(e, n);
	}
	removeAllListeners() {
		this.callbacks = {};
	}
}, ef = typeof process < "u" && !1;
function tf(e) {
	return e.kind === "widget";
}
function nf(e, t) {
	let n = [], r = /* @__PURE__ */ new Set();
	for (let i of e) i.kind === "widget" && tf(i) && r.add(i.key), n.push(i.toPMDecoration(t));
	return {
		decorations: n,
		widgetKeys: r
	};
}
function rf(e, t, n) {
	let { decorations: r, widgetKeys: i } = nf(t, n);
	return {
		set: A.create(e, r),
		widgetKeys: i
	};
}
function af({ position: e, from: t, to: n, docSize: r }) {
	return e < t ? !1 : e < n || e === n && n === r;
}
function of({ decorations: e, from: t, to: n, docSize: r, extensionName: i, warnedExtensions: a }) {
	return e.filter((e) => af({
		position: e.anchor,
		from: t,
		to: n,
		docSize: r
	}) ? !0 : (e.anchor === n || a.has(i) || (a.add(i), console.warn(`[tiptap warn]: Extension "${i}" returned a decoration outside the requested range [${t}, ${n}). It was ignored.`)), !1));
}
function sf(e) {
	let t = e.spec?.key;
	return typeof t == "string" ? t : void 0;
}
function cf(e) {
	let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
	for (let r of e.find()) {
		let e = sf(r);
		if (!e) continue;
		let i = r.spec.extensionName ?? "unknown", a = t.get(e) ?? /* @__PURE__ */ new Set();
		a.add(i), t.set(e, a), n.set(e, (n.get(e) ?? 0) + 1);
	}
	return Array.from(t, ([e, t]) => ({
		key: e,
		extensions: t
	})).filter(({ key: e }) => (n.get(e) ?? 0) > 1);
}
function lf(e) {
	return e.jsonID === "attr";
}
function uf(e) {
	let t = !1;
	if (e.getMap().forEach(() => {
		t = !0;
	}), t || lf(e)) return !0;
	let n = e;
	return typeof n.from == "number" && typeof n.to == "number";
}
function df(e, t) {
	let n = null, r = 0, i = 0;
	for (let a = 0; a < e.childCount && !(i > t.to); a += 1) {
		let o = i + e.child(a).nodeSize;
		o >= t.from && (n === null && (n = i), r = o), i = o;
	}
	return n === null ? null : {
		from: n,
		to: r
	};
}
function ff(e, t) {
	if (e.steps.some((e) => !uf(e))) return { type: "full" };
	let n = Lu(e).map(({ newRange: e }) => e);
	e.steps.forEach((t, r) => {
		if (!lf(t)) return;
		let i = e.mapping.slice(r);
		n.push({
			from: i.map(t.pos, -1),
			to: i.map(t.pos + 1)
		});
	});
	let r = [];
	for (let e of n) {
		let n = df(t, e);
		n && r.push(n);
	}
	r.sort((e, t) => e.from - t.from);
	let i = [];
	for (let e of r) {
		let t = i[i.length - 1];
		t && e.from <= t.to ? t.to = Math.max(t.to, e.to) : i.push({ ...e });
	}
	return {
		type: "ranges",
		ranges: i
	};
}
function pf(e, t, n, r) {
	return e.map(t, n, { onRemove: (e) => {
		let t = e?.key;
		typeof t == "string" && r.delete(t);
	} });
}
function mf(e, t, n) {
	let r = t.decorationSetsByExtension[e] ?? A.empty, i = new Set(t.widgetKeysByExtension[e] ?? []);
	return {
		set: pf(r, n.mapping, n.doc, i),
		widgetKeys: i
	};
}
function hf(e, t) {
	let n = Object.values(t).flatMap((e) => e.find());
	return A.create(e, n);
}
function gf(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of Object.values(e)) for (let e of n) t.add(e);
	return t;
}
function _f(e, t) {
	switch (t.update ?? "document") {
		case "document":
			if (t.createInRange) throw Error(`[tiptap error]: Extension "${e}" provides createInRange() but does not use the "changedRanges" decoration update strategy.`);
			return;
		case "changedRanges":
			if (!t.createInRange) throw Error(`[tiptap error]: Extension "${e}" uses the "changedRanges" decoration update strategy but does not provide createInRange().`);
			return;
		case "manual":
			if (t.createInRange) throw Error(`[tiptap error]: Extension "${e}" uses the "manual" decoration update strategy, which is not compatible with createInRange(). createInRange() requires the "changedRanges" strategy.`);
			if (t.shouldUpdate) throw Error(`[tiptap error]: Extension "${e}" cannot combine the "manual" decoration update strategy with shouldUpdate().`);
			return;
		default: throw Error(`[tiptap error]: Extension "${e}" uses an unknown decoration update strategy. Expected "document", "changedRanges", or "manual".`);
	}
}
function vf(e, t, n) {
	return n ? !0 : e.update === "manual" ? !1 : e.shouldUpdate ? e.shouldUpdate(t) : t.tr.docChanged;
}
var yf = /* @__PURE__ */ new Set();
function bf(e) {
	var t;
	return ((t = e.extensionManager) == null || (t = t.decorationManager) == null ? void 0 : t.liveWidgetKeys()) ?? yf;
}
var xf = class {
	constructor(e) {
		this.warnedWidgetKeys = /* @__PURE__ */ new Set(), this.warnedOutOfRangeExtensions = /* @__PURE__ */ new Set(), this.handleBeforeTransaction = ({ nextState: e }) => {
			let t = Gd.getState(e);
			t && this.warnDuplicateWidgetKeys(t);
		}, this.editor = e.editor, this.entries = this.resolveEntries(e.entries), this.entries.forEach(({ name: e, spec: t }) => _f(e, t)), this.plugin = this.entries.length > 0 ? this.createPlugin() : null, this.editor.on("beforeTransaction", this.handleBeforeTransaction);
	}
	destroy() {
		this.editor.off("beforeTransaction", this.handleBeforeTransaction);
	}
	liveWidgetKeys() {
		return Gd.getState(this.editor.state)?.widgetKeys ?? yf;
	}
	get mountedView() {
		return this.editor.isDestroyed ? null : this.editor.view;
	}
	resolveEntries(e) {
		let t = [];
		for (let { name: n, addDecorations: r } of e) {
			let e = r();
			e && t.push({
				name: n,
				spec: e
			});
		}
		return t;
	}
	createPlugin() {
		let { editor: e, entries: t } = this;
		return new k({
			key: Gd,
			state: {
				init: (e, n) => {
					let r = {}, i = {};
					for (let { name: e, spec: a } of t) {
						let { set: t, widgetKeys: o } = this.buildFullSet(e, a, n);
						r[e] = t, i[e] = o;
					}
					let a = {
						decorationSetsByExtension: r,
						widgetKeysByExtension: i,
						mergedDecorationSet: this.buildMergedSet(n.doc, r),
						widgetKeys: gf(i)
					};
					return this.warnDuplicateWidgetKeys(a), a;
				},
				apply: (n, r, i, a) => {
					let o = n.getMeta(Gd), s = o?.type === "force" && !o.name, c = o?.type === "force" ? o.name : void 0, l = {}, u = {}, d = /* @__PURE__ */ new Set();
					return Zd(e, () => {
						for (let { name: o, spec: f } of t) {
							let t = s || c === o;
							if (!vf(f, {
								editor: e,
								tr: n,
								oldState: i,
								newState: a
							}, t)) {
								let e = mf(o, r, n);
								l[o] = e.set, u[o] = e.widgetKeys;
							} else if (f.update === "changedRanges" && n.docChanged && !t) {
								let e = this.applyChangedRangesRecompute(o, f, r, n, a);
								l[o] = e.set, u[o] = e.widgetKeys, d.add(o);
							} else {
								let { set: e, widgetKeys: t } = this.buildFullSet(o, f, a);
								l[o] = e, u[o] = t, d.add(o);
							}
						}
					}), d.size === 0 && !n.docChanged ? r : {
						decorationSetsByExtension: l,
						widgetKeysByExtension: u,
						mergedDecorationSet: this.mergeAfterApply({
							entries: t,
							previous: r,
							tr: n,
							decorationSetsByExtension: l,
							recomputedNames: d
						}),
						widgetKeys: gf(u)
					};
				}
			},
			props: { decorations(e) {
				return Gd.getState(e)?.mergedDecorationSet ?? A.empty;
			} }
		});
	}
	applyChangedRangesRecompute(e, t, n, r, i) {
		let a = ff(r, i.doc);
		return a.type === "full" ? this.buildFullSet(e, t, i) : this.rebuildRanges(e, t, n, r, i, a.ranges);
	}
	rebuildRanges(e, t, n, r, i, a) {
		let o = n.decorationSetsByExtension[e] ?? A.empty, s = new Set(n.widgetKeysByExtension[e] ?? []), c = pf(o, r.mapping, r.doc, s), l = i.doc.content.size;
		for (let { from: n, to: r } of a) {
			let a = c.find(n, r).filter((e) => af({
				position: e.from,
				from: n,
				to: r,
				docSize: l
			}));
			for (let e of a) {
				let t = sf(e);
				t && s.delete(t);
			}
			c = c.remove(a);
			let { decorations: o, widgetKeys: u } = nf(of({
				decorations: this.runCreate(e, "createInRange", () => t.createInRange({
					editor: this.editor,
					state: i,
					view: this.mountedView,
					from: n,
					to: r
				})),
				from: n,
				to: r,
				docSize: l,
				extensionName: e,
				warnedExtensions: this.warnedOutOfRangeExtensions
			}), e);
			c = c.add(i.doc, o);
			for (let e of u) s.add(e);
		}
		return {
			set: c,
			widgetKeys: s
		};
	}
	buildFullSet(e, t, n) {
		let r = this.runCreate(e, "create", () => t.create({
			editor: this.editor,
			state: n,
			view: this.mountedView
		}));
		return rf(n.doc, r, e);
	}
	runCreate(e, t, n) {
		try {
			return n();
		} catch (n) {
			return console.error(`[tiptap error]: Extension "${e}" threw in \`addDecorations().${t}()\`. Its decorations were dropped for this update.`, n), [];
		}
	}
	warnDuplicateWidgetKeys(e) {
		if (!ef) return;
		if (e.widgetKeys.size === 0) {
			this.warnedWidgetKeys.clear();
			return;
		}
		let t = cf(e.mergedDecorationSet), n = new Set(t.map(({ key: e }) => e));
		for (let { key: e, extensions: n } of t) {
			if (this.warnedWidgetKeys.has(e)) continue;
			let t = Array.from(n).map((e) => `"${e}"`).join(", ");
			console.warn(`[tiptap warn]: Duplicate widget decoration key "${e}" in extension${n.size === 1 ? "" : "s"} ${t}. Widget decoration keys must be globally unique, otherwise ProseMirror misplaces the widget DOM. Use a stable, unique key (e.g. \`comment-\${id}\`).`);
		}
		this.warnedWidgetKeys = n;
	}
	buildMergedSet(e, t) {
		let n = Object.keys(t);
		return n.length === 1 ? t[n[0]] : hf(e, t);
	}
	mergeAfterApply({ entries: e, previous: t, tr: n, decorationSetsByExtension: r, recomputedNames: i }) {
		return e.length === 1 ? r[e[0].name] : i.size === 0 ? t.mergedDecorationSet.map(n.mapping, n.doc) : hf(n.doc, r);
	}
};
function Sf(e, t) {
	if (e === t) return !0;
	if (!e || !t) return !1;
	let n = Object.keys(e), r = Object.keys(t);
	return n.length === r.length && n.every((n) => Object.prototype.hasOwnProperty.call(t, n) && Object.is(e[n], t[n]));
}
function Cf(e, t) {
	let { selection: n } = e, { $from: r } = n;
	if (n instanceof O) {
		let e = r.index();
		return r.parent.canReplaceWith(e, e + 1, t);
	}
	let i = r.depth;
	for (; i >= 0;) {
		let e = r.index(i);
		if (r.node(i).contentMatchAt(e).matchType(t)) return !0;
		--i;
	}
	return !1;
}
function wf(e, t, n) {
	let r = document.querySelector(`style[data-tiptap-style${n ? `-${n}` : ""}]`);
	if (r !== null) return r;
	let i = document.createElement("style");
	return t && i.setAttribute("nonce", t), i.setAttribute(`data-tiptap-style${n ? `-${n}` : ""}`, ""), i.innerHTML = e, document.getElementsByTagName("head")[0].appendChild(i), i;
}
function Tf(e) {
	return e.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&");
}
function Ef(e, t) {
	let n = e.getAttribute("style");
	if (!n) return null;
	let r = n.split(";").map((e) => e.trim()).filter(Boolean), i = t.toLowerCase();
	for (let e = r.length - 1; e >= 0; --e) {
		let t = r[e], n = t.indexOf(":");
		if (n !== -1 && t.slice(0, n).trim().toLowerCase() === i) return t.slice(n + 1).trim();
	}
	return null;
}
function Df(e) {
	return e.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&amp;/g, "&");
}
function Of(e) {
	return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function kf() {
	return typeof navigator < "u" && /Firefox/.test(navigator.userAgent);
}
function Af(e) {
	return typeof e == "number";
}
function jf(e) {
	return Object.prototype.toString.call(e).slice(8, -1);
}
function Mf(e) {
	return jf(e) === "Object" && e.constructor === Object && Object.getPrototypeOf(e) === Object.prototype;
}
function Nf(e) {
	return typeof e == "string";
}
function Pf(e) {
	return /\s/.test(e);
}
function Ff(e) {
	return /^[a-zA-Z]$/.test(e);
}
function If(e) {
	return /^\w$/.test(e);
}
function Lf(e, t) {
	for (; t < e.length && Pf(e[t]);) t += 1;
	return t;
}
function Rf(e, t) {
	for (; t < e.length && !Pf(e[t]);) t += 1;
	return t;
}
function zf(e, t, n) {
	for (; t < e.length && (If(e[t]) || n && e[t] === "-");) t += 1;
	return t;
}
function Bf(e, t) {
	let n = e[t], r = t + 1, i = zf(e, r, !0);
	return i === r ? { nextIndex: Rf(e, i) } : {
		token: {
			type: n === "." ? "class" : "id",
			name: e.slice(r, i)
		},
		nextIndex: Rf(e, i)
	};
}
function Vf(e, t) {
	let n = e.indexOf(e[t], t + 1);
	return { nextIndex: Rf(e, n === -1 ? t : n + 1) };
}
function Hf(e, t, n, r) {
	let i = r ? Lf(e, n) : n;
	if (e[i] !== "=") return;
	i = r ? Lf(e, i + 1) : i + 1;
	let a = e[i];
	if (a !== "\"" && a !== "'") return;
	let o = e.indexOf(a, i + 1);
	if (o !== -1) return {
		token: {
			type: "keyValue",
			name: t,
			value: e.slice(i + 1, o)
		},
		nextIndex: Rf(e, o + 1)
	};
}
function Uf(e, t, n) {
	let r = n === "pandoc", i = zf(e, t + 1, r), a = e.slice(t, i), o = Hf(e, a, i, r);
	if (o) return o;
	let s = i === e.length || Pf(e[i]);
	return {
		token: r && s ? {
			type: "boolean",
			name: a
		} : void 0,
		nextIndex: n === "shortcode" ? Rf(e, i) : i
	};
}
function Wf(e, t, n) {
	let r = e[t];
	return n === "pandoc" && (r === "." || r === "#") ? Bf(e, t) : r === "\"" || r === "'" ? Vf(e, t) : (n === "pandoc" ? Ff(r) : If(r)) ? Uf(e, t, n) : { nextIndex: Rf(e, t) };
}
function Gf(e, t) {
	let n = [], r = 0;
	for (; r < e.length && (r = Lf(e, r), !(r >= e.length));) {
		let i = Wf(e, r, t);
		i.token && n.push(i.token), r = i.nextIndex;
	}
	return n;
}
function Kf(e) {
	let t = {}, n = e.filter((e) => e.type === "class").map((e) => e.name), r = e.find((e) => e.type === "id");
	return n.length > 0 && (t.class = n.join(" ")), r && (t.id = r.name), e.forEach((e) => {
		e.type === "keyValue" && (t[e.name] = e.value);
	}), e.forEach((e) => {
		e.type === "boolean" && (t[e.name] = !0);
	}), t;
}
function qf(e) {
	return e?.trim() ? Kf(Gf(e, "pandoc")) : {};
}
function Jf(e) {
	if (!e || Object.keys(e).length === 0) return "";
	let t = [];
	return e.class && String(e.class).split(/\s+/).filter(Boolean).forEach((e) => t.push(`.${e}`)), e.id && t.push(`#${e.id}`), Object.entries(e).forEach(([e, n]) => {
		e !== "class" && e !== "id" && (n === !0 ? t.push(e) : n !== !1 && n != null && t.push(`${e}="${String(n)}"`));
	}), t.join(" ");
}
function Yf(e) {
	let { nodeName: t, name: n, parseAttributes: r = qf, serializeAttributes: i = Jf, defaultAttributes: a = {}, requiredAttributes: o = [], allowedAttributes: s } = e, c = n || t, l = (e) => {
		if (!s) return e;
		let t = {};
		return s.forEach((n) => {
			n in e && (t[n] = e[n]);
		}), t;
	};
	return {
		parseMarkdown: (e, n) => {
			let r = {
				...a,
				...e.attributes
			};
			return n.createNode(t, r, []);
		},
		markdownTokenizer: {
			name: t,
			level: "block",
			start(e) {
				let t = RegExp(`^:::${c}(?:\\s|$)`, "m"), n = e.match(t)?.index;
				return n === void 0 ? -1 : n;
			},
			tokenize(e, n, i) {
				let a = RegExp(`^:::${c}(?:\\s+\\{([^}]*)\\})?\\s*:::(?:\\n|$)`), s = e.match(a);
				if (!s) return;
				let l = s[1] || "", u = r(l);
				if (!o.find((e) => !(e in u))) return {
					type: t,
					raw: s[0],
					attributes: u
				};
			}
		},
		renderMarkdown: (e) => {
			let t = l(e.attrs || {}), n = i(t), r = n ? ` {${n}}` : "";
			return `:::${c}${r} :::`;
		}
	};
}
function Xf(e) {
	let { nodeName: t, name: n, getContent: r, parseAttributes: i = qf, serializeAttributes: a = Jf, defaultAttributes: o = {}, content: s = "block", allowedAttributes: c } = e, l = n || t, u = (e) => {
		if (!c) return e;
		let t = {};
		return c.forEach((n) => {
			n in e && (t[n] = e[n]);
		}), t;
	};
	return {
		parseMarkdown: (e, n) => {
			let i;
			if (r) {
				let t = r(e);
				i = typeof t == "string" ? [{
					type: "text",
					text: t
				}] : t;
			} else i = s === "block" ? n.parseChildren(e.tokens || []) : n.parseInline(e.tokens || []);
			let a = {
				...o,
				...e.attributes
			};
			return n.createNode(t, a, i);
		},
		markdownTokenizer: {
			name: t,
			level: "block",
			start(e) {
				let t = RegExp(`^:::${l}`, "m"), n = e.match(t)?.index;
				return n === void 0 ? -1 : n;
			},
			tokenize(e, n, r) {
				let a = RegExp(`^:::${l}(?:\\s+\\{([^}]*)\\})?\\s*\\n`), o = e.match(a);
				if (!o) return;
				let [c, u = ""] = o, d = i(u), f = 1, p = c.length, m = "", h = /^:::([\w-]*)(\s.*)?/gm, g = e.slice(p);
				for (h.lastIndex = 0;;) {
					let n = h.exec(g);
					if (n === null) break;
					let i = n.index, a = n[1];
					if (!n[2]?.endsWith(":::")) {
						if (a) f += 1;
						else if (--f, f === 0) {
							let a = g.slice(0, i);
							m = a.trim();
							let o = e.slice(0, p + i + n[0].length), c = [];
							if (m) {
								if (s === "block") for (c = r.blockTokens(a), c.forEach((e) => {
									e.text && (!e.tokens || e.tokens.length === 0) && (e.tokens = r.inlineTokens(e.text));
								}); c.length > 0;) {
									let e = c[c.length - 1];
									if (e.type === "paragraph" && (!e.text || e.text.trim() === "")) c.pop();
									else break;
								}
								else c = r.inlineTokens(m);
							}
							return {
								type: t,
								raw: o,
								attributes: d,
								content: m,
								tokens: c
							};
						}
					}
				}
			}
		},
		renderMarkdown: (e, t) => {
			let n = u(e.attrs || {}), r = a(n), i = r ? ` {${r}}` : "", o = t.renderChildren(e.content || [], "\n\n");
			return `:::${l}${i}\n\n${o}\n\n:::`;
		}
	};
}
function Zf(e) {
	let t = {};
	return Gf(e, "shortcode").forEach((e) => {
		e.type === "keyValue" && (t[e.name] = e.value);
	}), t;
}
function Qf(e) {
	return Object.entries(e).filter(([, e]) => e != null).map(([e, t]) => `${e}="${t}"`).join(" ");
}
function $f(e) {
	let { nodeName: t, name: n, getContent: r, parseAttributes: i = Zf, serializeAttributes: a = Qf, defaultAttributes: o = {}, selfClosing: s = !1, allowedAttributes: c } = e, l = n || t, u = (e) => {
		if (!c) return e;
		let t = {};
		return c.forEach((n) => {
			let r = typeof n == "string" ? n : n.name, i = typeof n == "string" ? void 0 : n.skipIfDefault;
			if (r in e) {
				let n = e[r];
				if (i !== void 0 && n === i) return;
				t[r] = n;
			}
		}), t;
	}, d = l.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
	return {
		parseMarkdown: (e, n) => {
			let i = {
				...o,
				...e.attributes
			};
			if (s) return n.createNode(t, i);
			let a = r ? r(e) : e.content || "";
			return a ? n.createNode(t, i, [n.createTextNode(a)]) : n.createNode(t, i, []);
		},
		markdownTokenizer: {
			name: t,
			level: "inline",
			start(e) {
				let t = RegExp(s ? `\\[${d}\\s*[^\\]]*\\]` : `\\[${d}\\s*[^\\]]*\\][\\s\\S]*?\\[\\/${d}\\]`), n = e.match(t)?.index;
				return n === void 0 ? -1 : n;
			},
			tokenize(e, n, r) {
				let a = RegExp(s ? `^\\[${d}\\s*([^\\]]*)\\]` : `^\\[${d}\\s*([^\\]]*)\\]([\\s\\S]*?)\\[\\/${d}\\]`), o = e.match(a);
				if (!o) return;
				let c = "", l = "";
				if (s) {
					let [, e] = o;
					l = e;
				} else {
					let [, e, t] = o;
					l = e, c = t || "";
				}
				let u = i(l.trim());
				return {
					type: t,
					raw: o[0],
					content: c.trim(),
					attributes: u
				};
			}
		},
		renderMarkdown: (e) => {
			let t = "";
			r ? t = r(e) : e.content && e.content.length > 0 && (t = e.content.filter((e) => e.type === "text").map((e) => e.text).join(""));
			let n = u(e.attrs || {}), i = a(n), o = i ? ` ${i}` : "";
			return s ? `[${l}${o}]` : `[${l}${o}]${t}[/${l}]`;
		}
	};
}
function ep(e, t, n) {
	let r = e.split("\n"), i = [], a = "", o = 0, s = t.baseIndentSize || 2;
	for (; o < r.length;) {
		let e = r[o], u = e.match(t.itemPattern);
		if (!u) {
			if (i.length > 0) break;
			if (e.trim() === "") {
				o += 1, a = `${a}${e}\n`;
				continue;
			}
			return;
		}
		let d = t.extractItemData(u), { indentLevel: f, mainContent: p } = d;
		a = `${a}${e}\n`;
		let m = [p];
		for (o += 1; o < r.length;) {
			var c;
			let e = r[o];
			if (e.trim() === "") {
				var l;
				let t = r.slice(o + 1).findIndex((e) => e.trim() !== "");
				if (t === -1) break;
				if ((((l = r[o + 1 + t].match(/^(\s*)/)) == null || (l = l[1]) == null ? void 0 : l.length) || 0) > f) {
					m.push(e), a = `${a}${e}\n`, o += 1;
					continue;
				}
				break;
			}
			if ((((c = e.match(/^(\s*)/)) == null || (c = c[1]) == null ? void 0 : c.length) || 0) > f) m.push(e), a = `${a}${e}\n`, o += 1;
			else break;
		}
		let h, g = m.slice(1);
		if (g.length > 0) {
			let e = g.map((e) => e.slice(f + s)).join("\n");
			e.trim() && (h = t.customNestedParser ? t.customNestedParser(e) : n.blockTokens(e));
		}
		let _ = t.createToken(d, h);
		i.push(_);
	}
	if (i.length !== 0) return {
		items: i,
		raw: a
	};
}
var tp = 4;
function np(e) {
	let t = 0;
	for (let n of e) t = n === "	" ? t + tp - t % tp : t + 1;
	return t;
}
function rp(e, t, n, r, i) {
	if (!e || !Array.isArray(e.content)) return "";
	let a = typeof n == "function" ? n(r) : n, [o, ...s] = e.content, c = `${a}${t.renderChildren([o])}`;
	return s && s.length > 0 && s.forEach((e, n) => {
		let r = t.renderChild?.call(t, e, n + 1) ?? t.renderChildren([e]);
		if (r != null) {
			let n = (e) => {
				if (!i?.alignNestedToPrefix) return t.indent(e);
				let n = t.indent(""), r = np(a);
				return (np(n) >= r ? n : " ".repeat(r)) + e;
			}, o = r.split("\n").map((e) => n(e || "")).join("\n");
			c += e.type === "paragraph" ? `\n\n${o}` : `\n${o}`;
		}
	}), c;
}
var ip = /* @__PURE__ */ v({
	createAtomBlockMarkdownSpec: () => Yf,
	createBlockMarkdownSpec: () => Xf,
	createInlineMarkdownSpec: () => $f,
	parseAttributes: () => qf,
	parseIndentedBlocks: () => ep,
	renderNestedMarkdownContent: () => rp,
	serializeAttributes: () => Jf
});
function ap(e) {
	return typeof e.type == "string" ? e.type : e.type.name;
}
function op(e, t) {
	if (e.length !== t.length) return !1;
	let n = Array.from({ length: t.length }, () => !1);
	return e.every((e) => {
		let r = ap(e), i = t.findIndex((t, i) => !n[i] && r === ap(t) && Sf(e.attrs, t.attrs));
		return i !== -1 && (n[i] = !0, !0);
	});
}
function sp(e, t) {
	let n = { ...e };
	return Mf(e) && Mf(t) && Object.keys(t).forEach((r) => {
		Mf(t[r]) && Mf(e[r]) ? n[r] = sp(e[r], t[r]) : n[r] = t[r];
	}), n;
}
function cp(e, t, n = {}) {
	let { state: r } = t, { doc: i, tr: a } = r, o = e;
	i.descendants((t, r) => {
		let i = a.mapping.map(r), s = a.mapping.map(r) + t.nodeSize, c = null;
		if (t.marks.forEach((e) => {
			if (e !== o) return !1;
			c = e;
		}), !c) return;
		let l = !1;
		if (Object.keys(n).forEach((e) => {
			n[e] !== c.attrs[e] && (l = !0);
		}), l) {
			let t = e.type.create({
				...e.attrs,
				...n
			});
			a.removeMark(i, s, e.type), a.addMark(i, s, t);
		}
	}), a.docChanged && t.view.dispatch(a);
}
var lp = class {
	constructor(e, t, n) {
		this.component = e, this.editor = t.editor, this.options = { ...n }, this.mark = t.mark, this.HTMLAttributes = t.HTMLAttributes;
	}
	get dom() {
		return this.editor.view.dom;
	}
	get contentDOM() {
		return null;
	}
	updateAttributes(e, t) {
		cp(t || this.mark, this.editor, e);
	}
	ignoreMutation(e) {
		return !this.dom || !this.contentDOM ? !0 : typeof this.options.ignoreMutation == "function" ? this.options.ignoreMutation({ mutation: e }) : e.type === "selection" || this.contentDOM.contains(e.target) && e.type === "childList" && (hl() || ml()) && this.editor.isFocused && [...Array.from(e.addedNodes), ...Array.from(e.removedNodes)].every((e) => e.isContentEditable) ? !1 : this.contentDOM === e.target && e.type === "attributes" || !this.contentDOM.contains(e.target);
	}
}, up = class {
	constructor(e) {
		this.find = e.find, this.handler = e.handler, this.undoable = e.undoable ?? !0;
	}
}, dp = (e, t) => {
	if (rl(t)) return t.exec(e);
	let n = t(e);
	if (!n) return null;
	let r = [n.text];
	return r.index = n.index, r.input = e, r.data = n.data, n.replaceWith && (n.text.includes(n.replaceWith) || console.warn("[tiptap warn]: \"inputRuleMatch.replaceWith\" must be part of \"inputRuleMatch.text\"."), r.push(n.replaceWith)), r;
};
function fp(e) {
	let { editor: t, from: n, to: r, text: i, rules: a, plugin: o } = e, { view: s } = t;
	if (s.composing) return !1;
	let c = s.state.doc.resolve(n);
	if (c.parent.type.spec.code || (c.nodeBefore || c.nodeAfter)?.marks.find((e) => e.type.spec.code)) return !1;
	let l = !1, u = Wu(c) + i;
	return a.forEach((e) => {
		if (l) return;
		let a = dp(u, e.find);
		if (!a) return;
		let d = a[0].length - i.length;
		if (d > 0) {
			let e = c.parentOffset - d;
			if (e < 0 || c.parent.textBetween(e, c.parentOffset) !== a[0].slice(0, d)) return;
		}
		let f = s.state.tr, p = zc({
			state: s.state,
			transaction: f
		}), m = {
			from: n - (a[0].length - i.length),
			to: r
		}, { commands: h, chain: g, can: _ } = new Bc({
			editor: t,
			state: p
		});
		e.handler({
			state: p,
			range: m,
			match: a,
			commands: h,
			chain: g,
			can: _
		}) !== null && f.steps.length && (e.undoable && f.setMeta(o, {
			transform: f,
			from: n,
			to: r,
			text: i
		}), s.dispatch(f), l = !0);
	}), l;
}
function pp(e) {
	let { editor: t, rules: n } = e, r = new k({
		state: {
			init() {
				return null;
			},
			apply(e, i, a) {
				let o = e.getMeta(r);
				if (o) return o;
				let s = e.getMeta("applyInputRules");
				return s && setTimeout(() => {
					let { text: e } = s;
					e = typeof e == "string" ? e : uu(b.from(e), a.schema);
					let { from: i } = s, o = i + e.length;
					fp({
						editor: t,
						from: i,
						to: o,
						text: e,
						rules: n,
						plugin: r
					});
				}), e.selectionSet || e.docChanged ? null : i;
			}
		},
		props: {
			handleTextInput(e, i, a, o) {
				return fp({
					editor: t,
					from: i,
					to: a,
					text: o,
					rules: n,
					plugin: r
				});
			},
			handleDOMEvents: { compositionend: (e) => (setTimeout(() => {
				let { $cursor: i } = e.state.selection;
				i && fp({
					editor: t,
					from: i.pos,
					to: i.pos,
					text: "",
					rules: n,
					plugin: r
				});
			}), !1) },
			handleKeyDown(e, i) {
				if (i.key !== "Enter") return !1;
				let { $cursor: a } = e.state.selection;
				return a ? fp({
					editor: t,
					from: a.pos,
					to: a.pos,
					text: "\n",
					rules: n,
					plugin: r
				}) : !1;
			}
		},
		isInputRules: !0
	});
	return r;
}
var mp = class {
	constructor(e = {}) {
		this.type = "extendable", this.parent = null, this.child = null, this.name = "", this.config = { name: this.name }, this.config = {
			...this.config,
			...e
		}, this.name = this.config.name;
	}
	get options() {
		return { ...M(j(this, "addOptions", { name: this.name })) };
	}
	get storage() {
		return { ...M(j(this, "addStorage", {
			name: this.name,
			options: this.options
		})) };
	}
	configure(e = {}) {
		let t = this.extend({
			...this.config,
			addOptions: () => sp(this.options, e)
		});
		return t.name = this.name, t.parent = this.parent, this.child = null, t;
	}
	extend(e = {}) {
		let t = new this.constructor({
			...this.config,
			...e
		});
		return t.parent = this, this.child = t, t.name = "name" in e ? e.name : t.parent.name, t;
	}
}, hp = class e extends mp {
	constructor(...e) {
		super(...e), this.type = "mark";
	}
	static create(t = {}) {
		let n = typeof t == "function" ? t() : t;
		return new e(n);
	}
	static handleExit({ editor: e, mark: t }) {
		let { tr: n } = e.state, r = e.state.selection.$from;
		if (r.pos === r.end()) {
			let i = r.marks();
			if (!i.find((e) => e?.type.name === t.name)) return !1;
			let a = i.find((e) => e?.type.name === t.name);
			return a && n.removeStoredMark(a), n.insertText(" ", r.pos), e.view.dispatch(n), !0;
		}
		return !1;
	}
	configure(e) {
		return super.configure(e);
	}
	extend(e) {
		let t = typeof e == "function" ? e() : e;
		return super.extend(t);
	}
}, gp = class {
	constructor(e) {
		this.find = e.find, this.handler = e.handler;
	}
}, _p = (e, t, n) => {
	if (rl(t)) return [...e.matchAll(t)];
	let r = t(e, n);
	return r ? r.map((t) => {
		let n = [t.text];
		return n.index = t.index, n.input = e, n.data = t.data, t.replaceWith && (t.text.includes(t.replaceWith) || console.warn("[tiptap warn]: \"pasteRuleMatch.replaceWith\" must be part of \"pasteRuleMatch.text\"."), n.push(t.replaceWith)), n;
	}) : [];
};
function vp(e) {
	let { editor: t, state: n, from: r, to: i, rule: a, pasteEvent: o, dropEvent: s } = e, { commands: c, chain: l, can: u } = new Bc({
		editor: t,
		state: n
	}), d = [];
	return n.doc.nodesBetween(r, i, (e, t) => {
		var f;
		if ((f = e.type) != null && (f = f.spec) != null && f.code || !(e.isText || e.isTextblock || e.isInline)) return;
		let p = e.content?.size ?? e.nodeSize ?? 0, m = Math.max(r, t), h = Math.min(i, t + p);
		m >= h || _p(e.isText ? e.text || "" : e.textBetween(m - t, h - t, void 0, "￼"), a.find, o).forEach((e) => {
			if (e.index === void 0) return;
			let t = m + e.index + 1, r = t + e[0].length, i = {
				from: n.tr.mapping.map(t),
				to: n.tr.mapping.map(r)
			}, f = a.handler({
				state: n,
				range: i,
				match: e,
				commands: c,
				chain: l,
				can: u,
				pasteEvent: o,
				dropEvent: s
			});
			d.push(f);
		});
	}), d.every((e) => e !== null);
}
var yp = null, bp = (e) => {
	var t;
	let n = new ClipboardEvent("paste", { clipboardData: new DataTransfer() });
	return (t = n.clipboardData) == null || t.setData("text/html", e), n;
};
function xp(e) {
	let { editor: t, rules: n } = e, r = null, i = !1, a = !1, o = typeof ClipboardEvent < "u" ? new ClipboardEvent("paste") : null, s;
	try {
		s = typeof DragEvent < "u" ? new DragEvent("drop") : null;
	} catch {
		s = null;
	}
	let c = ({ state: e, from: n, to: r, rule: i, pasteEvt: a }) => {
		let c = e.tr, l = zc({
			state: e,
			transaction: c
		});
		if (vp({
			editor: t,
			state: l,
			from: Math.max(n - 1, 0),
			to: r.b - 1,
			rule: i,
			pasteEvent: a,
			dropEvent: s
		}) && c.steps.length) {
			try {
				s = typeof DragEvent < "u" ? new DragEvent("drop") : null;
			} catch {
				s = null;
			}
			return o = typeof ClipboardEvent < "u" ? new ClipboardEvent("paste") : null, c;
		}
	};
	return n.map((e) => new k({
		view(e) {
			let n = (n) => {
				r = e.dom.parentElement?.contains(n.target) ? e.dom.parentElement : null, r && (yp = t);
			}, i = () => {
				yp &&= null;
			};
			return window.addEventListener("dragstart", n), window.addEventListener("dragend", i), { destroy() {
				window.removeEventListener("dragstart", n), window.removeEventListener("dragend", i);
			} };
		},
		props: { handleDOMEvents: {
			drop: (e, t) => {
				if (a = r === e.dom.parentElement, s = t, !a) {
					let e = yp;
					e?.isEditable && setTimeout(() => {
						let t = e.state.selection;
						t && e.commands.deleteRange({
							from: t.from,
							to: t.to
						});
					}, 10);
				}
				return !1;
			},
			paste: (e, t) => {
				let n = t.clipboardData?.getData("text/html");
				return o = t, i = !!n?.includes("data-pm-slice"), !1;
			}
		} },
		appendTransaction: (t, n, r) => {
			let s = t[0], l = s.getMeta("uiEvent") === "paste" && !i, u = s.getMeta("uiEvent") === "drop" && !a, d = s.getMeta("applyPasteRules"), f = !!d;
			if (!l && !u && !f) return;
			if (f) {
				let { text: t } = d;
				t = typeof t == "string" ? t : uu(b.from(t), r.schema);
				let { from: n } = d, i = n + t.length, a = bp(t);
				return c({
					rule: e,
					state: r,
					from: n,
					to: { b: i },
					pasteEvt: a
				});
			}
			let p = n.doc.content.findDiffStart(r.doc.content), m = n.doc.content.findDiffEnd(r.doc.content);
			if (Af(p) && m && p !== m.b) return c({
				rule: e,
				state: r,
				from: p,
				to: m,
				pasteEvt: o
			});
		}
	}));
}
var Sp = class {
	constructor(e, t) {
		this.splittableMarks = [], this.nonClearableMarks = [], this.decorationManager = null, this.editor = t, this.baseExtensions = e, this.extensions = Tu(e), this.schema = Su(this.extensions, t), this.setupExtensions();
	}
	get commands() {
		return this.extensions.reduce((e, t) => {
			let n = j(t, "addCommands", {
				name: t.name,
				options: t.options,
				storage: this.editor.extensionStorage[t.name],
				editor: this.editor,
				type: Hu(t.name, this.schema)
			});
			return n ? {
				...e,
				...n()
			} : e;
		}, {});
	}
	get plugins() {
		let { editor: e } = this, t = wu([...this.extensions].reverse()).flatMap((t) => {
			let n = {
				name: t.name,
				options: t.options,
				storage: this.editor.extensionStorage[t.name],
				editor: e,
				type: Hu(t.name, this.schema)
			}, r = [], i = j(t, "addKeyboardShortcuts", n), a = {};
			if (t.type === "mark" && j(t, "exitable", n) && (a.ArrowRight = () => hp.handleExit({
				editor: e,
				mark: t
			})), i) {
				let t = Object.fromEntries(Object.entries(i()).map(([t, n]) => [t, () => n({ editor: e })]));
				a = {
					...a,
					...t
				};
			}
			let o = Ic(a);
			r.push(o);
			let s = j(t, "addInputRules", n);
			if (Yu(t, e.options.enableInputRules) && s) {
				let t = s();
				if (t && t.length) {
					let n = pp({
						editor: e,
						rules: t
					}), i = Array.isArray(n) ? n : [n];
					r.push(...i);
				}
			}
			let c = j(t, "addPasteRules", n);
			if (Yu(t, e.options.enablePasteRules) && c) {
				let t = c();
				if (t && t.length) {
					let n = xp({
						editor: e,
						rules: t
					});
					r.push(...n);
				}
			}
			let l = j(t, "addProseMirrorPlugins", n);
			if (l) {
				let e = l();
				r.push(...e);
			}
			return r;
		}), n = this.createDecorationPlugin();
		return n && t.push(n), t;
	}
	createDecorationPlugin() {
		var e;
		let { editor: t } = this;
		(e = this.decorationManager) == null || e.destroy();
		let n = [];
		return this.extensions.forEach((e) => {
			let r = j(e, "addDecorations", {
				name: e.name,
				options: e.options,
				storage: this.editor.extensionStorage[e.name],
				editor: t,
				type: Hu(e.name, this.schema)
			});
			r && n.push({
				name: e.name,
				addDecorations: r
			});
		}), this.decorationManager = new xf({
			editor: t,
			entries: n
		}), this.decorationManager.plugin;
	}
	get attributes() {
		return mu(this.extensions);
	}
	get nodeViews() {
		let { editor: e } = this, { nodeExtensions: t } = pu(this.extensions);
		return Object.fromEntries(t.filter((e) => !!j(e, "addNodeView")).map((t) => {
			let n = this.attributes.filter((e) => e.type === t.name), r = j(t, "addNodeView", {
				name: t.name,
				options: t.options,
				storage: this.editor.extensionStorage[t.name],
				editor: e,
				type: Jc(t.name, this.schema)
			});
			if (!r) return [];
			let i = r();
			return i ? [t.name, (r, a, o, s, c) => {
				let l = _u(r, n);
				return i({
					node: r,
					view: a,
					getPos: o,
					decorations: s,
					innerDecorations: c,
					editor: e,
					extension: t,
					HTMLAttributes: l
				});
			}] : [];
		}));
	}
	dispatchTransaction(e) {
		let { editor: t } = this;
		return wu([...this.extensions].reverse()).reduceRight((e, n) => {
			let r = {
				name: n.name,
				options: n.options,
				storage: this.editor.extensionStorage[n.name],
				editor: t,
				type: Hu(n.name, this.schema)
			}, i = j(n, "dispatchTransaction", r);
			return i ? (t) => {
				i.call(r, {
					transaction: t,
					next: e
				});
			} : e;
		}, e);
	}
	transformPastedHTML(e) {
		let { editor: t } = this;
		return wu([...this.extensions]).reduce((e, n) => {
			let r = {
				name: n.name,
				options: n.options,
				storage: this.editor.extensionStorage[n.name],
				editor: t,
				type: Hu(n.name, this.schema)
			}, i = j(n, "transformPastedHTML", r);
			return i ? (t, n) => {
				let a = e(t, n);
				return i.call(r, a);
			} : e;
		}, e || ((e) => e));
	}
	get markViews() {
		let { editor: e } = this, { markExtensions: t } = pu(this.extensions);
		return Object.fromEntries(t.filter((e) => !!j(e, "addMarkView")).map((t) => {
			let n = this.attributes.filter((e) => e.type === t.name), r = j(t, "addMarkView", {
				name: t.name,
				options: t.options,
				storage: this.editor.extensionStorage[t.name],
				editor: e,
				type: cl(t.name, this.schema)
			});
			return r ? [t.name, (i, a, o) => {
				let s = _u(i, n);
				return r()({
					mark: i,
					view: a,
					inline: o,
					editor: e,
					extension: t,
					HTMLAttributes: s,
					updateAttributes: (t) => {
						cp(i, e, t);
					}
				});
			}] : [];
		}));
	}
	destroy() {
		var e;
		(e = this.decorationManager) == null || e.destroy(), this.extensions.forEach((e) => {
			let t = e;
			for (; t.parent;) {
				let e = t.parent;
				e.child === t && (e.child = null), t = e;
			}
		}), this.extensions = [], this.baseExtensions = [], this.decorationManager = null, this.schema = null, this.editor = null;
	}
	setupExtensions() {
		let e = this.extensions;
		this.editor.extensionStorage = Object.fromEntries(e.map((e) => [e.name, e.storage])), e.forEach((e) => {
			let t = {
				name: e.name,
				options: e.options,
				storage: this.editor.extensionStorage[e.name],
				editor: this.editor,
				type: Hu(e.name, this.schema)
			};
			e.type === "mark" && ((M(j(e, "keepOnSplit", t)) ?? !0) && this.splittableMarks.push(e.name), (M(j(e, "clearable", t)) ?? !0) || this.nonClearableMarks.push(e.name));
			let n = j(e, "onBeforeCreate", t), r = j(e, "onCreate", t), i = j(e, "onUpdate", t), a = j(e, "onSelectionUpdate", t), o = j(e, "onTransaction", t), s = j(e, "onFocus", t), c = j(e, "onBlur", t), l = j(e, "onDestroy", t);
			n && this.editor.on("beforeCreate", n), r && this.editor.on("create", r), i && this.editor.on("update", i), a && this.editor.on("selectionUpdate", a), o && this.editor.on("transaction", o), s && this.editor.on("focus", s), c && this.editor.on("blur", c), l && this.editor.on("destroy", l);
		});
	}
};
Sp.resolve = Tu, Sp.sort = wu, Sp.flatten = lu;
var P = class e extends mp {
	constructor(...e) {
		super(...e), this.type = "extension";
	}
	static create(t = {}) {
		let n = typeof t == "function" ? t() : t;
		return new e(n);
	}
	configure(e) {
		return super.configure(e);
	}
	extend(e) {
		let t = typeof e == "function" ? e() : e;
		return super.extend(t);
	}
}, Cp = P.create({
	name: "clipboardTextSerializer",
	addOptions() {
		return { blockSeparator: void 0 };
	},
	addProseMirrorPlugins() {
		return [new k({
			key: new ir("clipboardTextSerializer"),
			props: { clipboardTextSerializer: () => {
				let { editor: e } = this, { state: t, schema: n } = e, { doc: r, selection: i } = t, a = ju(n), { blockSeparator: o } = this.options, s = {
					...o === void 0 ? {} : { blockSeparator: o },
					textSerializers: a
				};
				return [...i.ranges].sort((e, t) => e.$from.pos - t.$from.pos).map(({ $from: e, $to: t }) => ku(r, {
					from: e.pos,
					to: t.pos
				}, s)).join(o ?? "\n\n");
			} }
		})];
	}
}), wp = P.create({
	name: "commands",
	addCommands() {
		return { ...Yd };
	}
}), Tp = P.create({
	name: "delete",
	onUpdate({ transaction: e, appendedTransactions: t }) {
		var n;
		let r = () => {
			var n, r;
			if (((n = this.editor.options.coreExtensionOptions) == null || (n = n.delete) == null || (r = n.filterTransaction) == null ? void 0 : r.call(n, e)) ?? e.getMeta("y-sync$")) return;
			let i = iu(e.before, [e, ...t]);
			Lu(i).forEach((t) => {
				i.mapping.mapResult(t.oldRange.from).deletedAfter && i.mapping.mapResult(t.oldRange.to).deletedBefore && i.before.nodesBetween(t.oldRange.from, t.oldRange.to, (n, r) => {
					let a = r + n.nodeSize - 2, o = t.oldRange.from <= r && a <= t.oldRange.to;
					this.editor.emit("delete", {
						type: "node",
						node: n,
						from: r,
						to: a,
						newFrom: i.mapping.map(r),
						newTo: i.mapping.map(a),
						deletedRange: t.oldRange,
						newRange: t.newRange,
						partial: !o,
						editor: this.editor,
						transaction: e,
						combinedTransform: i
					});
				});
			});
			let a = i.mapping;
			i.steps.forEach((t, n) => {
				if (t instanceof Rt) {
					let r = a.slice(n).map(t.from, -1), o = a.slice(n).map(t.to), s = a.invert().map(r, -1), c = a.invert().map(o), l = r > 0 && i.doc.nodeAt(r - 1)?.marks.some((e) => e.eq(t.mark)), u = i.doc.nodeAt(o)?.marks.some((e) => e.eq(t.mark));
					this.editor.emit("delete", {
						type: "mark",
						mark: t.mark,
						from: t.from,
						to: t.to,
						deletedRange: {
							from: s,
							to: c
						},
						newRange: {
							from: r,
							to: o
						},
						partial: !!(u || l),
						editor: this.editor,
						transaction: e,
						combinedTransform: i
					});
				}
			});
		};
		((n = this.editor.options.coreExtensionOptions) == null || (n = n.delete) == null ? void 0 : n.async) ?? !0 ? setTimeout(r, 0) : r();
	}
}), Ep = P.create({
	name: "drop",
	addProseMirrorPlugins() {
		return [new k({
			key: new ir("tiptapDrop"),
			props: { handleDrop: (e, t, n, r) => {
				this.editor.emit("drop", {
					editor: this.editor,
					event: t,
					slice: n,
					moved: r
				});
			} }
		})];
	}
}), Dp = P.create({
	name: "editable",
	addProseMirrorPlugins() {
		return [new k({
			key: new ir("editable"),
			props: { editable: () => this.editor.options.editable }
		})];
	}
}), Op = new ir("focusEvents"), kp = P.create({
	name: "focusEvents",
	addProseMirrorPlugins() {
		let { editor: e } = this;
		return [new k({
			key: Op,
			props: { handleDOMEvents: {
				focus: (t, n) => {
					e.isFocused = !0;
					let r = e.state.tr.setMeta("focus", { event: n }).setMeta("addToHistory", !1);
					return t.dispatch(r), !1;
				},
				blur: (t, n) => {
					e.isFocused = !1;
					let r = e.state.tr.setMeta("blur", { event: n }).setMeta("addToHistory", !1);
					return t.dispatch(r), !1;
				}
			} }
		})];
	}
}), Ap = P.create({
	name: "keymap",
	addKeyboardShortcuts() {
		let e = () => this.editor.commands.first(({ commands: e }) => [
			() => e.undoInputRule(),
			() => e.command(({ tr: t }) => {
				let { selection: n, doc: r } = t, { empty: i, $anchor: a } = n, { pos: o, parent: s } = a, c = a.parent.isTextblock && o > 0 ? t.doc.resolve(o - 1) : a, l = c.parent.type.spec.isolating, u = a.pos - a.parentOffset, d = l && c.parent.childCount === 1 ? u === a.pos : E.atStart(r).from === o;
				return !i || !s.type.isTextblock || s.textContent.length || !d || d && a.parent.type.name === "paragraph" ? !1 : e.clearNodes();
			}),
			() => e.deleteSelection(),
			() => e.joinBackward(),
			() => e.selectNodeBackward()
		]), t = () => this.editor.commands.first(({ commands: e }) => [
			() => e.deleteSelection(),
			() => e.deleteCurrentNode(),
			() => e.joinForward(),
			() => e.selectNodeForward()
		]), n = {
			Enter: () => this.editor.commands.first(({ commands: e }) => [
				() => e.newlineInCode(),
				() => e.createParagraphNear(),
				() => e.liftEmptyBlock(),
				() => e.splitBlock()
			]),
			"Mod-Enter": () => this.editor.commands.exitCode(),
			Backspace: e,
			"Mod-Backspace": e,
			"Shift-Backspace": e,
			Delete: t,
			"Mod-Delete": t,
			"Mod-a": () => this.editor.commands.selectAll()
		}, r = { ...n }, i = {
			...n,
			"Ctrl-h": e,
			"Alt-Backspace": e,
			"Ctrl-d": t,
			"Ctrl-Alt-Backspace": t,
			"Alt-Delete": t,
			"Alt-d": t,
			"Ctrl-a": () => this.editor.commands.selectTextblockStart(),
			"Ctrl-e": () => this.editor.commands.selectTextblockEnd()
		};
		return hl() || Ll() ? i : r;
	},
	addProseMirrorPlugins() {
		return [new k({
			key: new ir("clearDocument"),
			appendTransaction: (e, t, n) => {
				if (e.some((e) => e.getMeta("composition"))) return;
				let r = e.some((e) => e.docChanged) && !t.doc.eq(n.doc), i = e.some((e) => e.getMeta("preventClearDocument"));
				if (!r || i) return;
				let { empty: a, from: o, to: s } = t.selection, c = E.atStart(t.doc).from, l = E.atEnd(t.doc).to;
				if (a || o !== c || s !== l || !Zu(n.doc)) return;
				let u = n.tr, d = zc({
					state: n,
					transaction: u
				}), { commands: f } = new Bc({
					editor: this.editor,
					state: d
				});
				if (f.clearNodes(), u.steps.length) return u;
			}
		})];
	}
}), jp = P.create({
	name: "paste",
	addProseMirrorPlugins() {
		return [new k({
			key: new ir("tiptapPaste"),
			props: { handlePaste: (e, t, n) => {
				this.editor.emit("paste", {
					editor: this.editor,
					event: t,
					slice: n
				});
			} }
		})];
	}
}), Mp = P.create({
	name: "tabindex",
	addOptions() {
		return { value: void 0 };
	},
	addProseMirrorPlugins() {
		return [new k({
			key: new ir("tabindex"),
			props: { attributes: () => !this.editor.isEditable && this.options.value === void 0 ? {} : { tabindex: this.options.value ?? "0" } }
		})];
	}
}), Np = P.create({
	name: "textDirection",
	addOptions() {
		return { direction: void 0 };
	},
	addGlobalAttributes() {
		if (!this.options.direction) return [];
		let { nodeExtensions: e } = pu(this.extensions);
		return [{
			types: e.filter((e) => e.name !== "text").map((e) => e.name),
			attributes: { dir: {
				default: this.options.direction,
				parseHTML: (e) => {
					let t = e.getAttribute("dir");
					return t && (t === "ltr" || t === "rtl" || t === "auto") ? t : this.options.direction;
				},
				renderHTML: (e) => e.dir ? { dir: e.dir } : {}
			} }
		}];
	},
	addProseMirrorPlugins() {
		return [new k({
			key: new ir("textDirection"),
			props: { attributes: () => {
				let e = this.options.direction;
				return e ? { dir: e } : {};
			} }
		})];
	}
}), Pp = /* @__PURE__ */ v({
	ClipboardTextSerializer: () => Cp,
	Commands: () => wp,
	Delete: () => Tp,
	Drop: () => Ep,
	Editable: () => Dp,
	FocusEvents: () => kp,
	Keymap: () => Ap,
	Paste: () => jp,
	Tabindex: () => Mp,
	TextDirection: () => Np,
	focusEventsPluginKey: () => Op
}), Fp = !1;
function Ip(e) {
	if (Fp) return;
	Fp = !0;
	let t;
	try {
		t = Vt.fromJSON(e, {
			from: 0,
			to: 0
		}).slice.content;
	} catch {
		return;
	}
	t instanceof b || console.warn("[tiptap warn]: prosemirror-model is loaded more than once. Wrapping and splitting nodes will fail. Deduplicate it in your lock file, or alias it to a single copy in your bundler.");
}
var Lp = class e {
	get name() {
		return this.node.type.name;
	}
	constructor(e, t, n = !1, r = null) {
		this.currentNode = null, this.actualDepth = null, this.isBlock = n, this.resolvedPos = e, this.editor = t, this.currentNode = r;
	}
	get node() {
		return this.currentNode || this.resolvedPos.node();
	}
	get element() {
		return this.editor.view.domAtPos(this.pos).node;
	}
	get depth() {
		return this.actualDepth ?? this.resolvedPos.depth;
	}
	get pos() {
		return this.resolvedPos.pos;
	}
	get content() {
		return this.node.content;
	}
	set content(e) {
		let t = this.from, n = this.to;
		if (this.isBlock) {
			if (this.content.size === 0) {
				console.error(`You can’t set content on a block node. Tried to set content on ${this.name} at ${this.pos}`);
				return;
			}
			t = this.from + 1, n = this.to - 1;
		}
		this.editor.commands.insertContentAt({
			from: t,
			to: n
		}, e);
	}
	get attributes() {
		return this.node.attrs;
	}
	get textContent() {
		return this.node.textContent;
	}
	get size() {
		return this.node.nodeSize;
	}
	get from() {
		return this.isBlock ? this.pos : this.resolvedPos.start(this.resolvedPos.depth);
	}
	get range() {
		return {
			from: this.from,
			to: this.to
		};
	}
	get to() {
		return this.isBlock ? this.pos + this.size : this.resolvedPos.end(this.resolvedPos.depth) + +!this.node.isText;
	}
	get parent() {
		if (this.depth === 0) return null;
		let t = this.resolvedPos.start(this.resolvedPos.depth - 1), n = this.resolvedPos.doc.resolve(t);
		return new e(n, this.editor);
	}
	get before() {
		let t = this.resolvedPos.doc.resolve(this.from - (this.isBlock ? 1 : 2));
		return t.depth !== this.depth && (t = this.resolvedPos.doc.resolve(this.from - 3)), new e(t, this.editor);
	}
	get after() {
		let t = this.resolvedPos.doc.resolve(this.to + (this.isBlock ? 2 : 1));
		return t.depth !== this.depth && (t = this.resolvedPos.doc.resolve(this.to + 3)), new e(t, this.editor);
	}
	get children() {
		let t = [];
		return this.node.content.forEach((n, r) => {
			let i = n.isBlock && !n.isTextblock, a = n.isAtom && !n.isText, o = n.isInline, s = this.pos + r + +!a;
			if (s < 0 || s > this.resolvedPos.doc.nodeSize - 2) return;
			let c = this.resolvedPos.doc.resolve(s);
			if (!i && !o && c.depth <= this.depth) return;
			let l = new e(c, this.editor, i, i || o ? n : null);
			i && (l.actualDepth = this.depth + 1), t.push(l);
		}), t;
	}
	get firstChild() {
		return this.children[0] || null;
	}
	get lastChild() {
		let e = this.children;
		return e[e.length - 1] || null;
	}
	closest(e, t = {}) {
		let n = null, r = this.parent;
		for (; r && !n;) {
			if (r.node.type.name === e) {
				if (Object.keys(t).length > 0) {
					let e = r.node.attrs, n = Object.keys(t);
					for (let r = 0; r < n.length; r += 1) {
						let i = n[r];
						if (e[i] !== t[i]) break;
					}
				} else n = r;
			}
			r = r.parent;
		}
		return n;
	}
	querySelector(e, t = {}) {
		return this.querySelectorAll(e, t, !0)[0] || null;
	}
	querySelectorAll(e, t = {}, n = !1) {
		let r = [];
		if (!this.children || this.children.length === 0) return r;
		let i = Object.keys(t);
		return this.children.forEach((a) => {
			n && r.length > 0 || (a.node.type.name === e && i.every((e) => t[e] === a.node.attrs[e]) && r.push(a), !(n && r.length > 0) && (r = r.concat(a.querySelectorAll(e, t, n))));
		}), r;
	}
	setAttribute(e) {
		let { tr: t } = this.editor.state;
		t.setNodeMarkup(this.from, void 0, {
			...this.node.attrs,
			...e
		}), this.editor.view.dispatch(t);
	}
}, Rp = ".ProseMirror {\n  position: relative;\n}\n\n.ProseMirror {\n  word-wrap: break-word;\n  white-space: pre-wrap;\n  white-space: break-spaces;\n  -webkit-font-variant-ligatures: none;\n  font-variant-ligatures: none;\n  font-feature-settings: \"liga\" 0; /* the above doesn't seem to work in Edge */\n}\n\n.ProseMirror [contenteditable=\"false\"] {\n  white-space: normal;\n}\n\n.ProseMirror [contenteditable=\"false\"] [contenteditable=\"true\"] {\n  white-space: pre-wrap;\n}\n\n.ProseMirror pre {\n  white-space: pre-wrap;\n}\n\nimg.ProseMirror-separator {\n  display: inline !important;\n  border: none !important;\n  margin: 0 !important;\n  width: 0 !important;\n  height: 0 !important;\n}\n\n.ProseMirror-gapcursor {\n  display: none;\n  pointer-events: none;\n  position: absolute;\n  margin: 0;\n}\n\n.ProseMirror-gapcursor:after {\n  content: \"\";\n  display: block;\n  position: absolute;\n  top: -2px;\n  width: 20px;\n  border-top: 1px solid black;\n  animation: ProseMirror-cursor-blink 1.1s steps(2, start) infinite;\n}\n\n@keyframes ProseMirror-cursor-blink {\n  to {\n    visibility: hidden;\n  }\n}\n\n.ProseMirror-hideselection *::selection {\n  background: transparent;\n}\n\n.ProseMirror-hideselection *::-moz-selection {\n  background: transparent;\n}\n\n.ProseMirror-hideselection * {\n  caret-color: transparent;\n}\n\n.ProseMirror-focused .ProseMirror-gapcursor {\n  display: block;\n}", zp = class extends $d {
	constructor(e = {}) {
		super(), this.css = null, this.className = "tiptap", this.editorView = null, this.isFocused = !1, this.destroyed = !1, this.isInitialized = !1, this.extensionStorage = {}, this.instanceId = Math.random().toString(36).slice(2, 9), this.hasWarnedStaleDecorationRead = !1, this.options = {
			element: typeof document < "u" ? document.createElement("div") : null,
			content: "",
			injectCSS: !0,
			injectNonce: void 0,
			extensions: [],
			autofocus: !1,
			editable: !0,
			textDirection: void 0,
			editorProps: {},
			parseOptions: {},
			coreExtensionOptions: {},
			enableInputRules: !0,
			enablePasteRules: !0,
			enableCoreExtensions: !0,
			enableContentCheck: !1,
			emitContentError: !1,
			onBeforeCreate: () => null,
			onCreate: () => null,
			onMount: () => null,
			onUnmount: () => null,
			onUpdate: () => null,
			onSelectionUpdate: () => null,
			onTransaction: () => null,
			onFocus: () => null,
			onBlur: () => null,
			onDestroy: () => null,
			onContentError: ({ error: e }) => {
				throw e;
			},
			onPaste: () => null,
			onDrop: () => null,
			onDelete: () => null,
			enableExtensionDispatchTransaction: !0
		}, this.isCapturingTransaction = !1, this.capturedTransaction = null, this.utils = {
			getUpdatedPosition: hd,
			createMappablePosition: gd
		}, this.setOptions(e), this.createExtensionManager(), this.createCommandManager(), this.createSchema(), this.on("beforeCreate", this.options.onBeforeCreate), this.emit("beforeCreate", { editor: this }), this.on("mount", this.options.onMount), this.on("unmount", this.options.onUnmount), this.on("contentError", this.options.onContentError), this.on("create", this.options.onCreate), this.on("update", this.options.onUpdate), this.on("selectionUpdate", this.options.onSelectionUpdate), this.on("transaction", this.options.onTransaction), this.on("focus", this.options.onFocus), this.on("blur", this.options.onBlur), this.on("destroy", this.options.onDestroy), this.on("drop", ({ event: e, slice: t, moved: n }) => this.options.onDrop(e, t, n)), this.on("paste", ({ event: e, slice: t }) => this.options.onPaste(e, t)), this.on("delete", this.options.onDelete);
		let t = this.createDoc();
		if (!this.editorState) {
			let e = pl(t, this.options.autofocus);
			this.editorState = er.create({
				doc: t,
				schema: this.schema,
				selection: e || void 0
			});
		}
		Ip(this.schema), this.options.element && this.mount(this.options.element);
	}
	mount(e) {
		if (typeof document > "u") throw Error("[tiptap error]: The editor cannot be mounted because there is no 'document' defined in this environment.");
		this.createView(e), this.emit("mount", { editor: this }), this.css && !document.head.contains(this.css) && document.head.appendChild(this.css), window.setTimeout(() => {
			this.isDestroyed || (this.options.autofocus !== !1 && this.options.autofocus !== null && this.commands.focus(this.options.autofocus), this.emit("create", { editor: this }), this.isInitialized = !0);
		}, 0);
	}
	unmount() {
		if (this.editorView) {
			this.editorState = this.editorView.state;
			let e = this.editorView.dom;
			e?.editor && delete e.editor, this.editorView.destroy();
		}
		if (this.editorView = null, this.isInitialized = !1, this.css && !document.querySelectorAll(`.${this.className}`).length) try {
			typeof this.css.remove == "function" ? this.css.remove() : this.css.parentNode && this.css.parentNode.removeChild(this.css);
		} catch (e) {
			console.warn("Failed to remove CSS element:", e);
		}
		this.css = null, this.emit("unmount", { editor: this });
	}
	get storage() {
		return this.extensionStorage;
	}
	get commands() {
		return this.commandManager.commands;
	}
	chain() {
		return this.commandManager ? this.commandManager.chain() : Bc.createFakeChain();
	}
	can() {
		return this.commandManager ? this.commandManager.can() : Bc.createFallbackCan();
	}
	injectCSS() {
		this.options.injectCSS && typeof document < "u" && (this.css = wf(Rp, this.options.injectNonce));
	}
	setOptions(e = {}) {
		this.options = {
			...this.options,
			...e
		}, this.editorView && this.state && !this.isDestroyed && (this.options.editorProps && this.view.setProps(this.options.editorProps), this.view.updateState(this.state));
	}
	setEditable(e, t = !0) {
		this.setOptions({ editable: e }), t && this.emit("update", {
			editor: this,
			transaction: this.state.tr,
			appendedTransactions: []
		});
	}
	get isEditable() {
		return this.options.editable && this.view && this.view.editable;
	}
	get view() {
		return this.editorView ? this.editorView : new Proxy({
			state: this.editorState,
			updateState: (e) => {
				this.editorState = e;
			},
			dispatch: (e) => {
				this.dispatchTransaction(e);
			},
			composing: !1,
			dragging: null,
			editable: !0,
			isDestroyed: !1
		}, { get: (e, t) => {
			if (this.editorView) return this.editorView[t];
			if (t === "state") return this.editorState;
			if (t in e) return Reflect.get(e, t);
			throw Error(`[tiptap error]: The editor view is not available. Cannot access view['${t}']. The editor may not be mounted yet.`);
		} });
	}
	get state() {
		return ef && !this.hasWarnedStaleDecorationRead && Qd(this) && (this.hasWarnedStaleDecorationRead = !0, console.warn("[tiptap warn]: `editor.state` was read while decoration `create()` was running. It returns the pre-transaction document. Use the `state` argument passed to `create()` instead. Helpers like `editor.isActive()` read `editor.state` too, so pass `state` to their standalone versions instead of calling them on the editor.")), this.editorView && (this.editorState = this.view.state), this.editorState;
	}
	registerPlugin(e, t) {
		let n = du(t) ? t(e, [...this.state.plugins]) : [...this.state.plugins, e], r = this.state.reconfigure({ plugins: n });
		return this.view.updateState(r), r;
	}
	unregisterPlugin(e) {
		if (this.isDestroyed) return;
		let t = this.state.plugins, n = t;
		if ([].concat(e).forEach((e) => {
			let t = typeof e == "string" ? `${e}$` : e.key;
			n = n.filter((e) => !e.key.startsWith(t));
		}), t.length === n.length) return;
		let r = this.state.reconfigure({ plugins: n });
		return this.view.updateState(r), r;
	}
	createExtensionManager() {
		var e, t;
		let n = [...this.options.enableCoreExtensions ? [
			Dp,
			Cp.configure({ blockSeparator: (e = this.options.coreExtensionOptions) == null || (e = e.clipboardTextSerializer) == null ? void 0 : e.blockSeparator }),
			wp,
			kp,
			Ap,
			Mp.configure({ value: (t = this.options.coreExtensionOptions) == null || (t = t.tabindex) == null ? void 0 : t.value }),
			Ep,
			jp,
			Tp,
			Np.configure({ direction: this.options.textDirection })
		].filter((e) => typeof this.options.enableCoreExtensions != "object" || this.options.enableCoreExtensions[e.name] !== !1) : [], ...this.options.extensions].filter((e) => [
			"extension",
			"node",
			"mark"
		].includes(e?.type));
		this.extensionManager = new Sp(n, this);
	}
	createCommandManager() {
		this.commandManager = new Bc({ editor: this });
	}
	createSchema() {
		this.schema = this.extensionManager.schema;
	}
	createDoc() {
		let e;
		try {
			e = tu(this.options.content, this.schema, this.options.parseOptions, { errorOnInvalidContent: this.options.enableContentCheck });
		} catch (e) {
			if (!(e instanceof Error) || !["[tiptap error]: Invalid JSON content", "[tiptap error]: Invalid HTML content"].includes(e.message)) throw e;
			let t = tu(this.options.content, this.schema, this.options.parseOptions, { errorOnInvalidContent: !1 });
			return this.editorState = er.create({
				doc: t,
				schema: this.schema,
				selection: pl(t, this.options.autofocus) || void 0
			}), this.emit("contentError", {
				editor: this,
				error: e,
				disableCollaboration: () => {
					"collaboration" in this.storage && typeof this.storage.collaboration == "object" && this.storage.collaboration && (this.storage.collaboration.isDisabled = !0), this.options.extensions = this.options.extensions.filter((e) => e.name !== "collaboration"), this.createExtensionManager();
				}
			}), this.editorState.doc;
		}
		return e;
	}
	createView(e) {
		let { editorProps: t, enableExtensionDispatchTransaction: n } = this.options, r = t.dispatchTransaction || this.dispatchTransaction.bind(this), i = n ? this.extensionManager.dispatchTransaction(r) : r, a = t.transformPastedHTML, o = this.extensionManager.transformPastedHTML(a);
		this.editorView = new hc(e, {
			...t,
			attributes: {
				role: "textbox",
				...t?.attributes
			},
			dispatchTransaction: i,
			transformPastedHTML: o,
			state: this.editorState,
			markViews: this.extensionManager.markViews,
			nodeViews: this.extensionManager.nodeViews
		});
		let s = this.state.reconfigure({ plugins: this.extensionManager.plugins });
		this.view.updateState(s), this.prependClass(), this.injectCSS();
		let c = this.view.dom;
		c.editor = this;
	}
	createNodeViews() {
		this.view.isDestroyed || this.view.setProps({
			markViews: this.extensionManager.markViews,
			nodeViews: this.extensionManager.nodeViews
		});
	}
	prependClass() {
		this.view.dom.className = `${this.className} ${this.view.dom.className}`;
	}
	captureTransaction(e) {
		this.isCapturingTransaction = !0, e(), this.isCapturingTransaction = !1;
		let t = this.capturedTransaction;
		return this.capturedTransaction = null, t;
	}
	dispatchTransaction(e) {
		if (this.view.isDestroyed) return;
		if (this.isCapturingTransaction) {
			if (!this.capturedTransaction) {
				this.capturedTransaction = e;
				return;
			}
			e.steps.forEach((e) => this.capturedTransaction?.step(e));
			return;
		}
		let { state: t, transactions: n } = this.state.applyTransaction(e), r = !this.state.selection.eq(t.selection), i = n.includes(e), a = this.state;
		if (this.emit("beforeTransaction", {
			editor: this,
			transaction: e,
			nextState: t
		}), !i) return;
		this.view.updateState(t), this.emit("transaction", {
			editor: this,
			transaction: e,
			appendedTransactions: n.slice(1)
		}), r && this.emit("selectionUpdate", {
			editor: this,
			transaction: e
		});
		let o = n.findLast((e) => e.getMeta("focus") || e.getMeta("blur")), s = o?.getMeta("focus"), c = o?.getMeta("blur");
		s && this.emit("focus", {
			editor: this,
			event: s.event,
			transaction: o
		}), c && this.emit("blur", {
			editor: this,
			event: c.event,
			transaction: o
		}), !(e.getMeta("preventUpdate") || !n.some((e) => e.docChanged) || a.doc.eq(t.doc)) && this.emit("update", {
			editor: this,
			transaction: e,
			appendedTransactions: n.slice(1)
		});
	}
	getAttributes(e) {
		return Pu(this.state, e);
	}
	isActive(e, t) {
		let n = typeof e == "string" ? e : null, r = typeof e == "string" ? t : e;
		return Ku(this.state, n, r);
	}
	getJSON() {
		return this.state.doc.toJSON();
	}
	getHTML() {
		return uu(this.state.doc.content, this.schema);
	}
	getText(e) {
		let { blockSeparator: t = "\n\n", textSerializers: n = {} } = e || {};
		return Au(this.state.doc, {
			blockSeparator: t,
			textSerializers: {
				...ju(this.schema),
				...n
			}
		});
	}
	get isEmpty() {
		return Zu(this.state.doc);
	}
	destroy() {
		this.destroyed || (this.destroyed = !0, this.emit("destroy"), this.unmount(), this.removeAllListeners(), this.extensionManager.destroy(), this.extensionManager = null, this.schema = null, this.commandManager = null, this.extensionStorage = {});
	}
	get isDestroyed() {
		return this.editorView?.isDestroyed ?? !0;
	}
	$node(e, t) {
		return this.$doc?.querySelector(e, t) || null;
	}
	$nodes(e, t) {
		return this.$doc?.querySelectorAll(e, t) || null;
	}
	$pos(e) {
		let t = this.state.doc.resolve(e), n = e > 0 && t.nodeAfter && !t.nodeAfter.isText && t.nodeAfter.isAtom ? t.nodeAfter : null;
		return new Lp(t, this, !1, n);
	}
	get $doc() {
		return this.$pos(0);
	}
}, Bp = class {
	static Inline(e, t, n = {}, r) {
		return new Vp(e, t, n, r);
	}
	static Node(e, t, n = {}, r) {
		return new Hp(e, t, n, r);
	}
	static Widget(e, t, n) {
		let { key: r, ...i } = n;
		return new Up(e, t, r, i);
	}
}, Vp = class extends Bp {
	constructor(e, t, n = {}, r) {
		super(), this.kind = "inline", this.from = e, this.to = t, this.attrs = n, this.spec = r;
	}
	get anchor() {
		return this.from;
	}
	toPMDecoration(e) {
		let t = e ? {
			...this.spec,
			extensionName: e
		} : this.spec;
		return Ms.inline(this.from, this.to, this.attrs, t);
	}
}, Hp = class extends Bp {
	constructor(e, t, n = {}, r) {
		super(), this.kind = "node", this.from = e, this.to = t, this.attrs = n, this.spec = r;
	}
	get anchor() {
		return this.from;
	}
	toPMDecoration(e) {
		let t = e ? {
			...this.spec,
			extensionName: e
		} : this.spec;
		return Ms.node(this.from, this.to, this.attrs, t);
	}
}, Up = class extends Bp {
	constructor(e, t, n, r) {
		super(), this.kind = "widget", this.pos = e, this.render = t, this.key = n, this.spec = r;
	}
	get anchor() {
		return this.pos;
	}
	toPMDecoration(e) {
		let t = e ? {
			...this.spec,
			key: this.key,
			extensionName: e
		} : {
			...this.spec,
			key: this.key
		};
		return Ms.widget(this.pos, this.render, t);
	}
};
function Wp(e, t) {
	let n = e, r = n[t];
	if (!r) {
		r = {
			renderers: /* @__PURE__ */ new Map(),
			props: /* @__PURE__ */ new Map(),
			pendingProps: /* @__PURE__ */ new Map(),
			flushScheduled: !1
		}, n[t] = r;
		let i = r;
		e.on("destroy", () => {
			i.pendingProps.clear(), i.renderers.forEach((e) => e.destroy()), i.renderers.clear(), i.props.clear();
		});
	}
	return r;
}
function Gp(e) {
	e.flushScheduled = !1;
	for (let [t, n] of e.pendingProps) {
		let r = e.renderers.get(t);
		r && (r.updateProps(n), e.props.set(t, { ...n }));
	}
	e.pendingProps.clear();
}
function Kp(e) {
	let { editor: t, pos: n, key: r, props: i, cacheKey: a, context: o, create: s, materialize: c, side: l, relaxedSide: u, marks: d, stopEvent: f, ignoreSelection: p, destroy: m } = e, h = Wp(t, a);
	if (h.renderers.has(r)) {
		let e = h.pendingProps.get(r) ?? h.props.get(r);
		(!e || !Sf(e, i)) && (h.pendingProps.set(r, i), h.flushScheduled || (h.flushScheduled = !0, queueMicrotask(() => Gp(h))));
	}
	return Bp.Widget(n, (e, t) => {
		let n = {
			...i,
			...o(t)
		}, a = h.renderers.get(r);
		return a ? a.updateProps(n) : (a = s(n), h.renderers.set(r, a), h.props.set(r, { ...i })), c(a);
	}, {
		key: r,
		side: l,
		relaxedSide: u,
		marks: d,
		stopEvent: f,
		ignoreSelection: p,
		destroy: (e) => {
			if (!bf(t).has(r)) try {
				var n;
				(n = h.renderers.get(r)) == null || n.destroy(), h.renderers.delete(r), h.props.delete(r), h.pendingProps.delete(r);
			} finally {
				m?.(e);
			}
		}
	});
}
function qp(e) {
	return new up({
		find: e.find,
		handler: ({ state: t, range: n, match: r }) => {
			let i = M(e.getAttributes, void 0, r);
			if (i === !1 || i === null) return null;
			let { tr: a } = t, o = r[r.length - 1], s = r[0];
			if (o) {
				let r = s.search(/\S/), c = n.from + s.indexOf(o), l = c + o.length;
				if (zu(n.from, n.to, t.doc).filter((t) => t.mark.type.excluded.find((n) => n === e.type && n !== t.mark.type)).filter((e) => e.to > c).length) return null;
				l < n.to && a.delete(l, n.to), c > n.from && a.delete(n.from + r, c);
				let u = n.from + r + o.length;
				a.addMark(n.from + r, u, e.type.create(i || {})), a.removeStoredMark(e.type);
			}
		},
		undoable: e.undoable
	});
}
function Jp(e) {
	return new up({
		find: e.find,
		handler: ({ state: t, range: n, match: r }) => {
			let i = M(e.getAttributes, void 0, r) || {}, { tr: a } = t, o = n.from, s = n.to, c = e.type.create(i);
			if (r[1]) {
				let e = o + r[0].lastIndexOf(r[1]);
				e > s ? e = s : s = e + r[1].length;
				let t = r[0][r[0].length - 1];
				a.insertText(t, o + r[0].length - 1), a.replaceWith(e, s, c);
			} else if (r[0]) {
				let t = e.type.isInline ? o : o - 1;
				a.insert(t, e.type.create(i)).delete(a.mapping.map(o), a.mapping.map(s));
			}
			a.scrollIntoView();
		},
		undoable: e.undoable
	});
}
function Yp(e) {
	return new up({
		find: e.find,
		handler: ({ state: t, range: n, match: r }) => {
			let i = t.doc.resolve(n.from), a = M(e.getAttributes, void 0, r) || {};
			if (!i.node(-1).canReplaceWith(i.index(-1), i.indexAfter(-1), e.type)) return null;
			t.tr.delete(n.from, n.to).setBlockType(n.from, n.from, e.type, a);
		},
		undoable: e.undoable
	});
}
function Xp(e) {
	return new up({
		find: e.find,
		handler: ({ state: t, range: n, match: r }) => {
			let i = e.replace, a = n.from, o = n.to;
			if (r[1]) {
				let e = r[0].lastIndexOf(r[1]);
				i += r[0].slice(e + r[1].length), a += e;
				let t = a - o;
				t > 0 && (i = r[0].slice(e - t, e) + i, a = o);
			}
			t.tr.insertText(i, a, o);
		},
		undoable: e.undoable
	});
}
function Zp(e) {
	return new up({
		find: e.find,
		handler: ({ state: t, range: n, match: r, chain: i }) => {
			let a = M(e.getAttributes, void 0, r) || {}, o = t.tr.delete(n.from, n.to), s = o.doc.resolve(n.from).blockRange(), c = s && Xt(s, e.type, a);
			if (!c) return null;
			if (o.wrap(s, c), e.keepMarks && e.editor) {
				let { selection: n, storedMarks: r } = t, { splittableMarks: i } = e.editor.extensionManager, a = r || n.$to.parentOffset && n.$from.marks();
				if (a) {
					let e = a.filter((e) => i.includes(e.type.name));
					o.ensureMarks(e);
				}
			}
			if (e.keepAttributes) {
				let t = e.type.name === "bulletList" || e.type.name === "orderedList" ? "listItem" : "taskList";
				i().updateAttributes(t, a).run();
			}
			let l = o.doc.resolve(n.from - 1).nodeBefore;
			l && l.type === e.type && ln(o.doc, n.from - 1) && (!e.joinPredicate || e.joinPredicate(r, l)) && o.join(n.from - 1);
		},
		undoable: e.undoable
	});
}
var Qp = /* @__PURE__ */ new WeakSet(), $p = /* @__PURE__ */ new WeakSet();
function em(e) {
	let t = e;
	return Qp.add(t), t;
}
function tm(e) {
	return Array.isArray(e) && Qp.has(e);
}
function nm(e) {
	return e.flatMap((e) => e == null ? [] : Array.isArray(e) && $p.has(e) && !tm(e) ? nm(e) : [e]);
}
function rm(e) {
	return $p.add(e.children), e.children;
}
function im(e, t) {
	if (e === "slot") return 0;
	if (e instanceof Function) {
		let n = e(t);
		return Array.isArray(n) && !tm(n) && !$p.has(n) ? em(n) : n;
	}
	let { children: n, ...r } = t ?? {};
	if (e === "svg") throw Error("SVG elements are not supported in the JSX syntax, use the array syntax instead");
	if (Array.isArray(n)) {
		if (tm(n)) return em([
			e,
			r,
			n
		]);
		if (n.length === 0) return em([e, r]);
		let t = nm(n);
		return t.length === 0 ? em([e, r]) : em([
			e,
			r,
			...t
		]);
	}
	return em(n == null ? [e, r] : [
		e,
		r,
		n
	]);
}
var am = (e, t) => im(e, t), om = (e) => "touches" in e, sm = class {
	constructor(e) {
		var t;
		this.directions = [
			"bottom-left",
			"bottom-right",
			"top-left",
			"top-right"
		], this.minSize = {
			height: 8,
			width: 8
		}, this.preserveAspectRatio = !1, this.classNames = {
			container: "",
			wrapper: "",
			handle: "",
			resizing: ""
		}, this.initialWidth = 0, this.initialHeight = 0, this.aspectRatio = 1, this.isResizing = !1, this.activeHandle = null, this.startX = 0, this.startY = 0, this.startWidth = 0, this.startHeight = 0, this.isShiftKeyPressed = !1, this.lastEditableState = void 0, this.handleMap = /* @__PURE__ */ new Map(), this.handleMouseMove = (e) => {
			if (!this.isResizing || !this.activeHandle) return;
			let t = e.clientX - this.startX, n = e.clientY - this.startY;
			this.handleResize(t, n);
		}, this.handleTouchMove = (e) => {
			if (!this.isResizing || !this.activeHandle) return;
			let t = e.touches[0];
			if (!t) return;
			let n = t.clientX - this.startX, r = t.clientY - this.startY;
			this.handleResize(n, r);
		}, this.handleMouseUp = () => {
			if (!this.isResizing) return;
			let e = this.element.offsetWidth, t = this.element.offsetHeight;
			this.onCommit(e, t), this.isResizing = !1, this.activeHandle = null, this.container.dataset.resizeState = "false", this.classNames.resizing && this.container.classList.remove(this.classNames.resizing), document.removeEventListener("mousemove", this.handleMouseMove), document.removeEventListener("mouseup", this.handleMouseUp), document.removeEventListener("keydown", this.handleKeyDown), document.removeEventListener("keyup", this.handleKeyUp);
		}, this.handleKeyDown = (e) => {
			e.key === "Shift" && (this.isShiftKeyPressed = !0);
		}, this.handleKeyUp = (e) => {
			e.key === "Shift" && (this.isShiftKeyPressed = !1);
		}, this.node = e.node, this.editor = e.editor, this.element = e.element, this.element.draggable = !1, this.contentElement = e.contentElement, this.getPos = e.getPos, this.onResize = e.onResize, this.onCommit = e.onCommit, this.onUpdate = e.onUpdate, e.options?.min && (this.minSize = {
			...this.minSize,
			...e.options.min
		}), e.options?.max && (this.maxSize = e.options.max), e != null && (t = e.options) != null && t.directions && (this.directions = e.options.directions), e.options?.preserveAspectRatio && (this.preserveAspectRatio = e.options.preserveAspectRatio), e.options?.className && (this.classNames = {
			container: e.options.className.container || "",
			wrapper: e.options.className.wrapper || "",
			handle: e.options.className.handle || "",
			resizing: e.options.className.resizing || ""
		}), e.options?.createCustomHandle && (this.createCustomHandle = e.options.createCustomHandle), this.wrapper = this.createWrapper(), this.container = this.createContainer(), this.applyInitialSize(), this.attachHandles(), this.editor.on("update", this.handleEditorUpdate.bind(this));
	}
	get dom() {
		return this.container;
	}
	get contentDOM() {
		return this.contentElement ?? null;
	}
	handleEditorUpdate() {
		let e = this.editor.isEditable;
		e !== this.lastEditableState && (this.lastEditableState = e, e ? e && this.handleMap.size === 0 && this.attachHandles() : this.removeHandles());
	}
	update(e, t, n) {
		return e.type === this.node.type && (this.node = e, !this.onUpdate || this.onUpdate(e, t, n));
	}
	destroy() {
		this.isResizing && (this.container.dataset.resizeState = "false", this.classNames.resizing && this.container.classList.remove(this.classNames.resizing), document.removeEventListener("mousemove", this.handleMouseMove), document.removeEventListener("mouseup", this.handleMouseUp), document.removeEventListener("keydown", this.handleKeyDown), document.removeEventListener("keyup", this.handleKeyUp), this.isResizing = !1, this.activeHandle = null), this.editor.off("update", this.handleEditorUpdate.bind(this)), this.container.remove();
	}
	createContainer() {
		let e = document.createElement("div");
		return e.dataset.resizeContainer = "", e.dataset.node = this.node.type.name, e.style.display = this.node.type.isInline ? "inline-flex" : "flex", this.classNames.container && (e.className = this.classNames.container), e.appendChild(this.wrapper), e;
	}
	createWrapper() {
		let e = document.createElement("div");
		return e.style.position = "relative", e.style.display = "block", e.dataset.resizeWrapper = "", this.classNames.wrapper && (e.className = this.classNames.wrapper), e.appendChild(this.element), e;
	}
	createHandle(e) {
		let t = document.createElement("div");
		return t.dataset.resizeHandle = e, t.style.position = "absolute", this.classNames.handle && (t.className = this.classNames.handle), t;
	}
	positionHandle(e, t) {
		let n = t.includes("top"), r = t.includes("bottom"), i = t.includes("left"), a = t.includes("right");
		n && (e.style.top = "0"), r && (e.style.bottom = "0"), i && (e.style.left = "0"), a && (e.style.right = "0"), (t === "top" || t === "bottom") && (e.style.left = "0", e.style.right = "0"), (t === "left" || t === "right") && (e.style.top = "0", e.style.bottom = "0");
	}
	attachHandles() {
		this.directions.forEach((e) => {
			let t;
			t = this.createCustomHandle ? this.createCustomHandle(e) : this.createHandle(e), t instanceof HTMLElement || (console.warn(`[ResizableNodeView] createCustomHandle("${e}") did not return an HTMLElement. Falling back to default handle.`), t = this.createHandle(e)), this.createCustomHandle || this.positionHandle(t, e), t.addEventListener("mousedown", (t) => this.handleResizeStart(t, e)), t.addEventListener("touchstart", (t) => this.handleResizeStart(t, e)), this.handleMap.set(e, t), this.wrapper.appendChild(t);
		});
	}
	removeHandles() {
		this.handleMap.forEach((e) => e.remove()), this.handleMap.clear();
	}
	applyInitialSize() {
		let e = this.node.attrs.width, t = this.node.attrs.height;
		e ? (this.element.style.width = `${e}px`, this.initialWidth = e) : this.initialWidth = this.element.offsetWidth, t ? (this.element.style.height = `${t}px`, this.initialHeight = t) : this.initialHeight = this.element.offsetHeight, this.initialWidth > 0 && this.initialHeight > 0 && (this.aspectRatio = this.initialWidth / this.initialHeight);
	}
	handleResizeStart(e, t) {
		e.preventDefault(), e.stopPropagation(), this.isResizing = !0, this.activeHandle = t, om(e) ? (this.startX = e.touches[0].clientX, this.startY = e.touches[0].clientY) : (this.startX = e.clientX, this.startY = e.clientY), this.startWidth = this.element.offsetWidth, this.startHeight = this.element.offsetHeight, this.startWidth > 0 && this.startHeight > 0 && (this.aspectRatio = this.startWidth / this.startHeight), this.getPos(), this.container.dataset.resizeState = "true", this.classNames.resizing && this.container.classList.add(this.classNames.resizing), document.addEventListener("mousemove", this.handleMouseMove), document.addEventListener("touchmove", this.handleTouchMove), document.addEventListener("mouseup", this.handleMouseUp), document.addEventListener("keydown", this.handleKeyDown), document.addEventListener("keyup", this.handleKeyUp);
	}
	handleResize(e, t) {
		if (!this.activeHandle) return;
		let n = this.preserveAspectRatio || this.isShiftKeyPressed, { width: r, height: i } = this.calculateNewDimensions(this.activeHandle, e, t), a = this.applyConstraints(r, i, n);
		this.element.style.width = `${a.width}px`, this.element.style.height = `${a.height}px`, this.onResize && this.onResize(a.width, a.height);
	}
	calculateNewDimensions(e, t, n) {
		let r = this.startWidth, i = this.startHeight, a = e.includes("right"), o = e.includes("left"), s = e.includes("bottom"), c = e.includes("top");
		return a ? r = this.startWidth + t : o && (r = this.startWidth - t), s ? i = this.startHeight + n : c && (i = this.startHeight - n), (e === "right" || e === "left") && (r = this.startWidth + (a ? t : -t)), (e === "top" || e === "bottom") && (i = this.startHeight + (s ? n : -n)), this.preserveAspectRatio || this.isShiftKeyPressed ? this.applyAspectRatio(r, i, e) : {
			width: r,
			height: i
		};
	}
	applyConstraints(e, t, n) {
		if (!n) {
			let n = Math.max(this.minSize.width, e), r = Math.max(this.minSize.height, t);
			return this.maxSize?.width && (n = Math.min(this.maxSize.width, n)), this.maxSize?.height && (r = Math.min(this.maxSize.height, r)), {
				width: n,
				height: r
			};
		}
		let r = e, i = t;
		return r < this.minSize.width && (r = this.minSize.width, i = r / this.aspectRatio), i < this.minSize.height && (i = this.minSize.height, r = i * this.aspectRatio), this.maxSize?.width && r > this.maxSize.width && (r = this.maxSize.width, i = r / this.aspectRatio), this.maxSize?.height && i > this.maxSize.height && (i = this.maxSize.height, r = i * this.aspectRatio), {
			width: r,
			height: i
		};
	}
	applyAspectRatio(e, t, n) {
		return n === "left" || n === "right" ? {
			width: e,
			height: e / this.aspectRatio
		} : n === "top" || n === "bottom" ? {
			width: t * this.aspectRatio,
			height: t
		} : {
			width: e,
			height: e / this.aspectRatio
		};
	}
}, cm = sm, lm = class e extends mp {
	constructor(...e) {
		super(...e), this.type = "node";
	}
	static create(t = {}) {
		let n = typeof t == "function" ? t() : t;
		return new e(n);
	}
	configure(e) {
		return super.configure(e);
	}
	extend(e) {
		let t = typeof e == "function" ? e() : e;
		return super.extend(t);
	}
}, um = class {
	constructor(e, t, n) {
		this.isDragging = !1, this.component = e, this.editor = t.editor, this.options = {
			stopEvent: null,
			ignoreMutation: null,
			...n
		}, this.extension = t.extension, this.node = t.node, this.decorations = t.decorations, this.innerDecorations = t.innerDecorations, this.view = t.view, this.HTMLAttributes = t.HTMLAttributes, this.getPos = () => {
			try {
				return t.getPos();
			} catch {
				return;
			}
		}, this.mount();
	}
	mount() {}
	get dom() {
		return this.editor.view.dom;
	}
	get contentDOM() {
		return null;
	}
	onDragStart(e) {
		let { view: t } = this.editor, n = e.target, r = n.nodeType === 3 ? n.parentElement?.closest("[data-drag-handle]") : n.closest("[data-drag-handle]");
		if (!this.dom || this.contentDOM?.contains(n) || !r) return;
		let i = 0, a = 0;
		if (this.dom !== r) {
			let t = this.dom.getBoundingClientRect(), n = r.getBoundingClientRect(), o = e.offsetX ?? e.nativeEvent?.offsetX, s = e.offsetY ?? e.nativeEvent?.offsetY;
			i = n.x - t.x + o, a = n.y - t.y + s;
		}
		let o = this.dom.cloneNode(!0);
		try {
			let e = this.dom.getBoundingClientRect();
			o.style.width = `${Math.round(e.width)}px`, o.style.height = `${Math.round(e.height)}px`, o.style.boxSizing = "border-box", o.style.pointerEvents = "none";
		} catch {}
		let s = null;
		try {
			var c;
			s = document.createElement("div"), s.style.position = "absolute", s.style.top = "-9999px", s.style.left = "-9999px", s.style.pointerEvents = "none", s.appendChild(o), document.body.appendChild(s), (c = e.dataTransfer) == null || c.setDragImage(o, i, a);
		} finally {
			s && setTimeout(() => {
				try {
					s?.remove();
				} catch {}
			}, 0);
		}
		let l = this.getPos();
		if (typeof l != "number") return;
		let u = O.create(t.state.doc, l), d = t.state.tr.setSelection(u);
		t.dispatch(d);
	}
	stopEvent(e) {
		if (!this.dom) return !1;
		if (typeof this.options.stopEvent == "function") return this.options.stopEvent({ event: e });
		let t = e.target;
		if (!this.dom.contains(t) || this.contentDOM?.contains(t)) return !1;
		let n = e.type.startsWith("drag"), r = e.type === "dragover" || e.type === "dragenter", i = e.type === "drop";
		if (([
			"INPUT",
			"BUTTON",
			"SELECT",
			"TEXTAREA"
		].includes(t.tagName) || t.isContentEditable) && !i && !n) return !0;
		let { isEditable: a } = this.editor, { isDragging: o } = this, s = !!this.node.type.spec.draggable, c = O.isSelectable(this.node), l = e.type === "copy", u = e.type === "paste", d = e.type === "cut", f = e.type === "mousedown";
		if (!s && c && n && e.target === this.dom && e.preventDefault(), s && n && !o && e.target === this.dom) return e.preventDefault(), !1;
		if (s && a && !o && f) {
			let e = t.closest("[data-drag-handle]");
			e && (this.dom === e || this.dom.contains(e)) && (this.isDragging = !0, document.addEventListener("dragend", () => {
				this.isDragging = !1;
			}, { once: !0 }), document.addEventListener("drop", () => {
				this.isDragging = !1;
			}, { once: !0 }), document.addEventListener("mouseup", () => {
				this.isDragging = !1;
			}, { once: !0 }));
		}
		return !(o || r || i || l || u || d || f && c);
	}
	ignoreMutation(e) {
		return !this.dom || !this.contentDOM ? !0 : typeof this.options.ignoreMutation == "function" ? this.options.ignoreMutation({ mutation: e }) : this.node.isLeaf || this.node.isAtom ? !0 : e.type === "selection" || this.contentDOM.contains(e.target) && e.type === "childList" && (hl() || ml()) && this.editor.isFocused && [...Array.from(e.addedNodes), ...Array.from(e.removedNodes)].every((e) => e.isContentEditable) ? !1 : this.contentDOM === e.target && e.type === "attributes" || !this.contentDOM.contains(e.target);
	}
	updateAttributes(e) {
		this.editor.commands.command(({ tr: t }) => {
			let n = this.getPos();
			return typeof n == "number" && (t.setNodeMarkup(n, void 0, {
				...this.node.attrs,
				...e
			}), !0);
		});
	}
	deleteNode() {
		let e = this.getPos();
		if (typeof e != "number") return;
		let t = e + this.node.nodeSize;
		this.editor.commands.deleteRange({
			from: e,
			to: t
		});
	}
};
function dm(e) {
	return new gp({
		find: e.find,
		handler: ({ state: t, range: n, match: r, pasteEvent: i }) => {
			let a = M(e.getAttributes, void 0, r, i);
			if (a === !1 || a === null) return null;
			let { tr: o } = t, s = r[r.length - 1], c = r[0], l = n.to;
			if (s) {
				let i = c.search(/\S/), u = n.from + c.indexOf(s), d = u + s.length;
				if (zu(n.from, n.to, t.doc).filter((t) => t.mark.type.excluded.find((n) => n === e.type && n !== t.mark.type)).filter((e) => e.to > u).length) return null;
				d < n.to && o.delete(d, n.to), u > n.from && o.delete(n.from + i, u), l = n.from + i + s.length, o.addMark(n.from + i, l, e.type.create(a || {})), r.index !== void 0 && r.input !== void 0 && r.index + r[0].length >= r.input.length || o.removeStoredMark(e.type);
			}
		}
	});
}
function fm(e) {
	return new gp({
		find: e.find,
		handler({ match: t, chain: n, range: r, pasteEvent: i }) {
			let a = M(e.getAttributes, void 0, t, i), o = M(e.getContent, void 0, a);
			if (a === !1 || a === null) return null;
			let s = {
				type: e.type.name,
				attrs: a
			};
			o && (s.content = o), t.input && n().deleteRange(r).insertContentAt(r.from, s);
		}
	});
}
function pm(e) {
	return new gp({
		find: e.find,
		handler: ({ state: t, range: n, match: r }) => {
			let i = e.replace, a = n.from, o = n.to;
			if (r[1]) {
				let e = r[0].lastIndexOf(r[1]);
				i += r[0].slice(e + r[1].length), a += e;
				let t = a - o;
				t > 0 && (i = r[0].slice(e - t, e) + i, a = o);
			}
			t.tr.insertText(i, a, o);
		}
	});
}
var mm = class {
	constructor(e) {
		this.transaction = e, this.currentStep = this.transaction.steps.length;
	}
	map(e) {
		let t = !1;
		return {
			position: this.transaction.steps.slice(this.currentStep).reduce((e, n) => {
				let r = n.getMap().mapResult(e);
				return r.deleted && (t = !0), r.pos;
			}, e),
			deleted: t
		};
	}
}, hm = /* @__PURE__ */ e({
	CommandManager: () => Bc,
	DECORATION_MANAGER_PLUGIN_KEY: () => Gd,
	Decoration: () => Bp,
	DecorationManager: () => xf,
	Editor: () => _m,
	EditorContent: () => vm,
	Extendable: () => mp,
	Extension: () => P,
	Fragment: () => rm,
	InlineDecoration: () => Vp,
	InputRule: () => up,
	MappablePosition: () => md,
	Mark: () => hp,
	MarkView: () => lp,
	MarkViewContent: () => wm,
	Node: () => lm,
	NodeDecoration: () => Hp,
	NodePos: () => Lp,
	NodeView: () => um,
	NodeViewContent: () => ym,
	NodeViewWrapper: () => bm,
	PasteRule: () => gp,
	ResizableNodeView: () => sm,
	ResizableNodeview: () => cm,
	Tracker: () => mm,
	VueMarkView: () => Tm,
	VueMarkViewRenderer: () => Em,
	VueNodeViewRenderer: () => km,
	VueRenderer: () => Sm,
	VueWidgetRenderer: () => Fm,
	WidgetDecoration: () => Up,
	attrsEqual: () => Sf,
	callOrReturn: () => M,
	canInsertNode: () => Cf,
	combineTransactionSteps: () => iu,
	commands: () => Yd,
	createAtomBlockMarkdownSpec: () => Yf,
	createBlockMarkdownSpec: () => Xf,
	createChainableState: () => zc,
	createDocument: () => tu,
	createElement: () => am,
	createInlineMarkdownSpec: () => $f,
	createMappablePosition: () => gd,
	createNodeFromContent: () => Cl,
	createStyleTag: () => wf,
	createWidgetDecoration: () => Kp,
	decodeHtmlEntities: () => Df,
	defaultBlockAt: () => Dl,
	deleteProps: () => Kl,
	elementFromString: () => xl,
	encodeHtmlEntities: () => Of,
	escapeForRegEx: () => Tf,
	extensions: () => Pp,
	findChildren: () => au,
	findChildrenInRange: () => ou,
	findDuplicates: () => Cu,
	findParentNode: () => cu,
	findParentNodeClosestToPos: () => su,
	flattenExtensions: () => lu,
	fromString: () => vu,
	generateHTML: () => Du,
	generateJSON: () => Ou,
	generateText: () => Mu,
	getAttributes: () => Pu,
	getAttributesFromExtensions: () => mu,
	getChangedRanges: () => Lu,
	getDebugJSON: () => Ru,
	getExtensionField: () => j,
	getHTMLFromFragment: () => uu,
	getMarkAttributes: () => ru,
	getMarkRange: () => sl,
	getMarkType: () => cl,
	getMarksBetween: () => zu,
	getNodeAtPosition: () => Bu,
	getNodeAttributes: () => Nu,
	getNodeType: () => Jc,
	getPreviousBlockSibling: () => Vu,
	getRenderedAttributes: () => _u,
	getSchema: () => Eu,
	getSchemaByResolvedExtensions: () => Su,
	getSchemaTypeByName: () => Hu,
	getSchemaTypeNameByName: () => Gl,
	getSplittedAttributes: () => Uu,
	getStyleProperty: () => Ef,
	getText: () => Au,
	getTextBetween: () => ku,
	getTextContentFromNodes: () => Wu,
	getTextSerializersFromSchema: () => ju,
	getUpdatedPosition: () => hd,
	h: () => am,
	injectExtensionAttributesToParseRule: () => yu,
	inputRulesPlugin: () => pp,
	isActive: () => Ku,
	isAndroid: () => ml,
	isAtEndOfNode: () => qu,
	isAtStartOfNode: () => Ju,
	isEmptyObject: () => fu,
	isExtensionRulesEnabled: () => Yu,
	isFirefox: () => kf,
	isFunction: () => du,
	isList: () => Xu,
	isMacOS: () => Ll,
	isMarkActive: () => Gu,
	isNodeActive: () => Bl,
	isNodeEmpty: () => Zu,
	isNodeSelection: () => Qu,
	isNodeViewSelected: () => $u,
	isNumber: () => Af,
	isPlainObject: () => Mf,
	isProseMirrorAddMarkStep: () => td,
	isProseMirrorAddNodeMarkStep: () => nd,
	isProseMirrorAttrStep: () => rd,
	isProseMirrorCellSelection: () => id,
	isProseMirrorDocAttrStep: () => ad,
	isProseMirrorFragment: () => od,
	isProseMirrorNodeSelection: () => sd,
	isProseMirrorRemoveMarkStep: () => cd,
	isProseMirrorRemoveNodeMarkStep: () => ld,
	isProseMirrorReplaceAroundStep: () => ud,
	isProseMirrorReplaceStep: () => dd,
	isProseMirrorSlice: () => fd,
	isProseMirrorStep: () => ed,
	isProseMirrorStepResult: () => pd,
	isRegExp: () => rl,
	isSafari: () => gl,
	isString: () => Nf,
	isTextSelection: () => dl,
	isiOS: () => hl,
	liveWidgetKeys: () => bf,
	markInputRule: () => qp,
	markPasteRule: () => dm,
	markViewProps: () => Cm,
	markdown: () => ip,
	marksEqual: () => op,
	mergeAttributes: () => N,
	mergeDeep: () => sp,
	minMax: () => fl,
	nodeInputRule: () => Jp,
	nodePasteRule: () => fm,
	nodeViewProps: () => Dm,
	objectIncludes: () => il,
	parseAttributes: () => qf,
	parseIndentedBlocks: () => ep,
	pasteRulesPlugin: () => xp,
	posToDOMRect: () => _d,
	removeDuplicates: () => Fu,
	renderNestedMarkdownContent: () => rp,
	resolveExtensions: () => Tu,
	resolveFocusPosition: () => pl,
	rewriteUnknownContent: () => yd,
	selectionToInsertionEnd: () => Tl,
	serializeAttributes: () => Jf,
	sortExtensions: () => wu,
	splitExtensions: () => pu,
	textInputRule: () => Xp,
	textPasteRule: () => pm,
	textblockTypeInputRule: () => Yp,
	updateMarkViewAttributes: () => cp,
	useEditor: () => xm,
	wrappingInputRule: () => Zp
});
function gm(e) {
	return p((t, n) => ({
		get() {
			return t(), e;
		},
		set(t) {
			e = t, requestAnimationFrame(() => {
				requestAnimationFrame(() => {
					n();
				});
			});
		}
	}));
}
var _m = class extends zp {
	constructor(e = {}) {
		return super(e), this.contentComponent = null, this.appContext = null, this.reactiveState = gm(this.view.state), this.reactiveExtensionStorage = gm(this.extensionStorage), this.on("beforeTransaction", ({ nextState: e }) => {
			this.reactiveState.value = e, this.reactiveExtensionStorage.value = this.extensionStorage;
		}), s(this);
	}
	get state() {
		return this.reactiveState ? this.reactiveState.value : this.view.state;
	}
	get storage() {
		return this.reactiveExtensionStorage ? this.reactiveExtensionStorage.value : super.storage;
	}
	registerPlugin(e, t) {
		let n = super.registerPlugin(e, t);
		return this.reactiveState && (this.reactiveState.value = n), n;
	}
	unregisterPlugin(e) {
		let t = super.unregisterPlugin(e);
		return this.reactiveState && t && (this.reactiveState.value = t), t;
	}
}, vm = f({
	name: "EditorContent",
	props: { editor: {
		default: null,
		type: Object
	} },
	setup(e) {
		let t = h(), n = r();
		return a(() => {
			let r = e.editor;
			r && r.options.element && t.value && m(() => {
				if (!t.value || !r.view.dom?.parentNode) return;
				let e = i(t.value);
				t.value.append(...r.view.dom.parentNode.childNodes), r.contentComponent = n.ctx._, n && (r.appContext = {
					...n.appContext,
					provides: n.provides
				}), r.setOptions({ element: e }), r.createNodeViews();
			});
		}), u(() => {
			let t = e.editor;
			t && (t.contentComponent = null, t.appContext = null);
		}), { rootEl: t };
	},
	render() {
		return t("div", { ref: (e) => {
			this.rootEl = e;
		} });
	}
}), ym = f({
	name: "NodeViewContent",
	props: { as: {
		type: String,
		default: "div"
	} },
	inject: { nodeViewContentRef: { default: void 0 } },
	mounted() {
		let e = this.nodeViewContentRef;
		e && this.$el && e(this.$el);
	},
	beforeUnmount() {
		let e = this.nodeViewContentRef;
		e && e(null);
	},
	render() {
		return t(this.as, {
			style: { whiteSpace: "pre-wrap" },
			"data-node-view-content": ""
		});
	}
}), bm = f({
	name: "NodeViewWrapper",
	props: { as: {
		type: String,
		default: "div"
	} },
	inject: ["onDragStart", "decorationClasses"],
	render() {
		var e;
		return t(this.as, {
			class: this.decorationClasses,
			style: { whiteSpace: "normal" },
			"data-node-view-wrapper": "",
			onDragstart: this.onDragStart
		}, (e = this.$slots).default?.call(e));
	}
}), xm = (e = {}) => {
	let t = g();
	return o(() => {
		t.value = new _m(e);
	}), u(() => {
		var e;
		(e = t.value) == null || e.destroy();
	}), t;
}, Sm = class {
	constructor(e, { props: t = {}, editor: n }) {
		this.destroyed = !1, this.editor = n, this.component = s(e), this.el = document.createElement("div"), this.props = c(t), this.renderedComponent = this.renderComponent();
	}
	get element() {
		return this.renderedComponent.el;
	}
	get ref() {
		var e, t;
		return (e = this.renderedComponent.vNode) != null && (e = e.component) != null && e.exposed ? this.renderedComponent.vNode.component.exposed : (t = this.renderedComponent.vNode) == null || (t = t.component) == null ? void 0 : t.proxy;
	}
	renderComponent() {
		if (this.destroyed) return this.renderedComponent;
		let e = t(this.component, this.props);
		return this.editor.appContext && (e.appContext = this.editor.appContext), typeof document < "u" && this.el && _(e, this.el), {
			vNode: e,
			destroy: () => {
				this.el && _(null, this.el), this.el = null, e = null;
			},
			el: this.el ? this.el.firstElementChild : null
		};
	}
	updateProps(e = {}) {
		this.destroyed || (Object.entries(e).forEach(([e, t]) => {
			this.props[e] = t;
		}), this.renderComponent());
	}
	destroy() {
		this.destroyed || (this.destroyed = !0, this.renderedComponent.destroy());
	}
}, Cm = {
	editor: {
		type: Object,
		required: !0
	},
	mark: {
		type: Object,
		required: !0
	},
	extension: {
		type: Object,
		required: !0
	},
	inline: {
		type: Boolean,
		required: !0
	},
	view: {
		type: Object,
		required: !0
	},
	updateAttributes: {
		type: Function,
		required: !0
	},
	HTMLAttributes: {
		type: Object,
		required: !0
	}
}, wm = f({
	name: "MarkViewContent",
	props: { as: {
		type: String,
		default: "span"
	} },
	render() {
		return t(this.as, {
			style: { whiteSpace: "inherit" },
			"data-mark-view-content": ""
		});
	}
}), Tm = class extends lp {
	constructor(e, t, n) {
		super(e, t, n);
		let r = {
			...t,
			updateAttributes: this.updateAttributes.bind(this)
		}, i = f({
			extends: { ...e },
			props: Object.keys(r),
			template: this.component.template,
			setup: (t) => e.setup?.call(e, t, { expose: () => void 0 }),
			__scopeId: e.__scopeId,
			__cssModules: e.__cssModules,
			__name: e.__name,
			__file: e.__file
		});
		this.renderer = new Sm(i, {
			editor: this.editor,
			props: r
		});
	}
	get dom() {
		return this.renderer.element;
	}
	get contentDOM() {
		return this.dom.querySelector("[data-mark-view-content]");
	}
	updateAttributes(e) {
		let t = n(this.mark);
		super.updateAttributes(e, t);
	}
	destroy() {
		this.renderer.destroy();
	}
};
function Em(e, t = {}) {
	return (n) => n.editor.contentComponent ? new Tm(e, n, t) : {};
}
var Dm = {
	editor: {
		type: Object,
		required: !0
	},
	node: {
		type: Object,
		required: !0
	},
	decorations: {
		type: Object,
		required: !0
	},
	selected: {
		type: Boolean,
		required: !0
	},
	extension: {
		type: Object,
		required: !0
	},
	getPos: {
		type: Function,
		required: !0
	},
	updateAttributes: {
		type: Function,
		required: !0
	},
	deleteNode: {
		type: Function,
		required: !0
	},
	view: {
		type: Object,
		required: !0
	},
	innerDecorations: {
		type: Object,
		required: !0
	},
	HTMLAttributes: {
		type: Object,
		required: !0
	}
}, Om = class extends um {
	constructor(e, t, n) {
		super(e, t, n), this.cachedExtensionWithSyncedStorage = null, this.handlePositionUpdate = () => {
			let e = this.getPos();
			typeof e == "number" && e !== this.currentPos && (this.currentPos = e, this.renderer.updateProps({ getPos: () => this.getPos() }));
		}, this.options.trackNodeViewPosition && this.editor.on("update", this.handlePositionUpdate);
	}
	get extensionWithSyncedStorage() {
		if (!this.cachedExtensionWithSyncedStorage) {
			let e = this.editor, t = this.extension;
			this.cachedExtensionWithSyncedStorage = new Proxy(t, { get(n, r, i) {
				return r === "storage" ? e.storage[t.name] ?? {} : Reflect.get(n, r, i);
			} });
		}
		return this.cachedExtensionWithSyncedStorage;
	}
	mount() {
		let e = {
			editor: this.editor,
			node: this.node,
			decorations: this.decorations,
			innerDecorations: this.innerDecorations,
			view: this.view,
			selected: !1,
			extension: this.extensionWithSyncedStorage,
			HTMLAttributes: this.HTMLAttributes,
			getPos: () => this.getPos(),
			updateAttributes: (e = {}) => this.updateAttributes(e),
			deleteNode: () => this.deleteNode()
		}, t = e, n = this.onDragStart.bind(this);
		this.decorationClasses = h(this.getDecorationClasses());
		let r = f({
			extends: { ...this.component },
			props: Object.keys(e),
			template: this.component.template,
			setup: (e) => {
				var t;
				return l("onDragStart", n), l("decorationClasses", this.decorationClasses), l("nodeViewContentRef", (e) => {
					if (e && e !== this.contentDOMElement) {
						if (this.contentDOMElement) for (; this.contentDOMElement.firstChild;) e.appendChild(this.contentDOMElement.firstChild);
						this.contentDOMElement = e;
					}
				}), (t = this.component).setup?.call(t, e, { expose: () => void 0 });
			},
			__scopeId: this.component.__scopeId,
			__cssModules: this.component.__cssModules,
			__name: this.component.__name,
			__file: this.component.__file
		});
		this.handleSelectionUpdate = this.handleSelectionUpdate.bind(this), this.editor.on("selectionUpdate", this.handleSelectionUpdate), this.currentPos = this.getPos(), this.node.isLeaf || (this.contentDOMElement = this.options.contentDOMElementTag ? document.createElement(this.options.contentDOMElementTag) : document.createElement(this.node.isInline ? "span" : "div"), this.contentDOMElement.style.whiteSpace = "inherit", this.contentDOMElement.dataset.nodeViewContentVue = ""), this.renderer = new Sm(r, {
			editor: this.editor,
			props: t
		});
	}
	get dom() {
		if (!this.renderer.element || !this.renderer.element.hasAttribute("data-node-view-wrapper")) throw Error("Please use the NodeViewWrapper component for your node view.");
		return this.renderer.element;
	}
	get contentDOM() {
		return this.node.isLeaf ? null : this.contentDOMElement;
	}
	handleSelectionUpdate() {
		let e = this.getPos();
		if (typeof e == "number") {
			if ($u({
				selection: this.editor.state.selection,
				pos: e,
				nodeSize: this.node.nodeSize,
				selectedOnTextSelection: this.options.selectedOnTextSelection
			})) {
				if (this.renderer.props.selected) return;
				this.selectNode();
			} else {
				if (!this.renderer.props.selected) return;
				this.deselectNode();
			}
		}
	}
	update(e, t, n) {
		let r = (e) => {
			this.decorationClasses.value = this.getDecorationClasses(), this.renderer.updateProps(e);
		};
		if (typeof this.options.update == "function") {
			let i = this.node, a = this.decorations, o = this.innerDecorations;
			return this.node = e, this.decorations = t, this.innerDecorations = n, this.options.update({
				oldNode: i,
				oldDecorations: a,
				newNode: e,
				newDecorations: t,
				oldInnerDecorations: o,
				innerDecorations: n,
				updateProps: () => r({
					node: e,
					decorations: t,
					innerDecorations: n,
					extension: this.extensionWithSyncedStorage
				})
			});
		}
		if (e.type !== this.node.type) return !1;
		if (e === this.node) return this.node = e, this.decorations = t, this.innerDecorations = n, this.decorationClasses.value = this.getDecorationClasses(), !0;
		this.node = e, this.decorations = t, this.innerDecorations = n, this.currentPos = this.getPos();
		let i = {
			node: e,
			decorations: t,
			innerDecorations: n,
			extension: this.extensionWithSyncedStorage
		};
		return this.options.trackNodeViewPosition && (i.getPos = () => this.getPos()), r(i), !0;
	}
	selectNode() {
		this.renderer.updateProps({ selected: !0 }), this.renderer.element && this.renderer.element.classList.add("ProseMirror-selectednode");
	}
	deselectNode() {
		this.renderer.updateProps({ selected: !1 }), this.renderer.element && this.renderer.element.classList.remove("ProseMirror-selectednode");
	}
	getDecorationClasses() {
		return this.decorations.flatMap((e) => e.type.attrs.class).join(" ");
	}
	destroy() {
		this.renderer.destroy(), this.editor.off("selectionUpdate", this.handleSelectionUpdate), this.options.trackNodeViewPosition && this.editor.off("update", this.handlePositionUpdate), this.contentDOMElement = null;
	}
};
function km(e, t) {
	return (n) => n.editor.contentComponent ? new Om(typeof e == "function" && "__vccOpts" in e ? e.__vccOpts : e, n, t) : {};
}
function Am(e, t) {
	var n;
	let r = e;
	if (!r) return;
	(n = r.mixins) == null || n.forEach((e) => Am(e, t)), Am(r.extends, t);
	let { props: i } = r;
	Array.isArray(i) ? i.forEach((e) => t.add(d(e))) : i && Object.keys(i).forEach((e) => t.add(d(e)));
}
function jm(e, t) {
	let n = /* @__PURE__ */ new Set();
	Am(e, n);
	let r = {};
	for (let e of [
		"editor",
		"getPos",
		...Object.keys(t)
	]) n.has(d(e)) || (r[e] = null);
	return r;
}
function Mm(e, t) {
	return Array.isArray(e) ? [...e, ...Object.keys(t)] : {
		...e,
		...t
	};
}
function Nm(e, t) {
	let n = (t, n) => e(t, n);
	return n.props = Mm(e.props, jm(e, t)), n.emits = e.emits, n.inheritAttrs = e.inheritAttrs, n.displayName = e.displayName ?? e.name, n;
}
var Pm = Symbol("tiptapVueWidgetCache");
function Fm(e, t) {
	let { editor: n, props: r = {} } = t, i = Im(e) ? Nm(e, r) : Lm(e, r);
	return Kp({
		...t,
		props: r,
		cacheKey: Pm,
		context: (e) => ({
			editor: s(n),
			getPos: e
		}),
		create: (e) => new Sm(i, {
			editor: n,
			props: e
		}),
		materialize: (e) => e.element
	});
}
function Im(e) {
	return typeof e == "function";
}
function Lm(e, t) {
	return f({
		extends: { ...e },
		props: jm(e, t),
		template: e.template,
		setup: (t, n) => e.setup?.call(e, t, n),
		__scopeId: e.__scopeId,
		__cssModules: e.__cssModules,
		__name: e.__name,
		__file: e.__file
	});
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@tiptap+core@3.31.3+ef29727eaaf819d3/node_modules/@tiptap/core/dist/jsx-runtime/jsx-runtime.js
var Rm = /* @__PURE__ */ new WeakSet(), zm = /* @__PURE__ */ new WeakSet();
function Bm(e) {
	let t = e;
	return Rm.add(t), t;
}
function Vm(e) {
	return Array.isArray(e) && Rm.has(e);
}
function Hm(e) {
	return e.flatMap((e) => e == null ? [] : Array.isArray(e) && zm.has(e) && !Vm(e) ? Hm(e) : [e]);
}
function Um(e, t) {
	if (e === "slot") return 0;
	if (e instanceof Function) {
		let n = e(t);
		return Array.isArray(n) && !Vm(n) && !zm.has(n) ? Bm(n) : n;
	}
	let { children: n, ...r } = t ?? {};
	if (e === "svg") throw Error("SVG elements are not supported in the JSX syntax, use the array syntax instead");
	if (Array.isArray(n)) {
		if (Vm(n)) return Bm([
			e,
			r,
			n
		]);
		if (n.length === 0) return Bm([e, r]);
		let t = Hm(n);
		return t.length === 0 ? Bm([e, r]) : Bm([
			e,
			r,
			...t
		]);
	}
	return Bm(n == null ? [e, r] : [
		e,
		r,
		n
	]);
}
var Wm = (e, t) => Um(e, t), Gm = (e, t) => {
	let { state: n } = e, { selection: r } = n;
	if (!r.empty) return !1;
	let { $from: i } = r;
	if (i.parentOffset !== 0) return !1;
	let a = i.depth - 1;
	if (a < 0) return !1;
	let o = i.node(a), s = i.index(a);
	if (s === 0) return !1;
	if (o.type === t) return e.commands.lift(t.name);
	let c = o.child(s - 1);
	if (c.type !== t || !c.lastChild?.isTextblock) return !1;
	let l = i.before() - 1 - 1;
	return e.commands.command(({ tr: e, dispatch: t }) => {
		if (!t) return !0;
		let n = i.parent.content, r = new S(n, 0, 0);
		return e.replace(l, i.after(), r), e.setSelection(D.create(e.doc, l + n.size)), e.scrollIntoView(), t(e), !0;
	});
}, Km = /^\s*>\s$/, qm = lm.create({
	name: "blockquote",
	addOptions() {
		return { HTMLAttributes: {} };
	},
	content: "block+",
	group: "block",
	defining: !0,
	parseHTML() {
		return [{ tag: "blockquote" }];
	},
	renderHTML({ HTMLAttributes: e }) {
		return /* @__PURE__ */ Wm("blockquote", {
			...N(this.options.HTMLAttributes, e),
			children: /* @__PURE__ */ Wm("slot", {})
		});
	},
	parseMarkdown: (e, t) => {
		let n = t.parseBlockChildren ?? t.parseChildren;
		return t.createNode("blockquote", void 0, n(e.tokens || []));
	},
	renderMarkdown: (e, t) => {
		if (!e.content) return "";
		let n = [];
		return e.content.forEach((e, r) => {
			let i = (t.renderChild?.call(t, e, r) ?? t.renderChildren([e])).split("\n").map((e) => e.trim() === "" ? ">" : `> ${e}`);
			n.push(i.join("\n"));
		}), n.join("\n>\n");
	},
	addCommands() {
		return {
			setBlockquote: () => ({ commands: e }) => e.wrapIn(this.name),
			toggleBlockquote: () => ({ commands: e }) => e.toggleWrap(this.name),
			unsetBlockquote: () => ({ commands: e }) => e.lift(this.name)
		};
	},
	addKeyboardShortcuts() {
		return {
			"Mod-Shift-b": () => this.editor.commands.toggleBlockquote(),
			Backspace: () => Gm(this.editor, this.type)
		};
	},
	addInputRules() {
		return [Zp({
			find: Km,
			type: this.type
		})];
	}
}), Jm = /(?:^|\s)(\*\*(?!\s+\*\*)((?:[^*]+))\*\*(?!\s+\*\*))$/, Ym = /(?:^|\s)(\*\*(?!\s+\*\*)((?:[^*]+))\*\*(?!\s+\*\*))/g, Xm = /(?:^|\s)(__(?!\s+__)((?:[^_]+))__(?!\s+__))$/, Zm = /(?:^|\s)(__(?!\s+__)((?:[^_]+))__(?!\s+__))/g, Qm = hp.create({
	name: "bold",
	addOptions() {
		return { HTMLAttributes: {} };
	},
	parseHTML() {
		return [
			{ tag: "strong" },
			{
				tag: "b",
				getAttrs: (e) => e.style.fontWeight !== "normal" && null
			},
			{
				style: "font-weight=400",
				clearMark: (e) => e.type.name === this.name
			},
			{
				style: "font-weight",
				getAttrs: (e) => /^(bold(er)?|[5-9]\d{2,})$/.test(e) && null
			}
		];
	},
	renderHTML({ HTMLAttributes: e }) {
		return /* @__PURE__ */ Wm("strong", {
			...N(this.options.HTMLAttributes, e),
			children: /* @__PURE__ */ Wm("slot", {})
		});
	},
	markdownTokenName: "strong",
	parseMarkdown: (e, t) => t.applyMark("bold", t.parseInline(e.tokens || [])),
	markdownOptions: { htmlReopen: {
		open: "<strong>",
		close: "</strong>"
	} },
	renderMarkdown: (e, t) => `**${t.renderChildren(e)}**`,
	addCommands() {
		return {
			setBold: () => ({ commands: e }) => e.setMark(this.name),
			toggleBold: () => ({ commands: e }) => e.toggleMark(this.name),
			unsetBold: () => ({ commands: e }) => e.unsetMark(this.name)
		};
	},
	addKeyboardShortcuts() {
		return {
			"Mod-b": () => this.editor.commands.toggleBold(),
			"Mod-B": () => this.editor.commands.toggleBold()
		};
	},
	addInputRules() {
		return [qp({
			find: Jm,
			type: this.type
		}), qp({
			find: Xm,
			type: this.type
		})];
	},
	addPasteRules() {
		return [dm({
			find: Ym,
			type: this.type
		}), dm({
			find: Zm,
			type: this.type
		})];
	}
}), $m = (e) => {
	let t = /`([^`]+)`(?!`)$/.exec(e);
	return !t || t.index > 0 && e[t.index - 1] === "`" ? null : {
		index: t.index,
		text: t[0],
		replaceWith: t[1]
	};
}, eh = (e) => {
	let t = /`([^`]+)`(?!`)/g, n = [], r;
	for (; (r = t.exec(e)) !== null;) r.index > 0 && e[r.index - 1] === "`" || n.push({
		index: r.index,
		text: r[0],
		replaceWith: r[1]
	});
	return n;
}, th = hp.create({
	name: "code",
	addOptions() {
		return { HTMLAttributes: {} };
	},
	excludes: "_",
	code: !0,
	exitable: !0,
	parseHTML() {
		return [{ tag: "code" }];
	},
	renderHTML({ HTMLAttributes: e }) {
		return [
			"code",
			N(this.options.HTMLAttributes, e),
			0
		];
	},
	markdownTokenName: "codespan",
	parseMarkdown: (e, t) => t.applyMark("code", [{
		type: "text",
		text: e.text || ""
	}]),
	renderMarkdown: (e, t) => e.content ? `\`${t.renderChildren(e.content)}\`` : "",
	addCommands() {
		return {
			setCode: () => ({ commands: e }) => e.setMark(this.name),
			toggleCode: () => ({ commands: e }) => e.toggleMark(this.name),
			unsetCode: () => ({ commands: e }) => e.unsetMark(this.name)
		};
	},
	addKeyboardShortcuts() {
		return { "Mod-e": () => this.editor.commands.toggleCode() };
	},
	addInputRules() {
		return [qp({
			find: $m,
			type: this.type
		})];
	},
	addPasteRules() {
		return [dm({
			find: eh,
			type: this.type
		})];
	}
}), nh = 4, rh = /^```([a-z]+)?[\s\n]$/, ih = /^~~~([a-z]+)?[\s\n]$/, ah = lm.create({
	name: "codeBlock",
	addOptions() {
		return {
			languageClassPrefix: "language-",
			exitOnTripleEnter: !0,
			exitOnArrowDown: !0,
			exitOnArrowUp: !0,
			defaultLanguage: null,
			enableTabIndentation: !1,
			tabSize: nh,
			HTMLAttributes: {}
		};
	},
	content: "text*",
	marks: "",
	group: "block",
	code: !0,
	defining: !0,
	addAttributes() {
		return { language: {
			default: this.options.defaultLanguage,
			parseHTML: (e) => {
				let { languageClassPrefix: t } = this.options;
				return t && [...e.firstElementChild?.classList || []].filter((e) => e.startsWith(t)).map((e) => e.replace(t, ""))[0] || null;
			},
			rendered: !1
		} };
	},
	parseHTML() {
		return [{
			tag: "pre",
			preserveWhitespace: "full"
		}];
	},
	renderHTML({ node: e, HTMLAttributes: t }) {
		return [
			"pre",
			N(this.options.HTMLAttributes, t),
			[
				"code",
				{ class: e.attrs.language ? this.options.languageClassPrefix + e.attrs.language : null },
				0
			]
		];
	},
	markdownTokenName: "code",
	parseMarkdown: (e, t) => e.raw?.startsWith("```") === !1 && e.raw?.startsWith("~~~") === !1 && e.codeBlockStyle !== "indented" ? [] : t.createNode("codeBlock", { language: e.lang || null }, e.text ? [t.createTextNode(e.text)] : []),
	renderMarkdown: (e, t) => {
		let n = "", r = e.attrs?.language || "";
		return n = e.content ? [
			`\`\`\`${r}`,
			t.renderChildren(e.content),
			"```"
		].join("\n") : `\`\`\`${r}\n\n\`\`\``, n;
	},
	addCommands() {
		return {
			setCodeBlock: (e) => ({ commands: t }) => t.setNode(this.name, e),
			toggleCodeBlock: (e) => ({ commands: t }) => t.toggleNode(this.name, "paragraph", e)
		};
	},
	addKeyboardShortcuts() {
		return {
			"Mod-Alt-c": () => this.editor.commands.toggleCodeBlock(),
			Backspace: () => {
				let { empty: e, $anchor: t } = this.editor.state.selection, n = t.pos === 1;
				return !e || t.parent.type.name !== this.name ? !1 : n || !t.parent.textContent.length ? this.editor.commands.clearNodes() : !1;
			},
			Tab: ({ editor: e }) => {
				if (!this.options.enableTabIndentation) return !1;
				let t = this.options.tabSize ?? nh, { state: n } = e, { selection: r } = n, { $from: i, empty: a } = r;
				if (i.parent.type !== this.type) return !1;
				let o = " ".repeat(t);
				return a ? e.commands.insertContent(o) : e.commands.command(({ tr: e }) => {
					let { from: t, to: i } = r, a = n.doc.textBetween(t, i, "\n", "\n").split("\n").map((e) => o + e).join("\n");
					return e.replaceWith(t, i, n.schema.text(a)), !0;
				});
			},
			"Shift-Tab": ({ editor: e }) => {
				if (!this.options.enableTabIndentation) return !1;
				let t = this.options.tabSize ?? nh, { state: n } = e, { selection: r } = n, { $from: i, empty: a } = r;
				return i.parent.type === this.type ? a ? e.commands.command(({ tr: e }) => {
					let { pos: r } = i, a = i.start(), o = i.end(), s = n.doc.textBetween(a, o, "\n", "\n").split("\n"), c = 0, l = 0, u = r - a;
					for (let e = 0; e < s.length; e += 1) {
						if (l + s[e].length >= u) {
							c = e;
							break;
						}
						l += s[e].length + 1;
					}
					let d = s[c].match(/^ */)?.[0] || "", f = Math.min(d.length, t);
					if (f === 0) return !0;
					let p = a;
					for (let e = 0; e < c; e += 1) p += s[e].length + 1;
					return e.delete(p, p + f), r - p <= f && e.setSelection(D.create(e.doc, p)), !0;
				}) : e.commands.command(({ tr: e }) => {
					let { from: i, to: a } = r, o = n.doc.textBetween(i, a, "\n", "\n").split("\n").map((e) => {
						let n = e.match(/^ */)?.[0] || "", r = Math.min(n.length, t);
						return e.slice(r);
					}).join("\n");
					return e.replaceWith(i, a, n.schema.text(o)), !0;
				}) : !1;
			},
			Enter: ({ editor: e }) => {
				if (!this.options.exitOnTripleEnter) return !1;
				let { state: t } = e, { selection: n } = t, { $from: r, empty: i } = n;
				if (!i || r.parent.type !== this.type) return !1;
				let a = r.parentOffset === r.parent.nodeSize - 2, o = r.parent.textContent.endsWith("\n\n");
				return !a || !o ? !1 : e.chain().command(({ tr: e }) => (e.delete(r.pos - 2, r.pos), !0)).exitCode().run();
			},
			ArrowUp: ({ editor: e }) => {
				if (!this.options.exitOnArrowUp) return !1;
				let { state: t } = e, { selection: n } = t, { $from: r, empty: i } = n;
				if (!i || r.parent.type !== this.type || r.parentOffset !== 0) return !1;
				let a = r.before();
				return a > 0 ? !1 : e.commands.insertDefaultBlock({ pos: a });
			},
			ArrowDown: ({ editor: e }) => {
				if (!this.options.exitOnArrowDown) return !1;
				let { state: t } = e, { selection: n, doc: r } = t, { $from: i, empty: a } = n;
				if (!a || i.parent.type !== this.type || i.parentOffset !== i.parent.nodeSize - 2) return !1;
				let o = i.after();
				return o === void 0 ? !1 : r.nodeAt(o) ? e.commands.command(({ tr: e }) => (e.setSelection(E.near(r.resolve(o))), !0)) : e.commands.exitCode();
			}
		};
	},
	addInputRules() {
		return [Yp({
			find: rh,
			type: this.type,
			getAttributes: (e) => ({ language: e[1] })
		}), Yp({
			find: ih,
			type: this.type,
			getAttributes: (e) => ({ language: e[1] })
		})];
	},
	addProseMirrorPlugins() {
		return [new k({
			key: new ir("codeBlockVSCodeHandler"),
			props: { handlePaste: (e, t) => {
				if (!t.clipboardData || this.editor.isActive(this.type.name)) return !1;
				let n = t.clipboardData.getData("text/plain"), r = t.clipboardData.getData("vscode-editor-data"), i = (r ? JSON.parse(r) : void 0)?.mode;
				if (!n || !i) return !1;
				let { tr: a, schema: o } = e.state, s = o.text(n.replace(/\r\n?/g, "\n"));
				return a.replaceSelectionWith(this.type.create({ language: i }, s)), a.selection.$from.parent.type !== this.type && a.setSelection(D.near(a.doc.resolve(Math.max(0, a.selection.from - 2)))), a.setMeta("paste", !0), e.dispatch(a), !0;
			} }
		})];
	}
}), oh = lm.create({
	name: "doc",
	topNode: !0,
	content: "block+",
	renderMarkdown: (e, t) => e.content ? t.renderChildren(e.content, "\n\n") : ""
}), sh = lm.create({
	name: "hardBreak",
	markdownTokenName: "br",
	addOptions() {
		return {
			keepMarks: !0,
			HTMLAttributes: {}
		};
	},
	inline: !0,
	group: "inline",
	selectable: !1,
	linebreakReplacement: !0,
	parseHTML() {
		return [{ tag: "br" }];
	},
	renderHTML({ HTMLAttributes: e }) {
		return ["br", N(this.options.HTMLAttributes, e)];
	},
	renderText() {
		return "\n";
	},
	renderMarkdown: () => "  \n",
	parseMarkdown: () => ({ type: "hardBreak" }),
	addCommands() {
		return { setHardBreak: () => ({ commands: e, chain: t, state: n, editor: r }) => e.first([() => e.exitCode(), () => e.command(() => {
			let { selection: e, storedMarks: i } = n;
			if (e.$from.parent.type.spec.isolating) return !1;
			let { keepMarks: a } = this.options, { splittableMarks: o } = r.extensionManager, s = i || e.$to.parentOffset && e.$from.marks();
			return t().insertContent({ type: this.name }).command(({ tr: e, dispatch: t }) => {
				if (t && s && a) {
					let t = s.filter((e) => o.includes(e.type.name));
					e.ensureMarks(t);
				}
				return !0;
			}).scrollIntoView().run();
		})]) };
	},
	addKeyboardShortcuts() {
		return {
			"Mod-Enter": () => this.editor.commands.setHardBreak(),
			"Shift-Enter": () => this.editor.commands.setHardBreak()
		};
	}
}), ch = lm.create({
	name: "heading",
	addOptions() {
		return {
			levels: [
				1,
				2,
				3,
				4,
				5,
				6
			],
			HTMLAttributes: {}
		};
	},
	content: "inline*",
	group: "block",
	defining: !0,
	addAttributes() {
		return { level: {
			default: 1,
			rendered: !1
		} };
	},
	parseHTML() {
		return this.options.levels.map((e) => ({
			tag: `h${e}`,
			attrs: { level: e }
		}));
	},
	renderHTML({ node: e, HTMLAttributes: t }) {
		return [
			`h${this.options.levels.includes(e.attrs.level) ? e.attrs.level : this.options.levels[0]}`,
			N(this.options.HTMLAttributes, t),
			0
		];
	},
	parseMarkdown: (e, t) => t.createNode("heading", { level: e.depth || 1 }, t.parseInline(e.tokens || [])),
	renderMarkdown: (e, t) => {
		let n = e.attrs?.level ? parseInt(e.attrs.level, 10) : 1, r = "#".repeat(n);
		return e.content ? `${r} ${t.renderChildren(e.content)}` : "";
	},
	addCommands() {
		return {
			setHeading: (e) => ({ commands: t }) => this.options.levels.includes(e.level) ? t.setNode(this.name, e) : !1,
			toggleHeading: (e) => ({ commands: t }) => this.options.levels.includes(e.level) ? t.toggleNode(this.name, "paragraph", e) : !1
		};
	},
	addKeyboardShortcuts() {
		return this.options.levels.reduce((e, t) => ({
			...e,
			[`Mod-Alt-${t}`]: () => this.editor.commands.toggleHeading({ level: t })
		}), {});
	},
	addInputRules() {
		return this.options.levels.map((e) => Yp({
			find: RegExp(`^(#{${Math.min(...this.options.levels)},${e}})\\s$`),
			type: this.type,
			getAttributes: { level: e }
		}));
	}
}), lh = lm.create({
	name: "horizontalRule",
	addOptions() {
		return {
			HTMLAttributes: {},
			nextNodeType: "paragraph"
		};
	},
	group: "block",
	parseHTML() {
		return [{ tag: "hr" }];
	},
	renderHTML({ HTMLAttributes: e }) {
		return ["hr", N(this.options.HTMLAttributes, e)];
	},
	markdownTokenName: "hr",
	parseMarkdown: (e, t) => t.createNode("horizontalRule"),
	renderMarkdown: () => "---",
	addCommands() {
		return { setHorizontalRule: () => ({ chain: e, state: t }) => {
			if (!Cf(t, t.schema.nodes[this.name])) return !1;
			let { selection: n } = t, { $to: r } = n, i = e();
			return Qu(n) ? i.insertContentAt(r.pos, { type: this.name }) : i.insertContent({ type: this.name }), i.command(({ state: e, tr: t, dispatch: n }) => {
				if (n) {
					let { $to: n } = t.selection, r = n.end();
					if (n.nodeAfter) n.nodeAfter.isTextblock ? t.setSelection(D.create(t.doc, n.pos + 1)) : n.nodeAfter.isBlock ? t.setSelection(O.create(t.doc, n.pos)) : t.setSelection(D.create(t.doc, n.pos));
					else {
						let i = (e.schema.nodes[this.options.nextNodeType] || n.parent.type.contentMatch.defaultType)?.create();
						i && (t.insert(r, i), t.setSelection(D.create(t.doc, r + 1)));
					}
					t.scrollIntoView();
				}
				return !0;
			}).run();
		} };
	},
	addInputRules() {
		return [Jp({
			find: /^(?:---|—-|___\s|\*\*\*\s)$/,
			type: this.type
		})];
	}
}), uh = /(?:^|\s)(\*(?!\s+\*)((?:[^*]+))\*(?!\s+\*))$/, dh = /(?:^|\s)(\*(?!\s+\*)((?:[^*]+))\*(?!\s+\*))/g, fh = /(?:^|\s)(_(?!\s+_)((?:[^_]+))_(?!\s+_))$/, ph = /(?:^|\s)(_(?!\s+_)((?:[^_]+))_(?!\s+_))/g, mh = hp.create({
	name: "italic",
	addOptions() {
		return { HTMLAttributes: {} };
	},
	parseHTML() {
		return [
			{ tag: "em" },
			{
				tag: "i",
				getAttrs: (e) => e.style.fontStyle !== "normal" && null
			},
			{
				style: "font-style=normal",
				clearMark: (e) => e.type.name === this.name
			},
			{ style: "font-style=italic" }
		];
	},
	renderHTML({ HTMLAttributes: e }) {
		return [
			"em",
			N(this.options.HTMLAttributes, e),
			0
		];
	},
	addCommands() {
		return {
			setItalic: () => ({ commands: e }) => e.setMark(this.name),
			toggleItalic: () => ({ commands: e }) => e.toggleMark(this.name),
			unsetItalic: () => ({ commands: e }) => e.unsetMark(this.name)
		};
	},
	markdownTokenName: "em",
	parseMarkdown: (e, t) => t.applyMark("italic", t.parseInline(e.tokens || [])),
	markdownOptions: { htmlReopen: {
		open: "<em>",
		close: "</em>"
	} },
	renderMarkdown: (e, t) => `*${t.renderChildren(e)}*`,
	addKeyboardShortcuts() {
		return {
			"Mod-i": () => this.editor.commands.toggleItalic(),
			"Mod-I": () => this.editor.commands.toggleItalic()
		};
	},
	addInputRules() {
		return [qp({
			find: uh,
			type: this.type
		}), qp({
			find: fh,
			type: this.type
		})];
	},
	addPasteRules() {
		return [dm({
			find: dh,
			type: this.type
		}), dm({
			find: ph,
			type: this.type
		})];
	}
}), hh = "aaa1rp3bb0ott3vie4c1le2ogado5udhabi7c0ademy5centure6ountant0s9o1tor4d0s1ult4e0g1ro2tna4f0l1rica5g0akhan5ency5i0g1rbus3force5tel5kdn3l0ibaba4pay4lfinanz6state5y2sace3tom5m0azon4ericanexpress7family11x2fam3ica3sterdam8nalytics7droid5quan4z2o0l2partments8p0le4q0uarelle8r0ab1mco4chi3my2pa2t0e3s0da2ia2sociates9t0hleta5torney7u0ction5di0ble3o3spost5thor3o0s4w0s2x0a2z0ure5ba0by2idu3namex4d1k2r0celona5laycard4s5efoot5gains6seball5ketball8uhaus5yern5b0c1t1va3cg1n2d1e0ats2uty4er2rlin4st0buy5t2f1g1h0arti5i0ble3d1ke2ng0o3o1z2j1lack0friday9ockbuster8g1omberg7ue3m0s1w2n0pparibas9o0ats3ehringer8fa2m1nd2o0k0ing5sch2tik2on4t1utique6x2r0adesco6idgestone9oadway5ker3ther5ussels7s1t1uild0ers6siness6y1zz3v1w1y1z0h3ca0b1fe2l0l1vinklein9m0era3p2non3petown5ital0one8r0avan4ds2e0er0s4s2sa1e1h1ino4t0ering5holic7ba1n1re3c1d1enter4o1rn3f0a1d2g1h0anel2nel4rity4se2t2eap3intai5ristmas6ome4urch5i0priani6rcle4sco3tadel4i0c2y3k1l0aims4eaning6ick2nic1que6othing5ud3ub0med6m1n1o0ach3des3ffee4llege4ogne5m0mbank4unity6pany2re3uter5sec4ndos3struction8ulting7tact3ractors9oking4l1p2rsica5untry4pon0s4rses6pa2r0edit0card4union9icket5own3s1uise0s6u0isinella9v1w1x1y0mru3ou3z2dad1nce3ta1e1ing3sun4y2clk3ds2e0al0er2s3gree4livery5l1oitte5ta3mocrat6ntal2ist5si0gn4v2hl2iamonds6et2gital5rect0ory7scount3ver5h2y2j1k1m1np2o0cs1tor4g1mains5t1wnload7rive4tv2ubai3pont4rban5vag2r2z2earth3t2c0o2deka3u0cation8e1g1mail3erck5nergy4gineer0ing9terprises10pson4quipment8r0icsson6ni3s0q1tate5t1u0rovision8s2vents5xchange6pert3osed4ress5traspace10fage2il1rwinds6th3mily4n0s2rm0ers5shion4t3edex3edback6rrari3ero6i0delity5o2lm2nal1nce1ial7re0stone6mdale6sh0ing5t0ness6j1k1lickr3ghts4r2orist4wers5y2m1o0o0d1tball6rd1ex2sale4um3undation8x2r0ee1senius7l1ogans4ntier7tr2ujitsu5n0d2rniture7tbol5yi3ga0l0lery3o1up4me0s3p1rden4y2b0iz3d0n2e0a1nt0ing5orge5f1g0ee3h1i0ft0s3ves2ing5l0ass3e1obal2o4m0ail3bh2o1x2n1odaddy5ld0point6f2odyear5g0le4p1t1v2p1q1r0ainger5phics5tis4een3ipe3ocery4up4s1t1u0cci3ge2ide2tars5ru3w1y2hair2mburg5ngout5us3bo2dfc0bank7ealth0care8lp1sinki6re1mes5iphop4samitsu7tachi5v2k0t2m1n1ockey4ldings5iday5medepot5goods5s0ense7nda3rse3spital5t0ing5t0els3mail5use3w2r1sbc3t1u0ghes5yatt3undai7ibm2cbc2e1u2d1e0ee3fm2kano4l1m0amat4db2mo0bilien9n0c1dustries8finiti5o2g1k1stitute6urance4e4t0ernational10uit4vestments10o1piranga7q1r0ish4s0maili5t0anbul7t0au2v3jaguar4va3cb2e0ep2tzt3welry6io2ll2m0p2nj2o0bs1urg4t1y2p0morgan6rs3uegos4niper7kaufen5ddi3e0rryhotels6properties14fh2g1h1i0a1ds2m1ndle4tchen5wi3m1n1oeln3matsu5sher5p0mg2n2r0d1ed3uokgroup8w1y0oto4z2la0caixa5mborghini8er3nd0rover6xess5salle5t0ino3robe5w0yer5b1c1ds2ease3clerc5frak4gal2o2xus4gbt3i0dl2fe0insurance9style7ghting6ke2lly3mited4o2ncoln4k2ve1ing5k1lc1p2oan0s3cker3us3l1ndon4tte1o3ve3pl0financial11r1s1t0d0a3u0ndbeck6xe1ury5v1y2ma0drid4if1son4keup4n0agement7go3p1rket0ing3s4riott5shalls7ttel5ba2c0kinsey7d1e0d0ia3et2lbourne7me1orial6n0u2rck0msd7g1h1iami3crosoft7l1ni1t2t0subishi9k1l0b1s2m0a2n1o0bi0le4da2e1i1m1nash3ey2ster5rmon3tgage6scow4to0rcycles9v0ie4p1q1r1s0d2t0n1r2u0seum3ic4v1w1x1y1z2na0b1goya4me2vy3ba2c1e0c1t0bank4flix4work5ustar5w0s2xt0direct7us4f0l2g0o2hk2i0co2ke1on3nja3ssan1y5l1o0kia3rton4w0ruz3tv4p1r0a1w2tt2u1yc2z2obi1server7ffice5kinawa6layan0group9lo3m0ega4ne1g1l0ine5oo2pen3racle3nge4g0anic5igins6saka4tsuka4t2vh3pa0ge2nasonic7ris2s1tners4s1y3y2ccw3e0t2f0izer5g1h0armacy6d1ilips5one2to0graphy6s4ysio5ics1tet2ures6d1n0g1k2oneer5zza4k1l0ace2y0station9umbing5s3m1n0c2ohl2ker3litie5rn2st3r0axi3ess3ime3o0d0uctions8f1gressive8mo2perties3y5tection8u0dential9s1t1ub2w0c2y2qa1pon3uebec3st5racing4dio4e0ad1lestate6tor2y4cipes5d0umbrella9hab3ise0n3t2liance6n0t0als5pair3ort3ublican8st0aurant8view0s5xroth6ich0ardli6oh3l1o1p2o0cks3deo3gers4om3s0vp3u0gby3hr2n2w0e2yukyu6sa0arland6fe0ty4kura4le1on3msclub4ung5ndvik0coromant12ofi4p1rl2s1ve2xo3b0i1s2c0b1haeffler7midt4olarships8ol3ule3warz5ience5ot3d1e0arch3t2cure1ity6ek2lect4ner3rvices6ven3w1x0y3fr2g1h0angrila6rp3ell3ia1ksha5oes2p0ping5uji3w3i0lk2na1gles5te3j1k0i0n2y0pe4l0ing4m0art3ile4n0cf3o0ccer3ial4ftbank4ware6hu2lar2utions7ng1y2y2pa0ce3ort2t3r0l2s1t0ada2ples4r1tebank4farm7c0group6ockholm6rage3e3ream4udio2y3yle4u0cks3pplies3y2ort5rf1gery5zuki5v1watch4iss4x1y0dney4stems6z2tab1ipei4lk2obao4rget4tamotors6r2too4x0i3c0i2d0k2eam2ch0nology8l1masek5nnis4va3f1g1h0d1eater2re6iaa2ckets5enda4ps2res2ol4j0maxx4x2k0maxx5l1m0all4n1o0day3kyo3ols3p1ray3shiba5tal3urs3wn2yota3s3r0ade1ing4ining5vel0ers0insurance16ust3v2t1ube2i1nes3shu4v0s2w1z2ua1bank3s2g1k1nicom3versity8o2ol2ps2s1y1z2va0cations7na1guard7c1e0gas3ntures6risign5mögensberater2ung14sicherung10t2g1i0ajes4deo3g1king4llas4n1p1rgin4sa1ion4va1o3laanderen9n1odka3lvo3te1ing3o2yage5u2wales2mart4ter4ng0gou5tch0es6eather0channel12bcam3er2site5d0ding5ibo2r3f1hoswho6ien2ki2lliamhill9n0dows4e1ners6me2oodside6rk0s2ld3w2s1tc1f3xbox3erox4ihuan4n2xx2yz3yachts4hoo3maxun5ndex5e1odobashi7ga2kohama6u0tube6t1un3za0ppos4ra3ero3ip2m1one3uerich6w2", gh = "ελ1υ2бг1ел3дети4ею2католик6ом3мкд2он1сква6онлайн5рг3рус2ф2сайт3рб3укр3қаз3հայ3ישראל5קום3ابوظبي5رامكو5لاردن4بحرين5جزائر5سعودية6عليان5مغرب5مارات5یران5بارت2زار4يتك3ھارت5تونس4سودان3رية5شبكة4عراق2ب2مان4فلسطين6قطر3كاثوليك6وم3مصر2ليسيا5وريتانيا7قع4همراه5پاکستان7ڀارت4कॉम3नेट3भारत0म्3ोत5संगठन5বাংলা5ভারত2ৰত4ਭਾਰਤ4ભારત4ଭାରତ4இந்தியா6லங்கை6சிங்கப்பூர்11భారత్5ಭಾರತ4ഭാരതം5ලංකා4คอม3ไทย3ລາວ3გე2みんな3アマゾン4クラウド4グーグル4コム2ストア3セール3ファッション6ポイント4世界2中信1国1國1文网3亚马逊3企业2佛山2信息2健康2八卦2公司1益2台湾1灣2商城1店1标2嘉里0大酒店5在线2大拿2天主教3娱乐2家電2广东2微博2慈善2我爱你3手机2招聘2政务1府2新加坡2闻2时尚2書籍2机构2淡马锡3游戏2澳門2点看2移动2组织机构4网址1店1站1络2联通2谷歌2购物2通販2集团2電訊盈科4飞利浦3食品2餐厅2香格里拉3港2닷넷1컴2삼성2한국2", _h = "numeric", vh = "ascii", yh = "alpha", bh = "asciinumeric", xh = "alphanumeric", Sh = "domain", Ch = "emoji", wh = "scheme", Th = "slashscheme", Eh = "whitespace";
function Dh(e, t) {
	return e in t || (t[e] = []), t[e];
}
function Oh(e, t, n) {
	t[_h] && (t[bh] = !0, t[xh] = !0), t[vh] && (t[bh] = !0, t[yh] = !0), t[bh] && (t[xh] = !0), t[yh] && (t[xh] = !0), t[xh] && (t[Sh] = !0), t[Ch] && (t[Sh] = !0);
	for (let r in t) {
		let t = Dh(r, n);
		t.indexOf(e) < 0 && t.push(e);
	}
}
function kh(e, t) {
	let n = {};
	for (let r in t) t[r].indexOf(e) >= 0 && (n[r] = !0);
	return n;
}
function Ah(e = null) {
	this.j = {}, this.jr = [], this.jd = null, this.t = e;
}
Ah.groups = {}, Ah.prototype = {
	accepts() {
		return !!this.t;
	},
	go(e) {
		let t = this, n = t.j[e];
		if (n) return n;
		for (let n = 0; n < t.jr.length; n++) {
			let r = t.jr[n][0], i = t.jr[n][1];
			if (i && r.test(e)) return i;
		}
		return t.jd;
	},
	has(e, t = !1) {
		return t ? e in this.j : !!this.go(e);
	},
	ta(e, t, n, r) {
		for (let i = 0; i < e.length; i++) this.tt(e[i], t, n, r);
	},
	tr(e, t, n, r) {
		r ||= Ah.groups;
		let i;
		return t && t.j ? i = t : (i = new Ah(t), n && r && Oh(t, n, r)), this.jr.push([e, i]), i;
	},
	ts(e, t, n, r) {
		let i = this, a = e.length;
		if (!a) return i;
		for (let t = 0; t < a - 1; t++) i = i.tt(e[t]);
		return i.tt(e[a - 1], t, n, r);
	},
	tt(e, t, n, r) {
		r ||= Ah.groups;
		let i = this;
		if (t && t.j) return i.j[e] = t, t;
		let a = t, o, s = i.go(e);
		return s ? (o = new Ah(), Object.assign(o.j, s.j), o.jr.push.apply(o.jr, s.jr), o.jd = s.jd, o.t = s.t) : o = new Ah(), a && (r && (o.t && typeof o.t == "string" ? Oh(a, Object.assign(kh(o.t, r), n), r) : n && Oh(a, n, r)), o.t = a), i.j[e] = o, o;
	}
};
var F = (e, t, n, r, i) => e.ta(t, n, r, i), jh = (e, t, n, r, i) => e.tr(t, n, r, i), Mh = (e, t, n, r, i) => e.ts(t, n, r, i), I = (e, t, n, r, i) => e.tt(t, n, r, i), Nh = "WORD", Ph = "UWORD", Fh = "ASCIINUMERICAL", Ih = "ALPHANUMERICAL", Lh = "LOCALHOST", Rh = "TLD", zh = "UTLD", Bh = "SCHEME", Vh = "SLASH_SCHEME", Hh = "NUM", Uh = "WS", Wh = "NL", Gh = "OPENBRACE", Kh = "CLOSEBRACE", qh = "OPENBRACKET", Jh = "CLOSEBRACKET", Yh = "OPENPAREN", Xh = "CLOSEPAREN", Zh = "OPENANGLEBRACKET", Qh = "CLOSEANGLEBRACKET", $h = "FULLWIDTHLEFTPAREN", eg = "FULLWIDTHRIGHTPAREN", tg = "LEFTCORNERBRACKET", ng = "RIGHTCORNERBRACKET", rg = "LEFTWHITECORNERBRACKET", ig = "RIGHTWHITECORNERBRACKET", ag = "FULLWIDTHLESSTHAN", og = "FULLWIDTHGREATERTHAN", sg = "AMPERSAND", cg = "APOSTROPHE", lg = "ASTERISK", ug = "AT", dg = "BACKSLASH", fg = "BACKTICK", pg = "CARET", mg = "COLON", hg = "COMMA", gg = "DOLLAR", _g = "DOT", vg = "EQUALS", yg = "EXCLAMATION", bg = "HYPHEN", xg = "PERCENT", Sg = "PIPE", Cg = "PLUS", wg = "POUND", Tg = "QUERY", Eg = "QUOTE", Dg = "FULLWIDTHMIDDLEDOT", Og = "SEMI", kg = "SLASH", Ag = "TILDE", jg = "UNDERSCORE", Mg = "EMOJI", Ng = "SYM", Pg = /*#__PURE__*/ Object.freeze({
	__proto__: null,
	ALPHANUMERICAL: Ih,
	AMPERSAND: sg,
	APOSTROPHE: cg,
	ASCIINUMERICAL: Fh,
	ASTERISK: lg,
	AT: ug,
	BACKSLASH: dg,
	BACKTICK: fg,
	CARET: pg,
	CLOSEANGLEBRACKET: Qh,
	CLOSEBRACE: Kh,
	CLOSEBRACKET: Jh,
	CLOSEPAREN: Xh,
	COLON: mg,
	COMMA: hg,
	DOLLAR: gg,
	DOT: _g,
	EMOJI: Mg,
	EQUALS: vg,
	EXCLAMATION: yg,
	FULLWIDTHGREATERTHAN: og,
	FULLWIDTHLEFTPAREN: $h,
	FULLWIDTHLESSTHAN: ag,
	FULLWIDTHMIDDLEDOT: Dg,
	FULLWIDTHRIGHTPAREN: eg,
	HYPHEN: bg,
	LEFTCORNERBRACKET: tg,
	LEFTWHITECORNERBRACKET: rg,
	LOCALHOST: Lh,
	NL: Wh,
	NUM: Hh,
	OPENANGLEBRACKET: Zh,
	OPENBRACE: Gh,
	OPENBRACKET: qh,
	OPENPAREN: Yh,
	PERCENT: xg,
	PIPE: Sg,
	PLUS: Cg,
	POUND: wg,
	QUERY: Tg,
	QUOTE: Eg,
	RIGHTCORNERBRACKET: ng,
	RIGHTWHITECORNERBRACKET: ig,
	SCHEME: Bh,
	SEMI: Og,
	SLASH: kg,
	SLASH_SCHEME: Vh,
	SYM: Ng,
	TILDE: Ag,
	TLD: Rh,
	UNDERSCORE: jg,
	UTLD: zh,
	UWORD: Ph,
	WORD: Nh,
	WS: Uh
}), Fg = /[a-z]/, Ig = /\p{L}/u, Lg = /\p{Emoji}/u, Rg = /\d/, zg = /\s/, Bg = "\r", Vg = "\n", Hg = "️", Ug = "‍", Wg = "￼", Gg = null, Kg = null;
function qg(e = []) {
	let t = {};
	Ah.groups = t;
	let n = new Ah();
	Gg ??= Zg(hh), Kg ??= Zg(gh), I(n, "'", cg), I(n, "{", Gh), I(n, "}", Kh), I(n, "[", qh), I(n, "]", Jh), I(n, "(", Yh), I(n, ")", Xh), I(n, "<", Zh), I(n, ">", Qh), I(n, "（", $h), I(n, "）", eg), I(n, "「", tg), I(n, "」", ng), I(n, "『", rg), I(n, "』", ig), I(n, "＜", ag), I(n, "＞", og), I(n, "&", sg), I(n, "*", lg), I(n, "@", ug), I(n, "`", fg), I(n, "^", pg), I(n, ":", mg), I(n, ",", hg), I(n, "$", gg), I(n, ".", _g), I(n, "=", vg), I(n, "!", yg), I(n, "-", bg), I(n, "%", xg), I(n, "|", Sg), I(n, "+", Cg), I(n, "#", wg), I(n, "?", Tg), I(n, "\"", Eg), I(n, "/", kg), I(n, ";", Og), I(n, "~", Ag), I(n, "_", jg), I(n, "\\", dg), I(n, "・", Dg);
	let r = jh(n, Rg, Hh, { [_h]: !0 });
	jh(r, Rg, r);
	let i = jh(r, Fg, Fh, { [bh]: !0 }), a = jh(r, Ig, Ih, { [xh]: !0 }), o = jh(n, Fg, Nh, { [vh]: !0 });
	jh(o, Rg, i), jh(o, Fg, o), jh(i, Rg, i), jh(i, Fg, i);
	let s = jh(n, Ig, Ph, { [yh]: !0 });
	jh(s, Fg), jh(s, Rg, a), jh(s, Ig, s), jh(a, Rg, a), jh(a, Fg), jh(a, Ig, a);
	let c = I(n, Vg, Wh, { [Eh]: !0 }), l = I(n, Bg, Uh, { [Eh]: !0 }), u = jh(n, zg, Uh, { [Eh]: !0 });
	I(n, Wg, u), I(l, Vg, c), I(l, Wg, u), jh(l, zg, u), I(u, Bg), I(u, Vg), jh(u, zg, u), I(u, Wg, u);
	let d = jh(n, Lg, Mg, { [Ch]: !0 });
	I(d, "#"), jh(d, Lg, d), I(d, Hg, d);
	let f = I(d, Ug);
	I(f, "#"), jh(f, Lg, d);
	let p = [[Fg, o], [Rg, i]], m = [
		[Fg, null],
		[Ig, s],
		[Rg, a]
	];
	for (let e = 0; e < Gg.length; e++) Xg(n, Gg[e], Rh, Nh, p);
	for (let e = 0; e < Kg.length; e++) Xg(n, Kg[e], zh, Ph, m);
	Oh(Rh, {
		tld: !0,
		ascii: !0
	}, t), Oh(zh, {
		utld: !0,
		alpha: !0
	}, t), Xg(n, "file", Bh, Nh, p), Xg(n, "mailto", Bh, Nh, p), Xg(n, "http", Vh, Nh, p), Xg(n, "https", Vh, Nh, p), Xg(n, "ftp", Vh, Nh, p), Xg(n, "ftps", Vh, Nh, p), Oh(Bh, {
		scheme: !0,
		ascii: !0
	}, t), Oh(Vh, {
		slashscheme: !0,
		ascii: !0
	}, t), e = e.sort((e, t) => e[0] > t[0] ? 1 : -1);
	for (let t = 0; t < e.length; t++) {
		let r = e[t][0], i = e[t][1] ? { [wh]: !0 } : { [Th]: !0 };
		r.indexOf("-") >= 0 ? i[Sh] = !0 : Fg.test(r) ? Rg.test(r) ? i[bh] = !0 : i[vh] = !0 : i[_h] = !0, Mh(n, r, r, i);
	}
	return Mh(n, "localhost", Lh, { ascii: !0 }), n.jd = new Ah(Ng), {
		start: n,
		tokens: Object.assign({ groups: t }, Pg)
	};
}
function Jg(e, t) {
	let n = Yg(t.replace(/[A-Z]/g, (e) => e.toLowerCase())), r = n.length, i = [], a = 0, o = 0;
	for (; o < r;) {
		let s = e, c = null, l = 0, u = null, d = -1, f = -1;
		for (; o < r && (c = s.go(n[o]));) s = c, s.accepts() ? (d = 0, f = 0, u = s) : d >= 0 && (d += n[o].length, f++), l += n[o].length, a += n[o].length, o++;
		a -= d, o -= f, l -= d, i.push({
			t: u.t,
			v: t.slice(a - l, a),
			s: a - l,
			e: a
		});
	}
	return i;
}
function Yg(e) {
	let t = [], n = e.length, r = 0;
	for (; r < n;) {
		let i = e.charCodeAt(r), a, o = i < 55296 || i > 56319 || r + 1 === n || (a = e.charCodeAt(r + 1)) < 56320 || a > 57343 ? e[r] : e.slice(r, r + 2);
		t.push(o), r += o.length;
	}
	return t;
}
function Xg(e, t, n, r, i) {
	let a, o = t.length;
	for (let n = 0; n < o - 1; n++) {
		let o = t[n];
		e.j[o] ? a = e.j[o] : (a = new Ah(r), a.jr = i.slice(), e.j[o] = a), e = a;
	}
	return a = new Ah(n), a.jr = i.slice(), e.j[t[o - 1]] = a, a;
}
function Zg(e) {
	let t = [], n = [], r = 0;
	for (; r < e.length;) {
		let i = 0;
		for (; "0123456789".indexOf(e[r + i]) >= 0;) i++;
		if (i > 0) {
			t.push(n.join(""));
			for (let t = parseInt(e.substring(r, r + i), 10); t > 0; t--) n.pop();
			r += i;
		} else n.push(e[r]), r++;
	}
	return t;
}
var Qg = {
	defaultProtocol: "http",
	events: null,
	format: e_,
	formatHref: e_,
	nl2br: !1,
	tagName: "a",
	target: null,
	rel: null,
	validate: !0,
	truncate: Infinity,
	className: null,
	attributes: null,
	ignoreTags: [],
	render: null
};
function $g(e, t = null) {
	let n = Object.assign({}, Qg);
	e && (n = Object.assign(n, e instanceof $g ? e.o : e));
	let r = n.ignoreTags, i = [];
	for (let e = 0; e < r.length; e++) i.push(r[e].toUpperCase());
	this.o = n, t && (this.defaultRender = t), this.ignoreTags = i;
}
$g.prototype = {
	o: Qg,
	ignoreTags: [],
	defaultRender(e) {
		return e;
	},
	check(e) {
		return this.get("validate", e.toString(), e);
	},
	get(e, t, n) {
		let r = t != null, i = this.o[e];
		return i && (typeof i == "object" ? (i = n.t in i ? i[n.t] : Qg[e], typeof i == "function" && r && (i = i(t, n))) : typeof i == "function" && r && (i = i(t, n.t, n)), i);
	},
	getObj(e, t, n) {
		let r = this.o[e];
		return typeof r == "function" && t != null && (r = r(t, n.t, n)), r;
	},
	render(e) {
		let t = e.render(this);
		return (this.get("render", null, e) || this.defaultRender)(t, e.t, e);
	}
};
function e_(e) {
	return e;
}
function t_(e, t) {
	this.t = "token", this.v = e, this.tk = t;
}
t_.prototype = {
	isLink: !1,
	toString() {
		return this.v;
	},
	toHref(e) {
		return this.toString();
	},
	toFormattedString(e) {
		let t = this.toString(), n = e.get("truncate", t, this), r = e.get("format", t, this);
		return n && r.length > n ? r.substring(0, n) + "…" : r;
	},
	toFormattedHref(e) {
		return e.get("formatHref", this.toHref(e.get("defaultProtocol")), this);
	},
	startIndex() {
		return this.tk[0].s;
	},
	endIndex() {
		return this.tk[this.tk.length - 1].e;
	},
	toObject(e = Qg.defaultProtocol) {
		return {
			type: this.t,
			value: this.toString(),
			isLink: this.isLink,
			href: this.toHref(e),
			start: this.startIndex(),
			end: this.endIndex()
		};
	},
	toFormattedObject(e) {
		return {
			type: this.t,
			value: this.toFormattedString(e),
			isLink: this.isLink,
			href: this.toFormattedHref(e),
			start: this.startIndex(),
			end: this.endIndex()
		};
	},
	validate(e) {
		return e.get("validate", this.toString(), this);
	},
	render(e) {
		let t = this, n = this.toHref(e.get("defaultProtocol")), r = e.get("formatHref", n, this), i = e.get("tagName", n, t), a = this.toFormattedString(e), o = {}, s = e.get("className", n, t), c = e.get("target", n, t), l = e.get("rel", n, t), u = e.getObj("attributes", n, t), d = e.getObj("events", n, t);
		return o.href = r, s && (o.class = s), c && (o.target = c), l && (o.rel = l), u && Object.assign(o, u), {
			tagName: i,
			attributes: o,
			content: a,
			eventListeners: d
		};
	}
};
function n_(e, t) {
	class n extends t_ {
		constructor(t, n) {
			super(t, n), this.t = e;
		}
	}
	for (let e in t) n.prototype[e] = t[e];
	return n.t = e, n;
}
var r_ = n_("email", {
	isLink: !0,
	toHref() {
		return "mailto:" + this.toString();
	}
}), i_ = n_("text"), a_ = n_("nl"), o_ = n_("url", {
	isLink: !0,
	toHref(e = Qg.defaultProtocol) {
		return this.hasProtocol() ? this.v : `${e}://${this.v}`;
	},
	hasProtocol() {
		let e = this.tk;
		return e.length >= 2 && e[0].t !== Lh && e[1].t === mg;
	}
}), s_ = (e) => new Ah(e);
function c_({ groups: e }) {
	let t = e.domain.concat([
		sg,
		lg,
		ug,
		dg,
		fg,
		pg,
		gg,
		vg,
		bg,
		Hh,
		xg,
		Sg,
		Cg,
		wg,
		kg,
		Ng,
		Ag,
		jg
	]), n = [
		cg,
		mg,
		hg,
		_g,
		yg,
		xg,
		Tg,
		Eg,
		Og,
		Zh,
		Qh,
		Gh,
		Kh,
		Jh,
		qh,
		Yh,
		Xh,
		$h,
		eg,
		tg,
		ng,
		rg,
		ig,
		ag,
		og
	], r = [
		sg,
		cg,
		lg,
		dg,
		fg,
		pg,
		gg,
		vg,
		bg,
		Gh,
		Kh,
		xg,
		Sg,
		Cg,
		wg,
		Tg,
		kg,
		Ng,
		Ag,
		jg
	], i = s_(), a = I(i, Ag);
	F(a, r, a), F(a, e.domain, a);
	let o = s_(), s = s_(), c = s_();
	F(i, e.domain, o), F(i, e.scheme, s), F(i, e.slashscheme, c), F(o, r, a), F(o, e.domain, o);
	let l = I(o, ug);
	I(a, ug, l), I(s, ug, l), I(c, ug, l);
	let u = I(a, _g);
	F(u, r, a), F(u, e.domain, a);
	let d = s_();
	F(l, e.domain, d), F(d, e.domain, d);
	let f = I(d, _g);
	F(f, e.domain, d);
	let p = s_(r_);
	F(f, e.tld, p), F(f, e.utld, p), I(l, Lh, p);
	let m = I(d, bg);
	I(m, bg, m), F(m, e.domain, d), F(p, e.domain, d), I(p, _g, f), I(p, bg, m);
	let h = I(o, bg), g = I(o, _g);
	I(h, bg, h), F(h, e.domain, o), F(g, r, a), F(g, e.domain, o);
	let _ = s_(o_);
	F(g, e.tld, _), F(g, e.utld, _), F(_, e.domain, o), F(_, r, a), I(_, _g, g), I(_, bg, h), I(_, ug, l);
	let ee = I(_, mg), te = s_(o_);
	F(ee, e.numeric, te);
	let v = s_(o_), y = s_();
	F(v, t, v), F(v, n, y), F(y, t, v), F(y, n, y), I(_, kg, v), I(te, kg, v);
	let ne = I(s, mg), re = I(I(I(c, mg), kg), kg);
	F(s, e.domain, o), I(s, _g, g), I(s, bg, h), F(c, e.domain, o), I(c, _g, g), I(c, bg, h), F(ne, e.domain, v), I(ne, kg, v), I(ne, Tg, v), F(re, e.domain, v), F(re, t, v), I(re, kg, v);
	let ie = [
		[Gh, Kh],
		[qh, Jh],
		[Yh, Xh],
		[Zh, Qh],
		[$h, eg],
		[tg, ng],
		[rg, ig],
		[ag, og]
	];
	for (let e = 0; e < ie.length; e++) {
		let [r, i] = ie[e], a = I(v, r);
		I(y, r, a);
		let o = s_(o_);
		F(a, t, o);
		let s = s_();
		F(a, n, s), I(a, i, v), F(o, t, o), F(o, n, s), F(s, t, o), F(s, n, s), I(o, i, v), I(s, i, v);
	}
	return I(i, Lh, _), I(i, Wh, a_), {
		start: i,
		tokens: Pg
	};
}
function l_(e, t, n) {
	let r = n.length, i = 0, a = [], o = [];
	for (; i < r;) {
		let s = e, c = null, l = null, u = 0, d = null, f = -1;
		for (; i < r && !(c = s.go(n[i].t));) o.push(n[i++]);
		for (; i < r && (l = c || s.go(n[i].t));) c = null, s = l, s.accepts() ? (f = 0, d = s) : f >= 0 && f++, i++, u++;
		if (f < 0) i -= u, i < r && (o.push(n[i]), i++);
		else {
			o.length > 0 && (a.push(u_(i_, t, o)), o = []), i -= f, u -= f;
			let e = d.t, r = n.slice(i - u, i);
			a.push(u_(e, t, r));
		}
	}
	return o.length > 0 && a.push(u_(i_, t, o)), a;
}
function u_(e, t, n) {
	let r = n[0].s, i = n[n.length - 1].e;
	return new e(t.slice(r, i), n);
}
var d_ = typeof console < "u" && console && console.warn || (() => {}), f_ = "until manual call of linkify.init(). Register all schemes and plugins before invoking linkify the first time.", L = {
	scanner: null,
	parser: null,
	tokenQueue: [],
	pluginQueue: [],
	customSchemes: [],
	initialized: !1
};
function p_() {
	return Ah.groups = {}, L.scanner = null, L.parser = null, L.tokenQueue = [], L.pluginQueue = [], L.customSchemes = [], L.initialized = !1, L;
}
function m_(e, t = !1) {
	if (L.initialized && d_(`linkifyjs: already initialized - will not register custom scheme "${e}" ${f_}`), !/^[0-9a-z]+(-[0-9a-z]+)*$/.test(e)) throw Error("linkifyjs: incorrect scheme format.\n1. Must only contain digits, lowercase ASCII letters or \"-\"\n2. Cannot start or end with \"-\"\n3. \"-\" cannot repeat");
	L.customSchemes.push([e, t]);
}
function h_() {
	L.scanner = qg(L.customSchemes);
	for (let e = 0; e < L.tokenQueue.length; e++) L.tokenQueue[e][1]({ scanner: L.scanner });
	L.parser = c_(L.scanner.tokens);
	for (let e = 0; e < L.pluginQueue.length; e++) L.pluginQueue[e][1]({
		scanner: L.scanner,
		parser: L.parser
	});
	return L.initialized = !0, L;
}
function g_(e) {
	return L.initialized || h_(), l_(L.parser.start, e, Jg(L.scanner.start, e));
}
g_.scan = Jg;
function __(e, t = null, n = null) {
	if (t && typeof t == "object") {
		if (n) throw Error(`linkifyjs: Invalid link type ${t}; must be a string`);
		n = t, t = null;
	}
	let r = new $g(n), i = g_(e), a = [];
	for (let e = 0; e < i.length; e++) {
		let n = i[e];
		n.isLink && (!t || n.t === t) && r.check(n) && a.push(n.toFormattedObject(r));
	}
	return a;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@tiptap+extension-link@3.31.3+9ea2bbe04937c6bd/node_modules/@tiptap/extension-link/dist/index.js
var v_ = "[\0- \xA0 ᠎ -\u2029 　]", y_ = new RegExp(v_), b_ = RegExp(`${v_}$`), x_ = new RegExp(v_, "g");
function S_(e) {
	return e.length === 1 ? e[0].isLink : e.length === 3 && e[1].isLink ? ["()", "[]"].includes(e[0].value + e[2].value) : !1;
}
function C_(e) {
	return new k({
		key: new ir("autolink"),
		appendTransaction: (t, n, r) => {
			let i = t.some((e) => e.docChanged) && !n.doc.eq(r.doc), a = t.some((e) => e.getMeta("preventAutolink"));
			if (!i || a) return;
			let { tr: o } = r;
			if (Lu(iu(n.doc, [...t])).forEach(({ newRange: t }) => {
				let n = ou(r.doc, t, (e) => e.isTextblock), i, a;
				if (n.length > 1) i = n[0], a = r.doc.textBetween(i.pos, i.pos + i.node.nodeSize, void 0, " ");
				else if (n.length) {
					let e = r.doc.textBetween(t.from, t.to, " ", " ");
					if (!b_.test(e)) return;
					i = n[0], a = r.doc.textBetween(i.pos, t.to, void 0, " ");
				}
				if (i && a) {
					let t = a.split(y_).filter(Boolean);
					if (t.length <= 0) return !1;
					let n = t[t.length - 1], s = i.pos + a.lastIndexOf(n);
					if (!n) return !1;
					let c = g_(n).map((t) => t.toObject(e.defaultProtocol));
					if (!S_(c)) return !1;
					c.filter((e) => e.isLink).map((e) => ({
						...e,
						from: s + e.start + 1,
						to: s + e.end + 1
					})).filter((e) => !r.schema.marks.code || !r.doc.rangeHasMark(e.from, e.to, r.schema.marks.code)).filter((t) => e.validate(t.value)).filter((t) => e.shouldAutoLink(t.value)).forEach((t) => {
						zu(t.from, t.to, r.doc).some((t) => t.mark.type === e.type) || o.addMark(t.from, t.to, e.type.create({ href: t.href }));
					});
				}
			}), o.steps.length) return o;
		}
	});
}
function w_(e) {
	return new k({
		key: new ir("handleClickLink"),
		props: { handleClick: (t, n, r) => {
			if (r.button !== 0 || !t.editable) return !1;
			let i = null;
			if (r.target instanceof HTMLAnchorElement) i = r.target;
			else {
				let t = r.target;
				if (!t) return !1;
				let n = e.editor.view.dom;
				i = t.closest("a"), i && !n.contains(i) && (i = null);
			}
			if (!i) return !1;
			let a = !1;
			if (e.enableClickSelection && (a = e.editor.commands.extendMarkRange(e.type.name)), e.openOnClick) {
				let n = Pu(t.state, e.type.name), r = i.href ?? n.href, o = i.target ?? n.target;
				r && (window.open(r, o), a = !0);
			}
			return a;
		} }
	});
}
var T_ = /\[([^[\]]+)\]\(((?:[^\s()]|\([^\s()]*\))+)(?:\s+(?:(["'])(.*?)\3|“(.*?)”|‘(.*?)’))?\)$/, E_ = /\[([^[\]]+)\]\(((?:[^\s()]|\([^\s()]*\))+)(?:\s+(?:(["'])(.*?)\3|“(.*?)”|‘(.*?)’))?\)/g;
function D_(e, t) {
	let n = 0;
	for (let r = t - 1; r >= 0 && e[r] === "\\"; --r) n += 1;
	return n % 2 == 1;
}
function O_(e, t) {
	let n = 0, r = 0;
	for (; r < t;) {
		if (e[r] !== "`") {
			r += 1;
			continue;
		}
		if (n === 0 && D_(e, r)) {
			r += 1;
			continue;
		}
		let i = 0;
		for (; r < t && e[r] === "`";) i += 1, r += 1;
		n === 0 ? n = i : i === n && (n = 0);
	}
	return n > 0;
}
function k_(e, t, n) {
	let [, r, i] = t;
	return (t.index ? e[t.index - 1] : void 0) === "!" || D_(e, t.index ?? 0) || O_(e, t.index ?? 0) ? !1 : !!r.trim() && n(i);
}
function A_(e) {
	let [t, n, r, , i, a, o] = e, s = i ?? a ?? o;
	return {
		index: e.index ?? 0,
		text: t,
		replaceWith: n,
		data: {
			href: r,
			title: s || null,
			markdown: !0
		}
	};
}
function j_(e, t) {
	return e.index < t.index + t.text.length && t.index < e.index + e.text.length;
}
function M_(e) {
	return {
		href: e.data?.href,
		title: e.data?.title ?? null
	};
}
function N_(e) {
	let t = qp({
		find: (t) => {
			let n = T_.exec(t);
			return !n || !k_(t, n, e.isAllowedHref) ? null : A_(n);
		},
		type: e.type,
		getAttributes: M_
	});
	return new up({
		find: t.find,
		handler: (e) => {
			let n = t.handler(e);
			return n !== null && e.state.tr.steps.length && e.state.tr.setMeta("preventAutolink", !0), n;
		}
	});
}
function P_(e) {
	let t = dm({
		find: (t) => {
			let n = [];
			for (let r of t.matchAll(E_)) k_(t, r, e.isAllowedHref) && n.push(A_(r));
			let r = (e.findPlainUrls?.call(e, t) ?? []).filter((e) => !n.some((t) => j_(t, e)));
			return [...n, ...r];
		},
		type: e.type,
		getAttributes: M_
	});
	return new gp({
		find: t.find,
		handler: (e) => {
			let n = t.handler(e);
			return n !== null && e.state.tr.steps.length && e.match.data?.markdown && e.state.tr.setMeta("preventAutolink", !0), n;
		}
	});
}
function F_(e) {
	return new k({
		key: new ir("handlePasteLink"),
		props: { handlePaste: (t, n, r) => {
			let { shouldAutoLink: i } = e, { state: a } = t, { selection: o } = a, { empty: s } = o;
			if (s) return !1;
			let c = "";
			r.content.forEach((e) => {
				c += e.textContent;
			});
			let l = __(c, { defaultProtocol: e.defaultProtocol }).find((e) => e.isLink && e.value === c);
			return !c || !l || i !== void 0 && !i(l.value) ? !1 : e.editor.commands.setMark(e.type, { href: l.href });
		} }
	});
}
function I_(e, t) {
	let n = [
		"http",
		"https",
		"ftp",
		"ftps",
		"mailto",
		"tel",
		"callto",
		"sms",
		"cid",
		"xmpp"
	];
	return t && t.forEach((e) => {
		let t = typeof e == "string" ? e : e.scheme;
		t && n.push(t);
	}), !e || e.replace(x_, "").match(RegExp(`^(?:(?:${n.map((e) => e.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")).join("|")}):|[^a-z]|[a-z0-9+.\\-]+(?:[^a-z+.\\-:]|$))`, "i"));
}
var L_ = hp.create({
	name: "link",
	priority: 1e3,
	keepOnSplit: !1,
	exitable: !0,
	onCreate() {
		this.options.validate && !this.options.shouldAutoLink && (this.options.shouldAutoLink = this.options.validate, console.warn("The `validate` option is deprecated. Rename to the `shouldAutoLink` option instead.")), this.options.protocols.forEach((e) => {
			if (typeof e == "string") {
				m_(e);
				return;
			}
			m_(e.scheme, e.optionalSlashes);
		});
	},
	onDestroy() {
		p_();
	},
	inclusive() {
		return this.options.autolink;
	},
	addOptions() {
		return {
			openOnClick: !0,
			enableClickSelection: !1,
			linkOnPaste: !0,
			markdownLinks: !1,
			autolink: !0,
			protocols: [],
			defaultProtocol: "http",
			HTMLAttributes: {
				target: "_blank",
				rel: "noopener noreferrer nofollow",
				class: null
			},
			isAllowedUri: (e, t) => !!I_(e, t.protocols),
			validate: (e) => !!e,
			shouldAutoLink: (e) => {
				let t = /^[a-z][a-z0-9+.-]*:\/\//i.test(e), n = /^[a-z][a-z0-9+.-]*:/i.test(e);
				if (t || n && !e.includes("@")) return !0;
				let r = (e.includes("@") ? e.split("@").pop() : e).split(/[/?#:]/)[0];
				return !(/^\d{1,3}(\.\d{1,3}){3}$/.test(r) || !/\./.test(r));
			}
		};
	},
	addAttributes() {
		return {
			href: {
				default: null,
				parseHTML(e) {
					return e.getAttribute("href");
				}
			},
			target: { default: this.options.HTMLAttributes.target ?? null },
			rel: { default: this.options.HTMLAttributes.rel ?? null },
			class: { default: this.options.HTMLAttributes.class ?? null },
			title: { default: null }
		};
	},
	parseHTML() {
		return [{
			tag: "a[href]",
			getAttrs: (e) => {
				let t = e.getAttribute("href");
				return !t || !this.options.isAllowedUri(t, {
					defaultValidate: (e) => !!I_(e, this.options.protocols),
					protocols: this.options.protocols,
					defaultProtocol: this.options.defaultProtocol
				}) ? !1 : null;
			}
		}];
	},
	renderHTML({ HTMLAttributes: e }) {
		return this.options.isAllowedUri(e.href, {
			defaultValidate: (e) => !!I_(e, this.options.protocols),
			protocols: this.options.protocols,
			defaultProtocol: this.options.defaultProtocol
		}) ? [
			"a",
			N(this.options.HTMLAttributes, e),
			0
		] : [
			"a",
			N(this.options.HTMLAttributes, {
				...e,
				href: ""
			}),
			0
		];
	},
	markdownTokenName: "link",
	parseMarkdown: (e, t) => t.applyMark("link", t.parseInline(e.tokens || []), {
		href: e.href,
		title: e.title || null
	}),
	renderMarkdown: (e, t) => {
		let n = e.attrs?.href ?? "", r = e.attrs?.title ?? "", i = t.renderChildren(e);
		return r ? `[${i}](${n} "${r}")` : `[${i}](${n})`;
	},
	addCommands() {
		return {
			setLink: (e) => ({ chain: t }) => {
				let { href: n } = e;
				return this.options.isAllowedUri(n, {
					defaultValidate: (e) => !!I_(e, this.options.protocols),
					protocols: this.options.protocols,
					defaultProtocol: this.options.defaultProtocol
				}) ? t().setMark(this.name, e).setMeta("preventAutolink", !0).run() : !1;
			},
			toggleLink: (e) => ({ chain: t }) => {
				let { href: n } = e || {};
				return n && !this.options.isAllowedUri(n, {
					defaultValidate: (e) => !!I_(e, this.options.protocols),
					protocols: this.options.protocols,
					defaultProtocol: this.options.defaultProtocol
				}) ? !1 : t().toggleMark(this.name, e, { extendEmptyMarkRange: !0 }).setMeta("preventAutolink", !0).run();
			},
			unsetLink: () => ({ chain: e }) => e().unsetMark(this.name, { extendEmptyMarkRange: !0 }).setMeta("preventAutolink", !0).run()
		};
	},
	addInputRules() {
		return this.options.markdownLinks ? [N_({
			type: this.type,
			isAllowedHref: (e) => this.options.isAllowedUri(e, {
				defaultValidate: (e) => !!I_(e, this.options.protocols),
				protocols: this.options.protocols,
				defaultProtocol: this.options.defaultProtocol
			})
		})] : [];
	},
	addPasteRules() {
		let e = (e) => {
			let t = [];
			if (e) {
				let { protocols: n, defaultProtocol: r } = this.options;
				__(e).filter((e) => e.isLink && this.options.isAllowedUri(e.value, {
					defaultValidate: (e) => !!I_(e, n),
					protocols: n,
					defaultProtocol: r
				})).forEach((e) => {
					this.options.shouldAutoLink(e.value) && t.push({
						text: e.value,
						data: { href: e.href },
						index: e.start
					});
				});
			}
			return t;
		};
		return this.options.markdownLinks ? [P_({
			type: this.type,
			isAllowedHref: (e) => this.options.isAllowedUri(e, {
				defaultValidate: (e) => !!I_(e, this.options.protocols),
				protocols: this.options.protocols,
				defaultProtocol: this.options.defaultProtocol
			}),
			findPlainUrls: e
		})] : [dm({
			find: e,
			type: this.type,
			getAttributes: (e) => ({ href: e.data?.href })
		})];
	},
	addProseMirrorPlugins() {
		let e = [], { protocols: t, defaultProtocol: n } = this.options;
		return this.options.autolink && e.push(C_({
			type: this.type,
			defaultProtocol: this.options.defaultProtocol,
			validate: (e) => this.options.isAllowedUri(e, {
				defaultValidate: (e) => !!I_(e, t),
				protocols: t,
				defaultProtocol: n
			}),
			shouldAutoLink: this.options.shouldAutoLink
		})), e.push(w_({
			type: this.type,
			editor: this.editor,
			openOnClick: this.options.openOnClick === "whenNotEditable" || this.options.openOnClick,
			enableClickSelection: this.options.enableClickSelection
		})), this.options.linkOnPaste && e.push(F_({
			editor: this.editor,
			defaultProtocol: this.options.defaultProtocol,
			type: this.type,
			shouldAutoLink: this.options.shouldAutoLink
		})), e;
	}
}), R_ = Object.defineProperty, z_ = (e, t) => {
	let n = {};
	for (var r in e) R_(n, r, {
		get: e[r],
		enumerable: !0
	});
	return t || R_(n, Symbol.toStringTag, { value: "Module" }), n;
}, B_ = /* @__PURE__ */ e({
	BulletList: () => W_,
	ListItem: () => pv,
	ListKeymap: () => Ev,
	ListKit: () => Yv,
	ORDERED_LIST_MARKER_PATTERN: () => Z_,
	OrderedList: () => Uv,
	TaskItem: () => qv,
	TaskList: () => Jv,
	areOrderedListMarkersSequential: () => sv,
	buildOrderedListAttrsFromMarker: () => lv,
	bulletListInputRegex: () => U_,
	detectMarkerType: () => iv,
	getListMarker: () => uv,
	inputRegex: () => Wv,
	listHelpers: () => Tv,
	markerToStart: () => av,
	orderedListInputRegex: () => Vv,
	parseListMarker: () => cv,
	parsePlainTextOrderedListPaste: () => Iv,
	toRoman: () => Q_,
	toRomanUpper: () => $_
}), V_ = "listItem", H_ = "textStyle", U_ = /^\s*([-+*])\s$/, W_ = lm.create({
	name: "bulletList",
	addOptions() {
		return {
			itemTypeName: "listItem",
			HTMLAttributes: {},
			keepMarks: !1,
			keepAttributes: !1
		};
	},
	group: "block list",
	content() {
		return `${this.options.itemTypeName}+`;
	},
	parseHTML() {
		return [{ tag: "ul" }];
	},
	renderHTML({ HTMLAttributes: e }) {
		return [
			"ul",
			N(this.options.HTMLAttributes, e),
			0
		];
	},
	markdownTokenName: "list",
	parseMarkdown: (e, t) => e.type !== "list" || e.ordered ? [] : {
		type: "bulletList",
		content: e.items ? t.parseChildren(e.items) : []
	},
	renderMarkdown: (e, t) => e.content ? t.renderChildren(e.content, "\n") : "",
	markdownOptions: { indentsContent: !0 },
	addCommands() {
		return { toggleBulletList: () => ({ commands: e, chain: t }) => this.options.keepAttributes ? t().toggleList(this.name, this.options.itemTypeName, this.options.keepMarks).updateAttributes(V_, this.editor.getAttributes(H_)).run() : e.toggleList(this.name, this.options.itemTypeName, this.options.keepMarks) };
	},
	addKeyboardShortcuts() {
		return { "Mod-Shift-8": () => this.editor.commands.toggleBulletList() };
	},
	addInputRules() {
		let e = Zp({
			find: U_,
			type: this.type
		});
		return (this.options.keepMarks || this.options.keepAttributes) && (e = Zp({
			find: U_,
			type: this.type,
			keepMarks: this.options.keepMarks,
			keepAttributes: this.options.keepAttributes,
			getAttributes: () => this.editor.getAttributes(H_),
			editor: this.editor
		})), [e];
	}
}), G_ = (e, t, n) => {
	let { selection: r } = e;
	if (!r.empty) return null;
	let { $from: i } = r;
	if (!i.parent.isTextblock || i.parentOffset !== i.parent.content.size) return null;
	let a = -1;
	for (let e = i.depth; e > 0; --e) if (i.node(e).type.name === t) {
		a = e;
		break;
	}
	if (a < 0) return null;
	let o = i.node(a), s = i.index(a);
	if (s + 1 >= o.childCount) return null;
	let c = o.child(s + 1);
	if (!n.includes(c.type.name)) return null;
	let l = e.schema.nodes[t], u = !1;
	if (c.forEach((e) => {
		e.type === l && e.childCount > 1 && (u = !0);
	}), !u) return null;
	let d = e.doc.resolve(i.after()).nodeAfter;
	if (!d || !n.includes(d.type.name)) return null;
	let f = [];
	return d.forEach((e) => {
		f.push(e);
	}), f.length === 0 ? null : {
		listItemDepth: a,
		nestedList: d,
		nestedListPos: i.after(),
		insertPos: i.after(a),
		items: f
	};
}, K_ = (e, t, n, r) => {
	let i = G_(e, n, r);
	if (!i) return !1;
	let { selection: a } = e, { nestedList: o, nestedListPos: s, insertPos: c, items: l } = i, u = e.tr;
	u.delete(s, s + o.nodeSize);
	let d = u.mapping.map(c);
	return u.insert(d, b.from(l)), u.setSelection(a.map(u.doc, u.mapping)), t && t(u), !0;
}, q_ = (e, t, n) => K_(e.state, e.view.dispatch, t, n), J_ = (e, t) => P.create({
	name: `${e}BranchingDeleteKeymap`,
	priority: 101,
	addKeyboardShortcuts() {
		let n = () => q_(this.editor, e, t);
		return {
			Delete: n,
			"Mod-Delete": n
		};
	}
}), Y_ = [
	[1e3, "m"],
	[900, "cm"],
	[500, "d"],
	[400, "cd"],
	[100, "c"],
	[90, "xc"],
	[50, "l"],
	[40, "xl"],
	[10, "x"],
	[9, "ix"],
	[5, "v"],
	[4, "iv"],
	[1, "i"]
], X_ = "abcdefghijklmnopqrstuvwxyz", Z_ = String.raw`\d+|[ivxlcdmIVXLCDM]+|${"[a-zA-Z]{1,2}"}`;
function Q_(e) {
	let t = e, n = "";
	for (let [e, r] of Y_) for (; t >= e;) n += r, t -= e;
	return n;
}
function $_(e) {
	return Q_(e).toUpperCase();
}
function ev(e) {
	let t = e.toLowerCase(), n = 0, r = 0;
	for (; n < t.length;) {
		let e = !1;
		for (let [i, a] of Y_) if (t.startsWith(a, n)) {
			r += i, n += a.length, e = !0;
			break;
		}
		if (!e) return 0;
	}
	return r;
}
function tv(e) {
	if (!/^[ivxlcdmIVXLCDM]+$/.test(e)) return !1;
	let t = ev(e);
	return t <= 0 ? !1 : (e === e.toLowerCase() ? Q_(t) : $_(t)) === e;
}
function nv(e) {
	let t = e.toLowerCase();
	if (t.length === 1) return t.charCodeAt(0) - 97 + 1;
	if (t.length === 2) {
		let e = t.charCodeAt(0) - 97, n = t.charCodeAt(1) - 97;
		return (e + 1) * 26 + n + 1;
	}
	return 0;
}
function rv(e) {
	if (e <= 26) return X_[e - 1];
	let t = Math.floor((e - 1) / 26) - 1, n = (e - 1) % 26;
	return t < 0 ? X_[n] : X_[t] + X_[n];
}
function iv(e) {
	if (e && !/^\d+$/.test(e)) {
		if (tv(e)) return e === e.toLowerCase() ? "i" : "I";
		if (/^[a-z]{1,2}$/.test(e)) return "a";
		if (/^[A-Z]{1,2}$/.test(e)) return "A";
	}
}
function av(e) {
	if (/^\d+$/.test(e)) return parseInt(e, 10);
	let t = iv(e);
	if (t === "i" || t === "I") return ev(e);
	if (t === "a" || t === "A") {
		let t = nv(e);
		return t > 0 ? t : 1;
	}
	let n = parseInt(e, 10);
	return Number.isNaN(n) ? 1 : n;
}
function ov(e, t) {
	if (e === "numeric") return String(t);
	switch (e) {
		case "a": return rv(t);
		case "A": return rv(t).toUpperCase();
		case "i": return Q_(t);
		case "I": return $_(t);
		default: return String(t);
	}
}
function sv(e) {
	if (e.length === 0) return !1;
	let t = iv(e[0]) ?? "numeric", n = av(e[0]);
	if (n < 1) return !1;
	for (let r = 0; r < e.length; r++) {
		let i = ov(t, n + r);
		if (e[r] !== i) return !1;
	}
	return !0;
}
function cv(e) {
	return {
		type: iv(e),
		start: av(e)
	};
}
function lv(e) {
	let { type: t, start: n } = cv(e), r = {};
	return t && (r.type = t), n !== 1 && (r.start = n), r;
}
function uv(e, t, n = ". ") {
	let r = t + 1;
	if (!e || e === "1") return `${r}${n}`;
	switch (e) {
		case "a": return `${rv(r)}${n}`;
		case "A": return `${rv(r).toUpperCase()}${n}`;
		case "i": return `${Q_(r)}${n}`;
		case "I": return `${$_(r)}${n}`;
		default: return `${r}${n}`;
	}
}
function dv(e) {
	let t = e.tokens?.[0];
	return !!(e.text && e.tokens?.length === 1 && t?.type === "list" && t.ordered && t.raw === e.text);
}
function fv(e, t) {
	return t.tokenizeInline ? t.parseInline(t.tokenizeInline(e)) : t.parseInline([{
		type: "text",
		raw: e,
		text: e
	}]);
}
var pv = lm.create({
	name: "listItem",
	addOptions() {
		return {
			HTMLAttributes: {},
			bulletListTypeName: "bulletList",
			orderedListTypeName: "orderedList"
		};
	},
	content: "paragraph block*",
	defining: !0,
	parseHTML() {
		return [{ tag: "li" }];
	},
	renderHTML({ HTMLAttributes: e }) {
		return [
			"li",
			N(this.options.HTMLAttributes, e),
			0
		];
	},
	markdownTokenName: "list_item",
	parseMarkdown: (e, t) => {
		if (e.type !== "list_item") return [];
		let n = t.parseBlockChildren ?? t.parseChildren, r = [];
		if (e.tokens && e.tokens.length > 0) {
			if (dv(e)) return {
				type: "listItem",
				content: [{
					type: "paragraph",
					content: fv(e.text || "", t)
				}]
			};
			if (e.tokens.some((e) => e.type === "paragraph")) r = n(e.tokens);
			else {
				let i = e.tokens[0];
				if (i && i.type === "text" && i.tokens && i.tokens.length > 0) {
					if (r = [{
						type: "paragraph",
						content: t.parseInline(i.tokens)
					}], e.tokens.length > 1) {
						let t = n(e.tokens.slice(1));
						r.push(...t);
					}
				} else r = n(e.tokens);
			}
		}
		return r.length === 0 && (r = [{
			type: "paragraph",
			content: []
		}]), {
			type: "listItem",
			content: r
		};
	},
	renderMarkdown: (e, t, n) => rp(e, t, (e) => {
		if (e.parentType === "bulletList") return "- ";
		if (e.parentType === "orderedList") {
			var t, n;
			let r = ((t = e.meta) == null || (t = t.parentAttrs) == null ? void 0 : t.start) || 1;
			return uv((n = e.meta) == null || (n = n.parentAttrs) == null ? void 0 : n.type, r - 1 + (e.index || 0), ". ");
		}
		return "- ";
	}, n, { alignNestedToPrefix: n?.parentType === "orderedList" }),
	addExtensions() {
		return [J_(this.name, [this.options.bulletListTypeName, this.options.orderedListTypeName])];
	},
	addKeyboardShortcuts() {
		return {
			Enter: () => this.editor.commands.splitListItem(this.name),
			Tab: () => this.editor.commands.sinkListItem(this.name),
			"Shift-Tab": () => this.editor.commands.liftListItem(this.name)
		};
	}
}), mv = (e, t) => {
	let { $from: n } = t.selection, r = Jc(e, t.schema), i = null, a = n.depth, o = n.pos, s = null;
	for (; a > 0 && s === null;) i = n.node(a), i.type === r ? s = a : (--a, --o);
	return s === null ? null : {
		$pos: t.doc.resolve(o),
		depth: s
	};
}, hv = (e, t) => {
	let n = mv(e, t);
	if (!n) return !1;
	let [, r] = Bu(t, e, n.$pos.pos + 4);
	return r;
}, gv = (e, t, n) => {
	let { $anchor: r } = e.selection, i = Math.max(0, r.pos - 2), a = e.doc.resolve(i).node();
	return !(!a || !n.includes(a.type.name));
}, _v = (e, t, n) => {
	if (e.commands.undoInputRule()) return !0;
	if (e.state.selection.from !== e.state.selection.to) return !1;
	if (!Bl(e.state, t) && gv(e.state, t, n)) {
		let { $anchor: n } = e.state.selection, r = e.state.doc.resolve(n.before() - 1), i = [];
		r.node().descendants((e, n) => {
			e.type.name === t && i.push({
				node: e,
				pos: n
			});
		});
		let a = i.at(-1);
		if (!a) return !1;
		let o = e.state.doc.resolve(r.start() + a.pos + 1);
		return e.chain().cut({
			from: n.start() - 1,
			to: n.end() + 1
		}, o.end()).joinForward().run();
	}
	if (!Bl(e.state, t) || !Ju(e.state)) return !1;
	let { $from: r } = e.state.selection, i = r.depth - 1;
	return r.node(i).type !== e.schema.nodes[t] || r.index(i) !== 0 ? !1 : e.chain().liftListItem(t).run();
}, vv = (e, t) => {
	let n = hv(e, t), r = mv(e, t);
	return !r || !n ? !1 : n > r.depth;
}, yv = (e, t) => {
	let n = hv(e, t), r = mv(e, t);
	return !r || !n ? !1 : n < r.depth;
}, bv = (e, t) => {
	if (!Bl(e.state, t) || !qu(e.state, t)) return !1;
	let { selection: n } = e.state, { $from: r, $to: i } = n;
	return !n.empty && r.sameParent(i) ? !1 : vv(t, e.state) ? e.chain().focus(e.state.selection.from + 4).lift(t).joinBackward().run() : yv(t, e.state) ? e.chain().joinForward().joinBackward().run() : e.commands.joinItemForward();
}, xv = (e, t, n) => {
	let { state: r } = e, { selection: i } = r;
	if (!i.empty) return !1;
	let { $from: a } = i;
	if (a.parentOffset !== 0 || !a.parent.isTextblock || Bl(r, t)) return !1;
	let o = Vu(a);
	if (!o || !n.includes(o.type.name)) return !1;
	let s = o.lastChild;
	if (!s || s.type.name !== t) return !1;
	let c = a.parent;
	if (!s.canReplace(s.childCount, s.childCount, b.from(c))) return !1;
	let l = a.before(), u = a.after(), d = l - 2;
	return e.commands.command(({ tr: e, dispatch: t }) => (t && (e.delete(l, u).insert(d, b.from(c)), e.setSelection(D.create(e.doc, d + 1)), e.scrollIntoView()), !0));
}, Sv = (e, t) => {
	let { $anchor: n } = t.selection, r = t.doc.resolve(n.pos - n.parentOffset - 2);
	return r.index() !== r.parent.childCount - 1 && r.nodeAfter?.type.name === e;
}, Cv = (e, t) => {
	let { $anchor: n } = t.selection, r = t.doc.resolve(n.pos - 2);
	return r.index() !== 0 && r.nodeBefore?.type.name === e;
}, wv = (e, t, n) => {
	if (!n) return !1;
	let r = Jc(e, t.schema), i = !1;
	return n.descendants((e) => {
		e.type === r && (i = !0);
	}), i;
}, Tv = /* @__PURE__ */ z_({
	findListItemPos: () => mv,
	getNextListDepth: () => hv,
	handleBackspace: () => _v,
	handleDelete: () => bv,
	handleTab: () => xv,
	hasListBefore: () => gv,
	hasListItemAfter: () => Sv,
	hasListItemBefore: () => Cv,
	listItemHasSubList: () => wv,
	nextListIsDeeper: () => vv,
	nextListIsHigher: () => yv
}), Ev = P.create({
	name: "listKeymap",
	addOptions() {
		return { listTypes: [{
			itemName: "listItem",
			wrapperNames: ["bulletList", "orderedList"]
		}, {
			itemName: "taskItem",
			wrapperNames: ["taskList"]
		}] };
	},
	addKeyboardShortcuts() {
		return {
			Delete: ({ editor: e }) => {
				let t = !1;
				return this.options.listTypes.forEach(({ itemName: n }) => {
					e.state.schema.nodes[n] !== void 0 && bv(e, n) && (t = !0);
				}), t;
			},
			"Mod-Delete": ({ editor: e }) => {
				let t = !1;
				return this.options.listTypes.forEach(({ itemName: n }) => {
					e.state.schema.nodes[n] !== void 0 && bv(e, n) && (t = !0);
				}), t;
			},
			Backspace: ({ editor: e }) => {
				let t = !1;
				return this.options.listTypes.forEach(({ itemName: n, wrapperNames: r }) => {
					e.state.schema.nodes[n] !== void 0 && _v(e, n, r) && (t = !0);
				}), t;
			},
			"Mod-Backspace": ({ editor: e }) => {
				let t = !1;
				return this.options.listTypes.forEach(({ itemName: n, wrapperNames: r }) => {
					e.state.schema.nodes[n] !== void 0 && _v(e, n, r) && (t = !0);
				}), t;
			},
			Tab: ({ editor: e }) => {
				for (let { itemName: t, wrapperNames: n } of this.options.listTypes) if (e.state.schema.nodes[t] !== void 0 && xv(e, t, n)) return !0;
				return !1;
			}
		};
	}
}), Dv = RegExp(`^(\\s*)(${Z_})([.)])\\s+(.*)$`), Ov = /^\s/, kv = {
	heading: /^#{1,6}(?:\s|$)/,
	bulletItem: /^[-+*]\s+/,
	codeFence: /^(?:```|~~~)/,
	blockMath: /^\$\$/,
	thematicBreak: /^(?:(?:-[ \t]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})$/
};
function Av(e) {
	return Dv.test(e.trimStart());
}
function jv(e) {
	let t = e.trimStart();
	return kv.bulletItem.test(t) || Av(t) || kv.heading.test(t) || kv.thematicBreak.test(t) && !t.startsWith("-") || /^>\s?/.test(t) || kv.codeFence.test(t) || kv.blockMath.test(t);
}
function Mv(e) {
	return Object.values(kv).some((t) => t.test(e));
}
function Nv(e) {
	let t = [], n = [], r = !1;
	return e.forEach((e) => {
		if (r) {
			n.push(e);
			return;
		}
		if (e.trim() === "") {
			r = !0, n.push(e);
			return;
		}
		if (t.length > 0 && jv(e)) {
			r = !0, n.push(e);
			return;
		}
		t.push(e);
	}), {
		paragraphLines: t,
		blockLines: n
	};
}
function Pv(e) {
	let t = [], n = 0, r = 0;
	for (; n < e.length;) {
		let i = e[n], a = i.match(Dv);
		if (!a) break;
		let [, o, s, c, l] = a, u = o.length, d = parseInt(s, 10), f = isNaN(d) ? iv(s) : void 0, p = isNaN(d) ? av(s) : d, m = [l], h = n + 1, g = [i], _ = !1;
		for (; h < e.length;) {
			let t = e[h];
			if (t.match(Dv)) break;
			if (t.trim() === "") g.push(t), m.push(""), _ = !0, h += 1;
			else if (t.match(Ov)) {
				let e = t.length - t.trimStart().length, n = u + s.length + 1;
				g.push(t), m.push(t.slice(Math.min(e, n))), h += 1;
			} else {
				if (_ || Mv(t)) break;
				g.push(t), m.push(t), h += 1;
			}
		}
		t.push({
			indent: u,
			number: p,
			type: f,
			content: m.join("\n").trim(),
			contentLines: m,
			raw: g.join("\n")
		}), r = h, n = h;
	}
	return [t, r];
}
var Fv = RegExp(`^(${Z_})([.)])\\s+(.+)$`);
function Iv(e) {
	let t = e.split("\n").filter((e) => e.trim().length > 0);
	if (t.length === 0) return null;
	let n = [];
	for (let e of t) {
		let t = e.trim().match(Fv);
		if (!t) return null;
		n.push({
			marker: t[1],
			content: t[3]
		});
	}
	return sv(n.map((e) => e.marker)) ? {
		type: "orderedList",
		attrs: lv(n[0].marker),
		content: n.map((e) => ({
			type: "listItem",
			content: [{
				type: "paragraph",
				content: [{
					type: "text",
					text: e.content
				}]
			}]
		}))
	} : null;
}
function Lv(e, t, n) {
	let r = [], i = 0;
	for (; i < e.length;) {
		let a = e[i];
		if (a.indent === t) {
			let { paragraphLines: o, blockLines: s } = Nv(a.contentLines), c = o.join("\n").trim(), l = [];
			c && l.push({
				type: "paragraph",
				raw: c,
				tokens: n.inlineTokens(c)
			});
			let u = s.join("\n").trim();
			if (u) {
				let e = n.blockTokens(u);
				l.push(...e);
			}
			let d = i + 1, f = [];
			for (; d < e.length && e[d].indent > t;) f.push(e[d]), d += 1;
			if (f.length > 0) {
				let e = Lv(f, Math.min(...f.map((e) => e.indent)), n);
				l.push({
					type: "list",
					ordered: !0,
					start: f[0].number,
					typeMarker: f[0].type,
					items: e,
					raw: f.map((e) => e.raw).join("\n")
				});
			}
			r.push({
				type: "list_item",
				raw: a.raw,
				tokens: l
			}), i = d;
		} else i += 1;
	}
	return r;
}
function Rv(e, t) {
	return e.map((e) => {
		if (e.type !== "list_item") return t.parseChildren([e])[0];
		let n = [];
		return e.tokens && e.tokens.length > 0 && e.tokens.forEach((e) => {
			if (e.type === "paragraph" || e.type === "list" || e.type === "blockquote" || e.type === "code") n.push(...t.parseChildren([e]));
			else if (e.type === "text" && e.tokens) {
				let r = t.parseChildren([e]);
				n.push({
					type: "paragraph",
					content: r
				});
			} else {
				let r = t.parseChildren([e]);
				r.length > 0 && n.push(...r);
			}
		}), {
			type: "listItem",
			content: n
		};
	});
}
var zv = "listItem", Bv = "textStyle", Vv = /^(\d+)\.\s$/;
function Hv(e) {
	let t = e.match(/list-style-type\s*:\s*([^;]+)/i);
	if (!t) return null;
	switch (t[1].trim().toLowerCase()) {
		case "upper-roman": return "I";
		case "lower-roman": return "i";
		case "upper-alpha":
		case "upper-latin": return "A";
		case "lower-alpha":
		case "lower-latin": return "a";
		default: return null;
	}
}
var Uv = lm.create({
	name: "orderedList",
	addOptions() {
		return {
			itemTypeName: "listItem",
			HTMLAttributes: {},
			keepMarks: !1,
			keepAttributes: !1
		};
	},
	group: "block list",
	content() {
		return `${this.options.itemTypeName}+`;
	},
	addAttributes() {
		return {
			start: {
				default: 1,
				parseHTML: (e) => e.hasAttribute("start") ? parseInt(e.getAttribute("start") || "", 10) : 1
			},
			type: {
				default: null,
				parseHTML: (e) => {
					let t = e.getAttribute("type");
					if (t) return t;
					let n = e.getAttribute("style");
					if (n) {
						let e = Hv(n);
						if (e) return e;
					}
					let r = e.querySelector("li");
					if (r) {
						let e = r.getAttribute("style");
						if (e) {
							let t = Hv(e);
							if (t) return t;
						}
					}
					return null;
				}
			}
		};
	},
	parseHTML() {
		return [{ tag: "ol" }];
	},
	renderHTML({ HTMLAttributes: e }) {
		let { start: t, type: n, ...r } = e, i = N(this.options.HTMLAttributes, r);
		return t !== 1 && (i.start = t), n && n !== "1" && (i.type = n), [
			"ol",
			i,
			0
		];
	},
	markdownTokenName: "list",
	parseMarkdown: (e, t) => {
		if (e.type !== "list" || !e.ordered) return [];
		let n = e.start || 1, r = e.typeMarker, i = e.items ? Rv(e.items, t) : [], a = {};
		return n !== 1 && (a.start = n), r && (a.type = r), Object.keys(a).length > 0 ? {
			type: "orderedList",
			attrs: a,
			content: i
		} : {
			type: "orderedList",
			content: i
		};
	},
	renderMarkdown: (e, t) => e.content ? t.renderChildren(e.content, "\n") : "",
	markdownTokenizer: {
		name: "orderedList",
		level: "block",
		start: () => -1,
		tokenize: (e, t, n) => {
			let r = e.split("\n"), [i, a] = Pv(r);
			if (i.length === 0) return;
			let o = Lv(i, i[0].indent, n);
			if (o.length !== 0) return {
				type: "list",
				ordered: !0,
				start: i[0]?.number || 1,
				typeMarker: i[0]?.type,
				items: o,
				raw: r.slice(0, a).join("\n")
			};
		}
	},
	markdownOptions: { indentsContent: !0 },
	addCommands() {
		return { toggleOrderedList: () => ({ commands: e, chain: t }) => this.options.keepAttributes ? t().toggleList(this.name, this.options.itemTypeName, this.options.keepMarks).updateAttributes(zv, this.editor.getAttributes(Bv)).run() : e.toggleList(this.name, this.options.itemTypeName, this.options.keepMarks) };
	},
	addKeyboardShortcuts() {
		return { "Mod-Shift-7": () => this.editor.commands.toggleOrderedList() };
	},
	addProseMirrorPlugins() {
		return [new k({ props: { handlePaste: (e, t) => {
			if ((t.clipboardData?.getData("text/html"))?.trim()) return !1;
			let n = t.clipboardData?.getData("text/plain");
			if (!n) return !1;
			let r = Iv(n);
			if (!r) return !1;
			try {
				let t = e.state.schema.nodeFromJSON(r), n = e.state.tr.replaceSelectionWith(t);
				return e.dispatch(n), !0;
			} catch {
				return !1;
			}
		} } })];
	},
	addInputRules() {
		let e = (e, t) => (!t.attrs.type || t.attrs.type === "1") && t.childCount + t.attrs.start === +e[1], t = Zp({
			find: Vv,
			type: this.type,
			getAttributes: (e) => ({ start: +e[1] }),
			joinPredicate: e
		});
		return (this.options.keepMarks || this.options.keepAttributes) && (t = Zp({
			find: Vv,
			type: this.type,
			keepMarks: this.options.keepMarks,
			keepAttributes: this.options.keepAttributes,
			getAttributes: (e) => ({
				start: +e[1],
				...this.editor.getAttributes(Bv)
			}),
			joinPredicate: e,
			editor: this.editor
		})), [t];
	}
}), Wv = /^\s*(\[([( |x])?\])\s$/, Gv = "position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0", Kv = (e, t, n) => {
	var r;
	return (n == null || (r = n.checkboxLabel) == null ? void 0 : r.call(n, e, t)) || `Task item checkbox for ${e.textContent || "empty task item"}`;
}, qv = lm.create({
	name: "taskItem",
	addOptions() {
		return {
			nested: !1,
			HTMLAttributes: {},
			taskListTypeName: "taskList",
			a11y: void 0
		};
	},
	content() {
		return this.options.nested ? "paragraph block*" : "paragraph+";
	},
	defining: !0,
	addAttributes() {
		return { checked: {
			default: !1,
			keepOnSplit: !1,
			parseHTML: (e) => {
				let t = e.getAttribute("data-checked");
				return t === "" || t === "true";
			},
			renderHTML: (e) => ({ "data-checked": e.checked })
		} };
	},
	parseHTML() {
		return [{
			tag: `li[data-type="${this.name}"]`,
			priority: 51,
			contentElement: (e) => e.querySelector("div") ?? e
		}];
	},
	renderHTML({ node: e, HTMLAttributes: t }) {
		return [
			"li",
			N(this.options.HTMLAttributes, t, { "data-type": this.name }),
			[
				"label",
				["input", {
					type: "checkbox",
					checked: e.attrs.checked ? "checked" : null
				}],
				["span"]
			],
			["div", 0]
		];
	},
	parseMarkdown: (e, t) => {
		let n = [];
		if (e.tokens && e.tokens.length > 0 ? n.push(t.createNode("paragraph", {}, t.parseInline(e.tokens))) : e.text ? n.push(t.createNode("paragraph", {}, [t.createNode("text", { text: e.text })])) : n.push(t.createNode("paragraph", {}, [])), e.nestedTokens && e.nestedTokens.length > 0) {
			let r = t.parseChildren(e.nestedTokens);
			n.push(...r);
		}
		return t.createNode("taskItem", { checked: e.checked || !1 }, n);
	},
	renderMarkdown: (e, t) => rp(e, t, `- [${e.attrs?.checked ? "x" : " "}] `),
	addExtensions() {
		return this.options.nested ? [J_(this.name, [this.options.taskListTypeName])] : [];
	},
	addKeyboardShortcuts() {
		let e = {
			Enter: () => this.editor.commands.splitListItem(this.name),
			"Shift-Tab": () => this.editor.commands.liftListItem(this.name)
		};
		return this.options.nested ? {
			...e,
			Tab: () => this.editor.commands.sinkListItem(this.name)
		} : e;
	},
	addNodeView() {
		return ({ node: e, HTMLAttributes: t, getPos: n, editor: r }) => {
			let i = document.createElement("li"), a = document.createElement("label"), o = document.createElement("span"), s = document.createElement("input"), c = document.createElement("div");
			o.style.cssText = Gv;
			let l = (e) => {
				let t = Kv(e, e.attrs.checked, this.options.a11y);
				s.setAttribute("aria-label", t), o.textContent = t;
			};
			l(e), a.contentEditable = "false", s.type = "checkbox", s.addEventListener("mousedown", (e) => e.preventDefault()), s.addEventListener("change", (t) => {
				if (!r.isEditable && !this.options.onReadOnlyChecked) {
					s.checked = !s.checked;
					return;
				}
				let { checked: i } = t.target;
				r.isEditable && typeof n == "function" && r.chain().focus(void 0, { scrollIntoView: !1 }).command(({ tr: e }) => {
					let t = n();
					if (typeof t != "number") return !1;
					let r = e.doc.nodeAt(t);
					return e.setNodeMarkup(t, void 0, {
						...r?.attrs,
						checked: i
					}), !0;
				}).run(), !r.isEditable && this.options.onReadOnlyChecked && (this.options.onReadOnlyChecked(e, i) || (s.checked = !s.checked));
			}), Object.entries(this.options.HTMLAttributes).forEach(([e, t]) => {
				i.setAttribute(e, t);
			}), i.dataset.checked = e.attrs.checked, s.checked = e.attrs.checked, a.append(s, o), i.append(a, c), Object.entries(t).forEach(([e, t]) => {
				i.setAttribute(e, t);
			});
			let u = new Set(Object.keys(t));
			return {
				dom: i,
				contentDOM: c,
				update: (e) => {
					if (e.type !== this.type) return !1;
					i.dataset.checked = e.attrs.checked, s.checked = e.attrs.checked, l(e);
					let t = r.extensionManager.attributes, n = _u(e, t), a = new Set(Object.keys(n)), o = this.options.HTMLAttributes;
					return u.forEach((e) => {
						a.has(e) || (e in o ? i.setAttribute(e, o[e]) : i.removeAttribute(e));
					}), Object.entries(n).forEach(([e, t]) => {
						t == null ? e in o ? i.setAttribute(e, o[e]) : i.removeAttribute(e) : i.setAttribute(e, t);
					}), u = a, !0;
				}
			};
		};
	},
	addInputRules() {
		return [Zp({
			find: Wv,
			type: this.type,
			getAttributes: (e) => ({ checked: e[e.length - 1] === "x" })
		})];
	}
}), Jv = lm.create({
	name: "taskList",
	addOptions() {
		return {
			itemTypeName: "taskItem",
			HTMLAttributes: {}
		};
	},
	group: "block list",
	content() {
		return `${this.options.itemTypeName}+`;
	},
	parseHTML() {
		return [{
			tag: `ul[data-type="${this.name}"]`,
			priority: 51
		}];
	},
	renderHTML({ HTMLAttributes: e }) {
		return [
			"ul",
			N(this.options.HTMLAttributes, e, { "data-type": this.name }),
			0
		];
	},
	parseMarkdown: (e, t) => t.createNode("taskList", {}, t.parseChildren(e.items || [])),
	renderMarkdown: (e, t) => e.content ? t.renderChildren(e.content, "\n") : "",
	markdownTokenizer: {
		name: "taskList",
		level: "block",
		start(e) {
			let t = e.match(/^\s*[-+*]\s+\[([ xX])\]\s+/)?.index;
			return t === void 0 ? -1 : t;
		},
		tokenize(e, t, n) {
			let r = (e) => {
				let t = ep(e, {
					itemPattern: /^(\s*)([-+*])\s+\[([ xX])\]\s+(.*)$/,
					extractItemData: (e) => ({
						indentLevel: e[1].length,
						mainContent: e[4],
						checked: e[3].toLowerCase() === "x"
					}),
					createToken: (e, t) => ({
						type: "taskItem",
						raw: "",
						mainContent: e.mainContent,
						indentLevel: e.indentLevel,
						checked: e.checked,
						text: e.mainContent,
						tokens: n.inlineTokens(e.mainContent),
						nestedTokens: t
					}),
					customNestedParser: r
				}, n);
				if (t) {
					let r = {
						type: "taskList",
						raw: t.raw,
						items: t.items
					}, i = e.slice(t.raw.length);
					return i.trim() ? [r, ...n.blockTokens(i)] : [r];
				}
				return n.blockTokens(e);
			}, i = ep(e, {
				itemPattern: /^(\s*)([-+*])\s+\[([ xX])\]\s+(.*)$/,
				extractItemData: (e) => ({
					indentLevel: e[1].length,
					mainContent: e[4],
					checked: e[3].toLowerCase() === "x"
				}),
				createToken: (e, t) => ({
					type: "taskItem",
					raw: "",
					mainContent: e.mainContent,
					indentLevel: e.indentLevel,
					checked: e.checked,
					text: e.mainContent,
					tokens: n.inlineTokens(e.mainContent),
					nestedTokens: t
				}),
				customNestedParser: r
			}, n);
			if (i) return {
				type: "taskList",
				raw: i.raw,
				items: i.items
			};
		}
	},
	markdownOptions: { indentsContent: !0 },
	addCommands() {
		return { toggleTaskList: () => ({ commands: e }) => e.toggleList(this.name, this.options.itemTypeName) };
	},
	addKeyboardShortcuts() {
		return { "Mod-Shift-9": () => this.editor.commands.toggleTaskList() };
	}
}), Yv = P.create({
	name: "listKit",
	addExtensions() {
		let e = [];
		return this.options.bulletList !== !1 && e.push(W_.configure(this.options.bulletList)), this.options.listItem !== !1 && e.push(pv.configure(this.options.listItem)), this.options.listKeymap !== !1 && e.push(Ev.configure(this.options.listKeymap)), this.options.orderedList !== !1 && e.push(Uv.configure(this.options.orderedList)), this.options.taskItem !== !1 && e.push(qv.configure(this.options.taskItem)), this.options.taskList !== !1 && e.push(Jv.configure(this.options.taskList)), e;
	}
}), Xv = "&nbsp;", Zv = "\xA0", Qv = lm.create({
	name: "paragraph",
	priority: 1e3,
	addOptions() {
		return { HTMLAttributes: {} };
	},
	group: "block",
	content: "inline*",
	parseHTML() {
		return [{ tag: "p" }];
	},
	renderHTML({ HTMLAttributes: e }) {
		return [
			"p",
			N(this.options.HTMLAttributes, e),
			0
		];
	},
	parseMarkdown: (e, t) => {
		let n = e.tokens || [];
		if (n.length === 1 && n[0].type === "image") return t.parseChildren([n[0]]);
		let r = t.parseInline(n);
		return n.length === 1 && n[0].type === "text" && (n[0].raw === Xv || n[0].text === Xv || n[0].raw === Zv || n[0].text === Zv) && r.length === 1 && r[0].type === "text" && (r[0].text === Xv || r[0].text === Zv) ? t.createNode("paragraph", void 0, []) : t.createNode("paragraph", void 0, r);
	},
	renderMarkdown: (e, t, n) => {
		if (!e) return "";
		let r = Array.isArray(e.content) ? e.content : [];
		if (r.length === 0) {
			var i, a;
			let e = Array.isArray(n == null || (i = n.previousNode) == null ? void 0 : i.content) ? n.previousNode.content : [];
			return (n == null || (a = n.previousNode) == null ? void 0 : a.type) === "paragraph" && e.length === 0 ? Xv : "";
		}
		return t.renderChildren(r);
	},
	addCommands() {
		return { setParagraph: () => ({ commands: e }) => e.setNode(this.name) };
	},
	addKeyboardShortcuts() {
		return { "Mod-Alt-0": () => this.editor.commands.setParagraph() };
	}
}), $v = /(?:^|\s)(~~(?!\s+~~)((?:[^~]+))~~(?!\s+~~))$/, ey = /(?:^|\s)(~~(?!\s+~~)((?:[^~]+))~~(?!\s+~~))/g, ty = hp.create({
	name: "strike",
	addOptions() {
		return { HTMLAttributes: {} };
	},
	parseHTML() {
		return [
			{ tag: "s" },
			{ tag: "del" },
			{ tag: "strike" },
			{
				style: "text-decoration",
				consuming: !1,
				getAttrs: (e) => e.includes("line-through") ? {} : !1
			}
		];
	},
	renderHTML({ HTMLAttributes: e }) {
		return [
			"s",
			N(this.options.HTMLAttributes, e),
			0
		];
	},
	markdownTokenName: "del",
	parseMarkdown: (e, t) => t.applyMark("strike", t.parseInline(e.tokens || [])),
	renderMarkdown: (e, t) => `~~${t.renderChildren(e)}~~`,
	addCommands() {
		return {
			setStrike: () => ({ commands: e }) => e.setMark(this.name),
			toggleStrike: () => ({ commands: e }) => e.toggleMark(this.name),
			unsetStrike: () => ({ commands: e }) => e.unsetMark(this.name)
		};
	},
	addKeyboardShortcuts() {
		return { "Mod-Shift-s": () => this.editor.commands.toggleStrike() };
	},
	addInputRules() {
		return [qp({
			find: $v,
			type: this.type
		})];
	},
	addPasteRules() {
		return [dm({
			find: ey,
			type: this.type
		})];
	}
}), ny = lm.create({
	name: "text",
	group: "inline",
	parseMarkdown: (e) => ({
		type: "text",
		text: e.text || ""
	}),
	renderMarkdown: (e) => e.text || ""
}), ry = hp.create({
	name: "underline",
	addOptions() {
		return { HTMLAttributes: {} };
	},
	parseHTML() {
		return [{ tag: "u" }, {
			style: "text-decoration",
			consuming: !1,
			getAttrs: (e) => e.includes("underline") ? {} : !1
		}];
	},
	renderHTML({ HTMLAttributes: e }) {
		return [
			"u",
			N(this.options.HTMLAttributes, e),
			0
		];
	},
	parseMarkdown(e, t) {
		return t.applyMark(this.name || "underline", t.parseInline(e.tokens || []));
	},
	renderMarkdown(e, t) {
		return `++${t.renderChildren(e)}++`;
	},
	markdownTokenizer: {
		name: "underline",
		level: "inline",
		start(e) {
			return e.indexOf("++");
		},
		tokenize(e, t, n) {
			let r = /^(\+\+)([\s\S]+?)(\+\+)/.exec(e);
			if (!r) return;
			let i = r[2].trim();
			return {
				type: "underline",
				raw: r[0],
				text: i,
				tokens: n.inlineTokens(i)
			};
		}
	},
	addCommands() {
		return {
			setUnderline: () => ({ commands: e }) => e.setMark(this.name),
			toggleUnderline: () => ({ commands: e }) => e.toggleMark(this.name),
			unsetUnderline: () => ({ commands: e }) => e.unsetMark(this.name)
		};
	},
	addKeyboardShortcuts() {
		return {
			"Mod-u": () => this.editor.commands.toggleUnderline(),
			"Mod-U": () => this.editor.commands.toggleUnderline()
		};
	}
});
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/prosemirror-dropcursor@1.8.3/node_modules/prosemirror-dropcursor/dist/index.js
function iy(e = {}) {
	return new k({ view(t) {
		return new ay(t, e);
	} });
}
var ay = class {
	constructor(e, t) {
		this.editorView = e, this.cursorPos = null, this.element = null, this.timeout = -1, this.lastDragEvent = null, this.width = t.width ?? 1, this.color = t.color === !1 ? void 0 : t.color || "black", this.class = t.class, this.handlers = [
			"dragover",
			"dragend",
			"drop",
			"dragleave"
		].map((t) => {
			let n = (e) => {
				this[t](e);
			};
			return e.dom.addEventListener(t, n), {
				name: t,
				handler: n
			};
		});
	}
	destroy() {
		this.handlers.forEach(({ name: e, handler: t }) => this.editorView.dom.removeEventListener(e, t));
	}
	update(e, t) {
		if (this.cursorPos != null && t.doc != e.state.doc) {
			if (this.lastDragEvent) {
				let e = this.computeTarget(this.lastDragEvent);
				e == this.cursorPos ? this.updateOverlay() : this.setCursor(e);
			} else this.updateOverlay();
		}
	}
	setCursor(e) {
		e != this.cursorPos && (this.cursorPos = e, e == null ? (this.element.parentNode.removeChild(this.element), this.element = null) : this.updateOverlay());
	}
	updateOverlay() {
		let e = this.editorView.state.doc.resolve(this.cursorPos), t = !e.parent.inlineContent, n, r = this.editorView.dom, i = r.getBoundingClientRect(), a = i.width / r.offsetWidth, o = i.height / r.offsetHeight;
		if (t) {
			let t = e.nodeBefore, r = e.nodeAfter;
			if (t || r) {
				let e = this.editorView.nodeDOM(this.cursorPos - (t ? t.nodeSize : 0));
				if (e) {
					let i = e.getBoundingClientRect(), a = t ? i.bottom : i.top;
					t && r && (a = (a + this.editorView.nodeDOM(this.cursorPos).getBoundingClientRect().top) / 2);
					let s = this.width / 2 * o;
					n = {
						left: i.left,
						right: i.right,
						top: a - s,
						bottom: a + s
					};
				}
			}
		}
		if (!n) {
			let e = this.editorView.coordsAtPos(this.cursorPos), t = this.width / 2 * a;
			n = {
				left: e.left - t,
				right: e.left + t,
				top: e.top,
				bottom: e.bottom
			};
		}
		let s = this.editorView.dom.offsetParent;
		this.element || (this.element = s.appendChild(document.createElement("div")), this.class && (this.element.className = this.class), this.element.style.cssText = "position: absolute; z-index: 50; pointer-events: none;", this.color && (this.element.style.backgroundColor = this.color)), this.element.classList.toggle("prosemirror-dropcursor-block", t), this.element.classList.toggle("prosemirror-dropcursor-inline", !t);
		let c, l;
		if (!s || s == document.body && getComputedStyle(s).position == "static") c = -pageXOffset, l = -pageYOffset;
		else {
			let e = s.getBoundingClientRect(), t = e.width / s.offsetWidth, n = e.height / s.offsetHeight;
			c = e.left - s.scrollLeft * t, l = e.top - s.scrollTop * n;
		}
		this.element.style.left = (n.left - c) / a + "px", this.element.style.top = (n.top - l) / o + "px", this.element.style.width = (n.right - n.left) / a + "px", this.element.style.height = (n.bottom - n.top) / o + "px";
	}
	scheduleRemoval(e) {
		clearTimeout(this.timeout), this.timeout = setTimeout(() => this.setCursor(null), e);
	}
	computeTarget(e) {
		let t = this.editorView.posAtCoords({
			left: e.clientX,
			top: e.clientY
		}), n = t && t.inside >= 0 && this.editorView.state.doc.nodeAt(t.inside), r = n && n.type.spec.disableDropCursor, i = typeof r == "function" ? r(this.editorView, t, e) : r;
		if (!t || i) return null;
		let a = t.pos;
		if (this.editorView.dragging && this.editorView.dragging.slice) {
			let e = hn(this.editorView.state.doc, a, this.editorView.dragging.slice);
			e != null && (a = e);
		}
		return a;
	}
	dragover(e) {
		if (!this.editorView.editable) return;
		this.lastDragEvent = e;
		let t = this.computeTarget(e);
		t != null && (this.setCursor(t), this.scheduleRemoval(5e3));
	}
	dragend() {
		this.scheduleRemoval(20);
	}
	drop() {
		this.scheduleRemoval(20);
	}
	dragleave(e) {
		this.editorView.dom.contains(e.relatedTarget) || this.setCursor(null);
	}
}, oy = class e extends E {
	constructor(e) {
		super(e, e);
	}
	map(t, n) {
		let r = t.resolve(n.map(this.head));
		return e.valid(r) ? new e(r) : E.near(r);
	}
	content() {
		return S.empty;
	}
	eq(t) {
		return t instanceof e && t.head == this.head;
	}
	toJSON() {
		return {
			type: "gapcursor",
			pos: this.head
		};
	}
	static fromJSON(t, n) {
		if (typeof n.pos != "number") throw RangeError("Invalid input for GapCursor.fromJSON");
		return new e(t.resolve(n.pos));
	}
	getBookmark() {
		return new sy(this.anchor);
	}
	static valid(e) {
		let t = e.parent;
		if (t.inlineContent || !ly(e) || !uy(e)) return !1;
		let n = t.type.spec.allowGapCursor;
		if (n != null) return n;
		let r = t.contentMatchAt(e.index()).defaultType;
		return r && r.isTextblock;
	}
	static findGapCursorFrom(t, n, r = !1) {
		search: for (;;) {
			if (!r && e.valid(t)) return t;
			let i = t.pos, a = null;
			for (let r = t.depth;; r--) {
				let o = t.node(r);
				if (n > 0 ? t.indexAfter(r) < o.childCount : t.index(r) > 0) {
					a = o.child(n > 0 ? t.indexAfter(r) : t.index(r) - 1);
					break;
				}
				if (r == 0) return null;
				i += n;
				let s = t.doc.resolve(i);
				if (e.valid(s)) return s;
			}
			for (;;) {
				let o = n > 0 ? a.firstChild : a.lastChild;
				if (!o) {
					if (a.isAtom && !a.isText && !O.isSelectable(a)) {
						t = t.doc.resolve(i + a.nodeSize * n), r = !1;
						continue search;
					}
					break;
				}
				a = o, i += n;
				let s = t.doc.resolve(i);
				if (e.valid(s)) return s;
			}
			return null;
		}
	}
};
oy.prototype.visible = !1, oy.findFrom = oy.findGapCursorFrom, E.jsonID("gapcursor", oy);
var sy = class e {
	constructor(e) {
		this.pos = e;
	}
	map(t) {
		return new e(t.map(this.pos));
	}
	resolve(e) {
		let t = e.resolve(this.pos);
		return oy.valid(t) ? new oy(t) : E.near(t);
	}
};
function cy(e) {
	return e.isAtom || e.spec.isolating || e.spec.createGapCursor;
}
function ly(e) {
	for (let t = e.depth; t >= 0; t--) {
		let n = e.index(t), r = e.node(t);
		if (n == 0) {
			if (r.type.spec.isolating) return !0;
			continue;
		}
		for (let e = r.child(n - 1);; e = e.lastChild) {
			if (e.childCount == 0 && !e.inlineContent || cy(e.type)) return !0;
			if (e.inlineContent) return !1;
		}
	}
	return !0;
}
function uy(e) {
	for (let t = e.depth; t >= 0; t--) {
		let n = e.indexAfter(t), r = e.node(t);
		if (n == r.childCount) {
			if (r.type.spec.isolating) return !0;
			continue;
		}
		for (let e = r.child(n);; e = e.firstChild) {
			if (e.childCount == 0 && !e.inlineContent || cy(e.type)) return !0;
			if (e.inlineContent) return !1;
		}
	}
	return !0;
}
function dy() {
	return new k({ props: {
		decorations: gy,
		createSelectionBetween(e, t, n) {
			return t.pos == n.pos && oy.valid(n) ? new oy(n) : null;
		},
		handleClick: my,
		handleKeyDown: fy,
		handleDOMEvents: { beforeinput: hy }
	} });
}
var fy = Lc({
	ArrowLeft: py("horiz", -1),
	ArrowRight: py("horiz", 1),
	ArrowUp: py("vert", -1),
	ArrowDown: py("vert", 1)
});
function py(e, t) {
	let n = e == "vert" ? t > 0 ? "down" : "up" : t > 0 ? "right" : "left";
	return function(e, r, i) {
		let a = e.selection, o = t > 0 ? a.$to : a.$from, s = a.empty;
		if (a instanceof D) {
			if (!i.endOfTextblock(n) || o.depth == 0) return !1;
			s = !1, o = e.doc.resolve(t > 0 ? o.after() : o.before());
		}
		let c = oy.findGapCursorFrom(o, t, s);
		return c ? (r && r(e.tr.setSelection(new oy(c))), !0) : !1;
	};
}
function my(e, t, n) {
	if (!e || !e.editable) return !1;
	let r = e.state.doc.resolve(t);
	if (!oy.valid(r)) return !1;
	let i = e.posAtCoords({
		left: n.clientX,
		top: n.clientY
	});
	return i && i.inside > -1 && O.isSelectable(e.state.doc.nodeAt(i.inside)) ? !1 : (e.dispatch(e.state.tr.setSelection(new oy(r))), !0);
}
function hy(e, t) {
	if (t.inputType != "insertCompositionText" || !(e.state.selection instanceof oy)) return !1;
	let { $from: n } = e.state.selection, r = n.parent.contentMatchAt(n.index()).findWrapping(e.state.schema.nodes.text);
	if (!r) return !1;
	let i = b.empty;
	for (let e = r.length - 1; e >= 0; e--) i = b.from(r[e].createAndFill(null, i));
	let a = e.state.tr.replace(n.pos, n.pos, new S(i, 0, 0));
	return a.setSelection(D.near(a.doc.resolve(n.pos + 1))), e.dispatch(a), !1;
}
function gy(e) {
	if (!(e.selection instanceof oy)) return null;
	let t = document.createElement("div");
	return t.className = "ProseMirror-gapcursor", A.create(e.doc, [Ms.widget(e.selection.head, t, { key: "gapcursor" })]);
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/rope-sequence@1.3.4/node_modules/rope-sequence/dist/index.js
var _y = 200, vy = function() {};
vy.prototype.append = function(e) {
	return e.length ? (e = vy.from(e), !this.length && e || e.length < _y && this.leafAppend(e) || this.length < _y && e.leafPrepend(this) || this.appendInner(e)) : this;
}, vy.prototype.prepend = function(e) {
	return e.length ? vy.from(e).append(this) : this;
}, vy.prototype.appendInner = function(e) {
	return new by(this, e);
}, vy.prototype.slice = function(e, t) {
	return e === void 0 && (e = 0), t === void 0 && (t = this.length), e >= t ? vy.empty : this.sliceInner(Math.max(0, e), Math.min(this.length, t));
}, vy.prototype.get = function(e) {
	if (!(e < 0 || e >= this.length)) return this.getInner(e);
}, vy.prototype.forEach = function(e, t, n) {
	t === void 0 && (t = 0), n === void 0 && (n = this.length), t <= n ? this.forEachInner(e, t, n, 0) : this.forEachInvertedInner(e, t, n, 0);
}, vy.prototype.map = function(e, t, n) {
	t === void 0 && (t = 0), n === void 0 && (n = this.length);
	var r = [];
	return this.forEach(function(t, n) {
		return r.push(e(t, n));
	}, t, n), r;
}, vy.from = function(e) {
	return e instanceof vy ? e : e && e.length ? new yy(e) : vy.empty;
};
var yy = /* @__PURE__ */ function(e) {
	function t(t) {
		e.call(this), this.values = t;
	}
	e && (t.__proto__ = e), t.prototype = Object.create(e && e.prototype), t.prototype.constructor = t;
	var n = {
		length: { configurable: !0 },
		depth: { configurable: !0 }
	};
	return t.prototype.flatten = function() {
		return this.values;
	}, t.prototype.sliceInner = function(e, n) {
		return e == 0 && n == this.length ? this : new t(this.values.slice(e, n));
	}, t.prototype.getInner = function(e) {
		return this.values[e];
	}, t.prototype.forEachInner = function(e, t, n, r) {
		for (var i = t; i < n; i++) if (e(this.values[i], r + i) === !1) return !1;
	}, t.prototype.forEachInvertedInner = function(e, t, n, r) {
		for (var i = t - 1; i >= n; i--) if (e(this.values[i], r + i) === !1) return !1;
	}, t.prototype.leafAppend = function(e) {
		if (this.length + e.length <= _y) return new t(this.values.concat(e.flatten()));
	}, t.prototype.leafPrepend = function(e) {
		if (this.length + e.length <= _y) return new t(e.flatten().concat(this.values));
	}, n.length.get = function() {
		return this.values.length;
	}, n.depth.get = function() {
		return 0;
	}, Object.defineProperties(t.prototype, n), t;
}(vy);
vy.empty = new yy([]);
var by = /* @__PURE__ */ function(e) {
	function t(t, n) {
		e.call(this), this.left = t, this.right = n, this.length = t.length + n.length, this.depth = Math.max(t.depth, n.depth) + 1;
	}
	return e && (t.__proto__ = e), t.prototype = Object.create(e && e.prototype), t.prototype.constructor = t, t.prototype.flatten = function() {
		return this.left.flatten().concat(this.right.flatten());
	}, t.prototype.getInner = function(e) {
		return e < this.left.length ? this.left.get(e) : this.right.get(e - this.left.length);
	}, t.prototype.forEachInner = function(e, t, n, r) {
		var i = this.left.length;
		if (t < i && this.left.forEachInner(e, t, Math.min(n, i), r) === !1 || n > i && this.right.forEachInner(e, Math.max(t - i, 0), Math.min(this.length, n) - i, r + i) === !1) return !1;
	}, t.prototype.forEachInvertedInner = function(e, t, n, r) {
		var i = this.left.length;
		if (t > i && this.right.forEachInvertedInner(e, t - i, Math.max(n, i) - i, r + i) === !1 || n < i && this.left.forEachInvertedInner(e, Math.min(t, i), n, r) === !1) return !1;
	}, t.prototype.sliceInner = function(e, t) {
		if (e == 0 && t == this.length) return this;
		var n = this.left.length;
		return t <= n ? this.left.slice(e, t) : e >= n ? this.right.slice(e - n, t - n) : this.left.slice(e, n).append(this.right.slice(0, t - n));
	}, t.prototype.leafAppend = function(e) {
		var n = this.right.leafAppend(e);
		if (n) return new t(this.left, n);
	}, t.prototype.leafPrepend = function(e) {
		var n = this.left.leafPrepend(e);
		if (n) return new t(n, this.right);
	}, t.prototype.appendInner = function(e) {
		return this.left.depth >= Math.max(this.right.depth, e.depth) + 1 ? new t(this.left, new t(this.right, e)) : new t(this, e);
	}, t;
}(vy), xy = 500, Sy = class e {
	constructor(e, t) {
		this.items = e, this.eventCount = t;
	}
	popEvent(t, n) {
		if (this.eventCount == 0) return null;
		let r = this.items.length;
		for (;; r--) if (this.items.get(r - 1).selection) {
			--r;
			break;
		}
		let i, a;
		n && (i = this.remapping(r, this.items.length), a = i.maps.length);
		let o = t.tr, s, c, l = [], u = [];
		return this.items.forEach((t, n) => {
			if (!t.step) {
				i || (i = this.remapping(r, n + 1), a = i.maps.length), a--, u.push(t);
				return;
			}
			if (i) {
				u.push(new wy(t.map));
				let e = t.step.map(i.slice(a)), n;
				e && o.maybeStep(e).doc && (n = o.mapping.maps[o.mapping.maps.length - 1], l.push(new wy(n, void 0, void 0, l.length + u.length))), a--, n && i.appendMap(n, a);
			} else o.maybeStep(t.step);
			if (t.selection) return s = i ? t.selection.map(i.slice(a)) : t.selection, c = new e(this.items.slice(0, r).append(u.reverse().concat(l)), this.eventCount - 1), !1;
		}, this.items.length, 0), {
			remaining: c,
			transform: o,
			selection: s
		};
	}
	addTransform(t, n, r, i) {
		let a = [], o = this.eventCount, s = this.items, c = !i && s.length ? s.get(s.length - 1) : null;
		for (let e = 0; e < t.steps.length; e++) {
			let r = t.steps[e].invert(t.docs[e]), l = new wy(t.mapping.maps[e], r, n), u;
			(u = c && c.merge(l)) && (l = u, e ? a.pop() : s = s.slice(0, s.length - 1)), a.push(l), n &&= (o++, void 0), i || (c = l);
		}
		let l = o - r.depth;
		return l > Ey && (s = Cy(s, l), o -= l), new e(s.append(a), o);
	}
	remapping(e, t) {
		let n = new Mt();
		return this.items.forEach((t, r) => {
			let i = t.mirrorOffset != null && r - t.mirrorOffset >= e ? n.maps.length - t.mirrorOffset : void 0;
			n.appendMap(t.map, i);
		}, e, t), n;
	}
	addMaps(t) {
		return this.eventCount == 0 ? this : new e(this.items.append(t.map((e) => new wy(e))), this.eventCount);
	}
	rebased(t, n) {
		if (!this.eventCount) return this;
		let r = [], i = Math.max(0, this.items.length - n), a = t.mapping, o = t.steps.length, s = this.eventCount;
		this.items.forEach((e) => {
			e.selection && s--;
		}, i);
		let c = n;
		this.items.forEach((e) => {
			let n = a.getMirror(--c);
			if (n == null) return;
			o = Math.min(o, n);
			let i = a.maps[n];
			if (e.step) {
				let o = t.steps[n].invert(t.docs[n]), l = e.selection && e.selection.map(a.slice(c + 1, n));
				l && s++, r.push(new wy(i, o, l));
			} else r.push(new wy(i));
		}, i);
		let l = [];
		for (let e = n; e < o; e++) l.push(new wy(a.maps[e]));
		let u = this.items.slice(0, i).append(l).append(r), d = new e(u, s);
		return d.emptyItemCount() > xy && (d = d.compress(this.items.length - r.length)), d;
	}
	emptyItemCount() {
		let e = 0;
		return this.items.forEach((t) => {
			t.step || e++;
		}), e;
	}
	compress(t = this.items.length) {
		let n = this.remapping(0, t), r = n.maps.length, i = [], a = 0;
		return this.items.forEach((e, o) => {
			if (o >= t) i.push(e), e.selection && a++;
			else if (e.step) {
				let t = e.step.map(n.slice(r)), o = t && t.getMap();
				if (r--, o && n.appendMap(o, r), t) {
					let s = e.selection && e.selection.map(n.slice(r));
					s && a++;
					let c = new wy(o.invert(), t, s), l, u = i.length - 1;
					(l = i.length && i[u].merge(c)) ? i[u] = l : i.push(c);
				}
			} else e.map && r--;
		}, this.items.length, 0), new e(vy.from(i.reverse()), a);
	}
};
Sy.empty = new Sy(vy.empty, 0);
function Cy(e, t) {
	let n;
	return e.forEach((e, r) => {
		if (e.selection && t-- == 0) return n = r, !1;
	}), e.slice(n);
}
var wy = class e {
	constructor(e, t, n, r) {
		this.map = e, this.step = t, this.selection = n, this.mirrorOffset = r;
	}
	merge(t) {
		if (this.step && t.step && !t.selection) {
			let n = t.step.merge(this.step);
			if (n) return new e(n.getMap().invert(), n, this.selection);
		}
	}
}, Ty = class {
	constructor(e, t, n, r, i) {
		this.done = e, this.undone = t, this.prevRanges = n, this.prevTime = r, this.prevComposition = i;
	}
}, Ey = 20;
function Dy(e, t, n, r) {
	let i = n.getMeta(Fy), a;
	if (i) return i.historyState;
	n.getMeta(Iy) && (e = new Ty(e.done, e.undone, null, 0, -1));
	let o = n.getMeta("appendedTransaction");
	if (n.steps.length == 0) return e;
	if (o && o.getMeta(Fy)) return o.getMeta(Fy).redo ? new Ty(e.done.addTransform(n, void 0, r, Py(t)), e.undone, ky(n.mapping.maps), e.prevTime, e.prevComposition) : new Ty(e.done, e.undone.addTransform(n, void 0, r, Py(t)), null, e.prevTime, e.prevComposition);
	if (n.getMeta("addToHistory") !== !1 && !(o && o.getMeta("addToHistory") === !1)) {
		let i = n.getMeta("composition"), a = e.prevTime == 0 || !o && e.prevComposition != i && (e.prevTime < (n.time || 0) - r.newGroupDelay || !Oy(n, e.prevRanges)), s = o ? Ay(e.prevRanges, n.mapping) : ky(n.mapping.maps);
		return new Ty(e.done.addTransform(n, a ? t.selection.getBookmark() : void 0, r, Py(t)), Sy.empty, s, n.time, i ?? e.prevComposition);
	}
	return (a = n.getMeta("rebased")) ? new Ty(e.done.rebased(n, a), e.undone.rebased(n, a), Ay(e.prevRanges, n.mapping), e.prevTime, e.prevComposition) : new Ty(e.done.addMaps(n.mapping.maps), e.undone.addMaps(n.mapping.maps), Ay(e.prevRanges, n.mapping), e.prevTime, e.prevComposition);
}
function Oy(e, t) {
	if (!t) return !1;
	if (!e.docChanged) return !0;
	let n = !1;
	return e.mapping.maps[0].forEach((e, r) => {
		for (let i = 0; i < t.length; i += 2) e <= t[i + 1] && r >= t[i] && (n = !0);
	}), n;
}
function ky(e) {
	let t = [];
	for (let n = e.length - 1; n >= 0 && t.length == 0; n--) e[n].forEach((e, n, r, i) => t.push(r, i));
	return t;
}
function Ay(e, t) {
	if (!e) return null;
	let n = [];
	for (let r = 0; r < e.length; r += 2) {
		let i = t.map(e[r], 1), a = t.map(e[r + 1], -1);
		i <= a && n.push(i, a);
	}
	return n;
}
function jy(e, t, n) {
	let r = Py(t), i = Fy.get(t).spec.config, a = (n ? e.undone : e.done).popEvent(t, r);
	if (!a) return null;
	let o = a.selection.resolve(a.transform.doc), s = (n ? e.done : e.undone).addTransform(a.transform, t.selection.getBookmark(), i, r), c = new Ty(n ? s : a.remaining, n ? a.remaining : s, null, 0, -1);
	return a.transform.setSelection(o).setMeta(Fy, {
		redo: n,
		historyState: c
	});
}
var My = !1, Ny = null;
function Py(e) {
	let t = e.plugins;
	if (Ny != t) {
		My = !1, Ny = t;
		for (let e = 0; e < t.length; e++) if (t[e].spec.historyPreserveItems) {
			My = !0;
			break;
		}
	}
	return My;
}
var Fy = new ir("history"), Iy = new ir("closeHistory");
function Ly(e = {}) {
	return e = {
		depth: e.depth || 100,
		newGroupDelay: e.newGroupDelay || 500
	}, new k({
		key: Fy,
		state: {
			init() {
				return new Ty(Sy.empty, Sy.empty, null, 0, -1);
			},
			apply(t, n, r) {
				return Dy(n, r, t, e);
			}
		},
		config: e,
		props: { handleDOMEvents: { beforeinput(e, t) {
			let n = t.inputType, r = n == "historyUndo" ? zy : n == "historyRedo" ? By : null;
			return !r || !e.editable ? !1 : (t.preventDefault(), r(e.state, e.dispatch));
		} } }
	});
}
function Ry(e, t) {
	return (n, r) => {
		let i = Fy.getState(n);
		if (!i || (e ? i.undone : i.done).eventCount == 0) return !1;
		if (r) {
			let a = jy(i, n, e);
			a && r(t ? a.scrollIntoView() : a);
		}
		return !0;
	};
}
var zy = Ry(!1, !0), By = Ry(!0, !0);
P.create({
	name: "characterCount",
	addOptions() {
		return {
			limit: null,
			autoTrim: !0,
			mode: "textSize",
			textCounter: (e) => e.length,
			wordCounter: (e) => e.split(" ").filter((e) => e !== "").length
		};
	},
	addStorage() {
		return {
			characters: () => 0,
			words: () => 0
		};
	},
	onBeforeCreate() {
		this.storage.characters = (e) => {
			let t = e?.node || this.editor.state.doc;
			if ((e?.mode || this.options.mode) === "textSize") {
				let e = t.textBetween(0, t.content.size, void 0, " ");
				return this.options.textCounter(e);
			}
			return t.nodeSize;
		}, this.storage.words = (e) => {
			let t = e?.node || this.editor.state.doc, n = t.textBetween(0, t.content.size, " ", " ");
			return this.options.wordCounter(n);
		};
	},
	addProseMirrorPlugins() {
		let e = !1;
		return [new k({
			key: new ir("characterCount"),
			appendTransaction: (t, n, r) => {
				if (e) return;
				let i = this.options.limit, a = this.options.autoTrim;
				if (i == null || i === 0 || a === !1) {
					e = !0;
					return;
				}
				let o = this.storage.characters({ node: r.doc });
				if (o > i) {
					let t = o - i;
					console.warn(`[CharacterCount] Initial content exceeded limit of ${i} characters. Content was automatically trimmed.`);
					let n = r.tr.deleteRange(0, t);
					return e = !0, n;
				}
				e = !0;
			},
			filterTransaction: (e, t) => {
				let n = this.options.limit;
				if (!e.docChanged || n === 0 || n == null) return !0;
				let r = this.storage.characters({ node: t.doc }), i = this.storage.characters({ node: e.doc });
				if (i <= n || r > n && i > n && i <= r) return !0;
				if (r > n && i > n && i > r || !e.getMeta("paste")) return !1;
				let a = e.selection.$head.pos, o = a - (i - n), s = a;
				return e.deleteRange(o, s), !(this.storage.characters({ node: e.doc }) > n);
			}
		})];
	}
});
var Vy = P.create({
	name: "dropCursor",
	addOptions() {
		return {
			color: "currentColor",
			width: 1,
			class: void 0
		};
	},
	addProseMirrorPlugins() {
		return [iy(this.options)];
	}
});
P.create({
	name: "focus",
	addOptions() {
		return {
			className: "has-focus",
			mode: "all"
		};
	},
	addProseMirrorPlugins() {
		return [new k({
			key: new ir("focus"),
			props: { decorations: ({ doc: e, selection: t }) => {
				let { isEditable: n, isFocused: r } = this.editor, { anchor: i } = t, a = [];
				if (!n || !r) return A.create(e, []);
				let o = 0;
				this.options.mode === "deepest" && e.descendants((e, t) => {
					if (!e.isText) {
						if (!(i >= t && i <= t + e.nodeSize - 1)) return !1;
						o += 1;
					}
				});
				let s = 0;
				return e.descendants((e, t) => {
					if (e.isText || !(i >= t && i <= t + e.nodeSize - 1)) return !1;
					if (s += 1, this.options.mode === "deepest" && o - s > 0 || this.options.mode === "shallowest" && s > 1) return this.options.mode === "deepest";
					a.push(Ms.node(t, t + e.nodeSize, { class: this.options.className }));
				}), A.create(e, a);
			} }
		})];
	}
});
var Hy = P.create({
	name: "gapCursor",
	addProseMirrorPlugins() {
		return [dy()];
	},
	extendNodeSchema(e) {
		return { allowGapCursor: M(j(e, "allowGapCursor", {
			name: e.name,
			options: e.options,
			storage: e.storage
		})) ?? null };
	}
}), Uy = "placeholder", Wy = new ir("tiptap__placeholder");
function Gy(e) {
	let { editor: t, placeholder: n, dataAttribute: r, pos: i, node: a, isEmptyDoc: o, hasAnchor: s, classes: { emptyNode: c, emptyEditor: l } } = e, u = [c];
	return o && u.push(l), Ms.node(i, i + a.nodeSize, {
		class: u.join(" "),
		[r]: typeof n == "function" ? n({
			editor: t,
			node: a,
			pos: i,
			hasAnchor: s
		}) : n
	});
}
function Ky(e, t) {
	return typeof e == "function" ? e(t) : e;
}
function qy({ editor: e, options: t, dataAttribute: n, doc: r, selection: i, from: a, to: o }) {
	let { anchor: s } = i, c = [], l = e.isEmpty;
	return r.nodesBetween(a, o, (r, i) => {
		let a = s >= i && s <= i + r.nodeSize, o = !r.isLeaf && Zu(r);
		return r.type.isTextblock && (a || !t.showOnlyCurrent) && o && c.push(Gy({
			editor: e,
			isEmptyDoc: l,
			dataAttribute: n,
			hasAnchor: a,
			placeholder: t.placeholder,
			classes: {
				emptyEditor: t.emptyEditorClass,
				emptyNode: Ky(t.emptyNodeClass, {
					editor: e,
					node: r,
					pos: i,
					hasAnchor: a
				})
			},
			node: r,
			pos: i
		})), t.includeChildren;
	}), c;
}
function Jy({ editor: e, options: t, dataAttribute: n, doc: r, selection: i }) {
	if (!e.isEditable && t.showOnlyWhenEditable) return null;
	let { anchor: a } = i, o = [], s = e.isEmpty;
	if (t.showOnlyCurrent && !t.includeChildren) {
		let i = r.resolve(a), c = i.depth > 0 ? i.node(1) : i.nodeAfter, l = i.depth > 0 ? i.before(1) : a;
		if (c && c.type.isTextblock && Zu(c)) {
			let r = a >= l && a <= l + c.nodeSize;
			o.push(Gy({
				editor: e,
				isEmptyDoc: s,
				dataAttribute: n,
				hasAnchor: r,
				placeholder: t.placeholder,
				classes: {
					emptyEditor: t.emptyEditorClass,
					emptyNode: Ky(t.emptyNodeClass, {
						editor: e,
						node: c,
						pos: l,
						hasAnchor: r
					})
				},
				node: c,
				pos: l
			}));
		}
	} else o.push(...qy({
		editor: e,
		options: t,
		dataAttribute: n,
		doc: r,
		selection: i,
		from: 0,
		to: r.content.size
	}));
	return A.create(r, o);
}
function Yy(e, t) {
	let n = e.resolve(t);
	if (n.depth === 0) {
		let e = n.nodeAfter ?? n.nodeBefore;
		if (!e) return {
			from: t,
			to: t
		};
		let r = n.nodeAfter ? t : t - e.nodeSize;
		return {
			from: r,
			to: r + e.nodeSize
		};
	}
	let r = n.before(1);
	return {
		from: r,
		to: r + n.node(1).nodeSize
	};
}
function Xy(e, t) {
	return {
		from: Math.max(0, t.from - 1),
		to: Math.min(e.content.size, t.to - 1)
	};
}
function Zy(e, t, n) {
	let r = [];
	return e.forEach((e, i) => {
		let a = i, o = a + e.nodeSize, s = a + 1, c = o + 1;
		s < n && c > t && r.push({
			from: a,
			to: o
		});
	}), r;
}
function Qy(e) {
	if (e.length === 0) return [];
	let t = [...e].sort((e, t) => e.from - t.from), n = [{ ...t[0] }];
	for (let e = 1; e < t.length; e += 1) {
		let r = n[n.length - 1], i = t[e];
		i.from <= r.to ? r.to = Math.max(r.to, i.to) : n.push({ ...i });
	}
	return n;
}
function $y(e, t) {
	let n = Zy(e, t.from, t.to);
	return n.push(Xy(e, Yy(e, t.from))), t.to > t.from ? n.push(Xy(e, Yy(e, Math.min(t.to, e.content.size + 1) - 1))) : t.from < e.content.size + 1 && n.push(Xy(e, Yy(e, Math.min(t.from + 1, e.content.size)))), n;
}
function eb(e, t, n) {
	let r = [];
	if (e.docChanged) {
		let t = Lu(e);
		for (let e of t) r.push(...$y(n.doc, e.newRange));
	}
	return e.selectionSet && (r.push(Xy(n.doc, Yy(n.doc, e.mapping.map(t.selection.anchor)))), r.push(Xy(n.doc, Yy(n.doc, n.selection.anchor)))), Qy(r);
}
function tb(e, t, n) {
	let r = Math.max(0, Math.min(e, n.content.size));
	return {
		from: r,
		to: Math.max(r, Math.min(t, n.content.size))
	};
}
function nb({ decorations: e, ranges: t, editor: n, options: r, dataAttribute: i, doc: a, selection: o }) {
	let s = e;
	for (let e of t) {
		let { from: t, to: c } = tb(e.from, e.to, a), l = s.find(t, c).filter((e) => e.from >= t && e.to <= c);
		l.length && (s = s.remove(l));
		let u = qy({
			editor: n,
			options: r,
			dataAttribute: i,
			doc: a,
			selection: o,
			from: t,
			to: c
		});
		u.length && (s = s.add(a, u));
	}
	return s;
}
function rb({ editor: e, options: t, dataAttribute: n }) {
	return {
		init(r, i) {
			return Jy({
				editor: e,
				options: t,
				dataAttribute: n,
				doc: i.doc,
				selection: i.selection
			}) ?? A.empty;
		},
		apply(r, i, a, o) {
			return !r.docChanged && !r.selectionSet ? i : nb({
				decorations: i.map(r.mapping, r.doc),
				ranges: eb(r, a, o),
				editor: e,
				options: t,
				dataAttribute: n,
				doc: o.doc,
				selection: o.selection
			});
		}
	};
}
function ib(e) {
	return e.replace(/\s+/g, "-").replace(/[^a-zA-Z0-9-]/g, "").replace(/^[0-9-]+/, "").replace(/^-+/, "").toLowerCase();
}
function ab({ editor: e, options: t }) {
	let n = t.dataAttribute ? `data-${ib(t.dataAttribute)}` : `data-${Uy}`, r = t.showOnlyCurrent && !t.includeChildren;
	return new k({
		key: Wy,
		...r ? {} : { state: rb({
			editor: e,
			options: t,
			dataAttribute: n
		}) },
		props: { decorations: r ? ({ doc: r, selection: i }) => Jy({
			editor: e,
			options: t,
			dataAttribute: n,
			doc: r,
			selection: i
		}) : (n) => t.showOnlyWhenEditable && !e.isEditable ? A.empty : Wy.getState(n) ?? A.empty }
	});
}
P.create({
	name: "placeholder",
	addOptions() {
		return {
			emptyEditorClass: "is-editor-empty",
			emptyNodeClass: "is-empty",
			dataAttribute: Uy,
			placeholder: "Write something …",
			showOnlyWhenEditable: !0,
			showOnlyCurrent: !0,
			includeChildren: !1
		};
	},
	addProseMirrorPlugins() {
		return [ab({
			editor: this.editor,
			options: this.options
		})];
	}
});
function ob(e, t) {
	return !e.selection.empty && !Qu(e.selection) && t.isEditable;
}
function sb(e, t) {
	return ob(e, t) && !t.isFocused && !t.view.dragging;
}
function cb() {
	var e;
	(e = window.getSelection()) == null || e.removeAllRanges();
}
function lb(e) {
	e.focus();
}
P.create({
	name: "selection",
	addOptions() {
		return { className: "selection" };
	},
	addProseMirrorPlugins() {
		let { editor: e, options: t } = this;
		return [new k({
			key: new ir("selection"),
			props: {
				decorations(n) {
					return sb(n, e) ? A.create(n.doc, [Ms.inline(n.selection.from, n.selection.to, { class: t.className })]) : null;
				},
				handleDOMEvents: {
					blur(t) {
						return ob(t.state, e) && cb(), !1;
					},
					focus(t) {
						return ob(t.state, e) && requestAnimationFrame(() => {
							!e.isDestroyed && t.hasFocus() && lb(t);
						}), !1;
					}
				}
			}
		})];
	}
});
function ub({ types: e, node: t }) {
	return t && Array.isArray(e) && e.includes(t.type) || t?.type === e;
}
var db = P.create({
	name: "trailingNode",
	addOptions() {
		return {
			node: void 0,
			notAfter: []
		};
	},
	addProseMirrorPlugins() {
		let e = new ir(this.name), t = this.options.node || this.editor.schema.topNodeType.contentMatch.defaultType?.name || "paragraph", n = Object.entries(this.editor.schema.nodes).map(([, e]) => e).filter((e) => (this.options.notAfter || []).concat(t).includes(e.name));
		return [new k({
			key: e,
			appendTransaction: (n, r, i) => {
				let { doc: a, tr: o, schema: s } = i, c = e.getState(i), l = a.content.size, u = s.nodes[t];
				if (!n.some((e) => e.getMeta("skipTrailingNode")) && c) return o.insert(l, u.create());
			},
			state: {
				init: (e, t) => {
					let r = t.tr.doc.lastChild;
					return !ub({
						node: r,
						types: n
					});
				},
				apply: (e, t) => {
					if (!e.docChanged || e.getMeta("__uniqueIDTransaction")) return t;
					let r = e.doc.lastChild;
					return !ub({
						node: r,
						types: n
					});
				}
			}
		})];
	}
}), fb = P.create({
	name: "undoRedo",
	addOptions() {
		return {
			depth: 100,
			newGroupDelay: 500
		};
	},
	addCommands() {
		return {
			undo: () => ({ state: e, dispatch: t }) => zy(e, t),
			redo: () => ({ state: e, dispatch: t }) => By(e, t)
		};
	},
	addProseMirrorPlugins() {
		return [Ly(this.options)];
	},
	addKeyboardShortcuts() {
		return {
			"Mod-z": () => this.editor.commands.undo(),
			"Shift-Mod-z": () => this.editor.commands.redo(),
			"Mod-y": () => this.editor.commands.redo(),
			"Mod-я": () => this.editor.commands.undo(),
			"Shift-Mod-я": () => this.editor.commands.redo()
		};
	}
}), pb = /* @__PURE__ */ e({
	StarterKit: () => mb,
	default: () => hb
}), mb = P.create({
	name: "starterKit",
	addExtensions() {
		let e = [];
		return this.options.bold !== !1 && e.push(Qm.configure(this.options.bold)), this.options.blockquote !== !1 && e.push(qm.configure(this.options.blockquote)), this.options.bulletList !== !1 && e.push(W_.configure(this.options.bulletList)), this.options.code !== !1 && e.push(th.configure(this.options.code)), this.options.codeBlock !== !1 && e.push(ah.configure(this.options.codeBlock)), this.options.document !== !1 && e.push(oh.configure(this.options.document)), this.options.dropcursor !== !1 && e.push(Vy.configure(this.options.dropcursor)), this.options.gapcursor !== !1 && e.push(Hy.configure(this.options.gapcursor)), this.options.hardBreak !== !1 && e.push(sh.configure(this.options.hardBreak)), this.options.heading !== !1 && e.push(ch.configure(this.options.heading)), this.options.undoRedo !== !1 && e.push(fb.configure(this.options.undoRedo)), this.options.horizontalRule !== !1 && e.push(lh.configure(this.options.horizontalRule)), this.options.italic !== !1 && e.push(mh.configure(this.options.italic)), this.options.listItem !== !1 && e.push(pv.configure(this.options.listItem)), this.options.listKeymap !== !1 && e.push(Ev.configure(this.options?.listKeymap)), this.options.link !== !1 && e.push(L_.configure(this.options?.link)), this.options.orderedList !== !1 && e.push(Uv.configure(this.options.orderedList)), this.options.paragraph !== !1 && e.push(Qv.configure(this.options.paragraph)), this.options.strike !== !1 && e.push(ty.configure(this.options.strike)), this.options.text !== !1 && e.push(ny.configure(this.options.text)), this.options.underline !== !1 && e.push(ry.configure(this.options?.underline)), this.options.trailingNode !== !1 && e.push(db.configure(this.options?.trailingNode)), e;
	}
}), hb = mb;
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/marked@17.0.6/node_modules/marked/lib/marked.esm.js
function gb() {
	return {
		async: !1,
		breaks: !1,
		extensions: null,
		gfm: !0,
		hooks: null,
		pedantic: !1,
		renderer: null,
		silent: !1,
		tokenizer: null,
		walkTokens: null
	};
}
var _b = gb();
function vb(e) {
	_b = e;
}
var yb = { exec: () => null };
function R(e, t = "") {
	let n = typeof e == "string" ? e : e.source, r = {
		replace: (e, t) => {
			let i = typeof t == "string" ? t : t.source;
			return i = i.replace(xb.caret, "$1"), n = n.replace(e, i), r;
		},
		getRegex: () => new RegExp(n, t)
	};
	return r;
}
var bb = (() => {
	try {
		return !0;
	} catch {
		return !1;
	}
})(), xb = {
	codeRemoveIndent: /^(?: {1,4}| {0,3}\t)/gm,
	outputLinkReplace: /\\([\[\]])/g,
	indentCodeCompensation: /^(\s+)(?:```)/,
	beginningSpace: /^\s+/,
	endingHash: /#$/,
	startingSpaceChar: /^ /,
	endingSpaceChar: / $/,
	nonSpaceChar: /[^ ]/,
	newLineCharGlobal: /\n/g,
	tabCharGlobal: /\t/g,
	multipleSpaceGlobal: /\s+/g,
	blankLine: /^[ \t]*$/,
	doubleBlankLine: /\n[ \t]*\n[ \t]*$/,
	blockquoteStart: /^ {0,3}>/,
	blockquoteSetextReplace: /\n {0,3}((?:=+|-+) *)(?=\n|$)/g,
	blockquoteSetextReplace2: /^ {0,3}>[ \t]?/gm,
	listReplaceNesting: /^ {1,4}(?=( {4})*[^ ])/g,
	listIsTask: /^\[[ xX]\] +\S/,
	listReplaceTask: /^\[[ xX]\] +/,
	listTaskCheckbox: /\[[ xX]\]/,
	anyLine: /\n.*\n/,
	hrefBrackets: /^<(.*)>$/,
	tableDelimiter: /[:|]/,
	tableAlignChars: /^\||\| *$/g,
	tableRowBlankLine: /\n[ \t]*$/,
	tableAlignRight: /^ *-+: *$/,
	tableAlignCenter: /^ *:-+: *$/,
	tableAlignLeft: /^ *:-+ *$/,
	startATag: /^<a /i,
	endATag: /^<\/a>/i,
	startPreScriptTag: /^<(pre|code|kbd|script)(\s|>)/i,
	endPreScriptTag: /^<\/(pre|code|kbd|script)(\s|>)/i,
	startAngleBracket: /^</,
	endAngleBracket: />$/,
	pedanticHrefTitle: /^([^'"]*[^\s])\s+(['"])(.*)\2/,
	unicodeAlphaNumeric: /[\p{L}\p{N}]/u,
	escapeTest: /[&<>"']/,
	escapeReplace: /[&<>"']/g,
	escapeTestNoEncode: /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/,
	escapeReplaceNoEncode: /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/g,
	caret: /(^|[^\[])\^/g,
	percentDecode: /%25/g,
	findPipe: /\|/g,
	splitPipe: / \|/,
	slashPipe: /\\\|/g,
	carriageReturn: /\r\n|\r/g,
	spaceLine: /^ +$/gm,
	notSpaceStart: /^\S*/,
	endingNewline: /\n$/,
	listItemRegex: (e) => RegExp(`^( {0,3}${e})((?:[	 ][^\\n]*)?(?:\\n|$))`),
	nextBulletRegex: (e) => RegExp(`^ {0,${Math.min(3, e - 1)}}(?:[*+-]|\\d{1,9}[.)])((?:[ 	][^\\n]*)?(?:\\n|$))`),
	hrRegex: (e) => RegExp(`^ {0,${Math.min(3, e - 1)}}((?:- *){3,}|(?:_ *){3,}|(?:\\* *){3,})(?:\\n+|$)`),
	fencesBeginRegex: (e) => RegExp(`^ {0,${Math.min(3, e - 1)}}(?:\`\`\`|~~~)`),
	headingBeginRegex: (e) => RegExp(`^ {0,${Math.min(3, e - 1)}}#`),
	htmlBeginRegex: (e) => RegExp(`^ {0,${Math.min(3, e - 1)}}<(?:[a-z].*>|!--)`, "i"),
	blockquoteBeginRegex: (e) => RegExp(`^ {0,${Math.min(3, e - 1)}}>`)
}, Sb = /^(?:[ \t]*(?:\n|$))+/, Cb = /^((?: {4}| {0,3}\t)[^\n]+(?:\n(?:[ \t]*(?:\n|$))*)?)+/, wb = /^ {0,3}(`{3,}(?=[^`\n]*(?:\n|$))|~{3,})([^\n]*)(?:\n|$)(?:|([\s\S]*?)(?:\n|$))(?: {0,3}\1[~`]* *(?=\n|$)|$)/, Tb = /^ {0,3}((?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/, Eb = /^ {0,3}(#{1,6})(?=\s|$)(.*)(?:\n+|$)/, Db = / {0,3}(?:[*+-]|\d{1,9}[.)])/, Ob = /^(?!bull |blockCode|fences|blockquote|heading|html|table)((?:.|\n(?!\s*?\n|bull |blockCode|fences|blockquote|heading|html|table))+?)\n {0,3}(=+|-+) *(?:\n+|$)/, kb = R(Ob).replace(/bull/g, Db).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, / {0,3}#{1,6}/).replace(/html/g, / {0,3}<[^\n>]+>\n/).replace(/\|table/g, "").getRegex(), Ab = R(Ob).replace(/bull/g, Db).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, / {0,3}#{1,6}/).replace(/html/g, / {0,3}<[^\n>]+>\n/).replace(/table/g, / {0,3}\|?(?:[:\- ]*\|)+[\:\- ]*\n/).getRegex(), jb = /^([^\n]+(?:\n(?!hr|heading|lheading|blockquote|fences|list|html|table| +\n)[^\n]+)*)/, Mb = /^[^\n]+/, Nb = /(?!\s*\])(?:\\[\s\S]|[^\[\]\\])+/, Pb = R(/^ {0,3}\[(label)\]: *(?:\n[ \t]*)?([^<\s][^\s]*|<.*?>)(?:(?: +(?:\n[ \t]*)?| *\n[ \t]*)(title))? *(?:\n+|$)/).replace("label", Nb).replace("title", /(?:"(?:\\"?|[^"\\])*"|'[^'\n]*(?:\n[^'\n]+)*\n?'|\([^()]*\))/).getRegex(), Fb = R(/^(bull)([ \t][^\n]+?)?(?:\n|$)/).replace(/bull/g, Db).getRegex(), Ib = "address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|meta|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul", Lb = /<!--(?:-?>|[\s\S]*?(?:-->|$))/, Rb = R("^ {0,3}(?:<(script|pre|style|textarea)[\\s>][\\s\\S]*?(?:</\\1>[^\\n]*\\n+|$)|comment[^\\n]*(\\n+|$)|<\\?[\\s\\S]*?(?:\\?>\\n*|$)|<![A-Z][\\s\\S]*?(?:>\\n*|$)|<!\\[CDATA\\[[\\s\\S]*?(?:\\]\\]>\\n*|$)|</?(tag)(?: +|\\n|/?>)[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|<(?!script|pre|style|textarea)([a-z][\\w-]*)(?:attribute)*? */?>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|</(?!script|pre|style|textarea)[a-z][\\w-]*\\s*>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$))", "i").replace("comment", Lb).replace("tag", Ib).replace("attribute", / +[a-zA-Z:_][\w.:-]*(?: *= *"[^"\n]*"| *= *'[^'\n]*'| *= *[^\s"'=<>`]+)?/).getRegex(), zb = R(jb).replace("hr", Tb).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("|lheading", "").replace("|table", "").replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)])[ \\t]").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", Ib).getRegex(), Bb = {
	blockquote: R(/^( {0,3}> ?(paragraph|[^\n]*)(?:\n|$))+/).replace("paragraph", zb).getRegex(),
	code: Cb,
	def: Pb,
	fences: wb,
	heading: Eb,
	hr: Tb,
	html: Rb,
	lheading: kb,
	list: Fb,
	newline: Sb,
	paragraph: zb,
	table: yb,
	text: Mb
}, Vb = R("^ *([^\\n ].*)\\n {0,3}((?:\\| *)?:?-+:? *(?:\\| *:?-+:? *)*(?:\\| *)?)(?:\\n((?:(?! *\\n|hr|heading|blockquote|code|fences|list|html).*(?:\\n|$))*)\\n*|$)").replace("hr", Tb).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("blockquote", " {0,3}>").replace("code", "(?: {4}| {0,3}	)[^\\n]").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)])[ \\t]").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", Ib).getRegex(), Hb = {
	...Bb,
	lheading: Ab,
	table: Vb,
	paragraph: R(jb).replace("hr", Tb).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("|lheading", "").replace("table", Vb).replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)])[ \\t]").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", Ib).getRegex()
}, Ub = {
	...Bb,
	html: R("^ *(?:comment *(?:\\n|\\s*$)|<(tag)[\\s\\S]+?</\\1> *(?:\\n{2,}|\\s*$)|<tag(?:\"[^\"]*\"|'[^']*'|\\s[^'\"/>\\s]*)*?/?> *(?:\\n{2,}|\\s*$))").replace("comment", Lb).replace(/tag/g, "(?!(?:a|em|strong|small|s|cite|q|dfn|abbr|data|time|code|var|samp|kbd|sub|sup|i|b|u|mark|ruby|rt|rp|bdi|bdo|span|br|wbr|ins|del|img)\\b)\\w+(?!:|[^\\w\\s@]*@)\\b").getRegex(),
	def: /^ *\[([^\]]+)\]: *<?([^\s>]+)>?(?: +(["(][^\n]+[")]))? *(?:\n+|$)/,
	heading: /^(#{1,6})(.*)(?:\n+|$)/,
	fences: yb,
	lheading: /^(.+?)\n {0,3}(=+|-+) *(?:\n+|$)/,
	paragraph: R(jb).replace("hr", Tb).replace("heading", " *#{1,6} *[^\n]").replace("lheading", kb).replace("|table", "").replace("blockquote", " {0,3}>").replace("|fences", "").replace("|list", "").replace("|html", "").replace("|tag", "").getRegex()
}, Wb = /^\\([!"#$%&'()*+,\-./:;<=>?@\[\]\\^_`{|}~])/, Gb = /^(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/, Kb = /^( {2,}|\\)\n(?!\s*$)/, qb = /^(`+|[^`])(?:(?= {2,}\n)|[\s\S]*?(?:(?=[\\<!\[`*_]|\b_|$)|[^ ](?= {2,}\n)))/, Jb = /[\p{P}\p{S}]/u, Yb = /[\s\p{P}\p{S}]/u, Xb = /[^\s\p{P}\p{S}]/u, Zb = R(/^((?![*_])punctSpace)/, "u").replace(/punctSpace/g, Yb).getRegex(), Qb = /(?!~)[\p{P}\p{S}]/u, $b = /(?!~)[\s\p{P}\p{S}]/u, ex = /(?:[^\s\p{P}\p{S}]|~)/u, tx = R(/link|precode-code|html/, "g").replace("link", /\[(?:[^\[\]`]|(?<a>`+)[^`]+\k<a>(?!`))*?\]\((?:\\[\s\S]|[^\\\(\)]|\((?:\\[\s\S]|[^\\\(\)])*\))*\)/).replace("precode-", bb ? "(?<!`)()" : "(^^|[^`])").replace("code", /(?<b>`+)[^`]+\k<b>(?!`)/).replace("html", /<(?! )[^<>]*?>/).getRegex(), nx = /^(?:\*+(?:((?!\*)punct)|([^\s*]))?)|^_+(?:((?!_)punct)|([^\s_]))?/, rx = R(nx, "u").replace(/punct/g, Jb).getRegex(), ix = R(nx, "u").replace(/punct/g, Qb).getRegex(), ax = "^[^_*]*?__[^_*]*?\\*[^_*]*?(?=__)|[^*]+(?=[^*])|(?!\\*)punct(\\*+)(?=[\\s]|$)|notPunctSpace(\\*+)(?!\\*)(?=punctSpace|$)|(?!\\*)punctSpace(\\*+)(?=notPunctSpace)|[\\s](\\*+)(?!\\*)(?=punct)|(?!\\*)punct(\\*+)(?!\\*)(?=punct)|notPunctSpace(\\*+)(?=notPunctSpace)", ox = R(ax, "gu").replace(/notPunctSpace/g, Xb).replace(/punctSpace/g, Yb).replace(/punct/g, Jb).getRegex(), sx = R(ax, "gu").replace(/notPunctSpace/g, ex).replace(/punctSpace/g, $b).replace(/punct/g, Qb).getRegex(), cx = R("^[^_*]*?\\*\\*[^_*]*?_[^_*]*?(?=\\*\\*)|[^_]+(?=[^_])|(?!_)punct(_+)(?=[\\s]|$)|notPunctSpace(_+)(?!_)(?=punctSpace|$)|(?!_)punctSpace(_+)(?=notPunctSpace)|[\\s](_+)(?!_)(?=punct)|(?!_)punct(_+)(?!_)(?=punct)", "gu").replace(/notPunctSpace/g, Xb).replace(/punctSpace/g, Yb).replace(/punct/g, Jb).getRegex(), lx = R(/^~~?(?:((?!~)punct)|[^\s~])/, "u").replace(/punct/g, Jb).getRegex(), ux = R("^[^~]+(?=[^~])|(?!~)punct(~~?)(?=[\\s]|$)|notPunctSpace(~~?)(?!~)(?=punctSpace|$)|(?!~)punctSpace(~~?)(?=notPunctSpace)|[\\s](~~?)(?!~)(?=punct)|(?!~)punct(~~?)(?!~)(?=punct)|notPunctSpace(~~?)(?=notPunctSpace)", "gu").replace(/notPunctSpace/g, Xb).replace(/punctSpace/g, Yb).replace(/punct/g, Jb).getRegex(), dx = R(/\\(punct)/, "gu").replace(/punct/g, Jb).getRegex(), fx = R(/^<(scheme:[^\s\x00-\x1f<>]*|email)>/).replace("scheme", /[a-zA-Z][a-zA-Z0-9+.-]{1,31}/).replace("email", /[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+(@)[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+(?![-_])/).getRegex(), px = R(Lb).replace("(?:-->|$)", "-->").getRegex(), mx = R("^comment|^</[a-zA-Z][\\w:-]*\\s*>|^<[a-zA-Z][\\w-]*(?:attribute)*?\\s*/?>|^<\\?[\\s\\S]*?\\?>|^<![a-zA-Z]+\\s[\\s\\S]*?>|^<!\\[CDATA\\[[\\s\\S]*?\\]\\]>").replace("comment", px).replace("attribute", /\s+[a-zA-Z:_][\w.:-]*(?:\s*=\s*"[^"]*"|\s*=\s*'[^']*'|\s*=\s*[^\s"'=<>`]+)?/).getRegex(), hx = /(?:\[(?:\\[\s\S]|[^\[\]\\])*\]|\\[\s\S]|`+(?!`)[^`]*?`+(?!`)|``+(?=\])|[^\[\]\\`])*?/, gx = R(/^!?\[(label)\]\(\s*(href)(?:(?:[ \t]+(?:\n[ \t]*)?|\n[ \t]*)(title))?\s*\)/).replace("label", hx).replace("href", /<(?:\\.|[^\n<>\\])+>|[^ \t\n\x00-\x1f]*/).replace("title", /"(?:\\"?|[^"\\])*"|'(?:\\'?|[^'\\])*'|\((?:\\\)?|[^)\\])*\)/).getRegex(), _x = R(/^!?\[(label)\]\[(ref)\]/).replace("label", hx).replace("ref", Nb).getRegex(), vx = R(/^!?\[(ref)\](?:\[\])?/).replace("ref", Nb).getRegex(), yx = R("reflink|nolink(?!\\()", "g").replace("reflink", _x).replace("nolink", vx).getRegex(), bx = /[hH][tT][tT][pP][sS]?|[fF][tT][pP]/, xx = {
	_backpedal: yb,
	anyPunctuation: dx,
	autolink: fx,
	blockSkip: tx,
	br: Kb,
	code: Gb,
	del: yb,
	delLDelim: yb,
	delRDelim: yb,
	emStrongLDelim: rx,
	emStrongRDelimAst: ox,
	emStrongRDelimUnd: cx,
	escape: Wb,
	link: gx,
	nolink: vx,
	punctuation: Zb,
	reflink: _x,
	reflinkSearch: yx,
	tag: mx,
	text: qb,
	url: yb
}, Sx = {
	...xx,
	link: R(/^!?\[(label)\]\((.*?)\)/).replace("label", hx).getRegex(),
	reflink: R(/^!?\[(label)\]\s*\[([^\]]*)\]/).replace("label", hx).getRegex()
}, Cx = {
	...xx,
	emStrongRDelimAst: sx,
	emStrongLDelim: ix,
	delLDelim: lx,
	delRDelim: ux,
	url: R(/^((?:protocol):\/\/|www\.)(?:[a-zA-Z0-9\-]+\.?)+[^\s<]*|^email/).replace("protocol", bx).replace("email", /[A-Za-z0-9._+-]+(@)[a-zA-Z0-9-_]+(?:\.[a-zA-Z0-9-_]*[a-zA-Z0-9])+(?![-_])/).getRegex(),
	_backpedal: /(?:[^?!.,:;*_'"~()&]+|\([^)]*\)|&(?![a-zA-Z0-9]+;$)|[?!.,:;*_'"~)]+(?!$))+/,
	del: /^(~~?)(?=[^\s~])((?:\\[\s\S]|[^\\])*?(?:\\[\s\S]|[^\s~\\]))\1(?=[^~]|$)/,
	text: R(/^([`~]+|[^`~])(?:(?= {2,}\n)|(?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)|[\s\S]*?(?:(?=[\\<!\[`*~_]|\b_|protocol:\/\/|www\.|$)|[^ ](?= {2,}\n)|[^a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-](?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)))/).replace("protocol", bx).getRegex()
}, wx = {
	...Cx,
	br: R(Kb).replace("{2,}", "*").getRegex(),
	text: R(Cx.text).replace("\\b_", "\\b_| {2,}\\n").replace(/\{2,\}/g, "*").getRegex()
}, Tx = {
	normal: Bb,
	gfm: Hb,
	pedantic: Ub
}, Ex = {
	normal: xx,
	gfm: Cx,
	breaks: wx,
	pedantic: Sx
}, Dx = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
}, Ox = (e) => Dx[e];
function kx(e, t) {
	if (t) {
		if (xb.escapeTest.test(e)) return e.replace(xb.escapeReplace, Ox);
	} else if (xb.escapeTestNoEncode.test(e)) return e.replace(xb.escapeReplaceNoEncode, Ox);
	return e;
}
function Ax(e) {
	try {
		e = encodeURI(e).replace(xb.percentDecode, "%");
	} catch {
		return null;
	}
	return e;
}
function jx(e, t) {
	let n = e.replace(xb.findPipe, (e, t, n) => {
		let r = !1, i = t;
		for (; --i >= 0 && n[i] === "\\";) r = !r;
		return r ? "|" : " |";
	}).split(xb.splitPipe), r = 0;
	if (n[0].trim() || n.shift(), n.length > 0 && !n.at(-1)?.trim() && n.pop(), t) {
		if (n.length > t) n.splice(t);
		else for (; n.length < t;) n.push("");
	}
	for (; r < n.length; r++) n[r] = n[r].trim().replace(xb.slashPipe, "|");
	return n;
}
function Mx(e, t, n) {
	let r = e.length;
	if (r === 0) return "";
	let i = 0;
	for (; i < r;) {
		let a = e.charAt(r - i - 1);
		if (a === t && !n) i++;
		else if (a !== t && n) i++;
		else break;
	}
	return e.slice(0, r - i);
}
function Nx(e, t) {
	if (e.indexOf(t[1]) === -1) return -1;
	let n = 0;
	for (let r = 0; r < e.length; r++) if (e[r] === "\\") r++;
	else if (e[r] === t[0]) n++;
	else if (e[r] === t[1] && (n--, n < 0)) return r;
	return n > 0 ? -2 : -1;
}
function Px(e, t = 0) {
	let n = t, r = "";
	for (let t of e) if (t === "	") {
		let e = 4 - n % 4;
		r += " ".repeat(e), n += e;
	} else r += t, n++;
	return r;
}
function Fx(e, t, n, r, i) {
	let a = t.href, o = t.title || null, s = e[1].replace(i.other.outputLinkReplace, "$1");
	r.state.inLink = !0;
	let c = {
		type: e[0].charAt(0) === "!" ? "image" : "link",
		raw: n,
		href: a,
		title: o,
		text: s,
		tokens: r.inlineTokens(s)
	};
	return r.state.inLink = !1, c;
}
function Ix(e, t, n) {
	let r = e.match(n.other.indentCodeCompensation);
	if (r === null) return t;
	let i = r[1];
	return t.split("\n").map((e) => {
		let t = e.match(n.other.beginningSpace);
		if (t === null) return e;
		let [r] = t;
		return r.length >= i.length ? e.slice(i.length) : e;
	}).join("\n");
}
var Lx = class {
	options;
	rules;
	lexer;
	constructor(e) {
		this.options = e || _b;
	}
	space(e) {
		let t = this.rules.block.newline.exec(e);
		if (t && t[0].length > 0) return {
			type: "space",
			raw: t[0]
		};
	}
	code(e) {
		let t = this.rules.block.code.exec(e);
		if (t) {
			let e = t[0].replace(this.rules.other.codeRemoveIndent, "");
			return {
				type: "code",
				raw: t[0],
				codeBlockStyle: "indented",
				text: this.options.pedantic ? e : Mx(e, "\n")
			};
		}
	}
	fences(e) {
		let t = this.rules.block.fences.exec(e);
		if (t) {
			let e = t[0], n = Ix(e, t[3] || "", this.rules);
			return {
				type: "code",
				raw: e,
				lang: t[2] ? t[2].trim().replace(this.rules.inline.anyPunctuation, "$1") : t[2],
				text: n
			};
		}
	}
	heading(e) {
		let t = this.rules.block.heading.exec(e);
		if (t) {
			let e = t[2].trim();
			if (this.rules.other.endingHash.test(e)) {
				let t = Mx(e, "#");
				(this.options.pedantic || !t || this.rules.other.endingSpaceChar.test(t)) && (e = t.trim());
			}
			return {
				type: "heading",
				raw: t[0],
				depth: t[1].length,
				text: e,
				tokens: this.lexer.inline(e)
			};
		}
	}
	hr(e) {
		let t = this.rules.block.hr.exec(e);
		if (t) return {
			type: "hr",
			raw: Mx(t[0], "\n")
		};
	}
	blockquote(e) {
		let t = this.rules.block.blockquote.exec(e);
		if (t) {
			let e = Mx(t[0], "\n").split("\n"), n = "", r = "", i = [];
			for (; e.length > 0;) {
				let t = !1, a = [], o = 0;
				for (; o < e.length; o++) if (this.rules.other.blockquoteStart.test(e[o])) a.push(e[o]), t = !0;
				else if (!t) a.push(e[o]);
				else break;
				e = e.slice(o);
				let s = a.join("\n"), c = s.replace(this.rules.other.blockquoteSetextReplace, "\n    $1").replace(this.rules.other.blockquoteSetextReplace2, "");
				n = n ? `${n}
${s}` : s, r = r ? `${r}
${c}` : c;
				let l = this.lexer.state.top;
				if (this.lexer.state.top = !0, this.lexer.blockTokens(c, i, !0), this.lexer.state.top = l, e.length === 0) break;
				let u = i.at(-1);
				if (u?.type === "code") break;
				if (u?.type === "blockquote") {
					let t = u, a = t.raw + "\n" + e.join("\n"), o = this.blockquote(a);
					i[i.length - 1] = o, n = n.substring(0, n.length - t.raw.length) + o.raw, r = r.substring(0, r.length - t.text.length) + o.text;
					break;
				}
				if (u?.type === "list") {
					let t = u, a = t.raw + "\n" + e.join("\n"), o = this.list(a);
					i[i.length - 1] = o, n = n.substring(0, n.length - u.raw.length) + o.raw, r = r.substring(0, r.length - t.raw.length) + o.raw, e = a.substring(i.at(-1).raw.length).split("\n");
					continue;
				}
			}
			return {
				type: "blockquote",
				raw: n,
				tokens: i,
				text: r
			};
		}
	}
	list(e) {
		let t = this.rules.block.list.exec(e);
		if (t) {
			let n = t[1].trim(), r = n.length > 1, i = {
				type: "list",
				raw: "",
				ordered: r,
				start: r ? +n.slice(0, -1) : "",
				loose: !1,
				items: []
			};
			n = r ? `\\d{1,9}\\${n.slice(-1)}` : `\\${n}`, this.options.pedantic && (n = r ? n : "[*+-]");
			let a = this.rules.other.listItemRegex(n), o = !1;
			for (; e;) {
				let n = !1, r = "", s = "";
				if (!(t = a.exec(e)) || this.rules.block.hr.test(e)) break;
				r = t[0], e = e.substring(r.length);
				let c = Px(t[2].split("\n", 1)[0], t[1].length), l = e.split("\n", 1)[0], u = !c.trim(), d = 0;
				if (this.options.pedantic ? (d = 2, s = c.trimStart()) : u ? d = t[1].length + 1 : (d = c.search(this.rules.other.nonSpaceChar), d = d > 4 ? 1 : d, s = c.slice(d), d += t[1].length), u && this.rules.other.blankLine.test(l) && (r += l + "\n", e = e.substring(l.length + 1), n = !0), !n) {
					let t = this.rules.other.nextBulletRegex(d), n = this.rules.other.hrRegex(d), i = this.rules.other.fencesBeginRegex(d), a = this.rules.other.headingBeginRegex(d), o = this.rules.other.htmlBeginRegex(d), f = this.rules.other.blockquoteBeginRegex(d);
					for (; e;) {
						let p = e.split("\n", 1)[0], m;
						if (l = p, this.options.pedantic ? (l = l.replace(this.rules.other.listReplaceNesting, "  "), m = l) : m = l.replace(this.rules.other.tabCharGlobal, "    "), i.test(l) || a.test(l) || o.test(l) || f.test(l) || t.test(l) || n.test(l)) break;
						if (m.search(this.rules.other.nonSpaceChar) >= d || !l.trim()) s += "\n" + m.slice(d);
						else {
							if (u || c.replace(this.rules.other.tabCharGlobal, "    ").search(this.rules.other.nonSpaceChar) >= 4 || i.test(c) || a.test(c) || n.test(c)) break;
							s += "\n" + l;
						}
						u = !l.trim(), r += p + "\n", e = e.substring(p.length + 1), c = m.slice(d);
					}
				}
				i.loose || (o ? i.loose = !0 : this.rules.other.doubleBlankLine.test(r) && (o = !0)), i.items.push({
					type: "list_item",
					raw: r,
					task: !!this.options.gfm && this.rules.other.listIsTask.test(s),
					loose: !1,
					text: s,
					tokens: []
				}), i.raw += r;
			}
			let s = i.items.at(-1);
			if (s) s.raw = s.raw.trimEnd(), s.text = s.text.trimEnd();
			else return;
			i.raw = i.raw.trimEnd();
			for (let e of i.items) {
				if (this.lexer.state.top = !1, e.tokens = this.lexer.blockTokens(e.text, []), e.task) {
					if (e.text = e.text.replace(this.rules.other.listReplaceTask, ""), e.tokens[0]?.type === "text" || e.tokens[0]?.type === "paragraph") {
						e.tokens[0].raw = e.tokens[0].raw.replace(this.rules.other.listReplaceTask, ""), e.tokens[0].text = e.tokens[0].text.replace(this.rules.other.listReplaceTask, "");
						for (let e = this.lexer.inlineQueue.length - 1; e >= 0; e--) if (this.rules.other.listIsTask.test(this.lexer.inlineQueue[e].src)) {
							this.lexer.inlineQueue[e].src = this.lexer.inlineQueue[e].src.replace(this.rules.other.listReplaceTask, "");
							break;
						}
					}
					let t = this.rules.other.listTaskCheckbox.exec(e.raw);
					if (t) {
						let n = {
							type: "checkbox",
							raw: t[0] + " ",
							checked: t[0] !== "[ ]"
						};
						e.checked = n.checked, i.loose ? e.tokens[0] && ["paragraph", "text"].includes(e.tokens[0].type) && "tokens" in e.tokens[0] && e.tokens[0].tokens ? (e.tokens[0].raw = n.raw + e.tokens[0].raw, e.tokens[0].text = n.raw + e.tokens[0].text, e.tokens[0].tokens.unshift(n)) : e.tokens.unshift({
							type: "paragraph",
							raw: n.raw,
							text: n.raw,
							tokens: [n]
						}) : e.tokens.unshift(n);
					}
				}
				if (!i.loose) {
					let t = e.tokens.filter((e) => e.type === "space");
					i.loose = t.length > 0 && t.some((e) => this.rules.other.anyLine.test(e.raw));
				}
			}
			if (i.loose) for (let e of i.items) {
				e.loose = !0;
				for (let t of e.tokens) t.type === "text" && (t.type = "paragraph");
			}
			return i;
		}
	}
	html(e) {
		let t = this.rules.block.html.exec(e);
		if (t) return {
			type: "html",
			block: !0,
			raw: t[0],
			pre: t[1] === "pre" || t[1] === "script" || t[1] === "style",
			text: t[0]
		};
	}
	def(e) {
		let t = this.rules.block.def.exec(e);
		if (t) {
			let e = t[1].toLowerCase().replace(this.rules.other.multipleSpaceGlobal, " "), n = t[2] ? t[2].replace(this.rules.other.hrefBrackets, "$1").replace(this.rules.inline.anyPunctuation, "$1") : "", r = t[3] ? t[3].substring(1, t[3].length - 1).replace(this.rules.inline.anyPunctuation, "$1") : t[3];
			return {
				type: "def",
				tag: e,
				raw: t[0],
				href: n,
				title: r
			};
		}
	}
	table(e) {
		let t = this.rules.block.table.exec(e);
		if (!t || !this.rules.other.tableDelimiter.test(t[2])) return;
		let n = jx(t[1]), r = t[2].replace(this.rules.other.tableAlignChars, "").split("|"), i = t[3]?.trim() ? t[3].replace(this.rules.other.tableRowBlankLine, "").split("\n") : [], a = {
			type: "table",
			raw: t[0],
			header: [],
			align: [],
			rows: []
		};
		if (n.length === r.length) {
			for (let e of r) this.rules.other.tableAlignRight.test(e) ? a.align.push("right") : this.rules.other.tableAlignCenter.test(e) ? a.align.push("center") : this.rules.other.tableAlignLeft.test(e) ? a.align.push("left") : a.align.push(null);
			for (let e = 0; e < n.length; e++) a.header.push({
				text: n[e],
				tokens: this.lexer.inline(n[e]),
				header: !0,
				align: a.align[e]
			});
			for (let e of i) a.rows.push(jx(e, a.header.length).map((e, t) => ({
				text: e,
				tokens: this.lexer.inline(e),
				header: !1,
				align: a.align[t]
			})));
			return a;
		}
	}
	lheading(e) {
		let t = this.rules.block.lheading.exec(e);
		if (t) {
			let e = t[1].trim();
			return {
				type: "heading",
				raw: t[0],
				depth: t[2].charAt(0) === "=" ? 1 : 2,
				text: e,
				tokens: this.lexer.inline(e)
			};
		}
	}
	paragraph(e) {
		let t = this.rules.block.paragraph.exec(e);
		if (t) {
			let e = t[1].charAt(t[1].length - 1) === "\n" ? t[1].slice(0, -1) : t[1];
			return {
				type: "paragraph",
				raw: t[0],
				text: e,
				tokens: this.lexer.inline(e)
			};
		}
	}
	text(e) {
		let t = this.rules.block.text.exec(e);
		if (t) return {
			type: "text",
			raw: t[0],
			text: t[0],
			tokens: this.lexer.inline(t[0])
		};
	}
	escape(e) {
		let t = this.rules.inline.escape.exec(e);
		if (t) return {
			type: "escape",
			raw: t[0],
			text: t[1]
		};
	}
	tag(e) {
		let t = this.rules.inline.tag.exec(e);
		if (t) return !this.lexer.state.inLink && this.rules.other.startATag.test(t[0]) ? this.lexer.state.inLink = !0 : this.lexer.state.inLink && this.rules.other.endATag.test(t[0]) && (this.lexer.state.inLink = !1), !this.lexer.state.inRawBlock && this.rules.other.startPreScriptTag.test(t[0]) ? this.lexer.state.inRawBlock = !0 : this.lexer.state.inRawBlock && this.rules.other.endPreScriptTag.test(t[0]) && (this.lexer.state.inRawBlock = !1), {
			type: "html",
			raw: t[0],
			inLink: this.lexer.state.inLink,
			inRawBlock: this.lexer.state.inRawBlock,
			block: !1,
			text: t[0]
		};
	}
	link(e) {
		let t = this.rules.inline.link.exec(e);
		if (t) {
			let e = t[2].trim();
			if (!this.options.pedantic && this.rules.other.startAngleBracket.test(e)) {
				if (!this.rules.other.endAngleBracket.test(e)) return;
				let t = Mx(e.slice(0, -1), "\\");
				if ((e.length - t.length) % 2 == 0) return;
			} else {
				let e = Nx(t[2], "()");
				if (e === -2) return;
				if (e > -1) {
					let n = (t[0].indexOf("!") === 0 ? 5 : 4) + t[1].length + e;
					t[2] = t[2].substring(0, e), t[0] = t[0].substring(0, n).trim(), t[3] = "";
				}
			}
			let n = t[2], r = "";
			if (this.options.pedantic) {
				let e = this.rules.other.pedanticHrefTitle.exec(n);
				e && (n = e[1], r = e[3]);
			} else r = t[3] ? t[3].slice(1, -1) : "";
			return n = n.trim(), this.rules.other.startAngleBracket.test(n) && (n = this.options.pedantic && !this.rules.other.endAngleBracket.test(e) ? n.slice(1) : n.slice(1, -1)), Fx(t, {
				href: n && n.replace(this.rules.inline.anyPunctuation, "$1"),
				title: r && r.replace(this.rules.inline.anyPunctuation, "$1")
			}, t[0], this.lexer, this.rules);
		}
	}
	reflink(e, t) {
		let n;
		if ((n = this.rules.inline.reflink.exec(e)) || (n = this.rules.inline.nolink.exec(e))) {
			let e = t[(n[2] || n[1]).replace(this.rules.other.multipleSpaceGlobal, " ").toLowerCase()];
			if (!e) {
				let e = n[0].charAt(0);
				return {
					type: "text",
					raw: e,
					text: e
				};
			}
			return Fx(n, e, n[0], this.lexer, this.rules);
		}
	}
	emStrong(e, t, n = "") {
		let r = this.rules.inline.emStrongLDelim.exec(e);
		if (!(!r || !r[1] && !r[2] && !r[3] && !r[4] || r[4] && n.match(this.rules.other.unicodeAlphaNumeric)) && (!(r[1] || r[3]) || !n || this.rules.inline.punctuation.exec(n))) {
			let n = [...r[0]].length - 1, i, a, o = n, s = 0, c = r[0][0] === "*" ? this.rules.inline.emStrongRDelimAst : this.rules.inline.emStrongRDelimUnd;
			for (c.lastIndex = 0, t = t.slice(-1 * e.length + n); (r = c.exec(t)) !== null;) {
				if (i = r[1] || r[2] || r[3] || r[4] || r[5] || r[6], !i) continue;
				if (a = [...i].length, r[3] || r[4]) {
					o += a;
					continue;
				}
				if ((r[5] || r[6]) && n % 3 && !((n + a) % 3)) {
					s += a;
					continue;
				}
				if (o -= a, o > 0) continue;
				a = Math.min(a, a + o + s);
				let t = [...r[0]][0].length, c = e.slice(0, n + r.index + t + a);
				if (Math.min(n, a) % 2) {
					let e = c.slice(1, -1);
					return {
						type: "em",
						raw: c,
						text: e,
						tokens: this.lexer.inlineTokens(e)
					};
				}
				let l = c.slice(2, -2);
				return {
					type: "strong",
					raw: c,
					text: l,
					tokens: this.lexer.inlineTokens(l)
				};
			}
		}
	}
	codespan(e) {
		let t = this.rules.inline.code.exec(e);
		if (t) {
			let e = t[2].replace(this.rules.other.newLineCharGlobal, " "), n = this.rules.other.nonSpaceChar.test(e), r = this.rules.other.startingSpaceChar.test(e) && this.rules.other.endingSpaceChar.test(e);
			return n && r && (e = e.substring(1, e.length - 1)), {
				type: "codespan",
				raw: t[0],
				text: e
			};
		}
	}
	br(e) {
		let t = this.rules.inline.br.exec(e);
		if (t) return {
			type: "br",
			raw: t[0]
		};
	}
	del(e, t, n = "") {
		let r = this.rules.inline.delLDelim.exec(e);
		if (r && (!r[1] || !n || this.rules.inline.punctuation.exec(n))) {
			let n = [...r[0]].length - 1, i, a, o = n, s = this.rules.inline.delRDelim;
			for (s.lastIndex = 0, t = t.slice(-1 * e.length + n); (r = s.exec(t)) !== null;) {
				if (i = r[1] || r[2] || r[3] || r[4] || r[5] || r[6], !i || (a = [...i].length, a !== n)) continue;
				if (r[3] || r[4]) {
					o += a;
					continue;
				}
				if (o -= a, o > 0) continue;
				a = Math.min(a, a + o);
				let t = [...r[0]][0].length, s = e.slice(0, n + r.index + t + a), c = s.slice(n, -n);
				return {
					type: "del",
					raw: s,
					text: c,
					tokens: this.lexer.inlineTokens(c)
				};
			}
		}
	}
	autolink(e) {
		let t = this.rules.inline.autolink.exec(e);
		if (t) {
			let e, n;
			return t[2] === "@" ? (e = t[1], n = "mailto:" + e) : (e = t[1], n = e), {
				type: "link",
				raw: t[0],
				text: e,
				href: n,
				tokens: [{
					type: "text",
					raw: e,
					text: e
				}]
			};
		}
	}
	url(e) {
		let t;
		if (t = this.rules.inline.url.exec(e)) {
			let e, n;
			if (t[2] === "@") e = t[0], n = "mailto:" + e;
			else {
				let r;
				do
					r = t[0], t[0] = this.rules.inline._backpedal.exec(t[0])?.[0] ?? "";
				while (r !== t[0]);
				e = t[0], n = t[1] === "www." ? "http://" + t[0] : t[0];
			}
			return {
				type: "link",
				raw: t[0],
				text: e,
				href: n,
				tokens: [{
					type: "text",
					raw: e,
					text: e
				}]
			};
		}
	}
	inlineText(e) {
		let t = this.rules.inline.text.exec(e);
		if (t) {
			let e = this.lexer.state.inRawBlock;
			return {
				type: "text",
				raw: t[0],
				text: t[0],
				escaped: e
			};
		}
	}
}, Rx = class e {
	tokens;
	options;
	state;
	inlineQueue;
	tokenizer;
	constructor(e) {
		this.tokens = [], this.tokens.links = Object.create(null), this.options = e || _b, this.options.tokenizer = this.options.tokenizer || new Lx(), this.tokenizer = this.options.tokenizer, this.tokenizer.options = this.options, this.tokenizer.lexer = this, this.inlineQueue = [], this.state = {
			inLink: !1,
			inRawBlock: !1,
			top: !0
		};
		let t = {
			other: xb,
			block: Tx.normal,
			inline: Ex.normal
		};
		this.options.pedantic ? (t.block = Tx.pedantic, t.inline = Ex.pedantic) : this.options.gfm && (t.block = Tx.gfm, t.inline = this.options.breaks ? Ex.breaks : Ex.gfm), this.tokenizer.rules = t;
	}
	static get rules() {
		return {
			block: Tx,
			inline: Ex
		};
	}
	static lex(t, n) {
		return new e(n).lex(t);
	}
	static lexInline(t, n) {
		return new e(n).inlineTokens(t);
	}
	lex(e) {
		e = e.replace(xb.carriageReturn, "\n"), this.blockTokens(e, this.tokens);
		for (let e = 0; e < this.inlineQueue.length; e++) {
			let t = this.inlineQueue[e];
			this.inlineTokens(t.src, t.tokens);
		}
		return this.inlineQueue = [], this.tokens;
	}
	blockTokens(e, t = [], n = !1) {
		for (this.tokenizer.lexer = this, this.options.pedantic && (e = e.replace(xb.tabCharGlobal, "    ").replace(xb.spaceLine, "")); e;) {
			let r;
			if (this.options.extensions?.block?.some((n) => (r = n.call({ lexer: this }, e, t)) ? (e = e.substring(r.raw.length), t.push(r), !0) : !1)) continue;
			if (r = this.tokenizer.space(e)) {
				e = e.substring(r.raw.length);
				let n = t.at(-1);
				r.raw.length === 1 && n !== void 0 ? n.raw += "\n" : t.push(r);
				continue;
			}
			if (r = this.tokenizer.code(e)) {
				e = e.substring(r.raw.length);
				let n = t.at(-1);
				n?.type === "paragraph" || n?.type === "text" ? (n.raw += (n.raw.endsWith("\n") ? "" : "\n") + r.raw, n.text += "\n" + r.text, this.inlineQueue.at(-1).src = n.text) : t.push(r);
				continue;
			}
			if (r = this.tokenizer.fences(e)) {
				e = e.substring(r.raw.length), t.push(r);
				continue;
			}
			if (r = this.tokenizer.heading(e)) {
				e = e.substring(r.raw.length), t.push(r);
				continue;
			}
			if (r = this.tokenizer.hr(e)) {
				e = e.substring(r.raw.length), t.push(r);
				continue;
			}
			if (r = this.tokenizer.blockquote(e)) {
				e = e.substring(r.raw.length), t.push(r);
				continue;
			}
			if (r = this.tokenizer.list(e)) {
				e = e.substring(r.raw.length), t.push(r);
				continue;
			}
			if (r = this.tokenizer.html(e)) {
				e = e.substring(r.raw.length), t.push(r);
				continue;
			}
			if (r = this.tokenizer.def(e)) {
				e = e.substring(r.raw.length);
				let n = t.at(-1);
				n?.type === "paragraph" || n?.type === "text" ? (n.raw += (n.raw.endsWith("\n") ? "" : "\n") + r.raw, n.text += "\n" + r.raw, this.inlineQueue.at(-1).src = n.text) : this.tokens.links[r.tag] || (this.tokens.links[r.tag] = {
					href: r.href,
					title: r.title
				}, t.push(r));
				continue;
			}
			if (r = this.tokenizer.table(e)) {
				e = e.substring(r.raw.length), t.push(r);
				continue;
			}
			if (r = this.tokenizer.lheading(e)) {
				e = e.substring(r.raw.length), t.push(r);
				continue;
			}
			let i = e;
			if (this.options.extensions?.startBlock) {
				let t = 1 / 0, n = e.slice(1), r;
				this.options.extensions.startBlock.forEach((e) => {
					r = e.call({ lexer: this }, n), typeof r == "number" && r >= 0 && (t = Math.min(t, r));
				}), t < 1 / 0 && t >= 0 && (i = e.substring(0, t + 1));
			}
			if (this.state.top && (r = this.tokenizer.paragraph(i))) {
				let a = t.at(-1);
				n && a?.type === "paragraph" ? (a.raw += (a.raw.endsWith("\n") ? "" : "\n") + r.raw, a.text += "\n" + r.text, this.inlineQueue.pop(), this.inlineQueue.at(-1).src = a.text) : t.push(r), n = i.length !== e.length, e = e.substring(r.raw.length);
				continue;
			}
			if (r = this.tokenizer.text(e)) {
				e = e.substring(r.raw.length);
				let n = t.at(-1);
				n?.type === "text" ? (n.raw += (n.raw.endsWith("\n") ? "" : "\n") + r.raw, n.text += "\n" + r.text, this.inlineQueue.pop(), this.inlineQueue.at(-1).src = n.text) : t.push(r);
				continue;
			}
			if (e) {
				let t = "Infinite loop on byte: " + e.charCodeAt(0);
				if (this.options.silent) {
					console.error(t);
					break;
				}
				throw Error(t);
			}
		}
		return this.state.top = !0, t;
	}
	inline(e, t = []) {
		return this.inlineQueue.push({
			src: e,
			tokens: t
		}), t;
	}
	inlineTokens(e, t = []) {
		this.tokenizer.lexer = this;
		let n = e, r = null;
		if (this.tokens.links) {
			let e = Object.keys(this.tokens.links);
			if (e.length > 0) for (; (r = this.tokenizer.rules.inline.reflinkSearch.exec(n)) !== null;) e.includes(r[0].slice(r[0].lastIndexOf("[") + 1, -1)) && (n = n.slice(0, r.index) + "[" + "a".repeat(r[0].length - 2) + "]" + n.slice(this.tokenizer.rules.inline.reflinkSearch.lastIndex));
		}
		for (; (r = this.tokenizer.rules.inline.anyPunctuation.exec(n)) !== null;) n = n.slice(0, r.index) + "++" + n.slice(this.tokenizer.rules.inline.anyPunctuation.lastIndex);
		let i;
		for (; (r = this.tokenizer.rules.inline.blockSkip.exec(n)) !== null;) i = r[2] ? r[2].length : 0, n = n.slice(0, r.index + i) + "[" + "a".repeat(r[0].length - i - 2) + "]" + n.slice(this.tokenizer.rules.inline.blockSkip.lastIndex);
		n = this.options.hooks?.emStrongMask?.call({ lexer: this }, n) ?? n;
		let a = !1, o = "";
		for (; e;) {
			a || (o = ""), a = !1;
			let r;
			if (this.options.extensions?.inline?.some((n) => (r = n.call({ lexer: this }, e, t)) ? (e = e.substring(r.raw.length), t.push(r), !0) : !1)) continue;
			if (r = this.tokenizer.escape(e)) {
				e = e.substring(r.raw.length), t.push(r);
				continue;
			}
			if (r = this.tokenizer.tag(e)) {
				e = e.substring(r.raw.length), t.push(r);
				continue;
			}
			if (r = this.tokenizer.link(e)) {
				e = e.substring(r.raw.length), t.push(r);
				continue;
			}
			if (r = this.tokenizer.reflink(e, this.tokens.links)) {
				e = e.substring(r.raw.length);
				let n = t.at(-1);
				r.type === "text" && n?.type === "text" ? (n.raw += r.raw, n.text += r.text) : t.push(r);
				continue;
			}
			if (r = this.tokenizer.emStrong(e, n, o)) {
				e = e.substring(r.raw.length), t.push(r);
				continue;
			}
			if (r = this.tokenizer.codespan(e)) {
				e = e.substring(r.raw.length), t.push(r);
				continue;
			}
			if (r = this.tokenizer.br(e)) {
				e = e.substring(r.raw.length), t.push(r);
				continue;
			}
			if (r = this.tokenizer.del(e, n, o)) {
				e = e.substring(r.raw.length), t.push(r);
				continue;
			}
			if (r = this.tokenizer.autolink(e)) {
				e = e.substring(r.raw.length), t.push(r);
				continue;
			}
			if (!this.state.inLink && (r = this.tokenizer.url(e))) {
				e = e.substring(r.raw.length), t.push(r);
				continue;
			}
			let i = e;
			if (this.options.extensions?.startInline) {
				let t = 1 / 0, n = e.slice(1), r;
				this.options.extensions.startInline.forEach((e) => {
					r = e.call({ lexer: this }, n), typeof r == "number" && r >= 0 && (t = Math.min(t, r));
				}), t < 1 / 0 && t >= 0 && (i = e.substring(0, t + 1));
			}
			if (r = this.tokenizer.inlineText(i)) {
				e = e.substring(r.raw.length), r.raw.slice(-1) !== "_" && (o = r.raw.slice(-1)), a = !0;
				let n = t.at(-1);
				n?.type === "text" ? (n.raw += r.raw, n.text += r.text) : t.push(r);
				continue;
			}
			if (e) {
				let t = "Infinite loop on byte: " + e.charCodeAt(0);
				if (this.options.silent) {
					console.error(t);
					break;
				}
				throw Error(t);
			}
		}
		return t;
	}
}, zx = class {
	options;
	parser;
	constructor(e) {
		this.options = e || _b;
	}
	space(e) {
		return "";
	}
	code({ text: e, lang: t, escaped: n }) {
		let r = (t || "").match(xb.notSpaceStart)?.[0], i = e.replace(xb.endingNewline, "") + "\n";
		return r ? "<pre><code class=\"language-" + kx(r) + "\">" + (n ? i : kx(i, !0)) + "</code></pre>\n" : "<pre><code>" + (n ? i : kx(i, !0)) + "</code></pre>\n";
	}
	blockquote({ tokens: e }) {
		return `<blockquote>
${this.parser.parse(e)}</blockquote>
`;
	}
	html({ text: e }) {
		return e;
	}
	def(e) {
		return "";
	}
	heading({ tokens: e, depth: t }) {
		return `<h${t}>${this.parser.parseInline(e)}</h${t}>
`;
	}
	hr(e) {
		return "<hr>\n";
	}
	list(e) {
		let t = e.ordered, n = e.start, r = "";
		for (let t = 0; t < e.items.length; t++) {
			let n = e.items[t];
			r += this.listitem(n);
		}
		let i = t ? "ol" : "ul", a = t && n !== 1 ? " start=\"" + n + "\"" : "";
		return "<" + i + a + ">\n" + r + "</" + i + ">\n";
	}
	listitem(e) {
		return `<li>${this.parser.parse(e.tokens)}</li>
`;
	}
	checkbox({ checked: e }) {
		return "<input " + (e ? "checked=\"\" " : "") + "disabled=\"\" type=\"checkbox\"> ";
	}
	paragraph({ tokens: e }) {
		return `<p>${this.parser.parseInline(e)}</p>
`;
	}
	table(e) {
		let t = "", n = "";
		for (let t = 0; t < e.header.length; t++) n += this.tablecell(e.header[t]);
		t += this.tablerow({ text: n });
		let r = "";
		for (let t = 0; t < e.rows.length; t++) {
			let i = e.rows[t];
			n = "";
			for (let e = 0; e < i.length; e++) n += this.tablecell(i[e]);
			r += this.tablerow({ text: n });
		}
		return r &&= `<tbody>${r}</tbody>`, "<table>\n<thead>\n" + t + "</thead>\n" + r + "</table>\n";
	}
	tablerow({ text: e }) {
		return `<tr>
${e}</tr>
`;
	}
	tablecell(e) {
		let t = this.parser.parseInline(e.tokens), n = e.header ? "th" : "td";
		return (e.align ? `<${n} align="${e.align}">` : `<${n}>`) + t + `</${n}>
`;
	}
	strong({ tokens: e }) {
		return `<strong>${this.parser.parseInline(e)}</strong>`;
	}
	em({ tokens: e }) {
		return `<em>${this.parser.parseInline(e)}</em>`;
	}
	codespan({ text: e }) {
		return `<code>${kx(e, !0)}</code>`;
	}
	br(e) {
		return "<br>";
	}
	del({ tokens: e }) {
		return `<del>${this.parser.parseInline(e)}</del>`;
	}
	link({ href: e, title: t, tokens: n }) {
		let r = this.parser.parseInline(n), i = Ax(e);
		if (i === null) return r;
		e = i;
		let a = "<a href=\"" + e + "\"";
		return t && (a += " title=\"" + kx(t) + "\""), a += ">" + r + "</a>", a;
	}
	image({ href: e, title: t, text: n, tokens: r }) {
		r && (n = this.parser.parseInline(r, this.parser.textRenderer));
		let i = Ax(e);
		if (i === null) return kx(n);
		e = i;
		let a = `<img src="${e}" alt="${kx(n)}"`;
		return t && (a += ` title="${kx(t)}"`), a += ">", a;
	}
	text(e) {
		return "tokens" in e && e.tokens ? this.parser.parseInline(e.tokens) : "escaped" in e && e.escaped ? e.text : kx(e.text);
	}
}, Bx = class {
	strong({ text: e }) {
		return e;
	}
	em({ text: e }) {
		return e;
	}
	codespan({ text: e }) {
		return e;
	}
	del({ text: e }) {
		return e;
	}
	html({ text: e }) {
		return e;
	}
	text({ text: e }) {
		return e;
	}
	link({ text: e }) {
		return "" + e;
	}
	image({ text: e }) {
		return "" + e;
	}
	br() {
		return "";
	}
	checkbox({ raw: e }) {
		return e;
	}
}, Vx = class e {
	options;
	renderer;
	textRenderer;
	constructor(e) {
		this.options = e || _b, this.options.renderer = this.options.renderer || new zx(), this.renderer = this.options.renderer, this.renderer.options = this.options, this.renderer.parser = this, this.textRenderer = new Bx();
	}
	static parse(t, n) {
		return new e(n).parse(t);
	}
	static parseInline(t, n) {
		return new e(n).parseInline(t);
	}
	parse(e) {
		this.renderer.parser = this;
		let t = "";
		for (let n = 0; n < e.length; n++) {
			let r = e[n];
			if (this.options.extensions?.renderers?.[r.type]) {
				let e = r, n = this.options.extensions.renderers[e.type].call({ parser: this }, e);
				if (n !== !1 || ![
					"space",
					"hr",
					"heading",
					"code",
					"table",
					"blockquote",
					"list",
					"html",
					"def",
					"paragraph",
					"text"
				].includes(e.type)) {
					t += n || "";
					continue;
				}
			}
			let i = r;
			switch (i.type) {
				case "space":
					t += this.renderer.space(i);
					break;
				case "hr":
					t += this.renderer.hr(i);
					break;
				case "heading":
					t += this.renderer.heading(i);
					break;
				case "code":
					t += this.renderer.code(i);
					break;
				case "table":
					t += this.renderer.table(i);
					break;
				case "blockquote":
					t += this.renderer.blockquote(i);
					break;
				case "list":
					t += this.renderer.list(i);
					break;
				case "checkbox":
					t += this.renderer.checkbox(i);
					break;
				case "html":
					t += this.renderer.html(i);
					break;
				case "def":
					t += this.renderer.def(i);
					break;
				case "paragraph":
					t += this.renderer.paragraph(i);
					break;
				case "text":
					t += this.renderer.text(i);
					break;
				default: {
					let e = "Token with \"" + i.type + "\" type was not found.";
					if (this.options.silent) return console.error(e), "";
					throw Error(e);
				}
			}
		}
		return t;
	}
	parseInline(e, t = this.renderer) {
		this.renderer.parser = this;
		let n = "";
		for (let r = 0; r < e.length; r++) {
			let i = e[r];
			if (this.options.extensions?.renderers?.[i.type]) {
				let e = this.options.extensions.renderers[i.type].call({ parser: this }, i);
				if (e !== !1 || ![
					"escape",
					"html",
					"link",
					"image",
					"strong",
					"em",
					"codespan",
					"br",
					"del",
					"text"
				].includes(i.type)) {
					n += e || "";
					continue;
				}
			}
			let a = i;
			switch (a.type) {
				case "escape":
					n += t.text(a);
					break;
				case "html":
					n += t.html(a);
					break;
				case "link":
					n += t.link(a);
					break;
				case "image":
					n += t.image(a);
					break;
				case "checkbox":
					n += t.checkbox(a);
					break;
				case "strong":
					n += t.strong(a);
					break;
				case "em":
					n += t.em(a);
					break;
				case "codespan":
					n += t.codespan(a);
					break;
				case "br":
					n += t.br(a);
					break;
				case "del":
					n += t.del(a);
					break;
				case "text":
					n += t.text(a);
					break;
				default: {
					let e = "Token with \"" + a.type + "\" type was not found.";
					if (this.options.silent) return console.error(e), "";
					throw Error(e);
				}
			}
		}
		return n;
	}
}, Hx = class {
	options;
	block;
	constructor(e) {
		this.options = e || _b;
	}
	static passThroughHooks = /* @__PURE__ */ new Set([
		"preprocess",
		"postprocess",
		"processAllTokens",
		"emStrongMask"
	]);
	static passThroughHooksRespectAsync = /* @__PURE__ */ new Set([
		"preprocess",
		"postprocess",
		"processAllTokens"
	]);
	preprocess(e) {
		return e;
	}
	postprocess(e) {
		return e;
	}
	processAllTokens(e) {
		return e;
	}
	emStrongMask(e) {
		return e;
	}
	provideLexer(e = this.block) {
		return e ? Rx.lex : Rx.lexInline;
	}
	provideParser(e = this.block) {
		return e ? Vx.parse : Vx.parseInline;
	}
}, Ux = new class {
	defaults = gb();
	options = this.setOptions;
	parse = this.parseMarkdown(!0);
	parseInline = this.parseMarkdown(!1);
	Parser = Vx;
	Renderer = zx;
	TextRenderer = Bx;
	Lexer = Rx;
	Tokenizer = Lx;
	Hooks = Hx;
	constructor(...e) {
		this.use(...e);
	}
	walkTokens(e, t) {
		let n = [];
		for (let r of e) switch (n = n.concat(t.call(this, r)), r.type) {
			case "table": {
				let e = r;
				for (let r of e.header) n = n.concat(this.walkTokens(r.tokens, t));
				for (let r of e.rows) for (let e of r) n = n.concat(this.walkTokens(e.tokens, t));
				break;
			}
			case "list": {
				let e = r;
				n = n.concat(this.walkTokens(e.items, t));
				break;
			}
			default: {
				let e = r;
				this.defaults.extensions?.childTokens?.[e.type] ? this.defaults.extensions.childTokens[e.type].forEach((r) => {
					let i = e[r].flat(1 / 0);
					n = n.concat(this.walkTokens(i, t));
				}) : e.tokens && (n = n.concat(this.walkTokens(e.tokens, t)));
			}
		}
		return n;
	}
	use(...e) {
		let t = this.defaults.extensions || {
			renderers: {},
			childTokens: {}
		};
		return e.forEach((e) => {
			let n = { ...e };
			if (n.async = this.defaults.async || n.async || !1, e.extensions && (e.extensions.forEach((e) => {
				if (!e.name) throw Error("extension name required");
				if ("renderer" in e) {
					let n = t.renderers[e.name];
					n ? t.renderers[e.name] = function(...t) {
						let r = e.renderer.apply(this, t);
						return r === !1 && (r = n.apply(this, t)), r;
					} : t.renderers[e.name] = e.renderer;
				}
				if ("tokenizer" in e) {
					if (!e.level || e.level !== "block" && e.level !== "inline") throw Error("extension level must be 'block' or 'inline'");
					let n = t[e.level];
					n ? n.unshift(e.tokenizer) : t[e.level] = [e.tokenizer], e.start && (e.level === "block" ? t.startBlock ? t.startBlock.push(e.start) : t.startBlock = [e.start] : e.level === "inline" && (t.startInline ? t.startInline.push(e.start) : t.startInline = [e.start]));
				}
				"childTokens" in e && e.childTokens && (t.childTokens[e.name] = e.childTokens);
			}), n.extensions = t), e.renderer) {
				let t = this.defaults.renderer || new zx(this.defaults);
				for (let n in e.renderer) {
					if (!(n in t)) throw Error(`renderer '${n}' does not exist`);
					if (["options", "parser"].includes(n)) continue;
					let r = n, i = e.renderer[r], a = t[r];
					t[r] = (...e) => {
						let n = i.apply(t, e);
						return n === !1 && (n = a.apply(t, e)), n || "";
					};
				}
				n.renderer = t;
			}
			if (e.tokenizer) {
				let t = this.defaults.tokenizer || new Lx(this.defaults);
				for (let n in e.tokenizer) {
					if (!(n in t)) throw Error(`tokenizer '${n}' does not exist`);
					if ([
						"options",
						"rules",
						"lexer"
					].includes(n)) continue;
					let r = n, i = e.tokenizer[r], a = t[r];
					t[r] = (...e) => {
						let n = i.apply(t, e);
						return n === !1 && (n = a.apply(t, e)), n;
					};
				}
				n.tokenizer = t;
			}
			if (e.hooks) {
				let t = this.defaults.hooks || new Hx();
				for (let n in e.hooks) {
					if (!(n in t)) throw Error(`hook '${n}' does not exist`);
					if (["options", "block"].includes(n)) continue;
					let r = n, i = e.hooks[r], a = t[r];
					t[r] = Hx.passThroughHooks.has(n) ? (e) => {
						if (this.defaults.async && Hx.passThroughHooksRespectAsync.has(n)) return (async () => {
							let n = await i.call(t, e);
							return a.call(t, n);
						})();
						let r = i.call(t, e);
						return a.call(t, r);
					} : (...e) => {
						if (this.defaults.async) return (async () => {
							let n = await i.apply(t, e);
							return n === !1 && (n = await a.apply(t, e)), n;
						})();
						let n = i.apply(t, e);
						return n === !1 && (n = a.apply(t, e)), n;
					};
				}
				n.hooks = t;
			}
			if (e.walkTokens) {
				let t = this.defaults.walkTokens, r = e.walkTokens;
				n.walkTokens = function(e) {
					let n = [];
					return n.push(r.call(this, e)), t && (n = n.concat(t.call(this, e))), n;
				};
			}
			this.defaults = {
				...this.defaults,
				...n
			};
		}), this;
	}
	setOptions(e) {
		return this.defaults = {
			...this.defaults,
			...e
		}, this;
	}
	lexer(e, t) {
		return Rx.lex(e, t ?? this.defaults);
	}
	parser(e, t) {
		return Vx.parse(e, t ?? this.defaults);
	}
	parseMarkdown(e) {
		return (t, n) => {
			let r = { ...n }, i = {
				...this.defaults,
				...r
			}, a = this.onError(!!i.silent, !!i.async);
			if (this.defaults.async === !0 && r.async === !1) return a(/* @__PURE__ */ Error("marked(): The async option was set to true by an extension. Remove async: false from the parse options object to return a Promise."));
			if (typeof t > "u" || t === null) return a(/* @__PURE__ */ Error("marked(): input parameter is undefined or null"));
			if (typeof t != "string") return a(/* @__PURE__ */ Error("marked(): input parameter is of type " + Object.prototype.toString.call(t) + ", string expected"));
			if (i.hooks && (i.hooks.options = i, i.hooks.block = e), i.async) return (async () => {
				let n = i.hooks ? await i.hooks.preprocess(t) : t, r = await (i.hooks ? await i.hooks.provideLexer(e) : e ? Rx.lex : Rx.lexInline)(n, i), a = i.hooks ? await i.hooks.processAllTokens(r) : r;
				i.walkTokens && await Promise.all(this.walkTokens(a, i.walkTokens));
				let o = await (i.hooks ? await i.hooks.provideParser(e) : e ? Vx.parse : Vx.parseInline)(a, i);
				return i.hooks ? await i.hooks.postprocess(o) : o;
			})().catch(a);
			try {
				i.hooks && (t = i.hooks.preprocess(t));
				let n = (i.hooks ? i.hooks.provideLexer(e) : e ? Rx.lex : Rx.lexInline)(t, i);
				i.hooks && (n = i.hooks.processAllTokens(n)), i.walkTokens && this.walkTokens(n, i.walkTokens);
				let r = (i.hooks ? i.hooks.provideParser(e) : e ? Vx.parse : Vx.parseInline)(n, i);
				return i.hooks && (r = i.hooks.postprocess(r)), r;
			} catch (e) {
				return a(e);
			}
		};
	}
	onError(e, t) {
		return (n) => {
			if (n.message += "\nPlease report this to https://github.com/markedjs/marked.", e) {
				let e = "<p>An error occurred:</p><pre>" + kx(n.message + "", !0) + "</pre>";
				return t ? Promise.resolve(e) : e;
			}
			if (t) return Promise.reject(n);
			throw n;
		};
	}
}();
function z(e, t) {
	return Ux.parse(e, t);
}
z.options = z.setOptions = function(e) {
	return Ux.setOptions(e), z.defaults = Ux.defaults, vb(z.defaults), z;
}, z.getDefaults = gb, z.defaults = _b, z.use = function(...e) {
	return Ux.use(...e), z.defaults = Ux.defaults, vb(z.defaults), z;
}, z.walkTokens = function(e, t) {
	return Ux.walkTokens(e, t);
}, z.parseInline = Ux.parseInline, z.Parser = Vx, z.parser = Vx.parse, z.Renderer = zx, z.TextRenderer = Bx, z.Lexer = Rx, z.lexer = Rx.lex, z.Tokenizer = Lx, z.Hooks = Hx, z.parse = z, z.options, z.setOptions, z.use, z.walkTokens, z.parseInline, Vx.parse, Rx.lex;
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@tiptap+markdown@3.31.3+9ea2bbe04937c6bd/node_modules/@tiptap/markdown/dist/index.js
var Wx = /* @__PURE__ */ e({
	Markdown: () => sS,
	MarkdownManager: () => oS,
	assumeContentType: () => eS,
	closeMarksBeforeNode: () => Zx,
	extractAbsorbedBlankLines: () => Kx,
	findMarksToClose: () => Jx,
	findMarksToCloseAtEnd: () => Xx,
	findMarksToOpen: () => Yx,
	isTaskItem: () => $x,
	reopenMarksAfterNode: () => Qx,
	wrapInMarkdownBlock: () => qx
}), Gx = /\n[^\S\n]*(?:\n[^\S\n]*)+$/;
function Kx(e) {
	return e.flatMap((t, n) => {
		if (t.type === "space" || e[n + 1]?.type === "space") return [t];
		let r = (t.raw || "").match(Gx);
		return r ? [{
			...t,
			raw: (t.raw || "").slice(0, -r[0].length)
		}, {
			type: "space",
			raw: r[0]
		}] : [t];
	});
}
function qx(e, t) {
	let n = t.split("\n").flatMap((e) => [e, ""]).map((t) => `${e}${t}`).join("\n");
	return n.slice(0, n.length - 1);
}
function Jx(e, t) {
	let n = [];
	return Array.from(e.entries()).forEach(([e, r]) => {
		if (!t) {
			n.push(e);
			return;
		}
		(t.marks || []).find((t) => t.type === e && Sf(t.attrs, r.attrs)) || n.push(e);
	}), n;
}
function Yx(e, t) {
	let n = [];
	return Array.from(t.entries()).forEach(([t, r]) => {
		let i = e.get(t);
		(!i || !Sf(i.attrs, r.attrs)) && n.push({
			type: t,
			mark: r
		});
	}), n;
}
function Xx(e, t, n, r) {
	let i = !n, a = n && (!n.marks || n.marks.length === 0), o = n && n.marks && !r(t, new Map(n.marks.map((e) => [e.type, e]))), s = [];
	return (i || a || o) && (n && n.marks ? Array.from(e.entries()).reverse().forEach(([e, t]) => {
		n.marks.find((n) => n.type === e && Sf(n.attrs, t.attrs)) || s.push(e);
	}) : (i || a) && s.push(...Array.from(e.keys()).reverse())), s;
}
function Zx(e, t) {
	let n = "";
	return Array.from(e.keys()).reverse().forEach((r) => {
		let i = t(r, e.get(r));
		i && (n = i + n);
	}), e.clear(), n;
}
function Qx(e, t, n) {
	let r = "";
	return Array.from(e.entries()).forEach(([e, i]) => {
		let a = n(e, i);
		a && (r += a), t.set(e, i);
	}), r;
}
function $x(e) {
	let t = (e.raw || e.text || "").match(/^(\s*)[-+*]\s+\[([ xX])\]\s+/);
	return t ? {
		isTask: !0,
		checked: t[2].toLowerCase() === "x",
		indentLevel: t[1].length
	} : {
		isTask: !1,
		indentLevel: 0
	};
}
function eS(e, t) {
	return typeof e == "string" ? t : "json";
}
var tS = /* @__PURE__ */ new Set(/* @__PURE__ */ "a.abbr.address.area.article.aside.audio.b.base.bdi.bdo.blockquote.body.br.button.canvas.caption.cite.code.col.colgroup.data.datalist.dd.del.details.dfn.dialog.div.dl.dt.em.embed.fieldset.figcaption.figure.footer.form.h1.h2.h3.h4.h5.h6.head.header.hgroup.hr.html.i.iframe.img.input.ins.kbd.label.legend.li.link.main.map.mark.menu.meta.meter.nav.noscript.object.ol.optgroup.option.output.p.param.picture.pre.progress.q.rp.rt.ruby.s.samp.script.search.section.select.slot.small.source.span.strong.style.sub.summary.sup.svg.circle.clippath.defs.ellipse.foreignobject.g.image.line.lineargradient.mask.path.polygon.polyline.radialgradient.rect.stop.switch.symbol.textpath.tspan.use.table.tbody.td.template.textarea.tfoot.th.thead.time.title.tr.track.u.ul.var.video.wbr".split(".")), nS = /<\/?([a-zA-Z][\w-]*)/g;
function rS(e) {
	let t = [], n;
	for (; (n = nS.exec(e)) !== null;) t.push(n[1].toLowerCase());
	return t;
}
function iS(e) {
	let t = e.toLowerCase();
	return !t.includes("-") && !tS.has(t);
}
function aS(e, t) {
	return rS(e).some((e) => iS(e) ? !t.has(e) : !1);
}
var oS = class {
	constructor(e) {
		var t, n;
		this.activeParseLexer = null, this.extensionRanks = /* @__PURE__ */ new Map(), this.baseExtensions = [], this.extensions = [], this.codeTypes = /* @__PURE__ */ new Set(), this.schemaParseDomTagsCache = null, this.inlineNodeTypesCache = null, this.lastParseResult = null, this.markedInstance = e?.marked ?? z, this.indentStyle = (e == null || (t = e.indentation) == null ? void 0 : t.style) ?? "space", this.indentSize = (e == null || (n = e.indentation) == null ? void 0 : n.size) ?? 2, this.baseExtensions = e?.extensions || [], e?.markedOptions && typeof this.markedInstance.setOptions == "function" && this.markedInstance.setOptions(e.markedOptions), this.registry = /* @__PURE__ */ new Map(), this.nodeTypeRegistry = /* @__PURE__ */ new Map(), e?.extensions && (this.baseExtensions = e.extensions, wu(lu(e.extensions)).forEach((e) => this.registerExtension(e)));
	}
	get instance() {
		return this.markedInstance;
	}
	get indentCharacter() {
		return this.indentStyle === "space" ? " " : "	";
	}
	get indentString() {
		return this.indentCharacter.repeat(this.indentSize);
	}
	hasMarked() {
		return !!this.markedInstance;
	}
	registerExtension(e) {
		this.extensions.push(e);
		let t = M(j(e, "code")), n = e.name;
		t && this.codeTypes.add(n), this.extensionRanks.has(n) || this.extensionRanks.set(n, this.extensionRanks.size);
		let r = j(e, "markdownTokenName") || n, i = j(e, "parseMarkdown"), a = j(e, "renderMarkdown"), o = j(e, "markdownTokenizer"), s = j(e, "markdownOptions") ?? null, c = {
			tokenName: r,
			nodeName: n,
			parseMarkdown: i,
			renderMarkdown: a,
			isIndenting: s?.indentsContent ?? !1,
			htmlReopen: s?.htmlReopen,
			tokenizer: o
		};
		if (r && i) {
			let e = this.registry.get(r) || [];
			e.push(c), this.registry.set(r, e);
		}
		if (a) {
			let e = this.nodeTypeRegistry.get(n) || [];
			e.push(c), this.nodeTypeRegistry.set(n, e);
		}
		o && this.hasMarked() && this.registerTokenizer(o);
	}
	createLexer() {
		return new this.markedInstance.Lexer(this.markedInstance.defaults);
	}
	createTokenizerHelpers(e) {
		return {
			inlineTokens: (t) => e.inlineTokens(t),
			blockTokens: (t) => e.blockTokens(t)
		};
	}
	tokenizeInline(e) {
		return (this.activeParseLexer ?? this.createLexer()).inlineTokens(e);
	}
	registerTokenizer(e) {
		if (!this.hasMarked()) return;
		let { name: t, start: n, level: r = "inline", tokenize: i } = e, a = this.createTokenizerHelpers.bind(this), o = this.createLexer.bind(this), s;
		s = n ? typeof n == "function" ? n : (e) => e.indexOf(n) : (e) => {
			let t = i(e, [], this.createTokenizerHelpers(this.createLexer()));
			return t && t.raw ? e.indexOf(t.raw) : -1;
		};
		let c = {
			name: t,
			level: r,
			start: s,
			tokenizer(e, n) {
				let r = this.lexer ? a(this.lexer) : a(o()), s = i(e, n, r);
				if (s && s.type) return {
					...s,
					type: s.type || t,
					raw: s.raw || "",
					tokens: s.tokens || []
				};
			},
			childTokens: []
		};
		this.markedInstance.use({ extensions: [c] });
	}
	getHandlersForToken(e) {
		try {
			return this.registry.get(e) || [];
		} catch {
			return [];
		}
	}
	getHandlerForToken(e) {
		let t = this.getHandlersForToken(e);
		if (t.length > 0) return t[0];
		let n = this.getHandlersForNodeType(e);
		return n.length > 0 ? n[0] : void 0;
	}
	getHandlersForNodeType(e) {
		try {
			return this.nodeTypeRegistry.get(e) || [];
		} catch {
			return [];
		}
	}
	serialize(e) {
		if (!e) return "";
		let t = this.renderNodes(e, e);
		return this.isEmptyOutput(t) ? "" : t;
	}
	isEmptyOutput(e) {
		return !e || e.trim() === "" || e.replace(/&nbsp;/g, "").replace(/\u00A0/g, "").trim() === "";
	}
	parse(e) {
		if (!this.hasMarked()) throw Error("No marked instance available for parsing");
		let t = this.activeParseLexer, n = this.createLexer();
		this.activeParseLexer = n;
		try {
			let t = n.lex(e);
			return {
				type: "doc",
				content: this.parseTokens(t, !0)
			};
		} finally {
			this.activeParseLexer = t;
		}
	}
	parseTokens(e, t = !1) {
		let n = t ? Kx(e) : e, r = n.reduce((e, t, n) => (t.type !== "space" && e.push(n), e), []), i = -1, a = 0;
		return n.flatMap((e, n) => {
			for (; a < r.length && r[a] < n;) i = r[a], a += 1;
			if (t && e.type === "space") {
				let t = r[a] ?? -1;
				return this.createImplicitEmptyParagraphsFromSpace(e, i, t);
			}
			let o = this.parseToken(e, t);
			return o === null ? [] : Array.isArray(o) ? o : [o];
		});
	}
	createImplicitEmptyParagraphsFromSpace(e, t, n) {
		let r = this.countParagraphSeparators(e.raw || "");
		if (r === 0) return [];
		let i = Math.max(r - (t === -1 || n === -1 ? 0 : 1), 0);
		return Array.from({ length: i }, () => ({
			type: "paragraph",
			content: []
		}));
	}
	countParagraphSeparators(e) {
		return (e.replace(/\r\n/g, "\n").match(/\n\n/g) || []).length;
	}
	parseToken(e, t = !1) {
		if (!e.type) return null;
		if (e.type === "list") return this.parseListToken(e);
		let n = this.getHandlersForToken(e.type), r = this.createParseHelpers();
		if (n.find((t) => {
			if (!t.parseMarkdown) return !1;
			let n = t.parseMarkdown(e, r), i = this.normalizeParseResult(n);
			return i && (!Array.isArray(i) || i.length > 0) ? (this.lastParseResult = i, !0) : !1;
		}) && this.lastParseResult) {
			let e = this.lastParseResult;
			return this.lastParseResult = null, e;
		}
		return this.parseFallbackToken(e, t);
	}
	parseListToken(e) {
		if (!e.items || e.items.length === 0) return this.parseTokenWithHandlers(e);
		let t = e.items.some((e) => $x(e).isTask), n = e.items.some((e) => !$x(e).isTask);
		if (!t || !n || this.getHandlersForToken("taskList").length === 0) return this.parseTokenWithHandlers(e);
		let r = [], i = [], a = null;
		for (let t = 0; t < e.items.length; t += 1) {
			let n = e.items[t], { isTask: o, checked: s, indentLevel: c } = $x(n), l = n;
			if (o) {
				let e = (n.raw || n.text || "").split("\n"), t = e[0].match(/^\s*[-+*]\s+\[([ xX])\]\s+(.*)$/), r = t ? t[2] : "", i = [];
				if (e.length > 1 && e.slice(1).join("\n").trim()) {
					let t = e.slice(1), n = t.filter((e) => e.trim());
					if (n.length > 0) {
						let e = Math.min(...n.map((e) => e.length - e.trimStart().length)), r = t.map((t) => t.trim() ? t.slice(e) : "").join("\n").trim();
						r && (i = this.markedInstance.lexer(`${r}\n`));
					}
				}
				l = {
					type: "taskItem",
					raw: "",
					mainContent: r,
					indentLevel: c,
					checked: s ?? !1,
					text: r,
					tokens: this.tokenizeInline(r),
					nestedTokens: i
				};
			}
			let u = o ? "taskList" : "list";
			a === u ? i.push(l) : (i.length > 0 && r.push({
				type: a,
				items: i
			}), i = [l], a = u);
		}
		i.length > 0 && r.push({
			type: a,
			items: i
		});
		let o = [];
		for (let t = 0; t < r.length; t += 1) {
			let n = r[t], i = {
				...e,
				type: n.type,
				items: n.items
			}, a = this.parseToken(i);
			a && (Array.isArray(a) ? o.push(...a) : o.push(a));
		}
		return o.length > 0 ? o : null;
	}
	parseTokenWithHandlers(e) {
		if (!e.type) return null;
		let t = this.getHandlersForToken(e.type), n = this.createParseHelpers();
		if (t.find((t) => {
			if (!t.parseMarkdown) return !1;
			let r = t.parseMarkdown(e, n), i = this.normalizeParseResult(r);
			return i && (!Array.isArray(i) || i.length > 0) ? (this.lastParseResult = i, !0) : !1;
		}) && this.lastParseResult) {
			let e = this.lastParseResult;
			return this.lastParseResult = null, e;
		}
		return this.parseFallbackToken(e);
	}
	createParseHelpers() {
		return {
			parseInline: (e) => this.parseInlineTokens(e),
			tokenizeInline: (e) => this.tokenizeInline(e),
			parseChildren: (e) => this.parseTokens(e),
			parseBlockChildren: (e) => this.parseTokens(e, !0),
			createTextNode: (e, t) => ({
				type: "text",
				text: e,
				marks: t || void 0
			}),
			createNode: (e, t, n) => {
				let r = {
					type: e,
					attrs: t || void 0,
					content: n || void 0
				};
				return (!t || Object.keys(t).length === 0) && delete r.attrs, r;
			},
			applyMark: (e, t, n) => ({
				mark: e,
				content: t,
				attrs: n && Object.keys(n).length > 0 ? n : void 0
			})
		};
	}
	escapeRegex(e) {
		return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
	}
	parseInlineTokens(e) {
		let t = [];
		for (let n = 0; n < e.length; n += 1) {
			let r = e[n];
			if (r.type === "text") t.push({
				type: "text",
				text: Df(r.text || "")
			});
			else if (r.type === "escape") t.push({
				type: "text",
				text: r.text || ""
			});
			else if (r.type === "html") {
				let i = (r.raw ?? r.text ?? "").toString(), a = /^<\/[\s]*[\w-]+/i.test(i), o = i.match(/^<[\s]*([\w-]+)(\s|>|\/|$)/i);
				if (!a && o && !/\/>$/.test(i)) {
					let r = o[1], a = this.escapeRegex(r), s = RegExp(`^<\\/\\s*${a}\\b`, "i"), c = -1, l = [i];
					for (let t = n + 1; t < e.length; t += 1) {
						let n = e[t], r = (n.raw ?? n.text ?? "").toString();
						if (l.push(r), n.type === "html" && s.test(r)) {
							c = t;
							break;
						}
					}
					if (c !== -1) {
						let e = l.join(""), r = {
							type: "html",
							raw: e,
							text: e,
							block: !1
						}, i = this.parseHTMLToken(r);
						if (i) {
							let e = this.normalizeParseResult(i);
							Array.isArray(e) ? t.push(...e) : e && t.push(e);
						}
						n = c;
						continue;
					}
				}
				let s = this.parseHTMLToken(r);
				if (s) {
					let e = this.normalizeParseResult(s);
					Array.isArray(e) ? t.push(...e) : e && t.push(e);
				}
			} else if (r.type) {
				let e = this.getHandlerForToken(r.type);
				if (e && e.parseMarkdown) {
					let n = this.createParseHelpers(), i = e.parseMarkdown(r, n);
					if (this.isMarkResult(i)) {
						let e = this.applyMarkToContent(i.mark, i.content, i.attrs);
						t.push(...e);
					} else {
						let e = this.normalizeParseResult(i);
						Array.isArray(e) ? t.push(...e) : e && t.push(e);
					}
				} else r.tokens && t.push(...this.parseInlineTokens(r.tokens));
			}
		}
		for (let e = t.length - 1; e > 0; --e) {
			let n = t[e], r = t[e - 1];
			n.type === "text" && r.type === "text" && op(n.marks || [], r.marks || []) && (r.text = (r.text || "") + (n.text || ""), t.splice(e, 1));
		}
		return t;
	}
	applyMarkToContent(e, t, n) {
		return t.map((t) => {
			if (t.type === "text") {
				let r = t.marks || [], i = n ? {
					type: e,
					attrs: n
				} : { type: e };
				return {
					...t,
					marks: [...r, i]
				};
			}
			return {
				...t,
				content: t.content ? this.applyMarkToContent(e, t.content, n) : void 0
			};
		});
	}
	isMarkResult(e) {
		return e && typeof e == "object" && "mark" in e;
	}
	normalizeParseResult(e) {
		return e ? this.isMarkResult(e) ? e.content : e : null;
	}
	parseFallbackToken(e, t = !1) {
		switch (e.type) {
			case "paragraph": return {
				type: "paragraph",
				content: e.tokens ? this.parseInlineTokens(e.tokens) : []
			};
			case "heading": return {
				type: "heading",
				attrs: { level: e.depth || 1 },
				content: e.tokens ? this.parseInlineTokens(e.tokens) : []
			};
			case "text": return {
				type: "text",
				text: Df(e.text || "")
			};
			case "html": return this.parseHTMLToken(e);
			case "escape": return {
				type: "text",
				text: e.text || ""
			};
			case "space": return null;
			default: return e.tokens ? this.parseTokens(e.tokens, t) : null;
		}
	}
	parseHTMLToken(e) {
		let t = e.text || e.raw || "";
		if (!t.trim()) return null;
		if (this.isUnrecognizedHtml(t) || typeof window > "u" || window.DOMParser === void 0) return this.htmlAsLiteralText(t, !!e.block);
		try {
			let n = Ou(t, this.baseExtensions);
			if (n.type === "doc" && n.content) {
				if (e.block) return n.content;
				let t = this.toInlineContent(n.content);
				return t.length > 0 ? t : null;
			}
			return n;
		} catch (e) {
			throw Error(`Failed to parse HTML in markdown: ${e}`);
		}
	}
	toInlineContent(e) {
		let t = this.getInlineNodeTypes();
		return e.flatMap((e) => e.type && t.has(e.type) ? [e] : e.content ? this.toInlineContent(e.content) : []);
	}
	getInlineNodeTypes() {
		if (this.inlineNodeTypesCache) return this.inlineNodeTypesCache;
		let e = /* @__PURE__ */ new Set(["text"]);
		try {
			let t = Eu(this.baseExtensions);
			Object.values(t.nodes).forEach((t) => {
				t.isInline && e.add(t.name);
			});
		} catch {}
		return this.inlineNodeTypesCache = e, e;
	}
	isUnrecognizedHtml(e) {
		return aS(e, this.getSchemaParseDomTags());
	}
	getSchemaParseDomTags() {
		if (this.schemaParseDomTagsCache) return this.schemaParseDomTagsCache;
		let e = /* @__PURE__ */ new Set();
		try {
			let t = Eu(this.baseExtensions), n = (t) => {
				let n = t?.parseDOM;
				Array.isArray(n) && n.forEach((t) => {
					if (typeof t?.tag == "string") {
						let n = t.tag.match(/^[a-zA-Z][\w-]*/);
						n && e.add(n[0].toLowerCase());
					}
				});
			};
			Object.values(t.nodes).forEach((e) => n(e.spec)), Object.values(t.marks).forEach((e) => n(e.spec));
		} catch {}
		return this.schemaParseDomTagsCache = e, e;
	}
	htmlAsLiteralText(e, t) {
		let n = e.replace(/\s+$/, "");
		return n ? t ? {
			type: "paragraph",
			content: [{
				type: "text",
				text: n
			}]
		} : {
			type: "text",
			text: n
		} : null;
	}
	encodeTextForMarkdown(e, t, n) {
		return n?.type != null && this.codeTypes.has(n.type) || (t.marks || []).some((e) => this.codeTypes.has(typeof e == "string" ? e : e.type)) ? e : this.escapeMarkdownSyntax(Of(e));
	}
	escapeMarkdownSyntax(e) {
		return e.replace(/([\\`*_[\]~])/g, "\\$1");
	}
	renderNodeToMarkdown(e, t, n = 0, r = 0, i = {}) {
		if (e.type === "text") return this.encodeTextForMarkdown(e.text || "", e, t);
		if (!e.type) return "";
		let a = this.getHandlerForToken(e.type);
		if (!a) return "";
		let o = Array.isArray(t?.content) && n > 0 ? t.content[n - 1] : void 0, s = {
			renderChildren: (t, i) => {
				let o = a.isIndenting ? r + 1 : r;
				return !Array.isArray(t) && t.content ? this.renderNodes(t.content, e, i || "", n, o) : this.renderNodes(t, e, i || "", n, o);
			},
			renderChild: (t, n) => {
				let i = a.isIndenting ? r + 1 : r;
				return this.renderNodeToMarkdown(t, e, n, i);
			},
			indent: (e) => this.indentString + e,
			wrapInBlock: qx
		}, c = {
			index: n,
			level: r,
			parentType: t?.type,
			previousNode: o,
			meta: {
				parentAttrs: t?.attrs,
				...i
			}
		};
		return a.renderMarkdown?.call(a, e, s, c) || "";
	}
	renderNodes(e, t, n = "", r = 0, i = 0) {
		return Array.isArray(e) ? this.renderNodesWithMarkBoundaries(e, t, n, i) : e.type ? this.renderNodeToMarkdown(e, t, r, i) : "";
	}
	renderNodesWithMarkBoundaries(e, t, n = "", r = 0) {
		let i = [], a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Map();
		return e.forEach((n, c) => {
			let l = c < e.length - 1 ? e[c + 1] : null;
			if (n.type) {
				if (n.type === "text") {
					let e = this.encodeTextForMarkdown(n.text || "", n, t), r = new Map((n.marks || []).map((e) => [e.type, e])), c = this.getMarksToOpenForSerialization(a, r, l), u = Jx(r, l);
					if (e.length > 0 && e.trim().length === 0 && r.size > 0) {
						let e = new Set(u.filter((e) => !a.has(e)));
						e.size > 0 && (r = new Map(Array.from(r).filter(([t]) => !e.has(t))), c = this.getMarksToOpenForSerialization(a, r, l), u = Jx(r, l));
					}
					let d = u.filter((e) => a.has(e)), f = d.length > 0 && c.length > 0, p = "";
					if (u.length > 0 && !f) {
						let t = e.match(/(\s+)$/);
						t && (p = t[1], e = e.slice(0, -p.length));
					}
					f || u.slice().reverse().forEach((t) => {
						if (!a.has(t)) return;
						let n = r.get(t), i = this.getMarkClosing(t, n, s.get(t));
						i && (e += i), a.has(t) && (a.delete(t), s.delete(t));
					});
					let m = "";
					if (c.length > 0) {
						let t = e.match(/^(\s+)/);
						t && (m = t[1], e = e.slice(m.length));
					}
					c.forEach(({ type: t, mark: n }) => {
						let r = o.has(t) ? "html" : "markdown", i = this.getMarkOpening(t, n, r);
						i && (e = i + e), s.set(t, r), o.delete(t);
					}), f || c.slice().reverse().forEach(({ type: e, mark: t }) => {
						a.set(e, t);
					}), e = m + e;
					let h;
					if (f) {
						let e = new Set((l?.marks || []).map((e) => e.type));
						c.forEach(({ type: t }) => {
							e.has(t) && this.getHtmlReopenTags(t) && o.add(t);
						});
						let t = Array.from(a.keys()), n = d.slice().sort((e, n) => t.indexOf(n) - t.indexOf(e));
						h = [...c.map((e) => e.type), ...n];
					} else h = Xx(a, r, l, this.markSetsEqual.bind(this));
					let g = "";
					if (h.length > 0) {
						let t = e.match(/(\s+)$/);
						t && (g = t[1], e = e.slice(0, -g.length));
					}
					h.forEach((t) => {
						let n = a.get(t) ?? r.get(t), i = this.getMarkClosing(t, n, s.get(t));
						i && (e += i), a.delete(t), s.delete(t);
					}), e += g, e += p, i.push(e);
				} else {
					let e = new Set((n.marks || []).map((e) => e.type)), o = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map();
					a.forEach((t, n) => {
						e.has(n) && (o.set(n, t), l.set(n, s.get(n) ?? "markdown"));
					});
					let u = Zx(a, (e, t) => this.getMarkClosing(e, t, s.get(e)));
					s.clear();
					let d = this.renderNodeToMarkdown(n, t, c, r), f = n.type === "hardBreak" ? "" : Qx(o, a, (e, t) => {
						let n = l.get(e) ?? "markdown";
						return s.set(e, n), this.getMarkOpening(e, t, n);
					});
					i.push(u + d + f);
				}
			}
		}), i.join(n);
	}
	getMarkOpening(e, t, n = "markdown") {
		if (n === "html") return this.getHtmlReopenTags(e)?.open || "";
		let r = this.getHandlersForNodeType(e), i = r.length > 0 ? r[0] : void 0;
		if (!i || !i.renderMarkdown) return "";
		let a = "__TIPTAP_MARKDOWN_PLACEHOLDER__", o = {
			type: e,
			attrs: t.attrs || {},
			content: [{
				type: "text",
				text: a
			}]
		};
		try {
			let e = i.renderMarkdown(o, {
				renderChildren: () => a,
				renderChild: () => a,
				indent: (e) => e,
				wrapInBlock: (e, t) => e + t
			}, {
				index: 0,
				level: 0,
				parentType: "text",
				meta: {}
			}), t = e.indexOf(a);
			return t >= 0 ? e.substring(0, t) : "";
		} catch (t) {
			throw Error(`Failed to get mark opening for ${e}: ${t}`);
		}
	}
	getMarkClosing(e, t, n = "markdown") {
		if (n === "html") return this.getHtmlReopenTags(e)?.close || "";
		let r = this.getHandlersForNodeType(e), i = r.length > 0 ? r[0] : void 0;
		if (!i || !i.renderMarkdown) return "";
		let a = "__TIPTAP_MARKDOWN_PLACEHOLDER__", o = {
			type: e,
			attrs: t.attrs || {},
			content: [{
				type: "text",
				text: a
			}]
		};
		try {
			let e = i.renderMarkdown(o, {
				renderChildren: () => a,
				renderChild: () => a,
				indent: (e) => e,
				wrapInBlock: (e, t) => e + t
			}, {
				index: 0,
				level: 0,
				parentType: "text",
				meta: {}
			}), t = e.indexOf(a), n = t + 33;
			return t >= 0 ? e.substring(n) : "";
		} catch (t) {
			throw Error(`Failed to get mark closing for ${e}: ${t}`);
		}
	}
	getHtmlReopenTags(e) {
		let t = this.getHandlersForNodeType(e);
		return (t.length > 0 ? t[0] : void 0)?.htmlReopen;
	}
	markSetsEqual(e, t) {
		return e.size === t.size && Array.from(e.entries()).every(([e, n]) => {
			let r = t.get(e);
			return r && Sf(n.attrs, r.attrs);
		});
	}
	getMarksToOpenForSerialization(e, t, n) {
		let r = Yx(e, t);
		if (r.length <= 1) return r;
		let i = n?.marks || [], a = (e, t) => i.some((n) => n.type === e && Sf(n.attrs, t)), o = (e, t) => {
			let n = this.extensionRanks.get(e.type) ?? 2 ** 53 - 1, r = this.extensionRanks.get(t.type) ?? 2 ** 53 - 1;
			return n === r ? e.type.localeCompare(t.type) : r - n;
		}, s = r.filter((e) => !a(e.type, e.mark.attrs)).sort(o), c = r.filter((e) => a(e.type, e.mark.attrs)).sort(o);
		return [...s, ...c];
	}
}, sS = P.create({
	name: "markdown",
	addOptions() {
		return {
			indentation: {
				style: "space",
				size: 2
			},
			marked: void 0,
			markedOptions: {}
		};
	},
	addCommands() {
		return {
			setContent: (e, t) => {
				if (!t?.contentType || eS(e, t?.contentType) !== "markdown" || !this.editor.markdown) return Yd.setContent(e, t);
				let n = this.editor.markdown.parse(e);
				return Yd.setContent(n, t);
			},
			insertContent: (e, t) => {
				if (!t?.contentType || eS(e, t?.contentType) !== "markdown" || !this.editor.markdown) return Yd.insertContent(e, t);
				let n = this.editor.markdown.parse(e);
				return Yd.insertContent(n, t);
			},
			insertContentAt: (e, t, n) => {
				if (!n?.contentType || eS(t, n?.contentType) !== "markdown" || !this.editor.markdown) return Yd.insertContentAt(e, t, n);
				let r = this.editor.markdown.parse(t);
				return Yd.insertContentAt(e, r, n);
			}
		};
	},
	addStorage() {
		return { manager: new oS({
			indentation: this.options.indentation,
			marked: this.options.marked,
			markedOptions: this.options.markedOptions,
			extensions: []
		}) };
	},
	onBeforeCreate() {
		if (this.editor.markdown) {
			console.error("[tiptap][markdown]: There is already a `markdown` property on the editor instance. This might lead to unexpected behavior.");
			return;
		}
		if (this.storage.manager = new oS({
			indentation: this.options.indentation,
			marked: this.options.marked,
			markedOptions: this.options.markedOptions,
			extensions: this.editor.extensionManager.baseExtensions
		}), this.editor.markdown = this.storage.manager, this.editor.getMarkdown = () => this.storage.manager.serialize(this.editor.getJSON()), !this.editor.options.contentType || eS(this.editor.options.content, this.editor.options.contentType) !== "markdown") return;
		if (!this.editor.markdown) throw Error("[tiptap][markdown]: The `contentType` option is set to \"markdown\", but the Markdown extension is not added to the editor. Please add the Markdown extension to use this feature.");
		if (this.editor.options.content === void 0 || typeof this.editor.options.content != "string") throw Error("[tiptap][markdown]: The `contentType` option is set to \"markdown\", but the initial content is not a string. Please provide the initial content as a markdown string.");
		let e = this.editor.markdown.parse(this.editor.options.content);
		e.content?.length && (this.editor.options.content = e);
	}
}), B = class e {
	static FOLD_CASE = 1;
	static LITERAL = 2;
	static CLASS_NL = 4;
	static DOT_NL = 8;
	static ONE_LINE = 16;
	static NON_GREEDY = 32;
	static PERL_X = 64;
	static UNICODE_GROUPS = 128;
	static WAS_DOLLAR = 256;
	static LOOKBEHIND = 512;
	static MATCH_NL = e.CLASS_NL | e.DOT_NL;
	static PERL = e.CLASS_NL | e.ONE_LINE | e.PERL_X | e.UNICODE_GROUPS;
	static POSIX = 0;
	static UNANCHORED = 0;
	static ANCHOR_START = 1;
	static ANCHOR_BOTH = 2;
}, cS = {
	CASE_INSENSITIVE: 1,
	DOTALL: 2,
	MULTILINE: 4,
	DISABLE_UNICODE_GROUPS: 8,
	LONGEST_MATCH: 16,
	LOOKBEHINDS: 512
}, lS = 128, uS = new Int32Array(lS), dS = new Int32Array(lS), fS = 65535;
for (let e = 0; e < lS; e++) e >= 97 && e <= 122 ? uS[e] = e - 32 : uS[e] = e, e >= 65 && e <= 90 ? dS[e] = e + 32 : dS[e] = e;
var V = class {
	static CODES = /* @__PURE__ */ new Map([
		["\x07", 7],
		["\b", 8],
		["	", 9],
		["\n", 10],
		["\v", 11],
		["\f", 12],
		["\r", 13],
		[" ", 32],
		["\"", 34],
		["$", 36],
		["&", 38],
		["'", 39],
		["(", 40],
		[")", 41],
		["*", 42],
		["+", 43],
		["-", 45],
		[".", 46],
		["0", 48],
		["1", 49],
		["2", 50],
		["3", 51],
		["4", 52],
		["5", 53],
		["6", 54],
		["7", 55],
		["8", 56],
		["9", 57],
		[":", 58],
		["<", 60],
		[">", 62],
		["?", 63],
		["A", 65],
		["B", 66],
		["C", 67],
		["F", 70],
		["P", 80],
		["Q", 81],
		["U", 85],
		["Z", 90],
		["[", 91],
		["\\", 92],
		["]", 93],
		["^", 94],
		["_", 95],
		["`", 96],
		["a", 97],
		["b", 98],
		["f", 102],
		["i", 105],
		["m", 109],
		["n", 110],
		["r", 114],
		["s", 115],
		["t", 116],
		["v", 118],
		["x", 120],
		["z", 122],
		["{", 123],
		["|", 124],
		["}", 125]
	]);
	static toUpperCase(e) {
		if (e < lS) return uS[e];
		let t = String.fromCodePoint(e).toUpperCase(), n = t.codePointAt(0) > fS ? 2 : 1;
		if (t.length > n) return e;
		let r = String.fromCodePoint(t.codePointAt(0)).toLowerCase(), i = r.codePointAt(0) > fS ? 2 : 1;
		return r.length > i || r.codePointAt(0) !== e ? e : t.codePointAt(0);
	}
	static toLowerCase(e) {
		if (e < lS) return dS[e];
		let t = String.fromCodePoint(e).toLowerCase(), n = t.codePointAt(0) > fS ? 2 : 1;
		if (t.length > n) return e;
		let r = String.fromCodePoint(t.codePointAt(0)).toUpperCase(), i = r.codePointAt(0) > fS ? 2 : 1;
		return r.length > i || r.codePointAt(0) !== e ? e : t.codePointAt(0);
	}
}, H = class {
	constructor(e, t = !1) {
		this.data = e, this.isStride1 = t, this.SIZE = t ? 2 : 3;
	}
	getLo(e) {
		return this.data[e * this.SIZE];
	}
	getHi(e) {
		return this.data[e * this.SIZE + 1];
	}
	getStride(e) {
		return this.isStride1 ? 1 : this.data[e * this.SIZE + 2];
	}
	get length() {
		return this.data.length / this.SIZE;
	}
}, pS = /* @__PURE__ */ new Uint8Array(256);
for (let e = 0; e < 64; e++) pS["ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-".charCodeAt(e)] = e;
var mS = (e) => {
	let t = [], n = 0, r = 0;
	for (let i = 0; i < e.length; i++) {
		let a = pS[e.charCodeAt(i)];
		n |= (a & 31) << r, a & 32 ? r += 5 : (t.push(n), n = 0, r = 0);
	}
	return t;
}, U = (e, t) => {
	let n = mS(e), r = t ? n.length / 2 : n.length / 3, i = new Uint32Array(r * 3), a = 0, o = 0;
	for (let e = 0; e < r; e++) a += n[o++], i[e * 3] = a, a += n[o++], i[e * 3 + 1] = a, i[e * 3 + 2] = t ? 1 : n[o++];
	return i;
}, hS = (e) => {
	let t = mS(e), n = /* @__PURE__ */ new Map(), r = 0;
	for (let e = 0; e < t.length; e += 2) {
		r += t[e];
		let i = t[e + 1], a = i >>> 1 ^ -(i & 1);
		n.set(r, r + a);
	}
	return n;
}, gS = class {
	constructor(e) {
		this.initializer = e, this.cache = /* @__PURE__ */ new Map();
	}
	has(e) {
		return e in this.initializer;
	}
	get(e) {
		if (this.cache.has(e)) return this.cache.get(e);
		let t = this.initializer[e], n = t ? t() : null;
		return this.cache.set(e, n), n;
	}
}, _S = class {
	static _CASE_ORBIT = null;
	static get CASE_ORBIT() {
		return this._CASE_ORBIT ||= hS("rCgCIgCY+rQI4QiCuuBLgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCCgCBgCBgCBgCBgCBgCBgCB+7OB-BB-BB-BB-BB-BBskQB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BC-BB-BB-BB-BB-BB-BB-BByHBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBDCBBBCBBBCBBCCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBCCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBxHBCBBBCBBBCBBB3SBmMBkNBCBBBCBBB8MBCBBB6MB6MBCBBC+EB0MB2MBCBBB6MB+MBiGBmNBiNBCBBBmKBikzCBmNBqNBkIBsNBCBBBCBBBCBBB0NBCBBB0NDCBBB0NBCBBByNByNBCBBBCBBB2NBCBBDCBBCwDFCBCBDBCBCBDBCBCBDBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBB9EBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBCCBCBDBCBBBhGBvDBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBjICCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBH2iVBCBBBlKBwiVB+jVB+jVBCBBBlMBqEBuEBCBBBCBBBCBBBCBBBCBBB+hVB4hVB8hVBjNB7MC5MB5MCzMC1MB+0yCE5MB20yCC9MBu2yCBwyyCBo0yCChNBlNBo0yCBu-UBi0yCDlNC6-UBpNDrNIu+UDzNCm0yCBzNE0yyCBzNBpEBxNBxNBtEG1NLqxyCBkxyCnFoFrBCBBBCBBDCBBEkIBkIBkICoHHsCCqCBqCBqCCgEC+DB+DBmkOBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCC+BBgCBgCBgCBgCBgCBgCBgCBgCBrCBpCBpCBpCBmjOB-BB8BB-BB-BBgEB-BB-BByBBqgOBsDB-BBtwBB-BB-BB-BBsBBgDBCB-BB-BB-BBeB-BB-BB61OB-BB-BB-DB9DB9DBQB7DBmCE9CBrDBPBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBrFB-EBOBnHB3FB-FCCBBBNBCBBCjIBjIBjIBgFBgFBgFBgFBgFBgFBgFBgFBgFBgFBgFBgFBgFBgFBgFBgFBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCB-BB-BB8kMB-BB6kMB-BB-BB-BB-BB-BB-BB-BB-BB-BBokMB-BB-BBkkMBkkMB-BB-BB-BB-BB-BB-BB-BB4jMB-BB-BB-BB-BB-BB-EB-EB-EB-EB-EB-EB-EB-EB-EB-EB-EB-EB-EB-EB-EB-EBCBBBCBoiMBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBJCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBeBCBBBCBBBCBBBCBBBCBBBCBBBCBBBdBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBCgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDL-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-C64CgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOBgmOCgmOGgmODg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FBg8FDg8FBg8FBg8FhVg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBg9rCBQBQBQBQBQBQDPBPBPBPBPBPjkC7mMB5mMBnmMBjmMBCBlmMB3lMBpiMBk8kCBCBBG-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FB-7FD-7FB-7FB-7F6FoglCEsuHRwjlCyDCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCB0DBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBG1DD97OCCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBQBQBQBQBQBQBQBQBPBPBPBPBPBPBPBPBQBQBQBQBQBQDPBPBPBPBPBPDQBQBQBQBQBQBQBQBPBPBPBPBPBPBPBPBQBQBQBQBQBQBQBQBPBPBPBPBPBPBPBPBQBQBQBQBQBQDPBPBPBPBPBPEQCQCQCQCPCPCPCPBQBQBQBQBQBQBQBQBPBPBPBPBPBPBPBPB0EB0EBsFBsFBsFBsFBoGBoGBgIBgIBgHBgHB8HB8HDQBQBQBQBQBQBQBQBPBPBPBPBPBPBPBPBQBQBQBQBQBQBQBQBPBPBPBPBPBPBPBPBQBQBQBQBQBQBQBQBPBPBPBPBPBPBPBPBQBQCSFPBPBzEBzEBRCxnOFSFrFBrFBrFBrFBREQBQClkOFPBPBnGBnGFQBQCljOCODPBPB-GB-GBNHSF-HB-HB7HB7HBRqJ53OE9tQBrmQH4Bc3BSgBBgBBgBBgBBgBBgBBgBBgBBgBBgBBgBBgBBgBBgBBgBBgBBfBfBfBfBfBfBfBfBfBfBfBfBfBfBfBfECBByZ0BB0BB0BB0BB0BB0BB0BB0BB0BB0BB0BB0BB0BB0BB0BB0BB0BB0BB0BB0BB0BB0BB0BB0BB0BB0BBzBBzBBzBBzBBzBBzBBzBBzBBzBBzBBzBBzBBzBBzBBzBBzBBzBBzBBzBBzBBzBBzBBzBBzBBzBBzB34BgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDBgDB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CB-CBCBBBt-UBruHBt+UB1iVBviVBCBBBCBBBCBBB3hVB5-UB9hVB7hVCCBBCCBBI9jVB9jVBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBICBBBCBBECBBN-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOB-lOC-lOG-lOzoeCBBBCBBBCBBBCBBBCBBBCBl8kCBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBTCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBnECBBBCBBBCBBBCBBBCBBBCBBBCBBDCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBKCBBBCBBBnglCBCBBBCBBBCBBBCBBBCBBECBBBvyyCDCBBBCBBBgDCCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBn0yCB90yCB10yCBh0yCBn0yCCjxyCBzyyCBpxyCBg6BBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBB-CBl0yCBvjlCBCBBBCBBBt2yCBCBBBCBBBCBBBCBBBCBBBCBBBCBBBCBBBhkzCZCBB9a-5Bd-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCB-8rCm6TCBB7gBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCH-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BmlBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvChDwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCBwCFvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvCBvC1DuCBuCBuCBuCBuCBuCBuCBuCBuCBuCBuCCuCBuCBuCBuCBuCBuCBuCBuCBuCBuCBuCBuCBuCBuCBuCCuCBuCBuCBuCBuCBuCBuCCuCBuCCtCBtCBtCBtCBtCBtCBtCBtCBtCBtCBtCCtCBtCBtCBtCBtCBtCBtCBtCBtCBtCBtCBtCBtCBtCBtCCtCBtCBtCBtCBtCBtCBtCCtCBtCk2BgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEBgEO-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-DB-D+CgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCL-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-B74CgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BhrVgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCBgCB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BB-BhB2BB2BB2BB2BB2BB2BB2BB2BB2BB2BB2BB2BB2BB2BB2BB2BB2BB2BB2BB2BB2BB2BB2BB2BB2BD1BB1BB1BB1BB1BB1BB1BB1BB1BB1BB1BB1BB1BB1BB1BB1BB1BB1BB1BB1BB1BB1BB1BB1BB1BtxekCBkCBkCBkCBkCBkCBkCBkCBkCBkCBkCBkCBkCBkCBkCBkCBkCBkCBkCBkCBkCBkCBkCBkCBkCBkCBkCBkCBkCBkCBkCBkCBkCBkCBjCBjCBjCBjCBjCBjCBjCBjCBjCBjCBjCBjCBjCBjCBjCBjCBjCBjCBjCBjCBjCBjCBjCBjCBjCBjCBjCBjCBjCBjCBjCBjCBjCBjC"), this._CASE_ORBIT;
	}
	static _Print = null;
	static get Print() {
		return this._Print ||= new H(U("hB9CBjBLBCpWBDFBFGBCCCBSBCsMBClBBDxBBDCBC2BBJaBFFBSVBC-FBCvBBD6BBDkDBP6BBDwBBDOBCbBDCCBJBGfBIqCBCgFBCHBDBBDVBCGBCEEBCBDIBDBBDDBJFFBCCBDBDYBDCBCFBFBBDVBCGBCBBCBBCBBDCCBDBFBBDCBEIIBCBCIIBPBLCBCIBCCBCVBCGBCBBCEBDJBCCBCCBDQQBCBDLBIGBCCBCHBDBBDVBCGBCBBCEBDIBDBBDCBICBFBBCEBDRBLBBCFBECBCDBEBBCCCBEEBEEBBBELBFEBECBCDBDHHPUBGMBCCBCWBCPBDIBCCBCDBIBBCCBCBBDDBDJBIVBCCBCWBCJBCEBDIBCCBCDBIBBGCBCDBDJBCCBNMBCCBCyBBCCBCFBFPBDZBCCBCRBEXBCIBCDDBFBEFFBEBCCCBGBHJBDCBN5BBFcBmBBBCCCBDBCXBCCCBVBDEBCCCBFBCJBDDBhBnCBCjBBFmBBCjBBCOBCMBmBlGBCGGD4LBCDBDGBCCCBCBDoBBCDBDgBBCDBDGBCCCBCBDOBC4BBCDBDiCBDfBEZBH1CBDFBD-TBCbBE4CBIVBKXBKTBNMBCCBCBBN9CBDJBHJBHNBCKBH4CBIqBBGlCBLeBCLBFLBFEEBoBBDEBMrBBFZBHKBE9BBDgCBCcBDKBHJBHNBDtBBDLBVsCBClFBJ7BBEOBE9BBGqBBDKBJqBBG1QBDFBDlBBDFBDHBCGCBdBD0BBCOBCNBDFBCSBDCBCIBSXBJuBBSBBDaBCMBEhBBPgBBQrEBF5UBXKBWz4BBD9LBGsBBCGGD3BBIBBPXBKGBCGBCGBCGBCGBCGBCGBCGBC9DBjBZBC4CBN1GBbPBC+BBC1CBDmDBGqBBC9CBC1CBKvBBCszcBE2BBK7KBV3FBJ8GBV7BBEJBH3BBJlCBJLBHzDBMdBEtCBCKBFgBBC2BBKNBDJBDmDBZbBLFBDFBDFBKGBCGBC7BBF9DBDJBHj9KBNWBFwBBloItLBDpDBnBGBNEBGZBCEBCCCBCCBCCBoUBhBpBBHyBBCSBCDBFEBCmEBF9FBEFBDFBDFBDCBEGBCGBOBBDLBCZBCSBCBBCOBDNBjB6DBGCBFsBBE3CBCMBEwBwBBsBBjEcBEwBBQbBFjBBKdBGqBBGdBCkBBFNBrB9EBDJBHjBBFjBBFnBBJzBBMLBCOBCGBCBBCKBCOBCGBCBBEzBBN2JBKVBLHBZFBCpBBCIBmCFBDCCBqBBCBBEDDBVBCnCBJIBxBSBCBBGgBBEaBGaBnB3BBFTBDxBBCBBGHBCCBCcBDCBFJBIIBI-BBhBmBBFLBK1BBEcBDaBGZBIDBNGBxCoCB4ByBBOyBBItBBJJBHlBBEcBJBBxGeBCpBBCCBDBBRFBJIBiBtBBJpBBXZBnBbBVWBKtCBFjBBK9BBCEBOYBIJBH0BBCRBJmBBK-CBCTBMRBCuBB-BGBCCCBCBCOBCKBH6BBGJBHDBCHBDBBDVBCGBCBBCEBCJBDBBDCBDHHGGBDGBEEBMJBCDDClBBCJBCDDCDBCJBCBBJBBe7CBCEBfnCBJJBnF1BBDlBBjBkCBMJBHMBU5BBHJBHTBdaBDOBFWB6F7BBlDyCBNHBDDDBGBCBBCdBCBBDLBKJBnCHBDtBBDKBcnCBJyCBOoCBIJB3CHB5ChBBPJBHIBCsBBCNBLcBEfBDVBCNBqCGBCBBCrBBECCBCCBHBJJBHFBCBBCkBBCBBCFBIJBHrBBFJB3HYBIQBCoBBEcB2CQQBwBBO6cBnDuDBCEBMjGBtyCiDBOvhBBRVBL68DBGmSB61G5BBn2B4RBIeBCJBFwCBCJBHdBDFBLlCBLJBCGBCUBGSBxN5BBnG6CBGYBDYBtBqCBF4BBIQBhCEBMGBK1mHBqBfBiDyDB+vIDBCGBCBBCiJBQeeBBBDPPBCBJrMBloCqDBGMBEIBIJBDDBh7D8HBEzNBHWBQQBQtBBDWBKzDB9B1HBLmBBDpCBJvDBWlCB7DTBNTBN2CBKYBoE0CBCmCBCBBDDDBDDBCBCLBCCCBFBCgCBCDBDHBCGBCbBCDBCEBCEEBFBCzKBDjJBD9VBQEBCOBxiBeBHFB2GGBCQBDGBCBBCEBG9BBiBxDxDBrBBENBDJBFBBhKeBS5BBGxOxOBoBB3GqBBFhGhGBdBCVBJBBhHGBCDBCBBCOBCkGBDPBqBrCBFJBFBByYjCBtC8BBjGDBCaBCBBCDDCJBCDBCCCHFFCECBBBCBBCDDCICBCCDDBCGBCDBCDBCCCBIBCQBGCBCEBCQB1BBBvIrBBFjDBNOBDOBCOBCkBBLtFB5BcBOrBBFIBIBBPFB7E4eBEQBEMBE5GBHLBFQQBKBF3BBJJBHnBBJdBDLBFBBPIBoB3KBJNBDMBEKBE4BBCFFBOBDLBFJBIyEBCmDBmgB-2pBBhB9oEBDt0FBDwpHBQtTBjtC9QBjvBq6EBGppIBnkzVvHB", !1)), this._Print;
	}
	static CATEGORIES = new gS({
		C: () => new H(U("AfBgDgBBOrWrWBHHBCBICCVuMuMnBBBzBBBE4B4BBGBcDBHQBXhGhGxBBB8BBBmDNB8BBByBBBQddBCCMEBhBGBsCiFiFJBBDBBXIICCBFBBKBBDBBFHBCDBDGGBaaBEEHDBDBBXIIDGDBCCGDBDBBECBCGBFCCBFBSJBEKKEXXIDDGBBLIEBCCBNBFBBNGBIEEJBBDBBXIIDGGBKKBDDBEEBFBEDBDGGBTTBIBDHHBBBEFFBBBDCCDCBDCBECBNDBGCBEFFBCCBEBCNBWEBOEEYRRBKKEFFBFBDEEDBBFBBLGBXEEYLLGBBKEEFGBDEBEFFBLLELBOEE0BEEHDBRBBbEETCBZKKCBBICBCDBHCCJFBLBBELB7BDBekBBDCCGZZCYYBGGCIILBBFfBpClBlBBCBoBlBlBQOOBjBBnGCCBDBCBB6LFFBIICFFBqBqBFBBiBFFBIICFFBQQ6BFFBkCkCBhBhBBBBbFB3CBBHBB+UCB6CGBXIBZIBVLBOEEDLB-CBBLFBLFBPMMBEB6CGBsBEBnCJBgBNNBCBNDBCCBrBBBGKBtBDBbFBMCB-BBBiCeeBMMBEBLFBPBBvBBBNTBuCnFnFBGB9BCBQCB-BEBsBBBMHBsBEB3QBBHBBnBBBHBBJGCgBBB2BQQPBBHUUBEEKMMBDBbEByBPBDBBcOOBBBjBNBiBOBtEDB7UVBMUB14BBB-LEBuBCCBDBCBB5BGBDNBZIBI4BI-DhBBb6C6CBKB3GZBxC3C3CBoDoDBDBsB-C-C3CIBxBuzcuzcBBB4BIB9KTB5FHB+GTB9BCBLFB5BHBnCHBNFB1DKBfCBvCMMBCBiB4B4BBHBPBBLBBoDXBdJBHBBHBBHIBIII9BDB-DBBLFBl9KLBYDByBjoIBvLBBrDlBBILBGEBbGGCGDrUfBrBFB0BUUFDBGoEoEBCB-FCBHBBHBBHBBECBIIIBLBDBBNbbUDDQBBPhBB8DEBEDBuBCB5COOBBBCuBBvBhEBeCByBOBdDBlBIBfEBsBEBfmBmBBCBPpBB-EBBLFBlBDBlBDBpBHB1BKBNQQIDDMQQIDDBBB1BLB4JIBXJBJXBHrBrBKkCBHBBCtBtBDCBCBBYpCpCBGBKvBBUDDBDBiBCBcEBclBB5BDBVBBzBDDBDBJEEeBBEDBLGBKGBhCfBoBDBNIB3BCBeBBcEBbGBFLBIvCBqC2BB0BMB0BGBvBHBLFBnBCBeHBDvGBgBrBrBEBBDPBHHBKgBBvBHBrBVBblBBdTBYIBvCDBlBIB-BGGBLBaGBLFB2BTTBGBoBIBhDVVBJBTwBwBB8BBICCFQQMFB8BEBLFBFJJBDDBXXIDDGLLBDDBEEBCCBEBCEBIBBICBGKBLCCBCCnBLLCBBCFFLDDBGBDcB9CGGBcBpCHBLlFB3BBBnBhBBmCKBLFBOSB7BFBLFBVbBcBBQDBY4FB9BjDB0CLBJBBCBBJDDfDDBNNBHBLlCBJBBvBBBMaBpCHB0CMBqCGBL1CBJ3CBjBNBLFBKuBuBPJBeCBhBBBXPPBnCBIDDtBCBCDDKHBLFBHDDmBDDHGBLFBtBDBL1HBaGBSqBqBBBBe0CBCOBzBMB8clDBwDGGBJBlGryCBkDMBxhBPBXJB88DEBoS41GB7Bl2BB6RGBgBLLBCByCLLBEBfBBHJBnCJBLIIWEBUvNB7BlGB8CEBaBBarBBsCDB6BGBS-BBGKBIIB3mHoBBhBgDB0D8vIBFIIDkJkJBNBCcBEBBCNBFHBtMjoCBsDEBOCBKGBLBBF-6DB+HCB1NFBYOBSOBvBBBYIB1D7BB3HJBoBBBrCHBxDUBnC5DBVLBVLB4CIBamEB2CoCoCDBBCBBDBBFNNCIIiCFFBJJIddFGGCCBI1K1KBlJlJB-V-VBNBGQQBuiBBgBFBH0GBISSBIIDGGBDB-BgBBCvDBuBCBPBBLDBD-JBgBQB7BEBCvOBrB1GBsBDBC-FBgBXXBGBD-GBIFFDQQmGBBRoBBtCDBLDBDwYBlCrCB+BhGBFccDCCBCCLFFCCCBEBCDBCECEDDCBBCICDCCBFFIKFCLLSEBEGGSzBBDtIBtBDBlDLBQBBQQQmBJBvF3BBeMBtBDBKGBDNBH5EB6eCBSCBOCB7GFBNDBCOBNDB5BHBLFBpBHBfBBNDBDNBKmBB5KHBPBBOCBMCB6BCCBCBRBBNDBLGB0EoDoDBjgBBh3pBfB-oEBBv0FBBypHOBvThtCB-QhvBBs6EEBrpIlkzVBxHvw-FB", !1)),
		Cc: () => new H(U("AfgDgB", !0)),
		Cf: () => new H(U("tFzqBzqBBEBXhGhGyBhMhMBxCxCs5D9-B9-BBDBbEByBEBCJBw03B6H6HBBBimEQQj7IPBhjiBDBwmFHBn0rYffB+CB", !1)),
		Cn: () => new H(U("4bBBHDBICCVuMuMnBBBzBBBE4B4BBGBcDBHKBvI9B9BBmDmDBMB8BBByBBBQddBCCMEBjBEBuHJJBDDBXXICCBBBFBBKBBDBBFHBCDBDGGBaaBEEHDBDBBXIIDGDBCCGDBDBBECBCGBFCCBFBSJBEKKEXXIDDGBBLIEBCCBNBFBBNGBIEEJBBDBBXIIDGGBKKBDDBEEBFBEDBDGGBTTBIBDHHBBBEFFBBBDCCDCBDCBECBNDBGCBEFFBCCBEBCNBWEBOEEYRRBKKEFFBFBDEEDBBFBBLGBXEEYLLGBBKEEFGBDEBEFFBLLELBOEE0BEEHDBRBBbEETCBZKKCBBICBCDBHCCJFBLBBELB7BDBekBBDCCGZZCYYBGGCIILBBFfBpClBlBBCBoBlBlBQOOBjBBnGCCBDBCBB6LFFBIICFFBqBqBFBBiBFFBIICFFBQQ6BFFBkCkCBhBhBBBBbFB3CBBHBB+UCB6CGBXIBZIBVLBOEEDLB-CBBLFBLFBbFB6CGBsBEBnCJBgBNNBCBNDBCCBrBBBGKBtBDBbFBMCB-BBBiCeeBMMBEBLFBPBBvBBBNTBuCnFnFBGB9BCBQCB-BEBsBBBMHBsBEB3QBBHBBnBBBHBBJGCgBBB2BQQPBBHUUBEEKmDmDNBBcOOBBBjBNBiBOBtEDB7UVBMUB14BBB-LEBuBCCBDBCBB5BGBDNBZIBI4BI-DhBBb6C6CBKB3GZBxC3C3CBoDoDBDBsB-C-C3CIBxBuzcuzcBBB4BIB9KTB5FHB+GTB9BCBLFB5BHBnCHBNFB1DKBfCBvCMMBCBiB4B4BBHBPBBLBBoDXBdJBHBBHBBHIBIII9BDB-DBBLFBl9KLBYDByBDBvzIBBrDlBBILBGEBbGGCGDrUfBrBFB0BUUFDBGoEoEBCC-FCBHBBHBBHBBECBIIIBIBGBBNbbUDDQBBPhBB8DEBEDBuBCB5COOBBBCuBBvBhEBeCByBOBdDBlBIBfEBsBEBfmBmBBCBPpBB-EBBLFBlBDBlBDBpBHB1BKBNQQIDDMQQIDDBBB1BLB4JIBXJBJXBHrBrBKkCBHBBCtBtBDCBCBBYpCpCBGBKvBBUDDBDBiBCBcEBclBB5BDBVBBzBDDBDBJEEeBBEDBLGBKGBhCfBoBDBNIB3BCBeBBcEBbGBFLBIvCBqC2BB0BMB0BGBvBHBLFBnBCBeHBDvGBgBrBrBEBBDPBHHBKgBBvBHBrBVBblBBdTBYIBvCDBlBIBlCJBCBBaGBLFB2BTTBGBoBIBhDVVBJBTwBwBB8BBICCFQQMFB8BEBLFBFJJBDDBXXIDDGLLBDDBEEBCCBEBCEBIBBICBGKBLCCBCCnBLLCBBCFFLDDBGBDcB9CGGBcBpCHBLlFB3BBBnBhBBmCKBLFBOSB7BFBLFBVbBcBBQDBY4FB9BjDB0CLBJBBCBBJDDfDDBNNBHBLlCBJBBvBBBMaBpCHB0CMBqCGBL1CBJ3CBjBNBLFBKuBuBPJBeCBhBBBXPPBnCBIDDtBCBCDDKHBLFBHDDmBDDHGBLFBtBDBL1HBaGBSqBqBBBBe0CBCOBzBMB8clDBwDGGBJBlGryCBkDMB3iBJB88DEBoS41GB7Bl2BB6RGBgBLLBCByCLLBEBfBBHJBnCJBLIIWEBUvNB7BlGB8CEBaBBarBBsCDB6BGBS-BBGKBIIB3mHoBBhBgDB0D8vIBFIIDkJkJBNBCcBEBBCNBFHBtMjoCBsDEBOCBKGBLBBJ76DB+HCB1NFBYOBSOBvBBBYIB1D7BB3HJBoBBBjGUBnC5DBVLBVLB4CIBamEB2CoCoCDBBCBBDBBFNNCIIiCFFBJJIddFGGCCBI1K1KBlJlJB-V-VBNBGQQBuiBBgBFBH0GBISSBIIDGGBDB-BgBBCvDBuBCBPBBLDBD-JBgBQB7BEBCvOBrB1GBsBDBC-FBgBXXBGBD-GBIFFDQQmGBBRoBBtCDBLDBDwYBlCrCB+BhGBFccDCCBCCLFFCCCBEBCDBCECEDDCBBCICDCCBFFIKFCLLSEBEGGSzBBDtIBtBDBlDLBQBBQQQmBJBvF3BBeMBtBDBKGBDNBH5EB6eCBSCBOCB7GFBNDBCOBNDB5BHBLFBpBHBfBBNDBDNBKmBB5KHBPBBOCBMCB6BCCBCBRBBNDBLGB0EoDoDBjgBBh3pBfB-oEBBv0FBBypHOBvThtCB-QhvBBs6EEBrpIm8yVBCdBhD-DBxHvw-BB---BBB---BBB", !1)),
		Co: () => new H(U("gg4B-nGh4hc9--BD9--B", !0)),
		Cs: () => new H(U("gg2B--B", !0)),
		L: () => new H(U("hCZBHZBwBLLFGGBVBCeBCpOBFLBPEBICCiEEBCBBDDBCHHCCBCCCBSBCyCBCqEBJlFBClBBDHHBnBBoCaBFDBuBqBBkBBBCiDBCQQBIIBLLBBBDRRCdBe4CBMZZBfBKBBFGGBUBFKKEYYBXBIKBGXBCGBRpBB7B1BBETTIJBQPBFHBDBBDVBCGBCEEBCBERROBBCCBPBBLJJBEBFBBDVBCGBCBBCBBCBBgBDBCUUBBBRIBCCBCVBCGBCBBCEBETTQBBYMMBGBDBBDVBCGBCBBCEBEffBCCBBBQSSCFBECBCDBEBBCCCBEEBEEBBBELBX1B1BBGBCCBCWBCPBEbbBBBCBBDBBfFFBGBCCBCWBCJBCEBEffBBBCBBQBBSIBCCBCoBBDRRGCBJCBZFBGRBEXBCIBCDDBFB7BvBBCBBNGB7BBBCCCBDBCXBCCCBIBCBBKDDBDBCWWBCBhBgCgCBGBCjBBcEB0DqBBVRRBEBFDBEEEBIIBBBFMBNSSBkBBCGGDqBBCsKBCDBDGBCCCBCBDoBBCDBDgBBCDBDGBCCCBCBDOBC4BBCDBDiCBmBPBR1CBDFBErTBDQBCZBGqCBHHBIRBOSBPRBPMBCCBQzBBkBFFkC4CBIEBDhBBCGGBkCBLeByBdBDEBMrBBFZB3BWBK0BBzC+C+CBtBBSHB3BdBOBBLrBBbjBBqBCBLjBBDKBGqBBDCBqBDBCFBCBBEGGB+FBhC1IBDFBDlBBDFBDHBCGCBdBD0BBCGBCEEBBBCGBEDBDFBFMBGCBCGB1DOORMBmDFFDJBCEEBDBHGCBCBCKBDDBGEBF1B1BB8zC8zCBjHBHDBEBBNlBBCGGD3BBIRRBVBKGBCGBCGBCGBCGBCGBCGBCGBxC2O2OBrBrBBDBGBBF1CBHCBC5CBCDBGqBBC9CBSfBxBPBhQ-tGBhCs0VBkCtBBDsIBEPBLBBVuBBReBDlCByBIBDmDBDxCBVQBCCBCDBCWBezBBPxBB-BFBECCBMMBaBLWBacBIuBBdRRBDBCJBLEBCoBBYCBCHBVWBEEEBwBBCEEBDDBDBDCCZCBDKBICBNFBDFBDFBKGBCGBCqBBCNBHyDBej9KBNWBFwBBloItLBDpDBnBGBNEBGCCBIBCMBCEBCCCBCCBCCBqDBiBqLBT-BBD1BBpBLB1DEBCmEBlBZBHZBM4CBEFBDFBDFBDCBkBLBCZBCSBCBBCOBDNBjB6DBmMcBEwBBwBfBOTBCHBHlBBLdBDjBBFHBxB9EBTjBBFjBBFnBBJzBBNKBCOBCGBCBBCKBCOBCGBCBBEzBBN2JBKVBLHBZFBCpBBCIBmCFBDCCBqBBCBBEDDBVBLWBKeBiCSBCBBLVBLZBHZBnB3BBHBBhCQQBCBCCBCcBrBcBEcBkBHBCbBc1BBLVBLSBORBvDoCB4ByBBOyBBOjBBnBbBKWB7HpBBHBBRFB5BcBLJJBUBrBRBvBUBcWBN0BB6BBBDOOBrBBhBYBbjBBeDDJiBBENNBuBBPDBWCCkBRBCYBUBBgCGBCCCBCBCOBCJBIuBBnBHBDBBDVBCGBCBBCEBETTNEBfJBCDDClBBCaaCtBtBBzBBTDBVCBfvBBVBBC5F5FBtBBqBDBlBvBBV8B8BBpBBOoCoCBZBmBGB6FrBB1D-BBgBHBDDDBGBCBBCXBQCC-CHBDmBBRCCdLLBmBBIWWMtBBUTTBnCBoGgBBgBIBCkBBSyByBBcBxDGBCBBClBBWaaBEBCBBCfBPYYBqBBlISBQCCBLBChBB9DwCwCB4cBnHjGBtyCgDBQvhBBSFBa68DBGmSB61GdBj3B4RBIeBSuCBSdBTvBBRDBgBUBGSBxNsBB0G-BBhBYBDYBtBqCBGjCjCBLBhCBBCPPBNNB0mHBqBfBiDyDB+vIDBCGBCBBCiJBQeeBBBDPPBCBJrMBloCqDBGMBEIBIJBn7F0CBCmCBCBBDDDBDDBCBCLBCCCBFBCgCBCDBDHBCGBCbBCDBCEBCEEBFBCzKBDYBCYBCeBCYBCeBCYBCeBCYBCeBCYBCHB15BeBHFBmI9BBzEsBBLGBRiKiKBcBTrBBlPbBlHdBDwGwGBdBCCBCBBCGBDEBKBBhHGBCDBCBBCOBCkGB8BjCBI1lB1lBBCBCaBCBBCDDCJBCDBCCCHFFCECBBBCBBCDDCICBCCDDBCGBCDBCDBCCCBIBCQBGCBCEBCQBlqE-2pBBhB9oEBDt0FBDwpHBQtTBjtC9QBjvBq6EBGppIB", !1)),
		LC: () => new H(U("hCZBHZB7BLLBVBCeBCiGBCDBFvGBDZBhGDBDBBECBCHHCCBCCCBSBCyCBCqEBJlFBClBBKoBB44ClBBCGGDqBBDCBhV1CBDFBjkCKBGqBBDCBhCrBBgCMBChBBmD1IBDFBDlBBDFBDHBCGCBdBD0BBCGBCEEBBBCGBEDBDFBFMBGCBCGBmIFFDJBCEEBDBHGCBCBCFBFDDBCBGEBF1B1BB8zC8zCB6DBDmDBHDBEBBNlBBCGGzoetBBTbBnEtCBCWBEDBCsCBZBBE2Z2ZBpBBGIBIvCBh6TGBNEBqgBZBHZBmlBvCBhDjBBFjBB1DKBCOBCGBCBBCKBCOBCGBCBBk2ByBBOyBB+CVBLVB74C-BBhrV-BBhBYBDYBtpZ0CBCmCBCBBDDDBDDBCBCLBCCCBFBCgCBCDBDHBCGBCbBCDBCEBCEEBFBCzKBDYBCYBCeBCYBCeBCYBCeBCYBCeBCYBCHB15BJBCTBHFB2uCjCB", !1)),
		Ll: () => new H(U("hDZB7BqBqBBWBCHBC2BCBQCBuBCDECBBBDCCDEEBFFDEEBBBDDDCCCDCCBCCDEECDDBDDBBBHGDCOCBSCBDDCEEC4BCBFBDDDBCCFICBjCBDZBiGCCEEEBBBTccBhBBCBBECBCWCBDBCGDB0B0BBuBBCgBCK0BCDMCBgDCxBoBBo6CqBBDCB5XFBjkCIBC2D2DBqBBgCMBChBBnD0ECBHBCgDCBHBJFBLHBJHBJFBLHBJHBJNBDHBJHBJHBJEBCBBHEEBBBCBBJDBDBBJHBLCBCBBzIEEBEEcKFDBBJDBF2B2Bs1CvBBCEEBGCFCCBCCBEBGiDCBIICFFNlBBCGG0oesBCUaCoEMCBBBC+BCBGBCCCDICFCCDCCBBBCSCGGGCMCFCCDOCbEE2ZqBBGIBIvCBh6TGBNEBqhBZBumBnBBpEjBB8EKBCOBCGBCBBk4ByBB+DVB75CfBhsVfB8BYBnqZZBbGBCRBbZBbDBCCCBFBCKBbZBbZBbZBbZBbZBbZBbZBbZBbbBdYBCFBbYBCFBbYBCFBbYBCFBbYBCFBC15B15BBIBCTBHFB4vChBB", !1)),
		Lm: () => new H(U("wVRBFLBPEBICCmEGG-OnHnHlFBBuIBBFgBgBKEEhFoFoF1mBgEgE2R72B72BsDkTkTxOFBvF+BBOjBjBBjBByVOORMBg-CBByHgGgG2OsBsBBDBGiDiDB+C+CBBB34bjnBjnBBEBvIzDzDdBB6DIBxCYYpDDBEBB2OXXqEtDtDWBBoDDBKngVngVuBBBh-BFBCpBBCIB0sBhBhB2K04D04DnrTDB9PCBpBBBnRMBhCBBCPPB9-P9-PBCBCGBCBByhM9BBqGGBud0Q0QsSAB", !1)),
		Lo: () => new H(U("qFQQhIFFBCBxGBB7ZaBFDBuBfBCJBkBBBCiDBCZZBLLBBBDRRCdBe4CBMZZBfBWVBrBYBIKBGXBCGBRoBB8B1BBETTIJBROBFHBDBBDVBCGBCEEBCBERROBBCCBPBBLJJBEBFBBDVBCGBCBBCBBCBBgBDBCUUBBBRIBCCBCVBCGBCBBCEBETTQBBYMMBGBDBBDVBCGBCBBCEBEffBCCBBBQSSCFBECBCDBEBBCCCBEEBEEBBBELBX1B1BBGBCCBCWBCPBEbbBBBCBBDBBfFFBGBCCBCWBCJBCEBEffBBBCBBQBBSIBCCBCoBBDRRGCBJCBZFBGRBEXBCIBCDDBFB7BvBBCBBNFB8BBBCCCBDBCXBCCCBIBCBBKDDBDBYDBhBgCgCBGBCjBBcEB0DqBBVRRBEBFDBEEEBIIBBBFMBNyDyDBnKBCDBDGBCCCBCBDoBBCDBDgBBCDBDGBCCCBCBDOBC4BBCDBDiCBmBPByDrTBDQBCZBGqCBHHBIRBOSBPRBPMBCCBQzBBpBkCkCBhBBC0BBIEBDhBBCGGBkCBLeByBdBDEBMrBBFZB3BWBK0BBxFuBBSHB3BdBOBBLrBBbjBBqBCBLdByDDBCFBCBBE7hB7hBBCB4-C3BBZWBKGBCGBCGBCGBCGBCGBCGBCGBoR2B2BF1CBJCCB4CBFGGBpBBC9CBSfBxBPBhQ-tGBhC0wUBC2jBBkCnBBJrIBFPBLBBjCyByBBkCBqFoDoDEGBCCBCDBCWBezBBPxBB-BFBECCBMMBaBLWBacBIuBBuBEBDIBLEBCoBBYCBCHBVPBCFBEEEBwBBCEEBDDBDBDCCZBBEKBIPPBEBDFBDFBKGBCGByEiBBej9KBNWBFwBBloItLBDpDBkCCCBIBCMBCEBCCCBCCBCCBqDBiBqLBT-BBD1BBpBLB1DEBCmEBqDJBCsBBDeBEFBDFBDFBDCBkBLBCZBCSBCBBCOBDNBjB6DBmMcBEwBBwBfBOTBCHBHlBBLdBDjBBFHBhEtCBjDnBBJzBB9CzBBN2JBKVBLHB5EFBDCCBqBBCBBEDDBVBLWBKeBiCSBCBBLVBLZBHZBnB3BBHBBhCQQBCBCCBCcBrBcBEcBkBHBCbBc1BBLVBLSBORBvDoCB4FjBBnBDBCxJxJBoBBHBBRCBCBB5BcBLJJBUBrBRBvBUBcWBN0BB6BBBDOOBrBBhBYBbjBBeDDJiBBENNBuBBPDBWCCkBRBCYBUBBgCGBCCCBCBCOBCJBIuBBnBHBDBBDVBCGBCBBCEBETTNEBfJBCDDClBBCaaCtBtBBzBBTDBVCBfvBBVBBC5F5FBtBBqBDBlBvBBV8B8BBpBBOoCoCBZBmBGB6FrBB0GHBDDDBGBCBBCXBQCC-CHBDmBBRCCdLLBmBBIWWMtBBUTTBnCBoGgBBgBIBCkBBSyByBBcBxDGBCBBClBBWaaBEBCBBCfBPYYBnBBCBBlISBQCCBLBChBB9DwCwCB4cBnHjGBtyCgDBQvhBBSFBa68DBGmSB61GdBj3B4RBIeBSuCBSdBTvBB0BUBGSB0NnBB2MqCBGwFwFB0mHBqBfBiDyDBuwIiJBQeeBBBDPPBCBJrMBloCqDBGMBEIBIJBxzI2P2PBrBBiBiKiKBcBTrBBlPaBmHdBDwGwGBdBCCBCBBCGBDEBKiHiHBFBCDBCBBCOBCkGB8pBDBCaBCBBCDDCJBCDBCCCHFFCECBBBCBBCDDCICBCCDDBCGBCDBCDBCCCBIBCQBGCBCEBCQBlqE-2pBBhB9oEBDt0FBDwpHBQtTBjtC9QBjvBq6EBGppIB", !1)),
		Lt: () => new H(U("lOGDnB2sH2sHBGBJHBJHBNQQwBAB", !1)),
		Lu: () => new H(U("hCZBmDWBCGBiB2BCDOCDuBCBECEBBCCCBCCBBBDDBCBBCCBEBBCBBCECBCCDCCBCCBBBCCCBEEIJDCMCDQCDDDCCBC4BCIBBCBBDCCBCBCGCiJCCEJJHCCBBBCCCBCCBPBCIBkBDDBBBEWCGDDCBBDyBBxBgBCK2BCBMCD+CCDlBBq6ClBBCGGzW1CB0kCHHBpBBDCBhK0ECKgDCKHBJFBLHBJHBJFBMGCJHBpCDBNDBNDBNEBMDBnIFFECBDCBDEEBDBHGCBCBDDBLBBG+B+B9zCvBBxBCCBBBDGCBCBCDDJCBCgDCJCCFuqeuqeCqBCUaCoEMCE8BCLECBICFCCDCCEUCBDBCEBCOCBCBCCCBQCZs5Vs5VBYBmmBnBBpEjBB9EKBCOBCGBCBBr3ByBB+EVB75CfBhsVfBhCYBoqZZBbZBbZBbCCBGDBDDBCBCHBbZBbBBCDBDHBCGBcBBCDBCEBCEEBFBcZBbZBbZBbZBbZBbZBfYBiBYBiBYBiBYBiBYBiB2pE2pEBgBB", !1)),
		M: () => new H(U("gYvDB0IGBoIsBBCCCBCCBCCpCKBxBUBRmDmDBFBDFBDBBCDBkBffBZB8CKB7BIBKZZBCBCIBCCBCEBsBCB8BIBrBXBCgBB3BCBCRBCGBLBBeCB5BCCBFBDBBDCBKLLBbbDCB5BCCBDBFBBDCBEffBEEMCB5BCCBGBCCBCCBVBBXFBCCB5BCCBFBDBBDCBICBLBBf8B8BBDBECBCDBKpBpBBDB4BCCBFBCCBCDBIBBMBBeCB5BCCBFBCCBCDBIBBMBBQNNBCB4BBBCGBCCBCDBKLLBeeBBBnCFFBEBCCCBGBTBB+BDDBFBNHBjDDDBHBMGBqCBBcECFBByBTBCBBGKBCjBBKlDlDBSBYDBFCBCCBDGBEDBOLBCLLBCBgWCBzdDBdCBeBBfBBhCfBKuBuBBBBC2D2DBjBjB3DLBFLB8GEB6BJBCcBDxBxBBsBBDLBVEBwBQBnBIBNCBfMB5BNBxBTB5ECBCUBFHHDCBnG-BBxWgBB--CCBuEhDhDBeBrRFBqDBB1udDBCJBhBBBxCBBxIEEFYYBDBF0C0CBzBzBBQBbRBOnBnBBGBaMBtBDBwBNBlBkCkCBMBNJJBuBuBBBBzBCCBBBDBBGBBCqBqBBDBGBBtHHBCBBx5TiXiXBOBRPBuejHjH2EEBn0BCBCBBGDBpBCBFmFmFB+R+RBCBiCEB+JBBuCFBnCKByBDB7DCB2BOBqBDDBLLBCBuBKBI+B+BBBBlBNBRBBtBNNBBBxBNBJDBCBB9CLBHDD+ELBWDB4BBBCGBDBBDCBKLLBDDBFBEEBkCIBCDDCDBCEBCPPBzCzCBQBYyCyCBSBsHGBDIBcBBzCQBrDMBmDOBhIOB2HFBCBBDDBCCCBuEuEBFBDGBEddBIBpBGBCDBJKKBJBvBPBnGHBoGHBCHBzCVBCNB7DFBECCBCCBFBCjCjCBDBCBBCEB8KDBKBBCxBxBBFBEEBYmnFmnFHOBpmLRBhuCEB8BGB5gBCCB1BBIDByCMMBslTslTBizEizEBsBBDWB-QEBEFBJHBDGBfDB1ECB89B2BBFxBBJPPXEBCOBxqBGBCQBDGBCBBCEBlDhFhFBFB4L+B+BBCB9PDB-HBB0HDDIBBG7O7OBFBuDGB29lYvHB", !1)),
		Mc: () => new H(U("joC4B4BDCBJDBCBBzBBB7BCBHBBDBBLsBsB7BCBjC7B7BBBBJCCB2B2BB7B7BCHHBDDBLLnDBBCBBECBCCBLqBqBBBB+BDB+BBB7BCCBDBDBBCBBKBBdPPB7B7BBBBGCBCCBLrBrBBsCsCBBBHHBTBBrKBBgCsFsFBFFHDDBaaBLLBBBDGBWBBDFBDLLBBB5zBffiEIIBGBCBB7KDBDCBFBBCFBhHBB7BCCKCCBJJBEByExBxBGCCBDBCBB+BffFBBD9B9BDCBCEEBxBxBBGBJBBsFWW35EBB0-dBBD5C5CBzBzBBOBvEBBwBxBxBBFFBDDBBBvDBBDBBZuBuBCuDuDDBBGuHuHBCCBCCBCC0gZCCgEuBuBBBBFBB0DZZB8B8BxBCBKBBO+C+CBBBEBBCrFrFBBBgBBB7BBBCDBDBBDCBKLLB1C1CBBBIDDCDBCBBCmDmDBBBJBBErDrDBBBHCCBCBDuHuHBBBHDBDyDyDBBBJBBCuDuDCBBHoDoDCBBFmImIBBBK4H4HBEBCBBFDDCvEvEBBBJDBF1C1CeBB-BqGqGECCoGPPrDIID2G2GBDBFBBC-K-KBNNxBBBJBBCpvQpvQBBBlxD2BBpDBB0rYBBHFB", !1)),
		Me: () => new H(U("okBBB1xF-wB-wBBCBCCBsshBCB", !1)),
		Mn: () => new H(U("gYvDB0IEBqIsBBCCCBCCBCCpCKBxBUBRmDmDBFBDFBDBBCDBkBffBZB8CKB7BIBKZZBCBCIBCCBCEBsBCB8BIBrBXBCfB4BCCFHBFEEBFBLBBe7B7BFDBJVVBbbDBB6BFFBFFBDDBBBEffBEEMBB6BFFBDBCBBFVVBXXBEBC7B7BDCCBCBJIIBMMBff+BNNzBEE4BCCBBBGCBCDBIBBMBBe7B7BDHHGBBVBBdBB6BBBFDBJVVBeepCIIBBBC7C7CDGBNHBjDDDBHBMGBqCBBcEC4BNBCEBCBBGKBCjBBKnDnDBCBCFBCBBDBBaBBFCBRDBODDBHHQgWgWBBBzdCBeBBfBBfBBhCBBCGBJDDBJBKuBuBBBBC2D2DBjBjB3DCBFBBKHHBBB8GBBD7B7BCGBCCCDHBHJBDxBxBBMBCeBDLBVDBxBCCBDBCGGpBIBNBBhBDBDBBCCB5BCCBEECCB7BHBDBB5ECBCMBCGBFHHEBBnG-BBxWMBFEEBKB--CCBuEhDhDBeBrRDBsDBB1udFFBIBhBBBxCBBxIEEFaaBGG4EBBbRBOnBnBBGBaKBvBCBxBDDBCBDBBoBkCkCBEBDBBDBBNJJwB0B0BCCBDBBGBBCrBrBBJJvHDDFx5Tx5TiXPBRPBuejHjH2EEBn0BCBCBBGDBpBCBFmFmFB+R+RBCBiCEB+JBBuCFBnCKByBDB8D3B3BBNBqBDDBLLBBByBDBDBBI+B+BBBBlBEBCHB-BNNB1B1BBHBLDBDgDgDBBBDCCBHHD+E+EEHBWBB6BBBEmBmBBFBEEBnCFBOECPBB2CHBDCBCYY1CFBCFFBCCBvHvHBCBHBBCBBcBB2CHBDCCBrDrDCDDBEBCmDmDCDDBCBCEBkIIBCBBhIBBCFFxEDBDBBFhBhBBIBpBFBDDBJKKBEBDCBvBMBCBBnGCCBBBCqGqGBFBCFBCzCzCBUBDGBCBBCBB7DFBECCBCCBFBCpCpCBEEC8K8KBMMB1B1BBDBGCCYmnFmnFHOBpmLLBECBhuCEB8BGB5gBgCgCBCByC5lT5lTBizEizEBsBBDWBhRCBSHBDGBfDB1ECB89B2BBFxBBJPPXEBCOBxqBGBCQBDGBCBBCEBlDhFhFBFB4L+B+BBCB9PDB-HBB0HDDIBBG7O7OBFBuDGB29lYvHB", !1)),
		N: () => new H(U("wBJB5DBBGDDBBBitBJBnEJBnGJB9MJB3DJBFFBtDJB3DJB3DJBDFBvDMB0DJBJGBoDJBpDGBISBuDJBhDJB3DJBnCTBtIJBnCJBwWTBybCBwHJBHJBXJBtJJBhEKBmFJBHJB3FJB3CJBnEJBHJB3gBEEBEBHJBnGyBBDEB3W7BBvCVB3TdBqrBqYqYaIBPCB4KDBrEJBfHBCOBhBJBoBOBh7cJB9FJBhKFB7EJBnBJBnGJBXJB3CJB3MJB34UJBuPsBBN4BBSBB2KaBlBDBeJJnEEBrGJBvdHBaGBoBIBsCEBXFBhFBBDPBDtBBhCIB1BBBfCBsCEBpDHBZHBqBGBrKFBxBJBHJB3IeB-EJBrBDBxDGBnEdBhEJB9BJBxEJBITB8HJB3KJB3DJB3LJBnDJBHTBtCLBlNSB+CJB3UJB3CcBkHJBnCJB3BJBnLJBnDUBshBuDBimPJBnpCJB3CJBnEJBCGBvQJBnIWB+KCB6nXJBnuBTBNTBtDYB2iBxBBhqCJBnNJB3PJB4HJBtWIBhEJB4Y6BBCCBCDBtCsBBCOBjeMBk3CJB", !1)),
		Nd: () => new H(U("wBJnxBJnEJnGJ9MJ3DJ3DJ3DJ3DJ3DJ3DJ3DJ3DJ3DJhDJ3DJnCJ3IJnCJn6BJnBJtJJhEJnFJHJ3FJ3CJnEJHJnuiBJnVJnBJnGJXJ3CJ3MJ34UJnsBJnkCJHJ9YJhEJ9BJxEJ3IJ3KJ3DJ3LJnDJHTtCJnNJnDJ3UJ3CJ3HJnCJ3BJnLJ3uQJnpCJ3CJnEJ3QJ37XJ12CxBhqCJnNJ3PJ4HJ2aJ30EJ", !0)),
		Nl: () => new H(U("u3FCBwzCiBBDDB-zDaaBHBPCBs1dJBxyW0BBtOJJnEEBrhIuDBm8SCB", !1)),
		No: () => new H(U("yFBBGDDBBB2pCFB5LFB5DCBmEGB6GGBSIByNJB2hBTB0jBJBhP20B20BEFBHJBnGPBqB3W3WB6BBvCVB3TdBqrB1kB1kBBCBrEJBfHBCOBhBJBoBOBxrdFBymWsBBiCDBSBB2KaBlBDB1pBHBaGBoBIBsCEBXFBhFBBDPBDtBBhCIB1BBBfCBsCEBpDHBZHBqBGBrKFBhLeB-EJBrBDBxDGBnETB8LTBmqBBBvNIBobSB0aUBn8SGB-YWBqhZTBNTBtDYBvqFIBid6BBCCBCDBtCsBBCOBjeMB", !1)),
		P: () => new H(U("hBCBCFBCDBLBBEBBbCBCccCkBkBGEELBBEEE-VJJzOFBqBBB0BCCDDDtBBBVBBCBBOCCBBBrCDBnDsBsBBMBqHCB3BOBgBmImIBLLtE5D5D6DnMnMNwLwL7CLLBpFpFBNBCmBmBBCBoCrCrCBDBFBBwDFBsFlTlTBHB4EuTuTtBBBvCCBoCBB+ECBCCBmBKB6JBB5GBBhEGBCFBhFBBLGBdCB9DDB8BEB-BBBhCHBM9Z9ZBWBJTBCMBCLBfBBPBB6TDBeBB+hBNBwCBBgBJB0MVBgCDBhBBB8XDBCBBxDwEwEBtBBCfBDLBkNCBFJBDLBRNNjD7C7CjgdBBuICBkDLL0DFB9LDB3CBBpBCBCyByBBwBwBiDMBRBB9DDB-DBBRBB6HzqUzqUBxGxGBIBXiBBCNBCFFCBB2ECBCFBCDBLBBEBBbCBCccCCCBFB7MCB9UxBxB-MoXoXoGgBgBxIIBnBxDxDBFBjCGB6CDByO-J-JjBlElEBDBtBDB+FGBuDBBCDB-DDBxBBBwCDBFOOCCB5CFBsDrJrJBCCBzDzDBDBLBBCpDpD7HWBqDCBdMBtCjEjEBBB9HpIpIBBB8E9C9CBGB0CCBCEB+CJB4GgDgDBDBrBBBmUBBrCMBwFxjBxjBBDB97CBB8zOBBmEiCiCBDBJpRpRBBBoJDBoK9lT9lTovHEB07C-a-aBAB", !1)),
		Pc: () => new H(U("-Cg-Hg-HBUU-u3BBBZCBwHAB", !1)),
		Pd: () => new H(U("tB9qB9qB0BiyDiyDmgBqgCqgCBEBiwDDDgBBBFdd-NUUwDxszBxszBBmBmBLqFqFhzD-J-J", !1)),
		Pe: () => new H(U("pB0B0BgB+1D+1DC-6B-6BqtC4B4BQ7T7TCff-hBMCxChBhBCGC1MUChCCCiBmhBmhBCECtBGCtNICEGCDBB-ozB6G6GeOCESSCCCrF0B0BgBGD", !1)),
		Pf: () => new H(U("7F+6H+6HEddpuDCCFDDQEE", !1)),
		Pi: () => new H(U("rFt7Ht7HDBBDaapuDCCFDDQEE", !1)),
		Po: () => new H(U("hBCBCCBDECBLLBEEBcclCGGPBBI-V-VJzOzOBEBqB3B3BDDDtBBBVBBCBBOCCBBBrCDBnDsBsBBMBqHCB3BOBgBmImIBLLtE5D5D6DnMnMNwLwL7CLLBpFpFBNBCxDxDrCEBFBBwDFBsFlTlTBHBmY9D9DBBBoCBB+ECBCCBmBFBCDB6JBB5GBBhEGBCFBhFBBLGBdCB9DDB8BEB-BBBhCHBMjajaBJJBGBJIBDDBDCBEKBCCCBIB7kDDBCBBxDwEwEBFFBBBDDDBHBCBBCDDBLLBDBCJBDDBCCCBLBDCBtNCB6B+F+FjgdBBuICBkDLL0DFB9LDB3CBBpBCBCyByBBwBwBiDMBRBB9DDB-DBBRBB6HlxUlxUBFBDXXVBBDDBECBCDBICBHCCB2E2EBBBCCBDECBLLBEEBcclBDDB7M7MBBB9UxBxB-MoXoXoGgBgBxIIBnBxDxDBFBjCGB6CDB0ZlElEBDBtBDB+FGBuDBBCDB-DDBxBBBwCDBFOOCCB5CFBsDrJrJBCCBzDzDBDBLBBCpDpD7HWBqDCBdMBtCjEjEBBB9HpIpIBBB8E9C9CBGB0CCBCEB+CJB4GgDgDBDBrBBBmUBBrCMBwFxjBxjBBDB97CBB8zOBBmEiCiCBDBJpRpRBBBoJDBoK9lT9lTovHEB07C-a-aBAB", !1)),
		Ps: () => new H(U("oBzBzBgB-1D-1DC-6B-6B-rCEEnB4B4BQ7T7TCff-hBMCxChBhBCGC1MUChCCCiBmhBmhBCECaTTCECtNICEGCDipzBipzB4GeeCMCESSCCCrFzBzBgBEEDAB", !1)),
		S: () => new H(U("kBHHRCBgBCCcCCkBEBCBBDCCBCBDEEfgBgBrODBNNBGGBCCCBPB2DPPBxDxDsErIrIBBB3DCBDDDBvGvGLUUB4H4HIBBpEqLqLBHHB2H2H-DjEjEBGBlEwGwGqBmGmGiGCBQCCBBBDFBVECmEHBCFBCBBGDBmGBBxXJB0WuLuLlL+E+EBgBBiLJBKIBhiBCCBBBMCBOCBOCBOBBmCOOoBCBOCBUhBB-BBBCDBCBBLCCBBBGFBCECFMMBFFBDBGDBC7B7BBFFB2LBFcBD+HBXKByCtCBXnTBtBwBBDeBLyMBX+BBFfBD1LBDpEBmHFBmLBBvBZBC4CBN1GBbPBFOOBNNWBBHBB8CBB0HBBFJBhBlBBKRRBdBMdBJQQBeBLmBBQ-JBhuG-BBx0V2BB6RWBKBBoDBB+EDBLDB+RCBiHPPB+9T+9TpEgBBuLPBhCBB3BHBtBDBjDCCBBBD7E7EHRRBBBgBCCcCCiEGBCGBOBB6JIB6BQBDCBCMBEwBwBBrBB7zBBBwSmWmWBiKiKBGBnjC2kC2kCBbBr6SDBG3qU3qUk7DvHBLCBEzNBHWBQQBgDzDB9B1HBLmBBD7BBGCBXBBIdBF8BBWhCBE7F7FB1CBrbaagBaagBaagBaagBaa9B-PB4BDBzBHBCNBCBBp2BwNwNttCEE+DiOiOBvIvIBqBBFjDBNOBDOBCOBCkBBYgFB5BcBOrBBFIBIBBPFB7E4eBEQBEMBE5GBHLBFQQBKBF3BBJJBHnBBJdBDLBFBBPIBoB3KBJNBDMBEKBE4BBCFFBOBDLBFJBIyEBC7CBLAB", !1)),
		Sc: () => new H(U("kB+D+DBCBqnB8D8DzPBBzPBBI2H2HoImSmS8sClmClmCBgBB37hBkuVkuVtD7E7E8GBBEBB3-HDB-4wBxtCxtC", !1)),
		Sk: () => new H(U("+CCCoCHHFEEqQDBNNBGGBCCCBPB2DPPBjoBjoB15FCCBBBMCBOCBOCBOBB9kEBBkzdWBKBBoDBBxePPBniUniUBPB8bCCjF4g9B4g9BBDB", !1)),
		Sm: () => new H(U("rBRRBBB+BCCuBFFmBgBgB-XwQwQBBB8xGOOoBCBOCBsEoBoBBDBHlClCBDBGBBFGDIgBgBBDDCgBgBBqIBhBBB7CffBXBpBFB2OKK3BHBwDxKxKBDBDeBLPBhIiEBX+BBFfBDhIBxBUBDFB9+zB5Z5ZCCBlFRRBBB+BCCkEHHBCBitDBBhrwBx+Bx+BagBgBagBgBagBgBagBgBat5Ft5FB-uC-uCBHB", !1)),
		So: () => new H(U("mFDDFCCyerIrIBgEgEBvGvGLUUB4H4HkQ2L2LjEFBClElEwGqBqBoMCBQCCBBBDFBVECmEHBCFBCBBGDBmGBBxXJB0WzWzW+EhBBiLJBKIBksBBBCDBCBBLCCBHHBEBCECFMMBPPCBBC7B7BBKKBDBDDBCBBCBBCGBCeBDBBCCCBdBtIHBFTBDGBDwCBCdBanBBHnCBXKByCtCBX2FBCIBC1BBJuDBC3HBtBrBBhC-HBhQvBBWBBHmBBDpEBmHFBmLBBvBZBC4CBN1GBbPBFOOBNNWBBHBBxKBBFJBhBlBBKRRBdBMdBJQQBeBLmBBQ-JBhuG-BBx0V2BBibDBLBBC+R+RBBBqqUPBuLPBhCBB3BHBuBCBlPEEFBBOBB6JIB6BQBDCBCMBEwBwBBrBB7zBBBwSpgBpgBBGBnjC2kC2kCBGBFQBr6SDBG3qU3qUk7DvHBLCBEzNBHWBQPBhDzDB9B1HBLmBBD7BBGCBXBBIdBF8BBWhCBE7F7FB1CBqlB-PB4BDBzBHBCNBCBBp2B96C96CiEyWyWBqBBFjDBNOBDOBCOBCkBBYgFB5BcBOrBBFIBIBBPFB7E6HBG4WBEQBEMBE5GBHLBFQQBKBF3BBJJBHnBBJdBDLBFBB-B3KBJNBDMBEKBE4BBCFFBOBDLBFJBIyEBC7CBLAB", !1)),
		Z: () => new H(U("gBgEgEgvFgsCgsCBJBeBBGwBwBh9DAB", !1)),
		Zl: () => new H(U("ohIA", !0)),
		Zp: () => new H(U("phIA", !0)),
		Zs: () => new H(U("gBgEgEgvFgsCgsCBJBlBwBwBh9DAB", !1)),
		ASCII_Hex_Digit: () => new H(U("wBJIFbF", !0)),
		Alphabetic: () => new H(U("hCZBHZBwBLLFGGBVBCeBCpOBFLBPEBICC3CeeBQBCBBDDBCHHCCBCCCBSBCyCBCqEBJlFBClBBDHHBnBBoBNBCCCBCCBCCJaBFDBeKBG3BBCGBPlDBCHBFHBFCBLCBDRRBuBBOkDBZgBBKBBFGGBWBDSBUYBIKBGXBCGBIJJBoBBLLBEGBHrCBCPBCCBFOBOSBCHBDBBDVBCGBCEEBCBEHBDBBDBBCJJFBBCEBNBBLFFBBBCFBFBBDVBCGBCBBCBBCBBFEBFBBDBBFIIBCBCSSBEBMCBCIBCCBCVBCGBCBBCEBEIBCCBCBBEQQBCBWDBFCBCHBDBBDVBCGBCBBCEBEHBDBBDBBKBBFBBCEBORRBCCBEBECBCDBEBBCCCBEEBEEBBBELBFEBECBCCBEHHpBMBCCBCWBCPBEHBCCBCCBJBBCCBCBBDDBdDBCHBCCBCWBCJBCEBEHBCCBCCBJBBGCBCDBOCBNMBCCBCoBBDHBCCBCCBCGGBCBIEBXFBCCBCRBEXBCIBCDDBFBJFBCCCBGBTBBO5BBGGBH0B0BBECBDBCXBCCCBRBCCBDEBCHHPDBhBgCgCBGBCjBBFSBFPBCjBBkC2BBCDDBDBR-BBLDBDlBBCGGDqBBCsKBCDBDGBCCCBCBDoBBCDBDgBBCDBDGBCCCBCBDOBC4BBCDBDiCBmBPBR1CBDFBErTBDQBCZBGqCBEKBITBMUBNTBNMBCCBCBBNzBBDSBPFFkC4CBIqBBGlCBLeBCLBFIBYdBDEBMrBBFZB3BbBF+BBDTBzBYYBMMBBByBzBBCOBCHB0BpBBDDBLrBBCKBP2BBXCBLjBBDKBGqBBDCBqBDBCFBCBBEGGB+FBUhBBM1IBDFBDlBBDFBDHBCGCBdBD0BBCGBCEEBBBCGBEDBDFBFMBGCBCGB1DOORMBmDFFDJBCEEBDBHGCBCBCKBDDBGEBFSSBnBBuZzBB34BkHBHDBEBBNlBBCGGD3BBIRRBVBKGBCGBCGBCGBCGBCGBCGBCGBCfBwB2O2OBBBaIBIEBDEBF1CBHCBC5CBCDBGqBBC9CBSfBxBPBhQ-tGBhCs0VBkCtBBDsIBEPBLBBVuBBGHBEwDBoBIBDmDBDxCBVUBCgBBZzBBNjCBCtBtBBEBECCBBBLgBBGiBBOcBEyBBCLBQRRBOBLEBC2BBKNBTWBEkCBCCCZCBDPBDDBMFBDFBDFBKGBCGBCqBBCNBH6DBWj9KBNWBFwBBloItLBDpDBnBGBNEBGLBCMBCEBCCCBCCBCCBqDBiBqLBT-BBD1BBpBLB1DEBCmEBlBZBHZBM4CBEFBDFBDFBDCBkBLBCZBCSBCBBCOBDNBjB6DBmC0BBsIcBEwBBwBfBOdBGqBBGdBDjBBFHBCEBrB9EBTjBBFjBBFnBBJzBBNKBCOBCGBCBBCKBCOBCGBCBBEzBBN2JBKVBLHBZFBCpBBCIBmCFBDCCBqBBCBBEDDBVBLWBKeBiCSBCBBLVBLZBHZBnB3BBHBBhCDBCBBGHBCCBCcBrBcBEcBkBHBCbBc1BBLVBLSBORBvDoCB4ByBBOyBBOnBBjBbBEGGBVB7HpBBCBBEBBRFBzBCBEcBLJJBUBrBRBvBUBcWBKlCBsBEBL4BBKOOBXBYyBBSDBJiBBEKKB+BBCDBKBBLCCkBRBChBBDHHBCB-BGBCCCBCBCOBCJBI4BBYDBCHBDBBDVBCGBCBBCEBEHBDBBDBBEHHGGBdJBCDDClBBCJBCDDCDBCBBECCtBhCBCCBCDBVCBfhCBDBBC5F5FB0BBDGBaFBjB+BBCEE8B1BBDoCoCBZBDNBWGB6F4BBoD-BBgBHBDDDBGBCBBCdBCBBDBBDDB+CHBDtBBDFBCCCBccBxBBDJBSnCBGTTBnCBoDHB5CgBBgBIBCsBBCGBCyByBBcBDVBCNBqCGBCBBCrBBECCBCCBBBCDDBZZBEBCBBCkBBCBBCDBCYYBqBBlIWBKQBCoBBECBwDwCwCB4cBnDuDBSjGBtyCgDBQvhBBSFBa68DBGmSB61GuBBy2B4RBIeBSuCBSdBTvBBRDBgBUBGSBxNsBB0G-BBhBYBDYBtBqCBF4BBIQBhCBBCNNBFBK1mHBqBfBiDyDB+vIDBCGBCBBCiJBQeeBBBDPPBCBJrMBloCqDBGMBEIBIJBFi7Fi7FBzCBCmCBCBBDDDBDDBCBCLBCCCBFBCgCBCDBDHBCGBCbBCDBCEBCEEBFBCzKBDYBCYBCeBCYBCeBCYBCeBCYBCeBCYBCHB15BeBHFB2GGBCQBDGBCBBCEBG9BBiBxDxDBrBBLGBRiKiKBcBTrBBlPbBlHdBDwGwGBdBCVBJBBhHGBCDBCBBCOBCkGB8BjCBEEE1lBDBCaBCBBCDDCJBCDBCCCHFFCECBBBCBBCDDCICBCCDDBCGBCDBCDBCCCBIBCQBGCBCEBCQB1TZBHZBHZB3zD-2pBBhB9oEBDt0FBDwpHBQtTBjtC9QBjvBq6EBGppIB", !1)),
		Dash: () => new H(U("tB9qB9qB0BiyDiyDmgBqgCqgCBEB+BoBoBQnMnMlgDDDgBBBFdd-NUUwDxszBxszBBmBmBLqFqFhzD-J-J", !1)),
		Emoji: () => new H(U("jBHHGJBwDFFu8HNN5GXX7CFBQBBwLBBNnFnFaKBFCBoGoHoHBLLK7B7BBCBCEBKGDBDDFDDCBBDIEBJJBBBGCCGLBMBBDCCBCCTDDBTTBEBCCCBEEBGGDBBFBBMBBGBBDGGBECBVVBGGBEBCDBDFFDDDBEBCDDCCCHEEHLLBQQDFFCFFBBBCMMBxBxBBBBKeP1LBBwOCBUBB0BFF7mBNN6SCCrrvDrGrGhFBBNBBPDDBIBsCZBCBBYVVDIBWBBvFhBBDvDBDBBCCBDyCBDCBCmIBC+BBMFBCXBIBBDHBNDDBCBDFFBOOBDDJBBKGGBBBNCBJCBDCCFHHEHHB0CBxBlCBGHBDDBEJBECCBEEDJBkHLBF8I8IBtBBCJBC4FBxDMBEKBE4BBCFFBOBDLBFJB", !1)),
		Emoji_Component: () => new H(U("jBHHGJB0+H2G2Gsp3B3+8B3+8BBYB8PEBxtBDBtzhY-CB", !1)),
		Emoji_Modifier: () => new H(U("7-8DE", !0)),
		Emoji_Modifier_Base: () => new H(U("9wJ8G8GRDB4jzD9B9BBBBDDDBBB2DBBDKBWSBEFFBBBCCBICCZqGqGBFFWFFBvFvFBBBEEB0CRRBBBKMMgSDDJHBHKKBIBDCB5B+B+BBCCBCCSCBCMBmHCBrBIB", !1)),
		Emoji_Presentation: () => new H(U("64IBBuGDBEDDqQBBWBBzBLBsBUUOJJBSSBGGBJJGWWIBBCFFDIIFBBdkBkBCFFBBBC+B+BBBBZPP8aBB0BFFvlxDrGrG-FDDBIBsCZBCZZVDDBDBCCBWBBvFgBBNIBClCBCVBNqBBFEBNQBEEEBlCBCCCB5FBD+BBODBCXBTbbBOO3C0CBxBlCBHEEBBBDDBEDBMBBIIBkHLBF8I8IBtBBCJBC4FBxDMBEKBE4BBCFFBOBDLBFJB", !1)),
		Extended_Pictographic: () => new H(U("pFFFu8HNN5GXX7CFBQBBwLBBNnFnFaKBFCBoGoHoHBLLK7B7BBCBCEBKGDBDDFDDCBBDIEBJJBBBGCCGLBMBBDCCBCCTDDBTTBEBCCCBEEBGGDBBFBBMBBGBBDGGBECBVVBGGBEBCDBDFFDDDBEBCDDCCCHEEHLLBQQDFFCFFBBBCMMBxBxBBBBKeP1LBBwOCBUBB0BFF7mBNN6SCCrrvDoBoBBCBlDLBQBBQPPBmBmBBIBxDBBNBBPDDBIBU3BBcOBLVVDIBCDBKWBH7FBDvDBDBBCCBDyCBDCBCDBG9HBC+BBMFBCXBIBBDHBNDDBCBDFFBOOBDDJBBKGGBBBNCBJCBDCCFHHEHHB0CBxBlCBGHBDQBECCBEBDMB7GlBBNDB5BHBLFBpBHBfBBNDBDNBKmBBNuBBCJBC4FB5CHBPxEBhI9fB", !1)),
		Hex_Digit: () => new H(U("wBJIFbFq1-BJIFbF", !0)),
		Lowercase: () => new H(U("hDZBwBLLFlBlBBWBCHBC2BCBQCBuBCDECBBBDCCDEEBFFDEEBBBDDDCCCDCCBCCDEECDDBDDBBBHGDCOCBSCBDDCEEC4BCBFBDDDBCCFICBjCBDiBBIBBfEBhDsBsBCEEDDBTccBhBBCBBECBCWCBDBCGDB0B0BBuBBCgBCK0BCDMCBgDCxBoBBo6CqBBCDB5XFBjkCIBC2D2DB+FBiC0ECBHBCgDCBHBJFBLHBJHBJFBLHBJHBJNBDHBJHBJHBJEBCBBHEEBBBCBBJDBDBBJHBLCBCBB6DOORMBuDEEBEEcKFDBBJDBFiBiBBOBFsasaBYBn6BvBBCEEBGCFCCBCCBGBEiDCBIICFFNlBBCGG0oesBCUaCBBBmEMCBBBC8BCBIBCCCDICFCCDCCBBBCSCGGGCMCFCCDOCWDBCCCBBB2ZqBBCNBHvCBh6TGBNEBqhBZBumBnBBpEjBB8EKBCOBCGBCBBkODDBBBCpBBCIBmoByBB+DVB75CfBhsVfB8BYBnqZZBbGBCRBbZBbDBCCCBFBCKBbZBbZBbZBbZBbZBbZBbZBbZBbbBdYBCFBbYBCFBbYBCFBbYBCFBbYBCFBC15B15BBIBCTBHFBmI9BB1lChBB", !1)),
		Math: () => new H(U("rBRRBBBgBeeCuBuBFmBmBgB5W5WBBBDbbBDDBBBwQCBuwGccBBBMEEOPPBCBWEBMEBiCMBFEEBFFBDBTFFDJBCDDBEBHEEBDDBCCBBBCFBENBClClCBWBCFBCBBFBBFfBCHHBPPBqIBJDBVBB7CffBZBCZZMGB+NBBNJBFFBFBBDBBEEBPCCDFBMHBGBB6BCCeDBKCBxK-BBhI-PBxBUBDFB9+zB4Z4ZBEBCjFjFRCBeCCeCCkEHHBCBitDBBhrwBwoBwoBBzCBCmCBCBBDDDBDDBCBCLBCCCBFBCgCBCDBDHBCGBCbBCDBCEBCEEBFBCzKBDjJBDxBBhwFDBCaBCBBCDDCJBCDBCCCHFFCECBBBCBBCDDCICBCCDDBCGBCDBCDBCCCBIBCQBGCBCEBCQB1BBB-uCIB", !1)),
		Quotation_Mark: () => new H(U("iBFFkEQQ96HHBaBBowDqOqOBCBOCBixzBDB+FFF7CBB", !1)),
		Terminal_Punctuation: () => new H(U("hBLLCMMBEE-ZJJiQ6B6BpCPPCCB1FsBsBBJBCsHsHB3B3BBEBCHBgBmImIB1nB1nBBtFtFFFB4JBB2YHBmY9D9DBBBoCBB+ECBEoBoBBCBDBB7JBBjLDBjFBBLBBCCBeCB8FEB-BBBldYYBKKBBBwlDCBzJOOFLLCBBEBBtNBB8ndBBuICBkHEB-LBB3CBBgD4E4EBBB0ECBgERRB6H6HnxUDDB6B6BBBBCDBqFLLCMMBEEiCDD7hBxBxBnkBoGoG3JBB5EFBlCFB6CDB5dEBtBDB+FGBxDDBgECBiEBBHRRB5C5CBDBtDrJrJB2D2DBBBNBBnLDBEOBqDBB6HCBmQCC8HBB4CBBFBB-MCBuBmUmUBrCrCBspBspBBDB6vRBBmEiCiCBBBLqRqRBoJoJBnwTnwTovHDB", !1)),
		Uppercase: () => new H(U("hCZBmDWBCGBiB2BCDOCDuBCBECEBBCCCBCCBBBDDBCBBCCBEBBCBBCECBCCDCCBCCBBBCCCBEEIJDCMCDQCDDDCCBC4BCIBBCBBDCCBCBCGCiJCCEJJHCCBBBCCCBCCBPBCIBkBDDBBBEWCGDDCBBDyBBxBgBCK2BCBMCD+CCDlBBq6ClBBCGGzW1CB0kCHHBpBBDCBhK0ECKgDCKHBJFBLHBJHBJFBMGCJHBpCDBNDBNDBNEBMDBnIFFECBDCBDEEBDBHGCBCBDDBLBBGbbBOBUzZzZBYBx5BvBBxBCCBBBDGCBCBCDDJCBCgDCJCCFuqeuqeCqBCUaCoEMCE8BCLECBICFCCDCCEUCBDBCEBCOCBCBCCCBQCZs5Vs5VBYBmmBnBBpEjBB9EKBCOBCGBCBBr3ByBB+EVB75CfBhsVfBhCYBoqZZBbZBbZBbCCBGDBDDBCBCHBbZBbBBCDBDHBCGBcBBCDBCEBCEEBFBcZBbZBbZBbZBbZBbZBfYBiBYBiBYBiBYBiBYBiB2pE2pEBgBBvgCZBHZBHZB", !1)),
		White_Space: () => new H(U("JEBTlDlDbgvFgvFgsCKBeBBGwBwBh9DAB", !1))
	});
	static get Upper() {
		return this.CATEGORIES.get("Lu");
	}
	static SCRIPTS = new gS({
		Adlam: () => new H(U("go6DrCFJFB", !0)),
		Ahom: () => new H(U("g4lCaDOFW", !0)),
		Anatolian_Hieroglyphs: () => new H(U("ggxCmS", !0)),
		Arabic: () => new H(U("gwBEBCFBCNBCCBCfBCJBMZBCrDBChBBxCvBBxHhBBGqCBCcBxy8BtPBDvEBhBPBxDEBCmEBk7DeBkCFBJIBiBFBh43BDBCaBCBBCDDCJBCDBCCCHFFCECBBBCBBCDDCICBCCDDBCGBCDBCDBCCCBIBCQBGCBCEBCQB1BBB", !1)),
		Armenian: () => new H(U("xpBlBDxBDCks9BE", !0)),
		Avestan: () => new H(U("g4iC1BEG", !0)),
		Balinese: () => new H(U("g4GsCCxB", !0)),
		Bamum: () => new H(U("g1pB3CpowB4R", !0)),
		Bassa_Vah: () => new H(U("w26CdDF", !0)),
		Batak: () => new H(U("g+GzBJD", !0)),
		Bengali: () => new H(U("gsCDBCHBDBBDVBCGBCEEBCBDIBDBBDDBJFFBCCBDBDYB", !1)),
		Beria_Erfe: () => new H(U("g17CYDY", !0)),
		Bhaiksuki: () => new H(U("ggnCICsBCNLc", !0)),
		Bopomofo: () => new H(U("qXB6wLqBxDf", !0)),
		Brahmi: () => new H(U("ggkCtCFjBKA", !0)),
		Braille: () => new H(U("ggK-H", !0)),
		Buginese: () => new H(U("gwGbDB", !0)),
		Buhid: () => new H(U("g6FT", !0)),
		Canadian_Aboriginal: () => new H(U("ggF-TxRlC7tgCP", !0)),
		Carian: () => new H(U("g1gCwB", !0)),
		Caucasian_Albanian: () => new H(U("wphCzBMA", !0)),
		Chakma: () => new H(U("gokC0BCR", !0)),
		Cham: () => new H(U("gwqB2BKNDJDD", !0)),
		Cherokee: () => new H(U("g9E1CDFz7lBvC", !0)),
		Chorasmian: () => new H(U("w9jCb", !0)),
		Common: () => new H(U("AgCBbFBbuBBCOBCEBYgBgBiOmBBGEBDTB1DKKHCC+THHPEEhB9E9ElQiEiEB6mB6mB2MDBjJwvBwvBBBBoCBBsGBBCumBumBOIIBCBCFBCCBDmYmYBKBD2CBCKBEKBCOBShBB-BlBBCCBDFBCaBCQBqBCBF5UBXKBW-cBhIzTBDpEBhQ9CBzMUBCCCBXBQHBFDB8CBBE7C7CB0E0EBOBhBlBBKxBxBB+BBgBwCBwB5C5CBmFBhuG-BBhoWhBBnDCBmFJB1HhFhFsMPPBzuUzuUBxGxGBIBXiBBCSBCDB0ECCBeBbFBbKBLuBuBBhChCBFBCGBLEBjICBFsBBEIBxCMB0BsBBlHaBltuBDB96D8HBEzNBHWBQQBgDzDB9B1HBLmBBD9BBEQBJBBIdBF8BB2GTBNTBN2CBKYBoE0CBCmCBCBBDDDBDDBCBCLBCCCBFBCgCBCDBDHBCGBCbBCDBCEBCEEBFBCzKBDjJBDxBByjFjCBtC8BBjWrBBFjDBNOBDOBCOBCkBBLtFB5BZBCBBOrBBFIBIBBPFB7E4eBEQBEMBE5GBHLBFQQBKBF3BBJJBHnBBJdBDLBFBBPIBoB3KBJNBDMBEKBE4BBCFFBOBDLBFJBIyEBCmDBnghYffB+CB", !1)),
		Coptic: () => new H(U("ifNxkKzDGG", !0)),
		Cuneiform: () => new H(U("ggoC5cnDuDCEMjG", !0)),
		Cypriot: () => new H(U("ggiCFBDCCBqBBCBBEDD", !1)),
		Cypro_Minoan: () => new H(U("w8rCiD", !0)),
		Cyrillic: () => new H(U("ggBkEBDoFBx6FKBhFtCtCojEfBhie-CBv8VBBhw4B9BBiBAB", !1)),
		Deseret: () => new H(U("gghCvC", !0)),
		Devanagari: () => new H(U("goCwCFODZh7nBfhwcJ", !0)),
		Dives_Akuru: () => new H(U("gomCGBDDDBGBCBBCdBCBBDLBKJB", !1)),
		Dogra: () => new H(U("ggmC7B", !0)),
		Duployan: () => new H(U("ggvDqDGMEIIJDD", !0)),
		Egyptian_Hieroglyphs: () => new H(U("ggsC1iBL68D", !0)),
		Elbasan: () => new H(U("gohCnB", !0)),
		Elymaic: () => new H(U("g-jCW", !0)),
		Ethiopic: () => new H(U("gwEoCBCDBDGBCCCBCBDoBBCDBDgBBCDBDGBCCCBCBDOBC4BBCDBDiCBDfBEZBnvGWBKGBCGBCGBCGBCGBCGBCGBCGBjpfFBDFBDFBKGBCGBylvCGBCDBCBBCOB", !1)),
		Garay: () => new H(U("gqjClBEcJB", !0)),
		Georgian: () => new H(U("glElBBCGGDqBBCDBx8CqBBDCBhiElBBCGG", !1)),
		Glagolitic: () => new H(U("ggL-Ch9sDGCQDGCBCE", !0)),
		Gothic: () => new H(U("w5gCa", !0)),
		Grantha: () => new H(U("g4kCDBCHBDBBDVBCGBCBBCEBDIBDBBDCBDHHGGBDGBEEB", !1)),
		Greek: () => new H(U("wbDBCCBDDBCFFCCCBBBCCCBSBC+BBPPBnpGEBzBEBFEB1ChKhKBUBDFBDlBBDFBDHBCGCBdBD0BBCOBCNBDFBCSBDCBCIBoJ-xiB-xiB7uVuCBSgj0Bgj0BBkCB", !1)),
		Gujarati: () => new H(U("h0CCBCIBCCBCVBCGBCBBCEBDJBCCBCCBDQQBCBDLBIGB", !1)),
		Gunjala_Gondi: () => new H(U("grnCFCBCkBCBCFIJ", !0)),
		Gurmukhi: () => new H(U("hwCCBCFBFBBDVBCGBCBBCBBCBBDCCBDBFBBDCBEIIBCBCIIBPB", !1)),
		Gurung_Khema: () => new H(U("go4C5B", !0)),
		Han: () => new H(U("g0LZBC4CBN1GBwBCCaIBPDBle-tGBhC-vUBhoWtLBDpDBpodBBNGBqgkB-2pBBhB9oEBDt0FBDwpHBQtTBjtC9QBjvBq6EBGppIB", !1)),
		Hangul: () => new H(U("goE-HvxHBiI9CyDeiCei3dckUj9KNWFwBl9JeEFDFDFDC", !0)),
		Hanifi_Rohingya: () => new H(U("gojCnBJJ", !0)),
		Hanunoo: () => new H(U("g5FU", !0)),
		Hatran: () => new H(U("gniCSCBGE", !0)),
		Hebrew: () => new H(U("xsB2BBJaBFFBpp9BZBCEBCCCBCCBCCBIB", !1)),
		Hiragana: () => new H(U("hiM1CBHCBi7-C+IBTeeBBBulQAB", !1)),
		Imperial_Aramaic: () => new H(U("giiCVCI", !0)),
		Inherited: () => new H(U("gYvDB2IBBlOKBbhXhXBCB8qEtBBDLBlPCBCMBCGBFHHEBBnG-BBtQBBjGgBB65DDBsDBBmrzBPBRNBwejHjH7iEl+uBl+uBBsBBDWBhRCBSHBDGBfDBz6rYvHB", !1)),
		Inscriptional_Pahlavi: () => new H(U("g7iCSGH", !0)),
		Inscriptional_Parthian: () => new H(U("g6iCVDH", !0)),
		Javanese: () => new H(U("gsqBtCDJFB", !0)),
		Kaithi: () => new H(U("gkkCiCLA", !0)),
		Kannada: () => new H(U("gkDMCCCWCJCEDICCCDIBGCCDDJCC", !0)),
		Katakana: () => new H(U("hlM5CBDCBxHPBxGuBBC3CBvgzBJBCsBBzisBDBCGBCBBCgJgJBBBzBPPBCB", !1)),
		Kawi: () => new H(U("g4nCQCoBEc", !0)),
		Kayah_Li: () => new H(U("goqBtBCA", !0)),
		Kharoshthi: () => new H(U("gwiCDCBGHCCCcDCFJII", !0)),
		Khitan_Small_Script: () => new H(U("k-7C84G84GB0OBqBAB", !1)),
		Khmer: () => new H(U("g8F9CDJHJnPf", !0)),
		Khojki: () => new H(U("gwkCRCuB", !0)),
		Khudawadi: () => new H(U("w1kC6BGJ", !0)),
		Kirat_Rai: () => new H(U("gq7C5B", !0)),
		Lao: () => new H(U("h0DBBCCCBDBCXBCCCBVBDEBCCCBFBCJBDDB", !1)),
		Latin: () => new H(U("hCZBHZBwBQQGWBCeBCgOBoBEB8wGlBBHwBBGDBGMBClCBiC-HByLOORMBuEBBHccSoBB42CfBj1elDBExCBVOBxZqBBCIBCDB38TGB7gBZBHZBmhCFBCpBBCIBm61BeBHFB", !1)),
		Lepcha: () => new H(U("ggH3BEOEC", !0)),
		Limbu: () => new H(U("goGeBCLBFLBFEEBKB", !1)),
		Linear_A: () => new H(U("gwhC2JKVLH", !0)),
		Linear_B: () => new H(U("gggCLCZCSCBCODNjB6D", !0)),
		Lisu: () => new H(U("wmpBvBx1eA", !0)),
		Lycian: () => new H(U("g0gCc", !0)),
		Lydian: () => new H(U("gpiCZGA", !0)),
		Mahajani: () => new H(U("wqkCmB", !0)),
		Makasar: () => new H(U("g3nCY", !0)),
		Malayalam: () => new H(U("goDMCCCyBCCCFFPDZ", !0)),
		Mandaic: () => new H(U("giCbDA", !0)),
		Manichaean: () => new H(U("g2iCmBFL", !0)),
		Marchen: () => new H(U("wjnCfDVCN", !0)),
		Masaram_Gondi: () => new H(U("gonCGBCBBCrBBECCBCCBHBJJB", !1)),
		Medefaidrin: () => new H(U("gy7C6C", !0)),
		Meetei_Mayek: () => new H(U("g3qBWqGtBDJ", !0)),
		Mende_Kikakui: () => new H(U("gg6DkGDP", !0)),
		Meroitic_Cursive: () => new H(U("gtiCXFTDtB", !0)),
		Meroitic_Hieroglyphs: () => new H(U("gsiCf", !0)),
		Miao: () => new H(U("g47CqCF4BIQ", !0)),
		Modi: () => new H(U("gwlCkCMJ", !0)),
		Mongolian: () => new H(U("ggGBBDCCBSBH4CBIqBB2t-BMB", !1)),
		Mro: () => new H(U("gy6CeCJFB", !0)),
		Multani: () => new H(U("g0kCGBCCCBCBCOBCKB", !1)),
		Myanmar: () => new H(U("ggE-EhqmBeiDfxibT", !0)),
		Nabataean: () => new H(U("gkiCeJI", !0)),
		Nag_Mundari: () => new H(U("wm5DpB", !0)),
		Nandinagari: () => new H(U("gtmCHDtBDK", !0)),
		New_Tai_Lue: () => new H(U("gsGrBFZHKEB", !0)),
		Newa: () => new H(U("gglC7CCE", !0)),
		Nko: () => new H(U("g+B6BDC", !0)),
		Nushu: () => new H(U("h-7CvsQvsQBqMB", !1)),
		Nyiakeng_Puachue_Hmong: () => new H(U("go4DsBENDJFB", !0)),
		Ogham: () => new H(U("g0Fc", !0)),
		Ol_Chiki: () => new H(U("wiHvB", !0)),
		Ol_Onal: () => new H(U("wu5DqBFA", !0)),
		Old_Hungarian: () => new H(U("gkjCyBOyBIF", !0)),
		Old_Italic: () => new H(U("g4gCjBKC", !0)),
		Old_North_Arabian: () => new H(U("g0iCf", !0)),
		Old_Permic: () => new H(U("w6gCqB", !0)),
		Old_Persian: () => new H(U("g9gCjBFN", !0)),
		Old_Sogdian: () => new H(U("g4jCnB", !0)),
		Old_South_Arabian: () => new H(U("gziCf", !0)),
		Old_Turkic: () => new H(U("ggjCoC", !0)),
		Old_Uyghur: () => new H(U("w7jCZ", !0)),
		Oriya: () => new H(U("h4CCCHDBDVCGCBCEDIDBDCICFBCEDR", !0)),
		Osage: () => new H(U("wlhCjBFjB", !0)),
		Osmanya: () => new H(U("gkhCdDJ", !0)),
		Pahawh_Hmong: () => new H(U("g46ClCLJCGCUGS", !0)),
		Palmyrene: () => new H(U("gjiCf", !0)),
		Pau_Cin_Hau: () => new H(U("g2mC4B", !0)),
		Phags_Pa: () => new H(U("giqB3B", !0)),
		Phoenician: () => new H(U("goiCbEA", !0)),
		Psalter_Pahlavi: () => new H(U("g8iCRIDNG", !0)),
		Rejang: () => new H(U("wpqBjBMA", !0)),
		Runic: () => new H(U("g1FqCEK", !0)),
		Samaritan: () => new H(U("ggCtBDO", !0)),
		Saurashtra: () => new H(U("gkqBlCJL", !0)),
		Sharada: () => new H(U("gskC-ChsCH", !0)),
		Shavian: () => new H(U("wihCvB", !0)),
		Siddham: () => new H(U("gslC1BDlB", !0)),
		Sidetic: () => new H(U("gqiCZ", !0)),
		SignWriting: () => new H(U("gg2DrUQECO", !0)),
		Sinhala: () => new H(U("hsDCBCRBEXBCIBCDDBFBEFFBEBCCCBGBHJBDCBt-gCTB", !1)),
		Sogdian: () => new H(U("w5jCpB", !0)),
		Sora_Sompeng: () => new H(U("wmkCYIJ", !0)),
		Soyombo: () => new H(U("wymCyC", !0)),
		Sundanese: () => new H(U("g8G-BhIH", !0)),
		Sunuwar: () => new H(U("g+mChBPJ", !0)),
		Syloti_Nagri: () => new H(U("ggqBsB", !0)),
		Syriac: () => new H(U("g4BNC7BDCxIK", !0)),
		Tagalog: () => new H(U("g4FVKA", !0)),
		Tagbanwa: () => new H(U("g7FMCCCB", !0)),
		Tai_Le: () => new H(U("wqGdDE", !0)),
		Tai_Tham: () => new H(U("gxG+BCcDKHJHN", !0)),
		Tai_Viet: () => new H(U("g0qBiCZE", !0)),
		Tai_Yo: () => new H(U("g25DeCVJB", !0)),
		Takri: () => new H(U("g0lC5BHJ", !0)),
		Tamil: () => new H(U("i8CBBCFBECBCDBEBBCCCBEEBEEBBBELBFEBECBCDBDHHPUBm+kCxBBOAB", !1)),
		Tangsa: () => new H(U("wz6CuCCJ", !0)),
		Tangut: () => new H(U("g-7CgBgBB+3GBhQeBiDyDB", !1)),
		Telugu: () => new H(U("ggDMCCCWCPDICCCDIBCCCBDDDJII", !0)),
		Thaana: () => new H(U("g8BxB", !0)),
		Thai: () => new H(U("hwD5BGb", !0)),
		Tibetan: () => new H(U("g4DnCCjBFmBCjBCOCGFB", !0)),
		Tifinagh: () => new H(U("wpL3BIBPA", !0)),
		Tirhuta: () => new H(U("gklCnCJJ", !0)),
		Todhri: () => new H(U("guhCzB", !0)),
		Tolong_Siki: () => new H(U("wtnCrBFJ", !0)),
		Toto: () => new H(U("w04De", !0)),
		Tulu_Tigalari: () => new H(U("g8kCJBCDDClBBCJBCDDCDBCJBCBBJBB", !1)),
		Ugaritic: () => new H(U("g8gCdCA", !0)),
		Unknown: () => new H(U("4bBBHDBICCVuMuMnBBBzBBBE4B4BBGBcDBHKBvI9B9BBmDmDBMB8BBByBBBQddBCCMEBjBEBuHJJBDDBXXICCBBBFBBKBBDBBFHBCDBDGGBaaBEEHDBDBBXIIDGDBCCGDBDBBECBCGBFCCBFBSJBEKKEXXIDDGBBLIEBCCBNBFBBNGBIEEJBBDBBXIIDGGBKKBDDBEEBFBEDBDGGBTTBIBDHHBBBEFFBBBDCCDCBDCBECBNDBGCBEFFBCCBEBCNBWEBOEEYRRBKKEFFBFBDEEDBBFBBLGBXEEYLLGBBKEEFGBDEBEFFBLLELBOEE0BEEHDBRBBbEETCBZKKCBBICBCDBHCCJFBLBBELB7BDBekBBDCCGZZCYYBGGCIILBBFfBpClBlBBCBoBlBlBQOOBjBBnGCCBDBCBB6LFFBIICFFBqBqBFBBiBFFBIICFFBQQ6BFFBkCkCBhBhBBBBbFB3CBBHBB+UCB6CGBXIBZIBVLBOEEDLB-CBBLFBLFBbFB6CGBsBEBnCJBgBNNBCBNDBCCBrBBBGKBtBDBbFBMCB-BBBiCeeBMMBEBLFBPBBvBBBNTBuCnFnFBGB9BCBQCB-BEBsBBBMHBsBEB3QBBHBBnBBBHBBJGCgBBB2BQQPBBHUUBEEKmDmDNBBcOOBBBjBNBiBOBtEDB7UVBMUB14BBB-LEBuBCCBDBCBB5BGBDNBZIBI4BI-DhBBb6C6CBKB3GZBxC3C3CBoDoDBDBsB-C-C3CIBxBuzcuzcBBB4BIB9KTB5FHB+GTB9BCBLFB5BHBnCHBNFB1DKBfCBvCMMBCBiB4B4BBHBPBBLBBoDXBdJBHBBHBBHIBIII9BDB-DBBLFBl9KLBYDByBjoIBvLBBrDlBBILBGEBbGGCGDrUfBrBFB0BUUFDBGoEoEBCC-FCBHBBHBBHBBECBIIIBIBGBBNbbUDDQBBPhBB8DEBEDBuBCB5COOBBBCuBBvBhEBeCByBOBdDBlBIBfEBsBEBfmBmBBCBPpBB-EBBLFBlBDBlBDBpBHB1BKBNQQIDDMQQIDDBBB1BLB4JIBXJBJXBHrBrBKkCBHBBCtBtBDCBCBBYpCpCBGBKvBBUDDBDBiBCBcEBclBB5BDBVBBzBDDBDBJEEeBBEDBLGBKGBhCfBoBDBNIB3BCBeBBcEBbGBFLBIvCBqC2BB0BMB0BGBvBHBLFBnBCBeHBDvGBgBrBrBEBBDPBHHBKgBBvBHBrBVBblBBdTBYIBvCDBlBIBlCJBCBBaGBLFB2BTTBGBoBIBhDVVBJBTwBwBB8BBICCFQQMFB8BEBLFBFJJBDDBXXIDDGLLBDDBEEBCCBEBCEBIBBICBGKBLCCBCCnBLLCBBCFFLDDBGBDcB9CGGBcBpCHBLlFB3BBBnBhBBmCKBLFBOSB7BFBLFBVbBcBBQDBY4FB9BjDB0CLBJBBCBBJDDfDDBNNBHBLlCBJBBvBBBMaBpCHB0CMBqCGBL1CBJ3CBjBNBLFBKuBuBPJBeCBhBBBXPPBnCBIDDtBCBCDDKHBLFBHDDmBDDHGBLFBtBDBL1HBaGBSqBqBBBBe0CBCOBzBMB8clDBwDGGBJBlGryCBkDMB3iBJB88DEBoS41GB7Bl2BB6RGBgBLLBCByCLLBEBfBBHJBnCJBLIIWEBUvNB7BlGB8CEBaBBarBBsCDB6BGBS-BBGKBIIB3mHoBBhBgDB0D8vIBFIIDkJkJBNBCcBEBBCNBFHBtMjoCBsDEBOCBKGBLBBJ76DB+HCB1NFBYOBSOBvBBBYIB1D7BB3HJBoBBBjGUBnC5DBVLBVLB4CIBamEB2CoCoCDBBCBBDBBFNNCIIiCFFBJJIddFGGCCBI1K1KBlJlJB-V-VBNBGQQBuiBBgBFBH0GBISSBIIDGGBDB-BgBBCvDBuBCBPBBLDBD-JBgBQB7BEBCvOBrB1GBsBDBC-FBgBXXBGBD-GBIFFDQQmGBBRoBBtCDBLDBDwYBlCrCB+BhGBFccDCCBCCLFFCCCBEBCDBCECEDDCBBCICDCCBFFIKFCLLSEBEGGSzBBDtIBtBDBlDLBQBBQQQmBJBvF3BBeMBtBDBKGBDNBH5EB6eCBSCBOCB7GFBNDBCOBNDB5BHBLFBpBHBfBBNDBDNBKmBB5KHBPBBOCBMCB6BCCBCBRBBNDBLGB0EoDoDBjgBBh3pBfB-oEBBv0FBBypHOBvThtCB-QhvBBs6EEBrpIm8yVBCdBhD-DBxHvw-FB", !1)),
		Vai: () => new H(U("gopBrJ", !0)),
		Vithkuqi: () => new H(U("wrhCKCOCGCBCKCOCGCB", !0)),
		Wancho: () => new H(U("g24D5BGA", !0)),
		Warang_Citi: () => new H(U("glmCyCNA", !0)),
		Yezidi: () => new H(U("g0jCpBCCDB", !0)),
		Yi: () => new H(U("ggoBskBE2B", !0)),
		Zanabazar_Square: () => new H(U("gwmCnC", !0))
	});
	static FOLD_CATEGORIES = new gS({
		L: () => new H(U("laA", !0)),
		LC: () => new H(U("laA", !0)),
		Ll: () => new H(U("hCZBmDWBCGBiBuBCEECDOCDuBCBECEBBCCCBCCBBBDDBCBBCCBEBBCBBCECBCCDCCBCCBBBCCCBEEIBBCBBCBBCOCDQCDBBCCCBBBC4BCIBBCBBDCCBCBCGC3HrBrBCEEJHHCCBCCCBCCBPBCIBkBJJCUCGDDCBBDyBBxBgBCK2BCBMCD+CCDlBBq6ClBBCGGzW1CB0kCHHBpBBDCBhK0ECKgDCKHBJFBLHBJHBJFBMGCJHBZHBJHBJHBJEBMEBMDBNEBMEBqJEEBHHxC9zC9zCBuBBxBCCBBBDGCBCBCDDJCBCgDCJCCFuqeuqeCqBCUaCoEMCE8BCLECBICFCCDCCEUCBDBCEBCOCBCBCCCBQCZs5Vs5VBYBmmBnBBpEjBB9EKBCOBCGBCBBr3ByBB+EVB75CfBhsVfBhCYBoyehBB", !1)),
		Lt: () => new H(U("kOCCBCCBCClBCCtsHHBJHBJHBMQQwBAB", !1)),
		Lu: () => new H(U("hDZB7BqBqBBWBCHBCuBCEECDOCDsBCDECBBBDCCDEEGDDECBDDDCCCDFFDEECDDECCGBBCBBCBBCOCBSCDBBCEECkBCEQCJDDBCCFICBEBCBBCCCBEEBCCBCBCEBDCCBDDIDDCBBEFBGLLBnFnFsBCCEEEBBBvBDBCdBCBBECBCWCBDBCGD1BvBBCgBCK0BCDMCBgDCyBlBBq6CqBBDCB5XFBjkCIBCvHvHERRzD0ECGGGC8CCBHBJFBLHBJHBJFBMGCJHBJNBzBBBNSSBPPBEEpL2B2Bs1CvBBCEEBGCHDDLiDCJCCFNNBkBBCGG0oesBCUaCoEMCE8BCLCCDICFFFCBBDSCMOCFCCDOCb9a9advCBi8UZBumBnBBpEjBB8EKBCOBCGBCBBk4ByBB+DVB75CfBhsVfB8BYBvyehBB", !1)),
		M: () => new H(U("5cgBgBlgHAB", !1)),
		Mn: () => new H(U("5cgBgBlgHAB", !1)),
		Emoji: () => new H(U("8mJA", !0)),
		Extended_Pictographic: () => new H(U("8mJA", !0)),
		Lowercase: () => new H(U("hCZBmDWBCGBiBuBCEECDOCDuBCBECEBBCCCBCCBBBDDBCBBCCBEBBCBBCECBCCDCCBCCBBBCCCBEEIBBCBBCBBCOCDQCDBBCCCBBBC4BCIBBCBBDCCBCBCGCiJCCEJJHCCBBBCCCBCCBPBCIBkBJJCUCGDDCBBDyBBxBgBCK2BCBMCD+CCDlBBq6ClBBCGGzW1CB0kCHHBpBBDCBhK0ECKgDCKHBJFBLHBJHBJFBMGCJHBZHBJHBJHBJEBMEBMDBNEBMEBqJEEBHHuBPBUzZzZBYBx5BvBBxBCCBBBDGCBCBCDDJCBCgDCJCCFuqeuqeCqBCUaCoEMCE8BCLECBICFCCDCCEUCBDBCEBCOCBCBCCCBQCZs5Vs5VBYBmmBnBBpEjBB9EKBCOBCGBCBBr3ByBB+EVB75CfBhsVfBhCYBoyehBB", !1)),
		Math: () => new H(U("ycGDCHHFMMDDDCHHFAB", !1)),
		Uppercase: () => new H(U("hDZB7BqBqBBWBCHBCuBCEECDOCDsBCDECBBBDCCDEEGDDECBDDDCCCDFFDEECDDECCGBBCBBCBBCOCBSCDBBCEECkBCEQCJDDBCCFICBEBCBBCCCBEEBCCBCBCEBDCCBDDIDDCBBEFBGLLBnFnFsBCCEEEBBBvBDBCdBCBBECBCWCBDBCGD1BvBBCgBCK0BCDMCBgDCyBlBBq6CqBBDCB5XFBjkCIBCvHvHERRzD0ECGGGC8CCBHBJFBLHBJHBJFBMGCJHBJNBzBBBNSSBPPBEEpLiBiBBOBFsasaBYBn6BvBBCEEBGCHDDLiDCJCCFNNBkBBCGG0oesBCUaCoEMCE8BCLCCDICFFFCBBDSCMOCFCCDOCb9a9advCBi8UZBumBnBBpEjBB8EKBCOBCGBCBBk4ByBB+DVB75CfBhsVfB8BYBvyehBB", !1))
	});
	static FOLD_SCRIPT = new gS({
		Common: () => new H(U("8cgBgB", !1)),
		Greek: () => new H(U("1FwUwU", !1)),
		Inherited: () => new H(U("5cgBgBlgHAB", !1))
	});
}, W = class e {
	static MAX_RUNE = 1114111;
	static MAX_ASCII = 127;
	static MAX_LATIN1 = 255;
	static MAX_BMP = 65535;
	static MIN_FOLD = 65;
	static MAX_FOLD = 125251;
	static MIN_HIGH_SURROGATE = 55296;
	static MAX_HIGH_SURROGATE = 56319;
	static MIN_LOW_SURROGATE = 56320;
	static MAX_LOW_SURROGATE = 57343;
	static MIN_SUPPLEMENTARY_CODE_POINT = 65536;
	static is32(e, t) {
		let n = 0, r = e.length;
		for (; n < r;) {
			let i = n + Math.floor((r - n) / 2), a = e.getLo(i), o = e.getHi(i);
			if (a <= t && t <= o) {
				let n = e.getStride(i);
				return (t - a) % n === 0;
			}
			t < a ? r = i : n = i + 1;
		}
		return !1;
	}
	static is(t, n) {
		if (n <= e.MAX_LATIN1) {
			for (let e = 0; e < t.length; e++) {
				if (n > t.getHi(e)) continue;
				let r = t.getLo(e);
				if (n < r) return !1;
				let i = t.getStride(e);
				return (n - r) % i === 0;
			}
			return !1;
		}
		return t.length > 0 && n >= t.getLo(0) && e.is32(t, n);
	}
	static isUpper(t) {
		if (t <= e.MAX_LATIN1) {
			let e = String.fromCodePoint(t);
			return e.toUpperCase() === e && e.toLowerCase() !== e;
		}
		return e.is(_S.Upper, t);
	}
	static isPrint(t) {
		return t <= e.MAX_LATIN1 ? t >= 32 && t < e.MAX_ASCII || t >= 161 && t !== 173 : e.is(_S.Print, t);
	}
	static simpleFold(e) {
		if (_S.CASE_ORBIT.has(e)) return _S.CASE_ORBIT.get(e);
		let t = V.toLowerCase(e);
		return t === e ? V.toUpperCase(e) : t;
	}
	static equalsIgnoreCase(t, n) {
		if (t === n) return !0;
		if (t < 0 || n < 0) return !1;
		if (t <= e.MAX_ASCII && n <= e.MAX_ASCII) return 65 <= t && t <= 90 && (t |= 32), 65 <= n && n <= 90 && (n |= 32), t === n;
		for (let r = e.simpleFold(t); r !== t; r = e.simpleFold(r)) if (r === n) return !0;
		return !1;
	}
}, vS = 256, yS = new Uint8Array(vS);
for (let e = 0; e < vS; e++) yS[e] = +(97 <= e && e <= 122 || 65 <= e && e <= 90 || 48 <= e && e <= 57 || e === 95);
var bS = null, xS = null, G = class e {
	static METACHARACTERS = "\\.+*?()|[]{}^$";
	static EMPTY_BEGIN_LINE = 1;
	static EMPTY_END_LINE = 2;
	static EMPTY_BEGIN_TEXT = 4;
	static EMPTY_END_TEXT = 8;
	static EMPTY_WORD_BOUNDARY = 16;
	static EMPTY_NO_WORD_BOUNDARY = 32;
	static EMPTY_ALL = -1;
	static emptyInts() {
		return [];
	}
	static isByteArray(e) {
		return Array.isArray(e) || e instanceof Uint8Array;
	}
	static isalnum(e) {
		return V.CODES.get("0") <= e && e <= V.CODES.get("9") || V.CODES.get("a") <= e && e <= V.CODES.get("z") || V.CODES.get("A") <= e && e <= V.CODES.get("Z");
	}
	static unhex(e) {
		return V.CODES.get("0") <= e && e <= V.CODES.get("9") ? e - V.CODES.get("0") : V.CODES.get("a") <= e && e <= V.CODES.get("f") ? e - V.CODES.get("a") + 10 : V.CODES.get("A") <= e && e <= V.CODES.get("F") ? e - V.CODES.get("A") + 10 : -1;
	}
	static escapeRune(t) {
		let n = "";
		if (W.isPrint(t)) e.METACHARACTERS.indexOf(String.fromCodePoint(t)) >= 0 && (n += "\\"), n += String.fromCodePoint(t);
		else switch (t) {
			case V.CODES.get("\""):
				n += "\\\"";
				break;
			case V.CODES.get("\\"):
				n += "\\\\";
				break;
			case V.CODES.get("	"):
				n += "\\t";
				break;
			case V.CODES.get("\n"):
				n += "\\n";
				break;
			case V.CODES.get("\r"):
				n += "\\r";
				break;
			case V.CODES.get("\b"):
				n += "\\b";
				break;
			case V.CODES.get("\f"):
				n += "\\f";
				break;
			default: {
				let e = t.toString(16);
				t < 256 ? (n += "\\x", e.length === 1 && (n += "0"), n += e) : n += `\\x{${e}}`;
				break;
			}
		}
		return n;
	}
	static stringToRunes(e) {
		let t = String(e), n = [], r = 0;
		for (; r < t.length;) {
			let e = t.codePointAt(r);
			n.push(e), r += e > W.MAX_BMP ? 2 : 1;
		}
		return n;
	}
	static runeToString(e) {
		return String.fromCodePoint(e);
	}
	static isWordRune(e) {
		return e < vS && yS[e] === 1;
	}
	static emptyOpContext(t, n) {
		let r = 0;
		return t < 0 && (r |= e.EMPTY_BEGIN_TEXT | e.EMPTY_BEGIN_LINE), t === 10 && (r |= e.EMPTY_BEGIN_LINE), n < 0 && (r |= e.EMPTY_END_TEXT | e.EMPTY_END_LINE), n === 10 && (r |= e.EMPTY_END_LINE), e.isWordRune(t) === e.isWordRune(n) ? r |= e.EMPTY_NO_WORD_BOUNDARY : r |= e.EMPTY_WORD_BOUNDARY, r;
	}
	static quoteMeta(t) {
		return t.split("").map((t) => e.METACHARACTERS.indexOf(t) >= 0 ? `\\${t}` : t).join("");
	}
	static charCount(e) {
		return e > W.MAX_BMP ? 2 : 1;
	}
	static toArray(e) {
		let t = e.length, n = Array(t);
		for (let r = 0; r < t; r++) n[r] = e[r];
		return n;
	}
	static stringToUtf8ByteArray(e) {
		if (globalThis.TextEncoder) return bS ||= new TextEncoder(), bS.encode(e);
		{
			let t = [], n = 0;
			for (let r = 0; r < e.length; r++) {
				let i = e.charCodeAt(r);
				i < 128 ? t[n++] = i : i < 2048 ? (t[n++] = i >> 6 | 192, t[n++] = i & 63 | 128) : (i & 64512) === W.MIN_HIGH_SURROGATE && r + 1 < e.length && (e.charCodeAt(r + 1) & 64512) === W.MIN_LOW_SURROGATE ? (i = W.MIN_SUPPLEMENTARY_CODE_POINT + ((i & 1023) << 10) + (e.charCodeAt(++r) & 1023), t[n++] = i >> 18 | 240, t[n++] = i >> 12 & 63 | 128, t[n++] = i >> 6 & 63 | 128, t[n++] = i & 63 | 128) : (t[n++] = i >> 12 | 224, t[n++] = i >> 6 & 63 | 128, t[n++] = i & 63 | 128);
			}
			return t;
		}
	}
	static utf8ByteArrayToString(e) {
		if (globalThis.TextDecoder) {
			xS ||= new TextDecoder("utf-8");
			let t = e instanceof Uint8Array ? e : new Uint8Array(e);
			return xS.decode(t);
		}
		{
			let t = [], n = 0, r = 0;
			for (; n < e.length;) {
				let i = e[n++];
				if (i < 128) t[r++] = String.fromCharCode(i);
				else if (i > 191 && i < 224) {
					let a = e[n++];
					t[r++] = String.fromCharCode((i & 31) << 6 | a & 63);
				} else if (i > 239 && i < 365) {
					let a = e[n++], o = e[n++], s = e[n++], c = ((i & 7) << 18 | (a & 63) << 12 | (o & 63) << 6 | s & 63) - W.MIN_SUPPLEMENTARY_CODE_POINT;
					t[r++] = String.fromCharCode(W.MIN_HIGH_SURROGATE + (c >> 10)), t[r++] = String.fromCharCode(W.MIN_LOW_SURROGATE + (c & 1023));
				} else {
					let a = e[n++], o = e[n++];
					t[r++] = String.fromCharCode((i & 15) << 12 | (a & 63) << 6 | o & 63);
				}
			}
			return t.join("");
		}
	}
}, SS = (e = [], t = 0) => {
	let n = Object.create(null);
	for (let r = 0; r < e.length; r++) {
		let i = e[r], a = t + r;
		n[i] = a, n[a] = i;
	}
	return Object.freeze(n);
}, CS = class e {
	static Encoding = SS(["UTF_16", "UTF_8"]);
	getEncoding() {
		throw Error("not implemented");
	}
	asCharSequence() {
		throw Error("not implemented");
	}
	asBytes() {
		throw Error("not implemented");
	}
	length() {
		throw Error("not implemented");
	}
	isUTF8Encoding() {
		return this.getEncoding() === e.Encoding.UTF_8;
	}
	isUTF16Encoding() {
		return this.getEncoding() === e.Encoding.UTF_16;
	}
}, wS = class extends CS {
	constructor(e = null) {
		super(), this.bytes = e;
	}
	getEncoding() {
		return CS.Encoding.UTF_8;
	}
	asCharSequence() {
		return G.utf8ByteArrayToString(this.bytes);
	}
	asBytes() {
		return this.bytes;
	}
	length() {
		return this.bytes.length;
	}
}, TS = class extends CS {
	constructor(e = null) {
		super(), this.charSequence = e;
	}
	getEncoding() {
		return CS.Encoding.UTF_16;
	}
	asCharSequence() {
		return this.charSequence;
	}
	asBytes() {
		return G.stringToUtf8ByteArray(this.charSequence.toString());
	}
	length() {
		return this.charSequence.length;
	}
}, ES = class {
	static utf16(e) {
		return new TS(e);
	}
	static utf8(e) {
		return G.isByteArray(e) ? new wS(e) : new wS(G.stringToUtf8ByteArray(e));
	}
}, DS = class {
	static EOF() {
		return -8;
	}
	constructor() {
		this.end = 0;
	}
	canCheckPrefix() {
		return !0;
	}
	endPos() {
		return this.end;
	}
	hasString() {
		return !1;
	}
	hasAnyString() {
		return !1;
	}
	prefixLength() {
		return 0;
	}
}, OS = class extends DS {
	constructor(e, t = 0, n = e.length) {
		super(), this.bytes = e, this.start = t, this.end = n;
	}
	hasString(e, t) {
		let n = e.bytes;
		if (n.length === 0) return !0;
		let r = this.indexOf(this.bytes, n, this.start + t);
		return r !== -1 && r <= this.end - n.length;
	}
	hasAnyString(e, t) {
		return e.ac8 ? e.ac8.searchUTF8(this.bytes, this.start + t, this.end) : !1;
	}
	step(e) {
		if (e += this.start, e >= this.end) return DS.EOF();
		let t = this.bytes[e] & 255;
		if (t < 128) return t << 3 | 1;
		if (t >= 194 && t <= 223 && e + 1 < this.end) {
			let n = this.bytes[e + 1] & 255;
			return (n & 192) == 128 ? ((t & 31) << 6 | n & 63) << 3 | 2 : t << 3 | 1;
		}
		if (t >= 224 && t <= 239 && e + 2 < this.end) {
			let n = this.bytes[e + 1] & 255;
			if ((n & 192) != 128) return t << 3 | 1;
			let r = this.bytes[e + 2] & 255;
			return (r & 192) == 128 ? ((t & 15) << 12 | (n & 63) << 6 | r & 63) << 3 | 3 : t << 3 | 1;
		}
		if (t >= 240 && t <= 244 && e + 3 < this.end) {
			let n = this.bytes[e + 1] & 255;
			if ((n & 192) != 128) return t << 3 | 1;
			let r = this.bytes[e + 2] & 255;
			if ((r & 192) != 128) return t << 3 | 1;
			let i = this.bytes[e + 3] & 255;
			return (i & 192) == 128 ? ((t & 7) << 18 | (n & 63) << 12 | (r & 63) << 6 | i & 63) << 3 | 4 : t << 3 | 1;
		}
		return t << 3 | 1;
	}
	index(e, t) {
		t += this.start;
		let n = this.indexOf(this.bytes, e.prefixUTF8, t);
		return n < 0 ? n : n - t;
	}
	context(e) {
		e += this.start;
		let t = -1;
		if (e > this.start && e <= this.end) {
			let n = e - 1;
			if (t = this.bytes[n--], t >= 128) {
				let r = e - 4;
				for (r < this.start && (r = this.start); n >= r && (this.bytes[n] & 192) == 128;) n--;
				n < this.start && (n = this.start), t = this.step(n - this.start) >> 3;
			}
		}
		let n = e < this.end ? this.step(e - this.start) >> 3 : -1;
		return G.emptyOpContext(t, n);
	}
	indexOf(e, t, n = 0) {
		let r = t.length;
		if (r === 0) return n <= this.end ? n : -1;
		let i = t[0], a = this.end - r, o = typeof e.indexOf == "function", s = n;
		for (; s <= a;) {
			if (o) {
				if (s = e.indexOf(i, s), s === -1 || s > a) return -1;
			} else {
				for (; s <= a && e[s] !== i;) s++;
				if (s > a) return -1;
			}
			let n = !0;
			for (let i = 1; i < r; i++) if (e[s + i] !== t[i]) {
				n = !1;
				break;
			}
			if (n) return s;
			s++;
		}
		return -1;
	}
	prefixLength(e) {
		return e.prefixUTF8.length;
	}
}, kS = class extends DS {
	constructor(e, t = 0, n = e.length) {
		super(), this.charSequence = e, this.start = t, this.end = n;
	}
	hasString(e, t) {
		let n = this.charSequence.indexOf(e.str, this.start + t);
		return n !== -1 && n <= this.end - e.str.length;
	}
	hasAnyString(e, t) {
		return e.ac16 ? e.ac16.searchUTF16(this.charSequence, this.start + t, this.end) : !1;
	}
	step(e) {
		if (e += this.start, e >= this.end) return DS.EOF();
		let t = this.charSequence.charCodeAt(e);
		if (t < W.MIN_HIGH_SURROGATE || t > W.MAX_HIGH_SURROGATE || e + 1 >= this.end) return t << 3 | 1;
		let n = this.charSequence.charCodeAt(e + 1);
		return n >= W.MIN_LOW_SURROGATE && n <= W.MAX_LOW_SURROGATE ? (t - W.MIN_HIGH_SURROGATE) * 1024 + (n - W.MIN_LOW_SURROGATE) + W.MIN_SUPPLEMENTARY_CODE_POINT << 3 | 2 : t << 3 | 1;
	}
	index(e, t) {
		t += this.start;
		let n = this.charSequence.indexOf(e.prefix, t);
		return n < 0 || n > this.end - e.prefix.length ? -1 : n - t;
	}
	context(e) {
		e += this.start;
		let t = e > this.start && e <= this.end ? this.charSequence.charCodeAt(e - 1) : -1, n = e < this.end ? this.charSequence.charCodeAt(e) : -1;
		return G.emptyOpContext(t, n);
	}
	prefixLength(e) {
		return e.prefix.length;
	}
}, K = class {
	static fromUTF8(e, t = 0, n = e.length) {
		return new OS(e, t, n);
	}
	static fromUTF16(e, t = 0, n = e.length) {
		return new kS(e, t, n);
	}
}, AS = class extends Error {
	constructor(e) {
		super(e), this.name = "RE2JSException";
	}
}, q = class extends AS {
	constructor(e, t = null) {
		let n = `error parsing regexp: ${e}`;
		t && (n += `: \`${t}\``), super(n), this.name = "RE2JSSyntaxException", this.message = n, this.error = e, this.input = t;
	}
	getDescription() {
		return this.error;
	}
	getPattern() {
		return this.input;
	}
}, jS = class extends AS {
	constructor(e) {
		super(e), this.name = "RE2JSCompileException";
	}
}, MS = class extends AS {
	constructor(e) {
		super(e), this.name = "RE2JSGroupException";
	}
}, NS = class extends AS {
	constructor(e) {
		super(e), this.name = "RE2JSFlagsException";
	}
}, PS = class extends AS {
	constructor(e) {
		super(e), this.name = "RE2JSInternalException";
	}
}, FS = class e {
	static MAX_REPLACER_ARGS = 65535;
	static quoteReplacement(e, t = !1) {
		return t ? e.indexOf("\\") < 0 && e.indexOf("$") < 0 ? e : e.split("").map((e) => {
			let t = e.codePointAt(0);
			return t === V.CODES.get("\\") || t === V.CODES.get("$") ? `\\${e}` : e;
		}).join("") : e.indexOf("$") < 0 ? e : e.split("").map((e) => e.codePointAt(0) === V.CODES.get("$") ? "$$" : e).join("");
	}
	constructor(e, t) {
		if (e === null) throw Error("pattern is null");
		this.patternInput = e;
		let n = this.patternInput.re2();
		this.patternGroupCount = n.numberOfCapturingGroups(), this.groups = [], this.namedGroups = n.namedGroups, this.numberOfInstructions = n.numberOfInstructions(), t instanceof CS ? this.resetMatcherInput(t) : G.isByteArray(t) ? this.resetMatcherInput(ES.utf8(t)) : this.resetMatcherInput(ES.utf16(t));
	}
	pattern() {
		return this.patternInput;
	}
	reset() {
		return this.matcherInputLength = this.matcherInput.length(), this.appendPos = 0, this.hasMatch = !1, this.hasGroups = !1, this.anchorFlag = 0, this;
	}
	resetMatcherInput(e) {
		if (e === null) throw Error("input is null");
		return e instanceof CS || (e = G.isByteArray(e) ? ES.utf8(e) : ES.utf16(e)), this.matcherInput = e, this.reset(), this;
	}
	start(e = 0) {
		if (typeof e == "string") {
			let t = this.namedGroups[e];
			if (!Number.isFinite(t)) throw new MS(`group '${e}' not found`);
			e = t;
		}
		return this.loadGroup(e), this.groups[2 * e];
	}
	end(e = 0) {
		if (typeof e == "string") {
			let t = this.namedGroups[e];
			if (!Number.isFinite(t)) throw new MS(`group '${e}' not found`);
			e = t;
		}
		return this.loadGroup(e), this.groups[2 * e + 1];
	}
	programSize() {
		return this.numberOfInstructions;
	}
	group(e = 0) {
		if (typeof e == "string") {
			let t = this.namedGroups[e];
			if (!Number.isFinite(t)) throw new MS(`group '${e}' not found`);
			e = t;
		}
		let t = this.start(e), n = this.end(e);
		return t < 0 && n < 0 ? null : this.substring(t, n);
	}
	getNamedGroups() {
		if (!this.hasMatch) throw new MS("perhaps no match attempted");
		let e = Object.create(null);
		for (let t of Object.keys(this.namedGroups)) e[t] = this.group(t);
		return e;
	}
	groupCount() {
		return this.patternGroupCount;
	}
	loadGroup(e) {
		if (e < 0 || e > this.patternGroupCount) throw new MS(`Group index out of bounds: ${e}`);
		if (!this.hasMatch) throw new MS("perhaps no match attempted");
		if (e === 0 || this.hasGroups) return;
		let t = this.matcherInputLength, n = this.patternInput.re2().matchMachineInput(this.matcherInput, this.groups[0], t, this.anchorFlag, 1 + this.patternGroupCount);
		if (!n[0]) throw new MS("inconsistency in matching group data");
		this.groups = n[1], this.hasGroups = !0;
	}
	matches() {
		return this.genMatch(0, B.ANCHOR_BOTH);
	}
	lookingAt() {
		return this.genMatch(0, B.ANCHOR_START);
	}
	find(e = null) {
		if (e !== null) {
			if (e < 0 || e > this.matcherInputLength) throw new MS(`start index out of bounds: ${e}`);
			return this.reset(), this.genMatch(e, 0);
		}
		if (e = 0, this.hasMatch && (e = this.groups[1], this.groups[0] === this.groups[1])) {
			let t = (this.matcherInput.isUTF16Encoding() ? K.fromUTF16(this.matcherInput.asCharSequence(), 0, this.matcherInputLength) : K.fromUTF8(this.matcherInput.asBytes(), 0, this.matcherInputLength)).step(e);
			t < 0 ? e++ : e += t & 7;
		}
		return this.genMatch(e, B.UNANCHORED);
	}
	genMatch(e, t) {
		let n = this.patternInput.re2().matchMachineInput(this.matcherInput, e, this.matcherInputLength, t, 1);
		return n[0] ? (this.groups = n[1], this.hasMatch = !0, this.hasGroups = this.patternGroupCount === 0, this.anchorFlag = t, !0) : (this.hasMatch = !1, !1);
	}
	substring(e, t) {
		return this.matcherInput.isUTF8Encoding() ? G.utf8ByteArrayToString(this.matcherInput.asBytes().slice(e, t)) : this.matcherInput.asCharSequence().substring(e, t).toString();
	}
	inputLength() {
		return this.matcherInputLength;
	}
	appendReplacement(e, t = !1) {
		let n = "", r = this.start(), i = this.end();
		return this.appendPos < r && (n += this.substring(this.appendPos, r)), this.appendPos = i, n += t ? this.appendReplacementInternalJava(e) : this.appendReplacementInternalJs(e), n;
	}
	appendReplacementInternalJava(e) {
		let t = "", n = 0, r = e.length, i = 0;
		for (; i < r;) {
			let a = e.codePointAt(i);
			if (a === V.CODES.get("\\")) {
				if (n < i && (t += e.substring(n, i)), i++, i >= r) throw new MS("character to be escaped is missing");
				n = i, i++;
				continue;
			}
			if (a === V.CODES.get("$")) {
				if (n < i && (t += e.substring(n, i)), i + 1 >= r) throw new MS("Illegal group reference: group index is missing");
				let a = e.codePointAt(i + 1);
				if (V.CODES.get("0") <= a && a <= V.CODES.get("9")) {
					let o = a - V.CODES.get("0"), s = i + 2;
					for (; s < r; s++) {
						let t = e.codePointAt(s);
						if (t < V.CODES.get("0") || t > V.CODES.get("9") || o * 10 + t - V.CODES.get("0") > this.patternGroupCount) break;
						o = o * 10 + t - V.CODES.get("0");
					}
					if (o > this.patternGroupCount) throw new MS(`n > number of groups: ${o}`);
					let c = this.group(o);
					c !== null && (t += c), i = s, n = i;
				} else if (a === V.CODES.get("{")) {
					let a = i + 2;
					for (; a < r && e.codePointAt(a) !== V.CODES.get("}");) a++;
					if (a >= r) throw new MS("named capture group is missing trailing '}'");
					let o = e.substring(i + 2, a), s = this.group(o);
					s !== null && (t += s), i = a + 1, n = i;
				} else throw new MS("Illegal group reference");
				continue;
			}
			i++;
		}
		return n < r && (t += e.substring(n, r)), t;
	}
	appendReplacementInternalJs(e) {
		let t = "", n = 0, r = e.length;
		for (let i = 0; i < r - 1; i++) if (e.codePointAt(i) === V.CODES.get("$")) {
			let a = e.codePointAt(i + 1);
			if (V.CODES.get("$") === a) {
				n < i && (t += e.substring(n, i)), t += "$", i++, n = i + 1;
				continue;
			}
			if (V.CODES.get("&") === a) {
				n < i && (t += e.substring(n, i));
				let r = this.group(0);
				t += r === null ? "$&" : r, i++, n = i + 1;
				continue;
			}
			if (V.CODES.get("`") === a) {
				n < i && (t += e.substring(n, i)), t += this.substring(0, this.start(0)), i++, n = i + 1;
				continue;
			}
			if (V.CODES.get("'") === a) {
				n < i && (t += e.substring(n, i)), t += this.substring(this.end(0), this.matcherInputLength), i++, n = i + 1;
				continue;
			}
			if (V.CODES.get("1") <= a && a <= V.CODES.get("9")) {
				let o = a - V.CODES.get("0");
				for (n < i && (t += e.substring(n, i)), i += 2; i < r && (a = e.codePointAt(i), !(a < V.CODES.get("0") || a > V.CODES.get("9") || o * 10 + a - V.CODES.get("0") > this.patternGroupCount)); i++) o = o * 10 + a - V.CODES.get("0");
				if (o > this.patternGroupCount) {
					t += `$${o}`, n = i, i--;
					continue;
				}
				let s = this.group(o);
				s !== null && (t += s), n = i, i--;
				continue;
			}
			if (a === V.CODES.get("<")) {
				n < i && (t += e.substring(n, i)), i++;
				let r = i + 1;
				for (; r < e.length && e.codePointAt(r) !== V.CODES.get(">") && e.codePointAt(r) !== V.CODES.get(" ");) r++;
				if (r === e.length || e.codePointAt(r) !== V.CODES.get(">")) {
					t += e.substring(i - 1, r + 1), n = r + 1, i = r;
					continue;
				}
				let a = e.substring(i + 1, r);
				if (Object.prototype.hasOwnProperty.call(this.namedGroups, a)) {
					let e = this.group(a);
					e !== null && (t += e);
				} else t += `$<${a}>`;
				n = r + 1, i = r;
				continue;
			}
		}
		return n < r && (t += e.substring(n, r)), t;
	}
	appendTail() {
		return this.substring(this.appendPos, this.matcherInputLength);
	}
	replaceAll(e, t = !1) {
		return this.replace(e, !0, t);
	}
	replaceFirst(e, t = !1) {
		return this.replace(e, !1, t);
	}
	replace(t, n = !0, r = !1) {
		let i = "";
		this.reset();
		let a = typeof t == "function", o = Object.keys(this.namedGroups).length > 0, s = null;
		if (a) {
			if (this.groupCount() >= e.MAX_REPLACER_ARGS) throw new MS("Too many capture groups to safely invoke replacer function");
			s = this.matcherInput.isUTF8Encoding() ? this.matcherInput.asBytes() : this.matcherInput.asCharSequence();
		}
		for (; this.find() && (i += a ? this.appendReplacementFunc(t, o, s) : this.appendReplacement(t, r), n););
		return i += this.appendTail(), i;
	}
	appendReplacementFunc(e, t, n) {
		let r = "", i = this.start(), a = this.end();
		this.appendPos < i && (r += this.substring(this.appendPos, i)), this.appendPos = a;
		let o = this.buildReplacerArgs(i, t, n);
		return r += String(e(...o)), r;
	}
	buildReplacerArgs(e, t, n) {
		let r = [this.group(0)], i = this.groupCount();
		for (let e = 1; e <= i; e++) {
			let t = this.start(e);
			t < 0 ? r.push(void 0) : r.push(this.substring(t, this.end(e)));
		}
		if (r.push(e), r.push(n), t) {
			let e = this.getNamedGroups();
			for (let t in e) e[t] === null && (e[t] = void 0);
			r.push(e);
		}
		return r;
	}
}, J = class e {
	static ALT = 1;
	static ALT_MATCH = 2;
	static CAPTURE = 3;
	static EMPTY_WIDTH = 4;
	static FAIL = 5;
	static MATCH = 6;
	static NOP = 7;
	static RUNE = 8;
	static RUNE1 = 9;
	static RUNE_ANY = 10;
	static RUNE_ANY_NOT_NL = 11;
	static LB_WRITE = 12;
	static LB_CHECK = 13;
	static isRuneOp(t) {
		return e.RUNE <= t && t <= e.RUNE_ANY_NOT_NL;
	}
	static escapeRunes(e) {
		let t = "\"";
		for (let n of e) t += G.escapeRune(n);
		return t += "\"", t;
	}
	constructor(e) {
		this.op = e, this.out = 0, this.arg = 0, this.runes = [], this.next = null;
	}
	matchRune(e) {
		if (this.runes.length === 1) {
			let t = this.runes[0];
			return (this.arg & B.FOLD_CASE) === 0 ? e === t : W.equalsIgnoreCase(t, e);
		}
		let t = this.runes.length;
		if (t === 0) return !1;
		if (t === 2 || t === 4 || t === 6 || t === 8) {
			for (let n = 0; n < t; n += 2) {
				if (e < this.runes[n]) return !1;
				if (e <= this.runes[n + 1]) return !0;
			}
			return !1;
		}
		let n = 0, r = t >> 1;
		for (; r > 1;) {
			let t = r >> 1;
			n += this.runes[n + t << 1] <= e ? t : 0, r -= t;
		}
		n += +(this.runes[n << 1] <= e);
		let i = n - 1;
		return i >= 0 && e <= this.runes[i << 1 | 1];
	}
	matchRunePos(e) {
		if (this.runes.length === 1) {
			let t = this.runes[0];
			return (this.arg & B.FOLD_CASE) === 0 ? e === t ? 0 : -1 : W.equalsIgnoreCase(t, e) ? 0 : -1;
		}
		let t = this.runes.length;
		if (t === 0) return -1;
		if (t === 2 || t === 4 || t === 6 || t === 8) {
			for (let n = 0; n < t; n += 2) {
				if (e < this.runes[n]) return -1;
				if (e <= this.runes[n + 1]) return Math.floor(n / 2);
			}
			return -1;
		}
		let n = 0, r = t >> 1;
		for (; r > 1;) {
			let t = r >> 1;
			n += this.runes[n + t << 1] <= e ? t : 0, r -= t;
		}
		n += +(this.runes[n << 1] <= e);
		let i = n - 1;
		return i >= 0 && e <= this.runes[i << 1 | 1] ? i : -1;
	}
	toString() {
		switch (this.op) {
			case e.ALT: return `alt -> ${this.out}, ${this.arg}`;
			case e.ALT_MATCH: return `altmatch -> ${this.out}, ${this.arg}`;
			case e.CAPTURE: return `cap ${this.arg} -> ${this.out}`;
			case e.EMPTY_WIDTH: return `empty ${this.arg} -> ${this.out}`;
			case e.MATCH: return `match${this.arg === 0 ? "" : ` ${this.arg}`}`;
			case e.FAIL: return "fail";
			case e.NOP: return `nop -> ${this.out}`;
			case e.LB_WRITE: return `lbwrite ${this.arg} -> ${this.out}`;
			case e.LB_CHECK: return `lbcheck ${this.arg} -> ${this.out}`;
			case e.RUNE: return this.runes === null ? "rune <null>" : [
				"rune ",
				e.escapeRunes(this.runes),
				(this.arg & B.FOLD_CASE) === 0 ? "" : "/i",
				" -> ",
				this.out
			].join("");
			case e.RUNE1: return `rune1 ${e.escapeRunes(this.runes)} -> ${this.out}`;
			case e.RUNE_ANY: return `any -> ${this.out}`;
			case e.RUNE_ANY_NOT_NL: return `anynotnl -> ${this.out}`;
			default: throw Error("unhandled case in Inst.toString");
		}
	}
}, IS = class {
	constructor(e) {
		this.sparse = new Int32Array(e), this.densePcs = new Int32Array(e), this.denseCaps = null, this.size = 0, this.ncap = 0;
	}
	init(e) {
		this.ncap = e;
		let t = this.densePcs.length * e;
		(!this.denseCaps || this.denseCaps.length < t) && (this.denseCaps = new Int32Array(t));
	}
	contains(e) {
		let t = this.sparse[e];
		return t < this.size && this.densePcs[t] === e;
	}
	isEmpty() {
		return this.size === 0;
	}
	add(e) {
		let t = this.size++;
		return this.sparse[e] = t, this.densePcs[t] = e, t;
	}
	clear() {
		this.size = 0;
	}
	toString() {
		let e = "{";
		for (let t = 0; t < this.size; t++) t !== 0 && (e += ", "), e += this.densePcs[t];
		return e += "}", e;
	}
}, LS = class e {
	static fromRE2(t) {
		let n = new e();
		return n.prog = t.prog, n.re2 = t, n.q0 = new IS(n.prog.numInst()), n.q1 = new IS(n.prog.numInst()), n.matched = !1, n.matchcap = new Int32Array(n.prog.numCap < 2 ? 2 : n.prog.numCap), n.ncap = 0, n;
	}
	static fromMachine(t) {
		return e.fromRE2(t.re2);
	}
	constructor() {
		this.prog = null, this.re2 = null, this.q0 = null, this.q1 = null, this.matched = !1, this.matchcap = null, this.ncap = 0, this.lbTable = null;
	}
	init(e) {
		this.ncap = e, e > this.matchcap.length ? this.matchcap = new Int32Array(e).fill(-1) : this.matchcap.fill(-1), this.q0.init(e), this.q1.init(e), this.prog.numLb > 0 && ((!this.lbTable || this.lbTable.length < this.prog.numLb + 1) && (this.lbTable = new Int32Array(this.prog.numLb + 1)), this.lbTable.fill(-1));
	}
	submatches() {
		return this.ncap === 0 ? G.emptyInts() : G.toArray(this.matchcap.subarray(0, this.ncap));
	}
	match(e, t, n) {
		let r = this.re2.cond;
		if (r === G.EMPTY_ALL || (n === B.ANCHOR_START || n === B.ANCHOR_BOTH) && t !== 0) return !1;
		this.matched = !1, this.matchcap.fill(-1);
		let i = this.prog.numLb > 0 ? 0 : t, a = t, o = this.q0, s = this.q1, c = e.step(i), l = c >> 3, u = c & 7, d = -1, f = 0;
		c !== DS.EOF() && (c = e.step(i + u), d = c >> 3, f = c & 7);
		let p;
		for (p = i === 0 ? G.emptyOpContext(-1, l) : e.context(i);;) {
			if (o.isEmpty()) {
				if ((r & G.EMPTY_BEGIN_TEXT) !== 0 && i !== 0 || (n === B.ANCHOR_START || n === B.ANCHOR_BOTH) && i !== 0 || this.matched) break;
				if (this.prog.numLb === 0 && this.re2.prefix.length !== 0 && d !== this.re2.prefixRune && e.canCheckPrefix()) {
					let t = e.index(this.re2, i);
					if (t < 0) break;
					i += t, c = e.step(i), l = c >> 3, u = c & 7, c = e.step(i + u), d = c >> 3, f = c & 7, p = e.context(i);
				}
			}
			if (i === 0 && this.prog.numLb > 0) for (let e = 0; e < this.prog.lbStarts.length; e++) this.add(o, this.prog.lbStarts[e], i, this.matchcap, 0, p);
			!this.matched && (i === 0 || n === B.UNANCHORED) && i >= a && (this.ncap > 0 && (this.matchcap[0] = i), this.add(o, this.prog.start, i, this.matchcap, 0, p));
			let t = i + u;
			if (p = e.context(t), this.step(o, s, i, t, l, p, n, i === e.endPos()), u === 0 || this.ncap === 0 && this.matched) break;
			i += u, l = d, u = f, l !== -1 && (c = e.step(i + u), d = c >> 3, f = c & 7);
			let m = o;
			o = s, s = m;
		}
		return s.clear(), this.matched;
	}
	matchSet(e, t, n) {
		let r = this.re2.cond;
		if (r === G.EMPTY_ALL || (n === B.ANCHOR_START || n === B.ANCHOR_BOTH) && t !== 0) return [];
		let i = this.prog.numLb > 0 ? 0 : t, a = t, o = this.q0, s = this.q1, c = e.step(i), l = c >> 3, u = c & 7, d = -1, f = 0;
		c !== DS.EOF() && (c = e.step(i + u), d = c >> 3, f = c & 7);
		let p = i === 0 ? G.emptyOpContext(-1, l) : e.context(i), m = /* @__PURE__ */ new Set();
		for (; !(o.isEmpty() && ((r & G.EMPTY_BEGIN_TEXT) !== 0 && i !== 0 || (n === B.ANCHOR_START || n === B.ANCHOR_BOTH) && i !== 0));) {
			if (i === 0 && this.prog.numLb > 0) for (let e = 0; e < this.prog.lbStarts.length; e++) this.add(o, this.prog.lbStarts[e], i, this.matchcap, 0, p);
			(i === 0 || n === B.UNANCHORED) && i >= a && this.add(o, this.prog.start, i, this.matchcap, 0, p);
			let t = i + u;
			p = e.context(t);
			for (let r = 0; r < o.size; r++) {
				let a = o.densePcs[r], c = this.prog.inst[a], u = r * this.ncap, d = !1;
				switch (c.op) {
					case J.MATCH:
						if (n === B.ANCHOR_BOTH && i !== e.endPos()) break;
						m.add(c.arg);
						break;
					case J.RUNE:
						d = c.matchRune(l);
						break;
					case J.RUNE1:
						d = l === c.runes[0];
						break;
					case J.RUNE_ANY:
						d = !0;
						break;
					case J.RUNE_ANY_NOT_NL:
						d = l !== 10;
						break;
					default: continue;
				}
				d && this.add(s, c.out, t, o.denseCaps, u, p);
			}
			if (o.clear(), u === 0) break;
			i += u, l = d, u = f, l !== -1 && (c = e.step(i + u), d = c >> 3, f = c & 7);
			let r = o;
			o = s, s = r;
		}
		return s.clear(), Array.from(m).sort((e, t) => e - t);
	}
	step(e, t, n, r, i, a, o, s) {
		let c = this.re2.longest;
		for (let l = 0; l < e.size; l++) {
			let u = e.densePcs[l], d = l * this.ncap;
			if (c && this.matched && this.ncap > 0 && this.matchcap[0] < e.denseCaps[d]) continue;
			let f = this.prog.inst[u], p = !1;
			switch (f.op) {
				case J.MATCH:
					if (o === B.ANCHOR_BOTH && !s) break;
					if (this.ncap > 0 && (!c || !this.matched || this.matchcap[1] < n)) {
						e.denseCaps[d + 1] = n;
						for (let t = 0; t < this.ncap; t++) this.matchcap[t] = e.denseCaps[d + t];
					}
					c || (e.size = 0), this.matched = !0;
					break;
				case J.RUNE:
					p = f.matchRune(i);
					break;
				case J.RUNE1:
					p = i === f.runes[0];
					break;
				case J.RUNE_ANY:
					p = !0;
					break;
				case J.RUNE_ANY_NOT_NL:
					p = i !== 10;
					break;
				default: continue;
			}
			p && this.add(t, f.out, r, e.denseCaps, d, a);
		}
		e.clear();
	}
	add(e, t, n, r, i, a) {
		for (;;) {
			if (t === 0 || e.contains(t)) return;
			let o = e.add(t), s = this.prog.inst[t];
			switch (s.op) {
				case J.FAIL: return;
				case J.ALT:
				case J.ALT_MATCH:
					this.add(e, s.out, n, r, i, a), t = s.arg;
					continue;
				case J.EMPTY_WIDTH:
					if ((s.arg & ~a) === 0) {
						t = s.out;
						continue;
					}
					return;
				case J.NOP:
					t = s.out;
					continue;
				case J.CAPTURE:
					if (s.arg < this.ncap) {
						let t = r[i + s.arg];
						r[i + s.arg] = n, this.add(e, s.out, n, r, i, a), r[i + s.arg] = t;
						return;
					}
					t = s.out;
					continue;
				case J.LB_WRITE:
					this.lbTable[Math.abs(s.arg)] = n, t = s.out;
					continue;
				case J.LB_CHECK:
					if (s.arg > 0) {
						if (this.lbTable[s.arg] === n) {
							t = s.out;
							continue;
						}
					} else if (this.lbTable[-s.arg] !== n) {
						t = s.out;
						continue;
					}
					return;
				case J.MATCH:
				case J.RUNE:
				case J.RUNE1:
				case J.RUNE_ANY:
				case J.RUNE_ANY_NOT_NL:
					if (this.ncap > 0) {
						let t = o * this.ncap;
						for (let n = 0; n < this.ncap; n++) e.denseCaps[t + n] = r[i + n];
					}
					return;
				default: throw new PS("unhandled");
			}
		}
	}
}, RS = (e) => {
	let t = -2128831035;
	for (let n = 0; n < e.length; n++) t ^= e[n], t = Math.imul(t, 16777619);
	return t;
}, zS = (e, t) => {
	if (e.length !== t.length) return !1;
	for (let n = 0; n < e.length; n++) if (e[n] !== t[n]) return !1;
	return !0;
}, BS = class {
	constructor(e, t, n = []) {
		this.nfaStates = e, this.isMatch = t, this.matchIDs = n, this.nextLatin1 = Array(W.MAX_LATIN1 + 1).fill(null), this.nextLatin1Anchored = Array(W.MAX_LATIN1 + 1).fill(null), this.transKeys = [], this.transVals = [], this.lastSeen = 0;
	}
}, VS = class e {
	static MAX_CACHE_CLEARS = 5;
	static STATE_MEMORY_ESTIMATE = 838;
	constructor(t, n = 8388608) {
		this.prog = t, this.stateCache = /* @__PURE__ */ new Map(), this.stateCount = 0, this.startState = null, this.stateLimit = Math.max(1, Math.floor(n / e.STATE_MEMORY_ESTIMATE)), this.cacheClears = 0, this.failed = !1, this.clock = 0;
	}
	computeClosure(e) {
		let t = /* @__PURE__ */ new Set(), n = [...e], r = !1, i = [];
		for (; n.length > 0;) {
			let e = n.pop();
			if (t.has(e)) continue;
			t.add(e);
			let a = this.prog.getInst(e);
			switch (a.op) {
				case J.MATCH:
					r = !0, i.includes(a.arg) || i.push(a.arg);
					break;
				case J.ALT:
				case J.ALT_MATCH:
					n.push(a.out), n.push(a.arg);
					break;
				case J.NOP:
				case J.CAPTURE:
					n.push(a.out);
					break;
				case J.EMPTY_WIDTH:
				case J.LB_WRITE:
				case J.LB_CHECK: return null;
			}
		}
		let a = Int32Array.from(t).sort();
		return i.sort((e, t) => e - t), {
			pcs: a,
			isMatch: r,
			matchIDs: i
		};
	}
	getState(t) {
		let n = this.computeClosure(t);
		if (!n) return null;
		let r = n.pcs, i = RS(r), a = this.stateCache.get(i);
		if (a) for (let e = 0; e < a.length; e++) {
			let t = a[e];
			if (zS(t.nfaStates, r)) return t.lastSeen = ++this.clock, t;
		}
		else a = [], this.stateCache.set(i, a);
		if (this.failed) return null;
		if (this.stateCount >= this.stateLimit) {
			if (this.cacheClears++, this.cacheClears >= e.MAX_CACHE_CLEARS) return this.failed = !0, this.stateCache.clear(), this.stateCount = 0, this.startState = null, null;
			this.evictCache(), a = this.stateCache.get(i), a || (a = [], this.stateCache.set(i, a));
		}
		let o = new BS(r, n.isMatch, n.matchIDs);
		return o.lastSeen = ++this.clock, a.push(o), this.stateCount++, o;
	}
	evictCache() {
		let e = [];
		for (let t of this.stateCache.values()) for (let n = 0; n < t.length; n++) e.push(t[n]);
		e.sort((e, t) => e.lastSeen - t.lastSeen);
		let t = Math.max(1, Math.floor(this.stateLimit / 2)), n = e.length - t, r = e.slice(n), i = new Set(r);
		this.stateCache.clear(), this.stateCount = 0;
		for (let e = 0; e < r.length; e++) {
			let t = r[e];
			t.nextLatin1.fill(null), t.nextLatin1Anchored.fill(null), t.transKeys.length = 0, t.transVals.length = 0;
			let n = RS(t.nfaStates), i = this.stateCache.get(n);
			i || (i = [], this.stateCache.set(n, i)), i.push(t), this.stateCount++;
		}
		this.startState && !i.has(this.startState) && (this.startState = null);
	}
	step(e, t, n) {
		if (t <= W.MAX_LATIN1) {
			if (n === B.UNANCHORED) {
				let n = e.nextLatin1[t];
				if (n !== null) return n;
			} else {
				let n = e.nextLatin1Anchored[t];
				if (n !== null) return n;
			}
		} else {
			let r = t + (n === B.UNANCHORED ? 0 : W.MAX_RUNE + 1), i = e.transKeys, a = i.length;
			for (let t = 0; t < a; t++) if (i[t] === r) return e.transVals[t];
		}
		let r = [];
		for (let n = 0; n < e.nfaStates.length; n++) {
			let i = e.nfaStates[n], a = this.prog.getInst(i);
			J.isRuneOp(a.op) && a.matchRune(t) && r.push(a.out);
		}
		n === B.UNANCHORED && r.push(this.prog.start);
		let i = this.getState(r);
		if (t <= W.MAX_LATIN1) n === B.UNANCHORED ? e.nextLatin1[t] = i : e.nextLatin1Anchored[t] = i;
		else {
			let r = t + (n === B.UNANCHORED ? 0 : W.MAX_RUNE + 1);
			e.transKeys.push(r), e.transVals.push(i);
		}
		return i;
	}
	match(e, t, n) {
		if ((n === B.ANCHOR_START || n === B.ANCHOR_BOTH) && t !== 0) return !1;
		if (!this.startState && (this.startState = this.getState([this.prog.start]), !this.startState)) return null;
		let r = e.endPos(), i = this.startState;
		if (i.isMatch) {
			if (n === B.ANCHOR_BOTH) {
				if (t === r) return !0;
			} else return !0;
		}
		let a = t;
		for (; a < r;) {
			let t = e.step(a), o = t >> 3, s = t & 7;
			if (s === 0) break;
			if (i = n === B.UNANCHORED && o <= W.MAX_LATIN1 && i.nextLatin1[o] || this.step(i, o, n), i === null) return null;
			if (i.lastSeen = ++this.clock, i.isMatch) {
				if (n === B.ANCHOR_BOTH) {
					if (a + s === r) return !0;
				} else return !0;
			}
			if (i.nfaStates.length === 0 && n !== B.UNANCHORED) return !1;
			a += s;
		}
		return !1;
	}
	matchSet(e, t, n) {
		if ((n === B.ANCHOR_START || n === B.ANCHOR_BOTH) && t !== 0) return [];
		if (!this.startState && (this.startState = this.getState([this.prog.start]), !this.startState)) return null;
		let r = e.endPos(), i = this.startState, a = /* @__PURE__ */ new Set(), o = (e, t) => {
			e.isMatch && (n === B.ANCHOR_BOTH ? t === r && e.matchIDs.forEach((e) => a.add(e)) : e.matchIDs.forEach((e) => a.add(e)));
		};
		o(i, t);
		let s = t;
		for (; s < r;) {
			let t = e.step(s), r = t >> 3, a = t & 7;
			if (a === 0) break;
			if (i = n === B.UNANCHORED && r <= W.MAX_LATIN1 && i.nextLatin1[r] || this.step(i, r, n), i === null) return null;
			if (i.lastSeen = ++this.clock, s += a, o(i, s), i.nfaStates.length === 0 && n !== B.UNANCHORED) break;
		}
		return Array.from(a).sort((e, t) => e - t);
	}
}, HS = 32, US = 500, WS = 256, GS = 262144, KS = class {
	constructor() {
		this.end = 0, this.cap = /* @__PURE__ */ new Int32Array(), this.matchcap = /* @__PURE__ */ new Int32Array(), this.ncap = 0, this.jobPc = new Int32Array(WS), this.jobArg = new Uint8Array(WS), this.jobPos = new Int32Array(WS), this.jobLen = 0, this.visited = /* @__PURE__ */ new Uint32Array();
	}
	reset(e, t, n) {
		this.end = t, this.jobLen = 0, this.ncap = n;
		let r = e.numInst() * (t + 1) + HS - 1 >>> 5;
		this.visited.length < r ? this.visited = new Uint32Array(r) : this.visited.fill(0, 0, r), this.cap.length < n ? this.cap = new Int32Array(n).fill(-1) : this.cap.fill(-1, 0, n), this.matchcap.length < n ? this.matchcap = new Int32Array(n).fill(-1) : this.matchcap.fill(-1, 0, n);
	}
	shouldVisit(e, t) {
		let n = e * (this.end + 1) + t, r = n >>> 5, i = 1 << (n & 31);
		return (this.visited[r] & i) === 0 && (this.visited[r] |= i, !0);
	}
	push(e, t, n, r) {
		if (e.prog.getInst(t).op !== J.FAIL && (r || this.shouldVisit(t, n))) {
			if (this.jobLen >= this.jobPc.length) {
				let e = this.jobPc.length * 2, t = new Int32Array(e);
				t.set(this.jobPc), this.jobPc = t;
				let n = new Uint8Array(e);
				n.set(this.jobArg), this.jobArg = n;
				let r = new Int32Array(e);
				r.set(this.jobPos), this.jobPos = r;
			}
			this.jobPc[this.jobLen] = t, this.jobArg[this.jobLen] = +!!r, this.jobPos[this.jobLen] = n, this.jobLen++;
		}
	}
	tryBacktrack(e, t, n, r, i) {
		let a = e.longest;
		for (this.push(e, n, r, !1); this.jobLen > 0;) {
			this.jobLen--;
			let n = this.jobPc[this.jobLen], r = this.jobArg[this.jobLen] === 1, o = this.jobPos[this.jobLen], s = !0;
			for (; s || this.shouldVisit(n, o);) {
				s = !1;
				let c = e.prog.getInst(n);
				switch (c.op) {
					case J.FAIL: throw new PS("unexpected InstFail");
					case J.ALT:
						if (r) {
							r = !1, n = c.arg;
							continue;
						}
						this.push(e, n, o, !0), n = c.out;
						continue;
					case J.ALT_MATCH: {
						let t = e.prog.getInst(c.out);
						if (J.isRuneOp(t.op)) {
							this.push(e, c.arg, o, !1), n = c.arg, o = this.end;
							continue;
						}
						this.push(e, c.out, this.end, !1), n = c.out;
						continue;
					}
					case J.RUNE: {
						let e = t.step(o);
						if (e === DS.EOF() || !c.matchRune(e >> 3)) break;
						o += e & 7, n = c.out;
						continue;
					}
					case J.RUNE1: {
						let e = t.step(o);
						if (e === DS.EOF() || e >> 3 !== c.runes[0]) break;
						o += e & 7, n = c.out;
						continue;
					}
					case J.RUNE_ANY_NOT_NL: {
						let e = t.step(o);
						if (e === DS.EOF() || e >> 3 == 10) break;
						o += e & 7, n = c.out;
						continue;
					}
					case J.RUNE_ANY: {
						let e = t.step(o);
						if (e === DS.EOF()) break;
						o += e & 7, n = c.out;
						continue;
					}
					case J.CAPTURE:
						if (r) {
							this.cap[c.arg] = o;
							break;
						}
						c.arg < this.ncap && (this.push(e, n, this.cap[c.arg], !0), this.cap[c.arg] = o), n = c.out;
						continue;
					case J.EMPTY_WIDTH: {
						let e = t.context(o);
						if ((c.arg & ~e) !== 0) break;
						n = c.out;
						continue;
					}
					case J.NOP:
						n = c.out;
						continue;
					case J.MATCH: {
						if (i === B.ANCHOR_BOTH && o !== this.end) break;
						if (this.ncap === 0) return !0;
						this.ncap > 1 && (this.cap[1] = o);
						let e = this.matchcap[1];
						if ((e === -1 || a && o > 0 && o > e) && this.matchcap.set(this.cap), !a || o === this.end) return !0;
						break;
					}
					case J.LB_WRITE:
					case J.LB_CHECK: throw new PS("Backtracker cannot evaluate Lookbehind instructions");
					default: throw new PS("bad inst");
				}
				break;
			}
		}
		return a && this.matchcap.length > 1 && this.matchcap[1] >= 0;
	}
}, qS = [], JS = class e {
	static shouldBacktrack(e) {
		return e.numInst() <= US;
	}
	static maxBitStateLen(t) {
		return e.shouldBacktrack(t) ? Math.floor(GS / t.numInst()) : 0;
	}
	static execute(e, t, n, r, i) {
		let a = e.cond;
		if (a === G.EMPTY_ALL || (r === B.ANCHOR_START || r === B.ANCHOR_BOTH) && n !== 0 || (a & G.EMPTY_BEGIN_TEXT) !== 0 && n !== 0) return null;
		let o = qS.length > 0 ? qS.pop() : new KS(), s = t.endPos();
		o.reset(e.prog, s, i);
		let c = !1;
		if ((a & G.EMPTY_BEGIN_TEXT) !== 0 || r === B.ANCHOR_START || r === B.ANCHOR_BOTH) o.ncap > 0 && (o.cap[0] = n), o.tryBacktrack(e, t, e.prog.start, n, r) && (c = !0);
		else {
			let i = -1;
			for (; n <= s && i !== 0; n += i) {
				if (e.prefix.length > 0) {
					let r = t.index(e, n);
					if (r < 0) break;
					n += r;
				}
				if (o.ncap > 0 && (o.cap[0] = n), o.tryBacktrack(e, t, e.prog.start, n, r)) {
					c = !0;
					break;
				}
				let a = t.step(n);
				i = a === DS.EOF() ? 0 : a & 7;
			}
		}
		if (!c) return qS.push(o), null;
		let l = i === 0 ? [] : G.toArray(o.matchcap.subarray(0, i));
		return qS.push(o), l;
	}
}, YS = class {
	constructor(e) {
		this.sparse = new Uint32Array(e), this.dense = new Uint32Array(e), this.size = 0, this.nextIndex = 0;
	}
	empty() {
		return this.nextIndex >= this.size;
	}
	next() {
		return this.dense[this.nextIndex++];
	}
	clear() {
		this.size = 0, this.nextIndex = 0;
	}
	contains(e) {
		return e < this.sparse.length && this.sparse[e] < this.size && this.dense[this.sparse[e]] === e;
	}
	insert(e) {
		this.contains(e) || this.insertNew(e);
	}
	insertNew(e) {
		e >= this.sparse.length || (this.sparse[e] = this.size, this.dense[this.size] = e, this.size++);
	}
}, XS = (e, t, n, r) => {
	let i = e.length, a = t.length, o = 0, s = 0, c = [], l = [], u = !0, d = -1, f = (i) => {
		let a = i ? e : t, u = i ? o : s, f = i ? n : r;
		return d > 0 && a[u] <= c[d] ? !1 : (c.push(a[u], a[u + 1]), i ? o += 2 : s += 2, d += 2, l.push(f), !0);
	};
	for (; o < i || s < a;) if (u = s >= a ? f(!0) : o >= i || t[s] < e[o] ? f(!1) : f(!0), !u) return null;
	return {
		merged: c,
		next: l
	};
}, ZS = class {
	constructor(e) {
		this.start = e.start, this.numCap = e.numCap, this.inst = Array(e.inst.length);
		for (let t = 0; t < e.inst.length; t++) {
			let n = e.inst[t], r = new J(n.op);
			r.out = n.out, r.arg = n.arg, r.runes = n.runes ? n.runes.slice() : [], r.next = null, this.inst[t] = r;
		}
	}
}, QS = (e) => {
	let t = new ZS(e);
	for (let e = 0; e < t.inst.length; e++) {
		let n = t.inst[e];
		if (n.op !== J.ALT && n.op !== J.ALT_MATCH) continue;
		let r = "out", i = "arg", a = t.inst[n[i]];
		if (a.op !== J.ALT && a.op !== J.ALT_MATCH && (r = "arg", i = "out", a = t.inst[n[i]], a.op !== J.ALT && a.op !== J.ALT_MATCH)) continue;
		let o = t.inst[n[r]];
		if (o.op === J.ALT || o.op === J.ALT_MATCH) continue;
		let s = "out", c = "arg", l = !1;
		a.out === e ? l = !0 : a.arg === e && (l = !0, s = "arg", c = "out"), l && (a[s] = n[r]), n[r] === a[s] && (n[i] = a[c]);
	}
	return t;
}, $S = (e) => {
	if (e.inst.length >= 1e3) return null;
	let t = new YS(e.inst.length), n = new YS(e.inst.length), r = Array(e.inst.length), i = Array(e.inst.length).fill(!1), a = (o) => {
		let s = !0, c = e.inst[o];
		if (n.contains(o)) return !0;
		switch (n.insert(o), c.op) {
			case J.ALT:
			case J.ALT_MATCH: {
				s = a(c.out) && a(c.arg);
				let e = i[c.out], t = i[c.arg];
				if (e && t) return !1;
				if (t) {
					let n = c.out;
					c.out = c.arg, c.arg = n;
					let r = e;
					e = t, t = r;
				}
				e && (i[o] = !0, c.op = J.ALT_MATCH);
				let n = XS(r[c.out] || [], r[c.arg] || [], c.out, c.arg);
				if (!n) return !1;
				r[o] = n.merged, c.next = new Uint32Array(n.next);
				break;
			}
			case J.CAPTURE:
			case J.EMPTY_WIDTH:
			case J.NOP:
				s = a(c.out), i[o] = i[c.out], r[o] = r[c.out] ? r[c.out].slice() : [], c.next = new Uint32Array(Math.floor(r[o].length / 2) + 1).fill(c.out);
				break;
			case J.MATCH:
			case J.FAIL:
				i[o] = c.op === J.MATCH;
				break;
			case J.RUNE: {
				if (i[o] = !1, c.next && c.next.length > 0) break;
				if (t.insert(c.out), !c.runes || c.runes.length === 0) {
					r[o] = [], c.next = new Uint32Array([c.out]);
					break;
				}
				let e = [];
				if (c.runes.length === 1 && (c.arg & B.FOLD_CASE) !== 0) {
					let t = c.runes[0];
					e.push(t, t);
					for (let n = W.simpleFold(t); n !== t; n = W.simpleFold(n)) e.push(n, n);
					e.sort((e, t) => e - t);
				} else for (let t = 0; t < c.runes.length; t++) e.push(c.runes[t]);
				r[o] = e, c.next = new Uint32Array(Math.floor(e.length / 2) + 1).fill(c.out), c.op = J.RUNE;
				break;
			}
			case J.RUNE1: {
				if (i[o] = !1, c.next && c.next.length > 0) break;
				t.insert(c.out);
				let e = [];
				if ((c.arg & B.FOLD_CASE) !== 0) {
					let t = c.runes[0];
					e.push(t, t);
					for (let n = W.simpleFold(t); n !== t; n = W.simpleFold(n)) e.push(n, n);
					e.sort((e, t) => e - t);
				} else e.push(c.runes[0], c.runes[0]);
				r[o] = e, c.next = new Uint32Array(Math.floor(e.length / 2) + 1).fill(c.out), c.op = J.RUNE;
				break;
			}
			case J.RUNE_ANY:
				if (i[o] = !1, c.next && c.next.length > 0) break;
				t.insert(c.out), r[o] = [0, W.MAX_RUNE], c.next = new Uint32Array([c.out]);
				break;
			case J.RUNE_ANY_NOT_NL:
				if (i[o] = !1, c.next && c.next.length > 0) break;
				t.insert(c.out), r[o] = [
					0,
					9,
					11,
					W.MAX_RUNE
				], c.next = new Uint32Array(Math.floor(r[o].length / 2) + 1).fill(c.out);
		}
		return s;
	};
	for (t.clear(), t.insert(e.start); !t.empty();) if (n.clear(), !a(t.next())) return null;
	for (let t = 0; t < e.inst.length; t++) r[t] && (e.inst[t].runes = r[t]);
	return e;
}, eC = (e, t) => {
	for (let n = 0; n < t.inst.length; n++) {
		let r = t.inst[n];
		switch (r.op) {
			case J.ALT:
			case J.ALT_MATCH:
			case J.RUNE: break;
			case J.CAPTURE:
			case J.EMPTY_WIDTH:
			case J.NOP:
			case J.MATCH:
			case J.FAIL:
				e.inst[n].next = null;
				break;
			case J.RUNE1:
			case J.RUNE_ANY:
			case J.RUNE_ANY_NOT_NL: e.inst[n].next = null, e.inst[n].op = r.op, e.inst[n].runes = r.runes ? r.runes.slice() : [];
		}
	}
}, tC = class e {
	static compile(e) {
		if (e.start === 0 || e.numLb > 0) return null;
		let t = e.inst[e.start];
		if (t.op !== J.EMPTY_WIDTH || (t.arg & G.EMPTY_BEGIN_TEXT) === 0) return null;
		let n = !1;
		for (let t = 0; t < e.inst.length; t++) if (e.inst[t].op === J.ALT || e.inst[t].op === J.ALT_MATCH) {
			n = !0;
			break;
		}
		for (let t = 0; t < e.inst.length; t++) {
			let r = e.inst[t], i = e.inst[r.out].op;
			switch (r.op) {
				case J.ALT:
				case J.ALT_MATCH:
					if (i === J.MATCH || e.inst[r.arg].op === J.MATCH) return null;
					break;
				case J.EMPTY_WIDTH:
					if (i === J.MATCH) {
						if ((r.arg & G.EMPTY_END_TEXT) === G.EMPTY_END_TEXT) continue;
						return null;
					}
					break;
				default: if (i === J.MATCH && n) return null;
			}
		}
		let r = QS(e);
		return r = $S(r), r !== null && eC(r, e), r;
	}
	static next(e, t) {
		let n = e.matchRunePos(t);
		return n >= 0 ? e.next[n] : e.op === J.ALT_MATCH ? e.out : 0;
	}
	static execute(t, n, r, i, a) {
		let o = t.onepass;
		if (!o) return null;
		let s = new Int32Array(a).fill(-1), c = !1, l = n.step(r), u = l >> 3, d = l & 7, f = DS.EOF(), p = -1, m = 0;
		l !== DS.EOF() && (f = n.step(r + d), f !== DS.EOF() && (p = f >> 3, m = f & 7));
		let h = r === 0 ? G.emptyOpContext(-1, u) : n.context(r), g = o.start, _;
		for (;;) {
			switch (_ = o.inst[g], g = _.out, _.op) {
				case J.MATCH: return i === B.ANCHOR_BOTH && r !== n.endPos() ? null : (c = !0, s.length > 0 && (s[0] = 0, s[1] = r), a === 0 ? [] : G.toArray(s));
				case J.RUNE:
					if (!_.matchRune(u)) return null;
					break;
				case J.RUNE1:
					if (u !== _.runes[0]) return null;
					break;
				case J.RUNE_ANY: break;
				case J.RUNE_ANY_NOT_NL:
					if (u === 10) return null;
					break;
				case J.ALT:
				case J.ALT_MATCH:
					g = e.next(_, u);
					continue;
				case J.FAIL: return null;
				case J.NOP: continue;
				case J.EMPTY_WIDTH:
					if ((_.arg & ~h) !== 0) return null;
					continue;
				case J.CAPTURE:
					_.arg < s.length && (s[_.arg] = r);
					continue;
				default: throw new PS("bad inst");
			}
			if (d === 0) break;
			h = G.emptyOpContext(u, p), r += d, u = p, d = m, u !== -1 && (f = n.step(r + d), f === DS.EOF() ? (p = -1, m = 0) : (p = f >> 3, m = f & 7));
		}
		return c ? a === 0 ? [] : G.toArray(s) : null;
	}
}, Y = class e {
	static Op = SS([
		"NO_MATCH",
		"EMPTY_MATCH",
		"LITERAL",
		"CHAR_CLASS",
		"ANY_CHAR_NOT_NL",
		"ANY_CHAR",
		"BEGIN_LINE",
		"END_LINE",
		"BEGIN_TEXT",
		"END_TEXT",
		"WORD_BOUNDARY",
		"NO_WORD_BOUNDARY",
		"CAPTURE",
		"STAR",
		"PLUS",
		"QUEST",
		"REPEAT",
		"CONCAT",
		"ALTERNATE",
		"PLB",
		"NLB",
		"LEFT_PAREN",
		"VERTICAL_BAR"
	]);
	static isPseudoOp(t) {
		return t >= e.Op.LEFT_PAREN;
	}
	static emptySubs() {
		return [];
	}
	static quoteIfHyphen(e) {
		return e === V.CODES.get("-") ? "\\" : "";
	}
	static fromRegexp(t) {
		let n = new e(t.op);
		return n.flags = t.flags, n.subs = t.subs, n.runes = t.runes, n.cap = t.cap, n.min = t.min, n.max = t.max, n.name = t.name, n.namedGroups = t.namedGroups, n.lb = t.lb, n;
	}
	constructor(t) {
		this.op = t, this.flags = 0, this.subs = e.emptySubs(), this.runes = [], this.min = 0, this.max = 0, this.cap = 0, this.name = null, this.namedGroups = Object.create(null), this.lb = 0;
	}
	reinit() {
		this.flags = 0, this.subs = e.emptySubs(), this.runes = [], this.cap = 0, this.min = 0, this.max = 0, this.name = null, this.namedGroups = Object.create(null), this.lb = 0;
	}
	toString() {
		return this.appendTo();
	}
	appendTo() {
		let t = "";
		switch (this.op) {
			case e.Op.NO_MATCH:
				t += "[^\\x00-\\x{10FFFF}]";
				break;
			case e.Op.EMPTY_MATCH:
				t += "(?:)";
				break;
			case e.Op.STAR:
			case e.Op.PLUS:
			case e.Op.QUEST:
			case e.Op.REPEAT: {
				let n = this.subs[0];
				switch (n.op > e.Op.CAPTURE || n.op === e.Op.LITERAL && n.runes.length > 1 ? t += `(?:${n.appendTo()})` : t += n.appendTo(), this.op) {
					case e.Op.STAR:
						t += "*";
						break;
					case e.Op.PLUS:
						t += "+";
						break;
					case e.Op.QUEST:
						t += "?";
						break;
					case e.Op.REPEAT: t += `{${this.min}`, this.min !== this.max && (t += ",", this.max >= 0 && (t += this.max)), t += "}";
				}
				(this.flags & B.NON_GREEDY) !== 0 && (t += "?");
				break;
			}
			case e.Op.CONCAT:
				for (let n of this.subs) n.op === e.Op.ALTERNATE ? t += `(?:${n.appendTo()})` : t += n.appendTo();
				break;
			case e.Op.ALTERNATE: {
				let e = "";
				for (let n of this.subs) t += e, e = "|", t += n.appendTo();
				break;
			}
			case e.Op.LITERAL:
				(this.flags & B.FOLD_CASE) !== 0 && (t += "(?i:");
				for (let e of this.runes) t += G.escapeRune(e);
				(this.flags & B.FOLD_CASE) !== 0 && (t += ")");
				break;
			case e.Op.ANY_CHAR_NOT_NL:
				t += "(?-s:.)";
				break;
			case e.Op.ANY_CHAR:
				t += "(?s:.)";
				break;
			case e.Op.PLB:
				t += `(?<=${this.subs[0].appendTo()})`;
				break;
			case e.Op.NLB:
				t += `(?<!${this.subs[0].appendTo()})`;
				break;
			case e.Op.CAPTURE:
				this.name === null || this.name.length === 0 ? t += "(" : t += `(?P<${this.name}>`, this.subs[0].op !== e.Op.EMPTY_MATCH && (t += this.subs[0].appendTo()), t += ")";
				break;
			case e.Op.BEGIN_TEXT:
				t += "\\A";
				break;
			case e.Op.END_TEXT:
				(this.flags & B.WAS_DOLLAR) === 0 ? t += "\\z" : t += "(?-m:$)";
				break;
			case e.Op.BEGIN_LINE:
				t += "^";
				break;
			case e.Op.END_LINE:
				t += "$";
				break;
			case e.Op.WORD_BOUNDARY:
				t += "\\b";
				break;
			case e.Op.NO_WORD_BOUNDARY:
				t += "\\B";
				break;
			case e.Op.CHAR_CLASS:
				if (this.runes.length % 2 != 0) {
					t += "[invalid char class]";
					break;
				}
				if (t += "[", this.runes.length === 0) t += "^\\x00-\\x{10FFFF}";
				else if (this.runes[0] === 0 && this.runes[this.runes.length - 1] === W.MAX_RUNE) {
					t += "^";
					for (let n = 1; n < this.runes.length - 1; n += 2) {
						let r = this.runes[n] + 1, i = this.runes[n + 1] - 1;
						t += e.quoteIfHyphen(r), t += G.escapeRune(r), r !== i && (t += "-", t += e.quoteIfHyphen(i), t += G.escapeRune(i));
					}
				} else for (let n = 0; n < this.runes.length; n += 2) {
					let r = this.runes[n], i = this.runes[n + 1];
					t += e.quoteIfHyphen(r), t += G.escapeRune(r), r !== i && (t += "-", t += e.quoteIfHyphen(i), t += G.escapeRune(i));
				}
				t += "]";
				break;
			default: t += this.op;
		}
		return t;
	}
	maxCap() {
		let t = 0;
		if (this.op === e.Op.CAPTURE && (t = this.cap), this.subs !== null) for (let e of this.subs) {
			let n = e.maxCap();
			t < n && (t = n);
		}
		return t;
	}
	equals(t) {
		if (!(t !== null && t instanceof e) || this.op !== t.op) return !1;
		switch (this.op) {
			case e.Op.END_TEXT:
				if ((this.flags & B.WAS_DOLLAR) !== (t.flags & B.WAS_DOLLAR)) return !1;
				break;
			case e.Op.LITERAL:
			case e.Op.CHAR_CLASS:
				if (this.runes === null && t.runes === null) break;
				if (this.runes === null || t.runes === null || this.runes.length !== t.runes.length) return !1;
				for (let e = 0; e < this.runes.length; e++) if (this.runes[e] !== t.runes[e]) return !1;
				break;
			case e.Op.ALTERNATE:
			case e.Op.CONCAT:
				if (this.subs.length !== t.subs.length) return !1;
				for (let e = 0; e < this.subs.length; ++e) if (!this.subs[e].equals(t.subs[e])) return !1;
				break;
			case e.Op.STAR:
			case e.Op.PLUS:
			case e.Op.QUEST:
				if ((this.flags & B.NON_GREEDY) !== (t.flags & B.NON_GREEDY) || !this.subs[0].equals(t.subs[0])) return !1;
				break;
			case e.Op.REPEAT:
				if ((this.flags & B.NON_GREEDY) !== (t.flags & B.NON_GREEDY) || this.min !== t.min || this.max !== t.max || !this.subs[0].equals(t.subs[0])) return !1;
				break;
			case e.Op.CAPTURE:
				if (this.cap !== t.cap || (this.name === null ? t.name !== null : this.name !== t.name) || !this.subs[0].equals(t.subs[0])) return !1;
				break;
			case e.Op.PLB:
			case e.Op.NLB: if (this.lb !== t.lb || !this.subs[0].equals(t.subs[0])) return !1;
		}
		return !0;
	}
}, nC = class {
	constructor(e) {
		this.next = [Object.create(null)], this.fail = [0], this.match = [!1];
		for (let t of e) {
			let e = 0;
			for (let n = 0; n < t.length; n++) {
				let r = t[n];
				r in this.next[e] || (this.next.push(Object.create(null)), this.fail.push(0), this.match.push(!1), this.next[e][r] = this.next.length - 1), e = this.next[e][r];
			}
			this.match[e] = !0;
		}
		let t = [];
		for (let e in this.next[0]) if (Object.prototype.hasOwnProperty.call(this.next[0], e)) {
			let n = this.next[0][e];
			this.fail[n] = 0, t.push(n);
		}
		for (; t.length > 0;) {
			let e = t.shift();
			for (let n in this.next[e]) if (Object.prototype.hasOwnProperty.call(this.next[e], n)) {
				let r = this.next[e][n], i = this.fail[e];
				for (; i !== 0 && !(n in this.next[i]);) i = this.fail[i];
				n in this.next[i] ? this.fail[r] = this.next[i][n] : this.fail[r] = 0, this.match[r] = this.match[r] || this.match[this.fail[r]], t.push(r);
			}
		}
	}
	searchUTF16(e, t, n) {
		let r = 0;
		for (let i = t; i < n; i++) {
			let t = e.charCodeAt(i);
			for (; r !== 0 && !(t in this.next[r]);) r = this.fail[r];
			if (t in this.next[r] && (r = this.next[r][t]), this.match[r]) return !0;
		}
		return !1;
	}
	searchUTF8(e, t, n) {
		let r = 0;
		for (let i = t; i < n; i++) {
			let t = e[i];
			for (; r !== 0 && !(t in this.next[r]);) r = this.fail[r];
			if (t in this.next[r] && (r = this.next[r][t]), this.match[r]) return !0;
		}
		return !1;
	}
}, X = class e {
	static Type = {
		NONE: 0,
		EXACT: 1,
		AND: 2,
		OR: 3
	};
	constructor(e) {
		this.type = e, this.subs = [], this.str = "", this.bytes = null, this.ac16 = null, this.ac8 = null;
	}
	eval(t, n) {
		switch (this.type) {
			case e.Type.NONE: return !0;
			case e.Type.EXACT: return t.hasString(this, n);
			case e.Type.AND:
				for (let e = 0; e < this.subs.length; e++) if (!this.subs[e].eval(t, n)) return !1;
				return !0;
			case e.Type.OR:
				if (this.ac16 && this.ac8) return t.hasAnyString(this, n);
				for (let e = 0; e < this.subs.length; e++) if (this.subs[e].eval(t, n)) return !0;
				return !1;
			default: return !0;
		}
	}
}, rC = class e {
	static build(t) {
		let n = e.fromRegexp(t);
		return e.simplify(n);
	}
	static fromRegexp(t) {
		if (!t) return new X(X.Type.NONE);
		switch (t.op) {
			case Y.Op.PLB:
			case Y.Op.NLB:
			case Y.Op.NO_MATCH:
			case Y.Op.EMPTY_MATCH:
			case Y.Op.BEGIN_LINE:
			case Y.Op.END_LINE:
			case Y.Op.BEGIN_TEXT:
			case Y.Op.END_TEXT:
			case Y.Op.WORD_BOUNDARY:
			case Y.Op.NO_WORD_BOUNDARY:
			case Y.Op.CHAR_CLASS:
			case Y.Op.ANY_CHAR_NOT_NL:
			case Y.Op.ANY_CHAR: return new X(X.Type.NONE);
			case Y.Op.LITERAL: {
				if (t.runes.length === 0 || (t.flags & B.FOLD_CASE) !== 0) return new X(X.Type.NONE);
				let e = new X(X.Type.EXACT), n = "";
				for (let e = 0; e < t.runes.length; e++) n += String.fromCodePoint(t.runes[e]);
				return e.str = n, e.bytes = G.stringToUtf8ByteArray(e.str), e;
			}
			case Y.Op.CAPTURE:
			case Y.Op.PLUS: return e.fromRegexp(t.subs[0]);
			case Y.Op.REPEAT: return t.min >= 1 ? e.fromRegexp(t.subs[0]) : new X(X.Type.NONE);
			case Y.Op.CONCAT: {
				let n = new X(X.Type.AND);
				for (let r of t.subs) n.subs.push(e.fromRegexp(r));
				return n;
			}
			case Y.Op.ALTERNATE: {
				let n = new X(X.Type.OR);
				for (let r of t.subs) n.subs.push(e.fromRegexp(r));
				return n;
			}
			default: return new X(X.Type.NONE);
		}
	}
	static simplify(t) {
		if (t.type === X.Type.EXACT || t.type === X.Type.NONE) return t;
		if (t.type === X.Type.AND) {
			let n = [];
			for (let r of t.subs) {
				let t = e.simplify(r);
				if (t.type !== X.Type.NONE) {
					if (t.type === X.Type.AND) for (let e = 0; e < t.subs.length; e++) n.push(t.subs[e]);
					else n.push(t);
				}
			}
			return n.length === 0 ? new X(X.Type.NONE) : n.length === 1 ? n[0] : (t.subs = n, t);
		}
		if (t.type === X.Type.OR) {
			let n = [];
			for (let r of t.subs) {
				let t = e.simplify(r);
				if (t.type === X.Type.NONE) return new X(X.Type.NONE);
				if (t.type === X.Type.OR) for (let e = 0; e < t.subs.length; e++) n.push(t.subs[e]);
				else n.push(t);
			}
			if (n.length === 0) return new X(X.Type.NONE);
			if (n.length === 1) return n[0];
			let r = /* @__PURE__ */ new Set(), i = [];
			for (let e of n) e.type === X.Type.EXACT ? r.has(e.str) || (r.add(e.str), i.push(e)) : i.push(e);
			t.subs = i;
			let a = !0;
			for (let e of i) if (e.type !== X.Type.EXACT) {
				a = !1;
				break;
			}
			return a && i.length > 1 && (t.ac16 = new nC(i.map((e) => {
				let t = [];
				for (let n = 0; n < e.str.length; n++) t.push(e.str.charCodeAt(n));
				return t;
			})), t.ac8 = new nC(i.map((e) => e.bytes))), t;
		}
		return t;
	}
}, iC = class {
	constructor(e = 0, t = 0) {
		this.head = e, this.tail = t;
	}
}, aC = class {
	constructor() {
		this.inst = [], this.start = 0, this.numCap = 2, this.lbStarts = [], this.numLb = 0;
	}
	getInst(e) {
		return this.inst[e];
	}
	numInst() {
		return this.inst.length;
	}
	addInst(e) {
		this.inst.push(new J(e));
	}
	skipNop(e) {
		let t = this.inst[e];
		for (; t.op === J.NOP || t.op === J.CAPTURE;) t = this.inst[e], e = t.out;
		return t;
	}
	prefix() {
		let e = "", t = this.skipNop(this.start);
		if (!J.isRuneOp(t.op) || t.runes.length !== 1) return [t.op === J.MATCH, e];
		for (; J.isRuneOp(t.op) && t.runes.length === 1 && (t.arg & B.FOLD_CASE) === 0;) e += String.fromCodePoint(t.runes[0]), t = this.skipNop(t.out);
		return [t.op === J.MATCH, e];
	}
	startCond() {
		let e = 0, t = this.start;
		loop: for (;;) {
			let n = this.inst[t];
			switch (n.op) {
				case J.EMPTY_WIDTH:
					e |= n.arg;
					break;
				case J.FAIL: return -1;
				case J.CAPTURE:
				case J.NOP: break;
				default: break loop;
			}
			t = n.out;
		}
		return e;
	}
	patch(e, t) {
		let n = e.head;
		for (; n !== 0;) {
			let e = this.inst[n >> 1];
			n & 1 ? (n = e.arg, e.arg = t) : (n = e.out, e.out = t);
		}
	}
	append(e, t) {
		if (e.head === 0) return t;
		if (t.head === 0) return e;
		let n = this.inst[e.tail >> 1];
		return e.tail & 1 ? n.arg = t.head : n.out = t.head, new iC(e.head, t.tail);
	}
	toString() {
		let e = "";
		for (let t = 0; t < this.inst.length; t++) {
			let n = e.length;
			e += t, t === this.start && (e += "*"), e += "        ".substring(e.length - n), e += this.inst[t], e += "\n";
		}
		return e;
	}
}, oC = class {
	constructor(e = 0, t = new iC(), n = !1) {
		this.i = e, this.out = t, this.nullable = n;
	}
}, sC = class e {
	static ANY_RUNE_NOT_NL() {
		return [
			0,
			V.CODES.get("\n") - 1,
			V.CODES.get("\n") + 1,
			W.MAX_RUNE
		];
	}
	static ANY_RUNE() {
		return [0, W.MAX_RUNE];
	}
	static compileRegexp(t) {
		let n = new e(), r = n.compile(t);
		return n.prog.patch(r.out, n.newInst(J.MATCH).i), n.prog.start = r.i, n.prog;
	}
	static compileSet(t) {
		let n = new e();
		if (t.length === 0) return n.prog.start = n.newInst(J.FAIL).i, n.prog;
		let r = [];
		for (let e = 0; e < t.length; e++) {
			let i = n.compile(t[e]), a = n.newInst(J.MATCH);
			n.prog.getInst(a.i).arg = e, n.prog.patch(i.out, a.i), r.push(i.i);
		}
		let i = r[0];
		for (let e = 1; e < r.length; e++) {
			let t = n.newInst(J.ALT), a = n.prog.getInst(t.i);
			a.out = i, a.arg = r[e], i = t.i;
		}
		return n.prog.start = i, n.prog;
	}
	constructor() {
		this.prog = new aC(), this.newInst(J.FAIL);
	}
	newInst(e) {
		return this.prog.addInst(e), new oC(this.prog.numInst() - 1, new iC(), !0);
	}
	nop() {
		let e = this.newInst(J.NOP);
		return e.out = new iC(e.i << 1, e.i << 1), e;
	}
	fail() {
		return new oC();
	}
	cap(e) {
		let t = this.newInst(J.CAPTURE);
		return t.out = new iC(t.i << 1, t.i << 1), this.prog.getInst(t.i).arg = e, this.prog.numCap < e + 1 && (this.prog.numCap = e + 1), t;
	}
	cat(e, t) {
		return e.i === 0 || t.i === 0 ? this.fail() : (this.prog.patch(e.out, t.i), new oC(e.i, t.out, e.nullable && t.nullable));
	}
	alt(e, t) {
		if (e.i === 0) return t;
		if (t.i === 0) return e;
		let n = this.newInst(J.ALT), r = this.prog.getInst(n.i);
		return r.out = e.i, r.arg = t.i, n.out = this.prog.append(e.out, t.out), n.nullable = e.nullable || t.nullable, n;
	}
	loop(e, t) {
		let n = this.newInst(J.ALT), r = this.prog.getInst(n.i);
		return t ? (r.arg = e.i, n.out = new iC(n.i << 1, n.i << 1)) : (r.out = e.i, n.out = new iC(n.i << 1 | 1, n.i << 1 | 1)), this.prog.patch(e.out, n.i), n;
	}
	quest(e, t) {
		let n = this.newInst(J.ALT), r = this.prog.getInst(n.i);
		return t ? (r.arg = e.i, n.out = new iC(n.i << 1, n.i << 1)) : (r.out = e.i, n.out = new iC(n.i << 1 | 1, n.i << 1 | 1)), n.out = this.prog.append(n.out, e.out), n;
	}
	star(e, t) {
		return e.nullable ? this.quest(this.plus(e, t), t) : this.loop(e, t);
	}
	plus(e, t) {
		return new oC(e.i, this.loop(e, t).out, e.nullable);
	}
	empty(e) {
		let t = this.newInst(J.EMPTY_WIDTH);
		return this.prog.getInst(t.i).arg = e, t.out = new iC(t.i << 1, t.i << 1), t;
	}
	rune(e, t) {
		let n = this.newInst(J.RUNE);
		n.nullable = !1;
		let r = this.prog.getInst(n.i);
		return r.runes = e, t &= B.FOLD_CASE, (e.length !== 1 || W.simpleFold(e[0]) === e[0]) && (t &= ~B.FOLD_CASE), r.arg = t, n.out = new iC(n.i << 1, n.i << 1), (t & B.FOLD_CASE) === 0 && e.length === 1 || e.length === 2 && e[0] === e[1] ? r.op = J.RUNE1 : e.length === 2 && e[0] === 0 && e[1] === W.MAX_RUNE ? r.op = J.RUNE_ANY : e.length === 4 && e[0] === 0 && e[1] === V.CODES.get("\n") - 1 && e[2] === V.CODES.get("\n") + 1 && e[3] === W.MAX_RUNE && (r.op = J.RUNE_ANY_NOT_NL), n;
	}
	lookBehind(t, n) {
		let r = this.newInst(J.LB_WRITE);
		this.prog.getInst(r.i).arg = n;
		let i = this.rune(e.ANY_RUNE(), 0), a = this.star(i, !0), o = this.cat(a, t);
		this.prog.patch(o.out, r.i);
		let s = this.newInst(J.LB_CHECK);
		return this.prog.getInst(s.i).arg = n, this.prog.lbStarts.push(o.i), Math.abs(n) > this.prog.numLb && (this.prog.numLb = Math.abs(n)), s.out = new iC(s.i << 1, s.i << 1), s;
	}
	compile(t) {
		switch (t.op) {
			case Y.Op.NO_MATCH: return this.fail();
			case Y.Op.EMPTY_MATCH: return this.nop();
			case Y.Op.LITERAL:
				if (t.runes.length === 0) return this.nop();
				{
					let e = null;
					for (let n of t.runes) {
						let r = this.rune([n], t.flags);
						e = e === null ? r : this.cat(e, r);
					}
					return e;
				}
			case Y.Op.CHAR_CLASS: return this.rune(t.runes, t.flags);
			case Y.Op.ANY_CHAR_NOT_NL: return this.rune(e.ANY_RUNE_NOT_NL(), 0);
			case Y.Op.ANY_CHAR: return this.rune(e.ANY_RUNE(), 0);
			case Y.Op.BEGIN_LINE: return this.empty(G.EMPTY_BEGIN_LINE);
			case Y.Op.END_LINE: return this.empty(G.EMPTY_END_LINE);
			case Y.Op.BEGIN_TEXT: return this.empty(G.EMPTY_BEGIN_TEXT);
			case Y.Op.END_TEXT: return this.empty(G.EMPTY_END_TEXT);
			case Y.Op.WORD_BOUNDARY: return this.empty(G.EMPTY_WORD_BOUNDARY);
			case Y.Op.NO_WORD_BOUNDARY: return this.empty(G.EMPTY_NO_WORD_BOUNDARY);
			case Y.Op.PLB:
			case Y.Op.NLB: return this.lookBehind(this.compile(t.subs[0]), t.lb);
			case Y.Op.CAPTURE: {
				let e = this.cap(t.cap << 1), n = this.compile(t.subs[0]), r = this.cap(t.cap << 1 | 1);
				return this.cat(this.cat(e, n), r);
			}
			case Y.Op.STAR: return this.star(this.compile(t.subs[0]), (t.flags & B.NON_GREEDY) !== 0);
			case Y.Op.PLUS: return this.plus(this.compile(t.subs[0]), (t.flags & B.NON_GREEDY) !== 0);
			case Y.Op.QUEST: return this.quest(this.compile(t.subs[0]), (t.flags & B.NON_GREEDY) !== 0);
			case Y.Op.CONCAT:
				if (t.subs.length === 0) return this.nop();
				{
					let e = null;
					for (let n of t.subs) {
						let t = this.compile(n);
						e = e === null ? t : this.cat(e, t);
					}
					return e;
				}
			case Y.Op.ALTERNATE:
				if (t.subs.length === 0) return this.nop();
				{
					let e = null;
					for (let n of t.subs) {
						let t = this.compile(n);
						e = e === null ? t : this.alt(e, t);
					}
					return e;
				}
			default: throw new jS("regexp: unhandled case in compile");
		}
	}
}, cC = class e {
	static simplify(t) {
		if (t === null) return null;
		switch (t.op) {
			case Y.Op.PLB:
			case Y.Op.NLB:
			case Y.Op.CAPTURE: {
				let n = e.simplify(t.subs[0]);
				if (n !== t.subs[0]) {
					let e = Y.fromRegexp(t);
					return e.runes = [], e.subs = [n], e;
				}
				return t;
			}
			case Y.Op.CONCAT:
			case Y.Op.ALTERNATE: {
				let n = [], r = !1;
				for (let i = 0; i < t.subs.length; i++) {
					let a = t.subs[i], o = e.simplify(a);
					if (o !== a && (r = !0), t.op === Y.Op.CONCAT) {
						if (o.op === Y.Op.NO_MATCH) return new Y(Y.Op.NO_MATCH);
						if (o.op === Y.Op.EMPTY_MATCH) {
							r = !0;
							continue;
						}
						if (o.op === Y.Op.CONCAT) {
							r = !0;
							for (let e = 0; e < o.subs.length; e++) n.push(o.subs[e]);
							continue;
						}
					} else if (t.op === Y.Op.ALTERNATE) {
						if (o.op === Y.Op.NO_MATCH) {
							r = !0;
							continue;
						}
						if (o.op === Y.Op.ALTERNATE) {
							r = !0;
							for (let e = 0; e < o.subs.length; e++) n.push(o.subs[e]);
							continue;
						}
					}
					n.push(o);
				}
				if (r) {
					if (n.length === 0) return new Y(t.op === Y.Op.CONCAT ? Y.Op.EMPTY_MATCH : Y.Op.NO_MATCH);
					if (n.length === 1) return n[0];
					let e = Y.fromRegexp(t);
					return e.runes = [], e.subs = n, e;
				}
				return t;
			}
			case Y.Op.CHAR_CLASS: return t.runes === null ? t : t.runes.length === 0 ? new Y(Y.Op.NO_MATCH) : t.runes.length === 2 && t.runes[0] === 0 && t.runes[1] === W.MAX_RUNE ? new Y(Y.Op.ANY_CHAR) : t.runes.length === 4 && t.runes[0] === 0 && t.runes[1] === V.CODES.get("\n") - 1 && t.runes[2] === V.CODES.get("\n") + 1 && t.runes[3] === W.MAX_RUNE ? new Y(Y.Op.ANY_CHAR_NOT_NL) : t;
			case Y.Op.STAR:
			case Y.Op.PLUS:
			case Y.Op.QUEST: {
				let n = e.simplify(t.subs[0]);
				return e.simplify1(t.op, t.flags, n, t);
			}
			case Y.Op.REPEAT: {
				if (t.min === 0 && t.max === 0) return new Y(Y.Op.EMPTY_MATCH);
				let n = e.simplify(t.subs[0]);
				if (t.max === -1) {
					if (t.min === 0) return e.simplify1(Y.Op.STAR, t.flags, n, null);
					if (t.min === 1) return e.simplify1(Y.Op.PLUS, t.flags, n, null);
					let r = new Y(Y.Op.CONCAT), i = [];
					for (let e = 0; e < t.min - 1; e++) i.push(n);
					return i.push(e.simplify1(Y.Op.PLUS, t.flags, n, null)), r.subs = i.slice(0), e.simplify(r);
				}
				if (t.min === 1 && t.max === 1) return n;
				let r = null;
				if (t.min > 0) {
					r = [];
					for (let e = 0; e < t.min; e++) r.push(n);
				}
				if (t.max > t.min) {
					let i = e.simplify1(Y.Op.QUEST, t.flags, n, null);
					for (let r = t.min + 1; r < t.max; r++) {
						let r = new Y(Y.Op.CONCAT);
						r.subs = [n, i], i = e.simplify1(Y.Op.QUEST, t.flags, r, null);
					}
					if (r === null) return i;
					r.push(i);
				}
				if (r !== null) {
					let t = new Y(Y.Op.CONCAT);
					return t.subs = r.slice(0), e.simplify(t);
				}
				return new Y(Y.Op.NO_MATCH);
			}
		}
		return t;
	}
	static simplify1(e, t, n, r) {
		if (n.op === Y.Op.EMPTY_MATCH) return n;
		if (n.op === Y.Op.NO_MATCH) return e === Y.Op.PLUS ? n : new Y(Y.Op.EMPTY_MATCH);
		if (e === n.op && (t & B.NON_GREEDY) === (n.flags & B.NON_GREEDY)) return n;
		if (r !== null && r.op === e && (r.flags & B.NON_GREEDY) === (t & B.NON_GREEDY) && n === r.subs[0]) return r;
		let i = new Y(e);
		return i.flags = t, i.subs = [n], i;
	}
}, Z = class {
	constructor(e, t) {
		this.sign = e, this.cls = t;
	}
}, lC = [48, 57], uC = [
	9,
	10,
	12,
	13,
	32,
	32
], dC = [
	48,
	57,
	65,
	90,
	95,
	95,
	97,
	122
], fC = /* @__PURE__ */ new Map([
	["\\d", new Z(1, lC)],
	["\\D", new Z(-1, lC)],
	["\\s", new Z(1, uC)],
	["\\S", new Z(-1, uC)],
	["\\w", new Z(1, dC)],
	["\\W", new Z(-1, dC)]
]), pC = [
	48,
	57,
	65,
	90,
	97,
	122
], mC = [
	65,
	90,
	97,
	122
], hC = [0, 127], gC = [
	9,
	9,
	32,
	32
], _C = [
	0,
	31,
	127,
	127
], vC = [48, 57], yC = [33, 126], bC = [97, 122], xC = [32, 126], SC = [
	33,
	47,
	58,
	64,
	91,
	96,
	123,
	126
], CC = [
	9,
	13,
	32,
	32
], wC = [65, 90], TC = [
	48,
	57,
	65,
	90,
	95,
	95,
	97,
	122
], EC = [
	48,
	57,
	65,
	70,
	97,
	102
], DC = /* @__PURE__ */ new Map([
	["[:alnum:]", new Z(1, pC)],
	["[:^alnum:]", new Z(-1, pC)],
	["[:alpha:]", new Z(1, mC)],
	["[:^alpha:]", new Z(-1, mC)],
	["[:ascii:]", new Z(1, hC)],
	["[:^ascii:]", new Z(-1, hC)],
	["[:blank:]", new Z(1, gC)],
	["[:^blank:]", new Z(-1, gC)],
	["[:cntrl:]", new Z(1, _C)],
	["[:^cntrl:]", new Z(-1, _C)],
	["[:digit:]", new Z(1, vC)],
	["[:^digit:]", new Z(-1, vC)],
	["[:graph:]", new Z(1, yC)],
	["[:^graph:]", new Z(-1, yC)],
	["[:lower:]", new Z(1, bC)],
	["[:^lower:]", new Z(-1, bC)],
	["[:print:]", new Z(1, xC)],
	["[:^print:]", new Z(-1, xC)],
	["[:punct:]", new Z(1, SC)],
	["[:^punct:]", new Z(-1, SC)],
	["[:space:]", new Z(1, CC)],
	["[:^space:]", new Z(-1, CC)],
	["[:upper:]", new Z(1, wC)],
	["[:^upper:]", new Z(-1, wC)],
	["[:word:]", new Z(1, TC)],
	["[:^word:]", new Z(-1, TC)],
	["[:xdigit:]", new Z(1, EC)],
	["[:^xdigit:]", new Z(-1, EC)]
]), OC = class e {
	static charClassToString(e, t) {
		let n = "[";
		for (let r = 0; r < t; r += 2) {
			r > 0 && (n += " ");
			let t = e[r], i = e[r + 1];
			n += t === i ? `0x${t.toString(16)}` : `0x${t.toString(16)}-0x${i.toString(16)}`;
		}
		return n += "]", n;
	}
	static cmp(e, t, n, r) {
		let i = e[t] - n;
		return i === 0 ? r - e[t + 1] : i;
	}
	static qsortIntPair(t, n, r) {
		let i = ((n + r) / 2 | 0) & -2, a = t[i], o = t[i + 1], s = n, c = r;
		for (; s <= c;) {
			for (; s < r && e.cmp(t, s, a, o) < 0;) s += 2;
			for (; c > n && e.cmp(t, c, a, o) > 0;) c -= 2;
			if (s <= c) {
				if (s !== c) {
					let e = t[s];
					t[s] = t[c], t[c] = e, e = t[s + 1], t[s + 1] = t[c + 1], t[c + 1] = e;
				}
				s += 2, c -= 2;
			}
		}
		n < c && e.qsortIntPair(t, n, c), s < r && e.qsortIntPair(t, s, r);
	}
	constructor(e = G.emptyInts()) {
		this.r = e, this.len = e.length;
	}
	toArray() {
		return this.len === this.r.length ? this.r : this.r.slice(0, this.len);
	}
	cleanClass() {
		if (this.len < 4) return this;
		e.qsortIntPair(this.r, 0, this.len - 2);
		let t = 2;
		for (let e = 2; e < this.len; e += 2) {
			let n = this.r[e], r = this.r[e + 1];
			if (n <= this.r[t - 1] + 1) {
				r > this.r[t - 1] && (this.r[t - 1] = r);
				continue;
			}
			this.r[t] = n, this.r[t + 1] = r, t += 2;
		}
		return this.len = t, this;
	}
	appendLiteral(e, t) {
		return (t & B.FOLD_CASE) === 0 ? this.appendRange(e, e) : this.appendFoldedRange(e, e);
	}
	appendRange(e, t) {
		if (this.len > 0) {
			for (let n = 2; n <= 4; n += 2) if (this.len >= n) {
				let r = this.r[this.len - n], i = this.r[this.len - n + 1];
				if (e <= i + 1 && r <= t + 1) return e < r && (this.r[this.len - n] = e), t > i && (this.r[this.len - n + 1] = t), this;
			}
		}
		return this.r[this.len++] = e, this.r[this.len++] = t, this;
	}
	appendFoldedRange(e, t) {
		if (e <= W.MIN_FOLD && t >= W.MAX_FOLD || t < W.MIN_FOLD || e > W.MAX_FOLD) return this.appendRange(e, t);
		e < W.MIN_FOLD && (this.appendRange(e, W.MIN_FOLD - 1), e = W.MIN_FOLD), t > W.MAX_FOLD && (this.appendRange(W.MAX_FOLD + 1, t), t = W.MAX_FOLD);
		for (let n = e; n <= t; n++) {
			this.appendRange(n, n);
			for (let e = W.simpleFold(n); e !== n; e = W.simpleFold(e)) this.appendRange(e, e);
		}
		return this;
	}
	appendClass(e) {
		for (let t = 0; t < e.length; t += 2) this.appendRange(e[t], e[t + 1]);
		return this;
	}
	appendFoldedClass(e) {
		for (let t = 0; t < e.length; t += 2) this.appendFoldedRange(e[t], e[t + 1]);
		return this;
	}
	appendNegatedClass(e) {
		let t = 0;
		for (let n = 0; n < e.length; n += 2) {
			let r = e[n], i = e[n + 1];
			t <= r - 1 && this.appendRange(t, r - 1), t = i + 1;
		}
		return t <= W.MAX_RUNE && this.appendRange(t, W.MAX_RUNE), this;
	}
	appendTable(e) {
		for (let t = 0; t < e.length; ++t) {
			let n = e.getLo(t), r = e.getHi(t), i = e.getStride(t);
			if (i === 1) {
				this.appendRange(n, r);
				continue;
			}
			for (let e = n; e <= r; e += i) this.appendRange(e, e);
		}
		return this;
	}
	appendNegatedTable(e) {
		let t = 0;
		for (let n = 0; n < e.length; ++n) {
			let r = e.getLo(n), i = e.getHi(n), a = e.getStride(n);
			if (a === 1) {
				t <= r - 1 && this.appendRange(t, r - 1), t = i + 1;
				continue;
			}
			for (let e = r; e <= i; e += a) t <= e - 1 && this.appendRange(t, e - 1), t = e + 1;
		}
		return t <= W.MAX_RUNE && this.appendRange(t, W.MAX_RUNE), this;
	}
	appendTableWithSign(e, t) {
		return t < 0 ? this.appendNegatedTable(e) : this.appendTable(e);
	}
	negateClass() {
		let e = 0, t = 0;
		for (let n = 0; n < this.len; n += 2) {
			let r = this.r[n], i = this.r[n + 1];
			e <= r - 1 && (this.r[t] = e, this.r[t + 1] = r - 1, t += 2), e = i + 1;
		}
		return this.len = t, e <= W.MAX_RUNE && (this.r[this.len++] = e, this.r[this.len++] = W.MAX_RUNE), this;
	}
	appendClassWithSign(e, t) {
		return t < 0 ? this.appendNegatedClass(e) : this.appendClass(e);
	}
	appendGroup(t, n) {
		let r = t.cls;
		return n && (r = new e().appendFoldedClass(r).cleanClass().toArray()), this.appendClassWithSign(r, t.sign);
	}
	toString() {
		return e.charClassToString(this.r, this.len);
	}
}, kC = class {
	constructor(e) {
		this.str = e, this.position = 0;
	}
	pos() {
		return this.position;
	}
	rewindTo(e) {
		this.position = e;
	}
	more() {
		return this.position < this.str.length;
	}
	peek() {
		return this.str.codePointAt(this.position);
	}
	skip(e) {
		this.position += e;
	}
	skipString(e) {
		this.position += e.length;
	}
	pop() {
		let e = this.str.codePointAt(this.position);
		return this.position += G.charCount(e), e;
	}
	lookingAt(e) {
		return this.str.startsWith(e, this.position);
	}
	rest() {
		return this.str.substring(this.position);
	}
	from(e) {
		return this.str.substring(e, this.position);
	}
	toString() {
		return this.rest();
	}
}, AC = class e {
	static ERR_INTERNAL_ERROR = "regexp/syntax: internal error";
	static ERR_INVALID_CHAR_RANGE = "invalid character class range";
	static ERR_INVALID_ESCAPE = "invalid escape sequence";
	static ERR_INVALID_NAMED_CAPTURE = "invalid named capture";
	static ERR_INVALID_PERL_OP = "invalid or unsupported Perl syntax";
	static ERR_INVALID_REPEAT_OP = "invalid nested repetition operator";
	static ERR_INVALID_REPEAT_SIZE = "invalid repeat count";
	static ERR_MISSING_BRACKET = "missing closing ]";
	static ERR_MISSING_PAREN = "missing closing )";
	static ERR_MISSING_REPEAT_ARGUMENT = "missing argument to repetition operator";
	static ERR_TRAILING_BACKSLASH = "trailing backslash at end of expression";
	static ERR_DUPLICATE_NAMED_CAPTURE = "duplicate capture group name";
	static ERR_UNEXPECTED_PAREN = "unexpected )";
	static ERR_NESTING_DEPTH = "expression nests too deeply";
	static ERR_LARGE = "expression too large";
	static ERR_INVALID_CAPTURE_IN_LOOKBEHIND = "invalid capture in lookbehind";
	static MAX_HEIGHT = 1e3;
	static MAX_SIZE = 3355443;
	static MAX_RUNES = 33554432;
	static ANY_TABLE = new H(new Uint32Array([
		0,
		W.MAX_RUNE,
		1
	]));
	static ASCII_TABLE = new H(new Uint32Array([
		0,
		127,
		1
	]));
	static ASCII_FOLD_TABLE = new H(new Uint32Array([
		0,
		127,
		1,
		383,
		383,
		1,
		8490,
		8490,
		1
	]));
	static unicodeTable(t) {
		return t === "Any" ? {
			tab: e.ANY_TABLE,
			fold: e.ANY_TABLE,
			sign: 1
		} : t === "Ascii" ? {
			tab: e.ASCII_TABLE,
			fold: e.ASCII_FOLD_TABLE,
			sign: 1
		} : t === "Assigned" ? {
			tab: _S.CATEGORIES.get("Cn"),
			fold: _S.CATEGORIES.get("Cn"),
			sign: -1
		} : t === "Lc" ? {
			tab: _S.CATEGORIES.get("LC"),
			fold: _S.FOLD_CATEGORIES.get("LC"),
			sign: 1
		} : _S.CATEGORIES.has(t) ? {
			tab: _S.CATEGORIES.get(t),
			fold: _S.FOLD_CATEGORIES.get(t),
			sign: 1
		} : _S.SCRIPTS.has(t) ? {
			tab: _S.SCRIPTS.get(t),
			fold: _S.FOLD_SCRIPT.get(t),
			sign: 1
		} : null;
	}
	static minFoldRune(e) {
		if (e < W.MIN_FOLD || e > W.MAX_FOLD) return e;
		let t = e, n = e;
		for (e = W.simpleFold(e); e !== n; e = W.simpleFold(e)) t > e && (t = e);
		return t;
	}
	static leadingRegexp(e) {
		if (e.op === Y.Op.EMPTY_MATCH) return null;
		if (e.op === Y.Op.CONCAT && e.subs.length > 0) {
			let t = e.subs[0];
			return t.op === Y.Op.EMPTY_MATCH ? null : t;
		}
		return e;
	}
	static literalRegexp(e, t) {
		let n = new Y(Y.Op.LITERAL);
		return n.flags = t, n.runes = G.stringToRunes(e), n;
	}
	static parse(t, n) {
		return new e(t, n).parseInternal();
	}
	static parseRepeat(t) {
		let n = t.pos();
		if (!t.more() || !t.lookingAt("{")) return -1;
		t.skip(1);
		let r = e.parseInt(t);
		if (r === -1 || !t.more()) return -1;
		let i;
		if (!t.lookingAt(",")) i = r;
		else {
			if (t.skip(1), !t.more()) return -1;
			if (t.lookingAt("}")) i = -1;
			else if ((i = e.parseInt(t)) === -1) return -1;
		}
		if (!t.more() || !t.lookingAt("}")) return -1;
		if (t.skip(1), r < 0 || r > 1e3 || i === -2 || i > 1e3 || i >= 0 && r > i) throw new q(e.ERR_INVALID_REPEAT_SIZE, t.from(n));
		return r << 16 | i & W.MAX_BMP;
	}
	static isValidCaptureName(e) {
		if (e.length === 0) return !1;
		for (let t = 0; t < e.length; t++) {
			let n = e.codePointAt(t);
			if (n !== V.CODES.get("_") && !G.isalnum(n)) return !1;
		}
		return !0;
	}
	static parseInt(e) {
		let t = e.pos();
		for (; e.more() && e.peek() >= V.CODES.get("0") && e.peek() <= V.CODES.get("9");) e.skip(1);
		let n = e.from(t);
		return n.length === 0 || n.length > 1 && n.codePointAt(0) === V.CODES.get("0") ? -1 : n.length > 8 ? -2 : parseInt(n, 10);
	}
	static isCharClass(e) {
		return e.op === Y.Op.LITERAL && e.runes.length === 1 || e.op === Y.Op.CHAR_CLASS || e.op === Y.Op.ANY_CHAR_NOT_NL || e.op === Y.Op.ANY_CHAR;
	}
	static matchRune(e, t) {
		switch (e.op) {
			case Y.Op.LITERAL: return e.runes.length === 1 && e.runes[0] === t;
			case Y.Op.CHAR_CLASS:
				for (let n = 0; n < e.runes.length; n += 2) if (e.runes[n] <= t && t <= e.runes[n + 1]) return !0;
				return !1;
			case Y.Op.ANY_CHAR_NOT_NL: return t !== V.CODES.get("\n");
			case Y.Op.ANY_CHAR: return !0;
		}
		return !1;
	}
	static mergeCharClass(t, n) {
		switch (t.op) {
			case Y.Op.ANY_CHAR: break;
			case Y.Op.ANY_CHAR_NOT_NL:
				e.matchRune(n, V.CODES.get("\n")) && (t.op = Y.Op.ANY_CHAR);
				break;
			case Y.Op.CHAR_CLASS:
				t.runes = n.op === Y.Op.LITERAL ? new OC(t.runes).appendLiteral(n.runes[0], n.flags).toArray() : new OC(t.runes).appendClass(n.runes).toArray();
				break;
			case Y.Op.LITERAL:
				if (n.runes[0] === t.runes[0] && n.flags === t.flags) break;
				t.op = Y.Op.CHAR_CLASS, t.runes = new OC().appendLiteral(t.runes[0], t.flags).appendLiteral(n.runes[0], n.flags).toArray();
		}
	}
	static parseEscape(t) {
		let n = t.pos();
		if (t.skip(1), !t.more()) throw new q(e.ERR_TRAILING_BACKSLASH);
		let r = t.pop();
		bigswitch: switch (r) {
			case V.CODES.get("1"):
			case V.CODES.get("2"):
			case V.CODES.get("3"):
			case V.CODES.get("4"):
			case V.CODES.get("5"):
			case V.CODES.get("6"):
			case V.CODES.get("7"): if (!t.more() || t.peek() < V.CODES.get("0") || t.peek() > V.CODES.get("7")) break;
			case V.CODES.get("0"): {
				let e = r - V.CODES.get("0");
				for (let n = 1; n < 3 && !(!t.more() || t.peek() < V.CODES.get("0") || t.peek() > V.CODES.get("7")); n++) e = e * 8 + t.peek() - V.CODES.get("0"), t.skip(1);
				return e;
			}
			case V.CODES.get("x"): {
				if (!t.more()) break;
				if (r = t.pop(), r === V.CODES.get("{")) {
					let e = 0, n = 0;
					for (;;) {
						if (!t.more()) break bigswitch;
						if (r = t.pop(), r === V.CODES.get("}")) break;
						let i = G.unhex(r);
						if (i < 0 || (n = n * 16 + i, n > W.MAX_RUNE)) break bigswitch;
						e++;
					}
					if (e === 0) break bigswitch;
					return n;
				}
				let e = G.unhex(r);
				if (!t.more()) break;
				r = t.pop();
				let n = G.unhex(r);
				if (e < 0 || n < 0) break;
				return e * 16 + n;
			}
			case V.CODES.get("a"): return V.CODES.get("\x07");
			case V.CODES.get("f"): return V.CODES.get("\f");
			case V.CODES.get("n"): return V.CODES.get("\n");
			case V.CODES.get("r"): return V.CODES.get("\r");
			case V.CODES.get("t"): return V.CODES.get("	");
			case V.CODES.get("v"): return V.CODES.get("\v");
			default: if (r <= W.MAX_ASCII && !G.isalnum(r)) return r;
		}
		throw new q(e.ERR_INVALID_ESCAPE, t.from(n));
	}
	static parseClassChar(t, n) {
		if (!t.more()) throw new q(e.ERR_MISSING_BRACKET, t.from(n));
		return t.lookingAt("\\") ? e.parseEscape(t) : t.pop();
	}
	static concatRunes(e, t) {
		for (let n = 0; n < t.length; n++) e.push(t[n]);
		return e;
	}
	static hasCapture(t) {
		if (t === null) return !1;
		if (t.op === Y.Op.CAPTURE) return !0;
		if (t.subs) {
			for (let n of t.subs) if (e.hasCapture(n)) return !0;
		}
		return !1;
	}
	constructor(e, t = 0) {
		this.wholeRegexp = e, this.flags = t, this.numCap = 0, this.namedGroups = Object.create(null), this.stack = [], this.free = null, this.numRegexp = 0, this.numRunes = 0, this.repeats = 0, this.height = null, this.size = null, this.nlb = 0;
	}
	newRegexp(e) {
		let t = this.free;
		return t !== null && t.subs !== null && t.subs.length > 0 ? (this.free = t.subs[0], t.reinit(), t.op = e) : (t = new Y(e), this.numRegexp += 1), t;
	}
	reuse(e) {
		this.height !== null && this.height.has(e) && this.height.delete(e), e.subs !== null && e.subs.length > 0 && (e.subs[0] = this.free), this.free = e;
	}
	checkLimits(t) {
		if (this.numRunes > e.MAX_RUNES) throw new q(e.ERR_LARGE);
		this.checkSize(t), this.checkHeight(t);
	}
	checkSize(t) {
		if (this.size === null) {
			if (this.repeats === 0 && (this.repeats = 1), t.op === Y.Op.REPEAT) {
				let n = t.max;
				n === -1 && (n = t.min), n <= 0 && (n = 1), n > Math.floor(e.MAX_SIZE / this.repeats) ? this.repeats = e.MAX_SIZE : this.repeats *= n;
			}
			if (this.numRegexp < Math.floor(e.MAX_SIZE / this.repeats)) return;
			this.size = /* @__PURE__ */ new Map();
			for (let e of this.stack) this.checkSize(e);
		}
		if (this.calcSize(t, !0) > e.MAX_SIZE) throw new q(e.ERR_LARGE);
	}
	calcSize(e, t = !1) {
		if (!t && this.size !== null && this.size.has(e)) return this.size.get(e);
		let n = 0;
		switch (e.op) {
			case Y.Op.LITERAL:
				n = e.runes.length;
				break;
			case Y.Op.PLB:
			case Y.Op.NLB:
			case Y.Op.CAPTURE:
			case Y.Op.STAR:
				n = 2 + this.calcSize(e.subs[0]);
				break;
			case Y.Op.PLUS:
			case Y.Op.QUEST:
				n = 1 + this.calcSize(e.subs[0]);
				break;
			case Y.Op.CONCAT:
				for (let t of e.subs) n += this.calcSize(t);
				break;
			case Y.Op.ALTERNATE:
				for (let t of e.subs) n += this.calcSize(t);
				e.subs.length > 1 && (n = n + e.subs.length - 1);
				break;
			case Y.Op.REPEAT: {
				let t = this.calcSize(e.subs[0]);
				if (e.max === -1) {
					n = e.min === 0 ? 2 + t : 1 + e.min * t;
					break;
				}
				n = e.max * t + (e.max - e.min);
				break;
			}
		}
		return n = Math.max(1, n), this.size === null && (this.size = /* @__PURE__ */ new Map()), this.size.set(e, n), n;
	}
	checkHeight(t) {
		if (!(this.numRegexp < e.MAX_HEIGHT)) {
			if (this.height === null) {
				this.height = /* @__PURE__ */ new Map();
				for (let e of this.stack) this.checkHeight(e);
			}
			if (this.calcHeight(t, !0) > e.MAX_HEIGHT) throw new q(e.ERR_NESTING_DEPTH);
		}
	}
	calcHeight(e, t = !1) {
		if (!t && this.height !== null && this.height.has(e)) return this.height.get(e);
		let n = 1;
		for (let t of e.subs) {
			let e = this.calcHeight(t);
			n < 1 + e && (n = 1 + e);
		}
		return this.height === null && (this.height = /* @__PURE__ */ new Map()), this.height.set(e, n), n;
	}
	pop() {
		return this.stack.pop();
	}
	popToPseudo() {
		let e = this.stack.length, t = e;
		for (; t > 0 && !Y.isPseudoOp(this.stack[t - 1].op);) t--;
		let n = this.stack.slice(t, e);
		return this.stack = this.stack.slice(0, t), n;
	}
	push(e) {
		if (this.numRunes += e.runes.length, e.op === Y.Op.CHAR_CLASS && e.runes.length === 2 && e.runes[0] === e.runes[1]) {
			if (this.maybeConcat(e.runes[0], this.flags & ~B.FOLD_CASE)) return null;
			e.op = Y.Op.LITERAL, e.runes = [e.runes[0]], e.flags = this.flags & ~B.FOLD_CASE;
		} else if (e.op === Y.Op.CHAR_CLASS && e.runes.length === 4 && e.runes[0] === e.runes[1] && e.runes[2] === e.runes[3] && W.simpleFold(e.runes[0]) === e.runes[2] && W.simpleFold(e.runes[2]) === e.runes[0] || e.op === Y.Op.CHAR_CLASS && e.runes.length === 2 && e.runes[0] + 1 === e.runes[1] && W.simpleFold(e.runes[0]) === e.runes[1] && W.simpleFold(e.runes[1]) === e.runes[0]) {
			if (this.maybeConcat(e.runes[0], this.flags | B.FOLD_CASE)) return null;
			e.op = Y.Op.LITERAL, e.runes = [e.runes[0]], e.flags = this.flags | B.FOLD_CASE;
		} else this.maybeConcat(-1, 0);
		return this.stack.push(e), this.checkLimits(e), e;
	}
	maybeConcat(t, n) {
		let r = this.stack.length;
		if (r < 2) return !1;
		let i = this.stack[r - 1], a = this.stack[r - 2];
		return i.op !== Y.Op.LITERAL || a.op !== Y.Op.LITERAL || (i.flags & B.FOLD_CASE) !== (a.flags & B.FOLD_CASE) ? !1 : (a.runes = e.concatRunes(a.runes, i.runes), t >= 0 ? (i.runes = [t], i.flags = n, !0) : (this.pop(), this.reuse(i), !1));
	}
	newLiteral(t, n) {
		let r = this.newRegexp(Y.Op.LITERAL);
		return r.flags = n, (n & B.FOLD_CASE) !== 0 && (t = e.minFoldRune(t)), r.runes = [t], r;
	}
	literal(e) {
		this.push(this.newLiteral(e, this.flags));
	}
	op(e) {
		let t = this.newRegexp(e);
		return t.flags = this.flags, this.push(t);
	}
	repeat(t, n, r, i, a, o) {
		let s = this.flags;
		if ((s & B.PERL_X) !== 0 && (a.more() && a.lookingAt("?") && (a.skip(1), s ^= B.NON_GREEDY), o !== -1)) throw new q(e.ERR_INVALID_REPEAT_OP, a.from(o));
		let c = this.stack.length;
		if (c === 0) throw new q(e.ERR_MISSING_REPEAT_ARGUMENT, a.from(i));
		let l = this.stack[c - 1];
		if (Y.isPseudoOp(l.op)) throw new q(e.ERR_MISSING_REPEAT_ARGUMENT, a.from(i));
		let u = this.newRegexp(t);
		if (u.min = n, u.max = r, u.flags = s, u.subs = [l], this.stack[c - 1] = u, this.checkLimits(u), t === Y.Op.REPEAT && (n >= 2 || r >= 2) && !this.repeatIsValid(u, 1e3)) throw new q(e.ERR_INVALID_REPEAT_SIZE, a.from(i));
	}
	repeatIsValid(e, t) {
		if (e.op === Y.Op.REPEAT) {
			let n = e.max;
			if (n === 0) return !0;
			if (n < 0 && (n = e.min), n > t) return !1;
			n > 0 && (t = Math.trunc(t / n));
		}
		for (let n of e.subs) if (!this.repeatIsValid(n, t)) return !1;
		return !0;
	}
	concat() {
		this.maybeConcat(-1, 0);
		let e = this.popToPseudo();
		return e.length === 0 ? this.push(this.newRegexp(Y.Op.EMPTY_MATCH)) : this.push(this.collapse(e, Y.Op.CONCAT));
	}
	alternate() {
		let e = this.popToPseudo();
		return e.length > 0 && this.cleanAlt(e[e.length - 1]), e.length === 0 ? this.push(this.newRegexp(Y.Op.NO_MATCH)) : this.push(this.collapse(e, Y.Op.ALTERNATE));
	}
	cleanAlt(e) {
		e.op === Y.Op.CHAR_CLASS && (e.runes = new OC(e.runes).cleanClass().toArray(), e.runes.length === 2 && e.runes[0] === 0 && e.runes[1] === W.MAX_RUNE ? (e.runes = [], e.op = Y.Op.ANY_CHAR) : e.runes.length === 4 && e.runes[0] === 0 && e.runes[1] === V.CODES.get("\n") - 1 && e.runes[2] === V.CODES.get("\n") + 1 && e.runes[3] === W.MAX_RUNE && (e.runes = [], e.op = Y.Op.ANY_CHAR_NOT_NL));
	}
	collapse(e, t) {
		if (e.length === 1) return e[0];
		let n = 0;
		for (let r of e) n += r.op === t ? r.subs.length : 1;
		let r = Array(n).fill(null), i = 0;
		for (let n of e) if (n.op === t) {
			for (let e = 0; e < n.subs.length; e++) r[i++] = n.subs[e];
			this.reuse(n);
		} else r[i++] = n;
		let a = this.newRegexp(t);
		if (a.subs = r, t === Y.Op.ALTERNATE && (a.subs = this.factor(a.subs), a.subs.length === 1)) {
			let e = a;
			a = a.subs[0], this.reuse(e);
		}
		return a;
	}
	factor(t) {
		if (t.length < 2) return t;
		let n = 0, r = t.length, i = 0, a = null, o = 0, s = 0, c = 0;
		for (let e = 0; e <= r; e++) {
			let l = null, u = 0, d = 0;
			if (e < r) {
				let r = t[n + e];
				if (r.op === Y.Op.CONCAT && r.subs.length > 0 && (r = r.subs[0]), r.op === Y.Op.LITERAL && (l = r.runes, u = r.runes.length, d = r.flags & B.FOLD_CASE), d === s) {
					let e = 0;
					for (; e < o && e < u && a[e] === l[e];) e++;
					if (e > 0) {
						o = e;
						continue;
					}
				}
			}
			if (e !== c) {
				if (e === c + 1) t[i++] = t[n + c];
				else {
					let r = this.newRegexp(Y.Op.LITERAL);
					r.flags = s, r.runes = a.slice(0, o);
					for (let r = c; r < e; r++) t[n + r] = this.removeLeadingString(t[n + r], o), this.checkLimits(t[n + r]);
					let l = this.collapse(t.slice(n + c, n + e), Y.Op.ALTERNATE), u = this.newRegexp(Y.Op.CONCAT);
					u.subs = [r, l], t[i++] = u;
				}
			}
			c = e, a = l, o = u, s = d;
		}
		r = i, n = 0, c = 0, i = 0;
		let l = null;
		for (let a = 0; a <= r; a++) {
			let o = null;
			if (!(a < r && (o = e.leadingRegexp(t[n + a]), l !== null && l.equals(o) && (e.isCharClass(l) || l.op === Y.Op.REPEAT && l.min === l.max && e.isCharClass(l.subs[0]))))) {
				if (a !== c) {
					if (a === c + 1) t[i++] = t[n + c];
					else {
						let e = l;
						for (let e = c; e < a; e++) {
							let r = e !== c;
							t[n + e] = this.removeLeadingRegexp(t[n + e], r), this.checkLimits(t[n + e]);
						}
						let r = this.collapse(t.slice(n + c, n + a), Y.Op.ALTERNATE), o = this.newRegexp(Y.Op.CONCAT);
						o.subs = [e, r], t[i++] = o;
					}
				}
				c = a, l = o;
			}
		}
		r = i, n = 0, c = 0, i = 0;
		for (let a = 0; a <= r; a++) if (!(a < r && e.isCharClass(t[n + a]))) {
			if (a !== c) {
				if (a === c + 1) t[i++] = t[n + c];
				else {
					let r = c;
					for (let e = c + 1; e < a; e++) {
						let i = t[n + r], a = t[n + e];
						(i.op < a.op || i.op === a.op && (i.runes === null ? 0 : i.runes.length) < (a.runes === null ? 0 : a.runes.length)) && (r = e);
					}
					let o = t[n + c];
					t[n + c] = t[n + r], t[n + r] = o;
					for (let r = c + 1; r < a; r++) e.mergeCharClass(t[n + c], t[n + r]), this.reuse(t[n + r]);
					this.cleanAlt(t[n + c]), t[i++] = t[n + c];
				}
			}
			a < r && (t[i++] = t[n + a]), c = a + 1;
		}
		r = i, n = 0, c = 0, i = 0;
		for (let e = 0; e < r; ++e) e + 1 < r && t[n + e].op === Y.Op.EMPTY_MATCH && t[n + e + 1].op === Y.Op.EMPTY_MATCH || (t[i++] = t[n + e]);
		return r = i, n = 0, t.slice(n, r);
	}
	removeLeadingString(e, t) {
		if (e.op === Y.Op.CONCAT && e.subs.length > 0) {
			let n = this.removeLeadingString(e.subs[0], t);
			if (e.subs[0] = n, n.op === Y.Op.EMPTY_MATCH) switch (this.reuse(n), e.subs.length) {
				case 0:
				case 1:
					e.op = Y.Op.EMPTY_MATCH, e.subs = Y.emptySubs();
					break;
				case 2: {
					let t = e;
					e = e.subs[1], this.reuse(t);
					break;
				}
				default: e.subs = e.subs.slice(1, e.subs.length);
			}
			return e;
		}
		return e.op === Y.Op.LITERAL && (e.runes = e.runes.slice(t, e.runes.length), e.runes.length === 0 && (e.op = Y.Op.EMPTY_MATCH)), e;
	}
	removeLeadingRegexp(e, t) {
		if (e.op === Y.Op.CONCAT && e.subs.length > 0) {
			switch (t && this.reuse(e.subs[0]), e.subs = e.subs.slice(1, e.subs.length), e.subs.length) {
				case 0:
					e.op = Y.Op.EMPTY_MATCH, e.subs = Y.emptySubs();
					break;
				case 1: {
					let t = e;
					e = e.subs[0], this.reuse(t);
					break;
				}
			}
			return e;
		}
		return t && this.reuse(e), this.newRegexp(Y.Op.EMPTY_MATCH);
	}
	parseInternal() {
		if ((this.flags & B.LITERAL) !== 0) return e.literalRegexp(this.wholeRegexp, this.flags);
		let t = -1, n = -1, r = -1, i = new kC(this.wholeRegexp);
		for (; i.more();) {
			let a = -1;
			bigswitch: switch (i.peek()) {
				case V.CODES.get("("):
					if ((this.flags & B.LOOKBEHIND) !== 0) {
						if (i.lookingAt("(?<=")) {
							this.parsePosLookBehind(), i.skip(4);
							break;
						}
						if (i.lookingAt("(?<!")) {
							this.parseNegLookBehind(), i.skip(4);
							break;
						}
					}
					if ((this.flags & B.PERL_X) !== 0 && i.lookingAt("(?")) {
						this.parsePerlFlags(i);
						break;
					}
					this.op(Y.Op.LEFT_PAREN).cap = ++this.numCap, i.skip(1);
					break;
				case V.CODES.get("|"):
					this.parseVerticalBar(), i.skip(1);
					break;
				case V.CODES.get(")"):
					this.parseRightParen(), i.skip(1);
					break;
				case V.CODES.get("^"):
					(this.flags & B.ONE_LINE) === 0 ? this.op(Y.Op.BEGIN_LINE) : this.op(Y.Op.BEGIN_TEXT), i.skip(1);
					break;
				case V.CODES.get("$"):
					(this.flags & B.ONE_LINE) === 0 ? this.op(Y.Op.END_LINE) : this.op(Y.Op.END_TEXT).flags |= B.WAS_DOLLAR, i.skip(1);
					break;
				case V.CODES.get("."):
					(this.flags & B.DOT_NL) === 0 ? this.op(Y.Op.ANY_CHAR_NOT_NL) : this.op(Y.Op.ANY_CHAR), i.skip(1);
					break;
				case V.CODES.get("["):
					this.parseClass(i);
					break;
				case V.CODES.get("*"):
				case V.CODES.get("+"):
				case V.CODES.get("?"): {
					a = i.pos();
					let e = null;
					switch (i.pop()) {
						case V.CODES.get("*"):
							e = Y.Op.STAR;
							break;
						case V.CODES.get("+"):
							e = Y.Op.PLUS;
							break;
						case V.CODES.get("?"): e = Y.Op.QUEST;
					}
					this.repeat(e, n, r, a, i, t);
					break;
				}
				case V.CODES.get("{"): {
					a = i.pos();
					let o = e.parseRepeat(i);
					if (o < 0) {
						i.rewindTo(a), this.literal(i.pop());
						break;
					}
					n = o >> 16, r = (o & W.MAX_BMP) << 16 >> 16, this.repeat(Y.Op.REPEAT, n, r, a, i, t);
					break;
				}
				case V.CODES.get("\\"): {
					let t = i.pos();
					if (i.skip(1), (this.flags & B.PERL_X) !== 0 && i.more()) switch (i.pop()) {
						case V.CODES.get("A"):
							this.op(Y.Op.BEGIN_TEXT);
							break bigswitch;
						case V.CODES.get("b"):
							this.op(Y.Op.WORD_BOUNDARY);
							break bigswitch;
						case V.CODES.get("B"):
							this.op(Y.Op.NO_WORD_BOUNDARY);
							break bigswitch;
						case V.CODES.get("C"): throw new q(e.ERR_INVALID_ESCAPE, "\\C");
						case V.CODES.get("Q"): {
							let e = i.rest(), t = e.indexOf("\\E");
							t >= 0 ? (e = e.substring(0, t), i.skipString(e), i.skipString("\\E")) : i.skipString(e);
							let n = 0;
							for (; n < e.length;) {
								let t = e.codePointAt(n);
								this.literal(t), n += G.charCount(t);
							}
							break bigswitch;
						}
						case V.CODES.get("z"):
							this.op(Y.Op.END_TEXT);
							break bigswitch;
						default: i.rewindTo(t);
					}
					else i.rewindTo(t);
					let n = this.newRegexp(Y.Op.CHAR_CLASS);
					if (n.flags = this.flags, i.lookingAt("\\p") || i.lookingAt("\\P")) {
						let e = new OC();
						if (this.parseUnicodeClass(i, e)) {
							n.runes = e.toArray(), this.push(n);
							break bigswitch;
						}
					}
					let r = new OC();
					if (this.parsePerlClassEscape(i, r)) {
						n.runes = r.toArray(), this.push(n);
						break bigswitch;
					}
					i.rewindTo(t), this.reuse(n), this.literal(e.parseEscape(i));
					break;
				}
				default: this.literal(i.pop());
			}
			t = a;
		}
		if (this.concat(), this.swapVerticalBar() && this.pop(), this.alternate(), this.stack.length !== 1) throw new q(e.ERR_MISSING_PAREN, this.wholeRegexp);
		return this.stack[0].namedGroups = this.namedGroups, this.stack[0];
	}
	parsePerlFlags(t) {
		let n = t.pos(), r = t.rest();
		if (r.startsWith("(?P<") || r.startsWith("(?<")) {
			let n = r.charAt(2) === "P" ? 4 : 3, i = r.indexOf(">");
			if (i < 0) throw new q(e.ERR_INVALID_NAMED_CAPTURE, r);
			let a = r.substring(n, i);
			if (t.skipString(a), t.skip(n + 1), !e.isValidCaptureName(a)) throw new q(e.ERR_INVALID_NAMED_CAPTURE, r.substring(0, i + 1));
			let o = this.op(Y.Op.LEFT_PAREN);
			if (o.cap = ++this.numCap, this.namedGroups[a]) throw new q(e.ERR_DUPLICATE_NAMED_CAPTURE, a);
			this.namedGroups[a] = this.numCap, o.name = a;
			return;
		}
		t.skip(2);
		let i = this.flags, a = 1, o = !1;
		loop: for (; t.more();) {
			let e = t.pop();
			switch (e) {
				case V.CODES.get("i"):
					i |= B.FOLD_CASE, o = !0;
					break;
				case V.CODES.get("m"):
					i &= ~B.ONE_LINE, o = !0;
					break;
				case V.CODES.get("s"):
					i |= B.DOT_NL, o = !0;
					break;
				case V.CODES.get("U"):
					i |= B.NON_GREEDY, o = !0;
					break;
				case V.CODES.get("-"):
					if (a < 0) break loop;
					a = -1, i = ~i, o = !1;
					break;
				case V.CODES.get(":"):
				case V.CODES.get(")"):
					if (a < 0) {
						if (!o) break loop;
						i = ~i;
					}
					e === V.CODES.get(":") && this.op(Y.Op.LEFT_PAREN), this.flags = i;
					return;
				default: break loop;
			}
		}
		throw new q(e.ERR_INVALID_PERL_OP, t.from(n));
	}
	parsePosLookBehind() {
		let e = this.newRegexp(Y.Op.LEFT_PAREN);
		return e.flags = this.flags, e.lb = ++this.nlb, this.push(e);
	}
	parseNegLookBehind() {
		let e = this.newRegexp(Y.Op.LEFT_PAREN);
		return e.flags = this.flags, e.lb = -++this.nlb, this.push(e);
	}
	parseVerticalBar() {
		this.concat(), this.swapVerticalBar() || this.op(Y.Op.VERTICAL_BAR);
	}
	swapVerticalBar() {
		let t = this.stack.length;
		if (t >= 3 && this.stack[t - 2].op === Y.Op.VERTICAL_BAR && e.isCharClass(this.stack[t - 1]) && e.isCharClass(this.stack[t - 3])) {
			let n = this.stack[t - 1], r = this.stack[t - 3];
			if (n.op > r.op) {
				let e = r;
				r = n, n = e, this.stack[t - 3] = r;
			}
			return e.mergeCharClass(r, n), this.reuse(n), this.pop(), !0;
		}
		if (t >= 2) {
			let e = this.stack[t - 1], n = this.stack[t - 2];
			if (n.op === Y.Op.VERTICAL_BAR) return t >= 3 && this.cleanAlt(this.stack[t - 3]), this.stack[t - 2] = e, this.stack[t - 1] = n, !0;
		}
		return !1;
	}
	parseRightParen() {
		if (this.concat(), this.swapVerticalBar() && this.pop(), this.alternate(), this.stack.length < 2) throw new q(e.ERR_UNEXPECTED_PAREN, this.wholeRegexp);
		let t = this.pop(), n = this.pop();
		if (n.op !== Y.Op.LEFT_PAREN) throw new q(e.ERR_UNEXPECTED_PAREN, this.wholeRegexp);
		if (this.flags = n.flags, n.lb !== 0) {
			if (e.hasCapture(t)) throw new q(e.ERR_INVALID_CAPTURE_IN_LOOKBEHIND, this.wholeRegexp);
			n.op = n.lb > 0 ? Y.Op.PLB : Y.Op.NLB, n.subs = [t], this.push(n);
			return;
		}
		n.cap === 0 ? this.push(t) : (n.op = Y.Op.CAPTURE, n.subs = [t], this.push(n));
	}
	parsePerlClassEscape(e, t) {
		let n = e.pos();
		if ((this.flags & B.PERL_X) === 0 || !e.more() || e.pop() !== V.CODES.get("\\") || !e.more()) return !1;
		e.pop();
		let r = e.from(n), i = fC.has(r) ? fC.get(r) : null;
		return i !== null && (t.appendGroup(i, (this.flags & B.FOLD_CASE) !== 0), !0);
	}
	parseNamedClass(t, n) {
		let r = t.rest(), i = r.indexOf(":]");
		if (i < 0) return !1;
		let a = r.substring(0, i + 2);
		t.skipString(a);
		let o = DC.has(a) ? DC.get(a) : null;
		if (o === null) throw new q(e.ERR_INVALID_CHAR_RANGE, a);
		return n.appendGroup(o, (this.flags & B.FOLD_CASE) !== 0), !0;
	}
	parseUnicodeClass(t, n) {
		let r = t.pos();
		if ((this.flags & B.UNICODE_GROUPS) === 0 || !t.lookingAt("\\p") && !t.lookingAt("\\P")) return !1;
		t.skip(1);
		let i = 1, a = t.pop();
		if (a === V.CODES.get("P") && (i = -1), !t.more()) throw t.rewindTo(r), new q(e.ERR_INVALID_CHAR_RANGE, t.rest());
		a = t.pop();
		let o;
		if (a !== V.CODES.get("{")) o = G.runeToString(a);
		else {
			let n = t.rest(), i = n.indexOf("}");
			if (i < 0) throw t.rewindTo(r), new q(e.ERR_INVALID_CHAR_RANGE, t.rest());
			o = n.substring(0, i), t.skipString(o), t.skip(1);
		}
		o.length !== 0 && o.codePointAt(0) === V.CODES.get("^") && (i = 0 - i, o = o.substring(1));
		let s = e.unicodeTable(o);
		if (s === null) throw new q(e.ERR_INVALID_CHAR_RANGE, t.from(r));
		s.sign < 0 && (i = 0 - i);
		let c = s.tab, l = s.fold;
		if ((this.flags & B.FOLD_CASE) === 0 || l === null) n.appendTableWithSign(c, i);
		else {
			let e = new OC().appendTable(c).appendTable(l).cleanClass().toArray();
			n.appendClassWithSign(e, i);
		}
		return !0;
	}
	parseClass(t) {
		let n = t.pos();
		t.skip(1);
		let r = this.newRegexp(Y.Op.CHAR_CLASS);
		r.flags = this.flags;
		let i = new OC(), a = 1;
		t.more() && t.lookingAt("^") && (a = -1, t.skip(1), (this.flags & B.CLASS_NL) === 0 && i.appendRange(V.CODES.get("\n"), V.CODES.get("\n")));
		let o = !0;
		for (; !t.more() || t.peek() !== V.CODES.get("]") || o;) {
			if (t.more() && t.lookingAt("-") && (this.flags & B.PERL_X) === 0 && !o) {
				let r = t.rest();
				if (r === "-" || !r.startsWith("-]")) throw t.rewindTo(n), new q(e.ERR_INVALID_CHAR_RANGE, t.rest());
			}
			o = !1;
			let r = t.pos();
			if (t.lookingAt("[:")) {
				if (this.parseNamedClass(t, i)) continue;
				t.rewindTo(r);
			}
			if (this.parseUnicodeClass(t, i) || this.parsePerlClassEscape(t, i)) continue;
			t.rewindTo(r);
			let a = e.parseClassChar(t, n), s = a;
			if (t.more() && t.lookingAt("-")) {
				if (t.skip(1), t.more() && t.lookingAt("]")) t.skip(-1);
				else if (s = e.parseClassChar(t, n), s < a) throw new q(e.ERR_INVALID_CHAR_RANGE, t.from(r));
			}
			(this.flags & B.FOLD_CASE) === 0 ? i.appendRange(a, s) : i.appendFoldedRange(a, s);
		}
		t.skip(1), i.cleanClass(), a < 0 && i.negateClass(), r.runes = i.toArray(), this.push(r);
	}
}, jC = class e {
	static initTest(t) {
		let n = e.compile(t), r = new e(n.expr, n.prog, n.numSubexp, n.longest);
		return r.cond = n.cond, r.prefix = n.prefix, r.prefixUTF8 = n.prefixUTF8, r.prefixComplete = n.prefixComplete, r.prefixRune = n.prefixRune, r.prefilter = n.prefilter, r;
	}
	static compile(t) {
		return e.compileImpl(t, B.PERL, !1);
	}
	static compilePOSIX(t) {
		return e.compileImpl(t, B.POSIX, !0);
	}
	static compileImpl(t, n, r) {
		let i = AC.parse(t, n), a = i.maxCap();
		i = cC.simplify(i);
		let o = rC.build(i), s = sC.compileRegexp(i), c = new e(t, s, a, r);
		c.prefilter = o.type === X.Type.NONE ? null : o;
		let [l, u] = s.prefix();
		return c.prefixComplete = l, c.prefix = u, c.prefixUTF8 = G.stringToUtf8ByteArray(c.prefix), c.prefix.length > 0 && (c.prefixRune = c.prefix.codePointAt(0)), c.namedGroups = i.namedGroups, c;
	}
	static match(t, n) {
		return e.compile(t).match(n);
	}
	constructor(e, t, n = 0, r = 0) {
		this.expr = e, this.prog = t, this.numSubexp = n, this.longest = r, this.cond = t.startCond(), this.prefix = null, this.prefixUTF8 = null, this.prefixComplete = !1, this.prefixRune = 0, this.machinePool = [], this.dfa = new VS(this.prog), this.onepass = tC.compile(this.prog), this.prefilter = null;
	}
	matchPrefixComplete(e, t, n, r) {
		if ((n === B.ANCHOR_START || n === B.ANCHOR_BOTH) && t !== 0) return null;
		let i = -1, a = -1, o = e.prefixLength(this);
		if (n === B.UNANCHORED) {
			let n = e.index(this, t);
			if (n < 0) return null;
			i = t + n, a = i + o;
		} else if (n === B.ANCHOR_BOTH) {
			if (e.endPos() !== o || e.index(this, 0) !== 0) return null;
			i = 0, a = o;
		} else if (n === B.ANCHOR_START) {
			if (e.index(this, 0) !== 0) return null;
			i = 0, a = o;
		}
		if (i < 0) return null;
		if (r > 0) {
			let e = new Int32Array(r).fill(-1);
			return e[0] = i, e[1] = a, Array.from(e);
		}
		return [];
	}
	executeEngine(e, t, n, r) {
		if (this.prefixComplete && (r === 0 || this.numSubexp === 0)) return this.matchPrefixComplete(e, t, n, r);
		if (this.prefilter !== null && n === B.UNANCHORED && !this.prefilter.eval(e, t)) return null;
		if (this.onepass !== null) return tC.execute(this, e, t, n, r);
		if (r > 0) return this.prog.numLb === 0 && e.endPos() <= JS.maxBitStateLen(this.prog) ? JS.execute(this, e, t, n, r) : this.doExecuteNFA(e, t, n, r);
		if (this.prog.numLb === 0) {
			let i = this.dfa.match(e, t, n);
			if (i !== null) return i ? [] : null;
			if (e.endPos() <= JS.maxBitStateLen(this.prog)) return JS.execute(this, e, t, n, r);
		}
		return this.doExecuteNFA(e, t, n, r);
	}
	numberOfCapturingGroups() {
		return this.numSubexp;
	}
	numberOfInstructions() {
		return this.prog.numInst();
	}
	get() {
		return this.machinePool.length > 0 ? this.machinePool.pop() : null;
	}
	reset() {
		this.machinePool.length = 0;
	}
	put(e) {
		this.machinePool.push(e);
	}
	toString() {
		return this.expr;
	}
	doExecuteNFA(e, t, n, r) {
		let i = this.get();
		i ||= LS.fromRE2(this), i.init(r);
		let a = i.match(e, t, n) ? i.submatches() : null;
		return this.put(i), a;
	}
	match(e) {
		return this.executeEngine(K.fromUTF16(e), 0, B.UNANCHORED, 0) !== null;
	}
	matchWithGroup(e, t, n, r, i) {
		return e instanceof CS || (e = G.isByteArray(e) ? ES.utf8(e) : ES.utf16(e)), this.matchMachineInput(e, t, n, r, i);
	}
	matchMachineInput(e, t, n, r, i) {
		if (t > n) return [!1, null];
		let a = e.isUTF16Encoding() ? K.fromUTF16(e.asCharSequence(), 0, n) : K.fromUTF8(e.asBytes(), 0, n), o = this.executeEngine(a, t, r, 2 * i);
		return o === null ? [!1, null] : [!0, o];
	}
	matchUTF8(e) {
		return this.executeEngine(K.fromUTF8(e), 0, B.UNANCHORED, 0) !== null;
	}
	replaceAll(e, t) {
		return this.replaceAllFunc(e, () => t, 2 * e.length + 1);
	}
	replaceFirst(e, t) {
		return this.replaceAllFunc(e, () => t, 1);
	}
	replaceAllFunc(e, t, n) {
		let r = 0, i = 0, a = "", o = K.fromUTF16(e), s = 0;
		for (; i <= e.length;) {
			let c = this.executeEngine(o, i, B.UNANCHORED, 2);
			if (c === null || c.length === 0) break;
			a += e.substring(r, c[0]), (c[1] > r || c[0] === 0) && (a += t(e.substring(c[0], c[1])), s++), r = c[1];
			let l = o.step(i) & 7;
			if (i + l > c[1] ? i += l : i + 1 > c[1] ? i++ : i = c[1], s >= n) break;
		}
		return a += e.substring(r), a;
	}
	pad(e) {
		if (e === null) return null;
		let t = (1 + this.numSubexp) * 2;
		if (e.length < t) {
			let n = Array(t).fill(-1);
			for (let t = 0; t < e.length; t++) n[t] = e[t];
			e = n;
		}
		return e;
	}
	allMatches(e, t, n = (e) => e) {
		let r = [], i = e.endPos();
		t < 0 && (t = i + 1);
		let a = 0, o = 0, s = -1;
		for (; o < t && a <= i;) {
			let t = this.executeEngine(e, a, B.UNANCHORED, this.prog.numCap);
			if (t === null || t.length === 0) break;
			let c = !0;
			if (t[1] === a) {
				t[0] === s && (c = !1);
				let n = e.step(a);
				n < 0 ? a = i + 1 : a += n & 7;
			} else a = t[1];
			s = t[1], c && (r.push(n(this.pad(t))), o++);
		}
		return r;
	}
	findUTF8(e) {
		let t = this.executeEngine(K.fromUTF8(e), 0, B.UNANCHORED, 2);
		return t === null ? null : e.slice(t[0], t[1]);
	}
	findUTF8Index(e) {
		let t = this.executeEngine(K.fromUTF8(e), 0, B.UNANCHORED, 2);
		return t === null ? null : t.slice(0, 2);
	}
	find(e) {
		let t = this.executeEngine(K.fromUTF16(e), 0, B.UNANCHORED, 2);
		return t === null ? "" : e.substring(t[0], t[1]);
	}
	findIndex(e) {
		return this.executeEngine(K.fromUTF16(e), 0, B.UNANCHORED, 2);
	}
	findUTF8Submatch(e) {
		let t = this.executeEngine(K.fromUTF8(e), 0, B.UNANCHORED, this.prog.numCap);
		if (t === null) return null;
		let n = Array(1 + this.numSubexp).fill(null);
		for (let r = 0; r < n.length; r++) 2 * r < t.length && t[2 * r] >= 0 && (n[r] = e.slice(t[2 * r], t[2 * r + 1]));
		return n;
	}
	findUTF8SubmatchIndex(e) {
		return this.pad(this.executeEngine(K.fromUTF8(e), 0, B.UNANCHORED, this.prog.numCap));
	}
	findSubmatch(e) {
		let t = this.executeEngine(K.fromUTF16(e), 0, B.UNANCHORED, this.prog.numCap);
		if (t === null) return null;
		let n = Array(1 + this.numSubexp).fill(null);
		for (let r = 0; r < n.length; r++) 2 * r < t.length && t[2 * r] >= 0 && (n[r] = e.substring(t[2 * r], t[2 * r + 1]));
		return n;
	}
	findSubmatchIndex(e) {
		return this.pad(this.executeEngine(K.fromUTF16(e), 0, B.UNANCHORED, this.prog.numCap));
	}
	findAllUTF8(e, t) {
		let n = this.allMatches(K.fromUTF8(e), t, (t) => e.slice(t[0], t[1]));
		return n.length === 0 ? null : n;
	}
	findAllUTF8Index(e, t) {
		let n = this.allMatches(K.fromUTF8(e), t, (e) => e.slice(0, 2));
		return n.length === 0 ? null : n;
	}
	findAll(e, t) {
		let n = this.allMatches(K.fromUTF16(e), t, (t) => e.substring(t[0], t[1]));
		return n.length === 0 ? null : n;
	}
	findAllIndex(e, t) {
		let n = this.allMatches(K.fromUTF16(e), t, (e) => e.slice(0, 2));
		return n.length === 0 ? null : n;
	}
	findAllUTF8Submatch(e, t) {
		let n = this.allMatches(K.fromUTF8(e), t, (t) => {
			let n = Array(t.length / 2 | 0).fill(null);
			for (let r = 0; r < n.length; r++) t[2 * r] >= 0 && (n[r] = e.slice(t[2 * r], t[2 * r + 1]));
			return n;
		});
		return n.length === 0 ? null : n;
	}
	findAllUTF8SubmatchIndex(e, t) {
		let n = this.allMatches(K.fromUTF8(e), t);
		return n.length === 0 ? null : n;
	}
	findAllSubmatch(e, t) {
		let n = this.allMatches(K.fromUTF16(e), t, (t) => {
			let n = Array(t.length / 2 | 0).fill(null);
			for (let r = 0; r < n.length; r++) t[2 * r] >= 0 && (n[r] = e.substring(t[2 * r], t[2 * r + 1]));
			return n;
		});
		return n.length === 0 ? null : n;
	}
	findAllSubmatchIndex(e, t) {
		let n = this.allMatches(K.fromUTF16(e), t);
		return n.length === 0 ? null : n;
	}
};
(class e {
	static UNANCHORED = B.UNANCHORED;
	static ANCHOR_START = B.ANCHOR_START;
	static ANCHOR_BOTH = B.ANCHOR_BOTH;
	constructor(t = e.UNANCHORED, n = 0, r = 8388608) {
		this.anchor = t, this.jsFlags = n, this.maxMem = r;
		let i = B.PERL;
		(n & cS.DISABLE_UNICODE_GROUPS) !== 0 && (i &= ~B.UNICODE_GROUPS), (n & cS.LOOKBEHINDS) !== 0 && (i |= B.LOOKBEHIND), this.re2Flags = i, this.regexps = [], this.prog = null, this.dfa = null, this.dummyRe2 = null;
	}
	add(e) {
		if (this.prog) throw new jS("Cannot add patterns after compile");
		let t = e;
		(this.jsFlags & cS.CASE_INSENSITIVE) !== 0 && (t = `(?i)${t}`), (this.jsFlags & cS.DOTALL) !== 0 && (t = `(?s)${t}`), (this.jsFlags & cS.MULTILINE) !== 0 && (t = `(?m)${t}`);
		let n = AC.parse(t, this.re2Flags);
		return this.regexps.push(cC.simplify(n)), this.regexps.length - 1;
	}
	compile() {
		this.prog || (this.prog = sC.compileSet(this.regexps), this.dfa = new VS(this.prog, this.maxMem), this.dummyRe2 = {
			prog: this.prog,
			cond: this.prog.startCond(),
			prefix: "",
			prefixRune: 0,
			longest: !1
		});
	}
	match(t) {
		this.prog || this.compile();
		let n = G.isByteArray(t) ? K.fromUTF8(t) : K.fromUTF16(t), r = B.UNANCHORED;
		this.anchor === e.ANCHOR_START ? r = B.ANCHOR_START : this.anchor === e.ANCHOR_BOTH && (r = B.ANCHOR_BOTH);
		let i = this.dfa.matchSet(n, 0, r);
		if (i !== null) return i;
		let a = LS.fromRE2(this.dummyRe2);
		return a.init(0), a.matchSet(n, 0, r);
	}
});
var MC = class e {
	static isHexadecimal(e) {
		return "0" <= e && e <= "9" || "A" <= e && e <= "F" || "a" <= e && e <= "f";
	}
	static translate(t) {
		let n = "";
		if (t instanceof RegExp && (t.ignoreCase && (n += "i"), t.multiline && (n += "m"), t.dotAll && (n += "s"), t = t.source), typeof t != "string") return t;
		let r = "", i = !1, a = t.length;
		a === 0 && (r = "(?:)", i = !0);
		let o = !1, s = 0;
		for (; s < a;) {
			let n = t[s];
			if (n === "\\") {
				if (s + 1 < a) switch (n = t[s + 1], n) {
					case "\\":
						r += "\\\\", s += 2;
						continue;
					case "c":
						if (s + 2 < a) {
							let e = t[s + 2].charCodeAt(0);
							if (e >= 65 && e <= 90 || e >= 97 && e <= 122) {
								let t = e % 32;
								r += "\\x", r += (t >> 4).toString(16).toUpperCase(), r += (t & 15).toString(16).toUpperCase(), s += 3, i = !0;
								continue;
							}
						}
						r += "c", s += 2, i = !0;
						continue;
					case "u":
						if (s + 2 < a) {
							if (t[s + 2] === "{") {
								let n = s + 3, o = !1, c = !1;
								for (; n < a;) {
									let r = t[n];
									if (r === "}") {
										c = !0;
										break;
									}
									if (!e.isHexadecimal(r)) break;
									o = !0, n++;
								}
								if (c && o) {
									r += "\\x", s += 2, i = !0;
									continue;
								}
							} else if (s + 5 < a) {
								let n = !0;
								for (let r = 0; r < 4; r++) if (!e.isHexadecimal(t[s + 2 + r])) {
									n = !1;
									break;
								}
								if (n) {
									r += "\\x{" + t.substring(s + 2, s + 6) + "}", s += 6, i = !0;
									continue;
								}
							}
						}
						r += "u", s += 2, i = !0;
						continue;
					case "x": {
						let n = !1;
						if (s + 2 < a && t[s + 2] === "{") {
							let r = s + 3, i = !1, o = !1;
							for (; r < a;) {
								let n = t[r];
								if (n === "}") {
									o = !0;
									break;
								}
								if (!e.isHexadecimal(n)) break;
								i = !0, r++;
							}
							o && i && (n = !0);
						} else s + 3 < a && e.isHexadecimal(t[s + 2]) && e.isHexadecimal(t[s + 3]) && (n = !0);
						n ? (r += "\\x", s += 2) : (r += "x", s += 2, i = !0);
						continue;
					}
					case "n":
					case "r":
					case "t":
					case "a":
					case "f":
					case "v":
					case "d":
					case "D":
					case "s":
					case "S":
					case "w":
					case "W":
					case "b":
					case "B":
					case "p":
					case "P":
					case "A":
					case "z":
					case "Q":
					case "E":
					case "0":
					case "1":
					case "2":
					case "3":
					case "4":
					case "5":
					case "6":
					case "7":
						r += "\\" + n, s += 2;
						continue;
					default: {
						let e = t.codePointAt(s + 1);
						if (e >= 48 && e <= 57 || e >= 65 && e <= 90 || e >= 97 && e <= 122) {
							let n = G.charCount(e);
							r += t.substring(s + 1, s + 1 + n), s += n + 1, i = !0;
						} else {
							r += "\\";
							let n = G.charCount(e);
							r += t.substring(s + 1, s + 1 + n), s += n + 1;
						}
						continue;
					}
				}
			} else if (n === "/") {
				r += "\\/", s += 1, i = !0;
				continue;
			} else if (n === "[") o = !0;
			else if (n === "]") o = !1;
			else if (!o && n === "(" && s + 2 < a && t[s + 1] === "?" && t[s + 2] === "<" && s + 3 < a && !"=!>)".includes(t[s + 3])) {
				r += "(?P<", s += 3, i = !0;
				continue;
			}
			let c = t.codePointAt(s), l = G.charCount(c);
			r += t.substring(s, s + l), s += l;
		}
		let c = i ? r : t;
		return n.length > 0 ? `(?${n})${c}` : c;
	}
}, NC = class e {
	static CASE_INSENSITIVE = cS.CASE_INSENSITIVE;
	static DOTALL = cS.DOTALL;
	static MULTILINE = cS.MULTILINE;
	static DISABLE_UNICODE_GROUPS = cS.DISABLE_UNICODE_GROUPS;
	static LONGEST_MATCH = cS.LONGEST_MATCH;
	static LOOKBEHINDS = cS.LOOKBEHINDS;
	static quote(e) {
		return G.quoteMeta(e);
	}
	static quoteReplacement(e, t = !1) {
		return FS.quoteReplacement(e, t);
	}
	static translateRegExp(e) {
		return MC.translate(e);
	}
	static compile(t, n = 0) {
		let r = t;
		if ((n & e.CASE_INSENSITIVE) !== 0 && (r = `(?i)${r}`), (n & e.DOTALL) !== 0 && (r = `(?s)${r}`), (n & e.MULTILINE) !== 0 && (r = `(?m)${r}`), (n & ~(e.MULTILINE | e.DOTALL | e.CASE_INSENSITIVE | e.DISABLE_UNICODE_GROUPS | e.LONGEST_MATCH | e.LOOKBEHINDS)) !== 0) throw new NS("Flags should only be a combination of MULTILINE, DOTALL, CASE_INSENSITIVE, DISABLE_UNICODE_GROUPS, LONGEST_MATCH, LOOKBEHINDS");
		let i = B.PERL;
		(n & e.DISABLE_UNICODE_GROUPS) !== 0 && (i &= ~B.UNICODE_GROUPS), (n & e.LOOKBEHINDS) !== 0 && (i |= B.LOOKBEHIND);
		let a = new e(t, n);
		return a.re2Input = jC.compileImpl(r, i, (n & e.LONGEST_MATCH) !== 0), a;
	}
	static matches(t, n) {
		return e.compile(t).testExact(n);
	}
	static initTest(t, n, r) {
		if (t == null) throw Error("pattern is null");
		if (r == null) throw Error("re2 is null");
		let i = new e(t, n);
		return i.re2Input = r, i;
	}
	constructor(e, t) {
		this.patternInput = e, this.flagsInput = t, this.re2Input = null;
	}
	reset() {
		this.re2Input.reset();
	}
	flags() {
		return this.flagsInput;
	}
	pattern() {
		return this.patternInput;
	}
	re2() {
		return this.re2Input;
	}
	matches(e) {
		return this.testExact(e);
	}
	matcher(e) {
		return G.isByteArray(e) && (e = ES.utf8(e)), new FS(this, e);
	}
	test(e) {
		return G.isByteArray(e) ? this.re2Input.matchUTF8(e) : this.re2Input.match(e);
	}
	testExact(e) {
		let t = G.isByteArray(e) ? K.fromUTF8(e) : K.fromUTF16(e);
		return this.re2Input.executeEngine(t, 0, B.ANCHOR_BOTH, 0) !== null;
	}
	exec(e) {
		let t = this.matcher(e);
		if (!t.find()) return null;
		let n = [t.group(0)];
		for (let e = 1; e <= t.groupCount(); e++) {
			let r = t.group(e);
			n.push(r === null ? void 0 : r);
		}
		n.index = t.start(0), n.input = e;
		let r = this.namedGroups();
		if (Object.keys(r).length > 0) {
			let e = t.getNamedGroups();
			for (let t in e) e[t] === null && (e[t] = void 0);
			n.groups = e;
		} else n.groups = void 0;
		return n;
	}
	split(e, t = 0) {
		let n = this.matcher(e), r = [], i = 0, a = 0;
		for (; n.find();) {
			if (a === 0 && n.end() === 0) {
				a = n.end();
				continue;
			}
			if (t > 0 && r.length === t - 1) break;
			if (a === n.start()) {
				if (t === 0) {
					i += 1, a = n.end();
					continue;
				}
			} else for (; i > 0;) r.push(""), --i;
			r.push(n.substring(a, n.start())), a = n.end();
		}
		if (t === 0 && a !== n.inputLength()) {
			for (; i > 0;) r.push(""), --i;
			r.push(n.substring(a, n.inputLength()));
		}
		return (t !== 0 || r.length === 0 && !(a === n.inputLength() && a > 0)) && r.push(n.substring(a, n.inputLength())), r;
	}
	*matchAll(e) {
		let t = this.matcher(e);
		for (; t.find();) {
			let n = [t.group(0)];
			for (let e = 1; e <= t.groupCount(); e++) {
				let r = t.group(e);
				n.push(r === null ? void 0 : r);
			}
			n.index = t.start(0), n.input = e;
			let r = this.namedGroups();
			if (Object.keys(r).length > 0) {
				let e = t.getNamedGroups();
				for (let t in e) e[t] === null && (e[t] = void 0);
				n.groups = e;
			} else n.groups = void 0;
			yield n;
		}
	}
	toString() {
		return this.patternInput;
	}
	programSize() {
		return this.re2Input.numberOfInstructions();
	}
	groupCount() {
		return this.re2Input.numberOfCapturingGroups();
	}
	namedGroups() {
		return this.re2Input.namedGroups;
	}
	equals(e) {
		return this === e ? !0 : e === null || this.constructor !== e.constructor ? !1 : this.flagsInput === e.flagsInput && this.patternInput === e.patternInput;
	}
}, PC = /* @__PURE__ */ e({
	FindAndReplace: () => tT,
	FindAndReplacePlugin: () => Fw,
	FindAndReplacePluginKey: () => Pw,
	createSearchRegex: () => qC,
	currentResultClass: () => zC,
	default: () => nT,
	findNextIndex: () => iw,
	resultClass: () => RC,
	searchDocument: () => rw,
	searchTextblocks: () => nw
}), FC = /* @__PURE__ */ new WeakMap();
function IC(e) {
	let t = FC.get(e);
	if (t) return t;
	let n = {
		timeout: null,
		pendingTerm: null
	};
	return FC.set(e, n), n;
}
function LC(e) {
	let t = FC.get(e);
	t && (t.timeout !== null && clearTimeout(t.timeout), FC.delete(e));
}
var RC = "find-and-replace-result", zC = "find-and-replace-result-current", BC = (e, t) => {
	let n = document.querySelector("style[data-tiptap-extension-find-and-replace-style]");
	if (n !== null) return n;
	let r = document.createElement("style");
	return t && r.setAttribute("nonce", t), r.setAttribute("data-tiptap-extension-find-and-replace-style", ""), r.textContent = e, document.getElementsByTagName("head")[0].appendChild(r), r;
}, VC = ".find-and-replace-result {\n  background-color: rgb(255 225 0 / 0.4);\n}\n\n.find-and-replace-result-current {\n  background-color: rgb(255 165 0 / 0.55);\n}\n", HC = (e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), UC = "[\\p{L}\\p{M}\\p{N}\\p{Pc}]";
function WC(e, t) {
	try {
		return new RegExp(e, t ? "gu" : "giu");
	} catch {
		return null;
	}
}
function GC(e, t) {
	try {
		let n = t ? 0 : NC.CASE_INSENSITIVE;
		return NC.compile(e, n);
	} catch {
		return null;
	}
}
function KC(e, t) {
	return t.useRegex ? GC(e, t.caseSensitive) : WC(e, t.caseSensitive);
}
function qC(e, t) {
	if (!e) return null;
	let n;
	if (t.useRegex) n = e;
	else {
		let r = HC(e);
		n = t.wholeWord ? `(?<!${UC})${r}(?!${UC})` : r;
	}
	return KC(n, t);
}
function* JC(e, t) {
	for (let n of t.matchAll(e)) yield {
		index: n.index,
		value: n[0]
	};
}
function* YC(e, t) {
	let n = e.matcher(t);
	for (; n.find();) yield {
		index: n.start(),
		value: n.group() ?? ""
	};
}
function XC(e, t) {
	return e instanceof RegExp ? JC(e, t) : YC(e, t);
}
function ZC(e, t) {
	let n = [], r = 0;
	return e.forEach((e, i) => {
		let a = e.isText ? e.text ?? "" : "\n";
		n.push({
			isText: e.isText,
			pos: t + 1 + i,
			length: e.nodeSize,
			text: a,
			textOffset: r
		}), r += a.length;
	}), n;
}
function QC(e, t) {
	let n = 0, r = e.length;
	for (; n < r;) {
		let i = Math.floor((n + r) / 2), a = e[i];
		t < a.textOffset + a.text.length ? r = i : n = i + 1;
	}
	return e[n] ?? e.at(-1);
}
function $C(e, t) {
	let n = QC(e, t);
	return n ? n.pos + Math.min(t - n.textOffset, n.length) : 0;
}
function ew(e, t, n) {
	return e.some((e) => !e.isText && t < e.textOffset + e.text.length && n > e.textOffset);
}
function tw(e, t, n) {
	let r = ZC(t, n), i = r.map((e) => e.text).join(""), a = [];
	for (let t of XC(e, i)) {
		if (t.value.length === 0) continue;
		let e = t.index + t.value.length;
		ew(r, t.index, e) || a.push({
			from: $C(r, t.index),
			to: $C(r, e)
		});
	}
	return a;
}
function nw(e, t, n) {
	let r = qC(t, n);
	return r ? e.flatMap(({ node: e, pos: t }) => tw(r, e, t)) : [];
}
function rw(e, t, n) {
	let r = [];
	return e.descendants((e, t) => !e.isTextblock || (r.push({
		node: e,
		pos: t
	}), !1)), nw(r, t, n);
}
function iw(e, t) {
	if (e.length === 0) return null;
	let n = e.findIndex((e) => e.from >= t);
	return n === -1 ? 0 : n;
}
function aw(e, t, n) {
	let r = n === t ? `${RC} ${zC}` : RC;
	return Ms.inline(e.from, e.to, { class: r });
}
function ow(e, t, n) {
	let r = t.map((e, t) => aw(e, n, t));
	return A.create(e, r);
}
function sw(e, t) {
	let n = rw(e, t.searchTerm, t), r = n.length > 0 ? 0 : null;
	return {
		searchTerm: t.searchTerm,
		replaceTerm: t.replaceTerm,
		caseSensitive: t.caseSensitive,
		useRegex: t.useRegex,
		wholeWord: t.wholeWord,
		results: n,
		currentIndex: r,
		decorations: ow(e, n, r)
	};
}
function cw(e) {
	return !!e && "currentIndex" in e;
}
function lw(e, t, n) {
	let r = /* @__PURE__ */ new Set();
	return n.forEach((t) => {
		e.find(t.from, t.to).forEach((e) => r.add(e));
	}), t.forEach((t) => {
		e.find(t.from, t.to).filter((e) => e.from === t.from && e.to === t.to).forEach((e) => r.add(e));
	}), [...r];
}
function uw(e, t) {
	return e.from === t.from && e.to === t.to;
}
function dw(e, t) {
	return t !== null && uw(e, t);
}
function fw(e, t) {
	let n = 0, r = t.length - 1;
	for (; n <= r;) {
		let i = Math.floor((n + r) / 2), a = t[i];
		if (e.from < a.from) {
			r = i - 1;
			continue;
		}
		if (e.to > a.to) {
			n = i + 1;
			continue;
		}
		return !0;
	}
	return !1;
}
function pw(e, t, n, r) {
	return fw(e, t) || dw(e, n) || dw(e, r);
}
function mw(e, t, n, r) {
	let i = r === null ? null : e[r] ?? null, a = [];
	return e.forEach((e, r) => {
		pw(e, t, n, i) && a.push({
			result: e,
			index: r
		});
	}), a;
}
function hw(e, t, n, r, i, a) {
	let o = mw(n, i, a, r), s = o.map(({ result: e }) => e), c = lw(e, a ? [...s, a] : s, i), l = o.map(({ result: e, index: t }) => aw(e, r, t));
	return e.remove(c).add(t, l);
}
function gw(e, t) {
	return e == null || t === 0 ? null : Math.max(0, Math.min(e, t - 1));
}
function _w(e, t) {
	if (e && cw(e)) return gw(e.currentIndex, t);
}
function vw(e, t) {
	return e.currentIndex === null ? 0 : Math.min(e.currentIndex, t - 1);
}
function yw(e) {
	return e.currentIndex === null ? void 0 : e.results[e.currentIndex];
}
function bw(e, t, n, r) {
	if (!n || !r) return;
	let i = yw(e);
	if (i) return iw(t, r.map(i.from, 1));
}
function xw(e) {
	return !!e && "searchTerm" in e;
}
function Sw(e, t, n, r, i) {
	return xw(n) ? 0 : bw(e, t, r, i) ?? vw(e, t.length);
}
function Cw(e, t, n, r, i) {
	if (t.length === 0) return null;
	let a = _w(n, t.length);
	return a === void 0 ? Sw(e, t, n, r, i) : a;
}
function ww(e, t, n, r) {
	let i = Cw(e, t.results, r, !1, void 0), a = e.currentIndex === null ? null : e.results[e.currentIndex];
	return {
		...t,
		currentIndex: i,
		decorations: hw(e.decorations, n, t.results, i, [], a)
	};
}
function Tw(e, t) {
	let n = /* @__PURE__ */ new Map();
	return t.maps.forEach((r, i) => {
		let a = t.slice(i + 1);
		r.forEach((t, r, i, o) => {
			let s = Math.max(0, a.map(i, -1) - 1), c = Math.min(e.content.size, a.map(o, 1) + 1);
			e.nodesBetween(s, c, (e, t) => !e.isTextblock || (n.set(t, {
				node: e,
				pos: t,
				from: t,
				to: t + e.nodeSize
			}), !1));
		});
	}), [...n.values()].sort((e, t) => e.pos - t.pos);
}
function Ew(e, t) {
	let n = t.map(e.from, 1), r = t.map(e.to, -1);
	return n < r ? {
		from: n,
		to: r
	} : null;
}
function Dw(e, t) {
	let n = [];
	return e.forEach((e) => {
		let r = Ew(e, t);
		r && n.push(r);
	}), n;
}
function Ow(e, t) {
	let n = [], r = 0, i = 0;
	for (; r < e.length && i < t.length;) {
		if (e[r].from < t[i].from) {
			n.push(e[r++]);
			continue;
		}
		n.push(t[i++]);
	}
	return n.concat(e.slice(r), t.slice(i));
}
function kw(e, t, n, r, i) {
	let a = Tw(n, i), o = Ow(Dw(e.results, i).filter((e) => !fw(e, a)), nw(a, t.searchTerm, t)), s = Cw(e, o, r, !0, i), c = e.currentIndex === null ? null : Ew(e.results[e.currentIndex], i), l = e.decorations.map(i, n);
	return {
		...t,
		results: o,
		currentIndex: s,
		decorations: hw(l, n, o, s, a, c)
	};
}
function Aw(e, t, n, r, i, a) {
	let o = rw(n, t.searchTerm, t), s = Cw(e, o, r, i, a);
	return {
		...t,
		results: o,
		currentIndex: s,
		decorations: ow(n, o, s)
	};
}
var jw = [
	"searchTerm",
	"caseSensitive",
	"useRegex",
	"wholeWord"
];
function Mw(e) {
	return !!e && jw.some((t) => t in e);
}
function Nw(e, t, n, r, i, a) {
	return Mw(r) ? Aw(e, t, n, r, i, a) : i ? kw(e, t, n, r, a) : cw(r) ? ww(e, t, n, r) : t;
}
var Pw = new ir("findAndReplace"), Fw = (e, t) => new k({
	key: Pw,
	state: {
		init: (n, r) => {
			e.injectCSS && typeof document < "u" && BC(VC, e.injectNonce);
			let i = sw(r.doc, e);
			return t(i), i;
		},
		apply: (e, t, n, r) => {
			let i = e.getMeta(Pw);
			return !i && !e.docChanged ? t : Nw(t, {
				...t,
				...i
			}, r.doc, i, e.docChanged, e.mapping);
		}
	},
	props: { decorations(e) {
		return Pw.getState(e)?.decorations;
	} }
});
function Iw(e, t) {
	let n = e.doc.resolve(t.from), r = n.parent.child(n.index());
	if (!r.isText || !r.text) return null;
	let i = t.from - n.textOffset;
	return t.to <= i + r.nodeSize ? {
		from: i,
		text: r.text
	} : null;
}
function Lw(e, t) {
	return !e || !t ? !1 : e.from === t.from && e.text !== null;
}
function Rw(e, t) {
	return {
		from: t.from,
		text: t.text,
		results: [e]
	};
}
function zw(e) {
	return {
		from: e.from,
		text: null,
		results: [e]
	};
}
function Bw(e, t, n) {
	let r = e.at(-1);
	if (Lw(r, n)) {
		r.results.push(t);
		return;
	}
	if (n) {
		e.push(Rw(t, n));
		return;
	}
	e.push(zw(t));
}
function Vw(e, t) {
	let n = [];
	for (let r of t) Bw(n, r, Iw(e, r));
	return n;
}
function Hw(e, t, n) {
	for (let r of [...t].reverse()) e.insertText(n, r.from, r.to);
}
function Uw(e, t, n, r) {
	let i = n.from - e.from, a = [];
	for (let n of e.results) {
		let o = n.from - e.from, s = n.to - e.from;
		a.push(t.slice(i, o), r), i = s;
	}
	return a.join("");
}
function Ww(e, t, n) {
	let r = t.results[0], i = t.results.at(-1);
	if (i) {
		if (t.text === null) {
			Hw(e, t.results, n);
			return;
		}
		e.insertText(Uw(t, t.text, r, n), r.from, i.to);
	}
}
function Gw(e, t, n, r) {
	let i = Vw(t, n);
	for (let t of i.reverse()) Ww(e, t, r);
}
function Kw(e, t) {
	let n = e.getMeta(Pw);
	e.setMeta(Pw, {
		...n,
		...t
	});
}
function qw(e) {
	return ({ tr: t, dispatch: n }) => (n && Kw(t, e), !0);
}
function Jw(e, t) {
	let n = e.state.tr;
	Kw(n, { searchTerm: t }), e.view.dispatch(n);
}
function Yw(e) {
	let t = IC(e);
	if (t.pendingTerm === null) return null;
	let n = t.pendingTerm;
	return t.pendingTerm = null, t.timeout !== null && (clearTimeout(t.timeout), t.timeout = null), n;
}
function Xw(e, t) {
	let n = Pw.getState(e);
	if (!n) return null;
	if (t === null) return n.results.length === 0 ? null : n;
	let r = rw(e.doc, t, {
		caseSensitive: n.caseSensitive,
		useRegex: n.useRegex,
		wholeWord: n.wholeWord
	});
	return r.length === 0 ? null : {
		...n,
		searchTerm: t,
		results: r,
		currentIndex: 0
	};
}
function Zw(e) {
	return e.results[e.currentIndex ?? 0];
}
function Qw(e, t, n) {
	return e === null ? n === 1 ? 0 : t - 1 : (e + n + t) % t;
}
function $w(e, t, n) {
	e.setSelection(D.create(e.doc, t.from, t.to)), Kw(e, { currentIndex: n }), e.scrollIntoView();
}
function eT(e, t, n) {
	let { searchTerm: r, replaceTerm: i, caseSensitive: a, useRegex: o, wholeWord: s } = t;
	e.insertText(i, n.from, n.to);
	let c = rw(e.doc, r, {
		caseSensitive: a,
		useRegex: o,
		wholeWord: s
	}), l = iw(c, n.from + i.length);
	if (l === null) {
		Kw(e, { currentIndex: null });
		return;
	}
	$w(e, c[l], l);
}
var tT = P.create({
	name: "findAndReplace",
	addOptions() {
		return {
			searchTerm: "",
			replaceTerm: "",
			caseSensitive: !1,
			useRegex: !1,
			wholeWord: !1,
			searchDebounceMs: 250,
			injectCSS: !0,
			injectNonce: void 0
		};
	},
	addStorage() {
		return {
			searchTerm: this.options.searchTerm,
			replaceTerm: this.options.replaceTerm,
			caseSensitive: this.options.caseSensitive,
			useRegex: this.options.useRegex,
			wholeWord: this.options.wholeWord,
			results: [],
			currentIndex: null
		};
	},
	addProseMirrorPlugins() {
		return [Fw(this.options, (e) => {
			this.storage.results = e.results, this.storage.currentIndex = e.currentIndex;
		})];
	},
	onTransaction() {
		let e = Pw.getState(this.editor.state);
		e && (this.storage.searchTerm = e.searchTerm, this.storage.replaceTerm = e.replaceTerm, this.storage.caseSensitive = e.caseSensitive, this.storage.useRegex = e.useRegex, this.storage.wholeWord = e.wholeWord, this.storage.results = e.results, this.storage.currentIndex = e.currentIndex);
	},
	addCommands() {
		let e = (e) => {
			let t = IC(this.editor);
			return this.options.searchDebounceMs <= 0 ? (t.timeout !== null && (clearTimeout(t.timeout), t.timeout = null), t.pendingTerm = null, Jw(this.editor, e), !0) : (t.timeout !== null && clearTimeout(t.timeout), t.pendingTerm = e, t.timeout = setTimeout(() => {
				let e = IC(this.editor);
				if (e.timeout = null, e.pendingTerm === null) return;
				let t = e.pendingTerm;
				e.pendingTerm = null, Jw(this.editor, t);
			}, this.options.searchDebounceMs), !0);
		};
		return {
			setSearchTerm: (t) => ({ dispatch: n }) => !n || e(t),
			setReplaceTerm: (e) => qw({ replaceTerm: e }),
			setCaseSensitive: (e) => qw({ caseSensitive: e }),
			setUseRegex: (e) => qw({ useRegex: e }),
			setWholeWord: (e) => qw({ wholeWord: e }),
			clearSearch: () => ({ tr: e, dispatch: t }) => {
				let n = IC(this.editor);
				return n.timeout !== null && (clearTimeout(n.timeout), n.timeout = null), n.pendingTerm = null, t && Kw(e, { searchTerm: "" }), !0;
			},
			replace: () => ({ tr: e, state: t, dispatch: n }) => {
				let r = n ? Yw(this.editor) : null;
				n && r !== null && Kw(e, { searchTerm: r });
				let i = Xw(t, r);
				if (!i) return !1;
				let a = Zw(i);
				return a ? (n && eT(e, i, a), !0) : !1;
			},
			replaceAll: () => ({ tr: e, state: t, dispatch: n }) => {
				let r = n ? Yw(this.editor) : null;
				n && r !== null && Kw(e, { searchTerm: r });
				let i = Xw(t, r);
				return i ? (n && Gw(e, t, i.results, i.replaceTerm), !0) : !1;
			},
			goToNextResult: () => ({ tr: e, state: t, dispatch: n }) => {
				let r = n ? Yw(this.editor) : null;
				n && r !== null && Kw(e, { searchTerm: r });
				let i = Xw(t, r);
				if (!i) return !1;
				let a = Qw(i.currentIndex, i.results.length, 1);
				return n && $w(e, i.results[a], a), !0;
			},
			goToPreviousResult: () => ({ tr: e, state: t, dispatch: n }) => {
				let r = n ? Yw(this.editor) : null;
				n && r !== null && Kw(e, { searchTerm: r });
				let i = Xw(t, r);
				if (!i) return !1;
				let a = Qw(i.currentIndex, i.results.length, -1);
				return n && $w(e, i.results[a], a), !0;
			}
		};
	},
	onDestroy() {
		LC(this.editor);
	}
}), nT = tT, rT = /* @__PURE__ */ e({
	Highlight: () => oT,
	default: () => sT,
	inputRegex: () => iT,
	pasteRegex: () => aT
}), iT = /(?:^|\s)(==(?!\s+==)((?:[^=]+))==(?!\s+==))$/, aT = /(?:^|\s)(==(?!\s+==)((?:[^=]+))==(?!\s+==))/g, oT = hp.create({
	name: "highlight",
	addOptions() {
		return {
			multicolor: !1,
			HTMLAttributes: {}
		};
	},
	addAttributes() {
		return this.options.multicolor ? { color: {
			default: null,
			parseHTML: (e) => e.getAttribute("data-color") || Ef(e, "background-color") || e.style.backgroundColor,
			renderHTML: (e) => e.color ? {
				"data-color": e.color,
				style: `background-color: ${e.color}; color: inherit`
			} : {}
		} } : {};
	},
	parseHTML() {
		return [{ tag: "mark" }];
	},
	renderHTML({ HTMLAttributes: e }) {
		return [
			"mark",
			N(this.options.HTMLAttributes, e),
			0
		];
	},
	renderMarkdown: (e, t) => `==${t.renderChildren(e)}==`,
	parseMarkdown: (e, t) => t.applyMark("highlight", t.parseInline(e.tokens || [])),
	markdownTokenizer: {
		name: "highlight",
		level: "inline",
		start: (e) => e.indexOf("=="),
		tokenize(e, t, n) {
			let r = /^(==)([^=]+)(==)/.exec(e);
			if (r) {
				let e = r[2].trim(), t = n.inlineTokens(e);
				return {
					type: "highlight",
					raw: r[0],
					text: e,
					tokens: t
				};
			}
		}
	},
	addCommands() {
		return {
			setHighlight: (e) => ({ commands: t }) => t.setMark(this.name, e),
			toggleHighlight: (e) => ({ commands: t }) => t.toggleMark(this.name, e),
			unsetHighlight: () => ({ commands: e }) => e.unsetMark(this.name)
		};
	},
	addKeyboardShortcuts() {
		return { "Mod-Shift-h": () => this.editor.commands.toggleHighlight() };
	},
	addInputRules() {
		return [qp({
			find: iT,
			type: this.type
		})];
	},
	addPasteRules() {
		return [dm({
			find: aT,
			type: this.type
		})];
	}
}), sT = oT, cT = /* @__PURE__ */ e({
	Image: () => uT,
	default: () => dT,
	inputRegex: () => lT
}), lT = /(?:^|\s)(!\[(.+|:?)]\((\S+)(?:(?:\s+)["'](\S+)["'])?\))$/, uT = lm.create({
	name: "image",
	addOptions() {
		return {
			inline: !1,
			allowBase64: !1,
			HTMLAttributes: {},
			resize: !1
		};
	},
	inline() {
		return this.options.inline;
	},
	group() {
		return this.options.inline ? "inline" : "block";
	},
	draggable: !0,
	addAttributes() {
		return {
			src: { default: null },
			alt: { default: null },
			title: { default: null },
			width: { default: null },
			height: { default: null }
		};
	},
	parseHTML() {
		return [{ tag: this.options.allowBase64 ? "img[src]" : "img[src]:not([src^=\"data:\"])" }];
	},
	renderHTML({ HTMLAttributes: e }) {
		return ["img", N(this.options.HTMLAttributes, e)];
	},
	parseMarkdown: (e, t) => t.createNode("image", {
		src: e.href,
		title: e.title,
		alt: e.text
	}),
	renderMarkdown: (e) => {
		let t = e.attrs?.src ?? "", n = e.attrs?.alt ?? "", r = e.attrs?.title ?? "";
		return r ? `![${n}](${t} "${r}")` : `![${n}](${t})`;
	},
	addNodeView() {
		if (!this.options.resize || !this.options.resize.enabled || typeof document > "u") return null;
		let { directions: e, minWidth: t, minHeight: n, alwaysPreserveAspectRatio: r } = this.options.resize, i = /* @__PURE__ */ new Set([
			"src",
			"width",
			"height"
		]);
		return ({ node: a, getPos: o, HTMLAttributes: s, editor: c }) => {
			let l = document.createElement("img");
			l.draggable = !1;
			let u = N(this.options.HTMLAttributes, s);
			Object.entries(u).forEach(([e, t]) => {
				if (t != null) switch (e) {
					case "src":
					case "width":
					case "height": break;
					default: l.setAttribute(e, t);
				}
			}), u.src !== null && (l.src = u.src);
			let d = { ...s }, f = (e) => {
				if (typeof e == "string" && e !== "") {
					l.getAttribute("src") !== e && (l.src = e);
					return;
				}
				l.hasAttribute("src") && l.removeAttribute("src"), l.src !== "" && (l.src = "");
			};
			f(s.src);
			let p = new sm({
				element: l,
				editor: c,
				node: a,
				getPos: o,
				onResize: (e, t) => {
					l.style.width = `${e}px`, l.style.height = `${t}px`;
				},
				onCommit: (e, t) => {
					let n = o();
					n !== void 0 && this.editor.chain().setNodeSelection(n).updateAttributes(this.name, {
						width: e,
						height: t
					}).run();
				},
				onUpdate: (e) => {
					if (e.type !== a.type) return !1;
					let t = _u(e, c.extensionManager.attributes.filter((t) => t.type === e.type.name));
					return Object.keys(d).forEach((e) => {
						!i.has(e) && !(e in t) && l.removeAttribute(e);
					}), Object.entries(t).forEach(([e, t]) => {
						i.has(e) || (t == null ? l.removeAttribute(e) : l.setAttribute(e, t));
					}), f(t.src), d = t, !0;
				},
				options: {
					directions: e,
					min: {
						width: t,
						height: n
					},
					preserveAspectRatio: r === !0
				}
			}), m = p.dom, h = () => {
				m.style.visibility = "", m.style.pointerEvents = "";
			};
			return m.style.visibility = "hidden", m.style.pointerEvents = "none", l.complete && l.naturalWidth > 0 ? h() : (l.onload = h, l.onerror = h), p;
		};
	},
	addCommands() {
		return { setImage: (e) => ({ commands: t }) => t.insertContent({
			type: this.name,
			attrs: e
		}) };
	},
	addInputRules() {
		return [Jp({
			find: lT,
			type: this.type,
			getAttributes: (e) => {
				let [, , t, n, r] = e;
				return {
					src: n,
					alt: t,
					title: r
				};
			}
		})];
	}
}), dT = uT, fT = /* @__PURE__ */ e({
	Subscript: () => pT,
	default: () => mT
}), pT = hp.create({
	name: "subscript",
	addOptions() {
		return { HTMLAttributes: {} };
	},
	parseHTML() {
		return [{ tag: "sub" }, {
			style: "vertical-align",
			getAttrs(e) {
				return e === "sub" && null;
			}
		}];
	},
	renderHTML({ HTMLAttributes: e }) {
		return [
			"sub",
			N(this.options.HTMLAttributes, e),
			0
		];
	},
	addCommands() {
		return {
			setSubscript: () => ({ commands: e }) => e.setMark(this.name),
			toggleSubscript: () => ({ commands: e }) => e.toggleMark(this.name),
			unsetSubscript: () => ({ commands: e }) => e.unsetMark(this.name)
		};
	},
	addKeyboardShortcuts() {
		return { "Mod-,": () => this.editor.commands.toggleSubscript() };
	}
}), mT = pT, hT = /* @__PURE__ */ e({
	Superscript: () => gT,
	default: () => _T
}), gT = hp.create({
	name: "superscript",
	addOptions() {
		return { HTMLAttributes: {} };
	},
	parseHTML() {
		return [{ tag: "sup" }, {
			style: "vertical-align",
			getAttrs(e) {
				return e === "super" && null;
			}
		}];
	},
	renderHTML({ HTMLAttributes: e }) {
		return [
			"sup",
			N(this.options.HTMLAttributes, e),
			0
		];
	},
	addCommands() {
		return {
			setSuperscript: () => ({ commands: e }) => e.setMark(this.name),
			toggleSuperscript: () => ({ commands: e }) => e.toggleMark(this.name),
			unsetSuperscript: () => ({ commands: e }) => e.unsetMark(this.name)
		};
	},
	addKeyboardShortcuts() {
		return { "Mod-.": () => this.editor.commands.toggleSuperscript() };
	}
}), _T = gT, vT, yT;
if (typeof WeakMap < "u") {
	let e = /* @__PURE__ */ new WeakMap();
	vT = (t) => e.get(t), yT = (t, n) => (e.set(t, n), n);
} else {
	let e = [], t = 0;
	vT = (t) => {
		for (let n = 0; n < e.length; n += 2) if (e[n] == t) return e[n + 1];
	}, yT = (n, r) => (t == 10 && (t = 0), e[t++] = n, e[t++] = r);
}
var bT = class {
	constructor(e, t, n, r) {
		this.width = e, this.height = t, this.map = n, this.problems = r;
	}
	findCell(e) {
		for (let t = 0; t < this.map.length; t++) {
			let n = this.map[t];
			if (n != e) continue;
			let r = t % this.width, i = t / this.width | 0, a = r + 1, o = i + 1;
			for (let e = 1; a < this.width && this.map[t + e] == n; e++) a++;
			for (let e = 1; o < this.height && this.map[t + this.width * e] == n; e++) o++;
			return {
				left: r,
				top: i,
				right: a,
				bottom: o
			};
		}
		throw RangeError(`No cell with offset ${e} found`);
	}
	colCount(e) {
		for (let t = 0; t < this.map.length; t++) if (this.map[t] == e) return t % this.width;
		throw RangeError(`No cell with offset ${e} found`);
	}
	nextCell(e, t, n) {
		let { left: r, right: i, top: a, bottom: o } = this.findCell(e);
		return t == "horiz" ? (n < 0 ? r == 0 : i == this.width) ? null : this.map[a * this.width + (n < 0 ? r - 1 : i)] : (n < 0 ? a == 0 : o == this.height) ? null : this.map[r + this.width * (n < 0 ? a - 1 : o)];
	}
	rectBetween(e, t) {
		let { left: n, right: r, top: i, bottom: a } = this.findCell(e), { left: o, right: s, top: c, bottom: l } = this.findCell(t);
		return {
			left: Math.min(n, o),
			top: Math.min(i, c),
			right: Math.max(r, s),
			bottom: Math.max(a, l)
		};
	}
	cellsInRect(e) {
		let t = [], n = {};
		for (let r = e.top; r < e.bottom; r++) for (let i = e.left; i < e.right; i++) {
			let a = r * this.width + i, o = this.map[a];
			n[o] || (n[o] = !0, !(i == e.left && i && this.map[a - 1] == o || r == e.top && r && this.map[a - this.width] == o) && t.push(o));
		}
		return t;
	}
	positionAt(e, t, n) {
		for (let r = 0, i = 0;; r++) {
			let a = i + n.child(r).nodeSize;
			if (r == e) {
				let n = t + e * this.width, r = (e + 1) * this.width;
				for (; n < r && this.map[n] < i;) n++;
				return n == r ? a - 1 : this.map[n];
			}
			i = a;
		}
	}
	static get(e) {
		return vT(e) || yT(e, xT(e));
	}
};
function xT(e) {
	if (e.type.spec.tableRole != "table") throw RangeError("Not a table node: " + e.type.name);
	let t = ST(e), n = e.childCount, r = [], i = 0, a = null, o = [];
	for (let e = 0, i = t * n; e < i; e++) r[e] = 0;
	for (let s = 0, c = 0; s < n; s++) {
		let l = e.child(s);
		c++;
		for (let e = 0;; e++) {
			for (; i < r.length && r[i] != 0;) i++;
			if (e == l.childCount) break;
			let u = l.child(e), { colspan: d, rowspan: f, colwidth: p } = u.attrs;
			for (let e = 0; e < f; e++) {
				if (e + s >= n) {
					(a ||= []).push({
						type: "overlong_rowspan",
						pos: c,
						n: f - e
					});
					break;
				}
				let l = i + e * t;
				for (let e = 0; e < d; e++) {
					r[l + e] == 0 ? r[l + e] = c : (a ||= []).push({
						type: "collision",
						row: s,
						pos: c,
						n: d - e
					});
					let n = p && p[e];
					if (n) {
						let r = (l + e) % t * 2, i = o[r];
						i == null || i != n && o[r + 1] == 1 ? (o[r] = n, o[r + 1] = 1) : i == n && o[r + 1]++;
					}
				}
			}
			i += d, c += u.nodeSize;
		}
		let u = (s + 1) * t, d = 0;
		for (; i < u;) r[i++] == 0 && d++;
		d && (a ||= []).push({
			type: "missing",
			row: s,
			n: d
		}), c++;
	}
	(t === 0 || n === 0) && (a ||= []).push({ type: "zero_sized" });
	let s = new bT(t, n, r, a), c = !1;
	for (let e = 0; !c && e < o.length; e += 2) o[e] != null && o[e + 1] < n && (c = !0);
	return c && CT(s, o, e), s;
}
function ST(e) {
	let t = -1, n = !1;
	for (let r = 0; r < e.childCount; r++) {
		let i = e.child(r), a = 0;
		if (n) for (let t = 0; t < r; t++) {
			let n = e.child(t);
			for (let e = 0; e < n.childCount; e++) {
				let i = n.child(e);
				t + i.attrs.rowspan > r && (a += i.attrs.colspan);
			}
		}
		for (let e = 0; e < i.childCount; e++) {
			let t = i.child(e);
			a += t.attrs.colspan, t.attrs.rowspan > 1 && (n = !0);
		}
		t == -1 ? t = a : t != a && (t = Math.max(t, a));
	}
	return t;
}
function CT(e, t, n) {
	e.problems ||= [];
	let r = {};
	for (let i = 0; i < e.map.length; i++) {
		let a = e.map[i];
		if (r[a]) continue;
		r[a] = !0;
		let o = n.nodeAt(a);
		if (!o) throw RangeError(`No cell with offset ${a} found`);
		let s = null, c = o.attrs;
		for (let n = 0; n < c.colspan; n++) {
			let r = t[(i + n) % e.width * 2];
			r != null && (!c.colwidth || c.colwidth[n] != r) && ((s ||= wT(c))[n] = r);
		}
		s && e.problems.unshift({
			type: "colwidth mismatch",
			pos: a,
			colwidth: s
		});
	}
}
function wT(e) {
	if (e.colwidth) return e.colwidth.slice();
	let t = [];
	for (let n = 0; n < e.colspan; n++) t.push(0);
	return t;
}
function TT(e) {
	let t = e.cached.tableNodeTypes;
	if (!t) {
		t = e.cached.tableNodeTypes = {};
		for (let n in e.nodes) {
			let r = e.nodes[n], i = r.spec.tableRole;
			i && (t[i] = r);
		}
	}
	return t;
}
var ET = new ir("selectingCells");
function DT(e) {
	for (let t = e.depth - 1; t > 0; t--) if (e.node(t).type.spec.tableRole == "row") return e.node(0).resolve(e.before(t + 1));
	return null;
}
function OT(e) {
	for (let t = e.depth; t > 0; t--) {
		let n = e.node(t).type.spec.tableRole;
		if (n === "cell" || n === "header_cell") return e.node(t);
	}
	return null;
}
function kT(e) {
	let t = e.selection.$head;
	for (let e = t.depth; e > 0; e--) if (t.node(e).type.spec.tableRole == "row") return !0;
	return !1;
}
function AT(e) {
	let t = e.selection;
	if ("$anchorCell" in t && t.$anchorCell) return t.$anchorCell.pos > t.$headCell.pos ? t.$anchorCell : t.$headCell;
	if ("node" in t && t.node && t.node.type.spec.tableRole == "cell") return t.$anchor;
	let n = DT(t.$head) || jT(t.$head);
	if (n) return n;
	throw RangeError(`No cell found around position ${t.head}`);
}
function jT(e) {
	for (let t = e.nodeAfter, n = e.pos; t; t = t.firstChild, n++) {
		let r = t.type.spec.tableRole;
		if (r == "cell" || r == "header_cell") return e.doc.resolve(n);
	}
	for (let t = e.nodeBefore, n = e.pos; t; t = t.lastChild, n--) {
		let r = t.type.spec.tableRole;
		if (r == "cell" || r == "header_cell") return e.doc.resolve(n - t.nodeSize);
	}
}
function MT(e) {
	return e.parent.type.spec.tableRole == "row" && !!e.nodeAfter;
}
function NT(e) {
	return e.node(0).resolve(e.pos + e.nodeAfter.nodeSize);
}
function PT(e, t) {
	return e.depth == t.depth && e.pos >= t.start(-1) && e.pos <= t.end(-1);
}
function FT(e, t, n) {
	let r = e.node(-1), i = bT.get(r), a = e.start(-1), o = i.nextCell(e.pos - a, t, n);
	return o == null ? null : e.node(0).resolve(a + o);
}
function IT(e, t, n = 1) {
	let r = {
		...e,
		colspan: e.colspan - n
	};
	return r.colwidth && (r.colwidth = r.colwidth.slice(), r.colwidth.splice(t, n), r.colwidth.some((e) => e > 0) || (r.colwidth = null)), r;
}
function LT(e, t, n = 1) {
	let r = {
		...e,
		colspan: e.colspan + n
	};
	if (r.colwidth) {
		r.colwidth = r.colwidth.slice();
		for (let e = 0; e < n; e++) r.colwidth.splice(t, 0, 0);
	}
	return r;
}
function RT(e, t, n) {
	let r = TT(t.type.schema).header_cell;
	for (let i = 0; i < e.height; i++) if (t.nodeAt(e.map[n + i * e.width]).type != r) return !1;
	return !0;
}
var Q = class e extends E {
	constructor(e, t = e) {
		let n = e.node(-1), r = bT.get(n), i = e.start(-1), a = r.rectBetween(e.pos - i, t.pos - i), o = e.node(0), s = r.cellsInRect(a).filter((e) => e != t.pos - i);
		s.unshift(t.pos - i);
		let c = s.map((e) => {
			let t = n.nodeAt(e);
			if (!t) throw RangeError(`No cell with offset ${e} found`);
			let r = i + e + 1;
			return new Ln(o.resolve(r), o.resolve(r + t.content.size));
		});
		super(c[0].$from, c[0].$to, c), this.$anchorCell = e, this.$headCell = t;
	}
	map(t, n) {
		let r = t.resolve(n.map(this.$anchorCell.pos)), i = t.resolve(n.map(this.$headCell.pos));
		if (MT(r) && MT(i) && PT(r, i)) {
			let t = this.$anchorCell.node(-1) != r.node(-1);
			return t && this.isRowSelection() ? e.rowSelection(r, i) : t && this.isColSelection() ? e.colSelection(r, i) : new e(r, i);
		}
		return D.between(r, i);
	}
	content() {
		let e = this.$anchorCell.node(-1), t = bT.get(e), n = this.$anchorCell.start(-1), r = t.rectBetween(this.$anchorCell.pos - n, this.$headCell.pos - n), i = {}, a = [];
		for (let n = r.top; n < r.bottom; n++) {
			let o = [];
			for (let a = n * t.width + r.left, s = r.left; s < r.right; s++, a++) {
				let n = t.map[a];
				if (i[n]) continue;
				i[n] = !0;
				let s = t.findCell(n), c = e.nodeAt(n);
				if (!c) throw RangeError(`No cell with offset ${n} found`);
				let l = r.left - s.left, u = s.right - r.right;
				if (l > 0 || u > 0) {
					let e = c.attrs;
					if (l > 0 && (e = IT(e, 0, l)), u > 0 && (e = IT(e, e.colspan - u, u)), s.left < r.left) {
						if (c = c.type.createAndFill(e), !c) throw RangeError(`Could not create cell with attrs ${JSON.stringify(e)}`);
					} else c = c.type.create(e, c.content);
				}
				if (s.top < r.top || s.bottom > r.bottom) {
					let e = {
						...c.attrs,
						rowspan: Math.min(s.bottom, r.bottom) - Math.max(s.top, r.top)
					};
					c = s.top < r.top ? c.type.createAndFill(e) : c.type.create(e, c.content);
				}
				o.push(c);
			}
			a.push(e.child(n).copy(b.from(o)));
		}
		let o = this.isColSelection() && this.isRowSelection() ? e : a;
		return new S(b.from(o), 1, 1);
	}
	replace(e, t = S.empty) {
		let n = e.steps.length, r = this.ranges;
		for (let i = 0; i < r.length; i++) {
			let { $from: a, $to: o } = r[i], s = e.mapping.slice(n);
			e.replace(s.map(a.pos), s.map(o.pos), i ? S.empty : t);
		}
		let i = E.findFrom(e.doc.resolve(e.mapping.slice(n).map(this.to)), -1);
		i && e.setSelection(i);
	}
	replaceWith(e, t) {
		this.replace(e, new S(b.from(t), 0, 0));
	}
	forEachCell(e) {
		let t = this.$anchorCell.node(-1), n = bT.get(t), r = this.$anchorCell.start(-1), i = n.cellsInRect(n.rectBetween(this.$anchorCell.pos - r, this.$headCell.pos - r));
		for (let n = 0; n < i.length; n++) e(t.nodeAt(i[n]), r + i[n]);
	}
	isColSelection() {
		let e = this.$anchorCell.index(-1), t = this.$headCell.index(-1);
		if (Math.min(e, t) > 0) return !1;
		let n = e + this.$anchorCell.nodeAfter.attrs.rowspan, r = t + this.$headCell.nodeAfter.attrs.rowspan;
		return Math.max(n, r) == this.$headCell.node(-1).childCount;
	}
	static colSelection(t, n = t) {
		let r = t.node(-1), i = bT.get(r), a = t.start(-1), o = i.findCell(t.pos - a), s = i.findCell(n.pos - a), c = t.node(0);
		return o.top <= s.top ? (o.top > 0 && (t = c.resolve(a + i.map[o.left])), s.bottom < i.height && (n = c.resolve(a + i.map[i.width * (i.height - 1) + s.right - 1]))) : (s.top > 0 && (n = c.resolve(a + i.map[s.left])), o.bottom < i.height && (t = c.resolve(a + i.map[i.width * (i.height - 1) + o.right - 1]))), new e(t, n);
	}
	isRowSelection() {
		let e = this.$anchorCell.node(-1), t = bT.get(e), n = this.$anchorCell.start(-1), r = t.colCount(this.$anchorCell.pos - n), i = t.colCount(this.$headCell.pos - n);
		if (Math.min(r, i) > 0) return !1;
		let a = r + this.$anchorCell.nodeAfter.attrs.colspan, o = i + this.$headCell.nodeAfter.attrs.colspan;
		return Math.max(a, o) == t.width;
	}
	eq(t) {
		return t instanceof e && t.$anchorCell.pos == this.$anchorCell.pos && t.$headCell.pos == this.$headCell.pos;
	}
	static rowSelection(t, n = t) {
		let r = t.node(-1), i = bT.get(r), a = t.start(-1), o = i.findCell(t.pos - a), s = i.findCell(n.pos - a), c = t.node(0);
		return o.left <= s.left ? (o.left > 0 && (t = c.resolve(a + i.map[o.top * i.width])), s.right < i.width && (n = c.resolve(a + i.map[i.width * (s.top + 1) - 1]))) : (s.left > 0 && (n = c.resolve(a + i.map[s.top * i.width])), o.right < i.width && (t = c.resolve(a + i.map[i.width * (o.top + 1) - 1]))), new e(t, n);
	}
	toJSON() {
		return {
			type: "cell",
			anchor: this.$anchorCell.pos,
			head: this.$headCell.pos
		};
	}
	static fromJSON(t, n) {
		return new e(t.resolve(n.anchor), t.resolve(n.head));
	}
	static create(t, n, r = n) {
		return new e(t.resolve(n), t.resolve(r));
	}
	getBookmark() {
		return new zT(this.$anchorCell.pos, this.$headCell.pos);
	}
};
Q.prototype.visible = !1, E.jsonID("cell", Q);
var zT = class e {
	constructor(e, t) {
		this.anchor = e, this.head = t;
	}
	map(t) {
		return new e(t.map(this.anchor), t.map(this.head));
	}
	resolve(e) {
		let t = e.resolve(this.anchor), n = e.resolve(this.head);
		return t.parent.type.spec.tableRole == "row" && n.parent.type.spec.tableRole == "row" && t.index() < t.parent.childCount && n.index() < n.parent.childCount && PT(t, n) ? new Q(t, n) : E.near(n, 1);
	}
};
function BT(e) {
	if (!(e.selection instanceof Q)) return null;
	let t = [];
	return e.selection.forEachCell((e, n) => {
		t.push(Ms.node(n, n + e.nodeSize, { class: "selectedCell" }));
	}), A.create(e.doc, t);
}
function VT({ $from: e, $to: t }) {
	if (e.pos == t.pos || e.pos < t.pos - 6) return !1;
	let n = e.pos, r = t.pos, i = e.depth;
	for (; i >= 0 && !(e.after(i + 1) < e.end(i)); i--, n++);
	for (let e = t.depth; e >= 0 && !(t.before(e + 1) > t.start(e)); e--, r--);
	return n == r && /row|table/.test(e.node(i).type.spec.tableRole);
}
function HT({ $from: e, $to: t }) {
	let n, r;
	for (let t = e.depth; t > 0; t--) {
		let r = e.node(t);
		if (r.type.spec.tableRole === "cell" || r.type.spec.tableRole === "header_cell") {
			n = r;
			break;
		}
	}
	for (let e = t.depth; e > 0; e--) {
		let n = t.node(e);
		if (n.type.spec.tableRole === "cell" || n.type.spec.tableRole === "header_cell") {
			r = n;
			break;
		}
	}
	return n !== r && t.parentOffset === 0;
}
function UT(e, t, n) {
	let r = (t || e).selection, i = (t || e).doc, a, o;
	if (r instanceof O && (o = r.node.type.spec.tableRole)) {
		if (o == "cell" || o == "header_cell") a = Q.create(i, r.from);
		else if (o == "row") {
			let e = i.resolve(r.from + 1);
			a = Q.rowSelection(e, e);
		} else if (!n) {
			let e = bT.get(r.node), t = r.from + 1, n = t + e.map[e.width * e.height - 1];
			a = Q.create(i, t + 1, n);
		}
	} else r instanceof D && VT(r) ? a = D.create(i, r.from) : r instanceof D && HT(r) && (a = D.create(i, r.$from.start(), r.$from.end()));
	return a && (t ||= e.tr).setSelection(a), t;
}
var WT = new ir("fix-tables");
function GT(e, t, n, r) {
	let i = e.childCount, a = t.childCount;
	outer: for (let o = 0, s = 0; o < a; o++) {
		let a = t.child(o);
		for (let t = s, r = Math.min(i, o + 3); t < r; t++) if (e.child(t) == a) {
			s = t + 1, n += a.nodeSize;
			continue outer;
		}
		r(a, n), s < i && e.child(s).sameMarkup(a) ? GT(e.child(s), a, n + 1, r) : a.nodesBetween(0, a.content.size, r, n + 1), n += a.nodeSize;
	}
}
function KT(e, t) {
	let n, r = (t, r) => {
		t.type.spec.tableRole == "table" && (n = qT(e, t, r, n));
	};
	return t ? t.doc != e.doc && GT(t.doc, e.doc, 0, r) : e.doc.descendants(r), n;
}
function qT(e, t, n, r) {
	let i = bT.get(t);
	if (!i.problems) return r;
	r ||= e.tr;
	let a = [];
	for (let e = 0; e < i.height; e++) a.push(0);
	for (let e = 0; e < i.problems.length; e++) {
		let o = i.problems[e];
		if (o.type == "collision") {
			let e = t.nodeAt(o.pos);
			if (!e) continue;
			let i = e.attrs;
			for (let e = 0; e < i.rowspan; e++) a[o.row + e] += o.n;
			r.setNodeMarkup(r.mapping.map(n + 1 + o.pos), null, IT(i, i.colspan - o.n, o.n));
		} else if (o.type == "missing") a[o.row] += o.n;
		else if (o.type == "overlong_rowspan") {
			let e = t.nodeAt(o.pos);
			if (!e) continue;
			r.setNodeMarkup(r.mapping.map(n + 1 + o.pos), null, {
				...e.attrs,
				rowspan: e.attrs.rowspan - o.n
			});
		} else if (o.type == "colwidth mismatch") {
			let e = t.nodeAt(o.pos);
			if (!e) continue;
			r.setNodeMarkup(r.mapping.map(n + 1 + o.pos), null, {
				...e.attrs,
				colwidth: o.colwidth
			});
		} else if (o.type == "zero_sized") {
			let e = r.mapping.map(n);
			r.delete(e, e + t.nodeSize);
		}
	}
	let o, s;
	for (let e = 0; e < a.length; e++) a[e] && (o ??= e, s = e);
	for (let c = 0, l = n + 1; c < i.height; c++) {
		let n = t.child(c), i = l + n.nodeSize, u = a[c];
		if (u > 0) {
			let t = "cell";
			n.firstChild && (t = n.firstChild.type.spec.tableRole);
			let a = [];
			for (let n = 0; n < u; n++) {
				let n = TT(e.schema)[t].createAndFill();
				n && a.push(n);
			}
			let d = (c == 0 || o == c - 1) && s == c ? l + 1 : i - 1;
			r.insert(r.mapping.map(d), a);
		}
		l = i;
	}
	return r.setMeta(WT, { fixTables: !0 });
}
function JT(e) {
	let t = e.selection, n = AT(e), r = n.node(-1), i = n.start(-1), a = bT.get(r);
	return {
		...t instanceof Q ? a.rectBetween(t.$anchorCell.pos - i, t.$headCell.pos - i) : a.findCell(n.pos - i),
		tableStart: i,
		map: a,
		table: r
	};
}
function YT(e, { map: t, tableStart: n, table: r }, i) {
	let a = i > 0 ? -1 : 0;
	RT(t, r, i + a) && (a = i == 0 || i == t.width ? null : 0);
	for (let o = 0; o < t.height; o++) {
		let s = o * t.width + i;
		if (i > 0 && i < t.width && t.map[s - 1] == t.map[s]) {
			let a = t.map[s], c = r.nodeAt(a);
			e.setNodeMarkup(e.mapping.map(n + a), null, LT(c.attrs, i - t.colCount(a))), o += c.attrs.rowspan - 1;
		} else {
			let c = a == null ? TT(r.type.schema).cell : r.nodeAt(t.map[s + a]).type, l = t.positionAt(o, i, r);
			e.insert(e.mapping.map(n + l), c.createAndFill());
		}
	}
	return e;
}
function XT(e, t) {
	if (!kT(e)) return !1;
	if (t) {
		let n = JT(e);
		t(YT(e.tr, n, n.left));
	}
	return !0;
}
function ZT(e, t) {
	if (!kT(e)) return !1;
	if (t) {
		let n = JT(e);
		t(YT(e.tr, n, n.right));
	}
	return !0;
}
function QT(e, { map: t, table: n, tableStart: r }, i) {
	let a = e.mapping.maps.length;
	for (let o = 0; o < t.height;) {
		let s = o * t.width + i, c = t.map[s], l = n.nodeAt(c), u = l.attrs;
		if (i > 0 && t.map[s - 1] == c || i < t.width - 1 && t.map[s + 1] == c) e.setNodeMarkup(e.mapping.slice(a).map(r + c), null, IT(u, i - t.colCount(c)));
		else {
			let t = e.mapping.slice(a).map(r + c);
			e.delete(t, t + l.nodeSize);
		}
		o += u.rowspan;
	}
}
function $T(e, t) {
	if (!kT(e)) return !1;
	if (t) {
		let n = JT(e), r = e.tr;
		if (n.left == 0 && n.right == n.map.width) return !1;
		for (let e = n.right - 1; QT(r, n, e), e != n.left; e--) {
			let e = n.tableStart ? r.doc.nodeAt(n.tableStart - 1) : r.doc;
			if (!e) throw RangeError("No table found");
			n.table = e, n.map = bT.get(e);
		}
		t(r);
	}
	return !0;
}
function eE(e, t, n) {
	let r = TT(t.type.schema).header_cell;
	for (let i = 0; i < e.width; i++) if (t.nodeAt(e.map[i + n * e.width])?.type != r) return !1;
	return !0;
}
function tE(e, { map: t, tableStart: n, table: r }, i) {
	let a = n;
	for (let e = 0; e < i; e++) a += r.child(e).nodeSize;
	let o = [], s = i > 0 ? -1 : 0;
	eE(t, r, i + s) && (s = i == 0 || i == t.height ? null : 0);
	for (let a = 0, c = t.width * i; a < t.width; a++, c++) if (i > 0 && i < t.height && t.map[c] == t.map[c - t.width]) {
		let i = t.map[c], o = r.nodeAt(i).attrs;
		e.setNodeMarkup(n + i, null, {
			...o,
			rowspan: o.rowspan + 1
		}), a += o.colspan - 1;
	} else {
		let e = (s == null ? TT(r.type.schema).cell : r.nodeAt(t.map[c + s * t.width])?.type)?.createAndFill();
		e && o.push(e);
	}
	return e.insert(a, TT(r.type.schema).row.create(null, o)), e;
}
function nE(e, t) {
	if (!kT(e)) return !1;
	if (t) {
		let n = JT(e);
		t(tE(e.tr, n, n.top));
	}
	return !0;
}
function rE(e, t) {
	if (!kT(e)) return !1;
	if (t) {
		let n = JT(e);
		t(tE(e.tr, n, n.bottom));
	}
	return !0;
}
function iE(e, { map: t, table: n, tableStart: r }, i) {
	let a = 0;
	for (let e = 0; e < i; e++) a += n.child(e).nodeSize;
	let o = a + n.child(i).nodeSize, s = e.mapping.maps.length;
	e.delete(a + r, o + r);
	let c = /* @__PURE__ */ new Set();
	for (let a = 0, o = i * t.width; a < t.width; a++, o++) {
		let l = t.map[o];
		if (!c.has(l)) {
			if (c.add(l), i > 0 && l == t.map[o - t.width]) {
				let t = n.nodeAt(l).attrs;
				e.setNodeMarkup(e.mapping.slice(s).map(l + r), null, {
					...t,
					rowspan: t.rowspan - 1
				}), a += t.colspan - 1;
			} else if (i < t.height && l == t.map[o + t.width]) {
				let o = n.nodeAt(l), c = o.attrs, u = o.type.create({
					...c,
					rowspan: o.attrs.rowspan - 1
				}, o.content), d = t.positionAt(i + 1, a, n);
				e.insert(e.mapping.slice(s).map(r + d), u), a += c.colspan - 1;
			}
		}
	}
}
function aE(e, t) {
	if (!kT(e)) return !1;
	if (t) {
		let n = JT(e), r = e.tr;
		if (n.top == 0 && n.bottom == n.map.height) return !1;
		for (let e = n.bottom - 1; iE(r, n, e), e != n.top; e--) {
			let e = n.tableStart ? r.doc.nodeAt(n.tableStart - 1) : r.doc;
			if (!e) throw RangeError("No table found");
			n.table = e, n.map = bT.get(n.table);
		}
		t(r);
	}
	return !0;
}
function oE(e) {
	let t = e.content;
	return t.childCount == 1 && t.child(0).isTextblock && t.child(0).childCount == 0;
}
function sE({ width: e, height: t, map: n }, r) {
	let i = r.top * e + r.left, a = i, o = (r.bottom - 1) * e + r.left, s = i + (r.right - r.left - 1);
	for (let t = r.top; t < r.bottom; t++) {
		if (r.left > 0 && n[a] == n[a - 1] || r.right < e && n[s] == n[s + 1]) return !0;
		a += e, s += e;
	}
	for (let a = r.left; a < r.right; a++) {
		if (r.top > 0 && n[i] == n[i - e] || r.bottom < t && n[o] == n[o + e]) return !0;
		i++, o++;
	}
	return !1;
}
function cE(e, t) {
	let n = e.selection;
	if (!(n instanceof Q) || n.$anchorCell.pos == n.$headCell.pos) return !1;
	let r = JT(e), { map: i } = r;
	if (sE(i, r)) return !1;
	if (t) {
		let n = e.tr, a = {}, o = b.empty, s, c;
		for (let e = r.top; e < r.bottom; e++) for (let t = r.left; t < r.right; t++) {
			let l = i.map[e * i.width + t], u = r.table.nodeAt(l);
			if (!a[l] && u) {
				if (a[l] = !0, s == null) s = l, c = u;
				else {
					oE(u) || (o = o.append(u.content));
					let e = n.mapping.map(l + r.tableStart);
					n.delete(e, e + u.nodeSize);
				}
			}
		}
		if (s == null || c == null) return !0;
		if (n.setNodeMarkup(s + r.tableStart, null, {
			...LT(c.attrs, c.attrs.colspan, r.right - r.left - c.attrs.colspan),
			rowspan: r.bottom - r.top
		}), o.size > 0) {
			let e = s + 1 + c.content.size, t = oE(c) ? s + 1 : e;
			n.replaceWith(t + r.tableStart, e + r.tableStart, o);
		}
		n.setSelection(new Q(n.doc.resolve(s + r.tableStart))), t(n);
	}
	return !0;
}
function lE(e, t) {
	let n = TT(e.schema);
	return uE(({ node: e }) => n[e.type.spec.tableRole])(e, t);
}
function uE(e) {
	return (t, n) => {
		let r = t.selection, i, a;
		if (r instanceof Q) {
			if (r.$anchorCell.pos != r.$headCell.pos) return !1;
			i = r.$anchorCell.nodeAfter, a = r.$anchorCell.pos;
		} else {
			if (i = OT(r.$from), !i) return !1;
			a = DT(r.$from)?.pos;
		}
		if (i == null || a == null || i.attrs.colspan == 1 && i.attrs.rowspan == 1) return !1;
		if (n) {
			let o = i.attrs, s = [], c = o.colwidth;
			o.rowspan > 1 && (o = {
				...o,
				rowspan: 1
			}), o.colspan > 1 && (o = {
				...o,
				colspan: 1
			});
			let l = JT(t), u = t.tr;
			for (let e = 0; e < l.right - l.left; e++) s.push(c ? {
				...o,
				colwidth: c && c[e] ? [c[e]] : null
			} : o);
			let d;
			for (let t = l.top; t < l.bottom; t++) {
				let n = l.map.positionAt(t, l.left, l.table);
				t == l.top && (n += i.nodeSize);
				for (let r = l.left, a = 0; r < l.right; r++, a++) (r != l.left || t != l.top) && u.insert(d = u.mapping.map(n + l.tableStart, 1), e({
					node: i,
					row: t,
					col: r
				}).createAndFill(s[a]));
			}
			u.setNodeMarkup(a, e({
				node: i,
				row: l.top,
				col: l.left
			}), s[0]), r instanceof Q && u.setSelection(new Q(u.doc.resolve(r.$anchorCell.pos), d ? u.doc.resolve(d) : void 0)), n(u);
		}
		return !0;
	};
}
function dE(e, t) {
	return function(n, r) {
		if (!kT(n)) return !1;
		let i = AT(n);
		if (i.nodeAfter.attrs[e] === t) return !1;
		if (r) {
			let a = n.tr;
			n.selection instanceof Q ? n.selection.forEachCell((n, r) => {
				n.attrs[e] !== t && a.setNodeMarkup(r, null, {
					...n.attrs,
					[e]: t
				});
			}) : a.setNodeMarkup(i.pos, null, {
				...i.nodeAfter.attrs,
				[e]: t
			}), r(a);
		}
		return !0;
	};
}
function fE(e) {
	return function(t, n) {
		if (!kT(t)) return !1;
		if (n) {
			let r = TT(t.schema), i = JT(t), a = t.tr, o = i.map.cellsInRect(e == "column" ? {
				left: i.left,
				top: 0,
				right: i.right,
				bottom: i.map.height
			} : e == "row" ? {
				left: 0,
				top: i.top,
				right: i.map.width,
				bottom: i.bottom
			} : i), s = o.map((e) => i.table.nodeAt(e));
			for (let e = 0; e < o.length; e++) s[e].type == r.header_cell && a.setNodeMarkup(i.tableStart + o[e], r.cell, s[e].attrs);
			if (a.steps.length === 0) for (let e = 0; e < o.length; e++) a.setNodeMarkup(i.tableStart + o[e], r.header_cell, s[e].attrs);
			n(a);
		}
		return !0;
	};
}
function pE(e, t, n) {
	let r = t.map.cellsInRect({
		left: 0,
		top: 0,
		right: e == "row" ? t.map.width : 1,
		bottom: e == "column" ? t.map.height : 1
	});
	for (let e = 0; e < r.length; e++) {
		let i = t.table.nodeAt(r[e]);
		if (i && i.type !== n.header_cell) return !1;
	}
	return !0;
}
function mE(e, t) {
	return t ||= { useDeprecatedLogic: !1 }, t.useDeprecatedLogic ? fE(e) : function(t, n) {
		if (!kT(t)) return !1;
		if (n) {
			let r = TT(t.schema), i = JT(t), a = t.tr, o = pE("row", i, r), s = pE("column", i, r), c = (e === "column" ? o : e === "row" && s) ? 1 : 0, l = e == "column" ? {
				left: 0,
				top: c,
				right: 1,
				bottom: i.map.height
			} : e == "row" ? {
				left: c,
				top: 0,
				right: i.map.width,
				bottom: 1
			} : i, u = e == "column" ? s ? r.cell : r.header_cell : e == "row" ? o ? r.cell : r.header_cell : r.cell;
			i.map.cellsInRect(l).forEach((e) => {
				let t = e + i.tableStart, n = a.doc.nodeAt(t);
				n && a.setNodeMarkup(t, u, n.attrs);
			}), n(a);
		}
		return !0;
	};
}
mE("row", { useDeprecatedLogic: !0 }), mE("column", { useDeprecatedLogic: !0 });
var hE = mE("cell", { useDeprecatedLogic: !0 });
function gE(e, t) {
	if (t < 0) {
		let t = e.nodeBefore;
		if (t) return e.pos - t.nodeSize;
		for (let t = e.index(-1) - 1, n = e.before(); t >= 0; t--) {
			let r = e.node(-1).child(t), i = r.lastChild;
			if (i) return n - 1 - i.nodeSize;
			n -= r.nodeSize;
		}
	} else {
		if (e.index() < e.parent.childCount - 1) return e.pos + e.nodeAfter.nodeSize;
		let t = e.node(-1);
		for (let n = e.indexAfter(-1), r = e.after(); n < t.childCount; n++) {
			let e = t.child(n);
			if (e.childCount) return r + 1;
			r += e.nodeSize;
		}
	}
	return null;
}
function _E(e) {
	return function(t, n) {
		if (!kT(t)) return !1;
		let r = gE(AT(t), e);
		if (r == null) return !1;
		if (n) {
			let e = t.doc.resolve(r);
			n(t.tr.setSelection(D.between(e, NT(e))).scrollIntoView());
		}
		return !0;
	};
}
function vE(e, t) {
	let n = e.selection.$anchor;
	for (let r = n.depth; r > 0; r--) if (n.node(r).type.spec.tableRole == "table") return t && t(e.tr.delete(n.before(r), n.after(r)).scrollIntoView()), !0;
	return !1;
}
function yE(e, t) {
	let n = e.selection;
	if (!(n instanceof Q)) return !1;
	if (t) {
		let r = e.tr, i = TT(e.schema).cell.createAndFill().content;
		n.forEachCell((e, t) => {
			e.content.eq(i) || r.replace(r.mapping.map(t + 1), r.mapping.map(t + e.nodeSize - 1), new S(i, 0, 0));
		}), r.docChanged && t(r);
	}
	return !0;
}
function bE(e) {
	if (e.size === 0) return null;
	let { content: t, openStart: n, openEnd: r } = e;
	for (; t.childCount == 1 && (n > 0 && r > 0 || t.child(0).type.spec.tableRole == "table");) n--, r--, t = t.child(0).content;
	let i = t.child(0), a = i.type.spec.tableRole, o = i.type.schema, s = [];
	if (a == "row") for (let e = 0; e < t.childCount; e++) {
		let i = t.child(e).content, a = e ? 0 : Math.max(0, n - 1), c = e < t.childCount - 1 ? 0 : Math.max(0, r - 1);
		(a || c) && (i = SE(TT(o).row, new S(i, a, c)).content), s.push(i);
	}
	else if (a == "cell" || a == "header_cell") s.push(n || r ? SE(TT(o).row, new S(t, n, r)).content : t);
	else return null;
	return xE(o, s);
}
function xE(e, t) {
	let n = [];
	for (let e = 0; e < t.length; e++) {
		let r = t[e];
		for (let t = r.childCount - 1; t >= 0; t--) {
			let { rowspan: i, colspan: a } = r.child(t).attrs;
			for (let t = e; t < e + i; t++) n[t] = (n[t] || 0) + a;
		}
	}
	let r = 0;
	for (let e = 0; e < n.length; e++) r = Math.max(r, n[e]);
	for (let i = 0; i < n.length; i++) if (i >= t.length && t.push(b.empty), n[i] < r) {
		let a = TT(e).cell.createAndFill(), o = [];
		for (let e = n[i]; e < r; e++) o.push(a);
		t[i] = t[i].append(b.from(o));
	}
	return {
		height: t.length,
		width: r,
		rows: t
	};
}
function SE(e, t) {
	let n = e.createAndFill();
	return new Fn(n).replace(0, n.content.size, t).doc;
}
function CE({ width: e, height: t, rows: n }, r, i) {
	if (e != r) {
		let t = [], i = [];
		for (let e = 0; e < n.length; e++) {
			let a = n[e], o = [];
			for (let n = t[e] || 0, i = 0; n < r; i++) {
				let s = a.child(i % a.childCount);
				n + s.attrs.colspan > r && (s = s.type.createChecked(IT(s.attrs, s.attrs.colspan, n + s.attrs.colspan - r), s.content)), o.push(s), n += s.attrs.colspan;
				for (let n = 1; n < s.attrs.rowspan; n++) t[e + n] = (t[e + n] || 0) + s.attrs.colspan;
			}
			i.push(b.from(o));
		}
		n = i, e = r;
	}
	if (t != i) {
		let e = [];
		for (let r = 0, a = 0; r < i; r++, a++) {
			let o = [], s = n[a % t];
			for (let e = 0; e < s.childCount; e++) {
				let t = s.child(e);
				r + t.attrs.rowspan > i && (t = t.type.create({
					...t.attrs,
					rowspan: Math.max(1, i - t.attrs.rowspan)
				}, t.content)), o.push(t);
			}
			e.push(b.from(o));
		}
		n = e, t = i;
	}
	return {
		width: e,
		height: t,
		rows: n
	};
}
function wE(e, t, n, r, i, a, o) {
	let s = e.doc.type.schema, c = TT(s), l, u;
	if (i > t.width) for (let a = 0, s = 0; a < t.height; a++) {
		let d = n.child(a);
		s += d.nodeSize;
		let f = [], p;
		p = d.lastChild == null || d.lastChild.type == c.cell ? l ||= c.cell.createAndFill() : u ||= c.header_cell.createAndFill();
		for (let e = t.width; e < i; e++) f.push(p);
		e.insert(e.mapping.slice(o).map(s - 1 + r), f);
	}
	if (a > t.height) {
		let s = [];
		for (let e = 0, r = (t.height - 1) * t.width; e < Math.max(t.width, i); e++) {
			let i = e >= t.width ? !1 : n.nodeAt(t.map[r + e]).type == c.header_cell;
			s.push(i ? u ||= c.header_cell.createAndFill() : l ||= c.cell.createAndFill());
		}
		let d = c.row.create(null, b.from(s)), f = [];
		for (let e = t.height; e < a; e++) f.push(d);
		e.insert(e.mapping.slice(o).map(r + n.nodeSize - 2), f);
	}
	return !!(l || u);
}
function TE(e, t, n, r, i, a, o, s) {
	if (o == 0 || o == t.height) return !1;
	let c = !1;
	for (let l = i; l < a; l++) {
		let i = o * t.width + l, a = t.map[i];
		if (t.map[i - t.width] == a) {
			c = !0;
			let i = n.nodeAt(a), { top: u, left: d } = t.findCell(a);
			e.setNodeMarkup(e.mapping.slice(s).map(a + r), null, {
				...i.attrs,
				rowspan: o - u
			}), e.insert(e.mapping.slice(s).map(t.positionAt(o, d, n)), i.type.createAndFill({
				...i.attrs,
				rowspan: u + i.attrs.rowspan - o
			})), l += i.attrs.colspan - 1;
		}
	}
	return c;
}
function EE(e, t, n, r, i, a, o, s) {
	if (o == 0 || o == t.width) return !1;
	let c = !1;
	for (let l = i; l < a; l++) {
		let i = l * t.width + o, a = t.map[i];
		if (t.map[i - 1] == a) {
			c = !0;
			let i = n.nodeAt(a), u = t.colCount(a), d = e.mapping.slice(s).map(a + r);
			e.setNodeMarkup(d, null, IT(i.attrs, o - u, i.attrs.colspan - (o - u))), e.insert(d + i.nodeSize, i.type.createAndFill(IT(i.attrs, 0, o - u))), l += i.attrs.rowspan - 1;
		}
	}
	return c;
}
function DE(e, t, n, r, i) {
	let a = n ? e.doc.nodeAt(n - 1) : e.doc;
	if (!a) throw Error("No table found");
	let o = bT.get(a), { top: s, left: c } = r, l = c + i.width, u = s + i.height, d = e.tr, f = 0;
	function p() {
		if (a = n ? d.doc.nodeAt(n - 1) : d.doc, !a) throw Error("No table found");
		o = bT.get(a), f = d.mapping.maps.length;
	}
	wE(d, o, a, n, l, u, f) && p(), TE(d, o, a, n, c, l, s, f) && p(), TE(d, o, a, n, c, l, u, f) && p(), EE(d, o, a, n, s, u, c, f) && p(), EE(d, o, a, n, s, u, l, f) && p();
	for (let e = s; e < u; e++) {
		let t = o.positionAt(e, c, a), r = o.positionAt(e, l, a);
		d.replace(d.mapping.slice(f).map(t + n), d.mapping.slice(f).map(r + n), new S(i.rows[e - s], 0, 0));
	}
	p(), d.setSelection(new Q(d.doc.resolve(n + o.positionAt(s, c, a)), d.doc.resolve(n + o.positionAt(u - 1, l - 1, a)))), t(d);
}
var OE = Lc({
	ArrowLeft: AE("horiz", -1),
	ArrowRight: AE("horiz", 1),
	ArrowUp: AE("vert", -1),
	ArrowDown: AE("vert", 1),
	"Shift-ArrowLeft": jE("horiz", -1),
	"Shift-ArrowRight": jE("horiz", 1),
	"Shift-ArrowUp": jE("vert", -1),
	"Shift-ArrowDown": jE("vert", 1),
	Backspace: yE,
	"Mod-Backspace": yE,
	Delete: yE,
	"Mod-Delete": yE
});
function kE(e, t, n) {
	return !n.eq(e.selection) && (t && t(e.tr.setSelection(n).scrollIntoView()), !0);
}
function AE(e, t) {
	return (n, r, i) => {
		if (!i) return !1;
		let a = n.selection;
		if (a instanceof Q) return kE(n, r, E.near(a.$headCell, t));
		if (e != "horiz" && !a.empty) return !1;
		let o = FE(i, e, t);
		if (o == null) return !1;
		if (e == "horiz") return kE(n, r, E.near(n.doc.resolve(a.head + t), t));
		{
			let i = n.doc.resolve(o), a = FT(i, e, t), s;
			return s = a ? E.near(a, 1) : t < 0 ? E.near(n.doc.resolve(i.before(-1)), -1) : E.near(n.doc.resolve(i.after(-1)), 1), kE(n, r, s);
		}
	};
}
function jE(e, t) {
	return (n, r, i) => {
		if (!i) return !1;
		let a = n.selection, o;
		if (a instanceof Q) o = a;
		else {
			let r = FE(i, e, t);
			if (r == null) return !1;
			o = new Q(n.doc.resolve(r));
		}
		let s = FT(o.$headCell, e, t);
		return s ? kE(n, r, new Q(o.$anchorCell, s)) : !1;
	};
}
function ME(e, t) {
	let n = e.state.doc, r = DT(n.resolve(t));
	return r ? (e.dispatch(e.state.tr.setSelection(new Q(r))), !0) : !1;
}
function NE(e, t, n) {
	if (!kT(e.state)) return !1;
	let r = bE(n), i = e.state.selection;
	if (i instanceof Q) {
		r ||= {
			width: 1,
			height: 1,
			rows: [b.from(SE(TT(e.state.schema).cell, n))]
		};
		let t = i.$anchorCell.node(-1), a = i.$anchorCell.start(-1), o = bT.get(t).rectBetween(i.$anchorCell.pos - a, i.$headCell.pos - a);
		return r = CE(r, o.right - o.left, o.bottom - o.top), DE(e.state, e.dispatch, a, o, r), !0;
	}
	if (r) {
		let t = AT(e.state), n = t.start(-1);
		return DE(e.state, e.dispatch, n, bT.get(t.node(-1)).findCell(t.pos - n), r), !0;
	}
	return !1;
}
function PE(e, t) {
	if (t.button != 0 || t.ctrlKey || t.metaKey) return;
	let n = IE(e, t.target), r;
	if (t.shiftKey && e.state.selection instanceof Q) i(e.state.selection.$anchorCell, t), t.preventDefault();
	else if (t.shiftKey && n && (r = DT(e.state.selection.$anchor)) != null && LE(e, t)?.pos != r.pos) i(r, t), t.preventDefault();
	else if (!n) return;
	function i(t, n) {
		let r = LE(e, n), i = ET.getState(e.state) == null;
		if (!r || !PT(t, r)) {
			if (i) r = t;
			else return;
		}
		let a = new Q(t, r);
		if (i || !e.state.selection.eq(a)) {
			let n = e.state.tr.setSelection(a);
			i && n.setMeta(ET, t.pos), e.dispatch(n);
		}
	}
	function a() {
		e.root.removeEventListener("mouseup", a), e.root.removeEventListener("dragstart", a), e.root.removeEventListener("mousemove", o), ET.getState(e.state) != null && e.dispatch(e.state.tr.setMeta(ET, -1));
	}
	function o(r) {
		let o = r, s = ET.getState(e.state), c;
		if (s != null) c = e.state.doc.resolve(s);
		else if (IE(e, o.target) != n && (c = LE(e, t), !c)) return a();
		c && i(c, o);
	}
	e.root.addEventListener("mouseup", a), e.root.addEventListener("dragstart", a), e.root.addEventListener("mousemove", o);
}
function FE(e, t, n) {
	if (!(e.state.selection instanceof D)) return null;
	let { $head: r } = e.state.selection;
	for (let i = r.depth - 1; i >= 0; i--) {
		let a = r.node(i);
		if ((n < 0 ? r.index(i) : r.indexAfter(i)) != (n < 0 ? 0 : a.childCount)) return null;
		if (a.type.spec.tableRole == "cell" || a.type.spec.tableRole == "header_cell") {
			let a = r.before(i), o = t == "vert" ? n > 0 ? "down" : "up" : n > 0 ? "right" : "left";
			return e.endOfTextblock(o) ? a : null;
		}
	}
	return null;
}
function IE(e, t) {
	for (; t && t != e.dom; t = t.parentNode) if (t.nodeName == "TD" || t.nodeName == "TH") return t;
	return null;
}
function LE(e, t) {
	let n = e.posAtCoords({
		left: t.clientX,
		top: t.clientY
	});
	if (!n) return null;
	let { inside: r, pos: i } = n;
	return r >= 0 && DT(e.state.doc.resolve(r)) || DT(e.state.doc.resolve(i));
}
var RE = class {
	constructor(e, t) {
		this.node = e, this.defaultCellMinWidth = t, this.dom = document.createElement("div"), this.dom.className = "tableWrapper", this.table = this.dom.appendChild(document.createElement("table")), this.table.style.setProperty("--default-cell-min-width", `${t}px`), this.colgroup = this.table.appendChild(document.createElement("colgroup")), zE(e, this.colgroup, this.table, t), this.contentDOM = this.table.appendChild(document.createElement("tbody"));
	}
	update(e) {
		return e.type == this.node.type && (this.node = e, zE(e, this.colgroup, this.table, this.defaultCellMinWidth), !0);
	}
	ignoreMutation(e) {
		return e.type == "attributes" && (e.target == this.table || this.colgroup.contains(e.target));
	}
};
function zE(e, t, n, r, i, a) {
	let o = 0, s = !0, c = t.firstChild, l = e.firstChild;
	if (l) {
		for (let e = 0, n = 0; e < l.childCount; e++) {
			let { colspan: u, colwidth: d } = l.child(e).attrs;
			for (let e = 0; e < u; e++, n++) {
				let l = i == n ? a : d && d[e], u = l ? l + "px" : "";
				if (o += l || r, l || (s = !1), c) c.style.width != u && (c.style.width = u), c = c.nextSibling;
				else {
					let e = document.createElement("col");
					e.style.width = u, t.appendChild(e);
				}
			}
		}
		for (; c;) {
			var u;
			let e = c.nextSibling;
			(u = c.parentNode) == null || u.removeChild(c), c = e;
		}
		s ? (n.style.width = o + "px", n.style.minWidth = "") : (n.style.width = "", n.style.minWidth = o + "px");
	}
}
var BE = new ir("tableColumnResizing");
function VE({ handleWidth: e = 5, cellMinWidth: t = 25, defaultCellMinWidth: n = 100, View: r = RE, lastColumnResizable: i = !0 } = {}) {
	let a = new k({
		key: BE,
		state: {
			init(e, t) {
				var i;
				let o = (i = a.spec) == null || (i = i.props) == null ? void 0 : i.nodeViews, s = TT(t.schema).table.name;
				return r && o && (o[s] = (e, t) => new r(e, n, t)), new HE(-1, !1);
			},
			apply(e, t) {
				return t.apply(e);
			}
		},
		props: {
			attributes: (e) => {
				let t = BE.getState(e);
				return t && t.activeHandle > -1 ? { class: "resize-cursor" } : {};
			},
			handleDOMEvents: {
				mousemove: (t, n) => {
					UE(t, n, e, i);
				},
				mouseleave: (e) => {
					WE(e);
				},
				mousedown: (e, r) => {
					GE(e, r, t, n);
				}
			},
			decorations: (e) => {
				let t = BE.getState(e);
				if (t && t.activeHandle > -1) return eD(e, t.activeHandle);
			},
			nodeViews: {}
		}
	});
	return a;
}
var HE = class e {
	constructor(e, t) {
		this.activeHandle = e, this.dragging = t;
	}
	apply(t) {
		let n = this, r = t.getMeta(BE);
		if (r && r.setHandle != null) return new e(r.setHandle, !1);
		if (r && r.setDragging !== void 0) return new e(n.activeHandle, r.setDragging);
		if (n.activeHandle > -1 && t.docChanged) {
			let r = t.mapping.map(n.activeHandle, -1);
			return MT(t.doc.resolve(r)) || (r = -1), new e(r, n.dragging);
		}
		return n;
	}
};
function UE(e, t, n, r) {
	if (!e.editable) return;
	let i = BE.getState(e.state);
	if (i && !i.dragging) {
		let a = qE(t.target), o = -1;
		if (a) {
			let { left: r, right: i } = a.getBoundingClientRect();
			t.clientX - r <= n ? o = JE(e, t, "left", n) : i - t.clientX <= n && (o = JE(e, t, "right", n));
		}
		if (o != i.activeHandle) {
			if (!r && o !== -1) {
				let t = e.state.doc.resolve(o), n = t.node(-1), r = bT.get(n), i = t.start(-1);
				if (r.colCount(t.pos - i) + t.nodeAfter.attrs.colspan - 1 == r.width - 1) return;
			}
			XE(e, o);
		}
	}
}
function WE(e) {
	if (!e.editable) return;
	let t = BE.getState(e.state);
	t && t.activeHandle > -1 && !t.dragging && XE(e, -1);
}
function GE(e, t, n, r) {
	if (!e.editable) return !1;
	let i = e.dom.ownerDocument.defaultView ?? window, a = BE.getState(e.state);
	if (!a || a.activeHandle == -1 || a.dragging) return !1;
	let o = e.state.doc.nodeAt(a.activeHandle), s = KE(e, a.activeHandle, o.attrs);
	e.dispatch(e.state.tr.setMeta(BE, { setDragging: {
		startX: t.clientX,
		startWidth: s
	} }));
	function c(t) {
		i.removeEventListener("mouseup", c), i.removeEventListener("mousemove", l);
		let r = BE.getState(e.state);
		r?.dragging && (ZE(e, r.activeHandle, YE(r.dragging, t, n)), e.dispatch(e.state.tr.setMeta(BE, { setDragging: null })));
	}
	function l(t) {
		if (!t.which) return c(t);
		let i = BE.getState(e.state);
		if (i && i.dragging) {
			let a = YE(i.dragging, t, n);
			QE(e, i.activeHandle, a, r);
		}
	}
	return QE(e, a.activeHandle, s, r), i.addEventListener("mouseup", c), i.addEventListener("mousemove", l), t.preventDefault(), !0;
}
function KE(e, t, { colspan: n, colwidth: r }) {
	let i = r && r[r.length - 1];
	if (i) return i;
	let a = e.domAtPos(t), o = a.node.childNodes[a.offset].offsetWidth, s = n;
	if (r) for (let e = 0; e < n; e++) r[e] && (o -= r[e], s--);
	return o / s;
}
function qE(e) {
	for (; e && e.nodeName != "TD" && e.nodeName != "TH";) e = e.classList && e.classList.contains("ProseMirror") ? null : e.parentNode;
	return e;
}
function JE(e, t, n, r) {
	let i = n == "right" ? -r : r, a = e.posAtCoords({
		left: t.clientX + i,
		top: t.clientY
	});
	if (!a) return -1;
	let { pos: o } = a, s = DT(e.state.doc.resolve(o));
	if (!s) return -1;
	if (n == "right") return s.pos;
	let c = bT.get(s.node(-1)), l = s.start(-1), u = c.map.indexOf(s.pos - l);
	return u % c.width == 0 ? -1 : l + c.map[u - 1];
}
function YE(e, t, n) {
	let r = t.clientX - e.startX;
	return Math.max(n, e.startWidth + r);
}
function XE(e, t) {
	e.dispatch(e.state.tr.setMeta(BE, { setHandle: t }));
}
function ZE(e, t, n) {
	let r = e.state.doc.resolve(t), i = r.node(-1), a = bT.get(i), o = r.start(-1), s = a.colCount(r.pos - o) + r.nodeAfter.attrs.colspan - 1, c = e.state.tr;
	for (let e = 0; e < a.height; e++) {
		let t = e * a.width + s;
		if (e && a.map[t] == a.map[t - a.width]) continue;
		let r = a.map[t], l = i.nodeAt(r).attrs, u = l.colspan == 1 ? 0 : s - a.colCount(r);
		if (l.colwidth && l.colwidth[u] == n) continue;
		let d = l.colwidth ? l.colwidth.slice() : $E(l.colspan);
		d[u] = n, c.setNodeMarkup(o + r, null, {
			...l,
			colwidth: d
		});
	}
	c.docChanged && e.dispatch(c);
}
function QE(e, t, n, r) {
	let i = e.state.doc.resolve(t), a = i.node(-1), o = i.start(-1), s = bT.get(a).colCount(i.pos - o) + i.nodeAfter.attrs.colspan - 1, c = e.domAtPos(i.start(-1)).node;
	for (; c && c.nodeName != "TABLE";) c = c.parentNode;
	c && zE(a, c.firstChild, c, r, s, n);
}
function $E(e) {
	return Array(e).fill(0);
}
function eD(e, t) {
	let n = [], r = e.doc.resolve(t), i = r.node(-1);
	if (!i) return A.empty;
	let a = bT.get(i), o = r.start(-1), s = a.colCount(r.pos - o) + r.nodeAfter.attrs.colspan - 1;
	for (let t = 0; t < a.height; t++) {
		let r = s + t * a.width;
		if ((s == a.width - 1 || a.map[r] != a.map[r + 1]) && (t == 0 || a.map[r] != a.map[r - a.width])) {
			let t = a.map[r], s = o + t + i.nodeAt(t).nodeSize - 1, c = document.createElement("div");
			c.className = "column-resize-handle", BE.getState(e)?.dragging && n.push(Ms.node(o + t, o + t + i.nodeAt(t).nodeSize, { class: "column-resize-dragging" })), n.push(Ms.widget(s, c));
		}
	}
	return A.create(e.doc, n);
}
function tD({ allowTableNodeSelection: e = !1 } = {}) {
	return new k({
		key: ET,
		state: {
			init() {
				return null;
			},
			apply(e, t) {
				let n = e.getMeta(ET);
				if (n != null) return n == -1 ? null : n;
				if (t == null || !e.docChanged) return t;
				let { deleted: r, pos: i } = e.mapping.mapResult(t);
				return r ? null : i;
			}
		},
		props: {
			decorations: BT,
			handleDOMEvents: { mousedown: PE },
			createSelectionBetween(e) {
				return ET.getState(e.state) == null ? null : e.state.selection;
			},
			handleTripleClick: ME,
			handleKeyDown: OE,
			handlePaste: NE
		},
		appendTransaction(t, n, r) {
			return UT(r, KT(r, n), e);
		}
	});
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@tiptap+extension-table@3.31.3+9ea2bbe04937c6bd/node_modules/@tiptap/extension-table/dist/index.js
var nD = /* @__PURE__ */ e({
	DEFAULT_CELL_LINE_SEPARATOR: () => "",
	Table: () => kD,
	TableCell: () => fD,
	TableHeader: () => pD,
	TableKit: () => AD,
	TableRow: () => mD,
	TableView: () => _D,
	createColGroup: () => vD,
	createTable: () => xD,
	escapeTableCellPipes: () => TD,
	preprocessTablePipes: () => ED,
	renderTableToMarkdown: () => OD,
	updateColumns: () => gD
});
function rD(e) {
	return e === "left" || e === "right" || e === "center" ? e : null;
}
function iD(e) {
	let t = (e.style.textAlign || "").trim().toLowerCase(), n = (e.getAttribute("align") || "").trim().toLowerCase();
	return rD(t || n);
}
function aD(e) {
	return rD(e?.align);
}
function oD() {
	return {
		default: null,
		parseHTML: (e) => iD(e),
		renderHTML: (e) => e.align ? { style: `text-align: ${e.align}` } : {}
	};
}
function sD(e) {
	let t = e.parentElement, n = e.closest("table");
	if (!t || !n) return null;
	let r = Array.from(t.children).indexOf(e), i = n.querySelectorAll("colgroup > col")[r]?.getAttribute("width");
	return i ? [parseInt(i, 10)] : null;
}
function cD(e) {
	let t = e.getAttribute("colwidth");
	return t ? t.split(",").map((e) => parseInt(e, 10)) : sD(e);
}
var lD = /[ \t\r\n\f]+/g;
function uD(e) {
	return e.children.length > 0 ? !1 : (e.textContent ?? "").replace(lD, "") === "";
}
function dD(e) {
	let t = e.createAndFill();
	if (!t) throw Error(`[tiptap error]: "${e.name}" has no default content to backfill.`);
	return t.content;
}
var fD = lm.create({
	name: "tableCell",
	addOptions() {
		return { HTMLAttributes: {} };
	},
	content: "block+",
	addAttributes() {
		return {
			colspan: { default: 1 },
			rowspan: { default: 1 },
			colwidth: {
				default: null,
				parseHTML: cD
			},
			align: oD()
		};
	},
	tableRole: "cell",
	isolating: !0,
	parseHTML() {
		return [{
			tag: "td",
			getAttrs: (e) => uD(e) ? {} : !1,
			getContent: (e, t) => dD(t.nodes[this.name])
		}, { tag: "td" }];
	},
	renderHTML({ HTMLAttributes: e }) {
		return [
			"td",
			N(this.options.HTMLAttributes, e),
			0
		];
	}
}), pD = lm.create({
	name: "tableHeader",
	addOptions() {
		return { HTMLAttributes: {} };
	},
	content: "block+",
	addAttributes() {
		return {
			colspan: { default: 1 },
			rowspan: { default: 1 },
			colwidth: {
				default: null,
				parseHTML: cD
			},
			align: oD()
		};
	},
	tableRole: "header_cell",
	isolating: !0,
	parseHTML() {
		return [{
			tag: "th",
			getAttrs: (e) => uD(e) ? {} : !1,
			getContent: (e, t) => dD(t.nodes[this.name])
		}, { tag: "th" }];
	},
	renderHTML({ HTMLAttributes: e }) {
		return [
			"th",
			N(this.options.HTMLAttributes, e),
			0
		];
	}
}), mD = lm.create({
	name: "tableRow",
	addOptions() {
		return { HTMLAttributes: {} };
	},
	content: "(tableCell | tableHeader)*",
	tableRole: "row",
	parseHTML() {
		return [{ tag: "tr" }];
	},
	renderHTML({ HTMLAttributes: e }) {
		return [
			"tr",
			N(this.options.HTMLAttributes, e),
			0
		];
	}
});
function hD(e, t) {
	return t ? ["width", `${Math.max(t, e)}px`] : ["min-width", `${e}px`];
}
function gD(e, t, n, r, i, a) {
	let o = 0, s = !0, c = t.firstChild, l = e.firstChild;
	if (l !== null) for (let e = 0, n = 0; e < l.childCount; e += 1) {
		let { colspan: u, colwidth: d } = l.child(e).attrs;
		for (let e = 0; e < u; e += 1, n += 1) {
			let l = i === n ? a : d && d[e], u = l ? `${l}px` : "";
			if (o += l || r, l || (s = !1), c) {
				if (c.style.width !== u) {
					let [e, t] = hD(r, l);
					c.style.setProperty(e, t);
				}
				c = c.nextSibling;
			} else {
				let e = document.createElement("col"), [n, i] = hD(r, l);
				e.style.setProperty(n, i), t.appendChild(e);
			}
		}
	}
	for (; c;) {
		var u;
		let e = c.nextSibling;
		(u = c.parentNode) == null || u.removeChild(c), c = e;
	}
	let d = e.attrs.style && typeof e.attrs.style == "string" && /\bwidth\s*:/i.test(e.attrs.style);
	s && !d ? (n.style.width = `${o}px`, n.style.minWidth = "") : (n.style.width = "", n.style.minWidth = `${o}px`);
}
var _D = class {
	constructor(e, t, n, r = {}) {
		this.node = e, this.cellMinWidth = t, this.dom = document.createElement("div"), this.dom.className = "tableWrapper", this.table = this.dom.appendChild(document.createElement("table"));
		for (let [e, t] of Object.entries(r)) t != null && (e === "style" ? this.table.style.cssText = String(t) : this.table.setAttribute(e, String(t)));
		e.attrs.style && (this.table.style.cssText = e.attrs.style), this.colgroup = this.table.appendChild(document.createElement("colgroup")), gD(e, this.colgroup, this.table, t), this.contentDOM = this.table.appendChild(document.createElement("tbody"));
	}
	update(e) {
		return e.type === this.node.type && (this.node = e, gD(e, this.colgroup, this.table, this.cellMinWidth), !0);
	}
	ignoreMutation(e) {
		let t = e.target, n = this.dom.contains(t), r = this.contentDOM.contains(t);
		return !(!n || r || e.type !== "attributes" && e.type !== "childList" && e.type !== "characterData");
	}
};
function vD(e, t, n, r) {
	let i = 0, a = !0, o = [], s = e.firstChild;
	if (!s) return {};
	for (let e = 0, c = 0; e < s.childCount; e += 1) {
		let { colspan: l, colwidth: u } = s.child(e).attrs;
		for (let e = 0; e < l; e += 1, c += 1) {
			let s = n === c ? r : u && u[e];
			i += s || t, s || (a = !1);
			let [l, d] = hD(t, s);
			o.push(["col", { style: `${l}: ${d}` }]);
		}
	}
	let c = a ? `${i}px` : "", l = a ? "" : `${i}px`;
	return {
		colgroup: [
			"colgroup",
			{},
			...o
		],
		tableWidth: c,
		tableMinWidth: l
	};
}
function yD(e, t) {
	return t ? e.createChecked(null, t) : e.createAndFill();
}
function bD(e) {
	if (e.cached.tableNodeTypes) return e.cached.tableNodeTypes;
	let t = {};
	return Object.keys(e.nodes).forEach((n) => {
		let r = e.nodes[n];
		r.spec.tableRole && (t[r.spec.tableRole] = r);
	}), e.cached.tableNodeTypes = t, t;
}
function xD(e, t, n, r, i) {
	let a = bD(e), o = [], s = [];
	for (let e = 0; e < n; e += 1) {
		let e = yD(a.cell, i);
		if (e && s.push(e), r) {
			let e = yD(a.header_cell, i);
			e && o.push(e);
		}
	}
	let c = [];
	for (let e = 0; e < t; e += 1) c.push(a.row.createChecked(null, r && e === 0 ? o : s));
	return a.table.createChecked(null, c);
}
function SD(e) {
	return e instanceof Q;
}
var CD = ({ editor: e }) => {
	let { selection: t } = e.state;
	if (!SD(t)) return !1;
	let n = 0;
	return su(t.ranges[0].$from, (e) => e.type.name === "table")?.node.descendants((e) => {
		if (e.type.name === "table") return !1;
		["tableCell", "tableHeader"].includes(e.type.name) && (n += 1);
	}), n === t.ranges.length && (e.commands.deleteTable(), !0);
};
function wD(e, t) {
	let n = e.mapping.map(t);
	if (su(e.selection.$from, (e) => e.type.name === "table")?.pos === n) return;
	let r = e.doc.nodeAt(n);
	if (!r) return;
	let i = n + r.nodeSize - 1;
	e.setSelection(D.near(e.doc.resolve(i), -1));
}
function TD(e) {
	let t = "", n = 0;
	for (; n < e.length;) {
		if (e[n] === "\\" && n + 1 < e.length) {
			t += e[n] + e[n + 1], n += 2;
			continue;
		}
		if (e[n] !== "`") {
			t += e[n++];
			continue;
		}
		let r = 0;
		for (; n + r < e.length && e[n + r] === "`";) r += 1;
		let i = n + r, a = !1;
		for (; i < e.length;) {
			if (e[i] !== "`") {
				i += 1;
				continue;
			}
			let o = 0;
			for (; i + o < e.length && e[i + o] === "`";) o += 1;
			if (o === r) {
				let o = e.slice(n + r, i);
				t += e.slice(n, n + r) + o.replace(/\\\||\|/g, (e) => e === "|" ? "\\|" : e) + e.slice(i, i + r), n = i + r, a = !0;
				break;
			}
			i += o;
		}
		a || (t += e.slice(n, n + r), n += r);
	}
	return t;
}
function ED(e) {
	return e.split("\n").map((e) => !e.includes("|") || !e.includes("`") ? e : TD(e)).join("\n");
}
function DD(e) {
	return (e || "").replace(/\s+/g, " ").trim();
}
function OD(e, t, n = {}) {
	let r = n.cellLineSeparator ?? "";
	if (!e || !e.content || e.content.length === 0) return "";
	let i = [];
	e.content.forEach((e) => {
		let n = [];
		e.content && e.content.forEach((e) => {
			let i = "";
			i = e.content && Array.isArray(e.content) && e.content.length > 1 ? e.content.map((e) => t.renderChildren(e)).join(r) : e.content ? t.renderChildren(e.content) : "";
			let a = DD(i.split(r).join("\n").replace(/[ \t]*\r?\n[ \t]*/g, "<br>")), o = e.type === "tableHeader", s = aD(e.attrs);
			n.push({
				text: a,
				isHeader: o,
				align: s
			});
		}), i.push(n);
	});
	let a = i.reduce((e, t) => Math.max(e, t.length), 0);
	if (a === 0) return "";
	let o = Array.from({ length: a }).fill(0);
	i.forEach((e) => {
		for (let t = 0; t < a; t += 1) {
			let n = (e[t]?.text || "").length;
			n > o[t] && (o[t] = n), o[t] < 3 && (o[t] = 3);
		}
	});
	let s = (e, t) => e + " ".repeat(Math.max(0, t - e.length)), c = i[0], l = c.some((e) => e.isHeader), u = Array.from({ length: a }).fill(null);
	i.forEach((e) => {
		for (let t = 0; t < a; t += 1) !u[t] && e[t]?.align && (u[t] = e[t].align);
	});
	let d = "\n", f = Array.from({ length: a }).map((e, t) => l && c[t] && c[t].text || "");
	return d += `| ${f.map((e, t) => s(e, o[t])).join(" | ")} |\n`, d += `| ${o.map((e, t) => {
		let n = Math.max(3, e), r = u[t];
		return r === "left" ? `:${"-".repeat(n)}` : r === "right" ? `${"-".repeat(n)}:` : r === "center" ? `:${"-".repeat(n)}:` : "-".repeat(n);
	}).join(" | ")} |\n`, (l ? i.slice(1) : i).forEach((e) => {
		d += `| ${Array.from({ length: a }).fill(0).map((t, n) => s(e[n] && e[n].text || "", o[n])).join(" | ")} |\n`;
	}), d;
}
var kD = lm.create({
	name: "table",
	addOptions() {
		return {
			HTMLAttributes: {},
			resizable: !1,
			renderWrapper: !1,
			handleWidth: 5,
			cellMinWidth: 25,
			View: _D,
			lastColumnResizable: !0,
			allowTableNodeSelection: !1
		};
	},
	content: "tableRow+",
	tableRole: "table",
	isolating: !0,
	group: "block",
	parseHTML() {
		return [{ tag: "table" }];
	},
	renderHTML({ node: e, HTMLAttributes: t }) {
		let { colgroup: n, tableWidth: r, tableMinWidth: i } = vD(e, this.options.cellMinWidth), a = t.style;
		function o() {
			return a || (r ? `width: ${r}` : `min-width: ${i}`);
		}
		let s = [
			"table",
			N(this.options.HTMLAttributes, t, { style: o() }),
			n,
			["tbody", 0]
		];
		return this.options.renderWrapper ? [
			"div",
			{ class: "tableWrapper" },
			s
		] : s;
	},
	parseMarkdown: (e, t) => {
		let n = [], r = Array.isArray(e.align) ? e.align : [];
		if (e.header) {
			let i = [];
			e.header.forEach((e, n) => {
				let a = rD(r[n] ?? e.align), o = a ? { align: a } : {};
				i.push(t.createNode("tableHeader", o, [{
					type: "paragraph",
					content: t.parseInline(e.tokens)
				}]));
			}), n.push(t.createNode("tableRow", {}, i));
		}
		return e.rows && e.rows.forEach((e) => {
			let i = [];
			e.forEach((e, n) => {
				let a = rD(r[n] ?? e.align), o = a ? { align: a } : {};
				i.push(t.createNode("tableCell", o, [{
					type: "paragraph",
					content: t.parseInline(e.tokens)
				}]));
			}), n.push(t.createNode("tableRow", {}, i));
		}), t.createNode("table", void 0, n);
	},
	renderMarkdown: (e, t) => OD(e, t),
	markdownTokenizer: {
		name: "table",
		level: "block",
		start: (e) => {
			let t = e.split("\n");
			if (t.length < 2) return -1;
			let n = t[1];
			return !/^[ \t|:]*-[ \t|:-]*$/.test(n) || !n.includes("|") ? -1 : t[0].includes("|") ? 0 : -1;
		},
		tokenize(e, t, n) {
			let r = e.indexOf("\n\n"), i = r >= 0 ? e.slice(0, r) : e, a = i.split("\n");
			if (a.length < 2) return;
			let o = a[1];
			if (!/^[ \t|:]*-[ \t|:-]*$/.test(o) || !o.includes("|")) return;
			let s = ED(i);
			if (s === i) return;
			let c = n.blockTokens(s)[0];
			if (c?.type !== "table" || !c.raw) return;
			let l = c.raw.split("\n").length, u = e.split("\n").slice(0, l).join("\n");
			return {
				...c,
				raw: u
			};
		}
	},
	addCommands() {
		return {
			insertTable: ({ rows: e = 3, cols: t = 3, withHeaderRow: n = !0 } = {}) => ({ tr: r, dispatch: i, editor: a }) => {
				let o = xD(a.schema, e, t, n);
				if (i) {
					let e = r.selection.from + 1;
					r.replaceSelectionWith(o).scrollIntoView().setSelection(D.near(r.doc.resolve(e)));
				}
				return !0;
			},
			addColumnBefore: () => ({ state: e, dispatch: t }) => XT(e, t),
			addColumnAfter: () => ({ state: e, dispatch: t }) => ZT(e, t),
			deleteColumn: () => ({ state: e, dispatch: t }) => {
				let n = su(e.selection.$from, (e) => e.type.name === "table");
				return $T(e, t && ((e) => {
					n && wD(e, n.pos), t(e);
				}));
			},
			addRowBefore: () => ({ state: e, dispatch: t }) => nE(e, t),
			addRowAfter: () => ({ state: e, dispatch: t }) => rE(e, t),
			deleteRow: () => ({ state: e, dispatch: t }) => {
				let n = su(e.selection.$from, (e) => e.type.name === "table");
				return aE(e, t && ((e) => {
					n && wD(e, n.pos), t(e);
				}));
			},
			deleteTable: () => ({ state: e, dispatch: t }) => vE(e, t),
			mergeCells: () => ({ state: e, dispatch: t }) => cE(e, t),
			splitCell: () => ({ state: e, dispatch: t }) => lE(e, t),
			toggleHeaderColumn: () => ({ state: e, dispatch: t }) => mE("column")(e, t),
			toggleHeaderRow: () => ({ state: e, dispatch: t }) => mE("row")(e, t),
			toggleHeaderCell: () => ({ state: e, dispatch: t }) => hE(e, t),
			mergeOrSplit: () => ({ state: e, dispatch: t }) => cE(e, t) ? !0 : lE(e, t),
			setCellAttribute: (e, t) => ({ state: n, dispatch: r }) => dE(e, t)(n, r),
			goToNextCell: () => ({ state: e, dispatch: t }) => _E(1)(e, t),
			goToPreviousCell: () => ({ state: e, dispatch: t }) => _E(-1)(e, t),
			fixTables: () => ({ state: e, dispatch: t }) => (t && KT(e), !0),
			setCellSelection: (e) => ({ tr: t, dispatch: n }) => {
				if (n) {
					let n = Q.create(t.doc, e.anchorCell, e.headCell);
					t.setSelection(n);
				}
				return !0;
			}
		};
	},
	addKeyboardShortcuts() {
		return {
			Tab: () => this.editor.commands.goToNextCell() ? !0 : this.editor.can().addRowAfter() ? this.editor.chain().addRowAfter().goToNextCell().run() : !1,
			"Shift-Tab": () => this.editor.commands.goToPreviousCell(),
			Backspace: CD,
			"Mod-Backspace": CD,
			Delete: CD,
			"Mod-Delete": CD
		};
	},
	addProseMirrorPlugins() {
		return [...this.options.resizable && this.editor.isEditable ? [VE({
			handleWidth: this.options.handleWidth,
			cellMinWidth: this.options.cellMinWidth,
			defaultCellMinWidth: this.options.cellMinWidth,
			View: this.options.View,
			lastColumnResizable: this.options.lastColumnResizable
		})] : [], tD({ allowTableNodeSelection: this.options.allowTableNodeSelection })];
	},
	addNodeView() {
		let e = this.options.resizable && this.editor.isEditable, t = this.options.View;
		return e || !t ? null : ({ node: e, view: n, HTMLAttributes: r }) => {
			let i = N(this.options.HTMLAttributes, r);
			return new t(e, this.options.cellMinWidth, n, i);
		};
	},
	extendNodeSchema(e) {
		return { tableRole: M(j(e, "tableRole", {
			name: e.name,
			options: e.options,
			storage: e.storage
		})) };
	}
}), AD = P.create({
	name: "tableKit",
	addExtensions() {
		let e = [];
		return this.options.table !== !1 && e.push(kD.configure(this.options.table)), this.options.tableCell !== !1 && e.push(fD.configure(this.options.tableCell)), this.options.tableHeader !== !1 && e.push(pD.configure(this.options.tableHeader)), this.options.tableRow !== !1 && e.push(mD.configure(this.options.tableRow)), e;
	}
}), jD = /* @__PURE__ */ e({
	TextAlign: () => MD,
	default: () => ND
}), MD = P.create({
	name: "textAlign",
	addOptions() {
		return {
			types: [],
			alignments: [
				"left",
				"center",
				"right",
				"justify"
			],
			defaultAlignment: null
		};
	},
	addGlobalAttributes() {
		return [{
			types: this.options.types,
			attributes: { textAlign: {
				default: this.options.defaultAlignment,
				parseHTML: (e) => {
					let t = e.style.textAlign;
					return this.options.alignments.includes(t) ? t : this.options.defaultAlignment;
				},
				renderHTML: (e) => e.textAlign ? { style: `text-align: ${e.textAlign}` } : {}
			} }
		}];
	},
	addCommands() {
		return {
			setTextAlign: (e) => ({ commands: t }) => this.options.alignments.includes(e) ? this.options.types.map((n) => t.updateAttributes(n, { textAlign: e })).some((e) => e) : !1,
			unsetTextAlign: () => ({ commands: e }) => this.options.types.map((t) => e.resetAttributes(t, "textAlign")).some((e) => e),
			toggleTextAlign: (e) => ({ editor: t, commands: n }) => this.options.alignments.includes(e) ? t.isActive({ textAlign: e }) ? n.unsetTextAlign() : n.setTextAlign(e) : !1
		};
	},
	addKeyboardShortcuts() {
		return {
			"Mod-Shift-l": () => this.editor.commands.setTextAlign("left"),
			"Mod-Shift-e": () => this.editor.commands.setTextAlign("center"),
			"Mod-Shift-r": () => this.editor.commands.setTextAlign("right"),
			"Mod-Shift-j": () => this.editor.commands.setTextAlign("justify")
		};
	}
}), ND = MD;
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/dompurify@3.4.16/node_modules/dompurify/dist/purify.es.mjs
function PD(e, t) {
	this.v = e, this.k = t;
}
function FD(e, t) {
	(t == null || t > e.length) && (t = e.length);
	for (var n = 0, r = Array(t); n < t; n++) r[n] = e[n];
	return r;
}
function ID(e) {
	if (Array.isArray(e)) return e;
}
function LD(e, t) {
	var n = e == null ? null : typeof Symbol < "u" && e[Symbol.iterator] || e["@@iterator"];
	if (n != null) {
		var r, i, a, o, s = [], c = !0, l = !1;
		try {
			if (a = (n = n.call(e)).next, t === 0) {
				if (Object(n) !== n) return;
				c = !1;
			} else for (; !(c = (r = a.call(n)).done) && (s.push(r.value), s.length !== t); c = !0);
		} catch (e) {
			l = !0, i = e;
		} finally {
			try {
				if (!c && n.return != null && (o = n.return(), Object(o) !== o)) return;
			} finally {
				if (l) throw i;
			}
		}
		return s;
	}
}
function RD() {
	throw TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function zD(e, t) {
	return ID(e) || LD(e, t) || BD(e, t) || RD();
}
function BD(e, t) {
	if (e) {
		if (typeof e == "string") return FD(e, t);
		var n = {}.toString.call(e).slice(8, -1);
		return n === "Object" && e.constructor && (n = e.constructor.name), n === "Map" || n === "Set" ? Array.from(e) : n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n) ? FD(e, t) : void 0;
	}
}
function VD(e) {
	var t, n;
	function r(t, n) {
		try {
			var a = e[t](n), o = a.value, s = o instanceof PD;
			Promise.resolve(s ? o.v : o).then(function(n) {
				if (s) {
					var c = t === "return" && o.k ? t : "next";
					if (!o.k || n.done) return r(c, n);
					n = e[c](n).value;
				}
				i(!!a.done, n);
			}, function(e) {
				r("throw", e);
			});
		} catch (e) {
			i(2, e);
		}
	}
	function i(e, i) {
		e === 2 ? t.reject(i) : t.resolve({
			value: i,
			done: e
		}), (t = t.next) ? r(t.key, t.arg) : n = null;
	}
	this._invoke = function(e, i) {
		return new Promise(function(a, o) {
			var s = {
				key: e,
				arg: i,
				resolve: a,
				reject: o,
				next: null
			};
			n ? n = n.next = s : (t = n = s, r(e, i));
		});
	}, typeof e.return != "function" && (this.return = void 0);
}
VD.prototype[typeof Symbol == "function" && Symbol.asyncIterator || "@@asyncIterator"] = function() {
	return this;
}, VD.prototype.next = function(e) {
	return this._invoke("next", e);
}, VD.prototype.throw = function(e) {
	return this._invoke("throw", e);
}, VD.prototype.return = function(e) {
	return this._invoke("return", e);
};
var HD = Object.entries, UD = Object.setPrototypeOf, WD = Object.isFrozen, GD = Object.getPrototypeOf, KD = Object.getOwnPropertyDescriptor, qD = Object.freeze, JD = Object.seal, YD = Object.create, XD = typeof Reflect < "u" && Reflect, ZD = XD.apply, QD = XD.construct;
qD ||= function(e) {
	return e;
}, JD ||= function(e) {
	return e;
}, ZD ||= function(e, t) {
	var n = [...arguments].slice(2);
	return e.apply(t, n);
}, QD ||= function(e) {
	return new e(...[...arguments].slice(1));
};
var $D = yO(Array.prototype.forEach);
Array.prototype.indexOf;
var eO = yO(Array.prototype.lastIndexOf), tO = yO(Array.prototype.pop), nO = yO(Array.prototype.push);
Array.prototype.slice;
var rO = yO(Array.prototype.splice), iO = Array.isArray, aO = yO(String.prototype.toLowerCase), oO = yO(String.prototype.toString), sO = yO(String.prototype.match), cO = yO(String.prototype.replace), lO = yO(String.prototype.indexOf), uO = yO(String.prototype.trim), dO = yO(Number.prototype.toString), fO = yO(Boolean.prototype.toString), pO = typeof BigInt > "u" ? null : yO(BigInt.prototype.toString), mO = typeof Symbol > "u" ? null : yO(Symbol.prototype.toString), hO = yO(Object.prototype.hasOwnProperty), gO = yO(Object.prototype.toString), _O = yO(RegExp.prototype.test), vO = bO(TypeError);
function yO(e) {
	return function(t) {
		t instanceof RegExp && (t.lastIndex = 0);
		var n = [...arguments].slice(1);
		return ZD(e, t, n);
	};
}
function bO(e) {
	return function() {
		return QD(e, [...arguments]);
	};
}
function $(e, t) {
	let n = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : aO;
	if (UD && UD(e, null), !iO(t)) return e;
	let r = t.length;
	for (; r--;) {
		let i = t[r];
		if (typeof i == "string") {
			let e = n(i);
			e !== i && (WD(t) || (t[r] = e), i = e);
		}
		e[i] = !0;
	}
	return e;
}
function xO(e) {
	for (let t = 0; t < e.length; t++) hO(e, t) || (e[t] = null);
	return e;
}
function SO(e) {
	let t = YD(null);
	for (let r of HD(e)) {
		var n = zD(r, 2);
		let i = n[0], a = n[1];
		hO(e, i) && (t[i] = iO(a) ? xO(a) : a && typeof a == "object" && a.constructor === Object ? SO(a) : a);
	}
	return t;
}
function CO(e) {
	switch (typeof e) {
		case "string": return e;
		case "number": return dO(e);
		case "boolean": return fO(e);
		case "bigint": return pO ? pO(e) : "0";
		case "symbol": return mO ? mO(e) : "Symbol()";
		case "undefined": return gO(e);
		case "function":
		case "object": {
			if (e === null) return gO(e);
			let t = e, n = wO(t, "toString");
			if (typeof n == "function") {
				let e = n(t);
				return typeof e == "string" ? e : gO(e);
			}
			return gO(e);
		}
		default: return gO(e);
	}
}
function wO(e, t) {
	for (; e !== null;) {
		let n = KD(e, t);
		if (n) {
			if (n.get) return yO(n.get);
			if (typeof n.value == "function") return yO(n.value);
		}
		e = GD(e);
	}
	function n() {
		return null;
	}
	return n;
}
function TO(e) {
	try {
		return _O(e, ""), !0;
	} catch {
		return !1;
	}
}
var EO = qD(/* @__PURE__ */ "a.abbr.acronym.address.area.article.aside.audio.b.bdi.bdo.big.blink.blockquote.body.br.button.canvas.caption.center.cite.code.col.colgroup.content.data.datalist.dd.decorator.del.details.dfn.dialog.dir.div.dl.dt.element.em.fieldset.figcaption.figure.font.footer.form.h1.h2.h3.h4.h5.h6.head.header.hgroup.hr.html.i.img.input.ins.kbd.label.legend.li.main.map.mark.marquee.menu.menuitem.meter.nav.nobr.ol.optgroup.option.output.p.picture.pre.progress.q.rp.rt.ruby.s.samp.search.section.select.shadow.slot.small.source.spacer.span.strike.strong.style.sub.summary.sup.table.tbody.td.template.textarea.tfoot.th.thead.time.tr.track.tt.u.ul.var.video.wbr".split(".")), DO = qD(/* @__PURE__ */ "svg.a.altglyph.altglyphdef.altglyphitem.animatecolor.animatemotion.animatetransform.circle.clippath.defs.desc.ellipse.enterkeyhint.exportparts.filter.font.g.glyph.glyphref.hkern.image.inputmode.line.lineargradient.marker.mask.metadata.mpath.part.path.pattern.polygon.polyline.radialgradient.rect.stop.style.switch.symbol.text.textpath.title.tref.tspan.view.vkern".split(".")), OO = qD([
	"feBlend",
	"feColorMatrix",
	"feComponentTransfer",
	"feComposite",
	"feConvolveMatrix",
	"feDiffuseLighting",
	"feDisplacementMap",
	"feDistantLight",
	"feDropShadow",
	"feFlood",
	"feFuncA",
	"feFuncB",
	"feFuncG",
	"feFuncR",
	"feGaussianBlur",
	"feImage",
	"feMerge",
	"feMergeNode",
	"feMorphology",
	"feOffset",
	"fePointLight",
	"feSpecularLighting",
	"feSpotLight",
	"feTile",
	"feTurbulence"
]), kO = qD([
	"animate",
	"color-profile",
	"cursor",
	"discard",
	"font-face",
	"font-face-format",
	"font-face-name",
	"font-face-src",
	"font-face-uri",
	"foreignobject",
	"hatch",
	"hatchpath",
	"mesh",
	"meshgradient",
	"meshpatch",
	"meshrow",
	"missing-glyph",
	"script",
	"set",
	"solidcolor",
	"unknown",
	"use"
]), AO = qD(/* @__PURE__ */ "math.menclose.merror.mfenced.mfrac.mglyph.mi.mlabeledtr.mmultiscripts.mn.mo.mover.mpadded.mphantom.mroot.mrow.ms.mspace.msqrt.mstyle.msub.msup.msubsup.mtable.mtd.mtext.mtr.munder.munderover.mprescripts".split(".")), jO = qD([
	"maction",
	"maligngroup",
	"malignmark",
	"mlongdiv",
	"mscarries",
	"mscarry",
	"msgroup",
	"mstack",
	"msline",
	"msrow",
	"semantics",
	"annotation",
	"annotation-xml",
	"mprescripts",
	"none"
]), MO = qD(["#text"]), NO = qD(/* @__PURE__ */ "accept.action.align.alt.autocapitalize.autocomplete.autopictureinpicture.autoplay.background.bgcolor.border.capture.cellpadding.cellspacing.checked.cite.class.clear.color.cols.colspan.command.commandfor.controls.controlslist.coords.crossorigin.datetime.decoding.default.dir.disabled.disablepictureinpicture.disableremoteplayback.download.draggable.enctype.enterkeyhint.exportparts.face.for.headers.height.hidden.high.href.hreflang.id.inert.inputmode.integrity.ismap.kind.label.lang.list.loading.loop.low.max.maxlength.media.method.min.minlength.multiple.muted.name.nonce.noshade.novalidate.nowrap.open.optimum.part.pattern.placeholder.playsinline.popover.popovertarget.popovertargetaction.poster.preload.pubdate.radiogroup.readonly.rel.required.rev.reversed.role.rows.rowspan.spellcheck.scope.selected.shape.size.sizes.slot.span.srclang.start.src.srcset.step.style.summary.tabindex.title.translate.type.usemap.valign.value.width.wrap.xmlns".split(".")), PO = qD(/* @__PURE__ */ "accent-height.accumulate.additive.alignment-baseline.amplitude.ascent.attributename.attributetype.azimuth.basefrequency.baseline-shift.begin.bias.by.class.clip.clippathunits.clip-path.clip-rule.color.color-interpolation.color-interpolation-filters.color-profile.color-rendering.cx.cy.d.dx.dy.diffuseconstant.direction.display.divisor.dominant-baseline.dur.edgemode.elevation.end.exponent.fill.fill-opacity.fill-rule.filter.filterunits.flood-color.flood-opacity.font-family.font-size.font-size-adjust.font-stretch.font-style.font-variant.font-weight.fx.fy.g1.g2.glyph-name.glyphref.gradientunits.gradienttransform.height.href.id.image-rendering.in.in2.intercept.k.k1.k2.k3.k4.kerning.keypoints.keysplines.keytimes.lang.lengthadjust.letter-spacing.kernelmatrix.kernelunitlength.lighting-color.local.marker-end.marker-mid.marker-start.markerheight.markerunits.markerwidth.maskcontentunits.maskunits.max.mask.mask-type.media.method.mode.min.name.numoctaves.offset.operator.opacity.order.orient.orientation.origin.overflow.paint-order.path.pathlength.patterncontentunits.patterntransform.patternunits.pointer-events.points.preservealpha.preserveaspectratio.primitiveunits.r.rx.ry.radius.refx.refy.repeatcount.repeatdur.restart.result.rotate.scale.seed.shape-rendering.slope.specularconstant.specularexponent.spreadmethod.startoffset.stddeviation.stitchtiles.stop-color.stop-opacity.stroke-dasharray.stroke-dashoffset.stroke-linecap.stroke-linejoin.stroke-miterlimit.stroke-opacity.stroke.stroke-width.style.surfacescale.systemlanguage.tabindex.tablevalues.targetx.targety.transform.transform-origin.text-anchor.text-decoration.text-orientation.text-rendering.textlength.type.u1.u2.unicode.values.vector-effect.viewbox.visibility.version.vert-adv-y.vert-origin-x.vert-origin-y.width.word-spacing.wrap.writing-mode.xchannelselector.ychannelselector.x.x1.x2.xmlns.y.y1.y2.z.zoomandpan".split(".")), FO = qD(/* @__PURE__ */ "accent.accentunder.align.bevelled.close.columnalign.columnlines.columnspacing.columnspan.denomalign.depth.dir.display.displaystyle.encoding.fence.frame.height.href.id.largeop.length.linethickness.lquote.lspace.mathbackground.mathcolor.mathsize.mathvariant.maxsize.minsize.movablelimits.notation.numalign.open.rowalign.rowlines.rowspacing.rowspan.rspace.rquote.scriptlevel.scriptminsize.scriptsizemultiplier.selection.separator.separators.stretchy.subscriptshift.supscriptshift.symmetric.voffset.width.xmlns".split(".")), IO = qD([
	"xlink:href",
	"xml:id",
	"xlink:title",
	"xml:space",
	"xmlns:xlink"
]), LO = JD(/{{[\w\W]*|^[\w\W]*}}/g), RO = JD(/<%[\w\W]*|^[\w\W]*%>/g), zO = JD(/\${[\w\W]*/g), BO = JD(/^data-[\-\w.\u00B7-\uFFFF]+$/), VO = JD(/^aria-[\-\w]+$/), HO = JD(/^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|matrix):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i), UO = JD(/^(?:\w+script|data):/i), WO = JD(/[\u0000-\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]/g), GO = JD(/^html$/i), KO = JD(/^[a-z][.\w]*(-[.\w]+)+$/i), qO = JD(/<[/\w!]/g), JO = JD(/<[/\w]/g), YO = JD(/<\/no(script|embed|frames)/i), XO = JD(/\/>/i), ZO = {
	element: 1,
	attribute: 2,
	text: 3,
	cdataSection: 4,
	entityReference: 5,
	entityNode: 6,
	processingInstruction: 7,
	comment: 8,
	document: 9,
	documentType: 10,
	documentFragment: 11,
	notation: 12
}, QO = [
	"style",
	"script",
	"xmp",
	"iframe",
	"noembed",
	"noframes",
	"plaintext",
	"noscript"
], $O = qD($({}, QO)), ek = function() {
	let e = {};
	return $D(QO, (t) => {
		e[t] = JD(RegExp("</" + t + "(?=[\\t\\n\\f\\r />])", "i"));
	}), qD(e);
}(), tk = function() {
	return typeof window > "u" ? null : window;
}, nk = function(e, t) {
	if (typeof e != "object" || typeof e.createPolicy != "function") return null;
	let n = null, r = "data-tt-policy-suffix";
	t && t.hasAttribute(r) && (n = t.getAttribute(r));
	let i = "dompurify" + (n ? "#" + n : "");
	try {
		return e.createPolicy(i, {
			createHTML(e) {
				return e;
			},
			createScriptURL(e) {
				return e;
			}
		});
	} catch {
		return console.warn("TrustedTypes policy " + i + " could not be created."), null;
	}
}, rk = function() {
	return {
		afterSanitizeAttributes: [],
		afterSanitizeElements: [],
		afterSanitizeShadowDOM: [],
		beforeSanitizeAttributes: [],
		beforeSanitizeElements: [],
		beforeSanitizeShadowDOM: [],
		uponSanitizeAttribute: [],
		uponSanitizeElement: [],
		uponSanitizeShadowNode: []
	};
}, ik = function(e, t, n, r) {
	return hO(e, t) && iO(e[t]) ? $(r.base ? SO(r.base) : {}, e[t], r.transform) : n;
}, ak = function(e, t, n) {
	let r = hO(e, t) ? e[t] : void 0;
	return r && typeof r == "object" ? SO(r) : n();
};
function ok() {
	let e = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : tk(), t = (e) => ok(e);
	if (t.version = "3.4.16", t.removed = [], !e || !e.document || e.document.nodeType !== ZO.document || !e.Element) return t.isSupported = !1, t;
	let n = e.document, r = n, i = r.currentScript;
	e.DocumentFragment;
	let a = e.HTMLTemplateElement, o = e.Node, s = e.Element, c = e.NodeFilter;
	e.NamedNodeMap === void 0 && (e.NamedNodeMap || e.MozNamedAttrMap), e.HTMLFormElement;
	let l = e.DOMParser, u = e.trustedTypes, d = s.prototype, f = wO(d, "cloneNode"), p = wO(d, "remove"), m = wO(d, "removeAttributeNode"), h = wO(d, "nextSibling"), g = wO(d, "childNodes"), _ = wO(d, "parentNode"), ee = wO(d, "shadowRoot"), te = wO(d, "attributes"), v = o && o.prototype ? wO(o.prototype, "nodeType") : null, y = o && o.prototype ? wO(o.prototype, "nodeName") : null, ne = o && o.prototype ? wO(o.prototype, "ownerDocument") : null, re = function(e) {
		return v ? v(e) : e.nodeType;
	}, ie = function(e) {
		return y ? y(e) : e.nodeName;
	};
	if (typeof a == "function") {
		let e = n.createElement("template");
		e.content && e.content.ownerDocument && (n = e.content.ownerDocument);
	}
	let ae, b = "", oe, se = !1, ce = 0, x = function() {
		if (ce > 0) throw vO("A configured TRUSTED_TYPES_POLICY callback (createHTML or createScriptURL) must not call DOMPurify.sanitize, as that causes infinite recursion. Do not pass a policy whose callbacks wrap DOMPurify as TRUSTED_TYPES_POLICY; see the \"DOMPurify and Trusted Types\" section of the README.");
	}, le = function(e) {
		x(), ce++;
		try {
			return ae.createHTML(e);
		} finally {
			ce--;
		}
	}, S = function(e) {
		x(), ce++;
		try {
			return ae.createScriptURL(e);
		} finally {
			ce--;
		}
	}, ue = function() {
		return se ||= (oe = nk(u, i), !0), oe;
	}, de = n, fe = de.implementation, pe = de.createNodeIterator, me = de.createDocumentFragment, he = de.getElementsByTagName, ge = r.importNode, C = rk();
	t.isSupported = typeof HD == "function" && typeof _ == "function" && fe && fe.createHTMLDocument !== void 0;
	let _e = LO, ve = RO, ye = zO, be = BO, xe = VO, Se = UO, Ce = WO, we = KO, Te = HO, w = null, Ee = $({}, [
		...EO,
		...DO,
		...OO,
		...AO,
		...MO
	]), T = null, De = $({}, [
		...NO,
		...PO,
		...FO,
		...IO
	]), Oe = Object.seal(YD(null, {
		tagNameCheck: {
			writable: !0,
			configurable: !1,
			enumerable: !0,
			value: null
		},
		attributeNameCheck: {
			writable: !0,
			configurable: !1,
			enumerable: !0,
			value: null
		},
		allowCustomizedBuiltInElements: {
			writable: !0,
			configurable: !1,
			enumerable: !0,
			value: !1
		}
	})), ke = null, Ae = null, je = Object.seal(YD(null, {
		tagCheck: {
			writable: !0,
			configurable: !1,
			enumerable: !0,
			value: null
		},
		attributeCheck: {
			writable: !0,
			configurable: !1,
			enumerable: !0,
			value: null
		}
	})), Me = !0, Ne = !0, Pe = !1, Fe = !0, Ie = !1, Le = !0, Re = !1, ze = !1, Be = null, Ve = null, He = !1, Ue = !1, We = !1, Ge = !1, Ke = !0, qe = !1, Je = "user-content-", Ye = !0, Xe = !1, Ze = {}, Qe = null, $e = $({}, /* @__PURE__ */ "annotation-xml.audio.colgroup.desc.foreignobject.head.iframe.math.mi.mn.mo.ms.mtext.noembed.noframes.noscript.plaintext.script.selectedcontent.style.svg.template.thead.title.video.xmp".split(".")), et = null, tt = $({}, [
		"audio",
		"video",
		"img",
		"source",
		"image",
		"track"
	]), nt = null, rt = $({}, [
		"alt",
		"class",
		"for",
		"id",
		"label",
		"name",
		"pattern",
		"placeholder",
		"role",
		"summary",
		"title",
		"value",
		"style",
		"xmlns"
	]), it = "http://www.w3.org/1998/Math/MathML", at = "http://www.w3.org/2000/svg", ot = "http://www.w3.org/1999/xhtml", st = ot, ct = !1, lt = null, ut = $({}, [
		it,
		at,
		ot
	], oO), dt = qD([
		"mi",
		"mo",
		"mn",
		"ms",
		"mtext"
	]), ft = $({}, dt), pt = qD(["annotation-xml"]), mt = $({}, pt), ht = $({}, [
		"title",
		"style",
		"font",
		"a",
		"script"
	]), gt = null, _t = ["application/xhtml+xml", "text/html"], vt = null, yt = null, bt = n.createElement("form"), xt = function(e) {
		return e instanceof RegExp || e instanceof Function;
	}, St = function() {
		let e = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {};
		if (yt && yt === e) return;
		(!e || typeof e != "object") && (e = {}), e = SO(e), gt = _t.indexOf(e.PARSER_MEDIA_TYPE) === -1 ? "text/html" : e.PARSER_MEDIA_TYPE, vt = gt === "application/xhtml+xml" ? oO : aO, w = ik(e, "ALLOWED_TAGS", Ee, { transform: vt }), T = ik(e, "ALLOWED_ATTR", De, { transform: vt }), lt = ik(e, "ALLOWED_NAMESPACES", ut, { transform: oO }), nt = ik(e, "ADD_URI_SAFE_ATTR", rt, {
			transform: vt,
			base: rt
		}), et = ik(e, "ADD_DATA_URI_TAGS", tt, {
			transform: vt,
			base: tt
		}), Qe = ik(e, "FORBID_CONTENTS", $e, { transform: vt }), ke = ik(e, "FORBID_TAGS", SO({}), { transform: vt }), Ae = ik(e, "FORBID_ATTR", SO({}), { transform: vt }), Ze = hO(e, "USE_PROFILES") ? e.USE_PROFILES && typeof e.USE_PROFILES == "object" ? SO(e.USE_PROFILES) : e.USE_PROFILES : !1, Me = e.ALLOW_ARIA_ATTR !== !1, Ne = e.ALLOW_DATA_ATTR !== !1, Pe = e.ALLOW_UNKNOWN_PROTOCOLS || !1, Fe = e.ALLOW_SELF_CLOSE_IN_ATTR !== !1, Ie = e.SAFE_FOR_TEMPLATES || !1, Le = e.SAFE_FOR_XML !== !1, Re = e.WHOLE_DOCUMENT || !1, Ue = e.RETURN_DOM || !1, We = e.RETURN_DOM_FRAGMENT || !1, Ge = e.RETURN_TRUSTED_TYPE || !1, He = e.FORCE_BODY || !1, Ke = e.SANITIZE_DOM !== !1, qe = e.SANITIZE_NAMED_PROPS || !1, Ye = e.KEEP_CONTENT !== !1, Xe = e.IN_PLACE || !1, Te = TO(e.ALLOWED_URI_REGEXP) ? e.ALLOWED_URI_REGEXP : HO, st = typeof e.NAMESPACE == "string" ? e.NAMESPACE : ot, ft = ak(e, "MATHML_TEXT_INTEGRATION_POINTS", () => $({}, dt)), mt = ak(e, "HTML_INTEGRATION_POINTS", () => $({}, pt));
		let t = ak(e, "CUSTOM_ELEMENT_HANDLING", () => YD(null));
		if (Oe = YD(null), hO(t, "tagNameCheck") && xt(t.tagNameCheck) && (Oe.tagNameCheck = t.tagNameCheck), hO(t, "attributeNameCheck") && xt(t.attributeNameCheck) && (Oe.attributeNameCheck = t.attributeNameCheck), hO(t, "allowCustomizedBuiltInElements") && typeof t.allowCustomizedBuiltInElements == "boolean" && (Oe.allowCustomizedBuiltInElements = t.allowCustomizedBuiltInElements), JD(Oe), Ie && (Ne = !1), We && (Ue = !0), Ze && (w = $({}, MO), T = YD(null), Ze.html === !0 && ($(w, EO), $(T, NO)), Ze.svg === !0 && ($(w, DO), $(T, PO), $(T, IO)), Ze.svgFilters === !0 && ($(w, OO), $(T, PO), $(T, IO)), Ze.mathMl === !0 && ($(w, AO), $(T, FO), $(T, IO))), je.tagCheck = null, je.attributeCheck = null, hO(e, "ADD_TAGS") && (typeof e.ADD_TAGS == "function" ? je.tagCheck = e.ADD_TAGS : iO(e.ADD_TAGS) && (w === Ee && (w = SO(w)), $(w, e.ADD_TAGS, vt))), hO(e, "ADD_ATTR") && (typeof e.ADD_ATTR == "function" ? je.attributeCheck = e.ADD_ATTR : iO(e.ADD_ATTR) && (T === De && (T = SO(T)), $(T, e.ADD_ATTR, vt))), hO(e, "ADD_FORBID_CONTENTS") && iO(e.ADD_FORBID_CONTENTS) && (Qe === $e && (Qe = SO(Qe)), $(Qe, e.ADD_FORBID_CONTENTS, vt)), Ye && (w["#text"] = !0), Re && $(w, [
			"html",
			"head",
			"body"
		]), w.table && ($(w, ["tbody"]), delete ke.tbody), e.TRUSTED_TYPES_POLICY) {
			if (typeof e.TRUSTED_TYPES_POLICY.createHTML != "function") throw vO("TRUSTED_TYPES_POLICY configuration option must provide a \"createHTML\" hook.");
			if (typeof e.TRUSTED_TYPES_POLICY.createScriptURL != "function") throw vO("TRUSTED_TYPES_POLICY configuration option must provide a \"createScriptURL\" hook.");
			let t = ae;
			ae = e.TRUSTED_TYPES_POLICY;
			try {
				b = le("");
			} catch (e) {
				throw ae = t, e;
			}
		} else e.TRUSTED_TYPES_POLICY === null ? (ae = void 0, b = "") : (ae === void 0 && (ae = ue()), ae && typeof b == "string" && (b = le("")));
		qD && qD(e), yt = e;
	}, Ct = $({}, [
		...DO,
		...OO,
		...kO
	]), wt = $({}, [...AO, ...jO]), Tt = function(e, t, n) {
		return t.namespaceURI === ot ? e === "svg" : t.namespaceURI === it ? e === "svg" && (n === "annotation-xml" || ft[n]) : !!Ct[e];
	}, Et = function(e, t, n) {
		return t.namespaceURI === ot ? e === "math" : t.namespaceURI === at ? e === "math" && mt[n] : !!wt[e];
	}, Dt = function(e, t, n) {
		return t.namespaceURI === at && !mt[n] || t.namespaceURI === it && !ft[n] ? !1 : !wt[e] && (ht[e] || !Ct[e]);
	}, Ot = function(e) {
		let t = _(e);
		(!t || !t.tagName) && (t = {
			namespaceURI: st,
			tagName: "template"
		});
		let n = aO(e.tagName), r = aO(t.tagName);
		return lt[e.namespaceURI] ? e.namespaceURI === at ? Tt(n, t, r) : e.namespaceURI === it ? Et(n, t, r) : e.namespaceURI === ot ? Dt(n, t, r) : !!(gt === "application/xhtml+xml" && lt[e.namespaceURI]) : !1;
	}, kt = function(e) {
		nO(t.removed, { element: e });
		try {
			_(e).removeChild(e);
		} catch {
			if (p(e), !_(e)) throw vO("a node selected for removal could not be detached from its tree and cannot be safely returned; refusing to sanitize in place");
		}
	}, At = function(e, t, n) {
		try {
			m(e, t);
		} catch {
			try {
				e.removeAttribute(n);
			} catch {}
		}
	}, jt = function(e) {
		Pt(e);
		let t = g(e);
		if (t) {
			let e = [];
			$D(t, (t) => {
				nO(e, t);
			}), $D(e, (e) => {
				try {
					p(e);
				} catch {}
			});
		}
		let n = te(e);
		if (n) for (let t = n.length - 1; t >= 0; --t) {
			let r = n[t], i = r && r.name;
			typeof i == "string" && At(e, r, i);
		}
	}, Mt = function(e, n, r) {
		if (!r) try {
			r = n.getAttributeNode(e);
		} catch {
			r = null;
		}
		nO(t.removed, {
			attribute: r || null,
			from: n
		});
		try {
			r ? m(n, r) : n.removeAttribute(e);
		} catch {
			try {
				n.removeAttribute(e);
			} catch {}
		}
		if (e === "is") {
			if (Ue || We) try {
				kt(n);
			} catch {}
			else try {
				n.setAttribute(e, "");
			} catch {}
		}
	}, Nt = function(e) {
		let t = te(e);
		if (t) for (let n = t.length - 1; n >= 0; --n) {
			let r = t[n], i = r && r.name;
			typeof i != "string" || T[vt(i)] || At(e, r, i);
		}
	}, Pt = function(e) {
		let t = [e];
		for (; t.length > 0;) {
			let e = t.pop();
			re(e) === ZO.element && Nt(e);
			let n = g(e);
			if (n) for (let e = n.length - 1; e >= 0; --e) t.push(n[e]);
		}
	}, Ft = function(e, t) {
		return Le ? e === "patchsrc" || e === "for" && t !== "label" && t !== "output" : !1;
	}, It = function(e) {
		if (!Le) return;
		let t = [e];
		for (; t.length > 0;) {
			let e = t.pop(), n = re(e);
			if (n === ZO.processingInstruction || n === ZO.comment && _O(JO, e.data)) {
				try {
					p(e);
				} catch {}
				continue;
			}
			if (n === ZO.element) {
				let t = e, n = vt(ie(e));
				try {
					t.hasAttribute && t.hasAttribute("patchsrc") && t.removeAttribute("patchsrc"), t.hasAttribute && t.hasAttribute("for") && Ft("for", n) && t.removeAttribute("for");
				} catch {}
			}
			let r = g(e);
			if (r) for (let e = r.length - 1; e >= 0; --e) t.push(r[e]);
		}
	}, Lt = function(e) {
		let t = null, r = null;
		if (He) e = "<remove></remove>" + e;
		else {
			let t = sO(e, /^[\r\n\t ]+/);
			r = t && t[0];
		}
		gt === "application/xhtml+xml" && st === ot && (e = "<html xmlns=\"http://www.w3.org/1999/xhtml\"><head></head><body>" + e + "</body></html>");
		let i = ae ? le(e) : e;
		if (st === ot) try {
			t = new l().parseFromString(i, gt);
		} catch {}
		if (!t || !t.documentElement) {
			t = fe.createDocument(st, "template", null);
			try {
				t.documentElement.innerHTML = ct ? b : i;
			} catch {}
		}
		let a = t.body || t.documentElement;
		return e && r && a.insertBefore(n.createTextNode(r), a.childNodes[0] || null), st === ot ? he.call(t, Re ? "html" : "body")[0] : Re ? t.documentElement : a;
	}, Rt = function(e) {
		let t = ne ? ne(e) : e.ownerDocument;
		return pe.call(t || e, e, c.SHOW_ELEMENT | c.SHOW_COMMENT | c.SHOW_TEXT | c.SHOW_PROCESSING_INSTRUCTION | c.SHOW_CDATA_SECTION, null);
	}, zt = function(e) {
		return e = cO(e, _e, " "), e = cO(e, ve, " "), e = cO(e, ye, " "), e;
	}, Bt = function(e) {
		e.normalize();
		let t = ne ? ne(e) : e.ownerDocument, n = pe.call(t || e, e, c.SHOW_TEXT | c.SHOW_COMMENT | c.SHOW_CDATA_SECTION | c.SHOW_PROCESSING_INSTRUCTION, null), r = n.nextNode();
		for (; r;) r.data = zt(r.data), r = n.nextNode();
		let i = e.querySelectorAll?.call(e, "template");
		i && $D(i, (e) => {
			Ht(e.content) && Bt(e.content);
		});
	}, Vt = function(e) {
		let t = y ? y(e) : null;
		return typeof t != "string" || vt(t) !== "form" ? !1 : typeof e.nodeName != "string" || typeof e.textContent != "string" || typeof e.removeChild != "function" || e.attributes !== te(e) || typeof e.removeAttribute != "function" || typeof e.removeAttributeNode != "function" || typeof e.getAttributeNode != "function" || typeof e.setAttribute != "function" || typeof e.namespaceURI != "string" || typeof e.insertBefore != "function" || typeof e.hasChildNodes != "function" || e.nodeType !== v(e) || e.childNodes !== g(e);
	}, Ht = function(e) {
		if (!v || typeof e != "object" || !e) return !1;
		try {
			return v(e) === ZO.documentFragment;
		} catch {
			return !1;
		}
	}, Ut = function(e) {
		if (!v || typeof e != "object" || !e) return !1;
		try {
			return typeof v(e) == "number";
		} catch {
			return !1;
		}
	};
	function Wt(e, n, r) {
		e.length !== 0 && $D(e, (e) => {
			e.call(t, n, r, yt);
		});
	}
	let Gt = function(e, t) {
		return !!(Le && e.hasChildNodes() && !Ut(e.firstElementChild) && _O(qO, e.textContent) && _O(qO, e.innerHTML) || Le && e.namespaceURI === ot && $O[t] && (Ut(e.firstElementChild) || typeof e.textContent == "string" && _O(ek[t], e.textContent)) || e.nodeType === ZO.processingInstruction || Le && e.nodeType === ZO.comment && _O(JO, e.data));
	}, Kt = function(e, t) {
		return e instanceof RegExp ? _O(e, t) : e instanceof Function && !!e(t, ...[...arguments].slice(2));
	}, qt = function(e, t, n) {
		if (!ke[t] && $t(t) && Kt(Oe.tagNameCheck, t)) return !1;
		if (Ye && !Qe[t]) {
			let t = _(e), r = g(e);
			if (r && t) {
				let i = r.length;
				for (let a = i - 1; a >= 0; --a) {
					let i = e === n ? f(r[a], !0) : r[a];
					t.insertBefore(i, h(e));
				}
			}
		}
		return kt(e), !0;
	}, Jt = function(e, t, n, r) {
		return e.length === 0 ? t : t === n || t === r ? SO(t) : t;
	}, Yt = function(e, t) {
		return e === t || _(e) !== null ? !1 : (Xe && Pt(e), !0);
	}, Xt = function(e, n) {
		if (Wt(C.beforeSanitizeElements, e, null), Yt(e, n)) return !0;
		if (Vt(e)) return kt(e), !0;
		let r = vt(ie(e));
		if (w = Jt(C.uponSanitizeElement, w, Ee, Be), Wt(C.uponSanitizeElement, e, {
			tagName: r,
			allowedTags: w
		}), Yt(e, n)) return !0;
		if (Gt(e, r)) return kt(e), !0;
		if (ke[r] || !(je.tagCheck instanceof Function && je.tagCheck(r)) && !w[r]) {
			let t = qt(e, r, n);
			return t === !1 && (Wt(C.afterSanitizeElements, e, null), Yt(e, n)) ? !0 : t;
		}
		if (re(e) === ZO.element && !Ot(e) || (r === "noscript" || r === "noembed" || r === "noframes") && _O(YO, e.innerHTML)) return kt(e), !0;
		if (Ie && e.nodeType === ZO.text) {
			let n = zt(e.textContent);
			e.textContent !== n && (nO(t.removed, { element: e.cloneNode() }), e.textContent = n);
		}
		return Wt(C.afterSanitizeElements, e, null), Yt(e, n);
	}, Zt = function(e, t, r) {
		if (Ae[t] || Ft(t, e) || Ke && (t === "id" || t === "name") && (r in n || r in bt)) return !1;
		let i = T[t] || je.attributeCheck instanceof Function && je.attributeCheck(t, e);
		return Ne && _O(be, t) || Me && _O(xe, t) ? !0 : i ? nt[t] || _O(Te, cO(r, Ce, "")) || (t === "src" || t === "xlink:href" || t === "href") && e !== "script" && lO(r, "data:") === 0 && et[e] || Pe && !_O(Se, cO(r, Ce, "")) ? !0 : !r : $t(e) && Kt(Oe.tagNameCheck, e) && Kt(Oe.attributeNameCheck, t, e) || t === "is" && Oe.allowCustomizedBuiltInElements && Kt(Oe.tagNameCheck, r);
	}, Qt = $({}, [
		"annotation-xml",
		"color-profile",
		"font-face",
		"font-face-format",
		"font-face-name",
		"font-face-src",
		"font-face-uri",
		"missing-glyph"
	]), $t = function(e) {
		return !Qt[aO(e)] && _O(we, e);
	}, en = function(e, t, n, r) {
		if (ae && typeof u == "object" && typeof u.getAttributeType == "function" && !n) switch (u.getAttributeType(e, t)) {
			case "TrustedHTML": return le(r);
			case "TrustedScriptURL": return S(r);
		}
		return r;
	}, tn = function(e, t, n, r) {
		try {
			return n ? e.setAttributeNS(n, t, r) : e.setAttribute(t, r), !Vt(e) || (kt(e), !1);
		} catch {
			return Mt(t, e), !1;
		}
	}, nn = function(e, n) {
		if (Wt(C.beforeSanitizeAttributes, e, null), Yt(e, n)) return;
		let r = e.attributes;
		if (!r || Vt(e)) return;
		T = Jt(C.uponSanitizeAttribute, T, De, Ve);
		let i = {
			attrName: "",
			attrValue: "",
			keepAttr: !0,
			allowedAttributes: T,
			forceKeepAttr: void 0
		}, a = r.length, o = vt(e.nodeName);
		for (; a--;) {
			let n = r[a], s = n.name, c = n.namespaceURI, l = n.value, u = vt(s), d = l, f = s === "value" ? d : uO(d), p = !1;
			if (i.attrName = u, i.attrValue = f, i.keepAttr = !0, i.forceKeepAttr = void 0, Wt(C.uponSanitizeAttribute, e, i), f = i.attrValue, qe && (u === "id" || u === "name") && lO(f, Je) !== 0 && (Mt(s, e, n), f = Je + f, p = !0), Le && _O(/((--!?|])>)|<\/(style|script|title|xmp|textarea|noscript|iframe|noembed|noframes)/i, f)) {
				Mt(s, e, n);
				continue;
			}
			if (u === "attributename" && sO(f, "href")) {
				Mt(s, e, n);
				continue;
			}
			if (!i.forceKeepAttr) {
				if (!i.keepAttr) {
					Mt(s, e, n);
					continue;
				}
				if (!Fe && _O(XO, f)) {
					Mt(s, e, n);
					continue;
				}
				if (Ie && (f = zt(f)), !Zt(o, u, f)) {
					Mt(s, e, n);
					continue;
				}
				f = en(o, u, c, f), f !== d && tn(e, s, c, f) && p && tO(t.removed);
			}
		}
		Wt(C.afterSanitizeAttributes, e, null), Yt(e, n);
	}, rn = function(e) {
		let t = null, n = Rt(e);
		for (Wt(C.beforeSanitizeShadowDOM, e, null); t = n.nextNode();) if (Wt(C.uponSanitizeShadowNode, t, null), Xt(t, e), nn(t, e), Ht(t.content) && rn(t.content), re(t) === ZO.element) {
			let e = ee(t);
			Ht(e) && (an(e), rn(e));
		}
		Wt(C.afterSanitizeShadowDOM, e, null);
	}, an = function(e) {
		let t = [{
			node: e,
			shadow: null
		}];
		for (; t.length > 0;) {
			let e = t.pop();
			if (e.shadow) {
				rn(e.shadow);
				continue;
			}
			let n = e.node, r = re(n) === ZO.element, i = g(n);
			if (i) for (let e = i.length - 1; e >= 0; --e) t.push({
				node: i[e],
				shadow: null
			});
			if (r) {
				let e = y ? y(n) : null;
				if (typeof e == "string" && vt(e) === "template") {
					let e = n.content;
					Ht(e) && t.push({
						node: e,
						shadow: null
					});
				}
			}
			if (r) {
				let e = ee(n);
				Ht(e) && t.push({
					node: null,
					shadow: e
				}, {
					node: e,
					shadow: null
				});
			}
		}
	};
	return t.sanitize = function(e) {
		let n = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {}, i = null, a = null, o = null, s = null;
		if (ct = !e, ct && (e = "<!-->"), typeof e != "string" && !Ut(e) && (e = CO(e), typeof e != "string")) throw vO("dirty is not a string, aborting");
		if (!t.isSupported) return e;
		ze ? (w = Be, T = Ve) : St(n), (C.uponSanitizeElement.length > 0 || C.uponSanitizeAttribute.length > 0) && (w = SO(w)), C.uponSanitizeAttribute.length > 0 && (T = SO(T)), t.removed = [];
		let c = Xe && typeof e != "string" && Ut(e);
		if (c) {
			It(e);
			let t = ie(e);
			if (typeof t == "string") {
				let n = vt(t);
				if (!w[n] || ke[n]) throw jt(e), vO("root node is forbidden and cannot be sanitized in-place");
			}
			if (Vt(e)) throw jt(e), vO("root node is clobbered and cannot be sanitized in-place");
			try {
				an(e);
			} catch (t) {
				throw jt(e), t;
			}
		} else if (Ut(e)) i = Lt("<!---->"), a = i.ownerDocument.importNode(e, !0), a.nodeType === ZO.element && a.nodeName === "BODY" || a.nodeName === "HTML" ? i = a : i.appendChild(a), an(i);
		else {
			if (!Ue && !Ie && !Re && e.indexOf("<") === -1) return ae && Ge ? le(e) : e;
			if (i = Lt(e), !i) return Ue ? null : Ge ? b : "";
		}
		i && He && kt(i.firstChild);
		let l = c ? e : i;
		try {
			let e = Rt(l);
			for (; o = e.nextNode();) Xt(o, l), nn(o, l), Ht(o.content) && rn(o.content);
		} catch (n) {
			throw c && (jt(e), $D(t.removed, (e) => {
				e.element && Pt(e.element);
			})), n;
		}
		if (c) {
			let n = !1;
			if ($D(t.removed, (t) => {
				t.element && (t.element === e && (n = !0), Pt(t.element));
			}), n) throw vO("a node selected for removal could not be safely returned; refusing to sanitize in place");
			return Ie && Bt(e), e;
		}
		if (Ue) {
			if (Ie && Bt(i), We) for (s = me.call(i.ownerDocument); i.firstChild;) s.appendChild(i.firstChild);
			else s = i;
			return (T.shadowroot || T.shadowrootmode) && (s = ge.call(r, s, !0)), s;
		}
		let u = Re ? i.outerHTML : i.innerHTML;
		return Re && w["!doctype"] && i.ownerDocument && i.ownerDocument.doctype && i.ownerDocument.doctype.name && _O(GO, i.ownerDocument.doctype.name) && (u = "<!DOCTYPE " + i.ownerDocument.doctype.name + ">\n" + u), Ie && (u = zt(u)), ae && Ge ? le(u) : u;
	}, t.setConfig = function() {
		let e = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {};
		St(e), ze = !0, Be = w, Ve = T;
	}, t.clearConfig = function() {
		yt = null, ze = !1, Be = null, Ve = null, ae = oe, b = "";
	}, t.isValidAttribute = function(e, t, n) {
		yt || St({});
		let r = vt(e), i = vt(t);
		return Zt(r, i, n);
	}, t.addHook = function(e, t) {
		typeof t == "function" && hO(C, e) && nO(C[e], t);
	}, t.removeHook = function(e, t) {
		if (hO(C, e)) {
			if (t !== void 0) {
				let n = eO(C[e], t);
				return n === -1 ? void 0 : rO(C[e], n, 1)[0];
			}
			return tO(C[e]);
		}
	}, t.removeHooks = function(e) {
		hO(C, e) && (C[e] = []);
	}, t.removeAllHooks = function() {
		C = rk();
	}, t;
}
var sk = ok();
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/apps/web/src/lib/tiptapHost.ts
Object.assign(globalThis, { toonflowTiptapHost: {
	core: Rc,
	vue3: hm,
	starterKit: pb,
	markdown: Wx,
	findAndReplace: PC,
	highlight: rT,
	image: cT,
	list: B_,
	subscript: fT,
	superscript: hT,
	table: nD,
	textAlign: jD,
	model: Ur,
	state: Hr,
	view: Cc,
	marked: ee,
	dompurify: sk
} });
//#endregion
