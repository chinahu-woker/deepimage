// A node script must capture the runtime of the canvas loading it. The page can
// retain older canvases while a rebuilt canvas library is mounted alongside it.
export function scopedNodeBundle(code) {
  const root=/\b([\w$]+)=typeof globalThis<`u`\?globalThis:\1\|\|self/g
  const matches=[...code.matchAll(root)]
  if(matches.length!==1)throw new Error('节点 UMD 入口已变化，无法绑定画布运行库。')
  return code.replace(root,'$1=(document.currentScript?.__studioNodeScope ?? globalThis)')
}
