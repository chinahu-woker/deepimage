import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp,rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { WorkspaceStore } from '../media-desk/src/db/workspace-store.js'
import { StudioRepository } from '../media-desk/src/studio/repository.js'
import { StudioEditorMedia } from '../media-desk/src/studio/editor-media.js'

async function fixture(t) {
  const root=await mkdtemp(join(tmpdir(),'studio-editor-media-')),workspace=new WorkspaceStore(root)
  workspace.createProject({id:'project'});workspace.db.exec('CREATE TABLE studio_canvas_files(project_id TEXT,path TEXT,revision TEXT)')
  const studio={workspace,repository:new StudioRepository(workspace),desk:{activeCatalog:()=>({id:'account'}),toonflow:{}}}
  studio.desk.toonflow.activeCatalog=()=>studio.desk.activeCatalog()
  const editor=new StudioEditorMedia(studio)
  t.after(async()=>{await editor.stop();workspace.close();await rm(root,{recursive:true,force:true})})
  return {studio,editor}
}

test('simultaneous transcription preparation and confirmation submit one exact operation',async t=>{
  const {studio,editor}=await fixture(t);let posts=0
  studio.desk.activeCatalog=()=>({id:'account',modelDetails:{'whisper-1':{category:'asr',endpoints:['audio-transcription']}}})
  studio.desk.relayRequest=async args=>{args.beforeRequest();posts++;return {text:'原音频',segments:[{text:'原音频',start:0,end:1}]}}
  const form=new FormData();form.set('scope','account');form.set('model','whisper-1');form.set('file',new Blob(['sample'],{type:'audio/wav'}),'clip.wav')
  const request=new Request('http://localhost',{method:'POST',body:form}),input={id:randomUUID(),groupId:'cut',action:'transcriptions',contentType:request.headers.get('content-type'),body:Buffer.from(await request.arrayBuffer())}
  const [a,b]=await Promise.all([editor.prepare('project',input),editor.prepare('project',input)])
  assert.equal(a.approvalId,b.approvalId);assert.equal(studio.repository.approvals('project').length,1)
  studio.repository.decideApproval('project',a.approvalId,true)
  const results=await Promise.allSettled([editor.execute('project',a.approvalId),editor.execute('project',a.approvalId)])
  assert.equal(results.filter(result=>result.status === 'fulfilled').length,1)
  await Promise.all([...editor.active.values()].map(row=>row.work))
  assert.equal(posts,1);assert.equal(editor.get('project',input.id).status,'completed')
  await assert.rejects(editor.execute('project',a.approvalId));assert.equal(posts,1)
})

test('an edit made while speech adapter prepares blocks its final paid POST',async t=>{
  const {studio,editor}=await fixture(t);let posts=0
  studio.desk.audioAdapter={listRelaySpeech:async()=>({models:[{id:'speech'}]}),generate:async args=>{
    studio.desk.activeCatalog=()=>({id:'changed-account'})
    args.beforeRequest();posts++;return {buffer:Buffer.from('fake'),format:'wav'}
  }}
  const input={id:randomUUID(),groupId:'cut',action:'speech',contentType:'application/json',body:Buffer.from(JSON.stringify({scope:'account',model:'speech',text:'旁白'}))}
  const prepared=await editor.prepare('project',input);studio.repository.decideApproval('project',prepared.approvalId,true)
  await editor.execute('project',prepared.approvalId);await Promise.all([...editor.active.values()].map(row=>row.work))
  assert.equal(posts,0);assert.equal(editor.get('project',input.id).status,'failed')
  assert.match(editor.get('project',input.id).error,/变化/)
})

test('same-account provider route changes invalidate unconsumed editor confirmations',async t=>{
  const {studio,editor}=await fixture(t)
  let revision='voice-a'
  studio.desk.generationConfigurationRevision=()=>revision
  const input={id:randomUUID(),groupId:'cut',action:'speech',contentType:'application/json',body:Buffer.from(JSON.stringify({scope:'account',model:'speech',text:'旁白'}))}
  const prepared=await editor.prepare('project',input);studio.repository.decideApproval('project',prepared.approvalId,true)
  revision='voice-b'
  await assert.rejects(editor.execute('project',prepared.approvalId),{code:'APPROVAL_STALE'})
  assert.equal(editor.get('project',input.id).status,'awaiting_approval')
})
