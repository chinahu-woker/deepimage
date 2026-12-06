import { c as e, l as t, o as n, s as r, t as i } from "./canvasHost-D87VqNAT.js";
import { B as a, Ht as o, tt as s, vn as c } from "./runtime-core.esm-bundler-BCpYRq0v.js";
import { i as l } from "./runtime-dom.esm-bundler-DJlltg8e.js";
import { n as u, t as d } from "./workspace-CbMALnqH.js";
import { N as f, Y as p, o as m } from "./settings-e0IIFTyM.js";
import "./css-D1xJ0yp_.js";
import { y as h } from "./schemas-UNls66sV.js";
import { t as g } from "./appearance-CgRX_aW9.js";
//#region media-desk/src/studio/canvas-tool-policy.js
var _ = /* @__PURE__ */ new Set(["node:getConfig", "node:getGenerationStatus"]);
function v(e, t = {}) {
	return /^(?:get|find)(?=[A-Z])|Snapshot$/.test(e || "") || ["fitCanvas", "switchCanvas"].includes(e) || e === "nodeTools" && _.has(t.name);
}
//#endregion
//#region media-desk/src/studio/generation-source.js
var y = (e) => Object.fromEntries([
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
function b(e) {
	return Array.isArray(e) ? e.map(b) : e && typeof e == "object" ? Object.fromEntries(Object.keys(e).sort().map((t) => [t, b(e[t])])) : e;
}
function x(e, t) {
	let n = e.nodes?.find((e) => e.id === t);
	if (!n) return null;
	let r = (e.edges || []).filter((e) => e.target === t).map((t) => ({
		id: t.id,
		source: t.source,
		sourceHandle: t.sourceHandle,
		targetHandle: t.targetHandle,
		output: e.nodes.find((e) => e.id === t.source)?.data?.outputs?.[t.sourceHandle]
	}));
	return JSON.stringify(b({
		nodeId: t,
		type: n.type,
		input: y(n),
		incoming: r
	}));
}
function S(e, t, n) {
	let r = x(e, t);
	if (!r) throw Error("NODE_NOT_FOUND: 生成节点已不存在。");
	if (typeof n != "string" || r !== n) throw Error("REVISION_CONFLICT: 当前镜头的生成参数或参考素材已修改，请重新读取本镜头后继续。");
	let i = e.nodes.find((e) => e.id === t)?.data?.mediaTask;
	if (i && !["failed", "cancelled"].includes(i.state) && (i.state !== "succeeded" || !i.applied)) throw Error("TASK_UNRESOLVED: 此镜头已有未决任务，请查询原任务，不重复提交。");
}
//#endregion
//#region media-desk/canvas/entry.ts
var C;
async function w(_, y) {
	C = y, p(y.projectId, y.directory);
	let b = c(!0), x = c(), w = l({ render: () => a(i, {
		ref: x,
		active: b.value,
		settingsVisible: !1
	}) });
	w.provide("canvasOverlayTarget", _), w.provide("studioMeasureWeb", async (e, t) => {
		let { webViewport: n } = await import("./web-viewport-tryGH7ui.js");
		return n({ html: e }, t);
	}), w.provide("studioWebPreview", e), w.provide("studioWebViewportPicker", r), w.provide("studioArtworkToolbar", n), w.provide("studioArtworkContext", {
		projectId: y.projectId,
		connectionId: y.connectionId,
		canvasId: () => x.value?.canvasId,
		focusNode: (e, t) => x.value?.focusDocumentNode(y.directory, e, t, !1),
		flush: () => x.value?.flushSave()
	});
	let T = u();
	w.use(T);
	let E = d(T);
	E.project = {
		directory: y.directory,
		name: "创作项目",
		lastOpenedAt: Date.now()
	}, await m(), w.mount(_);
	try {
		await s(), y.canvasId && await x.value?.activateCanvas(y.canvasId);
	} catch (e) {
		throw w.unmount(), C === y && (C = void 0), e;
	}
	let D = () => ({
		directory: y.directory,
		canvasId: x.value?.canvasId || "",
		ready: !!x.value?.canvasReady,
		active: b.value,
		panel: "canvas"
	}), O = o(() => [
		x.value?.canvasId,
		x.value?.canvasReady,
		b.value
	], () => y.onState?.(D()), { flush: "post" }), k = window.setInterval(() => y.onState?.(D()), 9e4), A = (e) => {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		let t = e.target?.closest?.(".contentCard, .groupNode");
		if (!t) return;
		let n = t.getBoundingClientRect();
		t.style.setProperty("--spot-x", `${e.clientX - n.left}px`), t.style.setProperty("--spot-y", `${e.clientY - n.top}px`);
	};
	return _.addEventListener("pointermove", A, { passive: !0 }), {
		state: D,
		async openTask(e, t, n) {
			let r = x.value;
			if (!r) throw Error("画布尚未就绪。");
			r.canvasId !== e && (await r.flushSave(), await r.activateCanvas(e, n)), n.throwIfAborted(), t && await r.focusDocumentNode(y.directory, e, t, !1);
		},
		setActive(e) {
			b.value = e, e && (C = y, p(y.projectId));
		},
		appearance(e) {
			g.value = e;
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
			_.dataset.theme = e.theme;
			for (let [e, r] of Object.entries(n)) if (t[r]) for (let n of [_, document.documentElement]) n.style.getPropertyValue(e) !== t[r] && n.style.setProperty(e, t[r]);
			_.style.setProperty("--el-border-radius-base", `${e.radius || 8}px`);
			for (let n of [_, document.documentElement]) {
				let r = t.active || t.hover, i = e.theme === "dark" ? "#151517aa" : "#ffffffaa";
				n.style.getPropertyValue("--el-fill-color-dark") !== r && n.style.setProperty("--el-fill-color-dark", r), n.style.getPropertyValue("--el-mask-color-extra-light") !== i && n.style.setProperty("--el-mask-color-extra-light", i);
			}
			_.style.fontFamily = e.fontFamily || "inherit", _.style.colorScheme = e.theme;
		},
		async call(e, n = {}, r, i = new AbortController().signal) {
			if (i.throwIfAborted(), e === "studio:flush") return await x.value?.flushSave(), await x.value?.flushGroupEditor(), { saved: !0 };
			if (e === "studio:reload") return n.discardPending || await x.value?.flushSave(), {
				reload: !0,
				discardPending: !!n.discardPending,
				canvasId: x.value?.canvasId
			};
			if (!x.value?.canvasReady) for (let e = 0; e < 200 && !x.value?.canvasReady; e++) i.throwIfAborted(), await new Promise((e) => setTimeout(e, 50));
			r && x.value?.canvasId !== r && await x.value?.activateCanvas(r, i), i.throwIfAborted();
			let a = x.value?.getCanvasContext();
			if (!a) throw Error("画布尚未就绪。");
			let o = x.value?.canvasId, s = () => {
				if (i.throwIfAborted(), !x.value?.canvasReady || x.value?.canvasId !== o || a.id !== o) throw Error("CANVAS_CHANGED: 当前画布已切换，原操作未继续，请回到原画布后重试。");
			};
			if (e === "studio:describe") return { tools: f.filter((e) => !Array.isArray(n.names) || n.names.includes(e.name)).map((e) => ({
				name: e.name,
				description: e.description,
				parameters: h(e.parameters, {
					io: "input",
					unrepresentable: "any"
				})
			})) };
			if (e === "studio:recover-generations") {
				let e = Array.isArray(n.nodeIds) ? new Set(n.nodeIds.map(String)) : null, t = x.value.studioRead(), r = [];
				for (let n of t.nodes) {
					if (e && !e.has(n.id)) continue;
					let t = n.data?.mediaTask;
					if (!(!t || t.nodeId !== n.id || t.directory !== y.directory || t.canvasPath !== o || ["failed", "cancelled"].includes(t.state) || t.state === "succeeded" && t.applied)) {
						s();
						try {
							let e = await a.call({
								name: "nodeTools",
								args: {
									nodeId: n.id,
									name: "node:resumeGeneration",
									args: { taskId: t.taskId }
								}
							}, i);
							r.push(e);
						} catch (e) {
							r.push({
								pendingRecovery: !0,
								error: e instanceof Error ? e.message : String(e)
							});
						}
					}
				}
				return s(), await x.value?.flushSave(), {
					pending: r.some((e) => e.pendingRecovery || e.details?.pendingRecovery),
					results: r
				};
			}
			if (e === "studio:read") return await x.value?.flushSave(), s(), x.value.studioRead();
			if (e === "studio:prepare-generation") {
				await x.value?.flushSave(), s();
				let e = x.value.studioRead(), t = String(n.nodeId || "");
				S(e, t, n.source);
				let r = e.nodes.find((e) => e.id === t), o = {
					"remote-imageGenerationNode": "node:generateImage",
					"remote-videoGenerationNode": "node:generateVideo",
					"remote-audioGenerationNode": "node:generateAudio"
				}[r.type];
				if (!o) throw Error("INVALID_NODE: 请选择媒体生成节点。");
				if (typeof n.model != "string") throw Error("MODEL_UNAVAILABLE: 请重新选择生成模型。");
				r.data?.model !== n.model && (await x.value.studioApply([{
					op: "update_node",
					nodeId: t,
					data: { model: n.model }
				}], e.revision), await x.value?.flushSave(), s());
				let c = await a.call({
					name: "nodeTools",
					args: {
						nodeId: t,
						name: o,
						args: { requestId: n.requestId }
					}
				}, i);
				return await x.value?.flushSave(), c;
			}
			if (e === "studio:apply") {
				let e = await x.value.studioApply(n.ops, n.baseRevision);
				return await x.value?.flushSave(), {
					...e,
					graph: x.value.studioRead()
				};
			}
			if (e === "studio:checked") {
				if (!t(n.baseRevision, x.value.studioRead().revision)) throw Error("REVISION_CONFLICT: 画布已被修改，请重新读取后重算本次改动。");
				let e = await x.value.studioChecked(() => a.call({
					name: n.name,
					args: n.args || {}
				}, i), n.baseRevision);
				return i.throwIfAborted(), await x.value?.flushSave(), {
					...e,
					revision: x.value.studioRead().revision
				};
			}
			if (e === "studio:documents") {
				let e = x.value.studioRead(), t = [], r = [], i = [], a = [];
				for (let [r, i] of (n.documents || []).entries()) {
					if (i.canvasId && i.canvasId !== e.canvasId) continue;
					let n = e.nodes.find((e) => e.type === "studio-document" && (i.nodeId ? e.id === i.nodeId : e.data?.studioDocumentId === i.id));
					if (!n && i.nodeId) continue;
					let r = n?.id || "studio-document-" + i.id, o = {
						studioBoundNodeId: r,
						studioDocumentId: i.id,
						studioProjectId: y.projectId,
						studioPages: i.pages,
						studioRevision: i.revision
					};
					n ? (n.data?.studioBoundNodeId !== r || n.data?.studioDocumentId !== i.id || n.data?.studioRevision !== i.revision) && a.push({
						op: "update_node",
						nodeId: r,
						label: i.title,
						data: o
					}) : a.push({
						op: "add_node",
						id: r,
						type: "studio-document",
						label: i.title,
						data: o
					}), t.push({
						documentId: i.id,
						nodeId: r,
						canvasId: e.canvasId
					});
				}
				for (let [t, i] of (n.compositions || []).entries()) {
					if (i.canvasId && i.canvasId !== e.canvasId) continue;
					let t = e.nodes.find((e) => e.type === "studio-composition" && e.data?.studioCompositionId === i.id);
					if (!t && i.nodeId) continue;
					let n = t?.id || "studio-composition-" + i.id, o = {
						studioCompositionId: i.id,
						studioProjectId: y.projectId,
						studioKind: i.kind,
						studioMembers: i.members,
						studioRevision: i.revision
					};
					t ? (t.data?.studioRevision !== i.revision || JSON.stringify(t.data?.studioMembers) !== JSON.stringify(i.members)) && a.push({
						op: "update_node",
						nodeId: n,
						label: i.title,
						data: o
					}) : a.push({
						op: "add_node",
						id: n,
						type: "studio-composition",
						label: i.title,
						data: o
					}), r.push({
						compositionId: i.id,
						nodeId: n,
						canvasId: e.canvasId
					});
				}
				for (let [t, r] of (n.webDocuments || []).entries()) {
					if (r.canvasId && r.canvasId !== e.canvasId) continue;
					let t = e.nodes.find((e) => e.type === "studio-web" && (r.nodeId ? e.id === r.nodeId : e.data?.studioWebId === r.id));
					if (!t && r.nodeId) continue;
					let n = t?.id || "studio-web-" + r.id, o = {
						studioBoundNodeId: n,
						studioWebId: r.id,
						studioWebViewport: r.viewport,
						studioProjectId: y.projectId,
						studioRevision: r.revision
					};
					t ? (t.data?.studioBoundNodeId !== n || t.data?.studioWebId !== r.id || t.data?.studioWebViewport?.width !== r.viewport?.width || t.data?.studioWebViewport?.height !== r.viewport?.height || t.data?.studioRevision !== r.revision) && a.push({
						op: "update_node",
						nodeId: n,
						label: r.title,
						data: o
					}) : a.push({
						op: "add_node",
						id: n,
						type: "studio-web",
						label: r.title,
						data: o
					}), i.push({
						documentId: r.id,
						nodeId: n,
						canvasId: e.canvasId
					});
				}
				return a.length && await x.value.studioApply(a, e.revision), await x.value?.flushSave(), {
					bindings: t,
					compositionBindings: r,
					webBindings: i
				};
			}
			let c = await a.call({
				name: e,
				args: n
			}, i);
			return v(e, n) ? {
				...c,
				revision: x.value.studioRead().revision
			} : c;
		},
		async dispose(e = !0) {
			_.removeEventListener("pointermove", A), window.clearInterval(k), O();
			try {
				e ? await x.value?.flushSave() : x.value?.cancelSave();
			} finally {
				w.unmount(), C === y && (C = void 0);
			}
		}
	};
}
//#endregion
export { w as mountCanvas };
