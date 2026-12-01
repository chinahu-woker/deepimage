export const workbenchEmbedded = typeof window !== 'undefined' && window.parent !== window && window.location.pathname.startsWith(import.meta.env.BASE_URL)

export let workbenchTimelinePreview = false

export function setWorkbenchTimelinePreview(value: boolean) {
  workbenchTimelinePreview = value
}

export function pickWorkbenchFiles(accept: string): Promise<File[]> {
  return new Promise(resolve => {
    const input = document.createElement('input')
    input.type = 'file'
    input.multiple = true
    input.accept = accept
    input.hidden = true
    const finish = (files: File[]) => {
      input.remove()
      resolve(files)
    }
    input.addEventListener('change', () => finish(Array.from(input.files ?? [])), { once: true })
    input.addEventListener('cancel', () => finish([]), { once: true })
    document.body.append(input)
    input.click()
  })
}
