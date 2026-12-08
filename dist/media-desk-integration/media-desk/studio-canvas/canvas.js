import { c as e, l as t, o as n, s as r, t as i } from "./canvasHost-CWBoVKKt.js";
import { B as a, Ht as o, tt as s, vn as c, xn as l } from "./runtime-core.esm-bundler-BCpYRq0v.js";
import { i as u } from "./runtime-dom.esm-bundler-DJlltg8e.js";
import { n as d, t as f } from "./workspace-C-hsa5Bc.js";
import { N as p, Y as m, o as h } from "./settings-Dz-6QU9j.js";
import "./css-D1xJ0yp_.js";
import { y as g } from "./schemas-UNls66sV.js";
import { t as _ } from "./appearance-CNsKHgvp.js";
//#region media-desk/canvas/node-tools.ts
function v(e, t, n, r, i) {
	let a = l(), s = l(), c = l(!1), u = l({});
	return o([t, n], ([t, n], l, d) => {
		if (!t || !n) {
			a.value = void 0;
			return;
		}
		let f = t.closest(".canvasRuntime") || e;
		a.value = f;
		let p = 0, m = () => {
			p ||= requestAnimationFrame(y);
		}, h = new ResizeObserver(m);
		h.observe(f), h.observe(t);
		let g = /* @__PURE__ */ new Set(), _ = o([
			r,
			i,
			s
		], m, {
			deep: !0,
			flush: "post"
		}), v = new MutationObserver(m);
		function y() {
			p = 0;
			let e = s.value;
			if (!f.isConnected || !t.isConnected || !e) return;
			let n = f.getBoundingClientRect(), r = t.getBoundingClientRect();
			if (!n.width || !n.height) return;
			let i = window.visualViewport, a = Math.max(n.left, i?.offsetLeft || 0) + 8, o = Math.min(n.right, (i?.offsetLeft || 0) + (i?.width || window.innerWidth)) - 8, l = Math.max(n.top, i?.offsetTop || 0) + 8, d = Math.min(n.bottom, (i?.offsetTop || 0) + (i?.height || window.innerHeight)) - 8;
			if (c.value = r.right > a && r.left < o && r.bottom > l && r.top < d, u.value = {
				left: r.left - n.left + "px",
				top: r.top - n.top + "px",
				width: r.width + "px",
				height: r.height + "px",
				visibility: c.value ? "visible" : "hidden",
				"--studio-canvas-width": Math.max(1, o - a) + "px",
				"--studio-canvas-height": Math.max(1, d - l) + "px"
			}, !c.value) return;
			let m = new Set(e.querySelectorAll(":scope > .floatingSlot"));
			for (let e of g) m.has(e) || (h.unobserve(e), g.delete(e));
			for (let e of m) {
				g.has(e) || (g.add(e), h.observe(e));
				let t = e.classList.contains("topSlot"), n = Math.max(r.width, 360);
				e.style.maxWidth = n + "px", t || (e.style.width = Math.min(660, n) + "px"), e.style.setProperty("--tools-height", "560px");
				let i = e.getBoundingClientRect().width, a = e.getBoundingClientRect().height;
				e.style.left = (r.width - i) / 2 + "px", e.style.top = (t ? -a - 8 : r.height + 8) + "px";
			}
		}
		let b = o(s, (e) => {
			v.disconnect(), e && v.observe(e, {
				childList: !0,
				subtree: !0
			}), m();
		}, {
			flush: "post",
			immediate: !0
		}), x = window.visualViewport;
		window.addEventListener("resize", m), window.addEventListener("scroll", m, !0), x?.addEventListener("resize", m), x?.addEventListener("scroll", m), m(), d(() => {
			_(), b(), h.disconnect(), v.disconnect(), cancelAnimationFrame(p), window.removeEventListener("resize", m), window.removeEventListener("scroll", m, !0), x?.removeEventListener("resize", m), x?.removeEventListener("scroll", m);
			for (let e of g) for (let t of [
				"left",
				"top",
				"width",
				"max-width",
				"--tools-height"
			]) e.style.removeProperty(t);
			u.value = {}, c.value = !1, a.value = void 0;
		});
	}, { flush: "post" }), {
		target: a,
		element: s,
		style: u,
		visible: c
	};
}
//#endregion
//#region media-desk/src/studio/canvas-tool-policy.js
var y = /* @__PURE__ */ new Set(["node:getConfig", "node:getGenerationStatus"]);
function b(e, t = {}) {
	return /^(?:get|find)(?=[A-Z])|Snapshot$/.test(e || "") || ["fitCanvas", "switchCanvas"].includes(e) || e === "nodeTools" && y.has(t.name);
}
//#endregion
//#region media-desk/src/studio/generation-source.js
var x = (e) => Object.fromEntries([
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
function S(e) {
	return Array.isArray(e) ? e.map(S) : e && typeof e == "object" ? Object.fromEntries(Object.keys(e).sort().map((t) => [t, S(e[t])])) : e;
}
function C(e, t) {
	let n = e.nodes?.find((e) => e.id === t);
	if (!n) return null;
	let r = (e.edges || []).filter((e) => e.target === t).map((t) => ({
		id: t.id,
		source: t.source,
		sourceHandle: t.sourceHandle,
		targetHandle: t.targetHandle,
		output: e.nodes.find((e) => e.id === t.source)?.data?.outputs?.[t.sourceHandle]
	}));
	return JSON.stringify(S({
		nodeId: t,
		type: n.type,
		input: x(n),
		incoming: r
	}));
}
function w(e, t, n) {
	let r = C(e, t);
	if (!r) throw Error("NODE_NOT_FOUND: 生成节点已不存在。");
	if (typeof n != "string" || r !== n) throw Error("REVISION_CONFLICT: 当前镜头的生成参数或参考素材已修改，请重新读取本镜头后继续。");
	let i = e.nodes.find((e) => e.id === t)?.data?.mediaTask;
	if (i && !["failed", "cancelled"].includes(i.state) && (i.state !== "succeeded" || !i.applied)) throw Error("TASK_UNRESOLVED: 此镜头已有未决任务，请查询原任务，不重复提交。");
}
//#endregion
//#region media-desk/canvas/entry.ts
var T = /* @__PURE__ */ new Map();
window.__deepOperationCanvasImportDestination = (e, t) => T.get(e)?.(t);
var E;
async function D(l, y) {
	E = y, m(y.projectId, y.directory);
	let x = c(!0), S = c(), C = async (e) => {
		let t = /^assets\/([^/]+)\//.exec(e)?.[1], n = (S.value?.studioRead?.())?.nodes?.find((e) => e.id === t);
		if (n && S.value?.canvasId) return await S.value.flushSave(), {
			kind: "canvas",
			projectId: y.projectId,
			canvasId: S.value.canvasId,
			nodeId: t,
			path: e,
			previousUrl: n.data?.outputs?.video?.value?.url || ""
		};
	};
	T.set(y.directory, C);
	let D = u({ render: () => a(i, {
		ref: S,
		initialCanvasId: y.canvasId,
		active: x.value,
		settingsVisible: !1
	}) });
	D.provide("canvasOverlayTarget", l), D.provide("studioPositionNodeTools", v.bind(void 0, l)), D.provide("studioAddToContent", async (e) => {
		let t = S.value?.canvasId;
		if (!t || !y.onAddToContent) throw Error("画布尚未连接，请稍后再试。");
		await S.value.flushSave(), await y.onAddToContent({
			canvasId: t,
			nodeId: e
		});
	}), D.provide("studioAddToDraft", async (e) => {
		let t = S.value?.canvasId;
		if (!t || !y.onAddToDraft) throw Error("画布尚未连接，请稍后再试。");
		await S.value.flushSave(), await y.onAddToDraft({
			canvasId: t,
			nodeId: e
		});
	}), D.provide("studioMeasureWeb", async (e, t) => {
		let { webViewport: n } = await import("./web-viewport-tryGH7ui.js");
		return n({ html: e }, t);
	}), D.provide("studioWebPreview", e), D.provide("studioWebViewportPicker", r), D.provide("studioArtworkToolbar", n), D.provide("studioArtworkContext", {
		projectId: y.projectId,
		connectionId: y.connectionId,
		canvasId: () => S.value?.canvasId,
		focusNode: (e, t) => S.value?.focusDocumentNode(y.directory, e, t, !1),
		flush: () => S.value?.flushSave()
	});
	let O = d();
	D.use(O);
	let k = f(O);
	k.project = {
		directory: y.directory,
		name: "创作项目",
		lastOpenedAt: Date.now()
	}, await h();
	let A = !1, j = o(() => S.value?.canvasId, (e) => {
		e && !A && (A = !0, y.onVisible?.());
	}, { flush: "post" });
	D.mount(l);
	try {
		await s(), y.canvasId && await S.value?.activateCanvas(y.canvasId);
	} catch (e) {
		throw j(), D.unmount(), E === y && (E = void 0), e;
	}
	let M = () => ({
		directory: y.directory,
		canvasId: S.value?.canvasId || "",
		ready: !!S.value?.canvasReady,
		active: x.value,
		panel: "canvas"
	}), N, P = o(() => [
		S.value?.canvasId,
		S.value?.canvasReady,
		x.value
	], () => y.onState?.(M()), { flush: "post" }), F = window.setInterval(() => y.onState?.(M()), 9e4), I = (e) => {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		let t = e.target?.closest?.(".contentCard, .groupNode");
		if (!t) return;
		let n = t.getBoundingClientRect();
		t.style.setProperty("--spot-x", `${e.clientX - n.left}px`), t.style.setProperty("--spot-y", `${e.clientY - n.top}px`);
	};
	return l.addEventListener("pointermove", I, { passive: !0 }), {
		state: M,
		async openTask(e, t, n) {
			let r = S.value;
			if (!r) throw Error("画布尚未就绪。");
			r.canvasId !== e && (await r.flushSave(), await r.activateCanvas(e, n)), n.throwIfAborted(), t && await r.focusDocumentNode(y.directory, e, t, !1);
		},
		setActive(e) {
			x.value = e, e && (E = y, m(y.projectId));
		},
		appearance(e) {
			_(l, e);
		},
		async call(e, n = {}, r, i = new AbortController().signal) {
			if (i.throwIfAborted(), r && S.value?.canvasId !== r) throw Error("CANVAS_CHANGED: 本轮绑定的画布已切换。");
			if (e === "studio:flush") return await S.value?.flushSave(), await S.value?.flushGroupEditor(), { saved: !0 };
			if (e === "studio:reload") {
				let e = S.value, t = e?.canvasId;
				if (!e || !t || r && t !== r) throw Error("CANVAS_CHANGED: 原画布尚未连接。");
				if (n.discardPending || (await e.flushGroupEditor(), await e.flushSave()), i.throwIfAborted(), S.value?.canvasId !== t) throw Error("CANVAS_CHANGED: 保存期间画布已切换。");
				return {
					reload: !0,
					canvasId: t
				};
			}
			if (!S.value?.canvasReady) for (let e = 0; e < 200 && !S.value?.canvasReady; e++) i.throwIfAborted(), await new Promise((e) => setTimeout(e, 50));
			if (r && S.value?.canvasId !== r) throw Error("CANVAS_CHANGED: 本轮绑定的画布已切换。");
			i.throwIfAborted();
			let a = S.value?.getCanvasContext();
			if (!a) throw Error("画布尚未就绪。");
			let o = S.value?.canvasId, s = () => {
				if (i.throwIfAborted(), !S.value?.canvasReady || S.value?.canvasId !== o || a.id !== o) throw Error("CANVAS_CHANGED: 当前画布已切换，原操作未继续，请回到原画布后重试。");
			};
			if (e === "studio:describe") return { tools: p.filter((e) => !Array.isArray(n.names) || n.names.includes(e.name)).map((e) => ({
				name: e.name,
				description: e.description,
				parameters: g(e.parameters, {
					io: "input",
					unrepresentable: "any"
				})
			})) };
			if (e === "studio:recover-generations") {
				let e = Array.isArray(n.nodeIds) ? new Set(n.nodeIds.map(String)) : null, t = S.value.studioRead(), r = [];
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
				return s(), await S.value?.flushSave(), {
					pending: r.some((e) => e.pendingRecovery || e.details?.pendingRecovery),
					results: r
				};
			}
			if (e === "studio:read") return await S.value?.flushSave(), s(), S.value.studioRead();
			if (e === "studio:prepare-generation") {
				await S.value?.flushSave(), s();
				let e = S.value.studioRead(), t = String(n.nodeId || ""), r = e.nodes.find((e) => e.id === t), o = r?.data?.mediaTask, c = r?.data?.model, l = !!(n.replacementTaskId && o?.taskId === n.replacementTaskId), u = l || !!(n.settledTaskId && o?.taskId === n.settledTaskId);
				u && (r.data = {
					...r.data,
					mediaTask: {
						...r.data.mediaTask,
						state: "failed"
					}
				}), w(e, t, n.source);
				let d = {
					"remote-imageGenerationNode": "node:generateImage",
					"remote-videoGenerationNode": "node:generateVideo",
					"remote-audioGenerationNode": "node:generateAudio"
				}[r.type];
				if (!d) throw Error("INVALID_NODE: 请选择媒体生成节点。");
				if (typeof n.model != "string") throw Error("MODEL_UNAVAILABLE: 请重新选择生成模型。");
				(r.data?.model !== n.model || u) && (await S.value.studioApply([{
					op: "update_node",
					nodeId: t,
					data: {
						model: n.model,
						...u ? { mediaTask: r.data.mediaTask } : {}
					}
				}], e.revision), await S.value?.flushSave(), s());
				let f = !1;
				try {
					let e = await a.call({
						name: "nodeTools",
						args: {
							nodeId: t,
							name: d,
							args: { requestId: n.requestId }
						}
					}, i);
					return await S.value?.flushSave(), f = e?.details?.status !== "failed" && !e?.isError, e;
				} finally {
					if (l && !f) {
						s();
						let e = S.value.studioRead(), r = e.nodes.find((e) => e.id === t)?.data;
						r?.model === n.model && [o.taskId, n.requestId].includes(r?.mediaTask?.taskId) && (await S.value.studioApply([{
							op: "update_node",
							nodeId: t,
							data: {
								model: c,
								mediaTask: o
							}
						}], e.revision), await S.value?.flushSave());
					}
				}
			}
			if (e === "studio:apply") {
				let e = await S.value.studioApply(n.ops, n.baseRevision);
				return await S.value?.flushSave(), {
					...e,
					graph: S.value.studioRead()
				};
			}
			if (e === "studio:checked") {
				if (!t(n.baseRevision, S.value.studioRead().revision)) throw Error("REVISION_CONFLICT: 画布已被修改，请重新读取后重算本次改动。");
				let e = await S.value.studioChecked(() => a.call({
					name: n.name,
					args: n.args || {}
				}, i), n.baseRevision);
				return i.throwIfAborted(), await S.value?.flushSave(), {
					...e,
					revision: S.value.studioRead().revision
				};
			}
			if (e === "studio:documents") {
				let e = S.value.studioRead(), t = [], r = [], i = [], a = [];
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
				return a.length && await S.value.studioApply(a, e.revision), await S.value?.flushSave(), {
					bindings: t,
					compositionBindings: r,
					webBindings: i
				};
			}
			let c = await a.call({
				name: e,
				args: n
			}, i);
			return b(e, n) ? {
				...c,
				revision: S.value.studioRead().revision
			} : c;
		},
		dispose(e = !0) {
			return N ??= (async () => {
				l.removeEventListener("pointermove", I), window.clearInterval(F), T.get(y.directory) === C && T.delete(y.directory), j(), P();
				try {
					e ? await S.value?.flushSave() : S.value?.cancelSave(), await s();
				} finally {
					try {
						D.unmount();
					} finally {
						E === y && (E = void 0);
					}
				}
			})(), N;
		}
	};
}
//#endregion
export { D as mountCanvas };
