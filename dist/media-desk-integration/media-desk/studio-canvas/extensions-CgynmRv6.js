import { Cn as e, g as t, xn as n } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { _ as r, n as i } from "./IconBox-D6_C3mO0.js";
import { a, i as o } from "./vue-3IWJ3Axe.js";
import { Q as s, d as c, u as l } from "./settings-Ci12Jcpo.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/packages/extScaffold/src/runtime.ts
function u(e) {
	if (typeof e.id != "string" || e.id.length > 96 || !/^ext-[a-z][a-zA-Z0-9]*$/.test(e.id)) throw Error(`扩展 ID 必须为 ext- 加小驼峰名称，最多 96 个字符：${e.id}`);
	if (typeof e.displayName != "string" || !e.displayName.trim()) throw Error("扩展显示名不能为空");
	if (e.icon !== void 0) {
		let t = e.icon;
		if (typeof t != "string" || t && !/^data:image\/(?:svg\+xml|png|jpeg|webp|gif|avif)(?:;[^,]*)?,/i.test(t) && !(URL.canParse(t) && ["http:", "https:"].includes(new URL(t).protocol))) throw Error("扩展图标必须是 HTTP、HTTPS 或图片 data URL");
	}
	if (e.configRules !== void 0 && (!Array.isArray(e.configRules) || e.configRules.length > 100)) throw Error("扩展配置规则必须为最多 100 项的表单规则数组");
	if (e.resourceKind !== "file" && e.resourceKind !== "canvasNode") throw Error("扩展资源类型无效");
	if (e.text !== void 0 && typeof e.text != "boolean") throw Error("扩展文本标记必须为布尔值");
	if (!Array.isArray(e.extensions) || e.extensions.some((e) => typeof e != "string" || !/^[a-z0-9]+$/.test(e))) throw Error("文件后缀必须是不带点的小写字母或数字");
	if (e.resourceKind === "file" && !e.extensions.length) throw Error("文件扩展至少需要一个后缀");
	if (new Set(e.extensions).size !== e.extensions.length) throw Error("文件后缀不能重复");
	if (typeof e.load != "function") throw Error("扩展必须提供组件加载函数");
	return e;
}
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/apps/web/src/pages/workspace/panels/document/extensions.ts
var d = window;
Object.assign(d, { toonflowExtHost: {
	vue: r,
	elementPlus: i,
	i18n: a
} });
var f = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Map(), h, g = 0, _ = 0, v = /* @__PURE__ */ new Map(), y = n([]), b = t(() => {
	let e = c.value.documentExtensions;
	return e && typeof e == "object" && !Array.isArray(e) ? Object.fromEntries(Object.entries(e).filter((e) => typeof e[1] == "string")) : {};
});
async function x(e, t) {
	if (t && !(await C()).some((n) => n.id === t && n.enabled && !n.loadError && (e === "canvasNode" ? n.resourceKind === "canvasNode" : n.resourceKind === "file" && n.extensions.includes(e)))) throw Error(o("所选扩展未启用或不支持此文件类型"));
	await l((n) => {
		let r = n.documentExtensions, i = r && typeof r == "object" && !Array.isArray(r) ? { ...r } : {};
		return t ? Object.assign(i, { [e]: t }) : Reflect.deleteProperty(i, e), { documentExtensions: i };
	});
}
function S() {
	h = void 0, f.clear(), g++;
}
function C(e = !1) {
	if (e && S(), !h) {
		let e = g, t = _;
		h = s.get("/api/ext/list", { headers: { "x-toonflow-workspace": "1" } }).then(({ data: n }) => {
			if (e !== g) return C();
			y.value = n.data.map((e) => {
				let n = v.get(e.id);
				return n && n.revision > t ? {
					...e,
					config: n.config
				} : e;
			});
			for (let [e, n] of v) n.revision <= t && v.delete(e);
			return y.value;
		}).catch((t) => {
			if (e !== g) return C();
			throw h = void 0, t;
		});
	}
	return h.then(() => y.value);
}
function w(e) {
	let t = g, n = JSON.stringify([
		e.id,
		e.url,
		e.version,
		e.revision,
		t
	]), r = f.get(n);
	return r || (r = (p.get(e.id) ?? Promise.resolve()).catch(() => {}).then(async () => {
		if (t !== g) throw Error(o("文件扩展已更新，请重新打开"));
		let n = new URL(e.url, window.location.href);
		if (n.origin !== window.location.origin || !n.pathname.startsWith("/api/ext/")) throw Error(o("扩展脚本地址无效"));
		n.searchParams.set("revision", `${e.revision ?? e.version}-${t}`);
		let r = await fetch(n.href);
		if (!r.ok) throw Error(o("扩展加载失败：{0}（HTTP {1}）", {
			0: e.displayName,
			1: r.status
		}));
		if ((await r.text()).includes("toonflowTiptapHost") && await import("./tiptapHost-BQklGyJe.js"), t !== g) throw Error(o("文件扩展已更新，请重新打开"));
		return new Promise((r, i) => {
			let a = document.createElement("script");
			a.src = n.href, a.onload = () => {
				a.remove();
				try {
					if (t !== g) throw Error(o("文件扩展已更新，请重新打开"));
					let n = d.toonflowExts?.[e.id];
					if (!n || n.id !== e.id) throw Error(o("扩展没有导出对应组件"));
					r(u(n));
				} catch (e) {
					i(e);
				}
			}, a.onerror = () => {
				a.remove(), i(Error(o("扩展加载失败：{0}", { 0: e.displayName })));
			}, delete d.toonflowExts?.[e.id], document.head.append(a);
		});
	}).catch((e) => {
		throw f.delete(n), e;
	}), p.set(e.id, r.then(() => {}, () => {})), f.set(n, r)), r;
}
async function T(e) {
	return await C(), E(e);
}
function E(e) {
	let t = e.path.split(".").at(-1)?.toLowerCase();
	return y.value.filter((n) => n.enabled && !n.loadError && n.resourceKind === e.kind && (e.kind === "canvasNode" || n.extensions.includes(t ?? "")));
}
function D(e) {
	let t = E(e), n = e.kind === "canvasNode" ? "canvasNode" : e.path.split(".").at(-1).toLowerCase();
	return (t.find((e) => e.id === b.value[n]) ?? (t.length === 1 ? t[0] : void 0))?.icon;
}
function O(e) {
	return y.value.find((t) => t.id === e)?.config ?? v.get(e)?.config ?? {};
}
function k(e) {
	let t = y.value.find((t) => t.id === e);
	return t?.revision ?? t?.version;
}
function A(e, t) {
	v.set(e, {
		revision: ++_,
		config: t
	}), y.value = y.value.map((n) => n.id === e ? {
		...n,
		config: t
	} : n);
}
function j(t, n) {
	let r = structuredClone(e(n)), i = (m.get(t) ?? Promise.resolve()).catch(() => {}).then(async () => {
		let { data: e } = await s.put("/api/ext/save", {
			name: t,
			config: r
		}, { headers: { "x-toonflow-workspace": "1" } });
		window.dispatchEvent(new CustomEvent("toonflow:ext-config-updated", { detail: {
			name: t,
			config: e.data
		} }));
	});
	return m.set(t, i), i;
}
function M() {
	S(), C().catch(() => {});
}
function N(e) {
	let t = e.detail;
	typeof t?.name == "string" && t.config && typeof t.config == "object" && !Array.isArray(t.config) && A(t.name, t.config);
}
window.addEventListener("toonflow:ext-updated", M), window.addEventListener("toonflow:ext-config-updated", N);
async function P(e, t) {
	let n = (await T(e)).find((e) => e.id === t);
	if (!n) throw Error(o("尚未启用支持此文件的扩展，请到插件市场安装或启用：{0}", { 0: e.label }));
	return u({
		...n,
		load: async () => (await w(n)).load()
	});
}
//#endregion
export { k as a, j as c, D as i, x as l, T as n, C as o, O as r, P as s, b as t };
