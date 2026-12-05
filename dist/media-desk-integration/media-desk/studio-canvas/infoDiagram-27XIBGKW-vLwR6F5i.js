import { n as e } from "./mermaid-parser.core-C4STFaVm.js";
import { n as t } from "./chunk-Y2CYZVJY-VmJvZ5MB.js";
import { m as n } from "./src-CkCbzveJ.js";
import { c as r } from "./chunk-DU6HZSFF-DV52B2P9.js";
import { f as i } from "./mermaid.core-CcgoKuDb.js";
//#region dist/toonflow-integration/node_modules/.bun/mermaid@11.17.2/node_modules/mermaid/dist/chunks/mermaid.core/infoDiagram-27XIBGKW.mjs
var a = { parse: /* @__PURE__ */ t(async (t) => {
	let r = await e("info", t);
	n.debug(r);
}, "parse") }, o = { version: "11.17.2" }, s = {
	parser: a,
	db: { getVersion: /* @__PURE__ */ t(() => o.version, "getVersion") },
	renderer: { draw: /* @__PURE__ */ t((e, t, a) => {
		n.debug("rendering info diagram\n" + e);
		let o = i(t);
		r(o, 100, 400, !0), o.append("g").append("text").attr("x", 100).attr("y", 40).attr("class", "version").attr("font-size", 32).style("text-anchor", "middle").text(`v${a}`);
	}, "draw") }
};
//#endregion
export { s as diagram };
