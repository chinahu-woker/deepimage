export const defaultWebViewport = Object.freeze({width:1024,height:640})

export function validWebViewport(size) {
  return [size?.width,size?.height].every(value => Number.isInteger(value) && value >= 64 && value <= 8192)
}
