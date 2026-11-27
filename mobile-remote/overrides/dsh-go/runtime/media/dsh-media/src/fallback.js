import { checkAbort } from './errors.js';

// Only explicit rejection can safely start another billable generation. A lost
// response, timed-out submission, accepted task or result-save failure is never retried.
export async function withMediaFallback(candidates, run, signal, onSwitch = () => {}) {
  let failure;
  for (const [index, candidate] of candidates.slice(0, 3).entries()) {
    checkAbort(signal);
    if (index) onSwitch(candidate);
    try { return await run(candidate); }
    catch (error) {
      if (!['authentication', 'rate_limit', 'model_unavailable'].includes(error?.code)) throw error;
      failure = error;
    }
  }
  throw failure;
}
