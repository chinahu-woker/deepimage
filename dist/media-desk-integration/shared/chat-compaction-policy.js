// Shared by login/catalog sync, the host hook and the standalone Harness config.
// This is a replay budget, never a replacement for the model's contextWindow.
export function chatCompactionPolicy(contextWindow) {
  const window = Number.isSafeInteger(contextWindow) && contextWindow > 0 ? contextWindow : 32768
  const threshold = Math.min(65536, Math.floor(window * 0.8))
  return {
    thresholdRatio: threshold / window,
    retainTokens: Math.min(16384, Math.floor(threshold / 4)),
    headroomTokens: Math.min(8192, Math.floor(window / 8)),
    maxTokens: Math.max(1, Math.min(4096, Math.floor(window / 8))),
  }
}
