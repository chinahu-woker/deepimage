# Xiaoguai MiniMax H3 adapter

This task plugin adapts the Xiaoguai MiniMax H3 text-to-video API to New API's `openai_video` protocol. It reports seconds as usage, passes a stable task ID as the upstream idempotency key, and obtains completed video bytes through a credentialless URL. It does not contain an API key.

Version 0.1.0 has been compiled and activated in the user's New API, and channel #30 is bound to it. The provider-specific gateway price has been configured at CNY 0.08 per second at the site's exchange rate; the upstream charges video seconds independently. Group multipliers may affect the final charge.

When a task requires manual review, its next status request is deferred for five minutes. New API still runs its own polling schedule: until the deadline, the adapter makes read-only `/v1/models` requests as heartbeats and retains the review state. This reduces task-status requests, but does not eliminate background requests. The review flag is preserved for clients until the next actual task-status check. The upstream's timeout and the gateway's task timeout still apply.

The local tests and server-side sandbox use simulated task responses. Actual task submission, settlement and proxy download still need end-to-end verification. This initial adapter supports text-to-video only.

Run the local checks with `node tests/xiaoguai-newapi-adapter.test.cjs` and `node tests/media-timeout-status.test.cjs`.
