// Shared by the authenticated relay adapter and the planning picker.
export async function readTrendBoards(response, onBoard) {
  const invalid = () => new Error('中转热点返回无效数据。')
  if (!response.headers?.get('content-type')?.includes('application/x-ndjson')) {
    const data = await response.json()
    if (!Array.isArray(data?.sources)) throw invalid()
    for (const source of data.sources) onBoard?.(source)
    return data
  }
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  const sources = []
  let pending = ''
  let bytes = 0
  try {
    while (true) {
      const chunk = await reader.read()
      if (chunk.done) throw invalid() // The relay always terminates with a done record.
      bytes += chunk.value.length
      if (bytes > 512 * 1024) throw invalid()
      pending += decoder.decode(chunk.value, {stream: true})
      let end
      while ((end = pending.indexOf('\n')) >= 0) {
        const event = JSON.parse(pending.slice(0, end))
        pending = pending.slice(end + 1)
        if (event.done === true) return {sources}
        if (!event.source?.id || !Array.isArray(event.source.items)) throw invalid()
        sources.push(event.source)
        onBoard?.(event.source)
      }
    }
  } finally {
    await reader.cancel().catch(() => {})
    reader.releaseLock()
  }
}
