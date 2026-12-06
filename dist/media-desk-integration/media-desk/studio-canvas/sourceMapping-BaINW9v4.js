import { D as e, E as t, On as n, _ as r, b as i, bt as a, ct as o, g as s, it as c, k as l, mt as u, o as d, qt as f, rr as p, v as m, vn as h, y as g } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { w as _ } from "./runtime-dom.esm-bundler-1XdSNyTz.js";
import { f as v, i as y } from "./vue-3IWJ3Axe.js";
import { t as b } from "./css-CoqusTRR.js";
import { c as x, g as S } from "./css-Db6J0MvD.js";
import { r as C, t as w } from "./css-Bn5Ipzhv.js";
import { t as T } from "./message-box-CGz96cXi.js";
import { t as E } from "./css-CFMUdYTC.js";
import { t as D } from "./skeleton-B6-_mWHY.js";
import "./css-BQk4dQoO.js";
import "./css-C5lqwMPS.js";
import "./css-DNAbeYml.js";
import "./css-DDQPRYL-.js";
import "./css-9d6CCgpd.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/packages/multiTenant/adminWeb/pages/sourceMapping.vue?vue&type=script&setup=true&lang.ts
var O = { class: "sourceMappingPage" }, k = { class: "pageHeading" }, A = { class: "mappingText" }, j = ["for"], M = ["id"], N = { class: "pageActions" }, P = /*#__PURE__*/ v(/* @__PURE__ */ l({
	__name: "sourceMapping",
	props: {
		request: { type: Function },
		enabled: { type: Boolean },
		saving: { type: Boolean },
		creationUrl: {}
	},
	emits: ["sessionExpired"],
	setup(l, { emit: v }) {
		let P = l, F = v, I = s(() => [
			{
				key: "providers",
				label: y("供应商来源"),
				description: y("文本与媒体供应商来源。")
			},
			{
				key: "plugins",
				label: y("插件市场"),
				description: y("插件目录与市场数据。")
			},
			{
				key: "community",
				label: y("社区内容"),
				description: y("作品、广告与赞助等社区内容。")
			}
		]), L = h(null), R = h(null), z = h(0), B = h(!0), V = h(!1), H = h(!1), U = h(""), W = new AbortController(), G = s(() => B.value || V.value || H.value || P.saving), K = s(() => L.value !== null && R.value !== null && I.value.some((e) => L.value[e.key] !== R.value[e.key]));
		function q(e) {
			L.value = { ...e.mappings }, R.value = { ...e.mappings }, z.value = e.revision;
		}
		function J(e, t) {
			W.signal.aborted || (e?.status === 401 && F("sessionExpired"), U.value = e instanceof Error ? e.message : t);
		}
		async function Y() {
			B.value = !0, U.value = "";
			try {
				let e = await P.request({
					method: "GET",
					url: "/api/multiTenant/sourceMapping/get",
					signal: W.signal
				});
				W.signal.aborted || q(e);
			} catch (e) {
				J(e, y("读取数据源映射失败"));
			} finally {
				B.value = !1;
			}
		}
		async function X() {
			if (!G.value) {
				if (K.value) {
					H.value = !0;
					try {
						await T.confirm(y("重新加载会放弃未保存的映射修改，是否继续？"), y("重新加载"), {
							confirmButtonText: y("重新加载"),
							cancelButtonText: y("取消"),
							type: "warning"
						});
					} catch {
						return;
					} finally {
						H.value = !1;
					}
				}
				W.signal.aborted || await Y();
			}
		}
		async function Z() {
			if (!G.value && K.value && L.value) {
				V.value = !0, U.value = "";
				try {
					let e = await P.request({
						method: "PUT",
						url: "/api/multiTenant/sourceMapping/save",
						data: {
							mappings: { ...L.value },
							expectedRevision: z.value
						},
						signal: W.signal
					});
					if (W.signal.aborted) return;
					q(e), b.success(y("映射草稿已保存"));
				} catch (e) {
					J(e, y("保存数据源映射失败"));
				} finally {
					V.value = !1;
				}
			}
		}
		return o(Y), c(() => {
			W.abort(), H.value && T.close();
		}), (o, s) => (u(), i("article", O, [
			r("header", k, [r("h1", null, p(n(y)("数据源映射")), 1), r("p", null, p(n(y)("为业务能力选择由多租户后端处理，或经后端转发至 Toonflow 云端。")), 1)]),
			e(n(S), {
				class: "draftNotice",
				title: n(y)("本页保存其他业务来源草稿；模型请求使用“模型路由”中的已启用映射。"),
				type: "info",
				closable: !1,
				showIcon: ""
			}, null, 8, ["title"]),
			U.value ? (u(), m(n(S), {
				key: 0,
				class: "requestError",
				title: U.value,
				type: "error",
				closable: !1,
				showIcon: ""
			}, null, 8, ["title"])) : g("v-if", !0),
			B.value && !L.value ? (u(), m(n(D), {
				key: 1,
				class: "loadingPanel",
				rows: 6,
				animated: "",
				"aria-busy": "true"
			})) : g("v-if", !0),
			L.value ? (u(), m(n(x), {
				key: 2,
				class: "mappingForm",
				disabled: G.value,
				onSubmit: _(Z, ["prevent"])
			}, {
				default: f(() => [(u(!0), i(d, null, a(I.value, (t) => (u(), i("div", {
					key: t.key,
					class: "mappingRow"
				}, [r("div", A, [r("label", { for: `sourceMapping${t.key}` }, p(t.label), 9, j), r("p", { id: `sourceMappingDescription${t.key}` }, p(t.description), 9, M)]), e(n(C), {
					id: `sourceMapping${t.key}`,
					modelValue: L.value[t.key],
					"onUpdate:modelValue": (e) => L.value[t.key] = e,
					"aria-label": t.label,
					"aria-describedby": `sourceMappingDescription${t.key}`
				}, {
					default: f(() => [e(n(w), {
						value: "backend",
						label: n(y)("多租户后端处理")
					}, null, 8, ["label"]), e(n(w), {
						value: "toonflowCloud",
						label: n(y)("Toonflow 云端")
					}, null, 8, ["label"])]),
					_: 1
				}, 8, [
					"id",
					"modelValue",
					"onUpdate:modelValue",
					"aria-label",
					"aria-describedby"
				])]))), 128))]),
				_: 1
			}, 8, ["disabled"])) : g("v-if", !0),
			r("footer", N, [e(n(E), {
				disabled: G.value,
				loading: B.value,
				onClick: X
			}, {
				default: f(() => [t(p(n(y)("重新加载")), 1)]),
				_: 1
			}, 8, ["disabled", "loading"]), L.value ? (u(), m(n(E), {
				key: 0,
				type: "primary",
				disabled: G.value || !K.value,
				loading: V.value,
				onClick: Z
			}, {
				default: f(() => [t(p(n(y)("保存草稿")), 1)]),
				_: 1
			}, 8, ["disabled", "loading"])) : g("v-if", !0)])
		]));
	}
}), [["__scopeId", "data-v-5112ba3a"]]);
//#endregion
export { P as default };
