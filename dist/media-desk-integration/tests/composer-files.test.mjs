import test from 'node:test'
import assert from 'node:assert/strict'
import { clipboardFiles,clipboardText } from '../media-desk/src/composer-files.js'

test('clipboard file flavors retain images and video once, including an items-only browser payload',()=>{
  const image={name:'poster.png',type:'image/png'},video={name:'shot.mp4',type:'video/mp4'}
  const items=[image,video].map(file=>({kind:'file',getAsFile:()=>file}))
  assert.deepEqual(clipboardFiles({files:[image,video],items}),[image,video])
  assert.deepEqual(clipboardFiles({items:[...items,{kind:'string'},{kind:'file',getAsFile:()=>null}]}),[image,video])
})
test('clipboard text preserves long Unicode content while copied files do not insert their file-manager path',()=>{
  const text='电影分镜🎬\n'.repeat(10000)
  assert.equal(clipboardText({getData:()=>text}),text)
  assert.equal(clipboardText({getData:()=> 'file:///Users/user/shot.mp4'},[{name:'shot.mp4'}]),'')
  assert.equal(clipboardText({getData:()=> 'shot.mp4'},[{name:'shot.mp4'}]),'')
  assert.equal(clipboardText({getData:()=> '请分析这段视频'},[{name:'shot.mp4'}]),'请分析这段视频')
})
