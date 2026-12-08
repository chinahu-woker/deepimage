export function localStyleCover(style) {
  const image = style.sampleImage
  const video = style.sampleVideo?.videoProject?.shots?.[0]?.video
  if (video?.src && video.status === 'ready' && (!image || video.updatedAt >= image.updatedAt)) return { kind: 'video', src: video.src }
  return image?.src ? { kind: 'image', src: image.src } : null
}

export const styleCover = localStyleCover
