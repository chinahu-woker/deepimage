import { g as e } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { r as t, t as n } from "./workspace-D8Is8nOZ.js";
import { d as r, r as i, u as a, v as o } from "./settings-Ci12Jcpo.js";
import "./appearance-Bl1pg8Gq.js";
import { i as s, r as c } from "./vue-router-DF-0FLES.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/apps/web/src/stores/hello.ts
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
			component: () => import("./hello-DL-NUzKI.js")
		},
		{
			path: "/home",
			component: () => import("./home-65XIAQKK.js")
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
			component: () => import("./workspace-DMjpseFH.js").then((e) => e.t)
		},
		{
			path: "/multiTenant",
			component: () => import("./multiTenant-D2_zRaby.js"),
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
					component: () => import("./overview-CWK91jT2.js")
				},
				{
					path: "users",
					name: "multiTenantUsers",
					component: () => import("./users-CGWQagmP.js")
				},
				{
					path: "providers",
					name: "multiTenantProviders",
					component: () => import("./providers-BFrBTNFw.js")
				},
				{
					path: "sourceMapping",
					name: "multiTenantSourceMapping",
					component: () => import("./sourceMapping-BaINW9v4.js")
				},
				{
					path: "models",
					name: "multiTenantModels",
					component: () => import("./models-BFpLj06E.js")
				},
				{
					path: "prices",
					name: "multiTenantPrices",
					component: () => import("./prices-UVMXM8io.js")
				},
				{
					path: "configuration",
					name: "multiTenantConfiguration",
					component: () => import("./configuration-CDLHkvOm.js")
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
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/apps/web/src/lib/anonymousData.ts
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
