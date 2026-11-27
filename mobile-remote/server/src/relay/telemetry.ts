type Bucket = { at: number; hostToClientBytes: number; clientToHostBytes: number; rtts: number[] }
const minute = 60_000

function latency(samples: number[]) {
  if (!samples.length) return { samples: 0, averageMs: null, p95Ms: null }
  const sorted = [...samples].sort((a, b) => a - b)
  return { samples: samples.length, averageMs: samples.reduce((sum, n) => sum + n, 0) / samples.length, p95Ms: sorted[Math.ceil(sorted.length * .95) - 1] }
}

/** Aggregate counters only; never stores a frame, device identity or message content. */
export class RelayTelemetry {
  private readonly since: number
  private buckets = new Map<number, Bucket>()
  private seconds = new Map<number, number>()
  private hostToClientBytes = 0
  private clientToHostBytes = 0
  constructor(private now: () => number = Date.now) { this.since = now() }
  private bucket(now: number) {
    const at = Math.floor(now / minute) * minute
    let bucket = this.buckets.get(at)
    if (!bucket) {
      for (const key of this.buckets.keys()) if (key < at - 59 * minute) this.buckets.delete(key)
      bucket = { at, hostToClientBytes: 0, clientToHostBytes: 0, rtts: [] }; this.buckets.set(at, bucket)
    }
    return bucket
  }
  recordTraffic(from: 'host' | 'client', bytes: number) {
    const now = this.now(), bucket = this.bucket(now), second = Math.floor(now / 1000)
    if (from === 'host') { this.hostToClientBytes += bytes; bucket.hostToClientBytes += bytes }
    else { this.clientToHostBytes += bytes; bucket.clientToHostBytes += bytes }
    if (!this.seconds.has(second)) for (const key of this.seconds.keys()) if (key < second - 59) this.seconds.delete(key)
    this.seconds.set(second, (this.seconds.get(second) ?? 0) + bytes)
  }
  recordLatency(rttMs: number) {
    const bucket = this.bucket(this.now())
    // At most 256 peers / minimum 5s heartbeat => fewer than 4096 samples/minute.
    if (bucket.rtts.length < 4096) bucket.rtts.push(rttMs)
  }
  snapshot() {
    const now = this.now(), current = this.bucket(now), second = Math.floor(now / 1000)
    for (const key of this.seconds.keys()) if (key < second - 59) this.seconds.delete(key)
    const trend = Array.from({ length: 60 }, (_, i) => {
      const at = current.at - (59 - i) * minute, bucket = this.buckets.get(at)
      if (at + minute <= this.since) return { at, hostToClientBytes: null, clientToHostBytes: null, averageMs: null, p95Ms: null }
      return { at, hostToClientBytes: bucket?.hostToClientBytes ?? 0, clientToHostBytes: bucket?.clientToHostBytes ?? 0, ...latency(bucket?.rtts ?? []) }
    })
    const rtts = [...this.buckets.values()].filter(b => b.at >= current.at - 4 * minute).flatMap(b => b.rtts)
    return {
      since: this.since, at: now,
      traffic: { hostToClientBytes: this.hostToClientBytes, clientToHostBytes: this.clientToHostBytes, totalBytes: this.hostToClientBytes + this.clientToHostBytes, bytesPerSecond: [...this.seconds.values()].reduce((sum, n) => sum + n, 0) / Math.max(1, Math.min(60, (now - this.since) / 1000)) },
      latency: { ...latency(rtts), windowMinutes: 5 }, trend,
    }
  }
}
