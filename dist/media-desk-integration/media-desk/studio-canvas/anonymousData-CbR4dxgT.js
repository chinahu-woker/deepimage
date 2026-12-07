import { g as e } from "./runtime-core.esm-bundler-BCpYRq0v.js";
import { r as t, t as n } from "./workspace-C-hsa5Bc.js";
import { d as r, r as i, u as a, v as o } from "./settings-Dz-6QU9j.js";
import "./appearance-CNsKHgvp.js";
import { i as s, r as c } from "./vue-router-CFM0QlYf.js";
//#region ../toonflow-integration/apps/web/src/stores/hello.ts
var l = t("hello", () => {
	let t = e(() => r.value.helloCompleted === !0);
	async function n() {
		if (typeof r.value.helloCompleted == "boolean") return t.value;
		let e = !1;
		try {
			e = JSON.parse(localStorage.getItem("toonflow.hello") ?? "null")?.completed === !0;
		} catch {}
		return (e || i.value.some((e) => typeof e.apiKey == "string" && e.apiKey.trim() && e.models.length)) && await o(), t.value;
	}
	async function o() {
		await a(() => ({ helloCompleted: !0 }));
	}
	async function s() {
		await a(() => ({ helloCompleted: !1 }));
	}
	return {
		completed: t,
		load: n,
		complete: o,
		reset: s
	};
});
c({
	history: s(),
	routes: [
		{
			path: "/",
			redirect: () => o.value ? "/home" : "/hello"
		},
		{
			path: "/hello",
			beforeEnter: async () => o.value || await l().load() ? {
				path: "/home",
				replace: !0
			} : !0,
			component: () => import("./hello-eLi1iYOh.js")
		},
		{
			path: "/home",
			component: () => import("./home-tObQmfgH.js")
		},
		{
			path: "/open-project",
			beforeEnter: () => !0,
			component: { render: () => null }
		},
		{
			path: "/canvas",
			redirect: "/workspace"
		},
		{
			path: "/workspace",
			beforeEnter: () => o.value && !n().project ? {
				path: "/home",
				replace: !0
			} : !0,
			component: () => import("./workspace-CHRxj05D.js").then((e) => e.t)
		},
		{
			path: "/multiTenant",
			component: () => import("./multiTenant-DRVdEIos.js"),
			beforeEnter: () => !o.value || {
				path: "/home",
				replace: !0
			},
			children: [
				{
					path: "",
					redirect: { name: "multiTenantOverview" }
				},
				{
					path: "overview",
					name: "multiTenantOverview",
					component: () => import("./overview-B6HL7_EK.js")
				},
				{
					path: "users",
					name: "multiTenantUsers",
					component: () => import("./users-CC5b9Dhv.js")
				},
				{
					path: "providers",
					name: "multiTenantProviders",
					component: () => import("./providers-B7bdC7k2.js")
				},
				{
					path: "sourceMapping",
					name: "multiTenantSourceMapping",
					component: () => import("./sourceMapping-nv75mL1D.js")
				},
				{
					path: "models",
					name: "multiTenantModels",
					component: () => import("./models-BdVJExdn.js")
				},
				{
					path: "prices",
					name: "multiTenantPrices",
					component: () => import("./prices-DOBFkTNg.js")
				},
				{
					path: "configuration",
					name: "multiTenantConfiguration",
					component: () => import("./configuration-BA96JmMd.js")
				},
				{
					path: ":pathMatch(.*)*",
					redirect: { name: "multiTenantOverview" }
				}
			]
		}
	]
});
//#endregion
//#region ../toonflow-integration/apps/web/src/lib/anonymousData.ts
var u, d = {
	track(e) {},
	startAgent() {
		return (() => {});
	},
	observeCanvas(e) {
		return u = e, () => {
			u === e && (u = void 0);
		};
	}
};
//#endregion
export { l as n, d as t };
