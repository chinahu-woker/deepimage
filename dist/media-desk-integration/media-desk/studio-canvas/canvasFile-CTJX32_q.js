import { yn as e } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { i as t } from "./vue-3IWJ3Axe.js";
import { Q as n } from "./settings-Ci12Jcpo.js";
import { t as r } from "./createVueComponent-DJrZFZ0M.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/node_modules/.bun/@tabler+icons-vue@3.46.0+7ef784a486a7875f/node_modules/@tabler/icons-vue/dist/esm/icons/IconVector.mjs
var i = r("outline", "vector", "Vector", [
	["path", {
		d: "M3 4a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1l0 -2",
		key: "svg-0"
	}],
	["path", {
		d: "M17 4a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1l0 -2",
		key: "svg-1"
	}],
	["path", {
		d: "M17 18a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1l0 -2",
		key: "svg-2"
	}],
	["path", {
		d: "M3 18a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1l0 -2",
		key: "svg-3"
	}],
	["path", {
		d: "M5 7l0 10",
		key: "svg-4"
	}],
	["path", {
		d: "M19 7l0 10",
		key: "svg-5"
	}],
	["path", {
		d: "M7 5l10 0",
		key: "svg-6"
	}],
	["path", {
		d: "M7 19l10 0",
		key: "svg-7"
	}]
]), a = e(/* @__PURE__ */ new Map()), o = /* @__PURE__ */ new Map();
function s(e) {
	if (e?.startsWith("remote-")) return a.get(e.slice(7))?.icon;
}
function c(e, n, r = !1) {
	let i = o.get(e);
	if (i) return i;
	let s = window, c = a.get(e) ?? (Object.hasOwn(s.toonflowNodes ?? {}, e) ? s.toonflowNodes?.[e] : void 0);
	if (!r && c && (typeof c == "object" || typeof c == "function")) return a.set(e, c), Promise.resolve(c);
	a.delete(e);
	let l = (async () => {
		let i = r ? `${n}${n.includes("?") ? "&" : "?"}reload=${crypto.randomUUID()}` : n, a = {
			audioGenerationNode: {
				version: "1ebf93495555a123",
				richText: !1
			},
			audioNode: {
				version: "caa4a1e127657c09",
				richText: !1
			},
			comfyuiWorkflowNode: {
				version: "0d1f1b5def9160b9",
				richText: !1
			},
			director3dNode: {
				version: "49451312d2770396",
				richText: !1
			},
			frameAnalysisNode: {
				version: "d21c34df530126d9",
				richText: !1
			},
			htmlArtifactNode: {
				version: "05f02bb3aa4136e5",
				richText: !1
			},
			imageGenerationNode: {
				version: "c21a77a15521b649",
				richText: !1
			},
			imageNode: {
				version: "41e5697ae2d89b9f",
				richText: !1
			},
			svgPosterNode: {
				version: "51d224f6b3e408f0",
				richText: !1
			},
			textNode: {
				version: "f2b4670baa905b19",
				richText: !0
			},
			videoGenerationNode: {
				version: "6dbecb76e382fed0",
				richText: !1
			},
			videoNode: {
				version: "4d1efc4725a3eb5c",
				richText: !1
			}
		}[e];
		return a?.richText && await import("./tiptapHost-BQklGyJe.js"), new Promise((n, r) => {
			delete s.toonflowNodes?.[e];
			let o = document.createElement("script");
			o.src = window.__deepOperationCanvasApi(i + (a ? (i.includes("?") ? "&" : "?") + "v=" + a.version : "")), o.onload = () => {
				o.remove();
				let i = s.toonflowNodes?.[e];
				if (!Object.hasOwn(s.toonflowNodes ?? {}, e) || !i || typeof i != "object" && typeof i != "function") {
					r(Error(t("节点脚本未导出 {0} 组件", { 0: e })));
					return;
				}
				n(i);
			}, o.onerror = () => {
				o.remove(), delete s.toonflowNodes?.[e], r(Error(t("节点脚本加载失败")));
			}, document.head.append(o);
		});
	})().then((t) => (a.set(e, t), t)).finally(() => o.delete(e));
	return o.set(e, l), l;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/apps/web/src/pages/workspace/canvasFile.ts
function l(e, t) {
	let n = new Set(t.map((e) => e.id.toLowerCase())), r = t.map((e) => e.data), i = /* @__PURE__ */ new WeakSet();
	for (; r.length;) {
		let e = r.pop();
		if (typeof e == "string") {
			let t = e.replaceAll("\\", "/").split("/").filter((e) => e && e !== ".");
			t[0]?.toLowerCase() === "assets" && t[1] && !t.includes("..") && n.add(t[1].toLowerCase());
		} else if (e && typeof e == "object" && !i.has(e)) {
			i.add(e);
			for (let t of Object.values(e)) r.push(t);
		}
	}
	return [...new Set(e.map((e) => e.id))].filter((e) => e && !/[<>:"/\\|?*\x00-\x1f]/.test(e) && !/[. ]$/.test(e) && !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(e) && !n.has(e.toLowerCase())).map((e) => `assets/${e}`);
}
async function u(e, t, r) {
	try {
		r?.throwIfAborted();
		let n = 4096, i = await e.readText(t, n, r);
		if (r?.throwIfAborted(), !/^\s*\{/.test(i)) return !1;
		if (/^\s*\{\s*"toonflowCanvas"\s*:\s*true\s*[,}]/.test(i)) return !0;
		try {
			return JSON.parse(i.trimStart())?.toonflowCanvas === !0;
		} catch (e) {
			if (!(e instanceof SyntaxError)) throw e;
			if (new TextEncoder().encode(i).byteLength < n) return !1;
		}
		let a = await e.readText(t, void 0, r);
		return r?.throwIfAborted(), JSON.parse(a.trimStart())?.toonflowCanvas === !0;
	} catch (e) {
		if (r?.throwIfAborted(), e instanceof SyntaxError) return !1;
		if (n.isAxiosError(e) && [400, 404].includes(e.response?.status ?? 0)) return;
		throw e;
	}
}
//#endregion
export { i as a, c as i, u as n, s as r, l as t };
