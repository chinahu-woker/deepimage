import { En as e } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { t } from "./workspace-D8Is8nOZ.js";
import { i as n } from "./vue-3IWJ3Axe.js";
import { Q as r, z as i } from "./settings-Ci12Jcpo.js";
import { n as a } from "./i18n-Bqlki263.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/apps/web/src/lib/workspaceFiles.ts
var o = r.create({
	baseURL: "/api/workspaces/files",
	headers: { "x-toonflow-workspace": "1" }
});
a(o);
var s = /* @__PURE__ */ new Map();
function c(e) {
	return e.replaceAll("\\", "/").split("/").filter((e) => e && e !== ".").join("/").toLowerCase();
}
function l(e, t) {
	e = c(e), t = c(t);
	for (let [n, r] of s) {
		let i = c(r.path);
		c(r.directory) === e && (i === t || i.startsWith(`${t}/`)) && s.delete(n);
	}
}
function u(a) {
	let c = a === void 0 ? t() : void 0;
	function u() {
		let t = a === void 0 ? c?.project?.directory : e(a);
		if (!t) throw Error(n("请先选择工作目录"));
		return t;
	}
	async function d(e = "", t, n) {
		let { data: r } = await o.get("/list", {
			params: {
				directory: u(),
				path: e,
				includeModified: n?.includeModified || void 0
			},
			signal: t
		});
		return r.data;
	}
	async function f(e) {
		let { data: t } = await o.get("/read", {
			params: {
				directory: u(),
				path: e
			},
			responseType: "arraybuffer"
		});
		return t;
	}
	async function p(e, t) {
		let { data: n } = await o.get("/read", {
			params: {
				directory: u(),
				path: e
			},
			responseType: "blob",
			signal: t
		});
		return n;
	}
	async function m(e) {
		let { data: t } = await o.post("/importImage", {
			directory: u(),
			url: e
		});
		return t.data;
	}
	async function h(e, t) {
		let { data: n } = await o.post("/clone", {
			directory: u(),
			...e
		}, {
			baseURL: "/api/workspaces",
			signal: t
		});
		return n.data;
	}
	async function g(e) {
		let { data: t } = await o.get("/export", {
			params: { directory: u() },
			responseType: "blob",
			signal: e
		});
		return t;
	}
	function _(e, t) {
		let n = u(), r = JSON.stringify([
			n,
			e,
			t
		]), i = s.get(r);
		if (!i) {
			let a = o.get("/read", {
				params: {
					directory: n,
					path: e
				},
				responseType: "blob"
			}).then(({ data: e }) => URL.createObjectURL(t ? new Blob([e], { type: t }) : e));
			i = {
				directory: n,
				path: e,
				url: a,
				users: 0
			}, s.set(r, i);
			let c = i;
			a.catch(() => {
				s.get(r) === c && s.delete(r);
			});
		}
		let a = i;
		a.users++;
		let c = !1;
		return {
			url: a.url,
			release() {
				c || (c = !0, !--a.users && (s.get(r) === a && s.delete(r), a.url.then((e) => URL.revokeObjectURL(e), () => {})));
			}
		};
	}
	async function v(e, t, i) {
		if (t !== void 0 && (!Number.isSafeInteger(t) || t < 1)) throw Error(n("读取字节数必须为正整数"));
		try {
			let { data: n } = await o.get("/read", {
				params: {
					directory: u(),
					path: e
				},
				responseType: "text",
				transformResponse: [],
				signal: i,
				headers: t === void 0 ? void 0 : { Range: `bytes=0-${t - 1}` }
			});
			return n;
		} catch (e) {
			if (t !== void 0 && r.isAxiosError(e) && e.response?.status === 416 && e.response.headers["content-range"] === "bytes */0") return "";
			throw e;
		}
	}
	async function y(e, t) {
		let n = await v(e, void 0, t);
		return t?.throwIfAborted(), JSON.parse(n);
	}
	async function b(e, t) {
		if (t?.maxBytes !== void 0 && (!Number.isSafeInteger(t.maxBytes) || t.maxBytes < 1)) throw Error(n("读取字节数必须为正整数"));
		let { data: r } = await o.get("/read", {
			params: {
				directory: u(),
				path: e,
				snapshot: !0,
				maxBytes: t?.maxBytes
			},
			signal: t?.signal
		});
		return r.data;
	}
	async function x(e, t, n, r) {
		let i = u(), { data: a } = await o.put("/write", t, {
			params: {
				directory: i,
				path: e,
				expectedRevision: n.revision,
				encoding: n.encoding
			},
			headers: { "Content-Type": "application/octet-stream" },
			signal: r
		});
		return l(i, e), a.data.revision;
	}
	async function S(e, t, n = !1, r) {
		let i = u();
		await o.put("/write", t, {
			params: {
				directory: i,
				path: e,
				exclusive: n
			},
			signal: r,
			headers: { "Content-Type": "application/octet-stream" }
		}), l(i, e);
	}
	async function C(e, t, n, r) {
		let i = u();
		await o.put("/write", t, {
			params: {
				directory: i,
				path: e,
				exclusive: n,
				editorDraft: !0
			},
			signal: r,
			headers: { "Content-Type": "application/octet-stream" }
		}), l(i, e);
	}
	function w(e, t, n = !1) {
		return S(e, `${JSON.stringify(t, null, 2)}\n`, n);
	}
	async function T(e, t) {
		let n = u();
		await o.post("/rename", {
			directory: n,
			path: e,
			target: t
		}), l(n, e), l(n, t);
	}
	async function E(e, t) {
		let n = u();
		await o.post("/copy", {
			directory: n,
			path: e,
			target: t
		}), l(n, t);
	}
	async function D(e) {
		if (i.isRemoteConnection) throw Error(n("远程项目文件无法在本机文件管理器中定位，请下载或导出后查看。"));
		if (i.isMobile) throw Error(n("移动端暂不支持在文件管理器中定位项目文件，请使用下载或导出保存文件。"));
		await o.post("/reveal", {
			directory: u(),
			path: e
		});
	}
	async function O(e, t = !1) {
		let n = u();
		await o.delete("/remove", { data: {
			directory: n,
			path: e,
			recursive: t
		} }), l(n, e);
	}
	async function k(e) {
		await o.post("/mkdir", {
			directory: u(),
			path: e
		});
	}
	return {
		list: d,
		read: f,
		readBlob: p,
		importImage: m,
		cloneProject: h,
		exportZip: g,
		acquireUrl: _,
		readText: v,
		readJson: y,
		readTextSnapshot: b,
		writeTextSnapshot: x,
		write: S,
		writeEditorDraft: C,
		writeJson: w,
		rename: T,
		copy: E,
		reveal: D,
		remove: O,
		mkdir: k
	};
}
//#endregion
export { u as t };
