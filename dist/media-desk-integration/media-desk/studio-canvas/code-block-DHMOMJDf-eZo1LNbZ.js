import { $n as e, D as t, Ft as n, Ht as r, O as i, On as a, Yt as o, _ as s, b as c, bt as l, et as u, g as d, k as f, mt as p, nr as ee, o as m, qt as h, rr as g, v as _, vn as v, wt as y, xt as b, y as x } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { S } from "./runtime-dom.esm-bundler-1XdSNyTz.js";
import { a as te, t as ne } from "./dist-uNppaOZK.js";
import { T as re, X as ie, a as ae, bt as oe, ct as se, h as C, nt as ce, p as le, s as w, u as ue, w as de, y as fe, z as T } from "./messageMarkdown-Xw1HICP1.js";
import { t as E } from "./segmented-lXL-xmY0-0kHzw8nf.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/vue-stream-markdown@1.1.0+e0f0c7cd618ad628/node_modules/vue-stream-markdown/dist/code-block-DHMOMJDf.js
var D = {
	"data-stream-markdown": "actions",
	class: "flex gap-1 items-center"
}, O = f({
	__name: "actions",
	props: { actions: {
		type: Array,
		required: !1,
		default: () => []
	} },
	setup(e) {
		let { uiComponents: t } = C();
		return (n, r) => (p(), c("div", D, [(p(!0), c(m, null, l(e.actions, (e) => (p(), _(y(a(t).Button), u({ ref_for: !0 }, e, {
			key: e.key,
			onClick: e.onClick
		}), null, 16, ["onClick"]))), 128))]));
	}
}), pe = {
	css: i(() => import("./css-Cid1EsqL-D8iP4Ycr.js")),
	html: i(() => import("./html5-BqLUOBdx-C3btIL34.js")),
	javascript: i(() => import("./javascript-BqWIhqSN-CuFprzte.js")),
	js: i(() => import("./javascript-BqWIhqSN-CuFprzte.js")),
	jsx: i(() => import("./react-Cp6fi2Qt-BP4WHJW3.js")),
	less: i(() => import("./css-Cid1EsqL-D8iP4Ycr.js")),
	markdown: i(() => import("./markdown-71G9mU9V-C2IAkC2P.js")),
	md: i(() => import("./markdown-71G9mU9V-C2IAkC2P.js")),
	mermaid: i(() => import("./mermaid-B7SED66X-BiKCIYqA.js")),
	mjs: i(() => import("./javascript-BqWIhqSN-CuFprzte.js")),
	mmd: i(() => import("./mermaid-B7SED66X-BiKCIYqA.js")),
	mts: i(() => import("./typescript-QvxXqjtX-C3CwYwki.js")),
	py: i(() => import("./python-LhErNGlR-B17_aPbI.js")),
	python: i(() => import("./python-LhErNGlR-B17_aPbI.js")),
	rs: i(() => import("./rust-DqJhWBJ4-K5komN0Q.js")),
	rust: i(() => import("./rust-DqJhWBJ4-K5komN0Q.js")),
	sass: i(() => import("./css-Cid1EsqL-D8iP4Ycr.js")),
	scss: i(() => import("./css-Cid1EsqL-D8iP4Ycr.js")),
	ts: i(() => import("./typescript-QvxXqjtX-C3CwYwki.js")),
	tsx: i(() => import("./react-Cp6fi2Qt-BP4WHJW3.js")),
	typescript: i(() => import("./typescript-QvxXqjtX-C3CwYwki.js")),
	vue: i(() => import("./vuedotjs-CMNIHCeE-DN8UCWpC.js"))
}, k = {
	"data-stream-markdown": "language-title",
	class: "flex gap-2 items-center"
}, A = {
	key: 1,
	"data-stream-markdown": "language-name",
	class: "text-sm font-mono lowercase"
}, me = f({
	__name: "language-title",
	props: {
		icon: {
			type: null,
			required: !1
		},
		language: {
			type: String,
			required: !0
		},
		showIcon: {
			type: Boolean,
			required: !1,
			default: !0
		},
		showName: {
			type: Boolean,
			required: !1,
			default: !0
		}
	},
	setup(e) {
		return (t, n) => (p(), c("header", k, [e.showIcon ? (p(), _(y(e.icon), {
			key: 0,
			"aria-hidden": "true"
		})) : x("v-if", !0), e.showName ? (p(), c("span", A, g(e.language), 1)) : x("v-if", !0)]));
	}
}), j = f({
	__name: "preview-segmented",
	props: {
		mode: {
			type: String,
			required: !1,
			default: "source"
		},
		modeModifiers: {},
		collapsed: {
			type: Boolean,
			required: !1,
			default: !1
		},
		collapsedModifiers: {}
	},
	emits: ["update:mode", "update:collapsed"],
	setup(e) {
		let t = n(e, "mode"), r = n(e, "collapsed"), { t: i } = w(), a = d(() => T(i));
		return (e, n) => (p(), _(E, {
			value: t.value,
			"onUpdate:value": n[0] ||= (e) => t.value = e,
			options: a.value,
			"button-style": { fontFamily: "var(--font-mono)" },
			onChange: n[1] ||= () => r.value = !1
		}, null, 8, ["value", "options"]));
	}
}), he = { key: 2 }, ge = ["data-collapsed"], _e = { key: 1 }, ve = {
	"data-stream-markdown": "actions",
	class: "flex gap-1 items-center"
}, ye = {
	"data-stream-markdown": "actions",
	class: "flex gap-1 items-center"
}, M = f({
	inheritAttrs: !1,
	__name: "index",
	props: {
		markdownParser: {
			type: Object,
			required: !0
		},
		nodeRenderers: {
			type: null,
			required: !0
		},
		blockIndex: {
			type: Number,
			required: !1
		},
		node: {
			type: null,
			required: !0
		},
		parentNode: {
			type: Object,
			required: !1
		},
		prevNode: {
			type: Object,
			required: !1
		},
		nextNode: {
			type: Object,
			required: !1
		},
		nodeKey: {
			type: String,
			required: !0
		},
		deep: {
			type: Number,
			required: !0
		},
		hideCaret: {
			type: Boolean,
			required: !1
		},
		blocks: {
			type: Array,
			required: !1
		}
	},
	setup(n) {
		let l = n, { beforeDownload: f, cdnOptions: g, codeOptions: T, controls: E, icons: D, isDark: k, mermaidOptions: A, onCopied: M, previewers: N, shikiOptions: be, uiComponents: xe } = C(), Se = i(() => import("./code-TE80M-uF-D6W1X6Yy.js")), [Ce, P] = ne(), { t: F } = w(), { getControlValue: we, isControlEnabled: I, resolveControls: L } = fe({ controls: E }), { copy: Te, copied: R } = te({ legacy: !0 }), { installed: Ee, saveMermaid: De } = ae({
			mermaidOptions: A,
			cdnOptions: g,
			shikiOptions: be,
			isDark: k
		}), z = v(!1), B = v(!1), V = v(!1), H = v("source"), U = v(), W = d(() => re({
			node: l.node,
			codeOptions: T.value,
			controls: E.value,
			previewers: N.value,
			hasMermaid: Ee.value,
			mode: H.value,
			isPreviewComponent: $
		})), G = d(() => W.value.language), Oe = d(() => W.value.showLanguageIcon), K = d(() => W.value.showLanguageName), ke = d(() => W.value.showLanguageTitle), Ae = d(() => I("code.collapse")), je = d(() => I("code.copy")), Me = d(() => {
			if (G.value !== "mermaid") return I("code.download");
			let e = we("mermaid.download");
			return e === void 0 ? I("code.download") : e !== !1;
		}), Ne = d(() => I("code.fullscreen")), Pe = d(() => {
			let e = T.value?.language?.[G.value]?.languageIcon;
			return typeof e == "object" ? e : pe[G.value] || D.value.code;
		}), q = d(() => W.value.previewPlacement), J = d(() => W.value.previewable), Y = d(() => se(G.value, N.value, le, $)), Fe = d(() => W.value.inlineInteractive), X = d(() => W.value.maxHeight), Ie = d(() => W.value.downloadOptions), Le = d(() => {
			let e = G.value === "mermaid" ? "mermaid" : "code", t = e === "mermaid" ? "diagram" : "file";
			return ie(E.value, e, t);
		});
		ue({
			target: U,
			active: () => !!l.node.loading && H.value === "source",
			enabled: () => !!X.value && H.value === "source",
			contentKey: () => l.node.value
		});
		let Re = d(() => de({
			collapsed: z.value,
			fullscreen: B.value,
			copied: R.value,
			language: G.value,
			showCollapse: Ae.value,
			showCopy: je.value,
			showDownload: Me.value,
			showFullscreen: Ne.value,
			downloadOptions: Ie.value
		}).map((e) => ({
			...e,
			name: F(e.labelKey ?? ""),
			announcement: e.key === "copy" && R.value ? F("button.copied") : void 0,
			onClick: (t, n) => Ve(e.key, n),
			visible: () => e.visible ?? !0
		}))), Z = d(() => L("code", Re.value, l)), Q = d(() => L("code", Z.value, l).filter((e) => e.key !== "collapse")), ze = d(() => F("dialog.fullscreen", "button.maximize")), Be = d(() => K.value ? `${l.nodeKey}-fullscreen-title` : void 0);
		r(() => J.value, () => {
			J.value && (H.value = "preview");
		}, { immediate: !0 });
		function $(e) {
			return !!e && typeof e != "boolean";
		}
		async function Ve(e, t) {
			let n = await ce({
				key: e,
				select: t,
				filename: Le.value,
				state: {
					collapsed: z.value,
					fullscreen: B.value
				},
				node: l.node,
				language: G.value,
				beforeDownload: f,
				copyText: Te,
				onCopied: M,
				saveFile: oe,
				saveMermaid: (e, t, n) => De(e, t, void 0, n)
			});
			n.fullscreen && (V.value = !0), z.value = n.collapsed, B.value = n.fullscreen;
		}
		return (n, r) => (p(), c(m, null, [t(a(Ce), null, {
			default: h(({ showPreview: e }) => [ke.value ? (p(), _(me, {
				key: 0,
				icon: Pe.value,
				language: G.value,
				"show-icon": Oe.value,
				"show-name": K.value
			}, null, 8, [
				"icon",
				"language",
				"show-icon",
				"show-name"
			])) : J.value && e ? (p(), _(j, {
				key: 1,
				mode: H.value,
				"onUpdate:mode": r[0] ||= (e) => H.value = e,
				collapsed: z.value,
				"onUpdate:collapsed": r[1] ||= (e) => z.value = e
			}, null, 8, ["mode", "collapsed"])) : (p(), c("div", he))]),
			_: 1
		}), s("div", {
			"data-stream-markdown": "code-block",
			dir: "ltr",
			"data-collapsed": z.value,
			class: e(["my-4 border border-border rounded-xl overflow-clip data-[collapsed=true]:[&_.code-block-header]:border-b-0", [{ "code-loading": l.node.loading }]])
		}, [
			s("header", {
				"data-stream-markdown": "code-block-header",
				class: e([[{ "border-b": !z.value }], "code-block-header text-sm text-muted-foreground px-4 py-1.5 border-border bg-muted/80 flex items-center top-0 justify-between sticky z-[5] max-lg:px-3 [&>*:last-child]:flex [&>*:first-child]:flex-1 [&>*:last-child]:flex-1 [&>*:nth-child(2)]:left-1/2 [&>*:last-child]:justify-end [&>*:nth-child(2)]:absolute [&>*:nth-child(2)]:-translate-x-1/2"])
			}, [
				b(n.$slots, "title", {}, () => [t(a(P), { "show-preview": q.value === "left" }, null, 8, ["show-preview"])]),
				b(n.$slots, "header-center", {}, () => [J.value && q.value === "center" ? (p(), _(j, {
					key: 0,
					mode: H.value,
					"onUpdate:mode": r[2] ||= (e) => H.value = e,
					collapsed: z.value,
					"onUpdate:collapsed": r[3] ||= (e) => z.value = e
				}, null, 8, ["mode", "collapsed"])) : (p(), c("div", _e))]),
				b(n.$slots, "actions", {}, () => [s("div", ve, [J.value && q.value === "right" ? (p(), _(j, {
					key: 0,
					mode: H.value,
					"onUpdate:mode": r[4] ||= (e) => H.value = e,
					collapsed: z.value,
					"onUpdate:collapsed": r[5] ||= (e) => z.value = e
				}, null, 8, ["mode", "collapsed"])) : x("v-if", !0), t(O, { actions: Z.value }, null, 8, ["actions"])])])
			], 2),
			o(s("main", {
				ref_key: "scrollRef",
				ref: U,
				"data-stream-markdown": "code-block-content",
				class: "overflow-auto",
				style: ee({ maxHeight: X.value })
			}, [J.value ? o((p(), _(y(Y.value), u({ key: 0 }, l, { interactive: Fe.value }), null, 16, ["interactive"])), [[S, H.value === "preview"]]) : x("v-if", !0), o(s("main", null, [b(n.$slots, "default")], 512), [[S, H.value === "source"]])], 4), [[S, !z.value]]),
			V.value ? (p(), _(y(a(xe).Modal), {
				key: 0,
				open: B.value,
				"onUpdate:open": r[10] ||= (e) => B.value = e,
				"aria-label": ze.value,
				"title-id": Be.value,
				"header-style": {
					backgroundColor: "color-mix(in oklab, var(--muted) 80%, transparent)",
					color: "var(--muted-foreground)",
					borderBottom: "1px solid var(--border)"
				}
			}, {
				title: h(() => [t(a(P), { "show-preview": q.value === "left" }, null, 8, ["show-preview"])]),
				"header-center": h(() => [J.value && q.value === "center" ? (p(), _(j, {
					key: 0,
					mode: H.value,
					"onUpdate:mode": r[6] ||= (e) => H.value = e,
					collapsed: z.value,
					"onUpdate:collapsed": r[7] ||= (e) => z.value = e
				}, null, 8, ["mode", "collapsed"])) : x("v-if", !0)]),
				actions: h(() => [s("div", ye, [J.value && q.value === "right" ? (p(), _(j, {
					key: 0,
					mode: H.value,
					"onUpdate:mode": r[8] ||= (e) => H.value = e,
					collapsed: z.value,
					"onUpdate:collapsed": r[9] ||= (e) => z.value = e
				}, null, 8, ["mode", "collapsed"])) : x("v-if", !0), t(O, { actions: Q.value }, null, 8, ["actions"])])]),
				default: h(() => [J.value ? o((p(), _(y(Y.value), u({ key: 0 }, l, {
					"immediate-render": !0,
					"container-height": "100%"
				}), null, 16)), [[S, H.value === "preview"]]) : x("v-if", !0), o(t(a(Se), u(l, { "show-header": !1 }), null, 16), [[S, H.value === "source"]])]),
				_: 1
			}, 40, [
				"open",
				"aria-label",
				"title-id"
			])) : x("v-if", !0)
		], 10, ge)], 64));
	}
});
//#endregion
export { M as default };
