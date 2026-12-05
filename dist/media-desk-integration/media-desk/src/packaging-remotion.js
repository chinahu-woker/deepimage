import React, { useLayoutEffect, useRef } from 'react'
import { AbsoluteFill, Composition, OffthreadVideo, registerRoot, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { drawPackagingOverlay } from './packaging-template.js'

const h = React.createElement
function WrappedVideo({template,cues}) {
  const frame = useCurrentFrame()
  const {width,height,fps} = useVideoConfig()
  const canvas = useRef(null)
  useLayoutEffect(() => drawPackagingOverlay(canvas.current,{width,height,template,cues},frame/fps),[frame,width,height,fps,template,cues])
  return h(AbsoluteFill,null,
    h(OffthreadVideo,{src:staticFile('source.mp4'),style:{width:'100%',height:'100%',objectFit:'contain'}}),
    h('canvas',{ref:canvas,style:{position:'absolute',inset:0,pointerEvents:'none'}}))
}

registerRoot(() => h(Composition,{id:'Packaging',component:WrappedVideo,durationInFrames:30,fps:30,width:720,height:1280,
  defaultProps:{width:720,height:1280,frames:30,template:{},cues:[]},
  calculateMetadata:({props}) => ({width:props.width,height:props.height,durationInFrames:props.frames})}))
