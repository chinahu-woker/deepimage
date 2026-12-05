import { B as e, Ht as t, tt as n, vn as r } from "./runtime-core.esm-bundler-BCpYRq0v.js";
import { i } from "./runtime-dom.esm-bundler-DJlltg8e.js";
import { n as a, t as o } from "./workspace-ByTKtw0Q.js";
import { c as s, o as c, s as l, t as u } from "./canvasHost-DHG8Lgq6.js";
import { N as d, Y as f, o as p } from "./settings-CKLFbqa0.js";
import "./css-D1xJ0yp_.js";
import { y as m } from "./schemas-UNls66sV.js";
import { t as h } from "./appearance-CgRX_aW9.js";
//#region media-desk/src/studio/canvas-tool-policy.js
var g = /* @__PURE__ */ new Set(["node:getConfig", "node:getGenerationStatus"]);
function _(e, t = {}) {
	return /^(?:get|find)(?=[A-Z])|Snapshot$/.test(e || "") || ["fitCanvas", "switchCanvas"].includes(e) || e === "nodeTools" && g.has(t.name);
}
//#endregion
//#region media-desk/src/studio/generation-source.js
var v = (e) => Object.fromEntries([
	"prompt",
	"inpaintPrompt",
	"model",
	"ratio",
	"size",
	"duration",
	"resolution",
	"other",
	"generateAudio",
	"voice",
	"text",
	"speed",
	"referenceOrder",
	"mode",
	"sound",
	"inpaint"
].filter((t) => t in (e?.data || {})).map((t) => [t, e.data[t]]));
function y(e) {
	return Array.isArray(e) ? e.map(y) : e && typeof e == "object" ? Object.fromEntries(Object.keys(e).sort().map((t) => [t, y(e[t])])) : e;
}
function b(e, t) {
	let n = e.nodes?.find((e) => e.id === t);
	if (!n) return null;
	let r = (e.edges || []).filter((e) => e.target === t).map((t) => ({
		id: t.id,
		source: t.source,
		sourceHandle: t.sourceHandle,
		targetHandle: t.targetHandle,
		output: e.nodes.find((e) => e.id === t.source)?.data?.outputs?.[t.sourceHandle]
	}));
	return JSON.stringify(y({
		nodeId: t,
		type: n.type,
		input: v(n),
		incoming: r
	}));
}
function x(e, t, n) {
	let r = b(e, t);
	if (!r) throw Error("NODE_NOT_FOUND: 生成节点已不存在。");
	if (typeof n != "string" || r !== n) throw Error("REVISION_CONFLICT: 当前镜头的生成参数或参考素材已修改，请重新读取本镜头后继续。");
	let i = e.nodes.find((e) => e.id === t)?.data?.mediaTask;
	if (i && !["failed", "cancelled"].includes(i.state) && (i.state !== "succeeded" || !i.applied)) throw Error("TASK_UNRESOLVED: 此镜头已有未决任务，请查询原任务，不重复提交。");
}
//#endregion
//#region media-desk/canvas/entry.ts
var S;
async function C(g, v) {
	S = v, f(v.projectId, v.directory);
	let y = r(!0), b = r(), C = i({ render: () => e(u, {
		ref: b,
		active: y.value,
		settingsVisible: !1
	}) });
	C.provide("studioMeasureWeb", async (e, t) => {
		let { webViewport: n } = await import("./web-viewport-tryGH7ui.js");
		return n({ html: e }, t);
	}), C.provide("studioWebPreview", s), C.provide("studioWebViewportPicker", l), C.provide("studioArtworkToolbar", c), C.provide("studioArtworkContext", {
		projectId: v.projectId,
		connectionId: v.connectionId,
		canvasId: () => b.value?.canvasId,
		focusNode: (e, t) => b.value?.focusDocumentNode(v.directory, e, t, !1),
		flush: () => b.value?.flushSave()
	});
	let w = a();
	C.use(w);
	let T = o(w);
	T.project = {
		directory: v.directory,
		name: "创作项目",
		lastOpenedAt: Date.now()
	}, await p(), C.mount(g);
	try {
		await n(), v.canvasId && await b.value?.activateCanvas(v.canvasId);
	} catch (e) {
		throw C.unmount(), S === v && (S = void 0), e;
	}
	let E = () => ({
		directory: v.directory,
		canvasId: b.value?.canvasId || "",
		ready: !!b.value?.canvasReady,
		active: y.value,
		panel: "canvas"
	}), D = t(() => [
		b.value?.canvasId,
		b.value?.canvasReady,
		y.value
	], () => v.onState?.(E()), { flush: "post" }), O = window.setInterval(() => v.onState?.(E()), 9e4);
	return {
		state: E,
		async openTask(e, t, n) {
			let r = b.value;
			if (!r) throw Error("画布尚未就绪。");
			r.canvasId !== e && (await r.flushSave(), await r.activateCanvas(e, n)), n.throwIfAborted(), t && await r.focusDocumentNode(v.directory, e, t, !1);
		},
		setActive(e) {
			y.value = e, e && (S = v, f(v.projectId));
		},
		appearance(e) {
			h.value = e;
			let t = e.palette || {}, n = {
				"--el-bg-color": "background",
				"--el-bg-color-page": "background",
				"--el-bg-color-overlay": "surface",
				"--el-fill-color-blank": "surface",
				"--el-fill-color-light": "hover",
				"--el-fill-color": "active",
				"--el-text-color-primary": "text",
				"--el-text-color-regular": "text",
				"--el-text-color-secondary": "secondary",
				"--el-text-color-placeholder": "muted",
				"--el-border-color": "border",
				"--el-border-color-light": "border",
				"--el-border-color-lighter": "border",
				"--el-color-primary": "accent",
				"--el-color-danger": "danger"
			};
			g.dataset.theme = e.theme;
			for (let [e, r] of Object.entries(n)) if (t[r]) for (let n of [g, document.documentElement]) n.style.getPropertyValue(e) !== t[r] && n.style.setProperty(e, t[r]);
			g.style.setProperty("--el-border-radius-base", `${e.radius || 8}px`);
			for (let n of [g, document.documentElement]) {
				let r = t.active || t.hover, i = e.theme === "dark" ? "#151517aa" : "#ffffffaa";
				n.style.getPropertyValue("--el-fill-color-dark") !== r && n.style.setProperty("--el-fill-color-dark", r), n.style.getPropertyValue("--el-mask-color-extra-light") !== i && n.style.setProperty("--el-mask-color-extra-light", i);
			}
			g.style.fontFamily = e.fontFamily || "inherit", g.style.colorScheme = e.theme;
		},
		async call(e, t = {}, n, r = new AbortController().signal) {
			if (r.throwIfAborted(), e === "studio:flush") return await b.value?.flushSave(), await b.value?.flushGroupEditor(), { saved: !0 };
			if (e === "studio:reload") return t.discardPending || await b.value?.flushSave(), {
				reload: !0,
				discardPending: !!t.discardPending,
				canvasId: b.value?.canvasId
			};
			if (!b.value?.canvasReady) for (let e = 0; e < 200 && !b.value?.canvasReady; e++) r.throwIfAborted(), await new Promise((e) => setTimeout(e, 50));
			n && b.value?.canvasId !== n && await b.value?.activateCanvas(n, r), r.throwIfAborted();
			let i = b.value?.getCanvasContext();
			if (!i) throw Error("画布尚未就绪。");
			let a = b.value?.canvasId, o = () => {
				if (r.throwIfAborted(), !b.value?.canvasReady || b.value?.canvasId !== a || i.id !== a) throw Error("CANVAS_CHANGED: 当前画布已切换，原操作未继续，请回到原画布后重试。");
			};
			if (e === "studio:describe") return { tools: d.filter((e) => !Array.isArray(t.names) || t.names.includes(e.name)).map((e) => ({
				name: e.name,
				description: e.description,
				parameters: m(e.parameters, {
					io: "input",
					unrepresentable: "any"
				})
			})) };
			if (e === "studio:read") return await b.value?.flushSave(), o(), b.value.studioRead();
			if (e === "studio:prepare-generation") {
				await b.value?.flushSave(), o();
				let e = b.value.studioRead(), n = String(t.nodeId || "");
				x(e, n, t.source);
				let a = e.nodes.find((e) => e.id === n), s = {
					"remote-imageGenerationNode": "node:generateImage",
					"remote-videoGenerationNode": "node:generateVideo",
					"remote-audioGenerationNode": "node:generateAudio"
				}[a.type];
				if (!s) throw Error("INVALID_NODE: 请选择媒体生成节点。");
				if (typeof t.model != "string") throw Error("MODEL_UNAVAILABLE: 请重新选择生成模型。");
				a.data?.model !== t.model && (await b.value.studioApply([{
					op: "update_node",
					nodeId: n,
					data: { model: t.model }
				}], e.revision), await b.value?.flushSave(), o());
				let c = await i.call({
					name: "nodeTools",
					args: {
						nodeId: n,
						name: s,
						args: { requestId: t.requestId }
					}
				}, r);
				return await b.value?.flushSave(), c;
			}
			if (e === "studio:apply") {
				let e = await b.value.studioApply(t.ops, t.baseRevision);
				return await b.value?.flushSave(), {
					...e,
					graph: b.value.studioRead()
				};
			}
			if (e === "studio:checked") {
				if (t.baseRevision !== b.value.studioRead().revision) throw Error("REVISION_CONFLICT: 画布已被修改，请重新读取后重算本次改动。");
				let e = await i.call({
					name: t.name,
					args: t.args || {}
				}, r);
				return r.throwIfAborted(), await b.value?.flushSave(), {
					...e,
					revision: b.value.studioRead().revision
				};
			}
			if (e === "studio:documents") {
				let e = b.value.studioRead(), n = [], r = [], i = [], a = [];
				for (let [r, i] of (t.documents || []).entries()) {
					if (i.canvasId && i.canvasId !== e.canvasId) continue;
					let t = e.nodes.find((e) => e.type === "studio-document" && (i.nodeId ? e.id === i.nodeId : e.data?.studioDocumentId === i.id));
					if (!t && i.nodeId) continue;
					let o = t?.id || "studio-document-" + i.id, s = {
						studioBoundNodeId: o,
						studioDocumentId: i.id,
						studioProjectId: v.projectId,
						studioPages: i.pages,
						studioRevision: i.revision
					};
					t ? (t.data?.studioBoundNodeId !== o || t.data?.studioDocumentId !== i.id || t.data?.studioRevision !== i.revision) && a.push({
						op: "update_node",
						nodeId: o,
						label: i.title,
						data: s
					}) : a.push({
						op: "add_node",
						id: o,
						type: "studio-document",
						x: 100 + r * 400,
						y: 100,
						label: i.title,
						data: s
					}), n.push({
						documentId: i.id,
						nodeId: o,
						canvasId: e.canvasId
					});
				}
				for (let [n, i] of (t.compositions || []).entries()) {
					if (i.canvasId && i.canvasId !== e.canvasId) continue;
					let t = e.nodes.find((e) => e.type === "studio-composition" && e.data?.studioCompositionId === i.id);
					if (!t && i.nodeId) continue;
					let o = t?.id || "studio-composition-" + i.id, s = {
						studioCompositionId: i.id,
						studioProjectId: v.projectId,
						studioKind: i.kind,
						studioMembers: i.members,
						studioRevision: i.revision
					};
					t ? (t.data?.studioRevision !== i.revision || JSON.stringify(t.data?.studioMembers) !== JSON.stringify(i.members)) && a.push({
						op: "update_node",
						nodeId: o,
						label: i.title,
						data: s
					}) : a.push({
						op: "add_node",
						id: o,
						type: "studio-composition",
						x: 100 + n * 420,
						y: 700,
						label: i.title,
						data: s
					}), r.push({
						compositionId: i.id,
						nodeId: o,
						canvasId: e.canvasId
					});
				}
				for (let [n, r] of (t.webDocuments || []).entries()) {
					if (r.canvasId && r.canvasId !== e.canvasId) continue;
					let t = e.nodes.find((e) => e.type === "studio-web" && (r.nodeId ? e.id === r.nodeId : e.data?.studioWebId === r.id));
					if (!t && r.nodeId) continue;
					let o = t?.id || "studio-web-" + r.id, s = {
						studioBoundNodeId: o,
						studioWebId: r.id,
						studioWebViewport: r.viewport,
						studioProjectId: v.projectId,
						studioRevision: r.revision
					};
					t ? (t.data?.studioBoundNodeId !== o || t.data?.studioWebId !== r.id || t.data?.studioWebViewport?.width !== r.viewport?.width || t.data?.studioWebViewport?.height !== r.viewport?.height || t.data?.studioRevision !== r.revision) && a.push({
						op: "update_node",
						nodeId: o,
						label: r.title,
						data: s
					}) : a.push({
						op: "add_node",
						id: o,
						type: "studio-web",
						x: 100 + n * 420,
						y: 1100,
						label: r.title,
						data: s
					}), i.push({
						documentId: r.id,
						nodeId: o,
						canvasId: e.canvasId
					});
				}
				return a.length && await b.value.studioApply(a, e.revision), await b.value?.flushSave(), {
					bindings: n,
					compositionBindings: r,
					webBindings: i
				};
			}
			let s = await i.call({
				name: e,
				args: t
			}, r);
			return _(e, t) ? {
				...s,
				revision: b.value.studioRead().revision
			} : s;
		},
		async dispose(e = !0) {
			window.clearInterval(O), D();
			try {
				e ? await b.value?.flushSave() : b.value?.cancelSave();
			} finally {
				C.unmount(), S === v && (S = void 0);
			}
		}
	};
}
//#endregion
export { C as mountCanvas };
