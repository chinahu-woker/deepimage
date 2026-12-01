export function getShotVideoTask(shot) {
  return shot?.videoTask || shot?.video
}

export function videoVersion(id, video, fallbackPrompt) {
  const { src, provider, taskId, requestId, updatedAt, visualPrompt, instruction, referenceVersionId } = video
  return {
    id, src, provider, taskId, requestId, updatedAt, ...(video.poster && {poster:video.poster}), ...(video.duration ? { duration: video.duration } : {}),
    ...(video.comparisonOnly && {comparisonOnly:true}),
    visualPrompt: visualPrompt || fallbackPrompt,
    ...(video.submittedPrompt ? { submittedPrompt: video.submittedPrompt } : {}),
    ...(instruction ? { instruction } : {}),
    ...(referenceVersionId ? { referenceVersionId } : {}),
  }
}

export function getShotVideoVersions(shot) {
  if (shot?.videoVersions?.length) return shot.videoVersions
  if (shot?.video?.status !== 'ready' || !shot.video.src) return []
  return [videoVersion('original', shot.video, shot.prompt || shot.visual)]
}

export function getActiveVideoVersionId(shot) {
  return shot?.activeVideoVersionId || getShotVideoVersions(shot).findLast(version=>!version.comparisonOnly)?.id
}

export function playableVideo(version) {
  return { ...version, status: 'ready', message: '视频已生成' }
}

export function rememberShotVideoFailure(shot,task) {
  if (task?.status !== 'failed' || !task.requestId) return
  const {requestId,provider,taskId,message,updatedAt} = task
  const failures = shot.videoFailures ||= []
  const index = failures.findIndex(row=>row.requestId === requestId)
  const result = {status:'failed',requestId,provider,taskId,message,updatedAt}
  if (index === -1) failures.push(result)
  else failures[index] = result
}

export function getShotVideoByRequest(shot, requestId) {
  const task = getShotVideoTask(shot)
  if (task?.requestId === requestId) return task
  const version = getShotVideoVersions(shot).find(row => row.requestId === requestId)
  return version ? playableVideo(version) : shot?.videoFailures?.find(row=>row.requestId === requestId)
}
