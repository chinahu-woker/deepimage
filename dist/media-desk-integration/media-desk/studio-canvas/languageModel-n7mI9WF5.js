import { n as e } from "./rolldown-runtime-DArdT4gl.js";
import { D as t, E as n, O as r, On as i, _ as a, b as o, bt as s, g as c, k as l, mt as u, o as d, qt as f, rr as p, v as m, vn as h, wt as g, xn as _, y as v } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { f as y, i as b } from "./vue-3IWJ3Axe.js";
import { r as x, u as S } from "./settings-Ci12Jcpo.js";
import { t as C } from "./css-CoqusTRR.js";
import "./css-CUtb0eh_.js";
import { t as w } from "./css-CFMUdYTC.js";
import { t as T } from "./tag-Br_HbsG5.js";
import { t as E } from "./card-CM7bNTsi.js";
import { a as D, t as O } from "./space-bTduMkoS.js";
import { t as k } from "./text-BxEyDY5s.js";
import { t as A } from "./IconEdit-DfghD7C8.js";
import { t as j } from "./IconPlus-C8zihjLO.js";
import { t as M } from "./IconSettings-DHbwWahF.js";
import { t as N } from "./IconTrash-Wm7BZKvu.js";
import "./css-DYc5nwMm.js";
import "./css-CJXt1ZY6.js";
import "./css-BtfKv2Co.js";
import "./css-bW2p2Vn-.js";
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/packages/providers/index.ts
var P = [{
	id: "deepSeek",
	label: "DeepSeek",
	icon: "data:image/svg+xml;base64,PHN2ZyBoZWlnaHQ9IjFlbSIgc3R5bGU9ImZsZXg6bm9uZTtsaW5lLWhlaWdodDoxIiB2aWV3Qm94PSIwIDAgMjQgMjQiIHdpZHRoPSIxZW0iIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkRlZXBTZWVrPC90aXRsZT48cGF0aCBkPSJNMjMuNzQ4IDQuNDgyYy0uMjU0LS4xMjQtLjM2NC4xMTMtLjUxMi4yMzQtLjA1MS4wMzktLjA5NC4wOS0uMTM3LjEzNi0uMzcyLjM5Ny0uODA2LjY1Ny0xLjM3My42MjYtLjgyOS0uMDQ2LTEuNTM3LjIxNC0yLjE2My44NDgtLjEzMy0uNzgyLS41NzUtMS4yNDgtMS4yNDctMS41NDgtLjM1Mi0uMTU2LS43MDgtLjMxMS0uOTU1LS42NS0uMTcyLS4yNDEtLjIxOS0uNTEtLjMwNS0uNzc0LS4wNTUtLjE2LS4xMS0uMzIzLS4yOTMtLjM1LS4yLS4wMzEtLjI3OC4xMzYtLjM1Ni4yNzYtLjMxMy41NzItLjQzNCAxLjIwMi0uNDIyIDEuODQuMDI3IDEuNDM2LjYzMyAyLjU4IDEuODM4IDMuMzkzLjEzNy4wOTMuMTcyLjE4Ny4xMjkuMzIzLS4wODIuMjgtLjE4LjU1Mi0uMjY2LjgzMy0uMDU1LjE3OS0uMTM3LjIxNy0uMzI5LjE0YTUuNTI2IDUuNTI2IDAgMDEtMS43MzYtMS4xOGMtLjg1Ny0uODI4LTEuNjMxLTEuNzQyLTIuNTk3LTIuNDU4YTExLjM2NSAxMS4zNjUgMCAwMC0uNjg5LS40NzFjLS45ODUtLjk1Ny4xMy0xLjc0My4zODgtMS44MzYuMjctLjA5OC4wOTMtLjQzMi0uNzc5LS40MjgtLjg3Mi4wMDQtMS42Ny4yOTUtMi42ODcuNjg0YTMuMDU1IDMuMDU1IDAgMDEtLjQ2NS4xMzcgOS41OTcgOS41OTcgMCAwMC0yLjg4My0uMTAyYy0xLjg4NS4yMS0zLjM5IDEuMTAyLTQuNDk3IDIuNjIzQy4wODIgOC42MDYtLjIzMSAxMC42ODQuMTUyIDEyLjg1Yy40MDMgMi4yODQgMS41NjkgNC4xNzUgMy4zNiA1LjY1MyAxLjg1OCAxLjUzMyAzLjk5NyAyLjI4NCA2LjQzOCAyLjE0IDEuNDgyLS4wODUgMy4xMzMtLjI4NCA0Ljk5NC0xLjg2LjQ3LjIzNC45NjIuMzI3IDEuNzguMzk3LjYzLjA1OSAxLjIzNi0uMDMgMS43MDUtLjEyOC43MzUtLjE1Ni42ODQtLjgzNy40MTktLjk2MS0yLjE1NS0xLjAwNC0xLjY4Mi0uNTk1LTIuMTEzLS45MjYgMS4wOTYtMS4yOTYgMi43NDYtMi42NDIgMy4zOTItNy4wMDMuMDUtLjM0Ny4wMDctLjU2NSAwLS44NDUtLjAwNC0uMTcuMDM1LS4yMzcuMjMtLjI1NmE0LjE3MyA0LjE3MyAwIDAwMS41NDUtLjQ3NWMxLjM5Ni0uNzYzIDEuOTYtMi4wMTUgMi4wOTMtMy41MTcuMDItLjIzLS4wMDQtLjQ2Ny0uMjQ3LS41ODh6TTExLjU4MSAxOGMtMi4wODktMS42NDItMy4xMDItMi4xODMtMy41Mi0yLjE2LS4zOTIuMDI0LS4zMjEuNDcxLS4yMzUuNzYzLjA5LjI4OC4yMDcuNDg2LjM3MS43MzkuMTE0LjE2Ny4xOTIuNDE2LS4xMTMuNjAzLS42NzMuNDE2LTEuODQyLS4xNC0xLjg5Ny0uMTY3LTEuMzYxLS44MDItMi41LTEuODYtMy4zMDEtMy4zMDctLjc3NC0xLjM5My0xLjIyNC0yLjg4Ny0xLjI5OC00LjQ4Mi0uMDItLjM4Ni4wOTMtLjUyMi40NzctLjU5MmE0LjY5NiA0LjY5NiAwIDAxMS41MjktLjAzOWMyLjEzMi4zMTIgMy45NDYgMS4yNjUgNS40NjggMi43NzQuODY4Ljg2IDEuNTI1IDEuODg3IDIuMjAyIDIuODkxLjcyIDEuMDY2IDEuNDk0IDIuMDgyIDIuNDggMi45MTQuMzQ4LjI5Mi42MjUuNTE0Ljg5MS42NzctLjgwMi4wOS0yLjE0LjExLTMuMDU0LS42MTR6bTEtNi40NGEuMzA2LjMwNiAwIDAxLjQxNS0uMjg3LjMwMi4zMDIgMCAwMS4yLjI4OC4zMDYuMzA2IDAgMDEtLjMxLjMwNy4zMDMuMzAzIDAgMDEtLjMwNC0uMzA4em0zLjExIDEuNTk2Yy0uMi4wODEtLjM5OS4xNTEtLjU5LjE2YTEuMjQ1IDEuMjQ1IDAgMDEtLjc5OC0uMjU0Yy0uMjc0LS4yMy0uNDctLjM1OC0uNTUyLS43NThhMS43MyAxLjczIDAgMDEuMDE2LS41ODhjLjA3LS4zMjctLjAwOC0uNTM3LS4yMzktLjcyNy0uMTg3LS4xNTYtLjQyNi0uMTk5LS42ODgtLjE5OWEuNTU5LjU1OSAwIDAxLS4yNTQtLjA3OGMtLjExLS4wNTQtLjItLjE5LS4xMTQtLjM1OC4wMjgtLjA1NC4xNi0uMTg2LjE5Mi0uMjEuMzU2LS4yMDIuNzY3LS4xMzYgMS4xNDYuMDE2LjM1Mi4xNDQuNjE4LjQwOCAxLjAwMS43ODIuMzkxLjQ1MS40NjIuNTc2LjY4NS45MTQuMTc2LjI2NS4zMzYuNTM3LjQ0NS44NDguMDY3LjE5NS0uMDE5LjM1NC0uMjUuNDUyeiIgZmlsbD0iIzRENkJGRSI+PC9wYXRoPjwvc3ZnPg==",
	version: "2.0.0",
	apiUrl: "https://api.deepseek.com",
	protocol: "openai-completions",
	readme: "DeepSeek 提供的模型列表",
	rules: [{
		type: "input",
		field: "apiKey",
		title: "API Key",
		value: "",
		props: {
			type: "password",
			showPassword: !0,
			autocomplete: "off"
		}
	}],
	models: []
}], F = { class: "providerList" }, I = { class: "itemList" }, L = { class: "providerHeader" }, R = {
	key: 0,
	class: "providerMark",
	"aria-hidden": "true"
}, z = ["src"], B = { class: "providerInfo" }, V = { class: "providerHeading" }, H = { class: "providerFooter" }, U = { class: "providerMeta" }, W = { class: "providerActions" }, G = /*@__PURE__*/ l({
	__name: "index",
	props: { visible: { type: Boolean } },
	setup(e) {
		let l = _(), y = _(), G = h(!1), K = h(!1), q = h(), J = h(""), Y = c(() => x.value.filter((e) => e.id.toLowerCase() !== "toonflow"));
		function X(e) {
			let t = P.find((t) => t.id.toLowerCase() === e.id.toLowerCase())?.version ?? e.version;
			return typeof t == "string" ? t.trim() : "";
		}
		function Z() {
			l.value ??= r(() => import("./addProviderDialog-D5IdPcQ9.js")), G.value = !0;
		}
		function Q(e) {
			e?.id.toLowerCase() !== "toonflow" && (y.value ??= r(() => import("./addCustomProviderDialog-CwQsFWV9.js")), q.value = e, K.value = !0);
		}
		async function $(e) {
			if (!(e.toLowerCase() === "toonflow" || J.value)) {
				J.value = e;
				try {
					await S((t) => {
						let n = t.customProviders;
						if (!Array.isArray(n)) throw Error(b("配置格式错误"));
						return { customProviders: n.filter((t) => t?.id !== e) };
					});
				} catch {
					C.error(b("删除失败，请重试"));
				} finally {
					J.value = "";
				}
			}
		}
		return (e, r) => {
			let c = k, h = T, _ = w, x = D, S = O, C = E;
			return u(), o("div", F, [
				a("div", I, [(u(!0), o(d, null, s(Y.value, (e) => (u(), m(C, {
					key: e.id,
					class: "providerItem",
					shadow: "never"
				}, {
					default: f(() => [a("div", L, [e.icon ? (u(), o("div", R, [a("img", {
						class: "providerLogo",
						src: e.icon,
						alt: ""
					}, null, 8, z)])) : v("v-if", !0), a("div", B, [a("div", V, [t(c, {
						class: "providerName",
						tag: "strong"
					}, {
						default: f(() => [n(p(e.label), 1)]),
						_: 2
					}, 1024)]), t(c, {
						class: "providerId",
						size: "small",
						type: "info",
						title: e.id
					}, {
						default: f(() => [n(p(e.id), 1)]),
						_: 2
					}, 1032, ["title"])])]), a("div", H, [a("div", U, [X(e) ? (u(), m(h, {
						key: 0,
						size: "small",
						type: "info",
						effect: "plain"
					}, {
						default: f(() => [n("v" + p(X(e)), 1)]),
						_: 2
					}, 1024)) : v("v-if", !0), t(c, {
						size: "small",
						type: "info"
					}, {
						default: f(() => [n(p(i(b)("{0} 个模型", { 0: e.models.length })), 1)]),
						_: 2
					}, 1024)]), t(S, {
						class: "itemActions",
						wrap: ""
					}, {
						default: f(() => [t(_, {
							text: "",
							icon: i(A),
							disabled: !!J.value,
							onClick: (t) => Q(e)
						}, {
							default: f(() => [n(p(i(b)("编辑")), 1)]),
							_: 1
						}, 8, [
							"icon",
							"disabled",
							"onClick"
						]), t(x, {
							title: i(b)("确定删除此供应商及其模型？"),
							confirmButtonText: i(b)("删除"),
							cancelButtonText: i(b)("取消"),
							onConfirm: (t) => $(e.id)
						}, {
							reference: f(() => [t(_, {
								text: "",
								type: "danger",
								icon: i(N),
								loading: J.value === e.id,
								disabled: !!J.value
							}, {
								default: f(() => [n(p(i(b)("删除")), 1)]),
								_: 1
							}, 8, [
								"icon",
								"loading",
								"disabled"
							])]),
							_: 2
						}, 1032, [
							"title",
							"confirmButtonText",
							"cancelButtonText",
							"onConfirm"
						])]),
						_: 2
					}, 1024)])]),
					_: 2
				}, 1024))), 128))]),
				a("div", W, [t(_, {
					class: "addButton",
					icon: i(j),
					onClick: Z
				}, {
					default: f(() => [n(p(i(b)("添加供应商")), 1)]),
					_: 1
				}, 8, ["icon"]), t(_, {
					class: "addButton",
					icon: i(M),
					onClick: r[0] ||= (e) => Q()
				}, {
					default: f(() => [n(p(i(b)("添加自定义供应商")), 1)]),
					_: 1
				}, 8, ["icon"])]),
				(u(), m(g(l.value), {
					modelValue: G.value,
					"onUpdate:modelValue": r[1] ||= (e) => G.value = e
				}, null, 8, ["modelValue"])),
				(u(), m(g(y.value), {
					modelValue: K.value,
					"onUpdate:modelValue": r[2] ||= (e) => K.value = e,
					provider: q.value
				}, null, 8, ["modelValue", "provider"]))
			]);
		};
	}
}), K = /* @__PURE__ */ e({ default: () => q }), q = /*#__PURE__*/ y(G, [["__scopeId", "data-v-37bb6f68"]]);
//#endregion
export { q as default, P as n, K as t };
