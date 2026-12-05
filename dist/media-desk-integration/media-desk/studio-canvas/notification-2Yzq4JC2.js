import { i as e } from "./vue-Bbl6iB5O.js";
import { Q as t, a as n, z as r } from "./settings-3-x0yz04.js";
//#region dist/toonflow-integration/apps/web/src/lib/notification.ts
function i() {
	return r.isDesktop ? "granted" : window.isSecureContext ? "Notification" in window ? Notification.permission : "unsupported" : "insecure";
}
async function a() {
	let e = i();
	return e === "default" ? Notification.requestPermission() : e;
}
async function o(a) {
	if (n.value.agentNotificationsEnabled && !(document.visibilityState === "visible" && document.hasFocus())) {
		if (r.isDesktop) {
			let { data: n } = await t.post("/api/desktop/notification", a, { headers: { "x-toonflow-desktop": "1" } });
			if (n.code !== 200) throw Error(n.message || e("发送系统通知失败"));
			return;
		}
		i() === "granted" && new Notification(a.title, {
			body: a.body,
			silent: a.silent
		});
	}
}
//#endregion
export { a as n, o as r, i as t };
