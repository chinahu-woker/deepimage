import test from 'node:test'
import assert from 'node:assert/strict'
import { applyProjectOperations } from '../media-desk/canvas/project-operations.ts'
import { makeVideoBody, generateVideoWithFallback } from '../src/video-generation.js'
import { videoCanvasOptions } from '../src/video-pricing.js'

function canvas(nodes) {
  let current=structuredClone(nodes)
  return {toObject:()=>({nodes:current,edges:[]}),findNode:id=>current.find(node=>node.id===id),findEdge:()=>undefined,setNodes:nodes=>{current=nodes},setEdges(){}}
}
test('position moves every selected node and malformed coordinates never publish a partial update',()=>{
  const flow=canvas(['a','b'].map(id=>({id,type:'remote-videoGenerationNode',position:{x:100,y:100},data:{}})))
  applyProjectOperations(flow,[{op:'update_node',id:'a',position:{x:0,y:0}},{op:'update_node',nodeId:'b',position:{x:600,y:0}}],[])
  assert.deepEqual(flow.toObject().nodes.map(node=>node.position),[{x:0,y:0},{x:600,y:0}])
  assert.throws(()=>applyProjectOperations(flow,[{op:'update_node',id:'a',x:99},{op:'update_node',id:'b',position:{x:'invalid',y:0}}],[]),/INVALID_GEOMETRY/)
  assert.equal(flow.findNode('a').position.x,0)
})
test('new nodes and rows use measured bounds to avoid overlap',()=>{
  const flow=canvas([{id:'existing',position:{x:100,y:100},dimensions:{width:600,height:700},data:{}}])
  applyProjectOperations(flow,[{op:'add_node',id:'new',type:'videoGen'},{op:'add_node',id:'next',type:'videoGen'}],['remote-videoGenerationNode'])
  for(const a of flow.toObject().nodes)for(const b of flow.toObject().nodes)if(a.id!==b.id){
    const aw=a.dimensions?.width || 400,ah=a.dimensions?.height || 400,bw=b.dimensions?.width || 400,bh=b.dimensions?.height || 400
    assert.ok(a.position.x+aw<=b.position.x || b.position.x+bw<=a.position.x || a.position.y+ah<=b.position.y || b.position.y+bh<=a.position.y)
  }
  const nodes=Array.from({length:6},(_,index)=>({id:String(index),position:{x:0,y:0},dimensions:{width:600+index*70,height:400+index*90},data:{}}))
  const arranged=canvas(nodes)
  applyProjectOperations(arranged,[{op:'auto_layout'}],[])
  for(const a of arranged.toObject().nodes)for(const b of arranged.toObject().nodes)if(a.id!==b.id)
    assert.ok(a.position.x+a.dimensions.width<=b.position.x || b.position.x+b.dimensions.width<=a.position.x || a.position.y+a.dimensions.height<=b.position.y || b.position.y+b.dimensions.height<=a.position.y)
  const obstacle = structuredClone(arranged.findNode('5'))
  applyProjectOperations(arranged,[{op:'auto_layout',nodeIds:['0','1']}],[])
  assert.deepEqual(arranged.findNode('5'),obstacle)
  assert.ok(arranged.findNode('0').position.x>=obstacle.position.x+obstacle.dimensions.width)
})
test('Wan source ratios reject unsupported requests before dispatch; rejection keeps its definitive outcome',async()=>{
  const provider={id:'wan',model:'wan3.0-video-prime',protocol:'newapi-video',endpoint:'https://example.com/v1/videos'}
  assert.ok(!videoCanvasOptions(provider).videoRatios.includes('21:9'))
  assert.throws(()=>makeVideoBody(provider,{prompt:'scene',ratio:'21:9',duration:3,resolution:'1080p'},value=>value),{code:'UNSUPPORTED_RATIO',definiteRejection:true})
  assert.doesNotThrow(()=>makeVideoBody(provider,{prompt:'scene',ratio:'16:9',duration:3,resolution:'1080p'},value=>value))
  const result=await generateVideoWithFallback({providers:new Map([['wan',provider]]),args:{provider:'wan',allowFallback:false},timeoutMs:1000,
    submit:async()=>{throw Object.assign(Error('parameters rejected'),{definiteRejection:true})},monitor:()=>assert.fail('no accepted provider task')})
  assert.equal(result.terminal,'failure')
  assert.equal(result.definiteRejection,true)
})
