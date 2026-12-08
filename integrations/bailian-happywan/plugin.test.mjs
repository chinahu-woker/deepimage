import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
const load = async (name) => import('data:text/javascript;base64,' + Buffer.from(await readFile(new URL(name, import.meta.url))).toString('base64'));
const next = await load('./plugin.js');
const base = await load('./base-1.4.2.js');
const { makeVideoBody, prepareWanReferences } = await import('../../dist/media-desk-integration/src/video-generation.js');
const { videoCanvasOptions, relayVideoInputs, estimateVideoPrice } = await import('../../dist/media-desk-integration/src/video-pricing.js');
const ctx = (model, input = {prompt:'一只白瓷杯'}, parameters = {duration:5,resolution:'480P'}) => ({
  baseUrl:'https://example.test', apiKey:'test-only', upstreamModel:model,
  requestBody:next.native.createVideoTask({body:{kind:'json',value:{model,input,parameters}}}).requestBody,
});

test('HappyWan native and OpenAI video registration', () => {
  assert(next.meta.models.includes('happywan'));
  assert(next.meta.protocols.find(p=>p.name==='openai_video').models.includes('happywan'));
  assert(next.meta.usageProfiles.find(p=>p.models.includes('happywan')).schema.seconds);
});
test('desktop capability and request adapter reach HappyWan with mixed references', async () => {
  const provider = {model:'happywan',protocol:'newapi-video'};
  const options = videoCanvasOptions(provider);
  assert(options.durationResolutionMap[0].duration.includes(45));
  assert(!options.durationResolutionMap[0].duration.includes(46));
  assert(options.videoRatios.includes('21:9'));
  assert.deepEqual(relayVideoInputs('happywan'),['text','image','audio','video']);
  const uploaded=[];
  const refs=await prepareWanReferences(provider,[
    {kind:'image',url:'data:image/png;base64,aW1hZ2U='},
    {kind:'video',duration:10,url:'data:video/mp4;base64,dmlkZW8='},
    {kind:'audio',duration:5,url:'data:audio/mpeg;base64,YXVkaW8='},
  ],async ({mime})=>{uploaded.push(mime);return 'https://example.test/media/'+uploaded.length});
  assert.deepEqual(uploaded,['video/mp4','audio/mpeg']);
  const body=makeVideoBody(provider,{prompt:'测试镜头',duration:45,resolution:'720p',ratio:'21:9',generateAudio:true,referenceMedia:refs});
  const request=next.buildSubmitRequest({baseUrl:'https://example.test',apiKey:'test-only',upstreamModel:'happywan',requestBody:body});
  assert.equal(request.body.model,'happywan');
  assert.equal(request.body.parameters.duration,45);
  assert.equal(request.body.parameters.ratio,'21:9');
  assert.equal(request.body.parameters.audio,true);
  assert.equal(request.body.parameters.reference_task_type,'reference');
  assert.deepEqual(request.body.input.media.map(x=>x.type),['reference_image','reference_video','reference_audio']);
});
test('desktop quote counts input video once, retaining synchronized group pricing', () => {
  const provider={id:'newapi:1:video:happywan',model:'happywan',protocol:'newapi-video',apiKeyEnv:'DEEPIMAGE_NEWAPI_1',endpoint:'https://token.aikna.cn/v1/videos',
    billing:{quotaPerUnit:500000,cnyRate:7,ratios:[1],rules:[{plugin:'alibaba',resolutions:['720P'],expression:'tier("720P", u("seconds") * 0.085714285714)'}]}};
  const quote=estimateVideoPrice(provider,{duration:5,resolution:'720p',hasReferences:true,referenceVideoSeconds:10});
  assert.equal(quote.cost.low,Math.round(15*0.085714285714*500000));
  assert.equal(quote.cost.high,quote.cost.low);
  const imageOnly=estimateVideoPrice(provider,{duration:5,resolution:'720p',hasReferences:true,referenceVideoSeconds:0});
  assert.equal(imageOnly.cost.low,Math.round(5*0.085714285714*500000));
  const mediaQuote=estimateVideoPrice(provider,{duration:5,resolution:'720p',hasReferences:true,referenceMedia:[{kind:'image'},{kind:'audio'}]});
  assert.deepEqual(mediaQuote.cost,imageOnly.cost);
  assert.equal(estimateVideoPrice(provider,{duration:5,resolution:'720p',hasReferences:true,referenceMedia:[{kind:'video'}]}).cost,undefined);
});
test('native request preserves model, endpoint, mode, duration and resolution', () => {
  const request = next.buildSubmitRequest(ctx('happywan',undefined,{duration:45,resolution:'720P',ratio:'21:9',return_last_frame:true,output_format:'mov'}));
  assert.equal(request.body.model,'happywan');
  assert.equal(request.body.parameters.duration,45);
  assert.equal(request.body.parameters.reference_task_type,'auto');
  assert.equal(request.body.parameters.ratio,'21:9');
  assert.equal(request.body.parameters.prompt_extend,undefined);
  assert.equal(request.headers['X-DashScope-Async'],'enable');
  assert.match(request.url,/video-generation\/video-synthesis$/);
  assert.throws(()=>next.buildSubmitRequest(ctx('happywan',undefined,{duration:46})),/45/);
});
test('default/automatic duration reserves 45 seconds; explicit duration unchanged', () => {
  assert.equal(next.extractUsage(ctx('happywan',undefined,{})).seconds,45);
  assert.equal(next.extractUsage(ctx('happywan',undefined,{duration:-1})).seconds,45);
  assert.equal(next.extractUsage(ctx('happywan')).seconds,5);
});
test('last frame alone and up to 70 references supported without changing Wan limits', () => {
  assert.doesNotThrow(()=>next.buildSubmitRequest(ctx('happywan',{media:[{type:'last_frame',url:'https://example.test/frame.jpg'}]})));
  const media = ['reference_image','reference_video','reference_audio'].flatMap((type,i)=>Array.from({length:i?10:50},()=>({type,url:'https://example.test/media'})));
  const request = next.buildSubmitRequest(ctx('happywan',{media}));
  assert.equal(request.body.input.media.length,70);
  assert.equal(request.body.parameters.reference_task_type,'reference');
  assert.throws(()=>next.buildSubmitRequest(ctx('happywan',{media:[...media,media[0]]})),/too many/);
  assert.throws(()=>next.buildSubmitRequest(ctx('wan3.0-video',{media})),/too many/);
});
test('edit and extend validate their distinct requirements', () => {
  const input = {media:[{type:'reference_video',url:'https://example.test/video.mp4'}]};
  assert.doesNotThrow(()=>next.buildSubmitRequest(ctx('happywan',input,{reference_task_type:'edit',duration:-1})));
  assert.throws(()=>next.buildSubmitRequest(ctx('happywan',input,{reference_task_type:'edit',duration:5})),/duration -1/);
  assert.throws(()=>next.buildSubmitRequest(ctx('happywan',input,{reference_task_type:'extend',ratio:'16:9'})),/adaptive/);
});
test('settlement uses fractional input + output seconds, no duration double count', () => {
  const task = {model:'happywan'};
  assert.deepEqual(next.extractUsageOnComplete(task,{}, {usage:{input_video_duration:10.5,output_video_duration:5.2,duration:15.7,SR:720}}),{seconds:15.7,resolution:'720P'});
  assert.equal(next.extractUsageOnComplete(task,{}, {usage:{input_video_duration:10.5,duration:15.7}}).seconds,15.7);
  assert.equal(next.extractUsageOnComplete(task,{}, {usage:{input_video_duration:0,output_video_duration:5}}).seconds,5);
});
test('existing model submit, estimate and in-flight completion stay identical', () => {
  const capture = (fn) => {try{return fn();}catch(e){return {error:e.message};}};
  for (const model of base.meta.models) {
    for (const parameters of [{duration:5,resolution:'720P'},{duration:-1,resolution:'1080P'}]) {
      const context = ctx(model,{prompt:'测试',img_url:'https://example.test/image.jpg',audio_url:'https://example.test/audio.wav'},parameters);
      for (const name of ['buildSubmitRequest','extractUsage']) assert.deepEqual(capture(()=>next[name](context)),capture(()=>base[name](context)),model+' '+name);
    }
    const result = {output:{video_url:'https://example.test/out.mp4',task_status:'SUCCEEDED'},usage:{input_video_duration:10,output_video_duration:5,duration:15,SR:720}};
    for (const name of ['extractUsageOnComplete','parseTaskResult','buildQueryRequest']) {
      const args = name==='extractUsageOnComplete' ? [{model},{},result] : [{model,taskId:'existing-task',baseUrl:'https://example.test',apiKey:'test-only'},result];
      assert.deepEqual(capture(()=>next[name](...args)),capture(()=>base[name](...args)),model+' '+name);
    }
  }
});
