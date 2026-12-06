import { D as e, E as t, On as n, _ as r, b as i, k as a, mt as o, qt as s, rr as c, y as l } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { f as u, i as d } from "./vue-3IWJ3Axe.js";
import { t as f } from "./tag-Br_HbsG5.js";
import "./css-BtfKv2Co.js";
import { t as p } from "./vue-router-DF-0FLES.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/packages/multiTenant/adminWeb/pages/overview.vue?vue&type=script&setup=true&lang.ts
var m = { class: "overviewPage" }, h = { class: "pageHeading" }, g = {
	class: "serviceSection",
	"aria-labelledby": "overviewServiceTitle"
}, _ = { class: "sectionHeading" }, v = { id: "overviewServiceTitle" }, y = { class: "sectionDescription" }, b = {
	class: "accessSection",
	"aria-labelledby": "overviewAccessTitle"
}, x = { id: "overviewAccessTitle" }, S = { class: "sectionDescription" }, C = {
	key: 0,
	class: "creationUrl",
	dir: "ltr"
}, w = {
	class: "accountSection",
	"aria-labelledby": "overviewAccountTitle"
}, T = { id: "overviewAccountTitle" }, E = { class: "scopeList" }, D = { class: "scopeRow" }, O = { class: "scopeRow" }, k = /*#__PURE__*/ u(/* @__PURE__ */ a({
	__name: "overview",
	props: {
		enabled: { type: Boolean },
		saving: { type: Boolean },
		creationUrl: {}
	},
	emits: ["changeEnabled", "openCreation"],
	setup(a) {
		return (u, k) => (o(), i("article", m, [
			r("header", h, [r("h1", null, c(n(d)("总览")), 1), r("p", null, c(n(d)("管理当前服务的访问方式与创作入口。")), 1)]),
			r("section", g, [
				r("div", _, [r("h2", v, c(n(d)("多租户服务")), 1), e(n(f), {
					type: a.enabled ? "primary" : "info",
					effect: "light",
					role: "status"
				}, {
					default: s(() => [t(c(a.enabled ? n(d)("已开启") : n(d)("未开启")), 1)]),
					_: 1
				}, 8, ["type"])]),
				r("p", y, c(n(d)("开启后，用户登录后即可访问创作 Web。")), 1),
				e(n(p), {
					class: "configurationLink",
					to: { name: "multiTenantConfiguration" }
				}, {
					default: s(() => [t(c(n(d)("前往配置")), 1)]),
					_: 1
				})
			]),
			r("section", b, [
				r("h2", x, c(n(d)("创作入口")), 1),
				r("p", S, c(n(d)("通过此地址登录或注册 Toonflow。")), 1),
				a.creationUrl ? (o(), i("code", C, c(a.creationUrl), 1)) : l("v-if", !0)
			]),
			r("section", w, [r("h2", T, c(n(d)("账号与数据")), 1), r("dl", E, [r("div", D, [r("dt", null, c(n(d)("登录与注册")), 1), r("dd", null, c(n(d)("用户可注册独立账号，登录后进入创作 Web。")), 1)]), r("div", O, [r("dt", null, c(n(d)("项目与设置")), 1), r("dd", null, c(n(d)("普通账号的项目与设置彼此独立，超级管理员可访问原有项目。")), 1)])])])
		]));
	}
}), [["__scopeId", "data-v-eb641884"]]);
//#endregion
export { k as default };
