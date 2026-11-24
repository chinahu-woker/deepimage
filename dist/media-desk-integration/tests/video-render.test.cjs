const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

test('对话中的视频链接与附件可识别，重复查询只显示一次', () => {
  const source = fs.readFileSync(path.join(__dirname, '../client.js'), 'utf8')
  const start = source.indexOf('    function generatedVideos(')
  const end = source.indexOf('    function GeneratedVideo(', start)
  const sandbox = { URL }
  vm.runInNewContext(source.slice(start, end) + '\nglobalThis.generatedVideos = generatedVideos', sandbox)
  const attachment = { attachmentId: 'sha256:test', name: 'generated-video.mp4', bytes: 100 }
  const result = (name, content) => ({ root: { kind: 'tool-result', name, content } })
  const calls = [
    result('generate_video', [{ type: 'file', attachment }]),
    result('check_video_task', [{ type: 'file', attachment }]),
    result('generate_video', [{ type: 'text', text: 'Video URL: https://example.com/video.mp4' }]),
    result('generate_video', [{ type: 'text', text: 'Video URL: javascript:alert(1)' }]),
    result('generate_video', [{ type: 'text', text: 'Video URL: https://user:password@example.com/video.mp4' }]),
  ]
  const videos = sandbox.generatedVideos(calls)
  assert.equal(videos.length, 2)
  assert.equal(videos[0].attachment, attachment)
  assert.equal(videos[1].url, 'https://example.com/video.mp4')
})
