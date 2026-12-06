import { D as e, On as t, _ as n, b as r, g as i, k as a, mt as o, rr as s, y as c } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { f as l, i as u } from "./vue-3IWJ3Axe.js";
import { t as d } from "./switch-DKyDRniS.js";
import "./css-BU7-_ZyR.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/packages/multiTenant/adminWeb/pages/configuration.vue?vue&type=script&setup=true&lang.ts
var f = { class: "configurationPage" }, p = { class: "pageHeading" }, m = {
	class: "serviceSection",
	"aria-labelledby": "configurationServiceTitle"
}, h = { id: "configurationServiceTitle" }, g = ["aria-busy"], _ = { class: "settingText" }, v = { for: "configurationMultiTenantEnabled" }, y = { id: "configurationEnabledDescription" }, b = { class: "preservationNote" }, x = ["aria-busy"], S = { class: "settingText" }, C = { for: "configurationRegistrationEnabled" }, w = { id: "configurationRegistrationDescription" }, T = {
	class: "accessSection",
	"aria-labelledby": "configurationAccessTitle"
}, E = { id: "configurationAccessTitle" }, D = { class: "accessList" }, O = { class: "accessRow" }, k = {
	key: 0,
	class: "accessRow"
}, A = { dir: "ltr" }, j = /*#__PURE__*/ l(/* @__PURE__ */ a({
	__name: "configuration",
	props: {
		enabled: { type: Boolean },
		saving: { type: Boolean },
		registrationEnabled: { type: Boolean },
		registrationSaving: { type: Boolean },
		creationUrl: {}
	},
	emits: [
		"changeEnabled",
		"changeRegistration",
		"openCreation"
	],
	setup(a, { emit: l }) {
		let j = a, M = l, N = i(() => {
			try {
				let e = new URL(j.creationUrl);
				return e.port || (e.protocol === "https:" ? "443" : "80");
			} catch {
				return "10888";
			}
		});
		function P(e) {
			!j.saving && !j.registrationSaving && typeof e == "boolean" && e !== j.enabled && M("changeEnabled", e);
		}
		function F(e) {
			!j.saving && !j.registrationSaving && typeof e == "boolean" && e !== j.registrationEnabled && M("changeRegistration", e);
		}
		return (i, l) => (o(), r("article", f, [
			n("header", p, [n("h1", null, s(t(u)("系统配置")), 1), n("p", null, s(t(u)("管理当前服务的访问方式与创作入口。")), 1)]),
			n("section", m, [
				n("h2", h, s(t(u)("多租户服务")), 1),
				n("div", {
					class: "settingRow",
					"aria-busy": a.saving
				}, [n("div", _, [n("label", v, s(t(u)("开启多租户")), 1), n("p", y, s(t(u)("开启后，用户登录后即可访问创作 Web。")), 1)]), e(t(d), {
					id: "configurationMultiTenantEnabled",
					modelValue: a.enabled,
					loading: a.saving,
					disabled: a.saving || a.registrationSaving,
					"aria-label": t(u)("开启多租户"),
					"aria-describedby": "configurationEnabledDescription",
					onChange: P
				}, null, 8, [
					"modelValue",
					"loading",
					"disabled",
					"aria-label"
				])], 8, g),
				n("p", b, s(t(u)("关闭服务不会删除账号、项目或设置。")), 1),
				n("div", {
					class: "settingRow",
					"aria-busy": a.registrationSaving
				}, [n("div", S, [n("label", C, s(t(u)("允许注册")), 1), n("p", w, s(t(u)("关闭后，新用户需由管理员创建账号，已有账号仍可登录。")), 1)]), e(t(d), {
					id: "configurationRegistrationEnabled",
					modelValue: a.registrationEnabled,
					loading: a.registrationSaving,
					disabled: a.saving || a.registrationSaving,
					"aria-label": t(u)("允许注册"),
					"aria-describedby": "configurationRegistrationDescription",
					onChange: F
				}, null, 8, [
					"modelValue",
					"loading",
					"disabled",
					"aria-label"
				])], 8, x)
			]),
			n("section", T, [n("h2", E, s(t(u)("创作入口")), 1), n("dl", D, [n("div", O, [n("dt", null, s(t(u)("访问端口")), 1), n("dd", null, [n("code", null, s(N.value), 1)])]), a.creationUrl ? (o(), r("div", k, [n("dt", null, s(t(u)("连接地址")), 1), n("dd", null, [n("code", A, s(a.creationUrl), 1)])])) : c("v-if", !0)])])
		]));
	}
}), [["__scopeId", "data-v-5826fa60"]]);
//#endregion
export { j as default };
