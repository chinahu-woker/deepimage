import { c as e, l as t, o as n, s as r, t as i } from "./canvasHost-DhIbnIBd.js";
import { B as a, Ht as o, tt as s, vn as c, xn as l } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { i as u } from "./runtime-dom.esm-bundler-1XdSNyTz.js";
import { n as d, t as f } from "./workspace-D8Is8nOZ.js";
import { N as p, Y as m, o as h } from "./settings-Ci12Jcpo.js";
import "./css-CUtb0eh_.js";
import { y as g } from "./schemas-CkbhCQ-T.js";
import { t as _ } from "./appearance-Bl1pg8Gq.js";
//#region media-desk/canvas/node-tools.ts
function v(e, t, n, r, i) {
	let a = l(), s = l(), c = l({});
	return o([t, n], ([t, n], l, u) => {
		if (!t || !n) {
			a.value = void 0;
			return;
		}
		a.value = e;
		let d = 0, f = () => {
			d ||= requestAnimationFrame(v);
		}, p = new ResizeObserver(f);
		p.observe(e), p.observe(t);
		let m = e.closest(".md-workspace-canvas")?.querySelector(".md-canvas-project-bar");
		m && p.observe(m);
		let h = /* @__PURE__ */ new Set(), g = o([
			r,
			i,
			s
		], f, {
			deep: !0,
			flush: "post"
		}), _ = new MutationObserver(f);
		function v() {
			d = 0;
			let n = s.value;
			if (!e.isConnected || !t.isConnected || !n) return;
			let r = e.getBoundingClientRect(), i = t.getBoundingClientRect();
			if (!r.width || !r.height) return;
			c.value = {
				left: i.left - r.left + "px",
				top: i.top - r.top + "px",
				width: i.width + "px",
				height: i.height + "px"
			};
			let a = window.visualViewport, o = Math.max(r.left, a?.offsetLeft || 0) + 8, l = Math.min(r.right, (a?.offsetLeft || 0) + (a?.width || window.innerWidth)) - 8, u = Math.max(r.top, a?.offsetTop || 0) + 8, f = Math.min(r.bottom, (a?.offsetTop || 0) + (a?.height || window.innerHeight)) - 8, g = Array.from(e.querySelectorAll(".vue-flow__panel:is(.canvasMenuPanel,.canvasControlsPanel,.canvasMiniMap)"), (e) => ({
				box: e.getBoundingClientRect(),
				top: e.classList.contains("top"),
				bottom: e.classList.contains("bottom")
			}));
			m && g.push({
				box: m.getBoundingClientRect(),
				top: !1,
				bottom: !0
			});
			let _ = new Set(n.querySelectorAll(":scope > .floatingSlot"));
			for (let e of h) _.has(e) || (p.unobserve(e), h.delete(e));
			let v = [];
			for (let e of _) {
				h.has(e) || (h.add(e), p.observe(e)), e.style.maxWidth = Math.max(1, l - o) + "px";
				let t = e.getBoundingClientRect().width, n = Math.max(o, Math.min(i.left + (i.width - t) / 2, l - t)), r = u, a = f;
				for (let e of g) !e.box.height || e.box.right + 8 <= n || e.box.left - 8 >= n + t || (e.top && (r = Math.max(r, e.box.bottom + 8)), e.bottom && (a = Math.min(a, e.box.top - 8)));
				let s = e.classList.contains("topSlot"), c = Math.max(1, a - r - 8), d = Math.max(1, c * (_.size === 1 ? 1 : s ? .32 : .68));
				e.style.maxHeight = d + "px", e.style.setProperty("--tools-height", d + "px");
				let m = e.getBoundingClientRect().height, y = s ? i.top - m - 8 : i.bottom + 8;
				v.push({
					slot: e,
					upper: s,
					x: n,
					height: m,
					ceiling: r,
					floor: a,
					y: Math.max(r, Math.min(y, a - m))
				});
			}
			let y = v.find((e) => e.upper), b = v.find((e) => !e.upper);
			y && b && (y.y = Math.max(y.ceiling, Math.min(y.y, b.floor - b.height - 8 - y.height)), b.y = Math.max(b.y, y.y + y.height + 8));
			for (let e of v) e.slot.style.left = e.x - i.left + "px", e.slot.style.top = e.y - i.top + "px";
			n.style.visibility = "visible";
		}
		let y = o(s, (e) => {
			_.disconnect(), e && _.observe(e, {
				childList: !0,
				subtree: !0
			}), f();
		}, {
			flush: "post",
			immediate: !0
		}), b = window.visualViewport;
		window.addEventListener("resize", f), window.addEventListener("scroll", f, !0), b?.addEventListener("resize", f), b?.addEventListener("scroll", f), f(), u(() => {
			g(), y(), p.disconnect(), _.disconnect(), cancelAnimationFrame(d), window.removeEventListener("resize", f), window.removeEventListener("scroll", f, !0), b?.removeEventListener("resize", f), b?.removeEventListener("scroll", f), a.value = void 0;
		});
	}, { flush: "post" }), {
		target: a,
		element: s,
		style: c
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
var T;
async function E(l, y) {
	T = y, m(y.projectId, y.directory);
	let x = c(!0), S = c(), C = u({ render: () => a(i, {
		ref: S,
		initialCanvasId: y.canvasId,
		active: x.value,
		settingsVisible: !1
	}) });
	C.provide("canvasOverlayTarget", l), C.provide("studioPositionNodeTools", v.bind(void 0, l)), C.provide("studioMeasureWeb", async (e, t) => {
		let { webViewport: n } = await import("./web-viewport-DncnVB59.js");
		return n({ html: e }, t);
	}), C.provide("studioWebPreview", e), C.provide("studioWebViewportPicker", r), C.provide("studioArtworkToolbar", n), C.provide("studioArtworkContext", {
		projectId: y.projectId,
		connectionId: y.connectionId,
		canvasId: () => S.value?.canvasId,
		focusNode: (e, t) => S.value?.focusDocumentNode(y.directory, e, t, !1),
		flush: () => S.value?.flushSave()
	});
	let E = d();
	C.use(E);
	let D = f(E);
	D.project = {
		directory: y.directory,
		name: "创作项目",
		lastOpenedAt: Date.now()
	}, await h();
	let O = !1, k = o(() => S.value?.canvasId, (e) => {
		e && !O && (O = !0, y.onVisible?.());
	}, { flush: "post" });
	C.mount(l);
	try {
		await s(), y.canvasId && await S.value?.activateCanvas(y.canvasId);
	} catch (e) {
		throw k(), C.unmount(), T === y && (T = void 0), e;
	}
	let A = () => ({
		directory: y.directory,
		canvasId: S.value?.canvasId || "",
		ready: !!S.value?.canvasReady,
		active: x.value,
		panel: "canvas"
	}), j = o(() => [
		S.value?.canvasId,
		S.value?.canvasReady,
		x.value
	], () => y.onState?.(A()), { flush: "post" }), M = window.setInterval(() => y.onState?.(A()), 9e4), N = (e) => {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		let t = e.target?.closest?.(".contentCard, .groupNode");
		if (!t) return;
		let n = t.getBoundingClientRect();
		t.style.setProperty("--spot-x", `${e.clientX - n.left}px`), t.style.setProperty("--spot-y", `${e.clientY - n.top}px`);
	};
	return l.addEventListener("pointermove", N, { passive: !0 }), {
		state: A,
		async openTask(e, t, n) {
			let r = S.value;
			if (!r) throw Error("画布尚未就绪。");
			r.canvasId !== e && (await r.flushSave(), await r.activateCanvas(e, n)), n.throwIfAborted(), t && await r.focusDocumentNode(y.directory, e, t, !1);
		},
		setActive(e) {
			x.value = e, e && (T = y, m(y.projectId));
		},
		appearance(e) {
			_.value = e;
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
			l.dataset.theme = e.theme;
			for (let [e, r] of Object.entries(n)) if (t[r]) for (let n of [l, document.documentElement]) n.style.getPropertyValue(e) !== t[r] && n.style.setProperty(e, t[r]);
			l.style.setProperty("--el-border-radius-base", `${e.radius || 8}px`);
			for (let n of [l, document.documentElement]) {
				let r = t.active || t.hover, i = e.theme === "dark" ? "#151517aa" : "#ffffffaa";
				n.style.getPropertyValue("--el-fill-color-dark") !== r && n.style.setProperty("--el-fill-color-dark", r), n.style.getPropertyValue("--el-mask-color-extra-light") !== i && n.style.setProperty("--el-mask-color-extra-light", i);
			}
			l.style.fontFamily = e.fontFamily || "inherit", l.style.colorScheme = e.theme;
		},
		async call(e, n = {}, r, i = new AbortController().signal) {
			if (i.throwIfAborted(), e === "studio:flush") return await S.value?.flushSave(), await S.value?.flushGroupEditor(), { saved: !0 };
			if (e === "studio:reload") return n.discardPending || await S.value?.flushSave(), {
				reload: !0,
				discardPending: !!n.discardPending,
				canvasId: S.value?.canvasId
			};
			if (!S.value?.canvasReady) for (let e = 0; e < 200 && !S.value?.canvasReady; e++) i.throwIfAborted(), await new Promise((e) => setTimeout(e, 50));
			r && S.value?.canvasId !== r && await S.value?.activateCanvas(r, i), i.throwIfAborted();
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
				let e = S.value.studioRead(), t = String(n.nodeId || ""), r = e.nodes.find((e) => e.id === t), o = !!(n.settledTaskId && r?.data?.mediaTask?.taskId === n.settledTaskId);
				o && (r.data = {
					...r.data,
					mediaTask: {
						...r.data.mediaTask,
						state: "failed"
					}
				}), w(e, t, n.source);
				let c = {
					"remote-imageGenerationNode": "node:generateImage",
					"remote-videoGenerationNode": "node:generateVideo",
					"remote-audioGenerationNode": "node:generateAudio"
				}[r.type];
				if (!c) throw Error("INVALID_NODE: 请选择媒体生成节点。");
				if (typeof n.model != "string") throw Error("MODEL_UNAVAILABLE: 请重新选择生成模型。");
				(r.data?.model !== n.model || o) && (await S.value.studioApply([{
					op: "update_node",
					nodeId: t,
					data: {
						model: n.model,
						...o ? { mediaTask: r.data.mediaTask } : {}
					}
				}], e.revision), await S.value?.flushSave(), s());
				let l = await a.call({
					name: "nodeTools",
					args: {
						nodeId: t,
						name: c,
						args: { requestId: n.requestId }
					}
				}, i);
				return await S.value?.flushSave(), l;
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
		async dispose(e = !0) {
			l.removeEventListener("pointermove", N), window.clearInterval(M), k(), j();
			try {
				e ? await S.value?.flushSave() : S.value?.cancelSave();
			} finally {
				C.unmount(), T === y && (T = void 0);
			}
		}
	};
}
//#endregion
export { E as mountCanvas };
