import axios from 'axios-base'
let currentProject:string | undefined
export function activateProject(projectId:string,directory?:string) {currentProject=projectId;if(directory)projects.set(directory,projectId)}
export const projects=new Map<string,string>()
export const projectForDirectory=(directory:string) => projects.get(directory)
export const editorHost=(directory:string) => [...document.querySelectorAll<HTMLElement>('[data-native-canvas]')].find(element => element.dataset.directory === directory)?.closest('.md-workspace-canvas') || document.body
const revisions=new Map<string,string>()
export const apiUrl=(path:string,projectId=currentProject!) => `/media-desk/v2/projects/${encodeURIComponent(projectId)}/canvas-api${path.replace(/^\/api/,'')}`
;(window as any).__deepOperationCanvasApi=apiUrl
;(window as any).__deepOperationCanvasProjectForDirectory=projectForDirectory

// This axios runtime belongs to the canvas library, not the host application.
const createAxios=axios.create.bind(axios)
function attach(instance:typeof axios) {
  instance.interceptors.request.use(config => {
    const path=(config.baseURL || '')+(config.url || '')
    if (path.startsWith('/api/')) {
      let data=config.data
      if (typeof data === 'string') {try {data=JSON.parse(data)} catch {}}
      const directory=config.params?.directory || data?.directory
      const projectId=directory ? projects.get(directory) : currentProject
      if(!projectId)throw new Error('请求没有有效的项目作用域。')
      config.baseURL='';config.url=apiUrl(path,projectId)
      const key=`${projectId}:${config.params?.path || ''}`
      if (path.endsWith('/write') && revisions.has(key) && !config.params?.exclusive && config.params?.expectedRevision === undefined) config.params={...config.params,expectedRevision:revisions.get(key)}
    }
    return config
  })
  instance.interceptors.response.use(response => {
    const projectId=/\/projects\/([^/]+)\//.exec(response.config.url || '')?.[1]
    if(projectId && response.config.url?.endsWith('/workspaces/files/rename')) {
      const data=typeof response.config.data==='string' ? JSON.parse(response.config.data) : response.config.data
      const prefix=decodeURIComponent(projectId)+':'
      const source=prefix+data.path
      for(const [key,value] of [...revisions])if(key===source || key.startsWith(source+'/')) {
        revisions.delete(key)
        revisions.set(prefix+data.target+key.slice(source.length),value)
      }
    }
    const revision=response.headers['x-studio-revision'] || response.data?.data?.revision
    if (projectId && revision && response.config.params?.path) revisions.set(`${decodeURIComponent(projectId)}:${response.config.params.path}`,revision)
    if(projectId && response.data?.data?.deliveryMerged)window.dispatchEvent(new CustomEvent('studio:recover-generations',{detail:{projectId:decodeURIComponent(projectId)}}))
    return response
  },error=>{
    const details=error.response?.data
    if(details?.message || details?.error)error.message=details.message || details.error
    if(details?.code || details?.data?.code)error.code=details.code || details.data.code
    return Promise.reject(error)
  })
  return instance
}
attach(axios)
axios.create=((options:unknown) => attach(createAxios(options as never) as typeof axios)) as typeof axios.create

const originalFetch=window.fetch.bind(window)
window.fetch=((input:RequestInfo | URL,options?:RequestInit) => {
  if (typeof input === 'string' && input.startsWith('/api/')) {
    const parsed=new URL(input,window.location.origin)
    let body:any
    if(typeof options?.body === 'string') {try {body=JSON.parse(options.body)} catch {}}
    const directory=parsed.searchParams.get('directory') || body?.directory
    const projectId=directory ? projects.get(directory) : currentProject
    if(!projectId)return Promise.reject(new Error('请求没有有效的项目作用域。'))
    return originalFetch(apiUrl(input,projectId),options)
  }
  return originalFetch(input,options)
}) as typeof window.fetch

export default axios
export * from 'axios-base'
