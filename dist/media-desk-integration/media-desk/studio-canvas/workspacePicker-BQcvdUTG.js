import { $ as e, D as t, E as n, Ft as r, On as i, Yt as a, _ as o, b as s, it as c, k as l, mt as u, o as d, qt as f, rr as p, v as m, vn as h, wt as ee, y as g } from "./runtime-core.esm-bundler-BCpYRq0v.js";
import { f as _, i as v } from "./vue-B3FCoqtS.js";
import { $ as y, B as b, v as x, z as S } from "./settings-Dz-6QU9j.js";
import { t as C } from "./css-DjHiXeba.js";
import "./css-D1xJ0yp_.js";
import { g as w } from "./css-Dwu54KmF.js";
import { i as T, r as E, t as D } from "./css-hQGl0DEX.js";
import { t as O } from "./IconFolder-u1qdIpwL.js";
import { t as k } from "./message-box-CovKZwoB.js";
import { t as A } from "./css-sf-AKV94.js";
import { t as j } from "./dialog-Cztd05O6.js";
import { t as M } from "./text-Cy6eabCK.js";
import "./css-O--6hr_h.js";
import { t as N } from "./IconArrowLeft-BlexM0uO.js";
import { t as P } from "./IconChevronDown-ByPse9gf.js";
import { t as F } from "./IconChevronUp-jphMi0mK.js";
import { n as I, r as L } from "./IconLoader2-BT7NLweZ.js";
import { t as R } from "./workspaceFiles-CqNRt0Mq.js";
import "./css-XLUFQPvu.js";
import "./css-rxw2rI88.js";
import "./css-YduAPa9L.js";
//#region ../toonflow-integration/apps/web/src/pages/home/workspacePicker.vue?vue&type=script&setup=true&lang.ts
var z = { class: "directoryName" }, B = { class: "workspaceBrowser" }, V = { class: "directoryHeader" }, H = ["title"], U = /*#__PURE__*/ _(/* @__PURE__ */ l({
	__name: "workspacePicker",
	props: /*@__PURE__*/ e({
		disabled: { type: Boolean },
		hideTrigger: { type: Boolean }
	}, {
		modelValue: { default: "" },
		modelModifiers: {}
	}),
	emits: ["update:modelValue"],
	setup(e, { expose: l }) {
		let _ = r(e, "modelValue"), U = e, W = h(!1), G = h(!1), K = h(!1), q = h(!1), J = h(), Y = h(""), X;
		c(() => X?.(null)), l({
			chooseDirectory: Z,
			selecting: G
		});
		async function Z() {
			if (G.value || K.value || U.disabled) return null;
			G.value = !0;
			try {
				if (!x.value && S.isLocalDesktop) {
					let { data: e } = await y.post("/api/desktop/selectDirectory", null, { headers: { "x-toonflow-desktop": "1" } });
					return e.data.directory && (_.value = e.data.directory), e.data.directory;
				}
				if (!x.value) {
					let { data: e } = await y.post("/api/workspaces/selectDirectory", null, { headers: { "x-toonflow-workspace": "1" } });
					if (e.data.native) return e.data.directory && (_.value = e.data.directory), e.data.directory;
				}
				return W.value = !0, Q(""), await new Promise((e) => {
					X = e;
				});
			} catch (e) {
				return C.error(y.isAxiosError(e) && e.response?.data?.message || v("无法打开文件夹选择器，请重试")), null;
			} finally {
				G.value = !1, X = void 0;
			}
		}
		async function Q(e) {
			if (!K.value) {
				K.value = !0, Y.value = "";
				try {
					let { data: t } = await y.get("/api/workspaces/list", { params: { path: e } });
					if (t.code !== 200) throw Error(t.message);
					J.value = {
						...t.data,
						entries: []
					};
					let { entries: n } = await R(t.data.absolutePath).list();
					J.value = {
						...t.data,
						entries: n.sort((e, t) => Number(t.type === "directory") - Number(e.type === "directory") || e.name.localeCompare(t.name, "zh-CN", { numeric: !0 }))
					};
				} catch (e) {
					Y.value = y.isAxiosError(e) && e.response?.data?.message || v("读取目录失败，请重试");
				} finally {
					K.value = !1;
				}
			}
		}
		async function $(e, t) {
			let n = J.value;
			if (!n || K.value || q.value || Y.value || e !== "mkdir" && !t) return;
			let r = R(n.absolutePath);
			q.value = !0;
			try {
				if (e === "remove" && t) await k.confirm(t.type === "directory" ? v("确定删除文件夹“{0}”及其全部内容？此操作无法撤销。", { 0: t.name }) : v("确定删除文件“{0}”？此操作无法撤销。", { 0: t.name }), v("删除确认"), {
					type: "warning",
					get confirmButtonText() {
						return v("删除");
					},
					get cancelButtonText() {
						return v("取消");
					}
				}), await r.remove(t.path, t.type === "directory");
				else {
					let { value: n } = await k.prompt(v("请输入名称"), v(e === "mkdir" ? "新建文件夹" : "重命名"), {
						inputValue: t?.name ?? "新建文件夹",
						inputValidator: (e) => {
							let t = e?.trim();
							return !!t && t !== "." && t !== ".." && !/[\\/:*?"<>|\u0000-\u001f]/.test(t) || v("请输入有效的单个文件或文件夹名称");
						},
						get confirmButtonText() {
							return v(e === "mkdir" ? "创建" : "保存");
						},
						get cancelButtonText() {
							return v("取消");
						}
					}), i = n.trim();
					if (e === "mkdir") await r.mkdir(i);
					else if (t && i !== t.name) await r.rename(t.path, i);
					else return;
				}
				if (t?.type === "directory") {
					let e = `${n.absolutePath.replaceAll("\\", "/").replace(/\/$/, "")}/${t.path}`, r = _.value.replaceAll("\\", "/").replace(/\/$/, "");
					(r === e || r.startsWith(`${e}/`)) && (_.value = "");
				}
				await Q(n.path);
			} catch (e) {
				e !== "cancel" && e !== "close" && C.error(y.isAxiosError(e) ? e.response?.data?.message || v("操作失败，请重试") : e instanceof Error ? e.message : v("操作失败，请重试"));
			} finally {
				q.value = !1;
			}
		}
		function te() {
			K.value || q.value || !J.value || Y.value || (_.value = J.value.absolutePath, X?.(J.value.absolutePath), W.value = !1);
		}
		return (r, c) => {
			let l = A, h = M, y = w, S = T, C = E, k = j, R = D;
			return u(), s(d, null, [e.hideTrigger ? g("v-if", !0) : (u(), m(l, {
				key: 0,
				class: "workspaceButton",
				text: "",
				icon: i(O),
				loading: G.value,
				disabled: K.value || e.disabled,
				title: _.value || i(v)("选择工作目录"),
				"aria-label": i(v)("选择工作目录"),
				onClick: Z
			}, {
				default: f(() => [o("span", z, p(_.value ? _.value.split(/[\\/]/).filter(Boolean).at(-1) || _.value : i(v)("工作目录")), 1), (u(), m(ee(W.value ? i(F) : i(P)), {
					size: 14,
					"aria-hidden": "true"
				}))]),
				_: 1
			}, 8, [
				"icon",
				"loading",
				"disabled",
				"title",
				"aria-label"
			])), t(k, {
				modelValue: W.value,
				"onUpdate:modelValue": c[3] ||= (e) => W.value = e,
				title: !i(x) && i(b) ? i(v)("选择手机工作目录") : i(v)("选择服务器工作目录"),
				width: "min(680px, 92vw)",
				appendToBody: "",
				closeOnClickModal: !q.value,
				closeOnPressEscape: !q.value,
				showClose: !q.value,
				onClose: c[4] ||= (e) => i(X)?.(null)
			}, {
				footer: f(() => [t(l, {
					disabled: q.value,
					onClick: c[2] ||= (e) => W.value = !1
				}, {
					default: f(() => [n(p(i(v)("取消")), 1)]),
					_: 1
				}, 8, ["disabled"]), t(l, {
					type: "primary",
					disabled: K.value || q.value || !J.value || !!Y.value,
					onClick: te
				}, {
					default: f(() => [n(p(i(v)("选择此目录")), 1)]),
					_: 1
				}, 8, ["disabled"])]),
				default: f(() => [o("div", B, [
					o("div", V, [
						t(l, {
							icon: i(N),
							circle: "",
							disabled: K.value || q.value || !J.value?.path,
							"aria-label": i(v)("上一级目录"),
							onClick: c[0] ||= (e) => Q(J.value?.parent ?? "")
						}, null, 8, [
							"icon",
							"disabled",
							"aria-label"
						]),
						t(h, {
							class: "directoryPath",
							truncated: "",
							title: J.value?.absolutePath
						}, {
							default: f(() => [n(p(!i(x) && i(b) ? i(v)("手机工作区") : i(v)("服务器工作区")) + p(J.value?.path ? ` / ${J.value.path}` : ""), 1)]),
							_: 1
						}, 8, ["title"]),
						t(l, {
							icon: i(I),
							disabled: K.value || q.value || !J.value || !!Y.value,
							onClick: c[1] ||= (e) => $("mkdir")
						}, {
							default: f(() => [n(p(i(v)("新建文件夹")), 1)]),
							_: 1
						}, 8, ["icon", "disabled"])
					]),
					Y.value ? (u(), m(y, {
						key: 0,
						title: Y.value,
						type: "error",
						closable: !1
					}, null, 8, ["title"])) : g("v-if", !0),
					a((u(), m(C, {
						data: J.value?.entries ?? [],
						height: "300",
						emptyText: i(v)("当前目录为空")
					}, {
						default: f(() => [t(S, {
							label: i(v)("名称"),
							minWidth: "160"
						}, {
							default: f(({ row: e }) => [e.type === "directory" ? (u(), m(l, {
								key: 0,
								class: "entryName",
								link: "",
								icon: i(O),
								title: e.name,
								disabled: K.value || q.value,
								onClick: (t) => Q([J.value?.path, e.path].filter(Boolean).join("/"))
							}, {
								default: f(() => [n(p(e.name), 1)]),
								_: 2
							}, 1032, [
								"icon",
								"title",
								"disabled",
								"onClick"
							])) : (u(), s("span", {
								key: 1,
								class: "fileName",
								title: e.name
							}, [t(i(L), {
								size: 18,
								"aria-hidden": "true"
							}), o("span", null, p(e.name), 1)], 8, H))]),
							_: 1
						}, 8, ["label"]), t(S, {
							label: i(v)("操作"),
							width: "130",
							align: "right"
						}, {
							default: f(({ row: e }) => [t(l, {
								link: "",
								disabled: K.value || q.value,
								"aria-label": i(v)("重命名 {0}", { 0: e.name }),
								onClick: (t) => $("rename", e)
							}, {
								default: f(() => [n(p(i(v)("重命名")), 1)]),
								_: 1
							}, 8, [
								"disabled",
								"aria-label",
								"onClick"
							]), t(l, {
								link: "",
								type: "danger",
								disabled: K.value || q.value,
								"aria-label": i(v)("删除 {0}", { 0: e.name }),
								onClick: (t) => $("remove", e)
							}, {
								default: f(() => [n(p(i(v)("删除")), 1)]),
								_: 1
							}, 8, [
								"disabled",
								"aria-label",
								"onClick"
							])]),
							_: 1
						}, 8, ["label"])]),
						_: 1
					}, 8, ["data", "emptyText"])), [[R, K.value]])
				])]),
				_: 1
			}, 8, [
				"modelValue",
				"title",
				"closeOnClickModal",
				"closeOnPressEscape",
				"showClose"
			])], 64);
		};
	}
}), [["__scopeId", "data-v-c482fdf5"]]);
//#endregion
export { U as t };
