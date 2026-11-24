const lockfile = require('proper-lockfile')

// The installer and independent Harness processes may share the same runtime.
exports.withRuntimeLock = async function withRuntimeLock(directory, action) {
  let compromised
  const release = await lockfile.lock(directory, {
    stale: 120000, update: 20000,
    retries: { retries: 480, minTimeout: 250, maxTimeout: 5000 },
    onCompromised: error => { compromised = error },
  })
  try {
    const result = await action()
    if (compromised) throw compromised
    return result
  } finally {
    if (!compromised) await release()
  }
}
