import { B as e, D as t, E as n, Ht as r, On as i, Yt as ee, _ as a, b as o, bt as te, ct as ne, g as re, it as ie, k as ae, mt as s, o as oe, qt as c, rr as l, v as u, vn as d, xn as se, y as f } from "./runtime-core.esm-bundler-B_mzugyA.js";
import { w as ce } from "./runtime-dom.esm-bundler-1XdSNyTz.js";
import { f as le, i as p, r as ue, t as de } from "./vue-3IWJ3Axe.js";
import { t as fe } from "./css-CoqusTRR.js";
import { c as pe, g as m, i as h, l as g } from "./css-Db6J0MvD.js";
import { r as me, t as _ } from "./css-Bn5Ipzhv.js";
import { i as v, r as he, t as ge } from "./css-wR02uxNQ.js";
import { t as _e } from "./message-box-CGz96cXi.js";
import { t as y } from "./css-CFMUdYTC.js";
import { t as ve } from "./tag-Br_HbsG5.js";
import { t as ye } from "./dialog-z2-XCXnh.js";
import { t as be } from "./pagination-BBrN2y2z.js";
import "./css-CSUI_5et.js";
import { t as xe } from "./IconPlus-C8zihjLO.js";
import { t as Se } from "./IconRefresh-CCMYEhLo.js";
import { t as Ce } from "./IconSearch-C37NMjtX.js";
import { m as b, p as we, t as Te, u as x, v as S } from "./schemas-CkbhCQ-T.js";
import "./css-BQk4dQoO.js";
import "./css-BtfKv2Co.js";
import "./css-C5lqwMPS.js";
import "./css-BryKHUrm.js";
import "./css-DNAbeYml.js";
import "./css-CCeNt4L-.js";
import "./css-CbK2SrM4.js";
import { n as Ee } from "./config-COdsmqIP.js";
import "./css-9d6CCgpd.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/packages/multiTenant/billing/config.ts
var De = Te(["CNY", "USD"]), Oe = we({
	userId: S(),
	currency: De,
	amount: Ee.refine((e) => /[1-9]/.test(e), "充值金额必须大于 0"),
	requestId: S(),
	note: b().trim().max(256).optional()
}), C = x().int().min(0).max(2 ** 53 - 1);
we({
	input: C.optional(),
	output: C.optional(),
	cacheRead: C.optional(),
	cacheWrite: C.optional(),
	requests: C.optional(),
	seconds: x().finite().min(0).max(2 ** 53 - 1).optional()
});
//#endregion
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/packages/multiTenant/adminWeb/pages/users.vue?vue&type=script&setup=true&lang.ts
var ke = { class: "usersPage" }, Ae = { class: "pageHeading" }, je = { class: "usersToolbar" }, Me = { class: "searchActions" }, Ne = ["aria-busy"], Pe = { class: "accountName" }, Fe = { class: "timeText" }, Ie = { class: "timeText" }, Le = { class: "rowActions" }, Re = { class: "formContent" }, ze = {
	key: 0,
	class: "targetIdentity"
}, Be = { class: "resetDescription" }, Ve = { class: "balanceContent" }, He = { class: "balanceHeading" }, Ue = ["aria-busy"], We = {
	key: 0,
	class: "walletList"
}, Ge = {
	class: "creditSection",
	"aria-labelledby": "adminCreditTitle"
}, Ke = { id: "adminCreditTitle" }, qe = {
	key: 1,
	class: "transactionsSection",
	"aria-labelledby": "adminTransactionsTitle"
}, Je = { id: "adminTransactionsTitle" }, Ye = { class: "moneyText" }, w = /*#__PURE__*/ le(/* @__PURE__ */ ae({
	__name: "users",
	props: {
		enabled: { type: Boolean },
		saving: { type: Boolean },
		creationUrl: {},
		request: { type: Function }
	},
	emits: [
		"changeEnabled",
		"openCreation",
		"sessionExpired"
	],
	setup(ae, { emit: le }) {
		let b = ae, we = le, Te = d([]), x = d(""), S = d("all"), Ee = d(""), De = d("all"), C = d(1), w = d(10), Xe = d(0), T = d(!1), E = d(""), D = d(!1), O = se(null), k = d(""), A = d(""), j = d(""), M = d(!1), N = d(""), Ze = d(""), Qe = d(""), P = d(""), $e = d(null), F = d(!1), I = se(null), L = se(null), R = d(!1), z = d(""), et = d(!1), B = d("CNY"), V = d(""), H = d(""), tt = d(""), nt = d(""), U = d(""), W = se(null), rt = d(), it = d(null), G = d(""), K = re(() => et.value || it.value !== null), q = re(() => b.saving || M.value || $e.value !== null || K.value || R.value), at = d(), ot = d(), st = d(), ct = re(() => new Intl.DateTimeFormat(de.value, {
			year: "numeric",
			month: "2-digit",
			day: "2-digit",
			hour: "2-digit",
			minute: "2-digit",
			hourCycle: "h23"
		})), J, Y, X, lt, ut, dt, ft = /* @__PURE__ */ new Map(), pt = !1, Z = !1;
		r([
			k,
			A,
			j
		], () => {
			N.value = "", Ze.value = "", Qe.value = "", P.value = "";
		}), r([
			B,
			V,
			H
		], () => {
			W.value || (nt.value = "", U.value = "");
		});
		function mt(e) {
			let t = new Date(e);
			return e > 0 && Number.isFinite(t.getTime()) ? ct.value.format(t) : p("未记录");
		}
		function Q(e, t) {
			return e?.status === 401 && we("sessionExpired"), e instanceof Error ? e.message : t;
		}
		function ht(e) {
			return p(e === "reserved" ? "待结算" : e === "settled" ? "已结算" : "已释放");
		}
		function gt() {
			X?.abort(), X = void 0, I.value = null, L.value = null, R.value = !1, z.value = "", B.value = "CNY", V.value = "", H.value = "", tt.value = "", nt.value = "", U.value = "", W.value = null, G.value = "", ft.clear();
		}
		function _t(e) {
			q.value || T.value || D.value || (gt(), I.value = {
				id: e.id,
				userName: e.userName
			}, tt.value = crypto.randomUUID(), F.value = !0, vt());
		}
		async function vt() {
			if (!F.value || !I.value || K.value) return;
			let e = I.value.id;
			X?.abort();
			let t = new AbortController();
			X = t, R.value = !0, z.value = "";
			try {
				let n = await b.request({
					method: "GET",
					url: "/api/multiTenant/billing/user",
					params: { userId: e },
					signal: t.signal
				});
				!Z && !t.signal.aborted && X === t && I.value?.id === e && (L.value = n);
			} catch (e) {
				!Z && !t.signal.aborted && X === t && (z.value = Q(e, p("读取余额失败，请重试")));
			} finally {
				X === t && (R.value = !1);
			}
		}
		async function yt() {
			if (!F.value || !I.value || !L.value || q.value) return;
			let e = Oe.safeParse(W.value ?? {
				userId: I.value.id,
				currency: B.value,
				amount: V.value.trim(),
				requestId: tt.value,
				note: H.value.trim() || void 0
			});
			if (!e.success) {
				nt.value = p("金额须大于 0，最多 6 位小数且不超过 1000000000"), rt.value?.focus();
				return;
			}
			W.value = e.data;
			let t = new AbortController();
			lt = t, et.value = !0, U.value = "";
			try {
				let n = await b.request({
					method: "POST",
					url: "/api/multiTenant/billing/credit",
					data: e.data,
					signal: t.signal
				});
				if (Z || t.signal.aborted) return;
				L.value = n, W.value = null, V.value = "", H.value = "", tt.value = crypto.randomUUID(), fe.success(p("余额已增加"));
			} catch (e) {
				!Z && !t.signal.aborted && (U.value = Q(e, p("增加余额失败，请重试")));
			} finally {
				lt === t && (lt = void 0, et.value = !1);
			}
		}
		async function bt(t) {
			if (!F.value || !I.value || q.value || t.kind !== "model" || t.status !== "reserved") return;
			let n = I.value.id, r = t.id, i = new AbortController();
			ut = i, it.value = r, G.value = "";
			try {
				let { value: t } = await _e.prompt(({ close: t }) => (dt = t, e("span", p("释放后本次请求不再扣费，仍在进行的上游调用费用由平台承担。"))), p("释放预占"), {
					type: "warning",
					confirmButtonText: p("释放预占"),
					cancelButtonText: p("取消"),
					closeOnClickModal: !1,
					inputValue: ft.get(r) ?? "",
					inputPlaceholder: p("释放原因"),
					inputValidator: (e) => !!e?.trim() && e.trim().length <= 256 || p("请输入 1 到 256 个字符的释放原因")
				});
				if (dt = void 0, Z || i.signal.aborted) return;
				let ee = t.trim();
				ft.set(r, ee);
				let a = await b.request({
					method: "POST",
					url: "/api/multiTenant/billing/release",
					data: {
						userId: n,
						requestId: r,
						reason: ee
					},
					signal: i.signal
				});
				if (Z || i.signal.aborted || I.value?.id !== n) return;
				L.value = a.snapshot, ft.delete(r), fe.success(a.released ? p("预占已释放") : p("该预占已结束，请查看最新账目"));
			} catch (e) {
				!Z && !i.signal.aborted && e !== "cancel" && e !== "close" && (G.value = Q(e, p("释放预占失败，请重试")));
			} finally {
				dt = void 0, ut === i && (ut = void 0, it.value = null);
			}
		}
		async function $() {
			J?.abort();
			let e = new AbortController();
			J = e, T.value = !0, E.value = "", Te.value = [];
			try {
				let t = await b.request({
					method: "GET",
					url: "/api/multiTenant/users/list",
					signal: e.signal,
					params: {
						search: Ee.value,
						status: De.value,
						page: C.value,
						pageSize: w.value
					}
				});
				if (Z || e.signal.aborted || J !== e) return;
				Xe.value = t.total;
				let n = Math.max(1, Math.ceil(t.total / t.pageSize));
				if (t.page > n) {
					C.value = n, await $();
					return;
				}
				Te.value = t.items, C.value = t.page, w.value = t.pageSize;
			} catch (t) {
				!Z && !e.signal.aborted && J === e && (E.value = Q(t, p("读取用户列表失败")));
			} finally {
				J === e && (T.value = !1);
			}
		}
		function xt() {
			q.value || (Ee.value = x.value.trim(), De.value = S.value, C.value = 1, $());
		}
		function St() {
			q.value || $();
		}
		function Ct(e) {
			q.value || e === C.value || (C.value = e, $());
		}
		function wt(e) {
			q.value || e === w.value || (w.value = e, C.value = 1, $());
		}
		function Tt() {
			O.value = null, k.value = "", A.value = "", j.value = "", N.value = "", Ze.value = "", Qe.value = "", P.value = "";
		}
		function Et() {
			q.value || T.value || F.value || (Tt(), D.value = !0);
		}
		function Dt(e) {
			q.value || T.value || F.value || (Tt(), O.value = {
				id: e.id,
				userName: e.userName
			}, D.value = !0);
		}
		async function Ot() {
			if (!D.value || q.value) return;
			let e = O.value ? { ...O.value } : null, t = k.value.trim().normalize("NFKC");
			if (!e && (!t || t.length > 64 || t.toLowerCase().length > 64)) {
				N.value = p("账号长度应为 1 到 64 个字符"), at.value?.focus();
				return;
			}
			if (!e && /[\s\u0000-\u001f\u007f]/.test(t)) {
				N.value = p("账号不能包含空白或控制字符"), at.value?.focus();
				return;
			}
			if (A.value.length < 8 || A.value.length > 128) {
				Ze.value = p("密码长度应为 8 到 128 个字符"), ot.value?.focus();
				return;
			}
			if (A.value !== j.value) {
				Qe.value = p("两次输入的密码不一致"), st.value?.focus();
				return;
			}
			let n = new AbortController();
			Y = n, M.value = !0, P.value = "";
			try {
				if (await b.request({
					method: e ? "PUT" : "POST",
					url: e ? "/api/multiTenant/users/password" : "/api/multiTenant/users/create",
					data: e ? {
						id: e.id,
						password: A.value
					} : {
						userName: t,
						password: A.value
					},
					signal: n.signal
				}), Z || n.signal.aborted) return;
				fe.success(p(e ? "密码已重置" : "账号已创建")), D.value = !1, A.value = "", j.value = "", e || (x.value = "", Ee.value = "", S.value = "all", De.value = "all", C.value = 1), await $();
			} catch (e) {
				!Z && !n.signal.aborted && (P.value = Q(e, p("账号操作失败，请重试")));
			} finally {
				Y === n && (Y = void 0, M.value = !1);
			}
		}
		async function kt(e) {
			if (q.value || T.value || F.value) return;
			let t = {
				id: e.id,
				userName: e.userName,
				disabled: !e.disabled
			}, n = new AbortController();
			Y = n, $e.value = t.id, pt = !0, E.value = "";
			try {
				if (await _e.confirm(t.disabled ? ue`确定禁用账号“${t.userName}”？` : ue`确定启用账号“${t.userName}”？`, t.disabled ? p("禁用") : p("启用"), {
					type: "warning",
					confirmButtonText: p("确认"),
					cancelButtonText: p("取消"),
					closeOnClickModal: !1
				}), pt = !1, Z || n.signal.aborted || (await b.request({
					method: "PUT",
					url: "/api/multiTenant/users/state",
					data: {
						id: t.id,
						disabled: t.disabled
					},
					signal: n.signal
				}), Z || n.signal.aborted)) return;
				fe.success(t.disabled ? p("账号已禁用") : p("账号已启用")), await $();
			} catch (e) {
				!Z && !n.signal.aborted && e !== "cancel" && e !== "close" && (E.value = Q(e, p("账号操作失败，请重试")));
			} finally {
				pt = !1, Y === n && (Y = void 0, $e.value = null);
			}
		}
		return ne(() => {
			$();
		}), ie(() => {
			Z = !0, J?.abort(), Y?.abort(), X?.abort(), lt?.abort(), ut?.abort(), dt?.(), pt && _e.close(), A.value = "", j.value = "";
		}), (e, r) => (s(), o("article", ke, [
			a("header", Ae, [a("h1", null, l(i(p)("用户管理")), 1)]),
			a("div", je, [t(i(pe), {
				class: "searchForm",
				labelPosition: "top",
				disabled: q.value,
				onSubmit: ce(xt, ["prevent"])
			}, {
				default: c(() => [
					t(i(g), {
						class: "searchField",
						label: i(p)("账号"),
						for: "adminUsersSearch"
					}, {
						default: c(() => [t(i(h), {
							id: "adminUsersSearch",
							modelValue: x.value,
							"onUpdate:modelValue": r[0] ||= (e) => x.value = e,
							prefixIcon: i(Ce),
							maxlength: 64,
							autocomplete: "off",
							clearable: "",
							onClear: xt
						}, null, 8, ["modelValue", "prefixIcon"])]),
						_: 1
					}, 8, ["label"]),
					t(i(g), {
						class: "statusField",
						label: i(p)("状态"),
						for: "adminUsersStatus"
					}, {
						default: c(() => [t(i(me), {
							id: "adminUsersStatus",
							modelValue: S.value,
							"onUpdate:modelValue": r[1] ||= (e) => S.value = e,
							onChange: xt
						}, {
							default: c(() => [
								t(i(_), {
									value: "all",
									label: i(p)("全部")
								}, null, 8, ["label"]),
								t(i(_), {
									value: "enabled",
									label: i(p)("已启用")
								}, null, 8, ["label"]),
								t(i(_), {
									value: "disabled",
									label: i(p)("已禁用")
								}, null, 8, ["label"])
							]),
							_: 1
						}, 8, ["modelValue"])]),
						_: 1
					}, 8, ["label"]),
					a("div", Me, [t(i(y), {
						nativeType: "submit",
						disabled: T.value
					}, {
						default: c(() => [n(l(i(p)("查询")), 1)]),
						_: 1
					}, 8, ["disabled"]), t(i(y), {
						icon: i(Se),
						loading: T.value,
						disabled: q.value,
						onClick: St
					}, {
						default: c(() => [n(l(i(p)("刷新")), 1)]),
						_: 1
					}, 8, [
						"icon",
						"loading",
						"disabled"
					])])
				]),
				_: 1
			}, 8, ["disabled"]), t(i(y), {
				class: "createButton",
				type: "primary",
				icon: i(xe),
				disabled: q.value || T.value,
				onClick: Et
			}, {
				default: c(() => [n(l(i(p)("新增账号")), 1)]),
				_: 1
			}, 8, ["icon", "disabled"])]),
			E.value ? (s(), u(i(m), {
				key: 0,
				title: E.value,
				type: "error",
				closable: !1,
				showIcon: ""
			}, null, 8, ["title"])) : f("v-if", !0),
			ee((s(), o("div", {
				class: "usersList",
				"aria-busy": T.value
			}, [t(i(he), {
				data: Te.value,
				rowKey: "id",
				emptyText: E.value ? i(p)("读取用户列表失败") : i(p)("暂无用户")
			}, {
				default: c(() => [
					t(i(v), {
						label: i(p)("账号"),
						minWidth: "170"
					}, {
						default: c(({ row: e }) => [a("strong", Pe, l(e.userName), 1)]),
						_: 1
					}, 8, ["label"]),
					t(i(v), {
						label: i(p)("状态"),
						width: "100"
					}, {
						default: c(({ row: e }) => [t(i(ve), {
							type: e.disabled ? "info" : "success",
							size: "small"
						}, {
							default: c(() => [n(l(e.disabled ? i(p)("已禁用") : i(p)("已启用")), 1)]),
							_: 2
						}, 1032, ["type"])]),
						_: 1
					}, 8, ["label"]),
					t(i(v), {
						label: i(p)("创建时间"),
						minWidth: "170"
					}, {
						default: c(({ row: e }) => [a("span", Fe, l(mt(e.createdAt)), 1)]),
						_: 1
					}, 8, ["label"]),
					t(i(v), {
						label: i(p)("最近登录"),
						minWidth: "170"
					}, {
						default: c(({ row: e }) => [a("span", Ie, l(mt(e.lastLoginAt)), 1)]),
						_: 1
					}, 8, ["label"]),
					t(i(v), {
						label: i(p)("操作"),
						width: "230",
						align: "right"
					}, {
						default: c(({ row: e }) => [a("div", Le, [
							t(i(y), {
								link: "",
								type: "primary",
								disabled: q.value || T.value,
								onClick: (t) => _t(e)
							}, {
								default: c(() => [n(l(i(p)("余额")), 1)]),
								_: 1
							}, 8, ["disabled", "onClick"]),
							t(i(y), {
								link: "",
								type: "primary",
								disabled: q.value || T.value,
								onClick: (t) => Dt(e)
							}, {
								default: c(() => [n(l(i(p)("重置密码")), 1)]),
								_: 1
							}, 8, ["disabled", "onClick"]),
							t(i(y), {
								link: "",
								type: e.disabled ? "primary" : "danger",
								loading: $e.value === e.id,
								disabled: q.value || T.value,
								onClick: (t) => kt(e)
							}, {
								default: c(() => [n(l(e.disabled ? i(p)("启用") : i(p)("禁用")), 1)]),
								_: 2
							}, 1032, [
								"type",
								"loading",
								"disabled",
								"onClick"
							])
						])]),
						_: 1
					}, 8, ["label"])
				]),
				_: 1
			}, 8, ["data", "emptyText"])], 8, Ne)), [[i(ge), T.value]]),
			E.value ? f("v-if", !0) : (s(), u(i(be), {
				key: 1,
				class: "usersPagination",
				currentPage: C.value,
				pageSize: w.value,
				pageSizes: [
					10,
					20,
					50
				],
				total: Xe.value,
				disabled: T.value || q.value,
				pagerCount: 5,
				layout: "total, sizes, prev, pager, next",
				"onUpdate:currentPage": Ct,
				"onUpdate:pageSize": wt
			}, null, 8, [
				"currentPage",
				"pageSize",
				"total",
				"disabled"
			])),
			t(i(ye), {
				modelValue: D.value,
				"onUpdate:modelValue": r[6] ||= (e) => D.value = e,
				title: O.value ? i(p)("重置密码") : i(p)("新增账号"),
				width: "min(480px, calc(100vw - 32px))",
				alignCenter: "",
				appendToBody: "",
				destroyOnClose: "",
				closeOnClickModal: !M.value,
				closeOnPressEscape: !M.value,
				showClose: !M.value,
				onClosed: r[7] ||= (e) => !D.value && Tt()
			}, {
				footer: c(() => [t(i(y), {
					disabled: M.value,
					onClick: r[5] ||= (e) => D.value = !1
				}, {
					default: c(() => [n(l(i(p)("取消")), 1)]),
					_: 1
				}, 8, ["disabled"]), t(i(y), {
					type: "primary",
					nativeType: "submit",
					form: "adminUserForm",
					loading: M.value,
					disabled: M.value
				}, {
					default: c(() => [n(l(O.value ? i(p)("保存") : i(p)("创建")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				default: c(() => [a("div", Re, [
					O.value ? (s(), o("div", ze, [
						a("span", null, l(i(p)("账号")), 1),
						a("strong", null, l(O.value.userName), 1),
						a("p", Be, l(i(p)("重置密码后，该账号需要重新登录。")), 1)
					])) : f("v-if", !0),
					t(i(pe), {
						id: "adminUserForm",
						class: "userForm",
						labelPosition: "top",
						disabled: M.value,
						onSubmit: ce(Ot, ["prevent"])
					}, {
						default: c(() => [
							O.value ? f("v-if", !0) : (s(), u(i(g), {
								key: 0,
								label: i(p)("账号"),
								for: "adminNewUserName",
								error: N.value,
								required: ""
							}, {
								default: c(() => [t(i(h), {
									id: "adminNewUserName",
									ref_key: "userNameInput",
									ref: at,
									modelValue: k.value,
									"onUpdate:modelValue": r[2] ||= (e) => k.value = e,
									autocomplete: "off",
									maxlength: 64
								}, null, 8, ["modelValue"])]),
								_: 1
							}, 8, ["label", "error"])),
							t(i(g), {
								label: i(p)("密码"),
								for: "adminNewUserPassword",
								error: Ze.value,
								required: ""
							}, {
								default: c(() => [t(i(h), {
									id: "adminNewUserPassword",
									ref_key: "passwordInput",
									ref: ot,
									modelValue: A.value,
									"onUpdate:modelValue": r[3] ||= (e) => A.value = e,
									type: "password",
									showPassword: "",
									autocomplete: "new-password",
									minlength: 8,
									maxlength: 128
								}, null, 8, ["modelValue"])]),
								_: 1
							}, 8, ["label", "error"]),
							t(i(g), {
								label: i(p)("确认密码"),
								for: "adminNewUserPasswordConfirm",
								error: Qe.value,
								required: ""
							}, {
								default: c(() => [t(i(h), {
									id: "adminNewUserPasswordConfirm",
									ref_key: "confirmationInput",
									ref: st,
									modelValue: j.value,
									"onUpdate:modelValue": r[4] ||= (e) => j.value = e,
									type: "password",
									showPassword: "",
									autocomplete: "new-password",
									minlength: 8,
									maxlength: 128
								}, null, 8, ["modelValue"])]),
								_: 1
							}, 8, ["label", "error"])
						]),
						_: 1
					}, 8, ["disabled"]),
					P.value ? (s(), u(i(m), {
						key: 1,
						title: P.value,
						type: "error",
						closable: !1,
						showIcon: ""
					}, null, 8, ["title"])) : f("v-if", !0)
				])]),
				_: 1
			}, 8, [
				"modelValue",
				"title",
				"closeOnClickModal",
				"closeOnPressEscape",
				"showClose"
			]),
			t(i(ye), {
				modelValue: F.value,
				"onUpdate:modelValue": r[12] ||= (e) => F.value = e,
				title: i(p)("账户余额"),
				width: "min(760px, calc(100vw - 32px))",
				alignCenter: "",
				appendToBody: "",
				destroyOnClose: "",
				closeOnClickModal: !K.value,
				closeOnPressEscape: !K.value,
				showClose: !K.value,
				onClosed: r[13] ||= (e) => !F.value && gt()
			}, {
				footer: c(() => [t(i(y), {
					disabled: K.value,
					onClick: r[11] ||= (e) => F.value = !1
				}, {
					default: c(() => [n(l(i(p)("关闭")), 1)]),
					_: 1
				}, 8, ["disabled"]), t(i(y), {
					type: "primary",
					nativeType: "submit",
					form: "adminUserCreditForm",
					loading: et.value,
					disabled: R.value || K.value || !L.value
				}, {
					default: c(() => [n(l(W.value ? i(p)("重试增加余额") : i(p)("增加余额")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				default: c(() => [a("div", Ve, [
					a("header", He, [a("strong", null, l(I.value?.userName), 1), t(i(y), {
						icon: i(Se),
						loading: R.value,
						disabled: R.value || K.value,
						onClick: vt
					}, {
						default: c(() => [n(l(i(p)("刷新")), 1)]),
						_: 1
					}, 8, [
						"icon",
						"loading",
						"disabled"
					])]),
					z.value ? (s(), u(i(m), {
						key: 0,
						title: z.value,
						type: "error",
						closable: !1,
						showIcon: ""
					}, null, 8, ["title"])) : f("v-if", !0),
					ee((s(), o("div", {
						class: "walletOverview",
						"aria-busy": R.value
					}, [L.value ? (s(), o("dl", We, [(s(!0), o(oe, null, te(L.value.wallets, (e) => (s(), o("div", {
						key: e.currency,
						class: "walletRow"
					}, [
						a("dt", null, l(e.currency), 1),
						a("dd", null, [a("span", null, l(i(p)("余额")), 1), a("strong", null, l(e.balance), 1)]),
						a("dd", null, [a("span", null, l(i(p)("已预占")), 1), a("strong", null, l(e.reserved), 1)]),
						a("dd", null, [a("span", null, l(i(p)("可用余额")), 1), a("strong", null, l(e.available), 1)])
					]))), 128))])) : f("v-if", !0)], 8, Ue)), [[i(ge), R.value]]),
					a("section", Ge, [
						a("h3", Ke, l(i(p)("增加余额")), 1),
						t(i(pe), {
							id: "adminUserCreditForm",
							class: "creditForm",
							labelPosition: "top",
							disabled: R.value || K.value || !!W.value,
							onSubmit: ce(yt, ["prevent"])
						}, {
							default: c(() => [
								t(i(g), {
									class: "currencyField",
									label: i(p)("币种"),
									for: "adminCreditCurrency"
								}, {
									default: c(() => [t(i(me), {
										id: "adminCreditCurrency",
										modelValue: B.value,
										"onUpdate:modelValue": r[8] ||= (e) => B.value = e
									}, {
										default: c(() => [t(i(_), {
											value: "CNY",
											label: "CNY"
										}), t(i(_), {
											value: "USD",
											label: "USD"
										})]),
										_: 1
									}, 8, ["modelValue"])]),
									_: 1
								}, 8, ["label"]),
								t(i(g), {
									class: "amountField",
									label: i(p)("金额"),
									for: "adminCreditAmount",
									error: nt.value,
									required: ""
								}, {
									default: c(() => [t(i(h), {
										id: "adminCreditAmount",
										ref_key: "creditAmountInput",
										ref: rt,
										modelValue: V.value,
										"onUpdate:modelValue": r[9] ||= (e) => V.value = e,
										inputmode: "decimal",
										autocomplete: "off",
										maxlength: 20
									}, null, 8, ["modelValue"])]),
									_: 1
								}, 8, ["label", "error"]),
								t(i(g), {
									class: "noteField",
									label: i(p)("备注"),
									for: "adminCreditNote"
								}, {
									default: c(() => [t(i(h), {
										id: "adminCreditNote",
										modelValue: H.value,
										"onUpdate:modelValue": r[10] ||= (e) => H.value = e,
										maxlength: 256,
										autocomplete: "off"
									}, null, 8, ["modelValue"])]),
									_: 1
								}, 8, ["label"])
							]),
							_: 1
						}, 8, ["disabled"]),
						U.value ? (s(), u(i(m), {
							key: 0,
							title: U.value,
							type: "error",
							closable: !1,
							showIcon: ""
						}, null, 8, ["title"])) : f("v-if", !0)
					]),
					L.value ? (s(), o("section", qe, [
						a("h3", Je, l(i(p)("最近 20 笔账目")), 1),
						t(i(he), {
							data: L.value.transactions,
							rowKey: "id",
							emptyText: i(p)("暂无账目")
						}, {
							default: c(() => [
								t(i(v), {
									label: i(p)("时间"),
									minWidth: "160"
								}, {
									default: c(({ row: e }) => [n(l(mt(e.createdAt)), 1)]),
									_: 1
								}, 8, ["label"]),
								t(i(v), {
									label: i(p)("类型"),
									width: "100"
								}, {
									default: c(({ row: e }) => [n(l(e.kind === "credit" ? i(p)("增加余额") : i(p)("模型扣费")), 1)]),
									_: 1
								}, 8, ["label"]),
								t(i(v), {
									label: i(p)("金额"),
									minWidth: "150"
								}, {
									default: c(({ row: e }) => [a("span", Ye, l(`${e.kind === "credit" ? "+" : e.status === "settled" && !/^0(?:\.0+)?$/.test(e.amount) ? "-" : ""}${e.amount} ${e.currency}`), 1)]),
									_: 1
								}, 8, ["label"]),
								t(i(v), {
									label: i(p)("状态"),
									width: "100"
								}, {
									default: c(({ row: e }) => [n(l(ht(e.status)), 1)]),
									_: 1
								}, 8, ["label"]),
								t(i(v), {
									label: i(p)("说明"),
									minWidth: "180"
								}, {
									default: c(({ row: e }) => [n(l(e.note || e.label), 1)]),
									_: 1
								}, 8, ["label"]),
								t(i(v), {
									label: i(p)("操作"),
									width: "120",
									align: "right"
								}, {
									default: c(({ row: e }) => [e.kind === "model" && e.status === "reserved" ? (s(), u(i(y), {
										key: 0,
										class: "releaseButton",
										link: "",
										type: "warning",
										loading: it.value === e.id,
										disabled: q.value,
										onClick: (t) => bt(e)
									}, {
										default: c(() => [n(l(i(p)("释放预占")), 1)]),
										_: 1
									}, 8, [
										"loading",
										"disabled",
										"onClick"
									])) : f("v-if", !0)]),
									_: 1
								}, 8, ["label"])
							]),
							_: 1
						}, 8, ["data", "emptyText"]),
						G.value ? (s(), u(i(m), {
							key: 0,
							title: G.value,
							type: "error",
							closable: !1,
							showIcon: ""
						}, null, 8, ["title"])) : f("v-if", !0)
					])) : f("v-if", !0)
				])]),
				_: 1
			}, 8, [
				"modelValue",
				"title",
				"closeOnClickModal",
				"closeOnPressEscape",
				"showClose"
			])
		]));
	}
}), [["__scopeId", "data-v-0a421251"]]);
//#endregion
export { w as default };
