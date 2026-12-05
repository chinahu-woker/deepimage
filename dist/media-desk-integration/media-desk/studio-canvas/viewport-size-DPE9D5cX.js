//#region dist/media-desk-integration/media-desk/src/studio/viewport-size.js
var e = Object.freeze({
	width: 1024,
	height: 640
});
function t(e) {
	return [e?.width, e?.height].every((e) => Number.isInteger(e) && e >= 64 && e <= 8192);
}
//#endregion
export { t as n, e as t };
