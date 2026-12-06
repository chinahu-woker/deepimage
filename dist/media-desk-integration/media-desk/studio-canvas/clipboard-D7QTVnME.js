import { i as e } from "./vue-3IWJ3Axe.js";
import { Q as t, z as n } from "./settings-Ci12Jcpo.js";
//#region ../../../../../../../../../Users/chinhu/Desktop/deepseekPlugin/dist/toonflow-integration/apps/web/src/lib/clipboard.ts
var r = { "x-toonflow-desktop": "1" };
async function i() {
	if (!n.isDesktop) return navigator.clipboard.readText();
	let { data: i } = await t.post("/api/desktop/clipboard/read", {}, { headers: r });
	if (i.code !== 200) throw Error(i.message || e("读取剪贴板失败"));
	return i.data.text;
}
function a(e, t, n) {
	let r = atob(t), i = Uint8Array.from(r, (e) => e.charCodeAt(0));
	return new File([i], n, { type: e });
}
async function o() {
	if (n.isDesktop) {
		let { data: n } = await t.post("/api/desktop/clipboard/read", { format: "files" }, { headers: r });
		if (n.code !== 200) throw Error(n.message || e("读取剪贴板文件失败"));
		return n.data.files.map((e) => a(e.mimeType, e.data, e.name));
	}
	if (!navigator.clipboard?.read) throw Error(e("当前环境不支持读取剪贴板文件"));
	let i = [];
	for (let e of await navigator.clipboard.read()) for (let t of e.types.filter((e) => /^(image|audio|video)\//.test(e))) {
		let n = t.split("/")[1]?.replace(/[^a-z0-9]/gi, "") || "bin";
		i.push(new File([await e.getType(t)], "pasted-media-" + (i.length + 1) + "." + n, { type: t }));
	}
	return i;
}
function s(t) {
	return new Promise((n, r) => {
		let i = new FileReader();
		i.onload = () => n(String(i.result).split(",")[1] ?? ""), i.onerror = () => r(i.error ?? Error(e("图片读取失败"))), i.readAsDataURL(t);
	});
}
async function c(t) {
	if (t.type === "image/png") return t;
	let n = await createImageBitmap(t);
	try {
		let t = document.createElement("canvas");
		t.width = n.width, t.height = n.height;
		let r = t.getContext("2d");
		if (!r) throw Error(e("当前环境无法处理图片"));
		return r.drawImage(n, 0, 0), await new Promise((n, r) => t.toBlob((t) => t ? n(t) : r(Error(e("图片转换失败"))), "image/png"));
	} finally {
		n.close();
	}
}
async function l(i) {
	if (n.isDesktop) {
		let { data: n } = await t.post("/api/desktop/clipboard/write", {
			format: "image",
			image: await s(i)
		}, { headers: r });
		if (n.code !== 200) throw Error(n.message || e("写入剪贴板图片失败"));
		return;
	}
	if (!navigator.clipboard?.write) throw Error(e("当前环境不支持写入剪贴板图片"));
	await navigator.clipboard.write([new ClipboardItem({ "image/png": await c(i) })]);
}
async function u(i) {
	if (!n.isDesktop) return navigator.clipboard.writeText(i);
	let { data: a } = await t.post("/api/desktop/clipboard/write", { text: i }, { headers: r });
	if (a.code !== 200) throw Error(a.message || e("写入剪贴板失败"));
}
//#endregion
export { u as i, i as n, l as r, o as t };
