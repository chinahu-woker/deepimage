import { $ as e, B as t, D as n, E as r, Ft as i, Ht as a, On as o, Yt as s, _ as c, b as l, bt as u, ct as d, g as f, it as ee, k as p, mt as m, o as h, qt as g, rr as _, v, vn as y, xn as te, y as b } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { w as ne } from "./runtime-dom.esm-bundler-1XdSNyTz.js";
import { f as x, i as S } from "./vue-3IWJ3Axe.js";
import { t as C } from "./css-CoqusTRR.js";
import "./css-CUtb0eh_.js";
import { c as re, g as ie, i as w, l as T } from "./css-Db6J0MvD.js";
import { r as E, t as D } from "./checkbox-BqPWZ3qi.js";
import { r as O, t as k } from "./css-Bn5Ipzhv.js";
import { i as A, r as ae, t as j } from "./css-wR02uxNQ.js";
import { t as M } from "./input-number-ge-8_DcR.js";
import { t as N } from "./message-box-CGz96cXi.js";
import { t as P } from "./css-CFMUdYTC.js";
import { a as F, m as I, o as oe, t as L } from "./segmented-C--9jua2.js";
import { t as se } from "./tag-Br_HbsG5.js";
import { c as R, u as z } from "./col-DzuIPyu_.js";
import { t as B } from "./dialog-z2-XCXnh.js";
import "./css-CSUI_5et.js";
import { t as V } from "./IconArrowRight-D44IGIvx.js";
import { t as H } from "./IconPlus-C8zihjLO.js";
import { t as U } from "./IconTrash-Wm7BZKvu.js";
import "./css-BJY_1O41.js";
import "./css-CXiajL4l.js";
import "./css-BQk4dQoO.js";
import "./css-BtfKv2Co.js";
import "./css-C5lqwMPS.js";
import "./css-BryKHUrm.js";
import "./css-DNAbeYml.js";
import "./css-bZt2m3Lx.js";
import { t as ce } from "./formCreate-L7fDS3x5.js";
import "./css-CYdxe0NI.js";
import "./css-CbK2SrM4.js";
import "./css-B_HDsXob.js";
import "./css-9d6CCgpd.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/packages/providerWeb/modelEditorDialog.vue?vue&type=script&setup=true&lang.ts
var W = { class: "dialogContent" }, G = { class: "videoModes" }, K = { class: "mappingEditor" }, q = { class: "mappingHeader" }, J = { class: "rowIndex" }, Y = { class: "modelOptions" }, le = /*#__PURE__*/ x(/* @__PURE__ */ p({
	__name: "modelEditorDialog",
	props: /*@__PURE__*/ e({
		model: {},
		models: {}
	}, {
		modelValue: {
			type: Boolean,
			default: !1
		},
		modelModifiers: {}
	}),
	emits: /*@__PURE__*/ e(["confirmed"], ["update:modelValue"]),
	setup(e, { emit: t }) {
		let s = i(e, "modelValue"), d = t, f = [
			{
				value: "image",
				get label() {
					return S("图片");
				}
			},
			{
				value: "video",
				get label() {
					return S("视频");
				}
			},
			{
				value: "audio",
				get label() {
					return S("音频");
				}
			}
		], ee = [
			{
				value: "text",
				get label() {
					return S("文生图");
				}
			},
			{
				value: "singleImage",
				get label() {
					return S("单图参考");
				}
			},
			{
				value: "multiReference",
				get label() {
					return S("多图参考");
				}
			}
		], p = [
			{
				value: "singleImage",
				get label() {
					return S("单图参考");
				}
			},
			{
				value: "startEndRequired",
				get label() {
					return S("首尾帧必填");
				}
			},
			{
				value: "endFrameOptional",
				get label() {
					return S("尾帧可选");
				}
			},
			{
				value: "startFrameOptional",
				get label() {
					return S("首帧可选");
				}
			},
			{
				value: "text",
				get label() {
					return S("文生视频");
				}
			},
			{
				value: "multiReference",
				get label() {
					return S("混合参考");
				}
			}
		], te = [
			{
				value: "videoReference",
				get label() {
					return S("视频参考");
				}
			},
			{
				value: "imageReference",
				get label() {
					return S("图片参考");
				}
			},
			{
				value: "audioReference",
				get label() {
					return S("音频参考");
				}
			}
		], x = y(F()), C = y("{}"), A = y(""), ae = {}, j = F(), N;
		function F() {
			return {
				id: "",
				label: "",
				type: "image",
				imageMode: [],
				videoMode: [],
				mixedMode: [],
				mixedModeCount: {
					videoReference: 1,
					imageReference: 1,
					audioReference: 1
				},
				audio: "optional",
				durationResolutionMap: [{
					duration: [],
					resolution: []
				}]
			};
		}
		a(s, (t) => {
			if (!t) return;
			x.value = F(), A.value = "", ae = JSON.parse(JSON.stringify(e.model ?? {}));
			let { id: n, label: r, type: i, ...a } = ae;
			if (Object.assign(x.value, {
				id: n ?? "",
				label: r ?? "",
				type: i ?? "image"
			}), x.value.type === "image" || x.value.type === "video") {
				let e = x.value.type === "image" ? ee : p.filter((e) => e.value !== "multiReference"), t = x.value.type === "image" ? x.value.imageMode : x.value.videoMode, n = [];
				for (let r of Array.isArray(a.mode) ? a.mode : []) {
					if (e.some((e) => e.value === r)) {
						t.push(r);
						continue;
					}
					let i = Array.isArray(r) ? r.map((e) => String(e).match(/^(videoReference|imageReference|audioReference):([1-9]\d*)$/)) : [];
					if (x.value.type === "video" && !x.value.mixedMode.length && i.length && i.every((e) => e && Number.isSafeInteger(Number(e[2]))) && new Set(i.map((e) => e?.[1])).size === i.length) {
						for (let e of i) x.value.mixedMode.push(e[1]), x.value.mixedModeCount[e[1]] = Number(e[2]);
						t.push("multiReference");
					} else n.push(r);
				}
				n.length ? a.mode = n : delete a.mode;
			}
			x.value.type === "video" && (x.value.audio = typeof a.audio == "boolean" ? a.audio : "optional", Array.isArray(a.durationResolutionMap) && a.durationResolutionMap.length && (x.value.durationResolutionMap = a.durationResolutionMap.map((e) => ({
				duration: Array.isArray(e?.duration) ? e.duration.map(String) : [],
				resolution: Array.isArray(e?.resolution) ? e.resolution.map(String) : []
			}))), delete a.audio, delete a.durationResolutionMap), C.value = JSON.stringify(a, null, 2), j = JSON.parse(JSON.stringify(x.value)), N = a.mode;
		}, { immediate: !0 });
		function oe() {
			A.value = "";
			try {
				let t = x.value.id.trim(), n = x.value.label.trim();
				if (!n || !t) throw Error(S("请填写显示名称和模型 ID"));
				if (e.models.some((n) => n !== e.model && n.id.trim() === t)) throw Error(S("模型 ID 已存在：{0}", { 0: t }));
				let r;
				try {
					r = JSON.parse(C.value);
				} catch {
					throw Error(S("更多配置不是有效的 JSON"));
				}
				if (!r || typeof r != "object" || Array.isArray(r)) throw Error(S("更多配置必须是 JSON 对象"));
				if ([
					"id",
					"label",
					"type",
					...x.value.type === "video" ? ["audio", "durationResolutionMap"] : []
				].some((e) => e in r)) throw Error(S("已有表单项请直接在上方编辑"));
				let i = {
					...r,
					id: t,
					label: n,
					type: x.value.type
				}, a = !e.model || i.type !== e.model.type, o = (...e) => a || e.some((e) => JSON.stringify(x.value[e]) !== JSON.stringify(j[e])), c = i.type === "image" ? ["mode"] : i.type === "video" ? [
					"mode",
					"audio",
					"durationResolutionMap"
				] : [];
				if (!a) for (let e of c) e in ae && (i[e] = ae[e]);
				let l = o(i.type === "image" ? "imageMode" : "videoMode", "mixedMode", "mixedModeCount") || JSON.stringify(r.mode) !== JSON.stringify(N);
				if ((i.type === "image" || i.type === "video") && l) {
					if (r.mode !== void 0 && !Array.isArray(r.mode)) throw Error(S("更多配置中的 mode 必须是数组"));
					let e = i.type === "image" ? [...x.value.imageMode] : x.value.videoMode.filter((e) => e !== "multiReference");
					if (i.type === "video" && x.value.videoMode.includes("multiReference")) {
						if (!x.value.mixedMode.length) throw Error(S("请选择混合参考的媒体类型"));
						e.push(x.value.mixedMode.map((e) => {
							let t = x.value.mixedModeCount[e];
							if (!Number.isSafeInteger(t) || !t || t < 1) throw Error(S("参考数量必须是正整数"));
							return `${e}:${t}`;
						}));
					}
					if (e.push(...r.mode ?? []), !e.length) throw Error(S("请至少选择一种生成模式"));
					i.mode = e;
				}
				if (i.type === "video" && o("audio") && (i.audio = x.value.audio), i.type === "video" && o("durationResolutionMap")) {
					if (!x.value.durationResolutionMap.length) throw Error(S("请至少添加一组时长与分辨率"));
					i.durationResolutionMap = x.value.durationResolutionMap.map((e, t) => {
						let n = e.duration.map(Number), r = e.resolution.map((e) => e.trim());
						if (!n.length || n.some((e) => !Number.isFinite(e) || e <= 0)) throw Error(S("第 {0} 组时长必须是正数", { 0: t + 1 }));
						if (!r.length || r.some((e) => !e)) throw Error(S("请填写第 {0} 组分辨率", { 0: t + 1 }));
						return {
							duration: n,
							resolution: r
						};
					});
				}
				d("confirmed", i), s.value = !1;
			} catch (e) {
				A.value = e instanceof Error ? e.message : S("模型配置无效");
			}
		}
		return (t, i) => (m(), v(o(B), {
			modelValue: s.value,
			"onUpdate:modelValue": i[11] ||= (e) => s.value = e,
			title: e.model ? o(S)("编辑模型") : o(S)("添加模型"),
			width: "min(640px, calc(100vw - 32px))",
			alignCenter: "",
			appendToBody: "",
			destroyOnClose: "",
			closeOnClickModal: !1
		}, {
			footer: g(() => [n(o(P), { onClick: i[10] ||= (e) => s.value = !1 }, {
				default: g(() => [r(_(o(S)("取消")), 1)]),
				_: 1
			}), n(o(P), {
				type: "primary",
				onClick: oe
			}, {
				default: g(() => [r(_(o(S)("确定")), 1)]),
				_: 1
			})]),
			default: g(() => [c("div", W, [n(o(re), {
				labelPosition: "top",
				onSubmit: i[9] ||= ne(() => {}, ["prevent"])
			}, {
				default: g(() => [
					n(o(T), {
						label: o(S)("显示名称"),
						required: ""
					}, {
						default: g(() => [n(o(w), {
							modelValue: x.value.label,
							"onUpdate:modelValue": i[0] ||= (e) => x.value.label = e,
							clearable: "",
							"aria-label": o(S)("模型显示名称")
						}, null, 8, ["modelValue", "aria-label"])]),
						_: 1
					}, 8, ["label"]),
					n(o(T), {
						label: o(S)("模型 ID"),
						required: ""
					}, {
						default: g(() => [n(o(w), {
							modelValue: x.value.id,
							"onUpdate:modelValue": i[1] ||= (e) => x.value.id = e,
							clearable: "",
							"aria-label": o(S)("模型 ID")
						}, null, 8, ["modelValue", "aria-label"])]),
						_: 1
					}, 8, ["label"]),
					n(o(T), { label: o(S)("模型类型") }, {
						default: g(() => [n(o(O), {
							modelValue: x.value.type,
							"onUpdate:modelValue": i[2] ||= (e) => x.value.type = e,
							"aria-label": o(S)("模型类型")
						}, {
							default: g(() => [e.model?.type === "text" ? (m(), v(o(k), {
								key: 0,
								value: "text",
								label: o(S)("文本（旧配置）"),
								disabled: ""
							}, null, 8, ["label"])) : b("v-if", !0), (m(), l(h, null, u(f, (e) => n(o(k), {
								key: e.value,
								value: e.value,
								label: e.label
							}, null, 8, ["value", "label"])), 64))]),
							_: 1
						}, 8, ["modelValue", "aria-label"])]),
						_: 1
					}, 8, ["label"]),
					x.value.type === "image" ? (m(), v(o(T), {
						key: 0,
						label: o(S)("图片生成模式"),
						required: ""
					}, {
						default: g(() => [n(o(E), {
							modelValue: x.value.imageMode,
							"onUpdate:modelValue": i[3] ||= (e) => x.value.imageMode = e
						}, {
							default: g(() => [(m(), l(h, null, u(ee, (e) => n(o(D), {
								key: e.value,
								value: e.value
							}, {
								default: g(() => [r(_(e.label), 1)]),
								_: 2
							}, 1032, ["value"])), 64))]),
							_: 1
						}, 8, ["modelValue"])]),
						_: 1
					}, 8, ["label"])) : b("v-if", !0),
					x.value.type === "video" ? (m(), l(h, { key: 1 }, [
						n(o(T), {
							label: o(S)("视频生成模式"),
							required: ""
						}, {
							default: g(() => [c("div", G, [n(o(E), {
								modelValue: x.value.videoMode,
								"onUpdate:modelValue": i[4] ||= (e) => x.value.videoMode = e
							}, {
								default: g(() => [(m(), l(h, null, u(p, (e) => n(o(D), {
									key: e.value,
									value: e.value
								}, {
									default: g(() => [r(_(e.label), 1)]),
									_: 2
								}, 1032, ["value"])), 64))]),
								_: 1
							}, 8, ["modelValue"]), x.value.videoMode.includes("multiReference") ? (m(), v(o(E), {
								key: 0,
								modelValue: x.value.mixedMode,
								"onUpdate:modelValue": i[5] ||= (e) => x.value.mixedMode = e,
								class: "referenceModes"
							}, {
								default: g(() => [(m(), l(h, null, u(te, (e) => c("div", {
									key: e.value,
									class: "referenceItem"
								}, [n(o(D), { value: e.value }, {
									default: g(() => [r(_(e.label), 1)]),
									_: 2
								}, 1032, ["value"]), x.value.mixedMode.includes(e.value) ? (m(), v(o(M), {
									key: 0,
									modelValue: x.value.mixedModeCount[e.value],
									"onUpdate:modelValue": (t) => x.value.mixedModeCount[e.value] = t,
									min: 1,
									step: 1,
									precision: 0,
									controlsPosition: "right",
									size: "small",
									"aria-label": o(S)("{0}数量", { 0: e.label })
								}, null, 8, [
									"modelValue",
									"onUpdate:modelValue",
									"aria-label"
								])) : b("v-if", !0)])), 64))]),
								_: 1
							}, 8, ["modelValue"])) : b("v-if", !0)])]),
							_: 1
						}, 8, ["label"]),
						n(o(T), { label: o(S)("音频输出") }, {
							default: g(() => [n(o(z), {
								modelValue: x.value.audio,
								"onUpdate:modelValue": i[6] ||= (e) => x.value.audio = e
							}, {
								default: g(() => [
									n(o(R), { value: "optional" }, {
										default: g(() => [r(_(o(S)("可选音频")), 1)]),
										_: 1
									}),
									n(o(R), { value: !0 }, {
										default: g(() => [r(_(o(S)("始终输出音频")), 1)]),
										_: 1
									}),
									n(o(R), { value: !1 }, {
										default: g(() => [r(_(o(S)("无音频")), 1)]),
										_: 1
									})
								]),
								_: 1
							}, 8, ["modelValue"])]),
							_: 1
						}, 8, ["label"]),
						n(o(T), {
							label: o(S)("时长与分辨率"),
							required: ""
						}, {
							default: g(() => [c("div", K, [
								c("div", q, [c("span", null, _(o(S)("时长（秒）")), 1), c("span", null, _(o(S)("分辨率")), 1)]),
								(m(!0), l(h, null, u(x.value.durationResolutionMap, (e, t) => (m(), l("div", {
									key: t,
									class: "mappingRow"
								}, [
									c("span", J, _(t + 1), 1),
									n(o(I), {
										modelValue: e.duration,
										"onUpdate:modelValue": (t) => e.duration = t,
										placeholder: o(S)("输入后按回车"),
										"aria-label": o(S)("第 {0} 组时长", { 0: t + 1 })
									}, null, 8, [
										"modelValue",
										"onUpdate:modelValue",
										"placeholder",
										"aria-label"
									]),
									n(o(V), {
										size: 16,
										"aria-hidden": "true"
									}),
									n(o(I), {
										modelValue: e.resolution,
										"onUpdate:modelValue": (t) => e.resolution = t,
										placeholder: o(S)("输入后按回车"),
										"aria-label": o(S)("第 {0} 组分辨率", { 0: t + 1 })
									}, null, 8, [
										"modelValue",
										"onUpdate:modelValue",
										"placeholder",
										"aria-label"
									]),
									n(o(P), {
										text: "",
										type: "danger",
										icon: o(U),
										disabled: x.value.durationResolutionMap.length === 1,
										"aria-label": o(S)("删除第 {0} 组时长与分辨率", { 0: t + 1 }),
										onClick: (e) => x.value.durationResolutionMap.splice(t, 1)
									}, null, 8, [
										"icon",
										"disabled",
										"aria-label",
										"onClick"
									])
								]))), 128)),
								n(o(P), {
									class: "addMapping",
									icon: o(H),
									onClick: i[7] ||= (e) => x.value.durationResolutionMap.push({
										duration: [],
										resolution: []
									})
								}, {
									default: g(() => [r(_(o(S)("添加时长与分辨率")), 1)]),
									_: 1
								}, 8, ["icon"])
							])]),
							_: 1
						}, 8, ["label"])
					], 64)) : b("v-if", !0),
					c("details", Y, [c("summary", null, _(o(S)("更多配置（JSON）")), 1), n(o(w), {
						modelValue: C.value,
						"onUpdate:modelValue": i[8] ||= (e) => C.value = e,
						type: "textarea",
						dir: "ltr",
						rows: 6,
						resize: "vertical",
						"aria-label": o(S)("模型的更多配置")
					}, null, 8, ["modelValue", "aria-label"])])
				]),
				_: 1
			})]), A.value ? (m(), v(o(ie), {
				key: 0,
				class: "formError",
				title: A.value,
				type: "error",
				closable: !1,
				showIcon: ""
			}, null, 8, ["title"])) : b("v-if", !0)]),
			_: 1
		}, 8, ["modelValue", "title"]));
	}
}), [["__scopeId", "data-v-06a37b71"]]), ue = "const rules = [\n  {\n    type: \"input\",\n    field: \"apiKey\" as const,\n    title: \"API Key\",\n    value: \"\",\n    props: { type: \"password\", showPassword: true, autocomplete: \"off\" },\n  },\n];\n\nexport default {\n  id: \"deepSeek\" as const,\n  label: \"DeepSeek\",\n  icon: \"data:image/svg+xml;base64,PHN2ZyBoZWlnaHQ9IjFlbSIgc3R5bGU9ImZsZXg6bm9uZTtsaW5lLWhlaWdodDoxIiB2aWV3Qm94PSIwIDAgMjQgMjQiIHdpZHRoPSIxZW0iIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkRlZXBTZWVrPC90aXRsZT48cGF0aCBkPSJNMjMuNzQ4IDQuNDgyYy0uMjU0LS4xMjQtLjM2NC4xMTMtLjUxMi4yMzQtLjA1MS4wMzktLjA5NC4wOS0uMTM3LjEzNi0uMzcyLjM5Ny0uODA2LjY1Ny0xLjM3My42MjYtLjgyOS0uMDQ2LTEuNTM3LjIxNC0yLjE2My44NDgtLjEzMy0uNzgyLS41NzUtMS4yNDgtMS4yNDctMS41NDgtLjM1Mi0uMTU2LS43MDgtLjMxMS0uOTU1LS42NS0uMTcyLS4yNDEtLjIxOS0uNTEtLjMwNS0uNzc0LS4wNTUtLjE2LS4xMS0uMzIzLS4yOTMtLjM1LS4yLS4wMzEtLjI3OC4xMzYtLjM1Ni4yNzYtLjMxMy41NzItLjQzNCAxLjIwMi0uNDIyIDEuODQuMDI3IDEuNDM2LjYzMyAyLjU4IDEuODM4IDMuMzkzLjEzNy4wOTMuMTcyLjE4Ny4xMjkuMzIzLS4wODIuMjgtLjE4LjU1Mi0uMjY2LjgzMy0uMDU1LjE3OS0uMTM3LjIxNy0uMzI5LjE0YTUuNTI2IDUuNTI2IDAgMDEtMS43MzYtMS4xOGMtLjg1Ny0uODI4LTEuNjMxLTEuNzQyLTIuNTk3LTIuNDU4YTExLjM2NSAxMS4zNjUgMCAwMC0uNjg5LS40NzFjLS45ODUtLjk1Ny4xMy0xLjc0My4zODgtMS44MzYuMjctLjA5OC4wOTMtLjQzMi0uNzc5LS40MjgtLjg3Mi4wMDQtMS42Ny4yOTUtMi42ODcuNjg0YTMuMDU1IDMuMDU1IDAgMDEtLjQ2NS4xMzcgOS41OTcgOS41OTcgMCAwMC0yLjg4My0uMTAyYy0xLjg4NS4yMS0zLjM5IDEuMTAyLTQuNDk3IDIuNjIzQy4wODIgOC42MDYtLjIzMSAxMC42ODQuMTUyIDEyLjg1Yy40MDMgMi4yODQgMS41NjkgNC4xNzUgMy4zNiA1LjY1MyAxLjg1OCAxLjUzMyAzLjk5NyAyLjI4NCA2LjQzOCAyLjE0IDEuNDgyLS4wODUgMy4xMzMtLjI4NCA0Ljk5NC0xLjg2LjQ3LjIzNC45NjIuMzI3IDEuNzguMzk3LjYzLjA1OSAxLjIzNi0uMDMgMS43MDUtLjEyOC43MzUtLjE1Ni42ODQtLjgzNy40MTktLjk2MS0yLjE1NS0xLjAwNC0xLjY4Mi0uNTk1LTIuMTEzLS45MjYgMS4wOTYtMS4yOTYgMi43NDYtMi42NDIgMy4zOTItNy4wMDMuMDUtLjM0Ny4wMDctLjU2NSAwLS44NDUtLjAwNC0uMTcuMDM1LS4yMzcuMjMtLjI1NmE0LjE3MyA0LjE3MyAwIDAwMS41NDUtLjQ3NWMxLjM5Ni0uNzYzIDEuOTYtMi4wMTUgMi4wOTMtMy41MTcuMDItLjIzLS4wMDQtLjQ2Ny0uMjQ3LS41ODh6TTExLjU4MSAxOGMtMi4wODktMS42NDItMy4xMDItMi4xODMtMy41Mi0yLjE2LS4zOTIuMDI0LS4zMjEuNDcxLS4yMzUuNzYzLjA5LjI4OC4yMDcuNDg2LjM3MS43MzkuMTE0LjE2Ny4xOTIuNDE2LS4xMTMuNjAzLS42NzMuNDE2LTEuODQyLS4xNC0xLjg5Ny0uMTY3LTEuMzYxLS44MDItMi41LTEuODYtMy4zMDEtMy4zMDctLjc3NC0xLjM5My0xLjIyNC0yLjg4Ny0xLjI5OC00LjQ4Mi0uMDItLjM4Ni4wOTMtLjUyMi40NzctLjU5MmE0LjY5NiA0LjY5NiAwIDAxMS41MjktLjAzOWMyLjEzMi4zMTIgMy45NDYgMS4yNjUgNS40NjggMi43NzQuODY4Ljg2IDEuNTI1IDEuODg3IDIuMjAyIDIuODkxLjcyIDEuMDY2IDEuNDk0IDIuMDgyIDIuNDggMi45MTQuMzQ4LjI5Mi42MjUuNTE0Ljg5MS42NzctLjgwMi4wOS0yLjE0LjExLTMuMDU0LS42MTR6bTEtNi40NGEuMzA2LjMwNiAwIDAxLjQxNS0uMjg3LjMwMi4zMDIgMCAwMS4yLjI4OC4zMDYuMzA2IDAgMDEtLjMxLjMwNy4zMDMuMzAzIDAgMDEtLjMwNC0uMzA4em0zLjExIDEuNTk2Yy0uMi4wODEtLjM5OS4xNTEtLjU5LjE2YTEuMjQ1IDEuMjQ1IDAgMDEtLjc5OC0uMjU0Yy0uMjc0LS4yMy0uNDctLjM1OC0uNTUyLS43NThhMS43MyAxLjczIDAgMDEuMDE2LS41ODhjLjA3LS4zMjctLjAwOC0uNTM3LS4yMzktLjcyNy0uMTg3LS4xNTYtLjQyNi0uMTk5LS42ODgtLjE5OWEuNTU5LjU1OSAwIDAxLS4yNTQtLjA3OGMtLjExLS4wNTQtLjItLjE5LS4xMTQtLjM1OC4wMjgtLjA1NC4xNi0uMTg2LjE5Mi0uMjEuMzU2LS4yMDIuNzY3LS4xMzYgMS4xNDYuMDE2LjM1Mi4xNDQuNjE4LjQwOCAxLjAwMS43ODIuMzkxLjQ1MS40NjIuNTc2LjY4NS45MTQuMTc2LjI2NS4zMzYuNTM3LjQ0NS44NDguMDY3LjE5NS0uMDE5LjM1NC0uMjUuNDUyeiIgZmlsbD0iIzRENkJGRSI+PC9wYXRoPjwvc3ZnPg==\",\n  version: \"2.0.0\",\n  apiUrl: \"https://api.deepseek.com\",\n  protocol: \"openai-completions\",\n  readme: \"DeepSeek 提供的模型列表\",\n  rules,\n  models: [],\n} satisfies ProviderDefinition<typeof rules>;\n", de = "const rules = [\n  {\n    type: \"input\",\n    field: \"apiKey\" as const,\n    title: \"API Key\",\n    value: \"\",\n    props: { type: \"password\", showPassword: true, autocomplete: \"off\" },\n  },\n  {\n    type: \"input\",\n    field: \"isOverseas\" as const,\n    title: \"请求地区\",\n    value: \"1\",\n    props: { placeholder: \"1 为国内，2 为海外\" },\n  },\n] as const;\n\nconst version = \"2.0.2\";\n\ntype MediaTaskData = {\n  kind: \"media\";\n  mediaType: \"image\" | \"video\";\n  taskId: string;\n  model: string;\n  region: string;\n  deadline: number;\n};\n\ntype ReviewTaskData = {\n  kind: \"review\";\n  mediaType: \"video\";\n  taskId: string;\n  model: string;\n  region: string;\n  deadline: number;\n  body: ProviderTaskData;\n  imageUrls: string[];\n  reviewedUrls: string[];\n};\n\nfunction object(value: unknown): Record<string, unknown> {\n  if (!value || typeof value !== \"object\" || Array.isArray(value)) throw new Error(\"APIMart 响应格式错误\");\n  return value as Record<string, unknown>;\n}\n\nfunction mediaUrl(input: MediaInput) {\n  if (input.type === \"url\") return input.url;\n  const data = input.type === \"binary\" ? Buffer.from(input.data).toString(\"base64\") : input.data;\n  return data.startsWith(\"data:\") ? data : `data:${input.mimeType};base64,${data}`;\n}\n\ntype ReferencedVideoRequest = VideoRequest & {\n  referenceOrder?: ({ type: \"image\" | \"video\" | \"audio\"; index: number } | { type: \"firstFrame\" | \"lastFrame\" | \"text\" })[];\n};\n\nfunction videoPrompt(request: ReferencedVideoRequest, mode: VideoMode) {\n  const model = request.model.toLowerCase();\n  const isFrames = mode === \"startEndRequired\" || mode === \"endFrameOptional\" || mode === \"startFrameOptional\";\n  return request.prompt.replace(/\\{\\{ref (\\d+)\\}\\}/g, (marker, number: string) => {\n    const reference = request.referenceOrder?.[Number(number) - 1];\n    if (!reference) throw new Error(`引用标记 ${marker} 缺少素材映射，请更新视频节点或提供 referenceOrder`);\n    if (reference.type === \"text\") return `参考 ${Number(number)}`;\n    if (!model.includes(\"seedance\") && !model.includes(\"doubao\") && !model.startsWith(\"wan3.\") && !model.startsWith(\"minimax-h3\")) {\n      throw new Error(`当前模型尚不支持转换引用标记 ${marker}，请按供应商协议编写提示词`);\n    }\n    if (reference.type === \"firstFrame\" || reference.type === \"lastFrame\") {\n      if (!isFrames || !request[reference.type]) throw new Error(`引用标记 ${marker} 对应的首尾帧未提交`);\n      return reference.type === \"firstFrame\" ? \"首帧\" : \"尾帧\";\n    }\n    if (!(\"index\" in reference)) throw new Error(`引用标记 ${marker} 的素材类型无效`);\n    const media = { image: request.images, video: request.videos, audio: request.audios };\n    const frameImage = reference.type === \"image\" && isFrames && !request.firstFrame && !request.lastFrame;\n    const included = Array.isArray(mode) || (reference.type === \"image\" && mode === \"singleImage\") || (frameImage && reference.index < 2);\n    if (!included || !Number.isSafeInteger(reference.index) || reference.index < 0 || !media[reference.type]?.[reference.index]) {\n      throw new Error(`引用标记 ${marker} 对应的素材未提交，请重新选择引用`);\n    }\n    if (frameImage) return reference.index === 0 ? \"首帧\" : \"尾帧\";\n    // APIMart 与 MiniMax H3 API 示例均按媒体类型计数：视频与音频同传时仍引用 Audio 1。\n    const labels = model.startsWith(\"minimax-h3\") ? { image: \"Image \", video: \"Video \", audio: \"Audio \" }\n      : model.startsWith(\"wan3.\") ? { image: \"图\", video: \"视频\", audio: \"音频\" }\n      : model.includes(\"seedance-2.5\") ? { image: \"@图片\", video: \"@视频\", audio: \"@音频\" }\n      : { image: \"图片\", video: \"视频\", audio: \"音频\" };\n    return `${labels[reference.type]}${reference.index + 1}`;\n  });\n}\n\nfunction getBaseUrl(isOverseas: string | undefined) {\n  return isOverseas === \"2\" ? \"https://api.apimart.ai/v1\" : \"https://api.apib.ai/v1\";\n}\n\nfunction wait(signal: AbortSignal, ms: number) {\n  signal.throwIfAborted();\n  return new Promise<void>((resolve, reject) => {\n    const abort = () => {\n      clearTimeout(timer);\n      reject(signal.reason);\n    };\n    const timer = setTimeout(() => {\n      signal.removeEventListener(\"abort\", abort);\n      resolve();\n    }, ms);\n    signal.addEventListener(\"abort\", abort, { once: true });\n  });\n}\n\n/** 上传图片素材换取平台可访问的 URL；已是 URL 的输入直接透传，无需重新上传。 */\nasync function uploadImage(context: ProviderContext, apiKey: string, baseUrl: string, input: MediaInput, signal: AbortSignal): Promise<string> {\n  if (input.type === \"url\") return input.url;\n  const bytes = input.type === \"binary\" ? input.data : Buffer.from(input.data, \"base64\");\n  const ext = input.mimeType.split(\"/\")[1] || \"png\";\n  const boundary = `----toonflow${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`;\n  const body = new Blob([\n    `--${boundary}\\r\\nContent-Disposition: form-data; name=\"file\"; filename=\"upload.${ext}\"\\r\\nContent-Type: ${input.mimeType}\\r\\n\\r\\n`,\n    new Uint8Array(bytes),\n    `\\r\\n--${boundary}--\\r\\n`,\n  ]);\n  const response = await context.tool.fetch(`${baseUrl}/uploads/images`, {\n    method: \"POST\",\n    headers: { Authorization: `Bearer ${apiKey}`, \"Content-Type\": `multipart/form-data; boundary=${boundary}` },\n    body,\n    signal,\n  });\n  if (!response.ok) throw new Error(`图片上传失败：HTTP ${response.status}`);\n  const result = object(await response.json());\n  if (typeof result.url !== \"string\" || !result.url) throw new Error(\"图片上传未返回地址\");\n  return result.url;\n}\n\n/** Seedance 私有素材需先提交审核，通过后才能作为参考素材使用。 */\nasync function reviewSeedanceAsset(context: ProviderContext, apiKey: string, baseUrl: string, url: string, signal: AbortSignal, data: ReviewTaskData): Promise<string> {\n  if (url.startsWith(\"asset://\")) return url;\n  await context.saveTaskData?.({ ...data, kind: \"submitting\", taskId: \"\" });\n  const submitResponse = await context.tool.fetch(`${baseUrl}/seedance2/private-avatar`, {\n    method: \"POST\",\n    headers: { Authorization: `Bearer ${apiKey}`, \"Content-Type\": \"application/json\" },\n    body: JSON.stringify({\n      group: { name: `toonflow-seedance-group-${Date.now()}`, description: \"ToonFlow自动创建的Seedance素材组\" },\n      project_name: \"default\",\n      asset_type: \"Image\",\n      assets: [{ url, name: `image_${Date.now()}` }],\n    }),\n    signal,\n  });\n  if (!submitResponse.ok) throw new Error(`Seedance资产提交失败：HTTP ${submitResponse.status}`);\n  const submitResult = object(await submitResponse.json());\n  const taskId = object(submitResult.data).id;\n  if (!taskId) throw new Error(\"Seedance资产提交未返回任务ID\");\n  await context.saveTaskData?.({ ...data, taskId: String(taskId) });\n  return pollSeedanceAsset(context, apiKey, baseUrl, String(taskId), signal);\n}\n\nasync function pollSeedanceAsset(context: ProviderContext, apiKey: string, baseUrl: string, taskId: string, signal: AbortSignal): Promise<string> {\n  while (true) {\n    const queryResponse = await context.tool.fetch(`${baseUrl}/tasks/${encodeURIComponent(taskId)}`, {\n      headers: { Authorization: `Bearer ${apiKey}`, \"Content-Type\": \"application/json\" },\n      signal,\n    });\n    if (!queryResponse.ok) throw new Error(`审核状态查询失败：HTTP ${queryResponse.status}`);\n    const queryData = object(await queryResponse.json());\n    const taskData = object(queryData.data);\n    const status = taskData.status;\n    if (status === \"failed\") throw Object.assign(new Error(context.tool.errorMessage(taskData) || \"素材审核失败\"), { code: \"MEDIA_TASK_FAILED\" });\n    if (status === \"completed\") {\n      const result = object(taskData.result ?? {});\n      const usableAssets = Array.isArray(result.usable_assets) ? result.usable_assets : [{ asset_url: result.asset_url }];\n      if (usableAssets.length !== 1 || Array.isArray(result.failed_assets) && result.failed_assets.length) throw new Error(\"素材审核未返回唯一通过的素材，已停止生成\");\n      const asset = object(usableAssets[0]);\n      if (typeof asset.asset_url !== \"string\" || !asset.asset_url.startsWith(\"asset://\") || asset.asset_url.length <= 8\n        || asset.status !== undefined && asset.status !== \"Active\") throw new Error(\"素材审核未返回有效素材地址，已停止生成\");\n      return asset.asset_url;\n    }\n    await wait(signal, 3000);\n  }\n}\n\nasync function pollTaskResult<T>(context: ProviderContext, baseUrl: string, apiKey: string, taskId: string, signal: AbortSignal, extract: (data: Record<string, unknown>) => T): Promise<T> {\n  while (true) {\n    const response = await context.tool.fetch(`${baseUrl}/tasks/${encodeURIComponent(taskId)}`, {\n      headers: { Authorization: `Bearer ${apiKey}`, \"Content-Type\": \"application/json\" },\n      signal,\n    });\n    if (!response.ok) throw new Error(`轮询失败：HTTP ${response.status}`);\n    const result = object(await response.json());\n    const data = object(result.data ?? {});\n    const status = String(result.status ?? data.status ?? \"\").toLowerCase();\n    if (status === \"completed\" || status === \"success\") return extract(data);\n    if (status === \"failed\" || status === \"failure\") {\n      const error = (data.error as { message?: unknown } | undefined)?.message;\n      throw Object.assign(new Error(context.tool.errorMessage?.(result) || (typeof error === \"string\" ? error : \"生成失败\")), { code: \"MEDIA_TASK_FAILED\" });\n    }\n    await wait(signal, 3000);\n  }\n}\n\nasync function waitForMedia(context: ProviderContext, apiKey: string, data: MediaTaskData, signal: AbortSignal): Promise<MediaAsset[]> {\n  const url = await pollTaskResult(context, getBaseUrl(data.region), apiKey, data.taskId, signal, (taskData) => {\n    const result = object(taskData.result ?? {});\n    const items = result[data.mediaType === \"image\" ? \"images\" : \"videos\"];\n    const item = Array.isArray(items) ? object(items[0]) : undefined;\n    const url = item && Array.isArray(item.url) ? item.url[0] : undefined;\n    if (typeof url !== \"string\" || !url) throw new Error(\"未返回生成结果\");\n    return url;\n  });\n  return [{ mediaType: data.mediaType, type: \"url\", url }];\n}\n\nasync function submitVideo(context: ProviderContext, apiKey: string, body: ProviderTaskData, data: Omit<MediaTaskData, \"taskId\">, signal: AbortSignal): Promise<MediaAsset[]> {\n  // ACT: 后续阶段提交前记录不确定状态；响应丢失时不能重新提交收费任务。\n  await context.saveTaskData?.({ ...data, kind: \"submitting\" });\n  const response = await context.tool.fetch(`${getBaseUrl(data.region)}/videos/generations`, {\n    method: \"POST\",\n    headers: { Authorization: `Bearer ${apiKey}`, \"Content-Type\": \"application/json\" },\n    body: JSON.stringify(body),\n    signal,\n  });\n  if (!response.ok) throw new Error(`请求失败：HTTP ${response.status}`);\n  const result = object(await response.json());\n  const taskId = Array.isArray(result.data) ? object(result.data[0]).task_id : undefined;\n  if (!taskId) throw new Error(\"未返回任务ID\");\n  const task = { ...data, taskId: String(taskId) };\n  await context.saveTaskData?.(task);\n  return waitForMedia(context, apiKey, task, signal);\n}\n\nasync function finishVideoReviews(context: ProviderContext, apiKey: string, data: ReviewTaskData, signal: AbortSignal): Promise<MediaAsset[]> {\n  const reviewedUrls = [...data.reviewedUrls];\n  const baseUrl = getBaseUrl(data.region);\n  if (data.taskId) reviewedUrls.push(await pollSeedanceAsset(context, apiKey, baseUrl, data.taskId, signal));\n  while (reviewedUrls.length < data.imageUrls.length) {\n    const url = data.imageUrls[reviewedUrls.length]!;\n    reviewedUrls.push(await reviewSeedanceAsset(context, apiKey, baseUrl, url, signal, { ...data, taskId: \"\", reviewedUrls: [...reviewedUrls] }));\n  }\n  const body = { ...data.body, image_with_roles: reviewedUrls.map((url) => ({ role: \"reference_image\", url })) };\n  return submitVideo(context, apiKey, body, { kind: \"media\", mediaType: \"video\", model: data.model, region: data.region, deadline: data.deadline }, signal);\n}\n\nexport default {\n  id: \"apiMart\",\n  label: \"APIMart\",\n  icon: \"data:image/webp;base64,UklGRpQIAABXRUJQVlA4IIgIAACwJwCdASqAACoAPlEijUSjoiETXmaEOAUEsgBKAGutq3iBQiPzTvD/Mj+vX+j6z/oAf6/+q9YB6AHlyeyH/cv+N6QGYgdrH978I/Av409k/285zPLXmJ/H/tD9m/Iv80Pfv/ReAPsm/evyM9UX9x/Ir8wORqAB+O/zT+5/cV6Ff9V6AfS/+q/kB8Hf5b/evx89WTw+/oH+g9gn+O/0P/Jf4b9yf8B8Lf+R/kfy89qf5r/e/+Z/if3V+gv+Sf0b/P/3n9wv8R///rA9cP7nexn+vTR+V4OmkraZVMq5rIhIUyL2X07MSQBo+77QWRAIoVuHp/rzzwVv0zxYBFUwCERO7ihCswGefZTUQk1uVz58g++V7wHi/q2OLiXSESFir9Ns4PsSkjZJjX+tS+DpX5EfIDndDCHoZEKnskgIYKvzWkVjBIB0AAD+//DpEgr946RjeeKhsBTbm0cK0+NH/QxHB2BOq8dNEWOxNDH27ESEVFq42KWZ8KsQYtDS6d0PlPi74wG5Tz0cQZG3s3+uwP4PjbvcJ+bUYQDl5oO7/m3sFmhyj60ot+mUqaiMfn5Eq0oL/dD+PhLfyn4P+Y9QYbF/SptV3NncCl1LNuv7EpVd5R5GRikocNFGXTsds9uJ6RjmI91hAankvUh6q3112LZa2t7ilWKXCED0/PwROsZeoAndRaE+wkRsaXn25mTu6N8WOFd9yKaliSC9r/5jPuny9rD99ARWv7C5YYCSbwABND/9DgydWAqWTFlQPb9YheIAU6TwDurTBhDf0w05ueiJdHdMegIL6gTYSYO/X++YQfptKdV3FUUX+0NGlvv9vYBVMfeg3bZ/z0/+GvHxFL8jOeK8Sq4vDpTE9srgTNuEkL4k3pUJYA14OGRw/w7C2YjFz4BZecMQkSFXBn2VQDO0FQXhv/TmBDWgWjQU/rQArt/65C3NkVHAKR9mQUeny/rZrrzAyeoygeZc0S0JuehUiDQsY7ZyZPJtmtQYx5OMkE5voM+pooSERiYI3CD8FUTp3lT13WOcCgKGLwcNY+MU6PCI0PTBTNRbCsfU7VRhGoUn/7Ksa8I4fQA+w/inxoCfqquzjVkKzPlmSiiQNVsSnMKIBXDTn7nX9oqBRx9SF/sJo3YgVub5xAxqToew6JM/IYtsKG6mio/UyzS7sAlLngq2doKgqkXJ9JBAyQfZ1xgbI93CKbcboL3/rwWcRXDie/xFC40T7aDE1rAVHA5bGHeIlcSXYT2WW6xfpip9BIXWy7az8osDqzgmj3SV4doHwAQHKj8O5KG7pfR0YgDYS5zMJj+NGIZnV+PDrJ6janubAUEIaGAVT65mKgGgFGYDP/BarzKEenv5/ogonjELwr6LWt/dWfLydm+OAYEUdHlqpM2XCaPa82tnbxWrs7TkQxeE1Eciq/swH0G8JCGzXavBjMh0c2V5DpflmpirEGvvPyQQMbAdg2s3MqigKwe7LXXYsEfx17fW09QcracoD9Y1HwrtLq7I3E8JsB+tZUvpwAQ187DHAMJP/Q/doEDMqIChCDSuCA7bcw9joOhuH/yZtzRi8sQ9mf/+aXNyvsvigYw1rmQXGAphJFpjU/HKasP5Q79t1MkuxzX/7T3xDeCSNWQKXI02yzykruC/FWff8x39jPtc0UYiZH76pdnh6uOl2GfvlsFiJT2yDWOCvAj0ahuXcEU83R0cbIhqtE/ZnBxwibpO7koSSwek6pxOvAYsbm5oLwiKCzf1ffO/HampxCIcx1+Nhbfh5mIjlNsBN5xf9ZcJrhZdK3Um5aEudcNzwnlfkXsN2YT7egYLYXdPFxaIFqMgDR3C8Klj7DazJKcelr5Ylv7Lx4JhBKwjoUO3S1mjOysnY9SOBociMYiuLt49CbfdC0z7yg8RURt0v/8u6+Mr0MEDUdrE++TeUI/ErRJeYktXiOD3fRyVAlca7lr/9RCagXSaWNwfqGp6GbRs+hlHYt1ZPFyindbEDTnUjVRBJ0Wxfy6WBfyKSVay9+1pn+5v3xFjwh/jLj4jSUpQc7vfS3KGkWv6e5pmSn1Hk3QajK6vCrOYTjjFl/Ig5FtTlTFZgRM/oKPtc8H/+41dgHwLtq6ZmhevGf39cx8l69HvKKwoc+79jncnKcter+yzfpIWEAxJAw5ZrMX9iFjQ0LMRZwxadLAv5WpmryrwV0IDXVy8YqIkmDp5VPVTDVZ7e2d6BG8lG9wcUFMyDJEkC6GcSlN8unLypUWQxsI1sPyojBiZIx3/pwbJqpupg+kMEt4445IuOlPhwOr235tObJQLMZsoIYa9DIEg9up+PG3u3Apy67CzMzmCfw5wHOBqPrMMb/xnbWh0k84af83vq/8kEJQrljsP1OG65JbMYUpfwN9c74TFdRhTKEhc9WQFuSHKIYQespNSEf+OYVTwGxH8OZjGrYflIhcjVpBY4Cu116RM91fKH4PAaFsl/6ubhWrASJvtNugxJ/eKxHtxcI5ajhf3+T5BcQvEAwc9ozPUF/Ug/D7J3O12xpMtRAD0YIJ15VGOMKI1KyC1y8GNbpsV7zD/oeMAYhshQXbjAuYUOKYnPFO4sI5wAJfpKl2cz5VtagsTgRtBOqV/qcBRtUiqNO671c4D3BQi0qz62jiJDDjvsVo0g9azjkvWgqr2Zn8as3NgnlCB4g7w9zHKeGoZSAhBU1MtOyBsB3X+pEsM/AA6PCJubW9tCSWEhohtp7ANFo7d2qgDsxnq5+aAjAn2Sh9XAMqoQvMViNsHkh2qXo5yCFFeqz/u6/D+rVunoloisT7Axl/0IBPyW15Ae8AAoMUO8Om+kns6i59lP8IJ0L6RzsM5gU6FnP8Dgz/1/hTQ8+IMuP2s6mEa+LlQT6supq0cUSyxEbG5WZm0ZRh1Hg8Gx+Hn12n15EYGpbwvAAA=\",\n  version,\n  readme: `## APIMart\n<svg aria-label=\"APIMart\" role=\"img\" viewBox=\"480 470 1100 1100\" xmlns=\"http://www.w3.org/2000/svg\" style=\"flex-shrink: 0; color: currentColor; width: 1.2rem; height: 1.2rem; display: inline-block; vertical-align: middle; margin-right: 6px;\"><path d=\"M 508 528 L 509 1514 L 586 1514 L 588 1512 L 587 610 L 589 607 L 670 607 L 1022 1009 L 1027 1007 L 1388 607 L 1467 607 L 1469 609 L 1470 738 L 1469 1513 L 1551 1513 L 1551 528 L 1350 528 L 1026 901 L 841 687 L 707 528 Z\" fill=\"currentColor\"></path><path d=\"M 627 646 L 626 1513 L 699 1513 L 700 785 L 1008 1131 L 1025 1147 L 1359 781 L 1360 1513 L 1434 1514 L 1435 646 L 1394 647 L 1240 821 L 1024 1059 L 1009 1045 L 789 795 L 661 646 Z\" fill=\"currentColor\"></path><path d=\"M 732 872 L 732 1513 L 802 1514 L 805 1512 L 805 1052 L 808 1053 L 888 1145 L 1024 1293 L 1250 1047 L 1250 1513 L 1322 1514 L 1324 1512 L 1323 872 L 1304 890 L 1026 1196 L 1021 1195 Z\" fill=\"currentColor\"></path></svg>APIMart是专注AI图片/视频生成的低价API平台，GPT-Image-2低至$0.006/张，1美元可出图160+张。图片、视频一套异步API通吃，提交任务拿ID、回调取结果，跑批万张不超时、换模型不改代码。\n\n🔗 通过此 [注册链接](https://go.apimart.ai/gh-toonflow-app) 注册即可开用。`,\n  rules,\n  models: [\n    {\n      id: \"seedance-2.5\",\n      label: \"Seedance-2.5\",\n      type: \"video\",\n      mode: [\"text\", \"startFrameOptional\", [\"imageReference:9\", \"videoReference:3\", \"audioReference:3\"]],\n      audio: \"optional\",\n      durationResolutionMap: [\n        { duration: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30], resolution: [\"480p\", \"720p\"] },\n      ],\n    },\n    {\n      id: \"seedance-2.0\",\n      label: \"Seedance-2.0\",\n      type: \"video\",\n      mode: [\"text\", \"startFrameOptional\", [\"imageReference:9\", \"videoReference:3\", \"audioReference:3\"]],\n      audio: \"optional\",\n      durationResolutionMap: [{ duration: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], resolution: [\"480p\", \"720p\", \"1080p\"] }],\n    },\n    {\n      id: \"seedance-2.0-fast\",\n      label: \"Seedance 2.0 fast\",\n      type: \"video\",\n      mode: [\"text\", \"startFrameOptional\", [\"imageReference:9\", \"videoReference:3\", \"audioReference:3\"]],\n      audio: \"optional\",\n      durationResolutionMap: [{ duration: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], resolution: [\"480p\", \"720p\"] }],\n    },\n    {\n      id: \"seedance-2.0-mini\",\n      label: \"Seedance 2.0 mini\",\n      type: \"video\",\n      mode: [\"text\", \"startFrameOptional\", [\"imageReference:9\", \"videoReference:3\", \"audioReference:3\"]],\n      audio: \"optional\",\n      durationResolutionMap: [{ duration: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], resolution: [\"480p\", \"720p\"] }],\n    },\n    {\n      id: \"wan3.0-video\",\n      label: \"Wan3.0\",\n      type: \"video\",\n      mode: [\"text\", \"startFrameOptional\", [\"imageReference:10\", \"videoReference:5\", \"audioReference:5\"]],\n      audio: true,\n      durationResolutionMap: [\n        { duration: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30], resolution: [\"480P\", \"720P\", \"1080p\"] },\n      ],\n    },\n    {\n      id: \"MiniMax-H3\",\n      label: \"MiniMax-H3\",\n      type: \"video\",\n      mode: [\"text\", \"startFrameOptional\", [\"imageReference:9\", \"videoReference:3\", \"audioReference:3\"]],\n      audio: \"optional\",\n      durationResolutionMap: [{ duration: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], resolution: [\"768P\", \"2K\"] }],\n    },\n    { id: \"seedream-5-0-lite\", label: \"Doubao Seedream 5.0 Lite\", type: \"image\", mode: [\"text\", \"singleImage\", \"multiReference\"] },\n    { id: \"seedream-5-0-pro\", label: \"Doubao Seedream 5.0 Pro\", type: \"image\", mode: [\"text\", \"singleImage\", \"multiReference\"] },\n    { id: \"gpt-image-2\", label: \"gpt-image-2\", type: \"image\", mode: [\"text\", \"singleImage\", \"multiReference\"] },\n    { id: \"gemini-3-pro-image-preview\", label: \"Nano banana Pro\", type: \"image\", mode: [\"text\", \"singleImage\", \"multiReference\"] },\n    { id: \"gemini-3.1-flash-image-preview\", label: \"Nano banana2\", type: \"image\", mode: [\"text\", \"singleImage\", \"multiReference\"] },\n  ] satisfies ProviderModel[],\n  async processMedia(request: ImageRequest | VideoRequest | AudioRequest) {\n    const isSeedanceVideo = /^(?:doubao-)?seedance-2[.-]/i.test(request.model);\n    const adjust = async (input: MediaInput, label: string) => {\n      if (isSeedanceVideo && input.type === \"url\" && /^asset:\\/\\/[^/?#\\s]+$/.test(input.url)) return input;\n      const info = await this.tool.media.inspectImage(input);\n      if (info.height >= 300 && info.height <= 6000) return input;\n      const height = Math.min(6000, Math.max(300, info.height));\n      const width = Math.max(1, Math.round(info.width * height / info.height));\n      return this.tool.media.resizeImage(input, {\n        width,\n        height,\n        format: info.format === \"jpeg\" ? \"jpeg\" : info.format === \"webp\" ? \"webp\" : \"png\",\n        quality: 92,\n      });\n    };\n    const media = request as ImageRequest & VideoRequest & AudioRequest;\n    const images = media.images ? await Promise.all(media.images.map((input, index) => adjust(input, `参考图 ${index + 1}`))) : undefined;\n    const mask = media.mask ? await adjust(media.mask, \"蒙版\") : undefined;\n    const firstFrame = media.firstFrame ? await adjust(media.firstFrame, \"首帧\") : undefined;\n    const lastFrame = media.lastFrame ? await adjust(media.lastFrame, \"尾帧\") : undefined;\n    return { ...request, ...(images ? { images } : {}), ...(mask ? { mask } : {}), ...(firstFrame ? { firstFrame } : {}), ...(lastFrame ? { lastFrame } : {}) };\n  },\n  async generateImage(request: ImageRequest): Promise<MediaAsset[]> {\n    const apiKey = this.config.apiKey?.trim();\n    if (!apiKey) throw new Error(\"请填写 API Key\");\n    const baseUrl = getBaseUrl(this.config.isOverseas);\n    const lowerName = request.model.toLowerCase();\n    // ACT: 单次生成最多等待 10 分钟。\n    const deadline = Date.now() + 10 * 60_000;\n    const signal = AbortSignal.any([AbortSignal.timeout(10 * 60_000), ...(this.signal ? [this.signal] : [])]);\n\n    const imageUrls: string[] = [];\n    for (const image of request.images ?? []) imageUrls.push(await uploadImage(this, apiKey, baseUrl, image, signal));\n\n    let size = (request.size ?? \"2K\").toUpperCase();\n    if (lowerName.includes(\"seedream-5-0-lite\") && size === \"1K\") size = \"2K\";\n    else if (lowerName.includes(\"seedream-5-0-pro\")) {\n      if (size === \"4K\") size = \"2K\";\n      else if (size === \"2K\") size = \"1.5K\";\n    }\n\n    const response = await this.tool.fetch(`${baseUrl}/images/generations`, {\n      method: \"POST\",\n      headers: { Authorization: `Bearer ${apiKey}`, \"Content-Type\": \"application/json\" },\n      body: JSON.stringify({\n        model: request.model,\n        prompt: request.prompt,\n        resolution: size,\n        size: request.ratio,\n        n: 1,\n        ...(imageUrls.length ? { image_urls: imageUrls } : {}),\n      }),\n      signal,\n    });\n    if (!response.ok) throw new Error(`请求失败：HTTP ${response.status}`);\n    const data = object(await response.json());\n    const taskId = Array.isArray(data.data) ? object(data.data[0]).task_id : undefined;\n    if (!taskId) throw new Error(\"未返回任务ID\");\n    const task: MediaTaskData = { kind: \"media\", mediaType: \"image\", taskId: String(taskId), model: request.model, region: String(this.config.isOverseas) === \"2\" ? \"2\" : \"1\", deadline };\n    await this.saveTaskData?.(task);\n    return waitForMedia(this, apiKey, task, signal);\n  },\n  async generateVideo(request: ReferencedVideoRequest): Promise<MediaAsset[]> {\n    const apiKey = this.config.apiKey?.trim();\n    if (!apiKey) throw new Error(\"请填写 API Key\");\n    const baseUrl = getBaseUrl(this.config.isOverseas);\n    const lowerName = request.model.toLowerCase();\n    const mode = request.mode ?? (request.firstFrame || request.lastFrame ? \"startFrameOptional\"\n      : request.videos?.length || request.audios?.length ? [] : request.images?.length ? \"singleImage\" : \"text\");\n    const prompt = videoPrompt(request, mode);\n    if (Array.isArray(mode) && (lowerName.includes(\"doubao\") || lowerName.includes(\"seedance\")) && (request.images?.length ?? 0) > 20) {\n      throw new Error(`单次最多提交20个素材，当前提交了${request.images!.length}个`);\n    }\n    // ACT: 单次生成最多等待 30 分钟。\n    const deadline = Date.now() + 30 * 60_000;\n    const signal = AbortSignal.any([AbortSignal.timeout(30 * 60_000), ...(this.signal ? [this.signal] : [])]);\n\n    const imageUrls: string[] = [];\n    for (const image of request.images ?? []) imageUrls.push(await uploadImage(this, apiKey, baseUrl, image, signal));\n    const videoUrls = (request.videos ?? []).map(mediaUrl);\n    const audioUrls = (request.audios ?? []).map(mediaUrl);\n    const frames = [\n      ...(request.firstFrame ? [{ url: await uploadImage(this, apiKey, baseUrl, request.firstFrame, signal), role: \"first_frame\" }] : []),\n      ...(request.lastFrame ? [{ url: await uploadImage(this, apiKey, baseUrl, request.lastFrame, signal), role: \"last_frame\" }] : []),\n    ];\n    const isFrames = mode === \"startEndRequired\" || mode === \"endFrameOptional\" || mode === \"startFrameOptional\";\n    const frameImages = frames.length ? frames : imageUrls.map((url, index) => ({ url, role: index === 0 ? \"first_frame\" : \"last_frame\" }));\n\n    const body: Record<string, unknown> = {\n      model: request.model,\n      prompt,\n      duration: request.duration,\n      resolution: request.resolution,\n      size: request.ratio,\n    };\n\n    if (lowerName.includes(\"wan\")) {\n      if (isFrames && frameImages.length) {\n        body.image_with_roles = frameImages.map(({ url, role }) => ({ role, url }));\n      } else if (Array.isArray(mode)) {\n        body.generation_type = \"reference\";\n        if (imageUrls.length) body.image_urls = imageUrls;\n        if (videoUrls.length) body.video_urls = videoUrls;\n        if (audioUrls.length) body.audio_urls = audioUrls;\n      } else if (mode === \"singleImage\" && imageUrls.length) {\n        body.generation_type = \"reference\";\n        body.image_urls = imageUrls;\n      }\n    } else if (lowerName.includes(\"doubao\") || lowerName.includes(\"seedance\")) {\n      if (typeof request.generateAudio === \"boolean\") body.generate_audio = request.generateAudio;\n      if (Array.isArray(mode)) {\n        if (imageUrls.length) {\n          body.image_with_roles = imageUrls.map((url) => ({ role: \"reference_image\", url }));\n        }\n        if (videoUrls.length) body.video_urls = videoUrls;\n        if (audioUrls.length) body.audio_urls = audioUrls;\n      } else if (isFrames) {\n        body.image_with_roles = frameImages.map(({ url, role }) => ({ role, url }));\n      } else if (mode === \"singleImage\") {\n        body.image_with_roles = imageUrls.map((url) => ({ role: \"reference_image\", url }));\n      }\n    } else if (lowerName.includes(\"minimax\")) {\n      if (Array.isArray(mode)) {\n        if (imageUrls.length) body.image_with_roles = imageUrls.map((url) => ({ role: \"reference_image\", url }));\n        if (videoUrls.length) body.video_urls = videoUrls;\n        if (audioUrls.length) body.audio_urls = audioUrls;\n      } else if (isFrames) {\n        body.image_with_roles = frameImages.map(({ url, role }) => ({ role, url }));\n      } else if (mode === \"singleImage\") {\n        body.image_with_roles = imageUrls.map((url) => ({ role: \"reference_image\", url }));\n      }\n    }\n\n    const region = String(this.config.isOverseas) === \"2\" ? \"2\" : \"1\";\n    const task: Omit<MediaTaskData, \"taskId\"> = { kind: \"media\", mediaType: \"video\", model: request.model, region, deadline };\n    const savedBody = JSON.parse(JSON.stringify(body)) as ProviderTaskData;\n    if (Array.isArray(mode) && (lowerName.includes(\"doubao\") || lowerName.includes(\"seedance\")) && imageUrls.length) {\n      return finishVideoReviews(this, apiKey, { ...task, kind: \"review\", mediaType: \"video\", taskId: \"\", body: savedBody, imageUrls, reviewedUrls: [] }, signal);\n    }\n    return submitVideo(this, apiKey, savedBody, task, signal);\n  },\n  async resumeTask(data: ProviderTaskData): Promise<MediaAsset[]> {\n    if (data.kind === \"submitting\") throw new Error(\"上次提交结果未知，不能自动重新提交，请先在供应商平台确认任务\");\n    if ((data.kind !== \"media\" && data.kind !== \"review\") || (data.mediaType !== \"image\" && data.mediaType !== \"video\")\n      || typeof data.taskId !== \"string\" || !data.taskId || typeof data.model !== \"string\" || !data.model\n      || (data.region !== \"1\" && data.region !== \"2\") || typeof data.deadline !== \"number\" || !Number.isFinite(data.deadline)) {\n      throw new Error(\"APIMart 任务恢复数据无效\");\n    }\n    const apiKey = this.config.apiKey?.trim();\n    if (!apiKey) throw new Error(\"请填写 API Key\");\n    const signal = AbortSignal.any([AbortSignal.timeout((data.mediaType === \"image\" ? 10 : 30) * 60_000), ...(this.signal ? [this.signal] : [])]);\n    if (data.kind === \"media\") return waitForMedia(this, apiKey, data as MediaTaskData, signal);\n    if (data.mediaType !== \"video\" || !data.body || typeof data.body !== \"object\" || Array.isArray(data.body)\n      || data.body.model !== data.model || !Array.isArray(data.imageUrls) || !data.imageUrls.length || !data.imageUrls.every(url => typeof url === \"string\" && !!url)\n      || !Array.isArray(data.reviewedUrls) || !data.reviewedUrls.every(url => typeof url === \"string\" && url.startsWith(\"asset://\"))\n      || data.reviewedUrls.length >= data.imageUrls.length) {\n      throw new Error(\"APIMart 素材审核恢复数据无效\");\n    }\n    return finishVideoReviews(this, apiKey, data as ReviewTaskData, signal);\n  },\n  async updateVendor(): Promise<string> {\n    const apiKey = this.config.apiKey?.trim();\n    if (!apiKey) throw new Error(\"请填写 API Key\");\n    const baseUrl = getBaseUrl(this.config.isOverseas);\n    const response = await this.tool.fetch(`${baseUrl}/vendor/downloadVendor`, {\n      headers: { Authorization: `Bearer ${apiKey}`, \"Content-Type\": \"application/json\" },\n      signal: this.signal,\n    });\n    if (!response.ok) throw new Error(`请求失败：HTTP ${response.status}`);\n    const { data } = object(await response.json());\n    if (typeof data !== \"string\") throw new Error(\"未返回更新内容\");\n    return data;\n  },\n} satisfies ProviderDefinition<typeof rules>;\n", fe = "const rules = [\n  {\n    type: \"input\",\n    field: \"apiKey\" as const,\n    title: \"API Key\",\n    value: \"\",\n    props: { type: \"password\", showPassword: true, autocomplete: \"off\" },\n  },\n  {\n    type: \"input\",\n    field: \"baseUrl\" as const,\n    title: \"请求地址\",\n    value: \"https://metaso.cn/api/minimax\",\n    props: { placeholder: \"https://metaso.cn/api/minimax\" },\n  },\n] as const;\n\nconst version = \"2.0.2\";\n\ntype ReferencedVideoRequest = VideoRequest & {\n  referenceOrder?: ({ type: \"image\" | \"video\" | \"audio\"; index: number } | { type: \"firstFrame\" | \"lastFrame\" | \"text\" })[];\n};\n\nfunction videoPrompt(request: ReferencedVideoRequest, mode: VideoMode) {\n  const isFrames = mode === \"startEndRequired\" || mode === \"endFrameOptional\" || mode === \"startFrameOptional\";\n  return request.prompt.replace(/\\{\\{ref (\\d+)\\}\\}/g, (marker, number: string) => {\n    const reference = request.referenceOrder?.[Number(number) - 1];\n    if (!reference) throw new Error(`引用标记 ${marker} 缺少素材映射，请更新视频节点或提供 referenceOrder`);\n    if (reference.type === \"text\") return `参考 ${Number(number)}`;\n    if (reference.type === \"firstFrame\" || reference.type === \"lastFrame\") {\n      if (!isFrames || !request[reference.type]) throw new Error(`引用标记 ${marker} 对应的首尾帧未提交`);\n      return reference.type === \"firstFrame\" ? \"首帧\" : \"尾帧\";\n    }\n    if (!(\"index\" in reference)) throw new Error(`引用标记 ${marker} 的素材类型无效`);\n    const media = { image: request.images, video: request.videos, audio: request.audios };\n    const included = Array.isArray(mode) || (mode === \"singleImage\" && reference.type === \"image\");\n    if (!included || !Number.isSafeInteger(reference.index) || reference.index < 0 || !media[reference.type]?.[reference.index]) {\n      throw new Error(`引用标记 ${marker} 对应的素材未提交，请重新选择引用`);\n    }\n    // 秘塔官方编辑器按媒体类型分别编号：https://metaso.cn/minimax-h3\n    const labels = { image: \"图片\", video: \"视频\", audio: \"音频\" };\n    return `${labels[reference.type]}${reference.index + 1}`;\n  });\n}\n\nfunction mediaUrl(input: MediaInput) {\n  if (input.type === \"url\") return input.url;\n  const data = input.type === \"binary\" ? Buffer.from(input.data).toString(\"base64\") : input.data;\n  return data.startsWith(\"data:\") ? data : `data:${input.mimeType};base64,${data}`;\n}\n\nfunction wait(signal: AbortSignal, ms: number) {\n  signal.throwIfAborted();\n  return new Promise<void>((resolve, reject) => {\n    const abort = () => {\n      clearTimeout(timer);\n      reject(signal.reason);\n    };\n    const timer = setTimeout(() => {\n      signal.removeEventListener(\"abort\", abort);\n      resolve();\n    }, ms);\n    signal.addEventListener(\"abort\", abort, { once: true });\n  });\n}\n\nasync function pollVideo(context: ProviderContext, baseUrl: string, apiKey: string, taskId: string, signal: AbortSignal): Promise<string> {\n  while (true) {\n    const response = await context.tool.fetch(`${baseUrl}/v2/query/video_generation/${encodeURIComponent(taskId)}`, {\n      headers: { Authorization: `Bearer ${apiKey}` },\n      signal,\n    });\n    if (!response.ok) throw new Error(`查询任务失败：HTTP ${response.status}`);\n    const data = await response.json() as { task?: { status?: string; content?: { url?: string } } };\n    const status = data?.task?.status;\n    if (status === \"succeeded\") {\n      const url = data.task?.content?.url;\n      if (!url) throw new Error(\"视频生成成功但未返回视频地址\");\n      return url;\n    }\n    if (status === \"failed\") throw Object.assign(new Error(context.tool.errorMessage?.(data) || \"视频生成失败\"), { code: \"MEDIA_TASK_FAILED\" });\n    await wait(signal, 5000);\n  }\n}\n\nexport default {\n  id: \"metaso\",\n  label: \"秘塔版MiniMax（支持30秒）\",\n  icon: \"data:image/svg+xml;base64,PCEtLSBTb3VyY2U6IGh0dHBzOi8vbWV0YXNvLmNuLyAtLT4NCjxzdmcgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB3aWR0aD0iNDkiIGhlaWdodD0iMzAiIGZpbGw9Im5vbmUiIHZpZXdCb3g9IjAgMCA0OSAzMCI+PHBhdGggZmlsbD0idXJsKCNwYWludDBfbGluZWFyXzE1NjVfMjYyNSkiIGQ9Ik0xNS44NDYgMTMuOTFhMS43NCAxLjc0IDAgMCAxIDMuMDA4IDBsOC4yMzMgMTQuMjAzYzEuMTUzIDEuOTkgMy44NjcgMi41MzQgNS43MjIuOTk1IDEuNDQ4LTEuMTk4IDEuNjUxLTMuMzQ3LjcyNC00Ljk3NUwyMC41OTUgMS44OTgiPjwvcGF0aD48cGF0aCBmaWxsPSIjMTc1Q0QzIiBkPSJtNDguMTIyIDI0LjMxNC03Ljk0LTEzLjczYy0xLjA0LTEuODEtMy4zNy0yLjQyLTUuMTc5LTEuMzhzLTIuNDIgMy4zNy0xLjM4IDUuMThsNy45NCAxMy43M2MxLjA0IDEuODA5IDMuMzcgMi40MiA1LjE3OSAxLjM3OXMyLjQyLTMuMzcgMS4zOC01LjE4TTM1LjExNiAxLjg5OWMtMS4wNC0xLjgxLTMuMzctMi40Mi01LjE4LTEuMzhzLTIuNDIgMy4zNy0xLjM4IDUuMTggMy4zNyAyLjQyIDUuMTggMS4zOGMxLjgxLTEuMDY0IDIuNDQzLTMuMzcgMS4zOC01LjE4TTE5LjIxNi41MmEzIDMgMCAwIDAtLjM2Mi0uMTgyIDMuNzUgMy43NSAwIDAgMC00LjYxNCAxLjI0NGwtLjAyMy4wMjNjLS4wMjMuMDQ1LS4wNDUuMDY4LS4wNjguMTEzcy0uMDY4LjExMy0uMDkuMTU4TDEuMTY2IDI0LjExYTQgNCAwIDAgMC0uNDk3IDEuNDAydi4wOTFhMi44IDIuOCAwIDAgMC0uMDY4LjU4OGMtLjAyMyAxLjA4Ni40MDcgMi4xNzEgMS4yODkgMi44OTUuNzI0LjYxIDEuNTYuODgyIDIuMzk4LjkwNWguMTM1YzEuMjkgMCAyLjU1Ni0uNjc5IDMuMjU3LTEuODc4bDguMzAxLTE0LjQwNyA0LjYzNy04LjAzQTMuNzggMy43OCAwIDAgMCAxOS4yMTYuNTIiPjwvcGF0aD48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9InBhaW50MF9saW5lYXJfMTU2NV8yNjI1IiB4MT0iMTUuODQ1IiB4Mj0iMzQuMDk1IiB5MT0iMTUuOTQ1IiB5Mj0iMTUuOTQ1IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHN0b3Agb2Zmc2V0PSIwLjE0NCIgc3RvcC1jb2xvcj0iIzE5NDE4NSI+PC9zdG9wPjxzdG9wIG9mZnNldD0iMC4yMTgiIHN0b3AtY29sb3I9IiMxODQ5QTkiPjwvc3RvcD48c3RvcCBvZmZzZXQ9IjAuMzc1IiBzdG9wLWNvbG9yPSIjMTc1Q0QzIj48L3N0b3A+PHN0b3Agb2Zmc2V0PSIwLjU3OSIgc3RvcC1jb2xvcj0iIzE3NUNEMyI+PC9zdG9wPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzE3NUNEMyI+PC9zdG9wPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjwvc3ZnPg0K\",\n  version,\n  readme: `秘塔科技提供高性价比的 MiniMax H3 视频生成服务：768P 仅 0.09 元/秒，2K 仅 0.15 元/秒。支持原生 2K、音画同步，API 兼容 OpenAI 协议，同时支持 ComfyUI、无限画布，无需自行部署 GPU。\n \\n 👉 点击 [前往平台](https://metaso.cn/minimax-h3/?s=toon) 获取密钥`,\n  rules,\n  models: [\n    {\n      id: \"MiniMax-H3\",\n      label: \"MiniMax-H3\",\n      type: \"video\",\n      mode: [\"text\", \"startFrameOptional\", [\"imageReference:9\", \"videoReference:3\", \"audioReference:3\"]],\n      audio: \"optional\",\n      durationResolutionMap: [{ duration: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30], resolution: [\"768P\", \"2K\"] }],\n    },\n  ] satisfies ProviderModel[],\n  async generateVideo(request: ReferencedVideoRequest): Promise<MediaAsset[]> {\n    const apiKey = this.config.apiKey?.trim();\n    if (!apiKey) throw new Error(\"请填写 API Key\");\n    const baseUrl = (this.config.baseUrl?.trim() || \"https://metaso.cn/api/minimax\").replace(/\\/$/, \"\");\n\n    const images = (request.images ?? []).map(mediaUrl);\n    const videos = (request.videos ?? []).map(mediaUrl);\n    const audios = (request.audios ?? []).map(mediaUrl);\n    const frames = [\n      ...(request.firstFrame ? [{ url: mediaUrl(request.firstFrame), role: \"first_frame\" }] : []),\n      ...(request.lastFrame ? [{ url: mediaUrl(request.lastFrame), role: \"last_frame\" }] : []),\n    ];\n    const mode =\n      request.mode ?? (frames.length ? \"startFrameOptional\" : videos.length || audios.length ? [] : images.length ? \"singleImage\" : \"text\");\n    const isFrames = mode === \"startEndRequired\" || mode === \"endFrameOptional\" || mode === \"startFrameOptional\";\n\n    const content: Record<string, unknown>[] = [{ type: \"text\", text: videoPrompt(request, mode) }];\n    if (Array.isArray(mode)) {\n      images.forEach((url) => content.push({ role: \"reference_image\", type: \"image_url\", image_url: { url } }));\n      videos.forEach((url) => content.push({ role: \"reference_video\", type: \"video_url\", video_url: { url } }));\n      audios.forEach((url) => content.push({ role: \"reference_audio\", type: \"audio_url\", audio_url: { url } }));\n    } else if (isFrames) {\n      frames.forEach(({ url, role }) => content.push({ type: \"image_url\", image_url: { url }, role }));\n    } else if (mode === \"singleImage\") {\n      images.forEach((url) => content.push({ role: \"reference_image\", type: \"image_url\", image_url: { url } }));\n    }\n\n    // ACT: 单次生成最多等待 10 分钟。\n    const deadline = Date.now() + 10 * 60_000;\n    const signal = AbortSignal.any([AbortSignal.timeout(10 * 60_000), ...(this.signal ? [this.signal] : [])]);\n    const submitResponse = await this.tool.fetch(`${baseUrl}/v2/video_generation`, {\n      method: \"POST\",\n      headers: { Authorization: `Bearer ${apiKey}`, \"Content-Type\": \"application/json\" },\n      body: JSON.stringify({ model: request.model, duration: request.duration, resolution: request.resolution, ratio: request.ratio, content }),\n      signal,\n    });\n    if (!submitResponse.ok) throw new Error(`提交任务失败：HTTP ${submitResponse.status}`);\n    const submitData = await submitResponse.json() as { task_id?: string };\n    const taskId = submitData?.task_id;\n    if (typeof taskId !== \"string\" || !taskId) throw new Error(\"提交任务未返回任务 ID\");\n    await this.saveTaskData?.({ kind: \"video\", taskId, model: request.model, baseUrlHash: String(this.tool.hash(baseUrl)), deadline });\n\n    const videoUrl = await pollVideo(this, baseUrl, apiKey, taskId, signal);\n    return [{ mediaType: \"video\", type: \"url\", url: videoUrl }];\n  },\n  async resumeTask(data: ProviderTaskData): Promise<MediaAsset[]> {\n    const baseUrl = (this.config.baseUrl?.trim() || \"https://metaso.cn/api/minimax\").replace(/\\/$/, \"\");\n    if (data.kind !== \"video\" || typeof data.taskId !== \"string\" || !data.taskId || typeof data.model !== \"string\"\n      || data.baseUrlHash !== String(this.tool.hash(baseUrl)) || typeof data.deadline !== \"number\" || !Number.isFinite(data.deadline)) {\n      throw new Error(\"视频任务恢复数据无效或请求地址已变更\");\n    }\n    const apiKey = this.config.apiKey?.trim();\n    if (!apiKey) throw new Error(\"请填写 API Key\");\n    // ACT: 重启后仍查询原任务；每次恢复重新限定等待时长，不把本地超时当成远端失败。\n    const signal = AbortSignal.any([AbortSignal.timeout(10 * 60_000), ...(this.signal ? [this.signal] : [])]);\n    const url = await pollVideo(this, baseUrl, apiKey, data.taskId, signal);\n    return [{ mediaType: \"video\", type: \"url\", url }];\n  },\n} satisfies ProviderDefinition<typeof rules>;\n", pe = "﻿/**\n * 优云智算 ModelVerse 媒体模型适配器\n *\n * 依据（开发者提供的平台文档：https://www.compshare.cn/docs/modelverse/models/quick-start 及各模型页）：\n * - 认证鉴权：请求头 Authorization: Bearer <API Key>，主地址 https://api.modelverse.cn\n * - 图片：OpenAI 生图 /v1/images/generations、OpenAI 编辑 /v1/images/edits、Gemini /v1beta/models/{id}:generateContent\n * - 视频：任务提交 /v1/tasks/submit + 状态查询 /v1/tasks/status?task_id=\n *\n * 代码按「协议」而不是按模型名分支，因此同一协议的模型以后可在界面里直接新增。\n */\n\ntype MediaType = \"image\" | \"video\" | \"audio\";\n\ntype ProviderFormRule = {\n  type: string;\n  field: string;\n  title: string;\n  value: unknown;\n  props?: Record<string, unknown>;\n};\n\ntype ProviderModel = {\n  id: string;\n  label: string;\n  type: \"text\" | \"image\" | \"video\" | \"audio\";\n  mode?: (string | string[])[];\n  audio?: \"optional\" | boolean;\n  imageSizes?: string[];\n  imageRatios?: string[];\n  durationResolutionMap?: { duration: number[]; resolution: string[] }[];\n};\n\ntype MediaInput =\n  | { type: \"url\"; url: string; mimeType?: string }\n  | { type: \"base64\"; data: string; mimeType: string }\n  | { type: \"binary\"; data: Uint8Array; mimeType: string };\n\ntype MediaAsset = MediaInput & { mediaType: MediaType };\n\ntype ImageRequest = {\n  model: string;\n  prompt: string;\n  images?: MediaInput[];\n  mask?: MediaInput;\n  n?: number;\n  ratio?: string;\n  size?: string;\n  quality?: string;\n  outputFormat?: string;\n  other?: Record<string, unknown>;\n};\n\ntype VideoRequest = {\n  model: string;\n  prompt: string;\n  referenceOrder?: ({ type: \"image\" | \"video\" | \"audio\"; index: number } | { type: \"firstFrame\" | \"lastFrame\" | \"text\" })[];\n  mode?: string | string[];\n  images?: MediaInput[];\n  videos?: MediaInput[];\n  audios?: MediaInput[];\n  firstFrame?: MediaInput;\n  lastFrame?: MediaInput;\n  duration?: number;\n  ratio?: string;\n  resolution?: string;\n  generateAudio?: boolean;\n  watermark?: boolean;\n  other?: Record<string, unknown>;\n};\n\ntype Context = {\n  config: { apiKey?: string; minimaxApiKey?: string };\n  signal?: AbortSignal;\n  saveTaskData?: (data: ProviderTaskData) => Promise<void>;\n  tool: {\n    fetch: typeof fetch;\n    errorMessage(value: unknown): string;\n    audio: {\n      convert(input: Uint8Array, options: { format: \"wav\" | \"mp3\" }): Promise<{ data: Uint8Array; mimeType: string }>;\n    };\n  };\n};\n\nconst API_BASE = \"https://api.modelverse.cn\";\n/** MiniMax H3 视频工作台（优云智算）的接口地址。 */\nconst H3_BASE = \"https://cp.compshare.cn\";\n/** MiniMax H3 任务轮询间隔（文档建议 3 秒一次）。 */\nconst H3_POLL_INTERVAL = 3000;\n/** MiniMax H3 任务总等待上限（毫秒）。 */\nconst H3_TOTAL_TIMEOUT = 1800000;\n\nconst IMAGE_RATIOS = [\"1:1\", \"3:2\", \"2:3\", \"4:3\", \"3:4\", \"4:5\", \"5:4\", \"16:9\", \"9:16\", \"21:9\"];\n\n/** 图片生成总超时（毫秒）。 */\nconst IMAGE_TIMEOUT = 300000;\n/** 视频提交请求超时（毫秒）。 */\nconst SUBMIT_TIMEOUT = 120000;\n/** 单个状态查询请求超时（毫秒）。 */\nconst STATUS_TIMEOUT = 60000;\n/** 视频任务总等待上限（毫秒）。 */\nconst VIDEO_TOTAL_TIMEOUT = 1800000;\n/** 状态轮询间隔（毫秒）。 */\nconst POLL_INTERVAL = 5000;\n\n/**\n * gpt-image-2 尺寸归一化表：界面选「比例 + 1K/2K/4K」，这里换算成平台支持的像素尺寸。\n * 换算规则：长边取该档基准（1K=1024、2K=2048、4K=3840），另一边按比例换算并对齐 16；\n * 若超过平台限制（长边 ≤ 3840、像素 655360~8294400、宽高比 ≤ 3:1），再按比例收一档。\n * 例：4K 的 1:1 收为 2880x2880，21:9 收为 3808x1632。\n */\nconst GPT_IMAGE_SIZE_MAP: Record<string, Record<string, string>> = {\n  \"1K\": {\n    \"1:1\": \"1024x1024\",\n    \"3:2\": \"1248x832\",\n    \"2:3\": \"832x1248\",\n    \"4:3\": \"1152x864\",\n    \"3:4\": \"864x1152\",\n    \"4:5\": \"896x1120\",\n    \"5:4\": \"1120x896\",\n    \"16:9\": \"1360x768\",\n    \"9:16\": \"768x1360\",\n    \"21:9\": \"1568x672\",\n  },\n  \"2K\": {\n    \"1:1\": \"2048x2048\",\n    \"3:2\": \"2496x1664\",\n    \"2:3\": \"1664x2496\",\n    \"4:3\": \"2368x1776\",\n    \"3:4\": \"1776x2368\",\n    \"4:5\": \"1856x2320\",\n    \"5:4\": \"2320x1856\",\n    \"16:9\": \"2736x1536\",\n    \"9:16\": \"1536x2736\",\n    \"21:9\": \"3136x1344\",\n  },\n  \"4K\": {\n    \"1:1\": \"2880x2880\",\n    \"3:2\": \"3504x2336\",\n    \"2:3\": \"2336x3504\",\n    \"4:3\": \"3312x2480\",\n    \"3:4\": \"2480x3312\",\n    \"4:5\": \"2560x3200\",\n    \"5:4\": \"3200x2560\",\n    \"16:9\": \"3840x2160\",\n    \"9:16\": \"2160x3840\",\n    \"21:9\": \"3808x1632\",\n  },\n};\n\n/** 保留 HTTP 状态码，便于外层给出可读文案而不暴露原始响应体。 */\nclass RequestError extends Error {\n  status: number;\n\n  constructor(status: number, message: string) {\n    super(message);\n    this.name = \"RequestError\";\n    this.status = status;\n  }\n}\n\n/** MiniMax H3 走视频工作台接口，使用单独的一份密钥。 */\nfunction isH3Model(model: string): boolean {\n  const lower = model.toLowerCase();\n  // 注意：ModelVerse 里也有 MiniMax-Hailuo 这样的模型，不能按 minimax 前缀判断\n  if (lower.indexOf(\"hailuo\") !== -1) {\n    return false;\n  }\n  return lower.indexOf(\"minimax-h3\") !== -1 || lower.indexOf(\"h3\") !== -1;\n}\n\nfunction normalizeKey(value: unknown): string {\n  if (typeof value !== \"string\") {\n    return \"\";\n  }\n  return value\n    .trim()\n    .replace(/^Bearer\\s+/i, \"\")\n    .trim();\n}\n\n/** ModelVerse 模型用的密钥。 */\nfunction requireModelVerseKey(context: Context): string {\n  const apiKey = normalizeKey(context.config.apiKey);\n  if (!apiKey) {\n    throw new Error(\"请先在供应商配置中填写 API Key\");\n  }\n  return apiKey;\n}\n\n/** MiniMax H3 用的密钥，与 ModelVerse 的 API Key 分开填写。 */\nfunction requireH3Key(context: Context): string {\n  const apiKey = normalizeKey(context.config.minimaxApiKey);\n  if (!apiKey) {\n    throw new Error(\"请先填写 MiniMax API Key（在优云智算视频工作台的 API 窗口创建，通常是 sk-ml- 开头）\");\n  }\n  return apiKey;\n}\n\nfunction authHeaders(apiKey: string): Record<string, string> {\n  return {\n    Authorization: \"Bearer \" + apiKey,\n    \"Content-Type\": \"application/json\",\n  };\n}\n\n/**\n * 合并超时与外部取消信号。宿主提供 AbortSignal，\n * 但这里不依赖 AbortSignal.any，避免不同运行时的差异。\n */\nfunction createSignal(context: Context, timeoutMs: number): AbortSignal {\n  const timeoutSignal = AbortSignal.timeout(timeoutMs);\n  const external = context.signal;\n  if (!external) {\n    return timeoutSignal;\n  }\n  const controller = new AbortController();\n  const abort = (): void => {\n    if (!controller.signal.aborted) {\n      controller.abort();\n    }\n  };\n  if (timeoutSignal.aborted || external.aborted) {\n    abort();\n    return controller.signal;\n  }\n  const onTimeout = (): void => abort();\n  const onExternal = (): void => abort();\n  timeoutSignal.addEventListener(\"abort\", onTimeout, { once: true });\n  external.addEventListener(\"abort\", onExternal, { once: true });\n  controller.signal.addEventListener(\n    \"abort\",\n    () => {\n      timeoutSignal.removeEventListener(\"abort\", onTimeout);\n      external.removeEventListener(\"abort\", onExternal);\n    },\n    { once: true },\n  );\n  return controller.signal;\n}\n\nasync function readErrorBody(response: { status: number; text(): Promise<string> }, tool: Context[\"tool\"]): Promise<RequestError> {\n  let raw = \"\";\n  try {\n    raw = await response.text();\n  } catch {\n    raw = \"\";\n  }\n  if (!raw) {\n    return new RequestError(response.status, \"请求失败，HTTP \" + response.status);\n  }\n  let parsed: unknown = undefined;\n  try {\n    parsed = JSON.parse(raw);\n  } catch {\n    parsed = undefined;\n  }\n  if (parsed && typeof parsed === \"object\") {\n    const root = parsed as Record<string, unknown>;\n    const nested = root.error && typeof root.error === \"object\" ? (root.error as Record<string, unknown>) : undefined;\n    const source = nested ?? root;\n    const code = typeof source.code === \"string\" ? source.code : \"\";\n    const detail = tool.errorMessage(source);\n    if (detail && code) {\n      return new RequestError(response.status, \"请求失败，HTTP \" + response.status + \"（\" + code + \"）：\" + detail);\n    }\n    if (detail) {\n      return new RequestError(response.status, \"请求失败，HTTP \" + response.status + \"：\" + detail);\n    }\n  }\n  return new RequestError(response.status, \"请求失败，HTTP \" + response.status + \"：\" + tool.errorMessage(raw));\n}\n\nasync function parseJsonBody(response: { json(): Promise<unknown> }): Promise<Record<string, unknown>> {\n  let payload: unknown = undefined;\n  try {\n    payload = await response.json();\n  } catch {\n    throw new Error(\"接口返回的内容不是有效 JSON，无法解析生成结果\");\n  }\n  if (!payload || typeof payload !== \"object\") {\n    throw new Error(\"接口返回结构异常，未找到生成结果\");\n  }\n  return payload as Record<string, unknown>;\n}\n\nasync function requestJson(\n  context: Context,\n  url: string,\n  init: { method: string; headers: Record<string, string>; body?: RequestInit[\"body\"]; signal: AbortSignal },\n): Promise<Record<string, unknown>> {\n  const response = await context.tool.fetch(url, {\n    method: init.method,\n    headers: init.headers,\n    body: init.body,\n    signal: init.signal,\n  });\n  if (!response.ok) {\n    throw await readErrorBody(response, context.tool);\n  }\n  return parseJsonBody(response);\n}\n\n/** 保留本地校验文案（例如「请填写 API Key」）。 */\nfunction friendlyError(error: unknown): Error {\n  if (error instanceof RequestError) {\n    return new Error(error.message);\n  }\n  if (error instanceof Error) {\n    return error;\n  }\n  return new Error(\"调用 ModelVerse 失败，请稍后重试\");\n}\n\nfunction ensureHttpUrl(value: unknown): string {\n  if (typeof value !== \"string\" || !value) {\n    return \"\";\n  }\n  const trimmed = value.trim();\n  let parsed: URL;\n  try {\n    parsed = new URL(trimmed);\n  } catch {\n    return \"\";\n  }\n  if (parsed.protocol !== \"http:\" && parsed.protocol !== \"https:\") {\n    return \"\";\n  }\n  return trimmed;\n}\n\nfunction extensionOf(url: string): string {\n  let pathname = url;\n  try {\n    pathname = new URL(url).pathname;\n  } catch {\n    pathname = url;\n  }\n  const matched = /\\.([a-zA-Z0-9]+)$/.exec(pathname);\n  return matched ? matched[1].toLowerCase() : \"\";\n}\n\nfunction guessMimeFromUrl(url: string, fallback: string): string {\n  const ext = extensionOf(url);\n  if (ext === \"jpg\" || ext === \"jpeg\") return \"image/jpeg\";\n  if (ext === \"png\") return \"image/png\";\n  if (ext === \"webp\") return \"image/webp\";\n  if (ext === \"gif\") return \"image/gif\";\n  if (ext === \"bmp\") return \"image/bmp\";\n  return fallback;\n}\n\nfunction guessAudioMimeFromUrl(url: string): string {\n  const ext = extensionOf(url);\n  if (ext === \"wav\") return \"audio/wav\";\n  if (ext === \"mp3\") return \"audio/mpeg\";\n  if (ext === \"m4a\") return \"audio/mp4\";\n  if (ext === \"aac\") return \"audio/aac\";\n  if (ext === \"flac\") return \"audio/flac\";\n  if (ext === \"ogg\" || ext === \"opus\") return \"audio/ogg\";\n  return \"audio/mpeg\";\n}\n\nfunction decodeBase64(data: string): Uint8Array {\n  const cleaned = data.replace(/\\s/g, \"\");\n  if (!cleaned || !/^[A-Za-z0-9+/]+={0,2}$/.test(cleaned)) {\n    throw new Error(\"参考素材的 Base64 数据无效，无法上传给 ModelVerse\");\n  }\n  const binary = atob(cleaned);\n  const bytes = new Uint8Array(binary.length);\n  for (let index = 0; index < binary.length; index += 1) {\n    bytes[index] = binary.charCodeAt(index);\n  }\n  return bytes;\n}\n\nfunction splitBase64(data: string): { mimeType: string; payload: string } {\n  const trimmed = data.trim();\n  const matched = /^data:([^;,]+);base64,(.*)$/i.exec(trimmed);\n  if (matched) {\n    return { mimeType: matched[1].toLowerCase(), payload: matched[2] };\n  }\n  return { mimeType: \"\", payload: trimmed };\n}\n\nfunction bytesToBase64(data: Uint8Array): string {\n  let binary = \"\";\n  for (let index = 0; index < data.length; index += 1) {\n    binary += String.fromCharCode(data[index]);\n  }\n  return btoa(binary);\n}\n\n/** 把任何来源的素材统一成可上传字节。 */\nasync function toBinaryBytes(\n  context: Context,\n  input: MediaInput,\n  timeoutMs: number,\n  fallbackMime: string,\n): Promise<{ data: Uint8Array; mimeType: string }> {\n  if (input.type === \"binary\") {\n    return { data: input.data, mimeType: input.mimeType || fallbackMime };\n  }\n  if (input.type === \"base64\") {\n    const split = splitBase64(input.data);\n    return { data: decodeBase64(split.payload), mimeType: input.mimeType || split.mimeType || fallbackMime };\n  }\n  const url = ensureHttpUrl(input.url);\n  if (!url) {\n    throw new Error(\"参考素材地址无效，只支持 HTTP(S) 地址或素材数据\");\n  }\n  const response = await context.tool.fetch(url, { signal: createSignal(context, timeoutMs) });\n  if (!response.ok) {\n    throw new Error(\"读取参考素材失败，HTTP \" + response.status);\n  }\n  const buffer = await response.arrayBuffer();\n  const contentType = response.headers.get(\"content-type\");\n  const mimeType = input.mimeType || (contentType ? contentType.split(\";\")[0].trim() : \"\") || guessMimeFromUrl(url, fallbackMime);\n  return { data: new Uint8Array(buffer), mimeType };\n}\n\n/** 参考图统一成 URL 或 Data URL（文档要求 data:image/xxx;base64,... 且格式小写）。 */\nfunction toImageUrl(input: MediaInput, fallbackMime: string): string {\n  if (input.type === \"url\") {\n    const url = ensureHttpUrl(input.url);\n    if (!url) {\n      throw new Error(\"参考图地址无效，只支持 HTTP(S) 地址或图片数据\");\n    }\n    return url;\n  }\n  if (input.type === \"base64\") {\n    const split = splitBase64(input.data);\n    const mimeType = input.mimeType || split.mimeType || fallbackMime;\n    return \"data:\" + mimeType + \";base64,\" + split.payload;\n  }\n  return \"data:\" + (input.mimeType || fallbackMime) + \";base64,\" + bytesToBase64(input.data);\n}\n\n/** 参考音频：优先直接给地址，否则按文档包成 Data URL。 */\nasync function toAudioUrl(context: Context, input: MediaInput): Promise<string> {\n  if (input.type === \"url\") {\n    const url = ensureHttpUrl(input.url);\n    if (!url) {\n      throw new Error(\"参考音频地址无效，只支持 HTTP(S) 地址或音频数据\");\n    }\n    return url;\n  }\n  const source = await toBinaryBytes(context, input, SUBMIT_TIMEOUT, \"audio/mpeg\");\n  const declared = (source.mimeType || \"audio/mpeg\").toLowerCase().split(\";\")[0].trim();\n  return \"data:\" + declared + \";base64,\" + bytesToBase64(source.data);\n}\n\n/** 极简 multipart/form-data 构造，避免依赖宿主不保证存在的 FormData / File。 */\nclass MultipartBody {\n  readonly boundary: string;\n  private chunks: Uint8Array[] = [];\n  private finished = false;\n\n  constructor(boundary: string) {\n    this.boundary = boundary;\n  }\n\n  appendField(name: string, value: string): void {\n    this.pushText(\"--\" + this.boundary + \"\\r\\n\");\n    this.pushText('Content-Disposition: form-data; name=\"' + name + '\"\\r\\n\\r\\n');\n    this.pushText(value + \"\\r\\n\");\n  }\n\n  appendFile(name: string, filename: string, mimeType: string, data: Uint8Array): void {\n    this.pushText(\"--\" + this.boundary + \"\\r\\n\");\n    this.pushText('Content-Disposition: form-data; name=\"' + name + '\"; filename=\"' + filename + '\"\\r\\n');\n    this.pushText(\"Content-Type: \" + mimeType + \"\\r\\n\\r\\n\");\n    this.chunks.push(data);\n    this.pushText(\"\\r\\n\");\n  }\n\n  finish(): Uint8Array<ArrayBuffer> {\n    if (!this.finished) {\n      this.pushText(\"--\" + this.boundary + \"--\\r\\n\");\n      this.finished = true;\n    }\n    let total = 0;\n    for (const chunk of this.chunks) {\n      total += chunk.length;\n    }\n    const output = new Uint8Array(total);\n    let offset = 0;\n    for (const chunk of this.chunks) {\n      output.set(chunk, offset);\n      offset += chunk.length;\n    }\n    return output;\n  }\n\n  private pushText(text: string): void {\n    this.chunks.push(new TextEncoder().encode(text));\n  }\n}\n\nconst MEDIA_EXTENSIONS: Record<string, string> = {\n  \"image/png\": \"png\",\n  \"image/jpeg\": \"jpg\",\n  \"image/webp\": \"webp\",\n  \"image/gif\": \"gif\",\n  \"image/bmp\": \"bmp\",\n};\n\nfunction extensionFor(mimeType: string, fallback: string): string {\n  const value = MEDIA_EXTENSIONS[mimeType.toLowerCase()];\n  return value ? value : fallback;\n}\n\nfunction parseSizeValue(size: string): { width: number; height: number } | undefined {\n  const matched = /^(\\d{2,5})\\s*[x*×]\\s*(\\d{2,5})$/i.exec(size.trim());\n  if (!matched) {\n    return undefined;\n  }\n  return { width: Number(matched[1]), height: Number(matched[2]) };\n}\n\nfunction validateGptImagePixels(size: string): string {\n  const trimmed = size.trim();\n  const parsed = parseSizeValue(trimmed);\n  if (!parsed) {\n    throw new Error(\"这类模型的尺寸需要写成 1K、2K、4K，或 1024x1024 这样的宽x高像素值\");\n  }\n  const { width, height } = parsed;\n  if (width % 16 !== 0 || height % 16 !== 0) {\n    throw new Error(\"这类模型的宽和高都必须是 16 的倍数\");\n  }\n  const pixels = width * height;\n  if (pixels < 655360 || pixels > 8294400) {\n    throw new Error(\"这类模型的像素总数需在 655360 到 8294400 之间，例如 1024x1024\");\n  }\n  const maxSide = Math.max(width, height);\n  const minSide = Math.min(width, height);\n  if (maxSide > 3840) {\n    throw new Error(\"这类模型的宽高最大 3840 像素\");\n  }\n  if (maxSide / minSide > 3) {\n    throw new Error(\"这类模型的宽高比最大 3:1\");\n  }\n  return width + \"x\" + height;\n}\n\n/** 把「比例 + 1K/2K/4K」折算成 gpt-image-2 支持的像素尺寸。 */\nfunction resolveGptImageSize(rawSize: string, rawRatio: string): string {\n  const size = rawSize.trim();\n  const ratio = rawRatio.trim();\n  const tierKey = size.toUpperCase();\n  const isTier = tierKey === \"1K\" || tierKey === \"2K\" || tierKey === \"4K\";\n  if (size && !isTier && !parseSizeValue(size) && /^[\\d.]+k$/i.test(tierKey)) {\n    throw new Error(\"这类模型的清晰度只支持 1K、2K、4K\");\n  }\n  let effectiveRatio = ratio;\n  if (size && !isTier && !parseSizeValue(size)) {\n    if (ratio && ratio !== size) {\n      throw new Error(\"比例和尺寸都填了，请只填一处\");\n    }\n    effectiveRatio = size;\n  }\n  if (!isTier && !effectiveRatio) {\n    return size ? validateGptImagePixels(size) : \"\";\n  }\n  const tier = isTier ? tierKey : \"1K\";\n  const ratioKey = effectiveRatio || \"1:1\";\n  if (IMAGE_RATIOS.indexOf(ratioKey) === -1) {\n    throw new Error(\"这类模型支持的画面比例为：\" + IMAGE_RATIOS.join(\"、\"));\n  }\n  return GPT_IMAGE_SIZE_MAP[tier][ratioKey];\n}\n\n/** Qwen 图片接口的尺寸格式是「宽*高」。 */\nfunction resolveQwenSize(rawSize: string, rawRatio: string): string {\n  const size = rawSize.trim();\n  const ratio = rawRatio.trim();\n  const parsed = parseSizeValue(size);\n  if (parsed) {\n    const pixels = parsed.width * parsed.height;\n    if (parsed.width < 512 || parsed.height < 512 || pixels > 4194304) {\n      throw new Error(\"这类模型的尺寸需在 512x512 到 2048x2048 之间\");\n    }\n    const ratioValue = parsed.width / parsed.height;\n    if (ratioValue < 1 / 8 || ratioValue > 8) {\n      throw new Error(\"这类模型的宽高比需在 1:8 到 8:1 之间\");\n    }\n    return parsed.width + \"*\" + parsed.height;\n  }\n  const ratioKey = size || ratio;\n  if (!ratioKey) {\n    return \"\";\n  }\n  if (IMAGE_RATIOS.indexOf(ratioKey) === -1) {\n    throw new Error(\"这类模型支持的画面比例为：\" + IMAGE_RATIOS.join(\"、\"));\n  }\n  return GPT_IMAGE_SIZE_MAP[\"1K\"][ratioKey].replace(\"x\", \"*\");\n}\n\nfunction ensureNoUnsupportedImageOptions(protocol: string, request: ImageRequest): void {\n  if (Object.keys(request.other ?? {}).length > 0) {\n    throw new Error(\"这类模型暂不支持自定义扩展参数\");\n  }\n  if (protocol !== \"gpt\" && request.quality !== undefined && request.quality.trim()) {\n    throw new Error(\"这类模型不支持画质档位参数\");\n  }\n}\n\n/** 图片协议：gemini / gpt-image 系列 / Qwen Image 3.0 / 其它 OpenAI 兼容图片模型。 */\nfunction imageProtocolOf(model: string): string {\n  const lower = model.toLowerCase();\n  if (lower.indexOf(\"gemini\") !== -1) {\n    return \"gemini\";\n  }\n  if (lower.indexOf(\"gpt-image\") !== -1) {\n    return \"gpt\";\n  }\n  if (lower.indexOf(\"qwen-image-3\") !== -1) {\n    return \"qwen3\";\n  }\n  return \"openai\";\n}\n\n/** 视频协议：seedance / hailuo / vidu / wan。 */\nfunction videoProtocolOf(model: string): string {\n  const lower = model.toLowerCase();\n  if (lower.indexOf(\"seedance\") !== -1) {\n    return \"seedance\";\n  }\n  if (lower.indexOf(\"hailuo\") !== -1 || lower.indexOf(\"minimax\") !== -1) {\n    return \"hailuo\";\n  }\n  if (lower.indexOf(\"vidu\") !== -1) {\n    return \"vidu\";\n  }\n  if (lower.indexOf(\"wan\") !== -1) {\n    return \"wan\";\n  }\n  return \"seedance\";\n}\n\nfunction normalizeMode(mode: string | string[] | undefined): string {\n  if (mode === undefined) {\n    return \"\";\n  }\n  return Array.isArray(mode) ? mode.join(\",\") : mode;\n}\n\nfunction collectImageAssets(payload: Record<string, unknown>, fallbackMime: string): MediaAsset[] {\n  const data = payload.data;\n  if (!Array.isArray(data) || data.length === 0) {\n    throw new Error(\"接口未返回生成结果\");\n  }\n  const assets: MediaAsset[] = [];\n  const failures: string[] = [];\n  for (const item of data) {\n    if (!item || typeof item !== \"object\") {\n      continue;\n    }\n    const entry = item as Record<string, unknown>;\n    if (entry.error && typeof entry.error === \"object\") {\n      const failed = entry.error as Record<string, unknown>;\n      failures.push(typeof failed.message === \"string\" ? failed.message : \"接口未说明原因\");\n      continue;\n    }\n    const url = ensureHttpUrl(entry.url);\n    if (url) {\n      assets.push({ mediaType: \"image\", type: \"url\", url, mimeType: fallbackMime });\n      continue;\n    }\n    const base64Value = entry.b64_json ?? entry.b64 ?? entry.base64;\n    if (typeof base64Value === \"string\" && base64Value.trim()) {\n      const split = splitBase64(base64Value);\n      assets.push({\n        mediaType: \"image\",\n        type: \"base64\",\n        data: split.payload,\n        mimeType: split.mimeType || fallbackMime,\n      });\n    }\n  }\n  if (assets.length === 0) {\n    if (failures.length > 0) {\n      throw new Error(\"生成失败：\" + failures.join(\"；\"));\n    }\n    throw new Error(\"接口未返回可用的生成结果\");\n  }\n  return assets;\n}\n\nfunction collectGeminiImageAssets(payload: Record<string, unknown>): MediaAsset[] {\n  const candidates = payload.candidates;\n  if (!Array.isArray(candidates) || candidates.length === 0) {\n    throw new Error(\"接口未返回生成结果\");\n  }\n  const assets: MediaAsset[] = [];\n  for (const candidate of candidates) {\n    if (!candidate || typeof candidate !== \"object\") {\n      continue;\n    }\n    const content = (candidate as Record<string, unknown>).content;\n    if (!content || typeof content !== \"object\") {\n      continue;\n    }\n    const parts = (content as Record<string, unknown>).parts;\n    if (!Array.isArray(parts)) {\n      continue;\n    }\n    for (const part of parts) {\n      if (!part || typeof part !== \"object\") {\n        continue;\n      }\n      const entry = part as Record<string, unknown>;\n      // 思考过程里的中间图要跳过\n      if (entry.thought === true) {\n        continue;\n      }\n      const inline = entry.inlineData ?? entry.inline_data;\n      if (!inline || typeof inline !== \"object\") {\n        continue;\n      }\n      const inlineEntry = inline as Record<string, unknown>;\n      const data = inlineEntry.data;\n      if (typeof data !== \"string\" || !data.trim()) {\n        continue;\n      }\n      const mimeType = typeof inlineEntry.mimeType === \"string\" ? inlineEntry.mimeType : \"image/png\";\n      assets.push({ mediaType: \"image\", type: \"base64\", data: data.trim(), mimeType });\n    }\n  }\n  if (assets.length === 0) {\n    throw new Error(\"接口未返回图片，可能只返回了文字说明\");\n  }\n  return assets;\n}\n\nasync function generateGeminiImage(context: Context, request: ImageRequest, apiKey: string): Promise<MediaAsset[]> {\n  const prompt = request.prompt.trim();\n  if (!prompt) {\n    throw new Error(\"请先填写图片提示词\");\n  }\n  const size = (request.size ?? \"\").trim().toUpperCase();\n  const ratio = (request.ratio ?? \"\").trim();\n  if (size && [\"512\", \"1K\", \"2K\", \"4K\"].indexOf(size) === -1) {\n    throw new Error(\"这类模型的清晰度只支持 512、1K、2K、4K\");\n  }\n  if (ratio && IMAGE_RATIOS.indexOf(ratio) === -1) {\n    throw new Error(\"这类模型支持的画面比例为：\" + IMAGE_RATIOS.join(\"、\"));\n  }\n  const images = request.images ?? [];\n  if (images.length > 0 || request.mask) {\n    throw new Error(\"这类模型目前只支持文字生成图片，暂不能传入参考图\");\n  }\n  const imageConfig: Record<string, unknown> = {};\n  if (ratio) {\n    imageConfig.aspectRatio = ratio;\n  }\n  if (size) {\n    imageConfig.imageSize = size;\n  }\n  const generationConfig: Record<string, unknown> = { responseModalities: [\"TEXT\", \"IMAGE\"] };\n  if (Object.keys(imageConfig).length > 0) {\n    generationConfig.imageConfig = imageConfig;\n  }\n  const payload = await requestJson(context, API_BASE + \"/v1beta/models/\" + request.model + \":generateContent\", {\n    method: \"POST\",\n    headers: { \"x-goog-api-key\": apiKey, \"Content-Type\": \"application/json\" },\n    body: JSON.stringify({\n      contents: [{ role: \"user\", parts: [{ text: prompt }] }],\n      generationConfig,\n    }),\n    signal: createSignal(context, IMAGE_TIMEOUT),\n  });\n  return collectGeminiImageAssets(payload);\n}\n\nasync function generateGptImage(context: Context, request: ImageRequest, apiKey: string): Promise<MediaAsset[]> {\n  const prompt = request.prompt.trim();\n  if (!prompt) {\n    throw new Error(\"请先填写图片提示词\");\n  }\n  if (request.n !== undefined && (request.n < 1 || request.n > 10)) {\n    throw new Error(\"这类图片模型一次可生成 1 到 10 张图片\");\n  }\n  const outputFormat = request.outputFormat ? request.outputFormat.trim().toLowerCase().replace(\"jpg\", \"jpeg\") : \"png\";\n  if (outputFormat !== \"png\" && outputFormat !== \"jpeg\") {\n    throw new Error(\"这类模型只支持 png 或 jpeg 输出格式\");\n  }\n  // 画质默认 medium\n  let quality = \"medium\";\n  if (request.quality !== undefined && request.quality.trim()) {\n    quality = request.quality.trim().toLowerCase();\n    if (quality !== \"low\" && quality !== \"medium\" && quality !== \"high\") {\n      throw new Error(\"这类模型的画质只支持 low、medium、high\");\n    }\n  }\n  const size = resolveGptImageSize(request.size ?? \"\", request.ratio ?? \"\");\n  const images = request.images ?? [];\n  if (images.length > 1) {\n    throw new Error(\"这类模型只支持传入 1 张参考图\");\n  }\n  if (images.length === 0 && request.mask) {\n    throw new Error(\"遮罩需要配合一张参考图一起使用\");\n  }\n  const fields: Array<[string, string]> = [\n    [\"model\", request.model],\n    [\"prompt\", prompt],\n  ];\n  if (request.n !== undefined) {\n    fields.push([\"n\", String(request.n)]);\n  }\n  if (size) {\n    fields.push([\"size\", size]);\n  }\n  fields.push([\"quality\", quality]);\n  fields.push([\"output_format\", outputFormat]);\n\n  const signal = createSignal(context, IMAGE_TIMEOUT);\n  let payload: Record<string, unknown>;\n  if (images.length === 1) {\n    const main = await toBinaryBytes(context, images[0], IMAGE_TIMEOUT, \"image/png\");\n    const body = new MultipartBody(\"----modelverse\" + Date.now().toString(16) + Math.random().toString(16).slice(2, 10));\n    body.appendFile(\"image\", \"reference.\" + extensionFor(main.mimeType, \"png\"), main.mimeType, main.data);\n    if (request.mask) {\n      const mask = await toBinaryBytes(context, request.mask, IMAGE_TIMEOUT, \"image/png\");\n      body.appendFile(\"mask\", \"mask.\" + extensionFor(mask.mimeType, \"png\"), mask.mimeType, mask.data);\n    }\n    for (const field of fields) {\n      body.appendField(field[0], field[1]);\n    }\n    const response = await context.tool.fetch(API_BASE + \"/v1/images/edits\", {\n      method: \"POST\",\n      headers: {\n        Authorization: \"Bearer \" + apiKey,\n        \"Content-Type\": \"multipart/form-data; boundary=\" + body.boundary,\n      },\n      body: body.finish(),\n      signal,\n    });\n    if (!response.ok) {\n      throw await readErrorBody(response, context.tool);\n    }\n    payload = await parseJsonBody(response);\n  } else {\n    const bodyObject: Record<string, unknown> = { model: request.model, prompt };\n    if (request.n !== undefined) {\n      bodyObject.n = request.n;\n    }\n    if (size) {\n      bodyObject.size = size;\n    }\n    bodyObject.quality = quality;\n    bodyObject.output_format = outputFormat;\n    payload = await requestJson(context, API_BASE + \"/v1/images/generations\", {\n      method: \"POST\",\n      headers: authHeaders(apiKey),\n      body: JSON.stringify(bodyObject),\n      signal,\n    });\n  }\n  signal.throwIfAborted();\n  return collectImageAssets(payload, outputFormat === \"jpeg\" ? \"image/jpeg\" : \"image/png\");\n}\n\n/**\n * 豆包 Seedream 系的 size 写法归一：\n * 官网示例里档位大小写混用（2k / 2K），像素值也允许 2048x2048、2048*2048 等写法，\n * 这里统一成平台推荐的 2K / 2048x2048；其它写法（例如 auto）原样透传。\n */\nfunction normalizeSeedreamSize(size: string): string {\n  const trimmed = size.trim();\n  const tier = /^(\\d+(?:\\.\\d+)?)\\s*k$/i.exec(trimmed);\n  if (tier) {\n    return tier[1] + \"K\";\n  }\n  const parsed = parseSizeValue(trimmed);\n  return parsed ? parsed.width + \"x\" + parsed.height : trimmed;\n}\n\n/**\n * 豆包 Seedream 系「分辨率档位 + 画面比例」对应的官方像素尺寸。\n * 来源：火山方舟「图片生成 API」→ size 参数里“采用方式 1 时，模型实际映射的宽高像素参考值”。\n * 平台的图片接口只认 size，不能单独传比例，所以只要选了比例，就换成这里对应的宽高像素值提交（方式 2），\n * 否则比例会被平台忽略、出图和所选比例不符。\n */\nconst SEEDREAM_RATIO_TABLES: { pattern: RegExp; defaultTier: string; tiers: Record<string, Record<string, string>> }[] = [\n  {\n    // Seedream 5.0 pro（doubao-seedream-5-0-pro-260628）：档位 1K、1.5K、2K，默认 2K\n    pattern: /seedream-5-0-pro/,\n    defaultTier: \"2K\",\n    tiers: {\n      \"1K\": {\n        \"1:1\": \"1024x1024\",\n        \"4:3\": \"1152x864\",\n        \"3:4\": \"864x1152\",\n        \"16:9\": \"1424x800\",\n        \"9:16\": \"800x1424\",\n        \"3:2\": \"1248x832\",\n        \"2:3\": \"832x1248\",\n        \"21:9\": \"1568x672\",\n      },\n      \"1.5K\": {\n        \"1:1\": \"1536x1536\",\n        \"4:3\": \"1792x1344\",\n        \"3:4\": \"1344x1792\",\n        \"16:9\": \"2048x1152\",\n        \"9:16\": \"1152x2048\",\n        \"3:2\": \"1872x1248\",\n        \"2:3\": \"1248x1872\",\n        \"21:9\": \"2352x1008\",\n      },\n      \"2K\": {\n        \"1:1\": \"2048x2048\",\n        \"4:3\": \"2368x1776\",\n        \"3:4\": \"1776x2368\",\n        \"16:9\": \"2816x1584\",\n        \"9:16\": \"1584x2816\",\n        \"3:2\": \"2496x1664\",\n        \"2:3\": \"1664x2496\",\n        \"21:9\": \"3136x1344\",\n      },\n    },\n  },\n  {\n    // Seedream 5.0 / 5.0 lite（doubao-seedream-5-0-260128）：档位 2K、3K、4K，默认 2K\n    pattern: /seedream-5-0/,\n    defaultTier: \"2K\",\n    tiers: {\n      \"2K\": {\n        \"1:1\": \"2048x2048\",\n        \"4:3\": \"2304x1728\",\n        \"3:4\": \"1728x2304\",\n        \"16:9\": \"2848x1600\",\n        \"9:16\": \"1600x2848\",\n        \"3:2\": \"2496x1664\",\n        \"2:3\": \"1664x2496\",\n        \"21:9\": \"3136x1344\",\n      },\n      \"3K\": {\n        \"1:1\": \"3072x3072\",\n        \"4:3\": \"3456x2592\",\n        \"3:4\": \"2592x3456\",\n        \"16:9\": \"4096x2304\",\n        \"9:16\": \"2304x4096\",\n        \"3:2\": \"3744x2496\",\n        \"2:3\": \"2496x3744\",\n        \"21:9\": \"4704x2016\",\n      },\n      \"4K\": {\n        \"1:1\": \"4096x4096\",\n        \"4:3\": \"4704x3520\",\n        \"3:4\": \"3520x4704\",\n        \"16:9\": \"5504x3040\",\n        \"9:16\": \"3040x5504\",\n        \"3:2\": \"4992x3328\",\n        \"2:3\": \"3328x4992\",\n        \"21:9\": \"6240x2656\",\n      },\n    },\n  },\n  {\n    // Seedream 4.5（doubao-seedream-4.5）：档位 2K、4K\n    pattern: /seedream-4[.\\-]?5/,\n    defaultTier: \"2K\",\n    tiers: {\n      \"2K\": {\n        \"1:1\": \"2048x2048\",\n        \"4:3\": \"2304x1728\",\n        \"3:4\": \"1728x2304\",\n        \"16:9\": \"2848x1600\",\n        \"9:16\": \"1600x2848\",\n        \"3:2\": \"2496x1664\",\n        \"2:3\": \"1664x2496\",\n        \"21:9\": \"3136x1344\",\n      },\n      \"4K\": {\n        \"1:1\": \"4096x4096\",\n        \"4:3\": \"4704x3520\",\n        \"3:4\": \"3520x4704\",\n        \"16:9\": \"5504x3040\",\n        \"9:16\": \"3040x5504\",\n        \"3:2\": \"4992x3328\",\n        \"2:3\": \"3328x4992\",\n        \"21:9\": \"6240x2656\",\n      },\n    },\n  },\n  {\n    // Seedream 4.0：档位 1K、2K、4K\n    pattern: /seedream-4/,\n    defaultTier: \"2K\",\n    tiers: {\n      \"1K\": {\n        \"1:1\": \"1024x1024\",\n        \"4:3\": \"1152x864\",\n        \"3:4\": \"864x1152\",\n        \"16:9\": \"1280x720\",\n        \"9:16\": \"720x1280\",\n        \"3:2\": \"1248x832\",\n        \"2:3\": \"832x1248\",\n        \"21:9\": \"1512x648\",\n      },\n      \"2K\": {\n        \"1:1\": \"2048x2048\",\n        \"4:3\": \"2304x1728\",\n        \"3:4\": \"1728x2304\",\n        \"16:9\": \"2848x1600\",\n        \"9:16\": \"1600x2848\",\n        \"3:2\": \"2496x1664\",\n        \"2:3\": \"1664x2496\",\n        \"21:9\": \"3136x1344\",\n      },\n      \"4K\": {\n        \"1:1\": \"4096x4096\",\n        \"4:3\": \"4704x3520\",\n        \"3:4\": \"3520x4704\",\n        \"16:9\": \"5504x3040\",\n        \"9:16\": \"3040x5504\",\n        \"3:2\": \"4992x3328\",\n        \"2:3\": \"3328x4992\",\n        \"21:9\": \"6240x2656\",\n      },\n    },\n  },\n];\n\nfunction seedreamRatioTableOf(model: string): (typeof SEEDREAM_RATIO_TABLES)[number] | undefined {\n  const lower = model.toLowerCase();\n  for (const entry of SEEDREAM_RATIO_TABLES) {\n    if (entry.pattern.test(lower)) {\n      return entry;\n    }\n  }\n  return undefined;\n}\n\n/** 像素值落在哪个档位：按各档 1:1 的像素总量取最接近的一档。 */\nfunction closestSeedreamTier(entry: (typeof SEEDREAM_RATIO_TABLES)[number], width: number, height: number): string {\n  const target = width * height;\n  let best = entry.defaultTier;\n  let bestGap = Number.POSITIVE_INFINITY;\n  for (const tier of Object.keys(entry.tiers)) {\n    const square = parseSizeValue(entry.tiers[tier][\"1:1\"]);\n    if (!square) {\n      continue;\n    }\n    const gap = Math.abs(square.width * square.height - target);\n    if (gap < bestGap) {\n      bestGap = gap;\n      best = tier;\n    }\n  }\n  return best;\n}\n\n/**\n * 豆包 Seedream：把「档位（可选）+ 比例」折算成官方像素尺寸。\n * 比例可能放在 request.ratio，也可能被宿主塞进 request.size（界面上比例和尺寸是同一个位置），两处都认。\n * 返回空串表示“没选比例、不需要换算”，此时按档位或原样像素值提交。\n */\nfunction resolveSeedreamRatioSize(model: string, rawSize: string, rawRatio: string): string {\n  const entry = seedreamRatioTableOf(model);\n  if (!entry) {\n    return \"\";\n  }\n  const pixelSize = parseSizeValue(rawSize);\n  const ratio = rawRatio.trim() || (pixelSize ? \"\" : /^\\d{1,2}:\\d{1,2}$/.test(rawSize.trim()) ? rawSize.trim() : \"\");\n  if (!ratio) {\n    return \"\";\n  }\n  const supported = Object.keys(entry.tiers[entry.defaultTier]);\n  if (supported.indexOf(ratio) === -1) {\n    throw new Error(\"这类模型支持的画面比例为：\" + supported.join(\"、\"));\n  }\n  let tier = entry.defaultTier;\n  if (pixelSize) {\n    // 同时给了像素值和比例：保留像素值所在的档位，只把比例换成官方值\n    tier = closestSeedreamTier(entry, pixelSize.width, pixelSize.height);\n  } else {\n    const wanted = rawSize.trim().toUpperCase();\n    if (entry.tiers[wanted]) {\n      tier = wanted;\n    }\n  }\n  return entry.tiers[tier][ratio];\n}\n\n/**\n * 其它 OpenAI 兼容图片模型：\n * - seedream：size 支持分辨率档位或像素值；参考图上限 5.0 pro / flash 为 10 张，其余（5.0 lite / 4.5 / 4.0）为 14 张\n * - Qwen/Qwen-Image-Edit、stepfun-ai/step1x-edit：单张参考图，走 image 字段\n * - Qwen/Qwen-Image：纯文生图\n */\nasync function generateOpenAiImage(context: Context, request: ImageRequest, apiKey: string): Promise<MediaAsset[]> {\n  const prompt = request.prompt.trim();\n  if (!prompt) {\n    throw new Error(\"请先填写图片提示词\");\n  }\n  const lower = request.model.toLowerCase();\n  const isSeedream = lower.indexOf(\"seedream\") !== -1;\n  const isStep1x = lower.indexOf(\"step1x\") !== -1;\n  const isQwenImageEdit = lower.indexOf(\"qwen-image-edit\") !== -1;\n  const singleOnly = isStep1x || isQwenImageEdit;\n  const images = request.images ?? [];\n  if (singleOnly && images.length > 1) {\n    throw new Error(\"这类模型只支持传入 1 张参考图\");\n  }\n  // 官网「图片生成 API」：Seedream 5.0 pro / flash 最多 10 张参考图，5.0 lite / 4.5 / 4.0 最多 14 张\n  const seedreamMaxReferences = /seedream-5-0-(pro|flash)/.test(lower) ? 10 : 14;\n  if (isSeedream && images.length > seedreamMaxReferences) {\n    throw new Error(\"这类模型最多支持 \" + seedreamMaxReferences + \" 张参考图\");\n  }\n  if (isStep1x && images.length === 0) {\n    throw new Error(\"这类模型需要一张参考图\");\n  }\n  if (isSeedream && request.n !== undefined && request.n > 1) {\n    throw new Error(\"这类模型每次只生成一张图片\");\n  }\n  const bodyObject: Record<string, unknown> = { model: request.model, prompt };\n  if (request.n !== undefined && !isSeedream) {\n    bodyObject.n = request.n;\n  }\n  const rawSize = request.size !== undefined ? request.size.trim() : \"\";\n  const rawRatio = request.ratio !== undefined ? request.ratio.trim() : \"\";\n  if (isSeedream) {\n    // 选了比例就换成官方像素尺寸，否则平台的 size 只认档位/像素值，比例会被丢掉\n    const mapped = resolveSeedreamRatioSize(lower, rawSize, rawRatio);\n    const size = mapped || normalizeSeedreamSize(rawSize);\n    if (size) {\n      bodyObject.size = size;\n    }\n  } else if (rawSize) {\n    bodyObject.size = rawSize;\n  }\n  if (images.length > 0) {\n    const urls = images.map((image) => toImageUrl(image, \"image/png\"));\n    if (singleOnly) {\n      bodyObject.image = urls[0];\n    } else {\n      bodyObject.images = urls;\n    }\n  }\n  if (isSeedream) {\n    bodyObject.response_format = \"url\";\n    bodyObject.watermark = false;\n  }\n  const payload = await requestJson(context, API_BASE + \"/v1/images/generations\", {\n    method: \"POST\",\n    headers: authHeaders(apiKey),\n    body: JSON.stringify(bodyObject),\n    signal: createSignal(context, IMAGE_TIMEOUT),\n  });\n  return collectImageAssets(payload, \"image/png\");\n}\n\n/** Qwen Image 3.0：同步生图，支持 1-3 张参考图与反向提示词。 */\nasync function generateQwen3Image(context: Context, request: ImageRequest, apiKey: string): Promise<MediaAsset[]> {\n  const prompt = request.prompt.trim();\n  if (!prompt) {\n    throw new Error(\"请先填写图片提示词\");\n  }\n  const images = request.images ?? [];\n  if (images.length > 3) {\n    throw new Error(\"这类模型最多支持 3 张参考图\");\n  }\n  if (request.n !== undefined && (request.n < 1 || request.n > 6)) {\n    throw new Error(\"这类模型一次可生成 1 到 6 张图片\");\n  }\n  const size = resolveQwenSize(request.size ?? \"\", request.ratio ?? \"\");\n  const bodyObject: Record<string, unknown> = { model: request.model, prompt };\n  if (request.n !== undefined) {\n    bodyObject.n = request.n;\n  }\n  if (size) {\n    bodyObject.size = size;\n  }\n  if (images.length === 1) {\n    bodyObject.image = toImageUrl(images[0], \"image/png\");\n  } else if (images.length > 1) {\n    bodyObject.images = images.map((image) => toImageUrl(image, \"image/png\"));\n  }\n  bodyObject.watermark = false;\n  const payload = await requestJson(context, API_BASE + \"/v1/images/generations\", {\n    method: \"POST\",\n    headers: authHeaders(apiKey),\n    body: JSON.stringify(bodyObject),\n    signal: createSignal(context, IMAGE_TIMEOUT),\n  });\n  return collectImageAssets(payload, \"image/png\");\n}\n\ntype VideoSkeleton = {\n  input: Record<string, unknown>;\n  parameters: Record<string, unknown>;\n};\n\ntype VideoReferenceLabels = {\n  image: string[];\n  video: string[];\n  audio: string[];\n  firstFrame?: string;\n  lastFrame?: string;\n};\n\nfunction referencePrompt(request: VideoRequest, labels: Partial<VideoReferenceLabels> = {}) {\n  return request.prompt.trim().replace(/\\{\\{ref (\\d+)\\}\\}/g, (marker, number: string) => {\n    const reference = request.referenceOrder?.[Number(number) - 1];\n    if (!reference) throw new Error(`引用标记 ${marker} 缺少素材映射，请更新视频节点或提供 referenceOrder`);\n    if (reference.type === \"text\") return `参考 ${Number(number)}`;\n    const label =\n      \"index\" in reference\n        ? Number.isSafeInteger(reference.index) && reference.index >= 0\n          ? labels[reference.type]?.[reference.index]\n          : undefined\n        : labels[reference.type];\n    if (!label) throw new Error(`当前模型或模式不支持引用标记 ${marker} 对应的素材，请调整提示词或生成模式`);\n    return label;\n  });\n}\n\n/** 豆包 Seedance 系列：content 数组 + parameters。 */\nasync function buildSeedanceBody(context: Context, request: VideoRequest): Promise<VideoSkeleton> {\n  const mode = normalizeMode(request.mode);\n  const images = request.images ?? [];\n  const videos = request.videos ?? [];\n  const audios = request.audios ?? [];\n  const hasFirstFrame = request.firstFrame !== undefined;\n  const hasLastFrame = request.lastFrame !== undefined;\n  const content: Record<string, unknown>[] = [{ type: \"text\", text: request.prompt.trim() }];\n  const labels: VideoReferenceLabels = { image: [], video: [], audio: [] };\n  if (mode === \"singleImage\") {\n    const firstFrame = request.firstFrame ?? images[0];\n    if (!firstFrame) {\n      throw new Error(\"这种模式需要一张首帧图片\");\n    }\n    content.push({\n      type: \"image_url\",\n      image_url: { url: toImageUrl(firstFrame, \"image/png\") },\n      role: \"first_frame\",\n    });\n    if (hasFirstFrame) labels.firstFrame = \"首帧\";\n    else labels.image.push(\"首帧\");\n  } else if (mode === \"startEndRequired\" || mode === \"endFrameOptional\" || mode === \"startFrameOptional\") {\n    if (hasFirstFrame) {\n      content.push({\n        type: \"image_url\",\n        image_url: { url: toImageUrl(request.firstFrame as MediaInput, \"image/png\") },\n        role: \"first_frame\",\n      });\n      labels.firstFrame = \"首帧\";\n    }\n    if (hasLastFrame) {\n      content.push({\n        type: \"image_url\",\n        image_url: { url: toImageUrl(request.lastFrame as MediaInput, \"image/png\") },\n        role: \"last_frame\",\n      });\n      labels.lastFrame = \"尾帧\";\n    }\n  } else if (mode.indexOf(\"Reference\") !== -1) {\n    for (const image of images) {\n      content.push({ type: \"image_url\", image_url: { url: toImageUrl(image, \"image/png\") }, role: \"reference_image\" });\n      labels.image.push(`图片${labels.image.length + 1}`);\n    }\n    for (const video of videos) {\n      const url = ensureHttpUrl(video.type === \"url\" ? video.url : \"\");\n      if (!url) {\n        throw new Error(\"参考视频目前只支持 HTTP(S) 地址\");\n      }\n      content.push({ type: \"video_url\", video_url: { url }, role: \"reference_video\" });\n      labels.video.push(`视频${labels.video.length + 1}`);\n    }\n    for (const audio of audios) {\n      content.push({ type: \"audio_url\", audio_url: { url: await toAudioUrl(context, audio) }, role: \"reference_audio\" });\n      labels.audio.push(`音频${labels.audio.length + 1}`);\n    }\n  } else if (hasFirstFrame || hasLastFrame || images.length > 0 || videos.length > 0 || audios.length > 0) {\n    throw new Error(\"当前是纯文字生成视频模式，不能同时传入图片、视频或音频\");\n  }\n  content[0]!.text = referencePrompt(request, request.model.toLowerCase().includes(\"seedance\") ? labels : {});\n  const parameters: Record<string, unknown> = {};\n  if (request.duration !== undefined) {\n    parameters.duration = Math.round(request.duration);\n  }\n  if (request.resolution !== undefined && request.resolution.trim()) {\n    parameters.resolution = request.resolution.trim().toLowerCase();\n  }\n  if (request.ratio !== undefined && request.ratio.trim()) {\n    parameters.ratio = request.ratio.trim();\n  }\n  if (request.generateAudio !== undefined) {\n    parameters.generate_audio = request.generateAudio;\n  }\n  if (request.watermark !== undefined) {\n    parameters.watermark = request.watermark;\n  }\n  return { input: { content }, parameters };\n}\n\n/** MiniMax Hailuo 2.3：first_frame_image + prompt。 */\nasync function buildHailuoBody(context: Context, request: VideoRequest): Promise<VideoSkeleton> {\n  const mode = normalizeMode(request.mode);\n  const input: Record<string, unknown> = { prompt: referencePrompt(request) };\n  if (mode !== \"text\" && request.firstFrame) {\n    const frame = await toBinaryBytes(context, request.firstFrame, SUBMIT_TIMEOUT, \"image/jpeg\");\n    input.first_frame_image = \"data:\" + frame.mimeType + \";base64,\" + bytesToBase64(frame.data);\n  } else if (mode !== \"text\") {\n    throw new Error(\"这种模式需要一张首帧图片\");\n  }\n  const parameters: Record<string, unknown> = {};\n  if (request.duration !== undefined) {\n    parameters.duration = Math.round(request.duration);\n  }\n  if (request.resolution !== undefined && request.resolution.trim()) {\n    parameters.resolution = request.resolution.trim().toUpperCase();\n  }\n  if (request.watermark !== undefined) {\n    parameters.aigc_watermark = request.watermark;\n  }\n  return { input, parameters };\n}\n\n/** Vidu 系列：按 vidu_type 区分接口类型。 */\nasync function buildViduBody(context: Context, request: VideoRequest): Promise<VideoSkeleton> {\n  const mode = normalizeMode(request.mode);\n  const lower = request.model.toLowerCase();\n  const input: Record<string, unknown> = { prompt: referencePrompt(request) };\n  const parameters: Record<string, unknown> = {};\n  const modeLower = mode.toLowerCase();\n  const videos = request.videos ?? [];\n  const audios = request.audios ?? [];\n  const isLipSync = lower.indexOf(\"lip-sync\") !== -1;\n  // 视频延长：模型名带 extend，或只给了参考视频（对口型要同时给音频/文字）\n  const isExtend = lower.indexOf(\"extend\") !== -1 || (!isLipSync && videos.length > 0 && audios.length === 0 && modeLower.indexOf(\"video\") !== -1);\n  // 参考图模式：模式串里出现 imageReference，或模型名带 reference 且确实给了参考图\n  const isReference = modeLower.indexOf(\"imagereference\") !== -1 || (lower.indexOf(\"reference\") !== -1 && (request.images ?? []).length > 0);\n  if (isExtend) {\n    if (!request.videos || request.videos.length === 0) {\n      throw new Error(\"视频延长需要传入一段参考视频\");\n    }\n    const video = request.videos[0];\n    const url = ensureHttpUrl(video.type === \"url\" ? video.url : \"\");\n    if (!url) {\n      throw new Error(\"视频延长只支持 HTTP(S) 地址的参考视频\");\n    }\n    input.video_url = url;\n    if (request.lastFrame) {\n      input.last_frame_url = toImageUrl(request.lastFrame, \"image/png\");\n    }\n    parameters.vidu_type = \"extend\";\n  } else if (isLipSync) {\n    if (!request.videos || request.videos.length === 0) {\n      throw new Error(\"对口型需要传入一段参考视频\");\n    }\n    const video = request.videos[0];\n    const url = ensureHttpUrl(video.type === \"url\" ? video.url : \"\");\n    if (!url) {\n      throw new Error(\"对口型只支持 HTTP(S) 地址的参考视频\");\n    }\n    input.video_url = url;\n    const text = typeof request.other?.text === \"string\" ? (request.other.text as string) : \"\";\n    if (request.audios && request.audios.length > 0) {\n      input.audio_url = await toAudioUrl(context, request.audios[0]);\n    } else if (text) {\n      input.text = text;\n    } else {\n      throw new Error(\"对口型需要一段参考音频，或一段要朗读的文字\");\n    }\n    parameters.vidu_type = \"lip-sync\";\n  } else if (isReference) {\n    const images = request.images ?? [];\n    if (images.length === 0) {\n      throw new Error(\"参考生视频需要至少 1 张参考图\");\n    }\n    if (images.length > 7) {\n      throw new Error(\"参考生视频最多支持 7 张参考图\");\n    }\n    input.images = images.map((image) => toImageUrl(image, \"image/png\"));\n    parameters.vidu_type = \"reference2video\";\n    if (request.ratio !== undefined && request.ratio.trim()) {\n      parameters.aspect_ratio = request.ratio.trim();\n    }\n  } else if (mode === \"startEndRequired\") {\n    if (!request.firstFrame || !request.lastFrame) {\n      throw new Error(\"这种模式需要同时提供首帧和尾帧两张图片\");\n    }\n    input.first_frame_url = toImageUrl(request.firstFrame, \"image/png\");\n    input.last_frame_url = toImageUrl(request.lastFrame, \"image/png\");\n    parameters.vidu_type = \"start-end2video\";\n  } else if (mode === \"text\") {\n    parameters.vidu_type = \"text2video\";\n    if (request.ratio !== undefined && request.ratio.trim()) {\n      parameters.aspect_ratio = request.ratio.trim();\n    }\n  } else {\n    if (!request.firstFrame) {\n      throw new Error(\"这种模式需要一张首帧图片\");\n    }\n    input.first_frame_url = toImageUrl(request.firstFrame, \"image/png\");\n    parameters.vidu_type = \"img2video\";\n  }\n  if (request.duration !== undefined) {\n    parameters.duration = Math.round(request.duration);\n  }\n  if (request.resolution !== undefined && request.resolution.trim()) {\n    parameters.resolution = request.resolution.trim().toLowerCase();\n  }\n  return { input, parameters };\n}\n\n/**\n * 阿里 Wan 系列：i2v 用首尾帧字段，t2v 按型号用尺寸字段；\n * 2.5/2.6 部分型号支持参考音频。\n */\nasync function buildWanBody(context: Context, request: VideoRequest): Promise<VideoSkeleton> {\n  const mode = normalizeMode(request.mode);\n  const lower = request.model.toLowerCase();\n  const isI2V = lower.indexOf(\"i2v\") !== -1 || (mode !== \"\" && mode !== \"text\" && mode.indexOf(\"Reference\") === -1);\n  const input: Record<string, unknown> = { prompt: referencePrompt(request) };\n  const parameters: Record<string, unknown> = {};\n  if (isI2V) {\n    if (!request.firstFrame) {\n      throw new Error(\"这种模式需要一张首帧图片\");\n    }\n    input.first_frame_url = toImageUrl(request.firstFrame, \"image/png\");\n    if (request.lastFrame && lower.indexOf(\"wan2.2-i2v\") !== -1) {\n      input.last_frame_url = toImageUrl(request.lastFrame, \"image/png\");\n    }\n  }\n  if (request.audios && request.audios.length > 0) {\n    input.audio_url = await toAudioUrl(context, request.audios[0]);\n  }\n  // 文生视频型号按尺寸选择画面：优先用扩展参数里的 size，否则按清晰度档位取常用尺寸。\n  if (!isI2V) {\n    const explicitSize = typeof request.other?.size === \"string\" ? (request.other.size as string).trim() : \"\";\n    const resolution = (request.resolution ?? \"\").trim().toUpperCase();\n    const fallback = resolution === \"1080P\" ? \"1920x1080\" : resolution === \"480P\" ? \"832x480\" : \"1280x720\";\n    const size = explicitSize || fallback;\n    if (parseSizeValue(size)) {\n      parameters.size = size;\n    }\n    const ratioKey = (request.ratio ?? \"\").trim();\n    if (ratioKey === \"9:16\") {\n      const parts = size.split(/[x*×]/i);\n      parameters.size = parts[1] + \"x\" + parts[0];\n    }\n  }\n  if (request.resolution !== undefined && request.resolution.trim()) {\n    parameters.resolution = request.resolution.trim().toUpperCase();\n  }\n  if (request.duration !== undefined) {\n    parameters.duration = Math.round(request.duration);\n  }\n  return { input, parameters };\n}\n\ntype TaskHandle = {\n  taskId: string;\n  apiKey: string;\n};\n\n/** 提交通用异步任务（图片任务与视频任务共用）。 */\nasync function submitTask(context: Context, body: unknown, apiKey: string): Promise<TaskHandle> {\n  const payload = await requestJson(context, API_BASE + \"/v1/tasks/submit\", {\n    method: \"POST\",\n    headers: authHeaders(apiKey),\n    body: JSON.stringify(body),\n    signal: createSignal(context, SUBMIT_TIMEOUT),\n  });\n  const output = payload.output && typeof payload.output === \"object\" ? (payload.output as Record<string, unknown>) : undefined;\n  const taskId = output && typeof output.task_id === \"string\" ? output.task_id : \"\";\n  if (!taskId) {\n    throw new Error(\"提交任务失败：接口未返回任务编号\");\n  }\n  return { taskId, apiKey };\n}\n\n/** 轮询任务直到完成，返回结果地址列表。 */\nasync function waitForTask(context: Context, handle: TaskHandle, totalTimeout: number): Promise<string[]> {\n  const deadline = Date.now() + totalTimeout;\n  while (true) {\n    if (context.signal?.aborted) {\n      throw new Error(\"已取消等待生成结果，远端任务可能仍在运行\");\n    }\n    if (Date.now() >= deadline) {\n      throw new Error(\"等待生成结果超时，可以稍后重新发起\");\n    }\n    const statusPayload = await requestJson(context, API_BASE + \"/v1/tasks/status?task_id=\" + encodeURIComponent(handle.taskId), {\n      method: \"GET\",\n      headers: authHeaders(handle.apiKey),\n      signal: createSignal(context, STATUS_TIMEOUT),\n    });\n    const output = statusPayload.output && typeof statusPayload.output === \"object\" ? (statusPayload.output as Record<string, unknown>) : undefined;\n    const status = output && typeof output.task_status === \"string\" ? output.task_status : \"\";\n    if (status === \"Success\") {\n      const urls = output && Array.isArray(output.urls) ? output.urls : [];\n      const valid = urls.map((value) => ensureHttpUrl(value)).filter((value) => Boolean(value));\n      if (valid.length === 0) {\n        throw new Error(\"任务已完成，但没有返回可用的结果地址\");\n      }\n      return valid;\n    }\n    if (status === \"Failure\") {\n      const reason = output && typeof output.error_message === \"string\" ? output.error_message : \"接口未说明原因\";\n      throw Object.assign(new Error(\"生成失败：\" + reason), { code: \"MEDIA_TASK_FAILED\" });\n    }\n    if (status === \"Expired\") {\n      throw Object.assign(new Error(\"任务已过期，请重新发起\"), { code: \"MEDIA_TASK_FAILED\" });\n    }\n    if (status === \"Cancelled\" || status === \"Canceled\") {\n      throw Object.assign(new Error(\"任务已被取消\"), { code: \"MEDIA_TASK_FAILED\" });\n    }\n    // 除上述终态外都按「还在处理中」继续轮询（例如平台新增的 moderating 之类状态），\n    // 避免因为状态名不认识就提前报错；真正的失败仍由 Failure/Expired 分支处理。\n    await new Promise<void>((resolve) => {\n      const timer = setTimeout(resolve, POLL_INTERVAL);\n      context.signal?.addEventListener(\n        \"abort\",\n        () => {\n          clearTimeout(timer);\n          resolve();\n        },\n        { once: true },\n      );\n    });\n  }\n}\n\nasync function runVideoTask(context: Context, request: VideoRequest, apiKey: string, skeleton: VideoSkeleton): Promise<MediaAsset[]> {\n  const handle = await submitTask(context, { model: request.model, input: skeleton.input, parameters: skeleton.parameters }, apiKey);\n  await context.saveTaskData?.({ kind: \"modelVerseVideo\", taskId: handle.taskId, model: request.model, deadline: Date.now() + VIDEO_TOTAL_TIMEOUT });\n  const urls = await waitForTask(context, handle, VIDEO_TOTAL_TIMEOUT);\n  return urls.map((url) => ({ mediaType: \"video\" as MediaType, type: \"url\" as const, url, mimeType: \"\" }));\n}\n\n/** MiniMax H3：https://cp.compshare.cn/minimax/v2，content 数组 + 顶层参数。 */\nasync function buildH3Content(context: Context, request: VideoRequest, content: Record<string, unknown>[]): Promise<VideoReferenceLabels> {\n  const mode = normalizeMode(request.mode);\n  const modeLower = mode.toLowerCase();\n  const images = request.images ?? [];\n  const videos = request.videos ?? [];\n  const audios = request.audios ?? [];\n  const labels: VideoReferenceLabels = { image: [], video: [], audio: [] };\n  const isReference = modeLower.indexOf(\"reference\") !== -1 || images.length > 1 || videos.length > 0 || audios.length > 0;\n  if (isReference) {\n    if (images.length > 9) {\n      throw new Error(\"MiniMax H3 最多支持 9 张参考图\");\n    }\n    if (videos.length > 3) {\n      throw new Error(\"MiniMax H3 最多支持 3 个参考视频\");\n    }\n    if (audios.length > 3) {\n      throw new Error(\"MiniMax H3 最多支持 3 段参考音频\");\n    }\n    if (images.length + videos.length + audios.length > 12) {\n      throw new Error(\"MiniMax H3 的参考素材合计最多 12 个\");\n    }\n    if (audios.length > 0 && images.length === 0 && videos.length === 0) {\n      throw new Error(\"参考音频不能单独使用，请同时提供至少一张参考图或一个参考视频\");\n    }\n    for (const image of images) {\n      content.push({ type: \"image_url\", image_url: { url: toImageUrl(image, \"image/png\") }, role: \"reference_image\" });\n      labels.image.push(`<Picture ${labels.image.length + 1}>`);\n    }\n    for (const video of videos) {\n      const url = ensureHttpUrl(video.type === \"url\" ? video.url : \"\");\n      if (!url) {\n        throw new Error(\"MiniMax H3 的参考视频目前只支持 HTTP(S) 地址\");\n      }\n      content.push({ type: \"video_url\", video_url: { url }, role: \"reference_video\" });\n      labels.video.push(`<Video ${labels.video.length + 1}>`);\n    }\n    for (const audio of audios) {\n      content.push({ type: \"audio_url\", audio_url: { url: await toAudioUrl(context, audio) }, role: \"reference_audio\" });\n      labels.audio.push(`<Audio ${labels.audio.length + 1}>`);\n    }\n    return labels;\n  }\n  // 首尾帧模式：最多一张首帧 + 一张尾帧，且不能与参考素材混用\n  if (request.firstFrame) {\n    content.push({ type: \"image_url\", image_url: { url: toImageUrl(request.firstFrame, \"image/png\") }, role: \"first_frame\" });\n    labels.firstFrame = \"首帧\";\n  }\n  if (request.lastFrame) {\n    content.push({ type: \"image_url\", image_url: { url: toImageUrl(request.lastFrame, \"image/png\") }, role: \"last_frame\" });\n    labels.lastFrame = \"尾帧\";\n  }\n  if (!request.firstFrame && !request.lastFrame && images.length > 0) {\n    content.push({ type: \"image_url\", image_url: { url: toImageUrl(images[0], \"image/png\") }, role: \"first_frame\" });\n    labels.image.push(\"首帧\");\n  }\n  return labels;\n}\n\nasync function generateH3Video(context: Context, request: VideoRequest, apiKey: string): Promise<MediaAsset[]> {\n  const prompt = request.prompt ? request.prompt.trim() : \"\";\n  const images = request.images ?? [];\n  const videos = request.videos ?? [];\n  const audios = request.audios ?? [];\n  const hasFrame = request.firstFrame !== undefined || request.lastFrame !== undefined;\n  if (!prompt && !hasFrame && images.length === 0 && videos.length === 0 && audios.length === 0) {\n    throw new Error(\"请先填写视频提示词，或提供首帧/参考素材\");\n  }\n  if (request.duration !== undefined && (request.duration < 4 || request.duration > 30)) {\n    throw new Error(\"MiniMax H3 的视频时长需要在 4 到 30 秒之间\");\n  }\n  const resolutions = [\"480P\", \"768P\", \"1080P\", \"2K\", \"4K\"];\n  let resolution = \"768P\";\n  if (request.resolution !== undefined && request.resolution.trim()) {\n    resolution = request.resolution.trim().toUpperCase();\n    if (resolutions.indexOf(resolution) === -1) {\n      throw new Error(\"MiniMax H3 的分辨率只支持 480P、768P、1080P、2K、4K\");\n    }\n  }\n  const ratios = [\"adaptive\", \"21:9\", \"16:9\", \"4:3\", \"1:1\", \"3:4\", \"9:16\"];\n  let ratio = \"\";\n  if (request.ratio !== undefined && request.ratio.trim()) {\n    ratio = request.ratio.trim();\n    if (ratios.indexOf(ratio) === -1) {\n      throw new Error(\"MiniMax H3 的画面比例只支持 adaptive、21:9、16:9、4:3、1:1、3:4、9:16\");\n    }\n  }\n  const other = request.other ?? {};\n  const content: Record<string, unknown>[] = [];\n  if (prompt) {\n    content.push({ type: \"text\", text: prompt });\n  }\n  const labels = await buildH3Content(context, request, content);\n  if (prompt) content[0]!.text = referencePrompt(request, labels);\n  const body: Record<string, unknown> = {\n    model: request.model,\n    content,\n    resolution,\n    duration: request.duration !== undefined ? Math.round(request.duration) : 5,\n  };\n  if (ratio) {\n    body.ratio = ratio;\n  }\n  // 提示词优化、Skill、静音、水印等按平台默认；如需开启可通过扩展参数传入\n  if (other.use_context_ir === true) {\n    body.use_context_ir = true;\n    if (typeof other.skill_id === \"string\" && other.skill_id) {\n      body.skill_id = other.skill_id;\n    }\n  }\n  if (other.mute_audio === true) {\n    body.mute_audio = true;\n  }\n  if (request.watermark !== undefined) {\n    body.aigc_watermark = request.watermark;\n  } else if (other.aigc_watermark === true) {\n    body.aigc_watermark = true;\n  }\n\n  const submitPayload = await requestJson(context, H3_BASE + \"/minimax/v2/video_generation\", {\n    method: \"POST\",\n    headers: authHeaders(apiKey),\n    body: JSON.stringify(body),\n    signal: createSignal(context, SUBMIT_TIMEOUT),\n  });\n  const taskId = typeof submitPayload.task_id === \"string\" ? submitPayload.task_id : \"\";\n  if (!taskId) {\n    throw new Error(\"提交 MiniMax H3 任务失败：接口未返回任务编号\");\n  }\n  await context.saveTaskData?.({ kind: \"h3Video\", taskId, model: request.model, deadline: Date.now() + H3_TOTAL_TIMEOUT });\n  return waitForH3Video(context, taskId, apiKey);\n}\n\nasync function waitForH3Video(context: Context, taskId: string, apiKey: string): Promise<MediaAsset[]> {\n  const deadline = Date.now() + H3_TOTAL_TIMEOUT;\n  while (true) {\n    if (context.signal?.aborted) {\n      throw new Error(\"已取消等待视频生成结果，远端任务可能仍在运行\");\n    }\n    if (Date.now() >= deadline) {\n      throw new Error(\"等待 MiniMax H3 视频结果超时，可以稍后重新发起\");\n    }\n    await new Promise<void>((resolve) => {\n      const timer = setTimeout(resolve, H3_POLL_INTERVAL);\n      context.signal?.addEventListener(\n        \"abort\",\n        () => {\n          clearTimeout(timer);\n          resolve();\n        },\n        { once: true },\n      );\n    });\n    if (context.signal?.aborted) {\n      throw new Error(\"已取消等待视频生成结果，远端任务可能仍在运行\");\n    }\n    const statusPayload = await requestJson(context, H3_BASE + \"/minimax/v2/query/video_generation/\" + encodeURIComponent(taskId), {\n      method: \"GET\",\n      headers: authHeaders(apiKey),\n      signal: createSignal(context, STATUS_TIMEOUT),\n    });\n    const task = statusPayload.task && typeof statusPayload.task === \"object\" ? (statusPayload.task as Record<string, unknown>) : undefined;\n    const status = task && typeof task.status === \"string\" ? task.status : \"\";\n    if (status === \"succeeded\") {\n      const contentField = task && task.content && typeof task.content === \"object\" ? (task.content as Record<string, unknown>) : undefined;\n      const url = contentField ? ensureHttpUrl(contentField.url) : \"\";\n      if (!url) {\n        throw new Error(\"MiniMax H3 任务已完成，但没有返回可用的视频地址\");\n      }\n      return [{ mediaType: \"video\" as MediaType, type: \"url\" as const, url, mimeType: \"\" }];\n    }\n    if (status === \"failed\") {\n      const failed = task && task.error && typeof task.error === \"object\" ? (task.error as Record<string, unknown>) : undefined;\n      const reason = failed && typeof failed.message === \"string\" ? failed.message : \"接口未说明原因\";\n      throw Object.assign(new Error(\"MiniMax H3 生成失败：\" + reason), { code: \"MEDIA_TASK_FAILED\" });\n    }\n    if (status === \"cancelled\") {\n      throw Object.assign(new Error(\"MiniMax H3 任务已被取消\"), { code: \"MEDIA_TASK_FAILED\" });\n    }\n    if (status === \"blocked\") {\n      const blocked = task && task.error && typeof task.error === \"object\" ? (task.error as Record<string, unknown>) : undefined;\n      const reason = blocked && typeof blocked.message === \"string\" ? blocked.message : \"内容未通过审核\";\n      throw Object.assign(new Error(\"MiniMax H3 任务被审核拦截：\" + reason), { code: \"MEDIA_TASK_FAILED\" });\n    }\n    // 其余状态（queued、running、moderating 等，含平台后续新增的排队/审核阶段）继续轮询，\n    // 直到成功、失败、被拦截，或到达总等待上限。\n  }\n}\n\nexport default {\n  id: \"compshare\",\n  label: \"优云智算（支持30秒）\",\n  icon: \"data:image/webp;base64,UklGRrIEAABXRUJQVlA4IKYEAACwHACdASqAAIAAPlEojkWjoqEUC4RUOAUEsZOACshg/IF9F9uuYENt15fvulv4nP+S/lfYO8xX7AetJ6L/QA/wHUO7xj+53oq3hpXLaX9PfNP8g2oN0ryI5xH8WBNYIxASaOpGWbHVhMRvffDAog2oVmCU+vla84NqXJGiLa51ZBlAnajgeDd5xodsqvUvGQfQhlnkJxos+18ksB+mszh7/L8eLkBBsP2HJaoWAYw8k1/nKoCh+S0qFY6+Iwg/Y09tMNh556MM9Z7/L7WQVU4ouPEscY/0ALZJhZ4tei+xRl6IertQnQqW/PgUJmcsAP79nJzusj9cFOfFWwhdNAIFr9+vv1hhKikDp6WFkU203jKYviAGyS+J4uQtQUMoW8aQAwghvdtOP93MJ6wasAcPa6A5QwIqRezhlJCfwV1ugcHA1WdIWulOwYn/y4MILLfa51Q6vXXxuYe/kZUMvkpa3aaHl4fsX6zrQSZY5qzPmpPpZ+1tFYDJP/y/rh6h9rK1aT/lQnX/FeSk4OO5/2WjXL0vWqVCWw1Kr29QxfQFaxM9noNALm8zW6Hk0JQLdUuBTtG7r7fPZV1fEybTq9WW9tzGReXxpYvi6RypTxLrAQC1O5d385YWaLWVFp1VSHAAutd0EIyGj4OMoQaOrneF0NVSX3krJiAITbJqXLe5ECt/lNYGoAt9Rybyej+YXQBIuEBn72/nnf90ztwvpSvMH/3MsfxF5o/WijNadedW1sY72FyVcOSmND6ZPVmgw/rEFPs1zAdfFhVX7JP9ffll0UknDyafjBdDMn7OGbiZ3DIsFJIqroxusWqEjizCrq4ds+TynGCPVQ/lp8//D6F8MmQ6R+aRn+f4yfTOj0RBeqfORZx4yM+7+bvIm7vRqJkPD7qLNL69IB32mrNe9o1T/gYHfcxMalvCUkLeWDDv5sQSUR3VMENHPlsSqaXOSC6AoVk9JYoTibLGc45B35u3an2nRXe9H8dQhNZ6MRpWhEmIEJ3oTVyCsTSfDTwm40dLormlbIJlROoyb011vm9l12kB0iROLxr96nk99vmiF8kY3QZcN2P/5SA3SqrncD3H5HTbvjzx5xvYmeb6F0EFpE/xI3/om1SiSR4O/bHOvkB15jaoIOzNmtX7PlAlYqspDgwRUyuH0nFepR/yx5JSOXmegKyiBuwz42YUmljSNrXasas6Wuz8y5egRWtvNi3HDtxURRkMCcDKIN5kUd7Zav0NT+rynTOSTN2SCmEm6At+NIP4qRCu9OXJAGw7+59ZNtDXK/IuwdWObWZo+b9wToBoypaMqyN/VKdnacmVMwzrEQK6mzqusSVDFExXBiHIdlyfiey59cQ5GLQD/lgnltTmEw6x8lj5YhnWhTUtQX8+96IShf4sDrtmtS5SA8uK+TNYjkTyvr0/7TulOe2n8Nd4JOyxp71t8k7Uwfo5bgpJR7UBgv2ZJgLU6t+zgOImh7hse1RE6ScNzhXpss0k5AMpMIqaz4wB36XHu3jPpLb1XyTv/CujPjDjUb2wOKJSerxrWjiZJekcLyy+MCaoWSUmF4kjKk6pNgDl0MkYdgeBTnCAAA==\",\n  version: \"2.0.2\",\n  readme:\n    \"优云智算\\n\\n**优云智算 API Key**：图片与视频模型用，获取地址 https://console.compshare.cn/light-gpu/api-keys\\n**MiniMax API Key**：只有 `MiniMax-H3` 用，获取地址 https://www.compshare.cn/video-studio\",\n  rules: [\n    {\n      type: \"input\",\n      field: \"apiKey\",\n      title: \"API Key\",\n      value: \"\",\n      props: { type: \"password\", showPassword: true, autocomplete: \"off\" },\n    },\n    {\n      type: \"input\",\n      field: \"minimaxApiKey\",\n      title: \"MiniMax API Key\",\n      value: \"\",\n      props: { type: \"password\", showPassword: true, autocomplete: \"off\" },\n    },\n  ],\n  models: [\n    {\n      id: \"MiniMax-H3\",\n      label: \"MiniMax H3（文/图/参考素材生视频 · 视频工作台）\",\n      type: \"video\",\n      mode: [\"text\", \"singleImage\", \"endFrameOptional\", [\"imageReference:9\", \"videoReference:3\", \"audioReference:3\"]],\n      audio: \"optional\",\n      imageRatios: [\"adaptive\", \"21:9\", \"16:9\", \"4:3\", \"1:1\", \"3:4\", \"9:16\"],\n      durationResolutionMap: [\n        {\n          duration: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30],\n          resolution: [\"480P\", \"768P\", \"1080P\", \"2K\", \"4K\"],\n        },\n      ],\n    },\n    {\n      id: \"doubao-seedream-5-0-pro-260628\",\n      label: \"doubao-seedream 5.0 Pro（文生图 / 多参考图）\",\n      type: \"image\",\n      mode: [\"text\", \"multiReference\"],\n      imageSizes: [\"1K\", \"1.5K\", \"2K\"],\n      imageRatios: [\"1:1\", \"4:3\", \"3:4\", \"16:9\", \"9:16\", \"3:2\", \"2:3\", \"21:9\"],\n    },\n    {\n      id: \"doubao-seedream-5-0-260128\",\n      label: \"doubao-seedream 5.0（文生图 / 多参考图）\",\n      type: \"image\",\n      mode: [\"text\", \"multiReference\"],\n      imageSizes: [\"2K\", \"3K\", \"4K\"],\n      imageRatios: [\"1:1\", \"4:3\", \"3:4\", \"16:9\", \"9:16\", \"3:2\", \"2:3\", \"21:9\"],\n    },\n    {\n      id: \"qwen-image-3.0\",\n      label: \"Qwen Image 3.0（文生图 / 参考图编辑）\",\n      type: \"image\",\n      mode: [\"text\", \"multiReference\"],\n      imageSizes: [\"1024x1024\", \"1536x1024\", \"1024x1536\", \"2048x2048\", \"1280x720\", \"720x1280\"],\n      imageRatios: [\"1:1\", \"4:3\", \"3:4\", \"16:9\", \"9:16\", \"3:2\", \"2:3\"],\n    },\n    {\n      id: \"qwen-image-3.0-pro\",\n      label: \"Qwen Image 3.0 Pro（文生图 / 参考图编辑）\",\n      type: \"image\",\n      mode: [\"text\", \"multiReference\"],\n      imageSizes: [\"1024x1024\", \"1536x1024\", \"1024x1536\", \"2048x2048\", \"1280x720\", \"720x1280\"],\n      imageRatios: [\"1:1\", \"4:3\", \"3:4\", \"16:9\", \"9:16\", \"3:2\", \"2:3\"],\n    },\n    {\n      id: \"gpt-image-2\",\n      label: \"gpt-image-2（文生图 / 单图编辑）\",\n      type: \"image\",\n      mode: [\"text\", \"singleImage\"],\n      imageSizes: [\"1K\", \"2K\", \"4K\"],\n      imageRatios: [\"1:1\", \"3:2\", \"2:3\", \"4:3\", \"3:4\", \"4:5\", \"5:4\", \"16:9\", \"9:16\", \"21:9\"],\n    },\n    {\n      id: \"Qwen/Qwen-Image\",\n      label: \"Qwen-Image（文生图）\",\n      type: \"image\",\n      mode: [\"text\"],\n      imageSizes: [\"1024x1024\", \"1280x720\", \"720x1280\", \"1536x1536\"],\n      imageRatios: [\"1:1\", \"4:3\", \"3:4\", \"16:9\", \"9:16\"],\n    },\n    {\n      id: \"Qwen/Qwen-Image-Edit\",\n      label: \"Qwen-Image-Edit（单图编辑）\",\n      type: \"image\",\n      mode: [\"singleImage\"],\n      imageSizes: [\"1024x1024\", \"1280x720\", \"720x1280\", \"1536x1536\"],\n      imageRatios: [\"1:1\", \"4:3\", \"3:4\", \"16:9\", \"9:16\"],\n    },\n    {\n      id: \"doubao-seedance-2-0-260128\",\n      label: \"doubao-seedance 2.0（文/图生视频 / 参考素材）\",\n      type: \"video\",\n      mode: [\"text\", \"singleImage\", \"startEndRequired\", [\"imageReference:9\", \"videoReference:3\", \"audioReference:3\"]],\n      audio: \"optional\",\n      imageRatios: [\"16:9\", \"4:3\", \"1:1\", \"3:4\", \"9:16\", \"21:9\", \"adaptive\"],\n      durationResolutionMap: [{ duration: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], resolution: [\"480p\", \"720p\", \"1080p\"] }],\n    },\n  ] satisfies ProviderModel[],\n  async generateImage(this: Context, request: ImageRequest): Promise<MediaAsset[]> {\n    this.signal?.throwIfAborted();\n    const model = typeof request.model === \"string\" ? request.model.trim() : \"\";\n    if (!model) {\n      throw new Error(\"未指定图片模型\");\n    }\n    const apiKey = requireModelVerseKey(this);\n    const protocol = imageProtocolOf(model);\n    ensureNoUnsupportedImageOptions(protocol, request);\n    try {\n      if (protocol === \"gemini\") {\n        return await generateGeminiImage(this, request, apiKey);\n      }\n      if (protocol === \"gpt\") {\n        return await generateGptImage(this, request, apiKey);\n      }\n      if (protocol === \"qwen3\") {\n        return await generateQwen3Image(this, request, apiKey);\n      }\n      return await generateOpenAiImage(this, request, apiKey);\n    } catch (error) {\n      throw friendlyError(error);\n    }\n  },\n  async generateVideo(this: Context, request: VideoRequest): Promise<MediaAsset[]> {\n    this.signal?.throwIfAborted();\n    const model = typeof request.model === \"string\" ? request.model.trim() : \"\";\n    if (!model) {\n      throw new Error(\"未指定视频模型\");\n    }\n    if (isH3Model(model)) {\n      const apiKey = requireH3Key(this);\n      try {\n        return await generateH3Video(this, request, apiKey);\n      } catch (error) {\n        throw friendlyError(error);\n      }\n    }\n    const apiKey = requireModelVerseKey(this);\n    const lower = model.toLowerCase();\n    const promptOptional = lower.indexOf(\"lip-sync\") !== -1 || lower.indexOf(\"extend\") !== -1;\n    const normalized: VideoRequest = Object.assign({}, request, {\n      prompt: request.prompt && request.prompt.trim() ? request.prompt : promptOptional ? \"\" : \"\",\n    });\n    if (!promptOptional && !normalized.prompt.trim()) {\n      throw new Error(\"请先填写视频提示词\");\n    }\n    const protocol = videoProtocolOf(model);\n    try {\n      if (protocol === \"hailuo\") {\n        return await runVideoTask(this, normalized, apiKey, await buildHailuoBody(this, normalized));\n      }\n      if (protocol === \"vidu\") {\n        return await runVideoTask(this, normalized, apiKey, await buildViduBody(this, normalized));\n      }\n      if (protocol === \"wan\") {\n        return await runVideoTask(this, normalized, apiKey, await buildWanBody(this, normalized));\n      }\n      return await runVideoTask(this, normalized, apiKey, await buildSeedanceBody(this, normalized));\n    } catch (error) {\n      throw friendlyError(error);\n    }\n  },\n  async resumeTask(this: Context, data: ProviderTaskData): Promise<MediaAsset[]> {\n    if ((data.kind !== \"modelVerseVideo\" && data.kind !== \"h3Video\") || typeof data.taskId !== \"string\" || !data.taskId\n      || typeof data.model !== \"string\" || !data.model || typeof data.deadline !== \"number\" || !Number.isFinite(data.deadline)) {\n      throw new Error(\"视频任务恢复数据无效\");\n    }\n    if (data.kind === \"h3Video\") return waitForH3Video(this, data.taskId, requireH3Key(this));\n    const urls = await waitForTask(this, { taskId: data.taskId, apiKey: requireModelVerseKey(this) }, VIDEO_TOTAL_TIMEOUT);\n    return urls.map((url) => ({ mediaType: \"video\", type: \"url\", url, mimeType: \"\" }));\n  },\n};\n", me = { class: "providerEditor" }, he = ["open"], ge = { class: "fileRow" }, _e = ["disabled"], ve = { class: "inspectRow" }, ye = { class: "sectionHeading" }, be = { class: "formGrid" }, xe = {
	key: 1,
	class: "advancedSettings"
}, Se = { class: "sectionHeading modelHeading" }, Ce = { class: "modelCount" }, we = { class: "dialogActions" }, Te = { class: "modelLimits" }, Ee = /*#__PURE__*/ x(/* @__PURE__ */ p({
	__name: "providerEditor",
	props: /*@__PURE__*/ e({
		kind: {},
		initial: {},
		saving: { type: Boolean },
		error: {},
		inspect: { type: Function }
	}, {
		modelValue: {
			type: Boolean,
			default: !1
		},
		modelModifiers: {}
	}),
	emits: /*@__PURE__*/ e(["save", "reload"], ["update:modelValue"]),
	setup(e, { emit: t }) {
		let s = e, d = i(e, "modelValue"), p = t, x = [
			{
				kind: "text",
				id: "deepSeek",
				label: "DeepSeek",
				source: ue
			},
			{
				kind: "media",
				id: "apiMart",
				label: "APIMart",
				source: de
			},
			{
				kind: "media",
				id: "metaso",
				label: "秘塔",
				source: fe
			},
			{
				kind: "media",
				id: "compshare",
				label: "优刻得",
				source: pe
			}
		], C = f(() => x.filter((e) => e.kind === s.kind)), E = y("manual"), D = f(() => [
			...s.kind === "text" ? [{
				label: S("手动配置"),
				value: "manual"
			}] : [],
			{
				label: S("内置预设"),
				value: "preset"
			},
			{
				label: S("粘贴代码"),
				value: "code"
			},
			{
				label: S("文件导入"),
				value: "file"
			}
		]), j = y(""), N = y(""), F = y(""), I = y(""), oe = y(), R = y({
			kind: s.kind,
			id: "",
			label: "",
			config: {}
		}), z = te(), V = y([]), H = te([]), U = y({}), W = te(), G = y("{}"), K = y({
			apiUrl: "",
			apiKey: "",
			protocol: "openai-completions"
		}), q = y(!1), J = y(""), Y = f(() => s.saving || q.value), Ee = f(() => !!z.value && j.value.trim() === N.value.trim()), De = f(() => ({
			form: {
				labelPosition: "top",
				disabled: Y.value
			},
			submitBtn: !1,
			resetBtn: !1
		})), X = y(), Oe = f(() => X.value === void 0 ? void 0 : V.value[X.value]), ke = y(!1), Z = y(!1), Q = y({
			id: "",
			label: ""
		}), Ae = y(""), je, Me = {}, Ne = 0;
		function $(e) {
			return JSON.parse(JSON.stringify(e));
		}
		function Pe(e) {
			return S(e === "text" ? "文本" : e === "image" ? "图片" : e === "video" ? "视频" : "音频");
		}
		function Fe(e) {
			z.value = $(e), R.value = {
				kind: e.kind,
				id: e.id,
				label: e.label,
				source: e.source,
				config: $(e.config)
			}, V.value = $(e.models), H.value = ce.copyRules(e.rules ?? []), U.value = $(e.config), W.value = void 0, G.value = JSON.stringify(e.config.headers ?? {}, null, 2), K.value = {
				apiUrl: String(e.config.apiUrl ?? ""),
				apiKey: String(e.config.apiKey ?? ""),
				protocol: String(e.config.protocol ?? "openai-completions")
			}, j.value = e.source ?? j.value, N.value = j.value;
		}
		a(d, (e) => {
			We(), Ne++, e && (J.value = "", I.value = "", z.value = void 0, R.value = {
				kind: s.kind,
				id: "",
				label: "",
				config: {}
			}, V.value = [], j.value = N.value = "", U.value = {}, H.value = [], W.value = void 0, G.value = "{}", K.value = {
				apiUrl: "",
				apiKey: "",
				protocol: "openai-completions"
			}, E.value = s.initial?.source ? "code" : s.kind === "text" ? "manual" : "preset", s.initial ? Fe(s.initial) : s.kind === "media" && Ie(C.value[0]?.id ?? ""));
		}, { immediate: !0 });
		function Ie(e) {
			let t = {};
			if (s.initial) try {
				t = Re();
			} catch (e) {
				J.value = e instanceof Error ? e.message : S("保存供应商失败");
				return;
			}
			F.value = e, j.value = C.value.find((t) => t.id === e)?.source ?? "", z.value = void 0, V.value = [], H.value = [], U.value = $(t), R.value = {
				kind: s.kind,
				id: s.initial?.id ?? "",
				label: s.initial?.label ?? "",
				config: t
			}, J.value = "";
		}
		async function Le(e) {
			let t = e.target, n = t.files?.[0];
			if (t.value = "", !n) return;
			let r = ++Ne;
			try {
				if (!n.name.toLowerCase().endsWith(".ts") || n.size > 2097152) throw Error(S("请选择不超过 2 MB 的 TypeScript 供应商文件"));
				let e = await n.text();
				if (!d.value || r !== Ne) return;
				j.value = e, I.value = n.name, J.value = "";
			} catch (e) {
				J.value = e instanceof Error ? e.message : S("读取供应商代码失败");
			}
		}
		function Re() {
			let e = {
				...$(R.value.config),
				...$(W.value?.formData() ?? U.value)
			};
			if (s.kind === "text") {
				e.apiUrl = K.value.apiUrl.trim(), e.protocol = K.value.protocol, (E.value === "manual" || !H.value.length) && (e.apiKey = K.value.apiKey);
				let t;
				try {
					t = JSON.parse(G.value);
				} catch {
					throw Error(S("请求头必须是 JSON 对象"));
				}
				if (!t || typeof t != "object" || Array.isArray(t) || Object.values(t).some((e) => typeof e != "string")) throw Error(S("请求头必须是 JSON 对象"));
				e.headers = t, e.models = V.value.map(({ type: e, ...t }) => t);
			}
			return e;
		}
		async function ze(e) {
			if (Y.value || !j.value.trim()) return;
			je?.abort();
			let t = new AbortController();
			je = t, q.value = !0, J.value = "";
			try {
				let n = z.value ? Re() : $(R.value.config);
				if (s.kind === "text" && j.value !== N.value) {
					let { apiUrl: e, protocol: t, models: r, headers: i, maxRequestImageBytes: a, maxRequestBytes: o, ...s } = n;
					n = s;
				}
				let r = await s.inspect({
					kind: s.kind,
					source: j.value,
					config: n,
					...e ? { models: e } : {}
				}, t.signal);
				if (t.signal.aborted || !d.value) return;
				if (s.initial && (r.id !== s.initial.id || r.kind !== s.initial.kind)) throw Error(S("不能修改已有供应商的 ID"));
				Fe(r);
			} catch (e) {
				t.signal.aborted || (J.value = e instanceof Error ? e.message : S("解析供应商失败"));
			} finally {
				je === t && (je = void 0, q.value = !1);
			}
		}
		function Be(e) {
			if (Y.value) return;
			if (X.value = e, s.kind === "media") {
				ke.value = !0;
				return;
			}
			let { id: t, label: n, type: r, contextWindow: i, maxOutputTokens: a, ...o } = (e === void 0 ? void 0 : V.value[e]) ?? {};
			Me = o, Q.value = {
				id: String(t ?? ""),
				label: String(n ?? ""),
				...typeof i == "number" ? { contextWindow: i } : {},
				...typeof a == "number" ? { maxOutputTokens: a } : {}
			}, Ae.value = "", Z.value = !0;
		}
		function Ve() {
			let e = Q.value.id.trim(), t = Q.value.label.trim();
			if (!e || !t) {
				Ae.value = S("请填写显示名称和模型 ID");
				return;
			}
			if (V.value.some((t, n) => n !== X.value && t.id === e)) {
				Ae.value = S("模型 ID 不能重复");
				return;
			}
			let { contextWindow: n, maxOutputTokens: r } = Q.value;
			if ([n, r].some((e) => e != null && (!Number.isSafeInteger(e) || e < 1))) {
				Ae.value = S("模型配置无效");
				return;
			}
			let i = {
				...Me,
				id: e,
				label: t,
				type: "text",
				...n == null ? {} : { contextWindow: n },
				...r == null ? {} : { maxOutputTokens: r }
			};
			X.value === void 0 ? V.value.push(i) : V.value.splice(X.value, 1, i), Z.value = !1;
		}
		async function He(e) {
			let t = $(V.value);
			X.value === void 0 ? t.push(e) : t.splice(X.value, 1, e), await ze(t);
		}
		function Ue() {
			if (!Y.value) {
				J.value = "";
				try {
					if (E.value !== "manual" && !Ee.value) throw Error(S("请先解析修改后的供应商代码"));
					let e = R.value.id.trim(), t = R.value.label.trim();
					if (!e || !t) throw Error(S("请填写供应商 ID 和显示名称"));
					let n = Re();
					if (s.kind === "text" && !K.value.apiUrl.trim()) throw Error(S("请填写接口地址"));
					p("save", {
						kind: s.kind,
						id: e,
						label: t,
						...E.value === "manual" ? {} : { source: j.value },
						config: n
					});
				} catch (e) {
					J.value = e instanceof Error ? e.message : S("保存供应商失败");
				}
			}
		}
		function We() {
			let e = je;
			je = void 0, q.value = !1, e?.abort();
		}
		function Ge() {
			We(), Ne++, W.value = void 0, ke.value = Z.value = !1, R.value.config = {}, U.value = {}, K.value.apiKey = "";
		}
		return ee(Ge), (t, i) => (m(), l(h, null, [
			n(o(B), {
				modelValue: d.value,
				"onUpdate:modelValue": i[17] ||= (e) => d.value = e,
				title: e.initial ? o(S)("编辑供应商") : o(S)("添加供应商"),
				width: "min(860px, calc(100vw - 32px))",
				alignCenter: "",
				appendToBody: "",
				destroyOnClose: "",
				closeOnClickModal: !1,
				closeOnPressEscape: !Y.value,
				showClose: !Y.value,
				onClosed: Ge
			}, {
				footer: g(() => [c("div", we, [n(o(P), {
					disabled: Y.value,
					onClick: i[15] ||= (e) => p("reload")
				}, {
					default: g(() => [r(_(o(S)("重新加载")), 1)]),
					_: 1
				}, 8, ["disabled"]), c("div", null, [n(o(P), {
					disabled: Y.value,
					onClick: i[16] ||= (e) => d.value = !1
				}, {
					default: g(() => [r(_(o(S)("取消")), 1)]),
					_: 1
				}, 8, ["disabled"]), n(o(P), {
					type: "primary",
					loading: e.saving,
					disabled: Y.value || E.value !== "manual" && !Ee.value,
					onClick: Ue
				}, {
					default: g(() => [r(_(o(S)("保存")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])])])]),
				default: g(() => [c("div", me, [n(o(re), {
					labelPosition: "top",
					disabled: Y.value,
					onSubmit: i[14] ||= ne(() => {}, ["prevent"])
				}, {
					default: g(() => [c("details", {
						class: "sourceDetails",
						open: !e.initial || E.value !== "manual" && !Ee.value
					}, [
						c("summary", null, _(o(S)(E.value === "manual" ? "配置方式" : "供应商代码")), 1),
						n(o(T), { label: o(S)("配置方式") }, {
							default: g(() => [n(o(L), {
								modelValue: E.value,
								"onUpdate:modelValue": i[0] ||= (e) => E.value = e,
								options: D.value,
								disabled: Y.value,
								block: "",
								ariaLabel: o(S)("配置方式")
							}, null, 8, [
								"modelValue",
								"options",
								"disabled",
								"ariaLabel"
							])]),
							_: 1
						}, 8, ["label"]),
						E.value === "manual" ? b("v-if", !0) : (m(), l(h, { key: 0 }, [
							E.value === "preset" ? (m(), v(o(T), {
								key: 0,
								label: o(S)("内置供应商"),
								for: "providerPreset"
							}, {
								default: g(() => [n(o(O), {
									id: "providerPreset",
									modelValue: F.value,
									"onUpdate:modelValue": i[1] ||= (e) => F.value = e,
									disabled: Y.value,
									onChange: Ie
								}, {
									default: g(() => [(m(!0), l(h, null, u(C.value, (e) => (m(), v(o(k), {
										key: e.id,
										value: e.id,
										label: e.label
									}, null, 8, ["value", "label"]))), 128))]),
									_: 1
								}, 8, ["modelValue", "disabled"])]),
								_: 1
							}, 8, ["label"])) : b("v-if", !0),
							E.value === "file" ? (m(), v(o(T), {
								key: 1,
								label: o(S)("供应商文件")
							}, {
								default: g(() => [c("div", ge, [
									c("input", {
										ref_key: "fileInput",
										ref: oe,
										type: "file",
										accept: ".ts",
										hidden: "",
										disabled: Y.value,
										onChange: Le
									}, null, 40, _e),
									n(o(w), {
										modelValue: I.value,
										readonly: "",
										"aria-label": o(S)("供应商文件")
									}, null, 8, ["modelValue", "aria-label"]),
									n(o(P), {
										disabled: Y.value,
										onClick: i[2] ||= (e) => oe.value?.click()
									}, {
										default: g(() => [r(_(o(S)("选择文件")), 1)]),
										_: 1
									}, 8, ["disabled"])
								])]),
								_: 1
							}, 8, ["label"])) : b("v-if", !0),
							n(o(T), {
								label: o(S)("供应商代码"),
								for: "providerSource"
							}, {
								default: g(() => [n(o(w), {
									id: "providerSource",
									modelValue: j.value,
									"onUpdate:modelValue": i[3] ||= (e) => j.value = e,
									type: "textarea",
									dir: "ltr",
									rows: 8,
									resize: "vertical",
									spellcheck: "false"
								}, null, 8, ["modelValue"])]),
								_: 1
							}, 8, ["label"]),
							c("div", ve, [c("span", null, _(o(S)("复用现有 TypeScript 供应商格式，解析后配置连接与上游模型。")), 1), n(o(P), {
								loading: q.value,
								disabled: Y.value || !j.value.trim(),
								onClick: i[4] ||= (e) => ze()
							}, {
								default: g(() => [r(_(o(S)("解析供应商")), 1)]),
								_: 1
							}, 8, ["loading", "disabled"])])
						], 64))
					], 8, he), E.value === "manual" || Ee.value ? (m(), l(h, { key: 0 }, [
						c("div", ye, [c("h3", null, _(o(S)("连接配置")), 1), z.value?.version ? (m(), v(o(se), {
							key: 0,
							size: "small",
							type: "info"
						}, {
							default: g(() => [r("v" + _(z.value.version), 1)]),
							_: 1
						})) : b("v-if", !0)]),
						c("div", be, [
							n(o(T), {
								label: o(S)("供应商 ID"),
								for: "providerId",
								required: ""
							}, {
								default: g(() => [n(o(w), {
									id: "providerId",
									modelValue: R.value.id,
									"onUpdate:modelValue": i[5] ||= (e) => R.value.id = e,
									readonly: !!e.initial || E.value !== "manual",
									maxlength: 96
								}, null, 8, ["modelValue", "readonly"])]),
								_: 1
							}, 8, ["label"]),
							n(o(T), {
								label: o(S)("显示名称"),
								for: "providerLabel",
								required: ""
							}, {
								default: g(() => [n(o(w), {
									id: "providerLabel",
									modelValue: R.value.label,
									"onUpdate:modelValue": i[6] ||= (e) => R.value.label = e,
									readonly: E.value !== "manual",
									maxlength: 128
								}, null, 8, ["modelValue", "readonly"])]),
								_: 1
							}, 8, ["label"]),
							e.kind === "text" ? (m(), l(h, { key: 0 }, [
								n(o(T), {
									label: o(S)("接口地址"),
									for: "providerApiUrl",
									required: ""
								}, {
									default: g(() => [n(o(w), {
										id: "providerApiUrl",
										modelValue: K.value.apiUrl,
										"onUpdate:modelValue": i[7] ||= (e) => K.value.apiUrl = e,
										dir: "ltr",
										type: "url"
									}, null, 8, ["modelValue"])]),
									_: 1
								}, 8, ["label"]),
								n(o(T), {
									label: o(S)("接口协议"),
									for: "providerProtocol",
									required: ""
								}, {
									default: g(() => [n(o(O), {
										id: "providerProtocol",
										modelValue: K.value.protocol,
										"onUpdate:modelValue": i[8] ||= (e) => K.value.protocol = e
									}, {
										default: g(() => [
											n(o(k), {
												value: "openai-completions",
												label: "OpenAI Chat Completions"
											}),
											n(o(k), {
												value: "openai-responses",
												label: "OpenAI Responses"
											}),
											n(o(k), {
												value: "anthropic-messages",
												label: "Anthropic Messages"
											})
										]),
										_: 1
									}, 8, ["modelValue"])]),
									_: 1
								}, 8, ["label"]),
								E.value === "manual" || !H.value.length ? (m(), v(o(T), {
									key: 0,
									class: "wideField",
									label: o(S)("API Key"),
									for: "providerApiKey"
								}, {
									default: g(() => [n(o(w), {
										id: "providerApiKey",
										modelValue: K.value.apiKey,
										"onUpdate:modelValue": i[9] ||= (e) => K.value.apiKey = e,
										type: "password",
										showPassword: "",
										autocomplete: "off"
									}, null, 8, ["modelValue"])]),
									_: 1
								}, 8, ["label"])) : b("v-if", !0)
							], 64)) : b("v-if", !0)
						]),
						H.value.length ? (m(), v(o(ce), {
							key: 0,
							modelValue: U.value,
							"onUpdate:modelValue": i[10] ||= (e) => U.value = e,
							api: W.value,
							"onUpdate:api": i[11] ||= (e) => W.value = e,
							rule: H.value,
							option: De.value
						}, null, 8, [
							"modelValue",
							"api",
							"rule",
							"option"
						])) : b("v-if", !0),
						e.kind === "text" ? (m(), l("details", xe, [c("summary", null, _(o(S)("自定义请求头")), 1), n(o(w), {
							modelValue: G.value,
							"onUpdate:modelValue": i[12] ||= (e) => G.value = e,
							type: "textarea",
							dir: "ltr",
							rows: 3,
							resize: "vertical",
							"aria-label": o(S)("自定义请求头")
						}, null, 8, ["modelValue", "aria-label"])])) : b("v-if", !0),
						c("div", Se, [c("h3", null, [r(_(o(S)("上游模型")) + " ", 1), c("span", Ce, _(V.value.length), 1)]), n(o(P), {
							disabled: Y.value,
							onClick: i[13] ||= (e) => Be()
						}, {
							default: g(() => [r(_(o(S)("添加模型")), 1)]),
							_: 1
						}, 8, ["disabled"])]),
						n(o(ae), {
							data: V.value,
							rowKey: "id",
							emptyText: o(S)("暂无模型")
						}, {
							default: g(() => [
								n(o(A), {
									prop: "id",
									label: o(S)("模型 ID"),
									minWidth: "200"
								}, null, 8, ["label"]),
								n(o(A), {
									prop: "label",
									label: o(S)("显示名称"),
									minWidth: "170"
								}, null, 8, ["label"]),
								n(o(A), {
									label: o(S)("类型"),
									width: "90"
								}, {
									default: g(({ row: e }) => [r(_(Pe(e.type)), 1)]),
									_: 1
								}, 8, ["label"]),
								n(o(A), {
									label: o(S)("操作"),
									width: "90",
									align: "right"
								}, {
									default: g(({ $index: e }) => [n(o(P), {
										link: "",
										type: "primary",
										disabled: Y.value,
										onClick: (t) => Be(e)
									}, {
										default: g(() => [r(_(o(S)("编辑")), 1)]),
										_: 1
									}, 8, ["disabled", "onClick"])]),
									_: 1
								}, 8, ["label"])
							]),
							_: 1
						}, 8, ["data", "emptyText"])
					], 64)) : b("v-if", !0)]),
					_: 1
				}, 8, ["disabled"]), J.value || e.error ? (m(), v(o(ie), {
					key: 0,
					class: "formError",
					title: J.value || e.error,
					type: "error",
					closable: !1,
					showIcon: ""
				}, null, 8, ["title"])) : b("v-if", !0)])]),
				_: 1
			}, 8, [
				"modelValue",
				"title",
				"closeOnPressEscape",
				"showClose"
			]),
			n(le, {
				modelValue: ke.value,
				"onUpdate:modelValue": i[18] ||= (e) => ke.value = e,
				model: Oe.value,
				models: V.value,
				onConfirmed: He
			}, null, 8, [
				"modelValue",
				"model",
				"models"
			]),
			n(o(B), {
				modelValue: Z.value,
				"onUpdate:modelValue": i[24] ||= (e) => Z.value = e,
				title: X.value === void 0 ? o(S)("添加模型") : o(S)("编辑模型"),
				width: "min(560px, calc(100vw - 32px))",
				alignCenter: "",
				appendToBody: "",
				destroyOnClose: "",
				closeOnClickModal: !1
			}, {
				footer: g(() => [n(o(P), { onClick: i[23] ||= (e) => Z.value = !1 }, {
					default: g(() => [r(_(o(S)("取消")), 1)]),
					_: 1
				}), n(o(P), {
					type: "primary",
					onClick: Ve
				}, {
					default: g(() => [r(_(o(S)("保存")), 1)]),
					_: 1
				})]),
				default: g(() => [n(o(re), {
					class: "textModelForm",
					labelPosition: "top",
					onSubmit: ne(Ve, ["prevent"])
				}, {
					default: g(() => [
						n(o(T), {
							label: o(S)("模型 ID"),
							for: "upstreamTextModelId",
							required: ""
						}, {
							default: g(() => [n(o(w), {
								id: "upstreamTextModelId",
								modelValue: Q.value.id,
								"onUpdate:modelValue": i[19] ||= (e) => Q.value.id = e,
								maxlength: 256
							}, null, 8, ["modelValue"])]),
							_: 1
						}, 8, ["label"]),
						n(o(T), {
							label: o(S)("显示名称"),
							for: "upstreamTextModelLabel",
							required: ""
						}, {
							default: g(() => [n(o(w), {
								id: "upstreamTextModelLabel",
								modelValue: Q.value.label,
								"onUpdate:modelValue": i[20] ||= (e) => Q.value.label = e,
								maxlength: 128
							}, null, 8, ["modelValue"])]),
							_: 1
						}, 8, ["label"]),
						c("div", Te, [n(o(T), {
							label: o(S)("上下文窗口"),
							for: "upstreamTextContext"
						}, {
							default: g(() => [n(o(M), {
								id: "upstreamTextContext",
								modelValue: Q.value.contextWindow,
								"onUpdate:modelValue": i[21] ||= (e) => Q.value.contextWindow = e,
								min: 1,
								precision: 0,
								controlsPosition: "right"
							}, null, 8, ["modelValue"])]),
							_: 1
						}, 8, ["label"]), n(o(T), {
							label: o(S)("最大输出 Token"),
							for: "upstreamTextOutput"
						}, {
							default: g(() => [n(o(M), {
								id: "upstreamTextOutput",
								modelValue: Q.value.maxOutputTokens,
								"onUpdate:modelValue": i[22] ||= (e) => Q.value.maxOutputTokens = e,
								min: 1,
								precision: 0,
								controlsPosition: "right"
							}, null, 8, ["modelValue"])]),
							_: 1
						}, 8, ["label"])]),
						Ae.value ? (m(), v(o(ie), {
							key: 0,
							title: Ae.value,
							type: "error",
							closable: !1
						}, null, 8, ["title"])) : b("v-if", !0)
					]),
					_: 1
				})]),
				_: 1
			}, 8, ["modelValue", "title"])
		], 64));
	}
}), [["__scopeId", "data-v-75ad39ae"]]), De = { class: "providersPage" }, X = { class: "pageHeading" }, Oe = { class: "headingActions" }, ke = {
	key: 1,
	class: "cloudSection",
	"aria-labelledby": "providerCloudTitle"
}, Z = { class: "sectionHeading" }, Q = { id: "providerCloudTitle" }, Ae = {
	key: 0,
	class: "credentialHint"
}, je = ["aria-busy"], Me = { class: "providerIdentity" }, Ne = { class: "modelsSummary" }, $ = { class: "modelCount" }, Pe = { class: "modelNames" }, Fe = /*#__PURE__*/ x(/* @__PURE__ */ p({
	__name: "providers",
	props: {
		request: { type: Function },
		enabled: { type: Boolean },
		saving: { type: Boolean },
		creationUrl: {}
	},
	emits: ["sessionExpired"],
	setup(e, { emit: i }) {
		let a = e, u = i, p = te([]), h = y(0), x = y(!1), E = y(!1), D = y(!1), O = y(!1), k = y(!1), M = y(""), I = y("text"), L = y(""), R = y(!1), z = y("text"), B = te(), V = y(""), H = y(!1), U = f(() => E.value || D.value || O.value || H.value || a.saving), ce = f(() => p.value.filter((e) => e.kind === I.value)), W = new AbortController(), G;
		function K(e) {
			return JSON.stringify([e.kind, e.id]);
		}
		function q(e) {
			return e.models.slice(0, 3).map((e) => e.label).join(" · ");
		}
		function J(e) {
			p.value = e.providers, h.value = e.revision, k.value = e.cloudConfigured, x.value = !0;
		}
		function Y(e, t) {
			return e?.status === 401 && u("sessionExpired"), e instanceof Error ? e.message : t;
		}
		async function le() {
			E.value = !0, L.value = "";
			try {
				let e = await a.request({
					method: "GET",
					url: "/api/multiTenant/providers/get",
					signal: W.signal
				});
				W.signal.aborted || J(e);
			} catch (e) {
				W.signal.aborted || (L.value = Y(e, S("读取供应商配置失败")));
			} finally {
				E.value = !1;
			}
		}
		async function ue() {
			if (!U.value) {
				if (R.value) {
					H.value = !0;
					try {
						await N.confirm(({ close: e }) => (G = e, t("p", S("重新加载会放弃当前编辑，是否继续？"))), S("重新加载"), {
							type: "warning",
							confirmButtonText: S("重新加载"),
							cancelButtonText: S("取消"),
							closeOnClickModal: !1
						});
					} catch {
						return;
					} finally {
						G = void 0, H.value = !1;
					}
					R.value = !1;
				}
				W.signal.aborted || await le();
			}
		}
		function de(e) {
			!U.value && x.value && I.value !== "cloud" && (z.value = I.value === "media" ? "media" : "text", B.value = e ? JSON.parse(JSON.stringify(e)) : void 0, V.value = "", R.value = !0);
		}
		async function fe(e, t) {
			try {
				return await a.request({
					method: "POST",
					url: "/api/multiTenant/providers/inspect",
					data: e,
					signal: t
				});
			} catch (e) {
				throw Error(Y(e, S("解析供应商失败")), { cause: e });
			}
		}
		async function pe(e) {
			if (!U.value && x.value && R.value) {
				D.value = !0, V.value = "";
				try {
					let t = p.value.map((e) => ({
						kind: e.kind,
						id: e.id,
						label: e.label,
						...e.source ? { source: e.source } : {},
						config: e.config
					})), n = B.value;
					if (n) {
						if (e.kind !== n.kind || e.id !== n.id) throw Error(S("不能修改已有供应商的 ID"));
						let r = t.findIndex((e) => K(e) === K(n));
						if (r < 0) throw Error(S("供应商配置已变更，请重新加载"));
						t.splice(r, 1, e);
					} else {
						if (t.some((t) => K(t) === K(e))) throw Error(S("供应商 ID 不能重复"));
						t.push(e);
					}
					let r = await a.request({
						method: "PUT",
						url: "/api/multiTenant/providers/save",
						data: {
							providers: t,
							expectedRevision: h.value
						},
						signal: W.signal
					});
					if (W.signal.aborted) return;
					J(r), R.value = !1, C.success(S("供应商配置已保存"));
				} catch (e) {
					W.signal.aborted || (V.value = Y(e, S("保存供应商失败")));
				} finally {
					D.value = !1;
				}
			}
		}
		async function me() {
			if (U.value || !x.value || !k.value && !M.value.trim()) return;
			O.value = !0, L.value = "";
			let e = M.value.trim();
			try {
				let t = await a.request({
					method: "POST",
					url: "/api/multiTenant/models/cloud",
					data: {
						...e ? { token: e } : {},
						expectedRevision: h.value
					},
					signal: W.signal
				});
				if (W.signal.aborted) return;
				h.value = t.revision, k.value = t.cloudConfigured, C.success(S("云端模型已同步"));
			} catch (e) {
				W.signal.aborted || (L.value = Y(e, S("同步云端模型失败")));
			} finally {
				M.value = "", O.value = !1;
			}
		}
		return d(le), ee(() => {
			G?.(), W.abort(), M.value = "", p.value = [], B.value = void 0;
		}), (e, t) => (m(), l("article", De, [
			c("header", X, [c("div", null, [c("h1", null, _(o(S)("供应商管理")), 1), c("p", null, _(o(S)("配置模型连接与上游能力，再由模型路由发布给创作端。")), 1)]), c("div", Oe, [n(o(P), {
				loading: E.value,
				disabled: U.value,
				onClick: ue
			}, {
				default: g(() => [r(_(o(S)("重新加载")), 1)]),
				_: 1
			}, 8, ["loading", "disabled"]), I.value === "cloud" ? b("v-if", !0) : (m(), v(o(P), {
				key: 0,
				type: "primary",
				disabled: U.value || !x.value,
				onClick: t[0] ||= (e) => de()
			}, {
				default: g(() => [r(_(o(S)("添加供应商")), 1)]),
				_: 1
			}, 8, ["disabled"]))])]),
			L.value ? (m(), v(o(ie), {
				key: 0,
				class: "requestError",
				title: L.value,
				type: "error",
				closable: !1,
				showIcon: ""
			}, null, 8, ["title"])) : b("v-if", !0),
			n(o(oe), {
				modelValue: I.value,
				"onUpdate:modelValue": t[1] ||= (e) => I.value = e,
				class: "providerTabs"
			}, {
				default: g(() => [
					n(o(F), {
						label: o(S)("文本供应商"),
						name: "text"
					}, null, 8, ["label"]),
					n(o(F), {
						label: o(S)("媒体供应商"),
						name: "media"
					}, null, 8, ["label"]),
					n(o(F), {
						label: o(S)("Toonflow 云端"),
						name: "cloud"
					}, null, 8, ["label"])
				]),
				_: 1
			}, 8, ["modelValue"]),
			I.value === "cloud" ? (m(), l("section", ke, [
				c("header", Z, [c("h2", Q, _(o(S)("Toonflow 云端凭据")), 1), n(o(se), {
					type: k.value ? "success" : "info",
					size: "small"
				}, {
					default: g(() => [r(_(k.value ? o(S)("已配置") : o(S)("未配置")), 1)]),
					_: 1
				}, 8, ["type"])]),
				c("p", null, _(o(S)("使用平台专用云端凭据同步上游模型，凭据不会返回创作端。")), 1),
				n(o(re), {
					class: "cloudForm",
					labelPosition: "top",
					disabled: U.value || !x.value,
					onSubmit: ne(me, ["prevent"])
				}, {
					default: g(() => [n(o(T), {
						class: "tokenField",
						label: o(S)("云端访问令牌"),
						for: "providerCloudToken"
					}, {
						default: g(() => [n(o(w), {
							id: "providerCloudToken",
							modelValue: M.value,
							"onUpdate:modelValue": t[2] ||= (e) => M.value = e,
							type: "password",
							autocomplete: "off",
							maxlength: 16384
						}, null, 8, ["modelValue"])]),
						_: 1
					}, 8, ["label"]), n(o(P), {
						nativeType: "submit",
						loading: O.value,
						disabled: U.value || !x.value || !k.value && !M.value.trim()
					}, {
						default: g(() => [r(_(o(S)("保存并同步云端")), 1)]),
						_: 1
					}, 8, ["loading", "disabled"])]),
					_: 1
				}, 8, ["disabled"]),
				k.value ? (m(), l("p", Ae, _(o(S)("留空时沿用已保存的云端凭据。")), 1)) : b("v-if", !0)
			])) : s((m(), l("section", {
				key: 2,
				class: "providerList",
				"aria-busy": E.value
			}, [n(o(ae), {
				data: ce.value,
				rowKey: K,
				emptyText: o(S)("暂无供应商")
			}, {
				default: g(() => [
					n(o(A), {
						label: o(S)("供应商"),
						minWidth: "220"
					}, {
						default: g(({ row: e }) => [c("div", Me, [c("strong", null, _(e.label), 1), c("span", null, _(e.id), 1)])]),
						_: 1
					}, 8, ["label"]),
					n(o(A), {
						label: o(S)("配置来源"),
						minWidth: "150"
					}, {
						default: g(({ row: e }) => [n(o(se), {
							type: "info",
							effect: "plain"
						}, {
							default: g(() => [r(_(e.source ? o(S)("TypeScript 供应商") : o(S)("手动连接")), 1)]),
							_: 2
						}, 1024)]),
						_: 1
					}, 8, ["label"]),
					n(o(A), {
						label: o(S)("上游模型"),
						minWidth: "250"
					}, {
						default: g(({ row: e }) => [c("div", Ne, [c("span", $, _(e.models.length), 1), c("span", Pe, _(q(e)), 1)])]),
						_: 1
					}, 8, ["label"]),
					n(o(A), {
						label: o(S)("操作"),
						width: "100",
						align: "right"
					}, {
						default: g(({ row: e }) => [n(o(P), {
							link: "",
							type: "primary",
							disabled: U.value,
							onClick: (t) => de(e)
						}, {
							default: g(() => [r(_(o(S)("编辑")), 1)]),
							_: 1
						}, 8, ["disabled", "onClick"])]),
						_: 1
					}, 8, ["label"])
				]),
				_: 1
			}, 8, ["data", "emptyText"])], 8, je)), [[o(j), E.value]]),
			n(o(Ee), {
				modelValue: R.value,
				"onUpdate:modelValue": t[3] ||= (e) => R.value = e,
				kind: z.value,
				initial: B.value,
				saving: D.value,
				error: V.value,
				inspect: fe,
				onSave: pe,
				onReload: ue
			}, null, 8, [
				"modelValue",
				"kind",
				"initial",
				"saving",
				"error"
			])
		]));
	}
}), [["__scopeId", "data-v-11d55fb4"]]);
//#endregion
export { Fe as default };
