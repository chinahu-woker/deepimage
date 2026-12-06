// These are the configurable Responses compatibility fields in the installed
// host adapter. Chat/Anthropic-only switches are invalid after an API change.
export function responsesProfile(profile) {
  const allowed=new Set(['supportsDeveloperRole','supportsMaxOutputTokens','supportsStrictMode','supportsLongCacheRetention'])
  const clean=entry=>entry && typeof entry === 'object' ? {...entry,...(entry.compat && {compat:Object.fromEntries(Object.entries(entry.compat).filter(([key])=>allowed.has(key)))})} : entry
  return {...clean(profile),api:'openai-responses',
    ...(Array.isArray(profile.models) && {models:profile.models.map(clean)}),
    ...(profile.modelOverrides && {modelOverrides:Object.fromEntries(Object.entries(profile.modelOverrides).map(([id,row])=>[id,clean(row)]))})}
}
