# Dramake adaptation

Discovery: https://varg.ai/how-to/skills/dramake-story-to-short-drama

Original: https://github.com/xixihhhh/ai-short-drama-skill/tree/main/skills/dramake

Pinned revision: `60ca45f1f317ba795f6120fdad65fd8157b97168` (Dramake 0.9.0,
MIT; see LICENSE). The original authors retain their copyright.

`methods.json` contains 42 reviewed Chinese text documents and templates with
original paths and SHA-256 hashes. No upstream executables, provider integration,
sample media or English duplicates are installed. Text is
reference data; the native Studio tool contract remains authoritative. Re-import
a reviewed checkout with `node scripts/import-dramake.mjs <checkout>`.

Short drama, narrative, action and emotional performance use Dramake by default.
Explicitly chosen older director methods remain available. Advertising, travel,
music videos and non-video artifacts keep their corresponding workflows.
Only relevant pages are preloaded; remaining pages are available by path/offset.

The adapter maps project state, generation blocks, edit beats, characters,
voices, dialogue and QA onto `studio_plan`, fixed resource versions and native
generation/assembly tools. It does not create parallel CSV truth or run upstream
commands. Current model capabilities, Responses transport and fee authorization
remain in force. Source examples and provider rankings are not guarantees.

Camera reuse (`camera.id`, `camera.fromShotId`), first/end states and explicit
dependencies also draw on ViMax's storyboard architecture, reviewed at
`6427c3b916fb27acdf923e65199b40914853bc15`:
https://github.com/HKUDS/ViMax . No ViMax runtime or source code is included.

Structured dialogue and sound design survive prompt compilation. Native/reference
dialogue requests that omit the planned words or fail to enable audio are rejected
before paid dispatch. Plan changes invalidate the matching confirmation.
These checks verify request contents, not actual acting, lip synchronization or
motion quality. Sampled frames alone cannot prove those qualities; real output
review remains necessary. No new TTS, lip-sync or motion-generation engine is
installed by this adaptation.
