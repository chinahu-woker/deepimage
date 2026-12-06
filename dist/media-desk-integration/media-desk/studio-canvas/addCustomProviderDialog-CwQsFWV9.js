import { $ as e, B as t, D as n, E as r, Ft as i, Ht as a, On as o, _ as s, b as c, bt as l, g as u, gn as d, it as f, k as p, mt as m, o as h, qt as g, rr as _, v, vn as y, xn as b, y as x } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { f as S, i as C, r as w } from "./vue-3IWJ3Axe.js";
import { Q as T, u as E } from "./settings-Ci12Jcpo.js";
import "./css-CUtb0eh_.js";
import { c as ee, g as D, i as te, l as ne } from "./css-Db6J0MvD.js";
import { t as O } from "./checkbox-BqPWZ3qi.js";
import { r as re, t as ie, u as ae } from "./css-Bn5Ipzhv.js";
import { t as oe } from "./input-number-ge-8_DcR.js";
import { t as se } from "./css-CFMUdYTC.js";
import { n as ce, t as le } from "./table-v2-CEWMvSg_.js";
import { t as ue } from "./dialog-z2-XCXnh.js";
import { t as de } from "./text-BxEyDY5s.js";
import "./css-CSUI_5et.js";
import { t as fe } from "./IconChevronDown-Dc9qjTJF.js";
import { t as pe } from "./IconChevronUp-HbrbFzY4.js";
import { t as me } from "./IconDownload-DwcIg4rg.js";
import { t as k } from "./IconPlus-C8zihjLO.js";
import { t as he } from "./IconSearch-C37NMjtX.js";
import { t as A } from "./IconTrash-Wm7BZKvu.js";
import "./css-CJXt1ZY6.js";
import "./css-CXiajL4l.js";
import "./css-BQk4dQoO.js";
import "./css-C5lqwMPS.js";
import "./css-BryKHUrm.js";
import "./css-DNAbeYml.js";
import "./css-DFHh_-sL.js";
import { n as j } from "./languageModel-n7mI9WF5.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/apps/server/src/lib/modelReasoning.ts
var M = [
	"off",
	"minimal",
	"low",
	"medium",
	"high",
	"xhigh",
	"max"
], ge = { class: "formGrid" }, _e = { class: "headersEditor" }, ve = { class: "modelHeader" }, ye = { class: "modelList" }, N = { class: "modelRow" }, P = {
	key: 0,
	class: "modelSettings"
}, be = { class: "formGrid tokenSettings" }, xe = {
	key: 0,
	class: "reasoningSettings"
}, Se = ["aria-label"], Ce = { class: "reasoningMappings" }, we = { class: "reasoningLevel" }, Te = { class: "reasoningKey" }, Ee = { class: "modelResults" }, F = /*#__PURE__*/ S(/* @__PURE__ */ p({
	__name: "addCustomProviderDialog",
	props: /*@__PURE__*/ e({ provider: {} }, {
		modelValue: {
			type: Boolean,
			default: !1
		},
		modelModifiers: {}
	}),
	emits: ["update:modelValue"],
	setup(e) {
		let p = e, S = i(e, "modelValue"), F = y(), I = d({
			id: "",
			label: "",
			apiUrl: "",
			protocol: "openai-completions",
			apiKey: "",
			headers: []
		}), L = y([]), R = y(/* @__PURE__ */ new Set()), z = b([]), B = y(/* @__PURE__ */ new Set()), V = y(""), H = y(!1), U = {
			get off() {
				return C("关闭");
			},
			get minimal() {
				return C("最小");
			},
			get low() {
				return C("低");
			},
			get medium() {
				return C("中");
			},
			get high() {
				return C("高");
			},
			get xhigh() {
				return C("极高");
			},
			get max() {
				return C("最高");
			}
		}, De = [
			"openai-completions",
			"openai-responses",
			"anthropic-messages"
		], W = u(() => new Set(L.value.map((e) => e.id.trim()))), G = u(() => {
			let e = V.value.trim().toLowerCase();
			return e ? z.value.filter((t) => `${t.id} ${t.label}`.toLowerCase().includes(e)) : z.value;
		}), Oe = u(() => [
			{
				key: "selection",
				width: 42,
				cellRenderer: ({ rowData: e }) => t(O, {
					modelValue: B.value.has(e.id),
					disabled: W.value.has(e.id),
					ariaLabel: w`选择 ${e.id}`,
					onChange: (t) => {
						t ? B.value.add(e.id) : B.value.delete(e.id);
					}
				})
			},
			{
				key: "id",
				dataKey: "id",
				get title() {
					return C("模型 ID");
				},
				width: 240,
				flexGrow: 1
			},
			{
				key: "label",
				dataKey: "label",
				get title() {
					return C("显示名称");
				},
				width: 200,
				flexGrow: 1
			}
		]), K = y(!1), q = y(!1), J = y(""), Y, ke = {
			id: [{
				required: !0,
				get message() {
					return C("请输入 Provider ID");
				},
				trigger: "blur"
			}, {
				pattern: /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/,
				get message() {
					return C("仅支持字母、数字、点、下划线和短横线");
				},
				trigger: "blur"
			}],
			get label() {
				return [{
					required: !0,
					whitespace: !0,
					message: C("请输入显示名称"),
					trigger: "blur"
				}];
			},
			apiUrl: [{
				validator: (e, t, n) => {
					try {
						let e = new URL(t);
						if (!["http:", "https:"].includes(e.protocol) || e.username || e.password || e.search || e.hash) throw Error();
						n();
					} catch {
						n(Error(C("请输入有效的 HTTP API 基础地址，不包含查询参数")));
					}
				},
				trigger: "blur"
			}],
			headers: [{
				validator: (e, t, n) => {
					try {
						Z(), n();
					} catch (e) {
						n(e);
					}
				},
				trigger: "blur"
			}]
		};
		a(S, (e) => {
			if (e) {
				if (X(), p.provider) {
					let { models: e, id: t, label: n, apiUrl: r, protocol: i, apiKey: a, headers: o } = p.provider;
					Object.assign(I, {
						id: t,
						label: n,
						apiUrl: r,
						protocol: i,
						apiKey: a
					}), I.headers = Object.entries(o ?? {}).map(([e, t]) => ({
						key: crypto.randomUUID(),
						name: e,
						value: t
					})), L.value = e.map((e) => ({
						...e,
						key: crypto.randomUUID()
					}));
				}
			} else Y?.abort(), K.value = !1;
		}, { immediate: !0 }), f(() => Y?.abort()), a([
			() => I.id,
			() => I.apiUrl,
			() => I.protocol,
			() => I.apiKey
		], () => Y?.abort()), a(() => I.headers, () => Y?.abort(), { deep: !0 });
		function X() {
			Object.assign(I, {
				id: "",
				label: "",
				apiUrl: "",
				protocol: "openai-completions",
				apiKey: ""
			}), I.headers = [], L.value = [], R.value = /* @__PURE__ */ new Set(), z.value = [], B.value = /* @__PURE__ */ new Set(), V.value = "", J.value = "";
		}
		function Ae() {
			I.headers.push({
				key: crypto.randomUUID(),
				name: "",
				value: ""
			});
		}
		function Z() {
			let e = [], t = /* @__PURE__ */ new Set();
			for (let n of I.headers) {
				let r = n.name.trim();
				if (r || !/^[\t ]*$/.test(n.value)) {
					if (!r) throw Error(C("请输入请求头名称"));
					if (!/^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/.test(r)) throw Error(C("请求头名称只能包含字母、数字和 HTTP 标记字符"));
					if (t.has(r.toLowerCase())) throw Error(C("请求头名称不能重复（不区分大小写）"));
					if (!/^[\t\x20-\x7e\x80-\xff]*$/.test(n.value)) throw Error(C("请求头值不能包含控制字符、换行或非 Latin1 字符"));
					t.add(r.toLowerCase()), e.push([r, n.value]);
				}
			}
			return e.length ? Object.fromEntries(e) : void 0;
		}
		async function je() {
			if (q.value || !await F.value?.validateField(["apiUrl", "headers"]).catch(() => !1)) return;
			q.value = !0, J.value = "";
			let e = new AbortController();
			Y = e;
			try {
				let { data: t } = await T.post("/api/providers/models", {
					apiUrl: I.apiUrl.trim(),
					protocol: I.protocol,
					apiKey: I.apiKey.trim(),
					headers: Z()
				}, {
					signal: e.signal,
					timeout: 35e3
				});
				if (e.signal.aborted) return;
				if (t.code !== 200 || !Array.isArray(t.data)) throw Error(t.message || C("获取模型列表失败"));
				z.value = t.data, B.value = /* @__PURE__ */ new Set(), V.value = "", K.value = !0;
			} catch (t) {
				e.signal.aborted || (J.value = T.isAxiosError(t) ? t.response?.data?.message || C("获取模型列表失败，请检查连接配置") : t instanceof Error ? t.message : C("获取模型列表失败"));
			} finally {
				q.value = !1;
			}
		}
		function Me() {
			let e = new Set(W.value);
			for (let t of z.value) B.value.has(t.id) && !e.has(t.id) && (L.value.push({
				...t,
				key: crypto.randomUUID()
			}), e.add(t.id));
			K.value = !1;
		}
		function Ne() {
			let e = crypto.randomUUID();
			L.value.push({
				key: e,
				id: "",
				label: ""
			});
		}
		function Q(e) {
			return e.reasoningEfforts === void 0 ? "inherit" : e.reasoningEfforts === !1 ? "disabled" : "custom";
		}
		function Pe(e, t) {
			e.reasoningEfforts = t === "inherit" ? void 0 : t !== "disabled" && {};
		}
		function $(e, t) {
			return !!e.reasoningEfforts && Object.hasOwn(e.reasoningEfforts, t);
		}
		function Fe(e, t) {
			return e.reasoningEfforts && e.reasoningEfforts[t] || "";
		}
		function Ie(e, t, n) {
			let r = { ...e.reasoningEfforts || {} };
			n ? r[t] = t === "off" ? null : t : delete r[t], e.reasoningEfforts = r;
		}
		function Le(e, t, n) {
			e.reasoningEfforts = {
				...e.reasoningEfforts || {},
				[t]: t === "off" && !n ? null : n
			};
		}
		async function Re() {
			if (q.value || (J.value = "", H.value || !await F.value?.validate().catch(() => !1))) return;
			if (I.id.toLowerCase() === "toonflow") {
				J.value = C("toonflow 为账号供应商保留 ID，请使用其他 ID");
				return;
			}
			let e = p.provider?.id, t = L.value.map((e) => e.id.trim());
			if (t.some((e) => !e) || new Set(t).size !== t.length) {
				J.value = C("模型 ID 不能为空或重复");
				return;
			}
			if (L.value.some((e) => [e.contextWindow, e.maxOutputTokens].some((e) => e != null && (!Number.isSafeInteger(e) || e < 1)))) {
				J.value = C("token 限制必须为正整数或留空");
				return;
			}
			for (let e of L.value) {
				let t = e.reasoningEfforts;
				if (t) {
					if (!Object.keys(t).some((e) => e !== "off")) {
						J.value = C("{0} 请至少启用一个思考档位，或选择继承目录 / 禁用", { 0: e.id });
						return;
					}
					if (Object.entries(t).some(([e, t]) => (e !== "off" || t !== null) && (typeof t != "string" || !t.trim()))) {
						J.value = C("{0} 的思考档位接口值不能为空，只有 off 可以留空", { 0: e.id });
						return;
					}
				}
			}
			H.value = !0;
			try {
				let t = {
					...I,
					label: I.label.trim(),
					apiUrl: I.apiUrl.trim(),
					apiKey: I.apiKey.trim(),
					headers: Z(),
					models: L.value.map(({ key: e, ...t }) => ({
						...t,
						id: t.id.trim(),
						label: t.label.trim() || t.id.trim(),
						contextWindow: t.contextWindow ?? void 0,
						maxOutputTokens: t.maxOutputTokens ?? void 0,
						reasoningEfforts: t.reasoningEfforts ? Object.fromEntries(Object.entries(t.reasoningEfforts).map(([e, t]) => [e, t === null ? null : t.trim()])) : t.reasoningEfforts
					}))
				};
				await E((n) => {
					let r = n.customProviders;
					if (r !== void 0 && !Array.isArray(r)) throw Error(C("已保存的供应商配置格式不正确"));
					if (j.some((n) => n.id !== e && n.id.toLowerCase() === t.id.toLowerCase()) || r?.some((n) => typeof n?.id == "string" && n.id !== e && n.id.toLowerCase() === t.id.toLowerCase())) throw Error(C("Provider ID 已存在"));
					if (e && !r?.some((t) => t.id === e)) throw Error(C("供应商已不存在"));
					return { customProviders: e ? r.map((n) => n.id === e ? {
						...n,
						...t
					} : n) : [...r ?? [], t] };
				}), S.value = !1;
			} catch (e) {
				J.value = e instanceof Error ? e.message : C("保存失败，请重试；当前填写的内容已保留");
			} finally {
				H.value = !1;
			}
		}
		return (t, i) => {
			let a = te, u = ne, d = ie, f = re, p = se, y = de, b = oe, w = D, T = ee, E = ae, j = ue, z = ce, W = le;
			return m(), c(h, null, [n(j, {
				modelValue: S.value,
				"onUpdate:modelValue": i[7] ||= (e) => S.value = e,
				title: e.provider ? o(C)("编辑供应商") : o(C)("添加自定义供应商"),
				width: "min(760px, 94vw)",
				alignCenter: "",
				appendToBody: "",
				destroyOnClose: "",
				closeOnClickModal: !1,
				closeOnPressEscape: !H.value,
				showClose: !H.value,
				onClosed: X
			}, {
				footer: g(() => [n(p, {
					disabled: H.value,
					onClick: i[6] ||= (e) => S.value = !1
				}, {
					default: g(() => [r(_(o(C)("取消")), 1)]),
					_: 1
				}, 8, ["disabled"]), n(p, {
					type: "primary",
					loading: H.value,
					disabled: q.value,
					onClick: Re
				}, {
					default: g(() => [r(_(e.provider ? o(C)("保存修改") : o(C)("确定添加供应商")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				default: g(() => [n(E, { maxHeight: "65vh" }, {
					default: g(() => [n(T, {
						ref_key: "providerForm",
						ref: F,
						model: I,
						rules: ke,
						labelPosition: "top",
						disabled: H.value,
						class: "customProviderForm"
					}, {
						default: g(() => [
							s("div", ge, [
								n(u, {
									label: "Provider ID",
									prop: "id"
								}, {
									default: g(() => [n(a, {
										modelValue: I.id,
										"onUpdate:modelValue": i[0] ||= (e) => I.id = e,
										placeholder: o(C)("例如 myProvider")
									}, null, 8, ["modelValue", "placeholder"])]),
									_: 1
								}),
								n(u, {
									label: o(C)("显示名称"),
									prop: "label"
								}, {
									default: g(() => [n(a, {
										modelValue: I.label,
										"onUpdate:modelValue": i[1] ||= (e) => I.label = e,
										placeholder: o(C)("供应商的显示名称")
									}, null, 8, ["modelValue", "placeholder"])]),
									_: 1
								}, 8, ["label"]),
								n(u, {
									label: o(C)("API 地址"),
									prop: "apiUrl"
								}, {
									default: g(() => [n(a, {
										modelValue: I.apiUrl,
										"onUpdate:modelValue": i[2] ||= (e) => I.apiUrl = e,
										dir: "ltr",
										placeholder: "https://api.example.com/v1"
									}, null, 8, ["modelValue"])]),
									_: 1
								}, 8, ["label"]),
								n(u, {
									label: o(C)("API 协议"),
									prop: "protocol"
								}, {
									default: g(() => [n(f, {
										modelValue: I.protocol,
										"onUpdate:modelValue": i[3] ||= (e) => I.protocol = e,
										"aria-label": o(C)("API 协议")
									}, {
										default: g(() => [(m(), c(h, null, l(De, (e) => n(d, {
											key: e,
											label: e,
											value: e
										}, null, 8, ["label", "value"])), 64))]),
										_: 1
									}, 8, ["modelValue", "aria-label"])]),
									_: 1
								}, 8, ["label"])
							]),
							n(u, {
								label: o(C)("API 密钥"),
								prop: "apiKey"
							}, {
								default: g(() => [n(a, {
									modelValue: I.apiKey,
									"onUpdate:modelValue": i[4] ||= (e) => I.apiKey = e,
									type: "password",
									dir: "ltr",
									showPassword: "",
									autocomplete: "off",
									placeholder: o(C)("本地无鉴权服务可留空")
								}, null, 8, ["modelValue", "placeholder"])]),
								_: 1
							}, 8, ["label"]),
							n(u, {
								label: o(C)("自定义请求头"),
								prop: "headers",
								class: "requestHeaders"
							}, {
								default: g(() => [s("div", _e, [(m(!0), c(h, null, l(I.headers, (e) => (m(), c("div", {
									key: e.key,
									class: "headerRow"
								}, [
									n(a, {
										modelValue: e.name,
										"onUpdate:modelValue": (t) => e.name = t,
										class: "headerName",
										dir: "ltr",
										autocomplete: "off",
										placeholder: o(C)("请求头名称"),
										"aria-label": o(C)("请求头名称")
									}, null, 8, [
										"modelValue",
										"onUpdate:modelValue",
										"placeholder",
										"aria-label"
									]),
									n(a, {
										modelValue: e.value,
										"onUpdate:modelValue": (t) => e.value = t,
										type: "password",
										dir: "ltr",
										showPassword: "",
										autocomplete: "off",
										placeholder: o(C)("请求头值（可留空）"),
										"aria-label": o(C)("请求头值")
									}, null, 8, [
										"modelValue",
										"onUpdate:modelValue",
										"placeholder",
										"aria-label"
									]),
									n(p, {
										text: "",
										type: "danger",
										icon: o(A),
										"aria-label": o(C)("删除请求头"),
										onClick: (t) => I.headers = I.headers.filter((t) => t.key !== e.key)
									}, null, 8, [
										"icon",
										"aria-label",
										"onClick"
									])
								]))), 128)), n(p, {
									text: "",
									icon: o(k),
									onClick: Ae
								}, {
									default: g(() => [r(_(o(C)("添加请求头")), 1)]),
									_: 1
								}, 8, ["icon"])])]),
								_: 1
							}, 8, ["label"]),
							s("div", ve, [n(y, { tag: "strong" }, {
								default: g(() => [r(_(o(C)("模型列表")), 1)]),
								_: 1
							}), n(p, {
								icon: o(me),
								loading: q.value,
								onClick: i[5] ||= (e) => je()
							}, {
								default: g(() => [r(_(o(C)("获取模型列表")), 1)]),
								_: 1
							}, 8, ["icon", "loading"])]),
							s("div", ye, [(m(!0), c(h, null, l(L.value, (e) => (m(), c("div", {
								key: e.key,
								class: "modelItem"
							}, [s("div", N, [
								n(a, {
									modelValue: e.id,
									"onUpdate:modelValue": (t) => e.id = t,
									placeholder: o(C)("模型 ID"),
									"aria-label": o(C)("模型 ID")
								}, null, 8, [
									"modelValue",
									"onUpdate:modelValue",
									"placeholder",
									"aria-label"
								]),
								n(a, {
									modelValue: e.label,
									"onUpdate:modelValue": (t) => e.label = t,
									placeholder: o(C)("显示名称"),
									"aria-label": o(C)("模型显示名称")
								}, null, 8, [
									"modelValue",
									"onUpdate:modelValue",
									"placeholder",
									"aria-label"
								]),
								n(p, {
									text: "",
									icon: R.value.has(e.key) ? o(pe) : o(fe),
									"aria-expanded": R.value.has(e.key),
									"aria-label": o(C)("展开模型设置"),
									onClick: (t) => R.value.has(e.key) ? R.value.delete(e.key) : R.value.add(e.key)
								}, null, 8, [
									"icon",
									"aria-expanded",
									"aria-label",
									"onClick"
								]),
								n(p, {
									text: "",
									type: "danger",
									icon: o(A),
									"aria-label": o(C)("删除模型"),
									onClick: (t) => L.value = L.value.filter((t) => t.key !== e.key)
								}, null, 8, [
									"icon",
									"aria-label",
									"onClick"
								])
							]), R.value.has(e.key) ? (m(), c("div", P, [
								s("div", be, [n(u, { label: o(C)("上下文窗口") }, {
									default: g(() => [n(b, {
										modelValue: e.contextWindow,
										"onUpdate:modelValue": (t) => e.contextWindow = t,
										min: 1,
										max: 2 ** 53 - 1,
										precision: 0,
										controlsPosition: "right",
										placeholder: o(C)("未设置"),
										"aria-label": o(C)("上下文窗口")
									}, null, 8, [
										"modelValue",
										"onUpdate:modelValue",
										"max",
										"placeholder",
										"aria-label"
									])]),
									_: 2
								}, 1032, ["label"]), n(u, { label: o(C)("最大输出 token") }, {
									default: g(() => [n(b, {
										modelValue: e.maxOutputTokens,
										"onUpdate:modelValue": (t) => e.maxOutputTokens = t,
										min: 1,
										max: 2 ** 53 - 1,
										precision: 0,
										controlsPosition: "right",
										placeholder: o(C)("未设置"),
										"aria-label": o(C)("最大输出 token")
									}, null, 8, [
										"modelValue",
										"onUpdate:modelValue",
										"max",
										"placeholder",
										"aria-label"
									])]),
									_: 2
								}, 1032, ["label"])]),
								n(u, {
									class: "reasoningMode",
									label: o(C)("思考强度档位")
								}, {
									default: g(() => [n(f, {
										modelValue: Q(e),
										"aria-label": o(C)("思考强度配置方式"),
										"onUpdate:modelValue": (t) => Pe(e, t)
									}, {
										default: g(() => [
											n(d, {
												label: o(C)("继承模型目录"),
												value: "inherit"
											}, null, 8, ["label"]),
											n(d, {
												label: o(C)("禁用思考强度"),
												value: "disabled"
											}, null, 8, ["label"]),
											n(d, {
												label: o(C)("自定义档位"),
												value: "custom"
											}, null, 8, ["label"])
										]),
										_: 1
									}, 8, [
										"modelValue",
										"aria-label",
										"onUpdate:modelValue"
									])]),
									_: 2
								}, 1032, ["label"]),
								Q(e) === "custom" ? (m(), c("div", xe, [
									s("div", {
										class: "reasoningChoices",
										"aria-label": o(C)("支持的思考档位")
									}, [(m(!0), c(h, null, l(o(M), (t) => (m(), v(o(O), {
										key: t,
										class: "reasoningChoice",
										border: "",
										modelValue: $(e, t),
										"onUpdate:modelValue": (n) => Ie(e, t, !!n)
									}, {
										default: g(() => [r(_(U[t]), 1)]),
										_: 2
									}, 1032, ["modelValue", "onUpdate:modelValue"]))), 128))], 8, Se),
									n(y, {
										type: "info",
										size: "small"
									}, {
										default: g(() => [r(_(o(C)("勾选支持的档位并填写接口值；off 可留空，不指定强度值。")), 1)]),
										_: 1
									}),
									s("div", Ce, [(m(!0), c(h, null, l(o(M).filter((t) => $(e, t)), (t) => (m(), c("div", {
										key: t,
										class: "reasoningRow"
									}, [s("div", we, [s("span", null, _(U[t]), 1), s("span", Te, _(t), 1)]), n(a, {
										modelValue: Fe(e, t),
										placeholder: t === "off" ? o(C)("留空使用协议默认值") : o(C)("接口值，例如 {0}", { 0: t }),
										"aria-label": o(C)("{0} 接口值", { 0: t }),
										"onUpdate:modelValue": (n) => Le(e, t, n)
									}, null, 8, [
										"modelValue",
										"placeholder",
										"aria-label",
										"onUpdate:modelValue"
									])]))), 128))])
								])) : x("v-if", !0)
							])) : x("v-if", !0)]))), 128))]),
							n(p, {
								class: "manualAdd",
								icon: o(k),
								onClick: Ne
							}, {
								default: g(() => [r(_(o(C)("手动添加模型")), 1)]),
								_: 1
							}, 8, ["icon"]),
							J.value ? (m(), v(w, {
								key: 0,
								title: J.value,
								type: "error",
								closable: !1,
								showIcon: ""
							}, null, 8, ["title"])) : x("v-if", !0)
						]),
						_: 1
					}, 8, ["model", "disabled"])]),
					_: 1
				})]),
				_: 1
			}, 8, [
				"modelValue",
				"title",
				"closeOnPressEscape",
				"showClose"
			]), n(j, {
				modelValue: K.value,
				"onUpdate:modelValue": i[10] ||= (e) => K.value = e,
				title: o(C)("选择要添加的模型"),
				width: "min(680px, 92vw)",
				alignCenter: "",
				appendToBody: "",
				destroyOnClose: ""
			}, {
				footer: g(() => [n(p, { onClick: i[9] ||= (e) => K.value = !1 }, {
					default: g(() => [r(_(o(C)("取消")), 1)]),
					_: 1
				}), n(p, {
					type: "primary",
					disabled: !B.value.size,
					onClick: Me
				}, {
					default: g(() => [r(_(o(C)("添加勾选的模型（{0}）", { 0: B.value.size })), 1)]),
					_: 1
				}, 8, ["disabled"])]),
				default: g(() => [
					n(a, {
						modelValue: V.value,
						"onUpdate:modelValue": i[8] ||= (e) => V.value = e,
						clearable: "",
						prefixIcon: o(he),
						placeholder: o(C)("搜索模型 ID 或显示名称"),
						"aria-label": o(C)("搜索模型")
					}, null, 8, [
						"modelValue",
						"prefixIcon",
						"placeholder",
						"aria-label"
					]),
					s("div", Ee, [n(W, null, {
						default: g(({ height: e, width: t }) => [n(z, {
							columns: Oe.value,
							data: G.value,
							width: t,
							height: e,
							rowHeight: 38,
							headerHeight: 36,
							rowKey: "id",
							fixed: ""
						}, null, 8, [
							"columns",
							"data",
							"width",
							"height"
						])]),
						_: 1
					})]),
					n(y, { type: "info" }, {
						default: g(() => [r(_(o(C)("{0} 个结果，已勾选 {1} 个", {
							0: G.value.length,
							1: B.value.size
						})), 1)]),
						_: 1
					})
				]),
				_: 1
			}, 8, ["modelValue", "title"])], 64);
		};
	}
}), [["__scopeId", "data-v-c583566b"]]);
//#endregion
export { F as default };
