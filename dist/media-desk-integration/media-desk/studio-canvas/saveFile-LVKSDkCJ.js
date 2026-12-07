import { En as e, Ht as t, pn as n, vn as r } from "./runtime-core.esm-bundler-BCpYRq0v.js";
import { i } from "./vue-B3FCoqtS.js";
import { $ as a, z as o } from "./settings-Dz-6QU9j.js";
import "./css-D1xJ0yp_.js";
import { t as s } from "./createVueComponent-BCT9JSh2.js";
import "./css-XLUFQPvu.js";
import "./css-Do1PJCAv.js";
//#region ../toonflow-integration/node_modules/.bun/@tabler+icons-vue@3.46.0+7ef784a486a7875f/node_modules/@tabler/icons-vue/dist/esm/icons/IconUpload.mjs
var c = s("outline", "upload", "Upload", [
	["path", {
		d: "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2",
		key: "svg-0"
	}],
	["path", {
		d: "M7 9l5 -5l5 5",
		key: "svg-1"
	}],
	["path", {
		d: "M12 4l0 12",
		key: "svg-2"
	}]
]), l = /* @__PURE__ */ new Map();
async function u(e, t, n) {
	if (t === "video" && !e.startsWith("blob:")) {
		let t = new URL(e, window.location.origin);
		if (t.origin === window.location.origin && t.pathname.endsWith("/canvas-api/workspaces/files/read")) {
			let e = t.pathname.replace("/workspaces/files/read", "/media/proxy") + t.search + "&force=true", r = !0;
			for (;;) {
				n.throwIfAborted();
				let t = await fetch(e + (r ? "&retry=true" : ""), { signal: n }), i = await t.json(), a = i.data;
				if (r = !1, !t.ok || !a) throw Error(i.error || i.message || "无法生成兼容预览");
				if (a.state === "ready") return a.previewSrc;
				if (a.state === "error") throw Error(a.error || "兼容预览失败");
				await new Promise((e) => setTimeout(e, 1e3));
			}
		}
	}
	let r = await fetch(e, { signal: n });
	if (!r.ok) throw Error("无法读取原文件以生成兼容预览");
	let i = 104857600, a = "兼容预览仅支持 100 MB 以内的非空媒体文件";
	if (Number(r.headers.get("content-length")) > i) throw await r.body?.cancel(), Error(a);
	let o = r.body?.getReader();
	if (!o) throw Error(a);
	let s = [], c = 0;
	try {
		for (;;) {
			let { value: e, done: t } = await o.read();
			if (t) break;
			if (c += e.byteLength, c > i) throw Error(a);
			s.push(e);
		}
	} catch (e) {
		throw await o.cancel().catch(() => {}), e;
	} finally {
		o.releaseLock();
	}
	if (!c) throw Error(a);
	let l = new Blob(s);
	n.throwIfAborted();
	let u = await fetch(`/api/media/preview?kind=${t}`, {
		method: "POST",
		headers: {
			"Content-Type": "application/octet-stream",
			"x-toonflow-workspace": "1"
		},
		body: l,
		signal: n
	});
	if (!u.ok) {
		let e = await u.json().catch(() => null);
		throw Error(e?.message || "生成兼容预览失败");
	}
	let d = await u.blob();
	if (n.throwIfAborted(), !d.size) throw Error("生成的兼容预览为空");
	return d;
}
function d(e, t) {
	let n = JSON.stringify([e, t]), r = l.get(n);
	if (!r) {
		let i = new AbortController();
		r = {
			users: 0,
			controller: i,
			url: u(e, t, i.signal).then((e) => typeof e == "string" ? e : URL.createObjectURL(e))
		}, l.set(n, r);
	}
	let i = r;
	i.users++;
	let a = !1;
	return {
		url: i.url,
		release() {
			a || (a = !0, !--i.users && (l.get(n) === i && l.delete(n), i.controller.abort(), i.url.then((e) => URL.revokeObjectURL(e), () => {})));
		}
	};
}
function f(i, a) {
	let o = r(""), s = r(!1), c = r(""), l = !1, u;
	t([() => e(i), () => e(a)], ([e], t, n) => {
		o.value = e || "", c.value = "", s.value = !1, l = !1, n(() => {
			u?.release(), u = void 0;
		});
	}, {
		immediate: !0,
		flush: "sync"
	}), n(() => {
		u?.release(), u = void 0;
	});
	function f(e) {
		let t = e?.target;
		return !t || !("currentSrc" in t) ? !0 : t.currentSrc ? t.currentSrc === new URL(o.value, document.baseURI).href : t.getAttribute("src") === o.value;
	}
	function p(t) {
		if (!f(t) || !o.value || s.value && o.value === e(i)) return;
		if (l) {
			c.value = "当前环境无法显示兼容预览，文件可能已损坏";
			return;
		}
		l = !0, s.value = !0;
		let n = u = d(e(i), e(a));
		n.url.then((e) => {
			u === n && (o.value = e);
		}).catch((e) => {
			u === n && (c.value = e instanceof Error ? e.message : "生成兼容预览失败");
		}).finally(() => {
			u === n && (s.value = !1);
		});
	}
	function m(t) {
		if (!f(t)) return !1;
		let n = t.target;
		return e(a) === "video" && (!n.videoWidth || !n.videoHeight) ? (p(t), !1) : (c.value = "", !0);
	}
	return {
		src: o,
		preparing: s,
		error: c,
		handleError: p,
		handleLoaded: m
	};
}
//#endregion
//#region ../toonflow-integration/apps/web/src/lib/saveFile.ts
async function p(e, t) {
	if (o.isMobile) {
		let n = typeof e == "function" ? await e() : e, { data: r } = await a.post("/api/mobile/exports", n, {
			params: { fileName: t },
			headers: { "Content-Type": "application/octet-stream" }
		});
		if (typeof r?.url != "string" || !/^\/api\/mobile\/exports\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(r.url)) throw Error(i("导出接口返回了无效的文件地址"));
		let o = crypto.randomUUID(), s = new URL("toonflow://save");
		return s.search = new URLSearchParams({
			requestId: o,
			url: new URL(r.url, window.location.origin).href,
			fileName: t
		}).toString(), new Promise((e, t) => {
			let n = (r) => {
				let a = r.detail;
				a?.requestId === o && (window.removeEventListener("toonflow:mobile-save", n), a.error ? t(Error(a.error)) : typeof a.saved == "boolean" ? e(a.saved) : t(Error(i("保存文件返回了无效结果"))));
			};
			window.addEventListener("toonflow:mobile-save", n), window.location.href = s.href;
		});
	}
	if (o.isDesktop) {
		let { data: n } = await a.post("/api/desktop/selectSaveFile", { fileName: t }, { headers: { "x-toonflow-desktop": "1" } });
		if (n.code !== 200) throw Error(n.message || i("选择保存位置失败"));
		let r = n.data?.token;
		if (!r) return !1;
		let o = typeof e == "function" ? await e() : e, { data: s } = await a.post("/api/desktop/saveFile", o, {
			params: { token: r },
			headers: {
				"Content-Type": "application/octet-stream",
				"x-toonflow-desktop": "1"
			}
		});
		if (s.code !== 200 || typeof s.data?.saved != "boolean") throw Error(s.message || i("保存文件失败"));
		return s.data.saved;
	}
	let n = typeof e == "function" ? await e() : e, r = URL.createObjectURL(n), s = document.createElement("a");
	return s.href = r, s.download = t, document.body.append(s), s.click(), s.remove(), setTimeout(() => URL.revokeObjectURL(r), 6e4), !0;
}
//#endregion
export { f as n, c as r, p as t };
