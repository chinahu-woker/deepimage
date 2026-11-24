// Some OpenAI-compatible gateways forward to Claude. Apply the ceiling at the
// request projection boundary, where both historical images and tool output pass.
const MAX_REQUEST_IMAGE_EDGE = 3000

function limitTarget(target) {
  const edge = Math.max(target?.width, target?.height)
  if (!(edge > MAX_REQUEST_IMAGE_EDGE)) return target
  const scale = MAX_REQUEST_IMAGE_EDGE / edge
  return { ...target, width: Math.max(1, Math.round(target.width * scale)), height: Math.max(1, Math.round(target.height * scale)) }
}

function wrap(target, key, makeWrapper) {
  if (typeof target?.[key] !== 'function') return () => {}
  const own = Object.getOwnPropertyDescriptor(target, key)
  const wrapped = makeWrapper(target[key])
  Object.defineProperty(target, key, { value: wrapped, configurable: true, writable: true, enumerable: own?.enumerable ?? false })
  return () => {
    if (target[key] !== wrapped) return
    if (own) Object.defineProperty(target, key, own)
    else delete target[key]
  }
}

export function installRequestImageLimits(attachments, llm) {
  const restoreRead = wrap(attachments, 'readImageRequest', original => function (ref, target, signal) {
    return original.call(this, ref, limitTarget(target), signal)
  })
  // Screenshot tools use this method to map coordinates back to the source.
  const restoreProjection = wrap(llm, 'imageRequestTarget', original => function (...args) {
    return limitTarget(original.apply(this, args))
  })
  return () => { restoreProjection(); restoreRead() }
}
