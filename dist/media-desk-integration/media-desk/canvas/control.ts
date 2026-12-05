import { watch,type WatchSource } from 'vue'

// The canvas uses the host project event channel. This small lifecycle helper
// is retained without importing the former application router/MCP runtime.
export function waitForControlValue<T>(read:WatchSource<T | undefined>,signal:AbortSignal):Promise<T> {
  signal.throwIfAborted()
  return new Promise((resolve,reject) => {
    let stop=() => {}
    const abort=() => {stop();reject(signal.reason)}
    signal.addEventListener('abort',abort,{once:true})
    stop=watch(read,value => {if(value !== undefined){stop();signal.removeEventListener('abort',abort);resolve(value)}},{flush:'post'})
    const value=typeof read === 'function' ? read() : read.value
    if(value !== undefined){stop();signal.removeEventListener('abort',abort);resolve(value)}
  })
}
export function registerWorkspaceControl() {}
export function useMcpControl() {}
