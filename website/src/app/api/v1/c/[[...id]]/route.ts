import type { NextRequest } from 'next/server'

// Keep existing shares, expiry and revocation on the same ciphertext store.
// The decryption key stays in the public URL fragment, on the recipient's device.
const storage = 'https://go.dshtui.com'
const maxBytes = 20 * 1024 * 1024
type Params = { params: Promise<{ id?: string[] }> }

async function proxy(request: NextRequest, { params }: Params) {
  const { id = [] } = await params
  const upload = request.method === 'POST'
  if (upload ? id.length !== 0 : id.length !== 1 || !/^[a-zA-Z0-9]{10}$/.test(id[0])) {
    return new Response(null, { status: 404 })
  }
  const url = new URL(upload ? '/api/v1/c' : '/api/v1/c/' + id[0], storage)
  const headers = new Headers()
  const init: RequestInit & { duplex?: 'half' } = {
    method: request.method, headers, cache: 'no-store', redirect: 'error', signal: request.signal,
  }
  if (upload) {
    const ttl = request.nextUrl.searchParams.get('ttl') ?? '30d'
    if (!['7d', '30d', 'forever'].includes(ttl)) return new Response(null, { status: 400 })
    if (request.headers.get('content-type') !== 'application/octet-stream' || !request.body) {
      return new Response(null, { status: 415 })
    }
    const length = request.headers.get('content-length')
    if (!length || !/^\d+$/.test(length)) return new Response(null, { status: 411 })
    if (Number(length) === 0) return new Response(null, { status: 400 })
    if (Number(length) > maxBytes) return new Response(null, { status: 413 })
    url.searchParams.set('ttl', ttl)
    headers.set('content-type', 'application/octet-stream')
    headers.set('content-length', length)
    init.body = request.body
    init.duplex = 'half'
  } else if (request.method === 'DELETE') {
    const token = request.headers.get('authorization')
    if (!token?.startsWith('Bearer ')) return new Response(null, { status: 401 })
    headers.set('authorization', token)
  }
  try {
    const result = await fetch(url, init)
    const responseHeaders = new Headers({
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Content-Type': result.ok && request.method === 'GET' ? 'application/octet-stream' : 'application/json',
    })
    const retryAfter = result.headers.get('retry-after')
    if (result.status === 429 && retryAfter) responseHeaders.set('Retry-After', retryAfter)
    return new Response(result.body, {
      status: result.status,
      headers: responseHeaders,
    })
  } catch {
    return new Response(null, { status: 502 })
  }
}

export { proxy as GET, proxy as POST, proxy as DELETE }
