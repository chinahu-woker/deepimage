import { $ as e, D as t, E as n, Ft as r, On as i, Yt as ee, _ as a, b as o, it as s, k as c, mt as l, o as u, qt as d, rr as f, v as p, vn as m, wt as h, y as g } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { f as _, i as v } from "./vue-3IWJ3Axe.js";
import { B as y, Q as b, v as x, z as S } from "./settings-Ci12Jcpo.js";
import { t as C } from "./css-CoqusTRR.js";
import "./css-CUtb0eh_.js";
import { g as w } from "./css-Db6J0MvD.js";
import { i as T, r as E, t as D } from "./css-wR02uxNQ.js";
import { t as O } from "./IconFolder-CQZ4czgk.js";
import { t as k } from "./message-box-CGz96cXi.js";
import { t as A } from "./css-CFMUdYTC.js";
import { t as j } from "./dialog-z2-XCXnh.js";
import { t as M } from "./text-BxEyDY5s.js";
import "./css-CSUI_5et.js";
import { t as N } from "./IconArrowLeft-DhfdkPxm.js";
import { t as P } from "./IconChevronDown-Dc9qjTJF.js";
import { t as F } from "./IconChevronUp-HbrbFzY4.js";
import { n as I, r as L } from "./IconLoader2-DDxZpshG.js";
import { t as R } from "./workspaceFiles-gnsFdr2D.js";
import "./css-CJXt1ZY6.js";
import "./css-DNAbeYml.js";
import "./css-CbK2SrM4.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/apps/web/src/pages/home/workspacePicker.vue?vue&type=script&setup=true&lang.ts
var z = { class: "directoryName" }, B = { class: "workspaceBrowser" }, V = { class: "directoryHeader" }, H = ["title"], U = /*#__PURE__*/ _(/* @__PURE__ */ c({
	__name: "workspacePicker",
	props: /*@__PURE__*/ e({
		disabled: { type: Boolean },
		hideTrigger: { type: Boolean }
	}, {
		modelValue: { default: "" },
		modelModifiers: {}
	}),
	emits: ["update:modelValue"],
	setup(e, { expose: c }) {
		let _ = r(e, "modelValue"), U = e, W = m(!1), G = m(!1), K = m(!1), q = m(!1), J = m(), Y = m(""), X;
		s(() => X?.(null)), c({
			chooseDirectory: Z,
			selecting: G
		});
		async function Z() {
			if (G.value || K.value || U.disabled) return null;
			G.value = !0;
			try {
				if (!x.value && S.isLocalDesktop) {
					let { data: e } = await b.post("/api/desktop/selectDirectory", null, { headers: { "x-toonflow-desktop": "1" } });
					return e.data.directory && (_.value = e.data.directory), e.data.directory;
				}
				if (!x.value) {
					let { data: e } = await b.post("/api/workspaces/selectDirectory", null, { headers: { "x-toonflow-workspace": "1" } });
					if (e.data.native) return e.data.directory && (_.value = e.data.directory), e.data.directory;
				}
				return W.value = !0, Q(""), await new Promise((e) => {
					X = e;
				});
			} catch (e) {
				return C.error(b.isAxiosError(e) && e.response?.data?.message || v("无法打开文件夹选择器，请重试")), null;
			} finally {
				G.value = !1, X = void 0;
			}
		}
		async function Q(e) {
			if (!K.value) {
				K.value = !0, Y.value = "";
				try {
					let { data: t } = await b.get("/api/workspaces/list", { params: { path: e } });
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
					Y.value = b.isAxiosError(e) && e.response?.data?.message || v("读取目录失败，请重试");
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
				e !== "cancel" && e !== "close" && C.error(b.isAxiosError(e) ? e.response?.data?.message || v("操作失败，请重试") : e instanceof Error ? e.message : v("操作失败，请重试"));
			} finally {
				q.value = !1;
			}
		}
		function te() {
			K.value || q.value || !J.value || Y.value || (_.value = J.value.absolutePath, X?.(J.value.absolutePath), W.value = !1);
		}
		return (r, s) => {
			let c = A, m = M, b = w, S = T, C = E, k = j, R = D;
			return l(), o(u, null, [e.hideTrigger ? g("v-if", !0) : (l(), p(c, {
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
				default: d(() => [a("span", z, f(_.value ? _.value.split(/[\\/]/).filter(Boolean).at(-1) || _.value : i(v)("工作目录")), 1), (l(), p(h(W.value ? i(F) : i(P)), {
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
				"onUpdate:modelValue": s[3] ||= (e) => W.value = e,
				title: !i(x) && i(y) ? i(v)("选择手机工作目录") : i(v)("选择服务器工作目录"),
				width: "min(680px, 92vw)",
				appendToBody: "",
				closeOnClickModal: !q.value,
				closeOnPressEscape: !q.value,
				showClose: !q.value,
				onClose: s[4] ||= (e) => i(X)?.(null)
			}, {
				footer: d(() => [t(c, {
					disabled: q.value,
					onClick: s[2] ||= (e) => W.value = !1
				}, {
					default: d(() => [n(f(i(v)("取消")), 1)]),
					_: 1
				}, 8, ["disabled"]), t(c, {
					type: "primary",
					disabled: K.value || q.value || !J.value || !!Y.value,
					onClick: te
				}, {
					default: d(() => [n(f(i(v)("选择此目录")), 1)]),
					_: 1
				}, 8, ["disabled"])]),
				default: d(() => [a("div", B, [
					a("div", V, [
						t(c, {
							icon: i(N),
							circle: "",
							disabled: K.value || q.value || !J.value?.path,
							"aria-label": i(v)("上一级目录"),
							onClick: s[0] ||= (e) => Q(J.value?.parent ?? "")
						}, null, 8, [
							"icon",
							"disabled",
							"aria-label"
						]),
						t(m, {
							class: "directoryPath",
							truncated: "",
							title: J.value?.absolutePath
						}, {
							default: d(() => [n(f(!i(x) && i(y) ? i(v)("手机工作区") : i(v)("服务器工作区")) + f(J.value?.path ? ` / ${J.value.path}` : ""), 1)]),
							_: 1
						}, 8, ["title"]),
						t(c, {
							icon: i(I),
							disabled: K.value || q.value || !J.value || !!Y.value,
							onClick: s[1] ||= (e) => $("mkdir")
						}, {
							default: d(() => [n(f(i(v)("新建文件夹")), 1)]),
							_: 1
						}, 8, ["icon", "disabled"])
					]),
					Y.value ? (l(), p(b, {
						key: 0,
						title: Y.value,
						type: "error",
						closable: !1
					}, null, 8, ["title"])) : g("v-if", !0),
					ee((l(), p(C, {
						data: J.value?.entries ?? [],
						height: "300",
						emptyText: i(v)("当前目录为空")
					}, {
						default: d(() => [t(S, {
							label: i(v)("名称"),
							minWidth: "160"
						}, {
							default: d(({ row: e }) => [e.type === "directory" ? (l(), p(c, {
								key: 0,
								class: "entryName",
								link: "",
								icon: i(O),
								title: e.name,
								disabled: K.value || q.value,
								onClick: (t) => Q([J.value?.path, e.path].filter(Boolean).join("/"))
							}, {
								default: d(() => [n(f(e.name), 1)]),
								_: 2
							}, 1032, [
								"icon",
								"title",
								"disabled",
								"onClick"
							])) : (l(), o("span", {
								key: 1,
								class: "fileName",
								title: e.name
							}, [t(i(L), {
								size: 18,
								"aria-hidden": "true"
							}), a("span", null, f(e.name), 1)], 8, H))]),
							_: 1
						}, 8, ["label"]), t(S, {
							label: i(v)("操作"),
							width: "130",
							align: "right"
						}, {
							default: d(({ row: e }) => [t(c, {
								link: "",
								disabled: K.value || q.value,
								"aria-label": i(v)("重命名 {0}", { 0: e.name }),
								onClick: (t) => $("rename", e)
							}, {
								default: d(() => [n(f(i(v)("重命名")), 1)]),
								_: 1
							}, 8, [
								"disabled",
								"aria-label",
								"onClick"
							]), t(c, {
								link: "",
								type: "danger",
								disabled: K.value || q.value,
								"aria-label": i(v)("删除 {0}", { 0: e.name }),
								onClick: (t) => $("remove", e)
							}, {
								default: d(() => [n(f(i(v)("删除")), 1)]),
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
