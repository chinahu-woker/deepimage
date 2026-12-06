import { i as e } from "./vue-3IWJ3Axe.js";
import { Q as t } from "./settings-Ci12Jcpo.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/apps/web/src/lib/http.ts
async function n(n) {
	if (!/^\/api\/[a-zA-Z0-9]+(?:\/[a-zA-Z0-9]+)*$/.test(n.url)) throw Error(e("请求必须使用本地接口路径"));
	try {
		let { data: r } = await t.request({
			timeout: 25e3,
			...n,
			headers: {
				...n.headers,
				"x-toonflow-workspace": "1"
			}
		});
		if (!r || typeof r.code != "number") throw Error(e("接口响应格式不正确"));
		if (r.code !== 200) throw Object.assign(Error(r.message || e("请求失败")), { status: r.code });
		return r.data;
	} catch (n) {
		if (t.isCancel(n) || !t.isAxiosError(n)) throw n;
		let r = n.response?.data?.message;
		throw Object.assign(Error(typeof r == "string" && r ? r : n.code === "ECONNABORTED" ? e("请求超时，请重试") : e("请求失败，请检查网络连接")), { status: n.response?.status });
	}
}
//#endregion
export { n as t };
