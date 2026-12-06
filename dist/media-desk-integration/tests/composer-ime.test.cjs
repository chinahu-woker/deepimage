const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const vm=require('node:vm')
const {transformSync}=require('esbuild')

function editor() {
  const hooks=[],layouts=[],edits=[],handle={current:null}
  let cursor=0,sends=0,selections=0,replacements=0
  const text=value=>({nodeType:3,nodeName:'#text',nodeValue:value})
  const el={childNodes:[],isConnected:true,contains:()=>false,closest:()=>({}),focus(){},
    get firstChild(){return this.childNodes[0]},replaceChildren(...nodes){replacements++;this.childNodes=nodes}}
  const React={forwardRef:fn=>fn,createElement:(type,props)=>({type,props}),
    useState(value){const index=cursor++;if(!(index in hooks))hooks[index]=value;return [hooks[index],next=>{hooks[index]=typeof next==='function'?next(hooks[index]):next}]},
    useRef(value){const index=cursor++;return hooks[index] ||= {current:value}},
    useImperativeHandle(ref,fn){ref.current=fn()},useLayoutEffect(fn){layouts.push(fn)}}
  const module={exports:{}}
  const {code}=transformSync(readFileSync(join(__dirname,'../media-desk/client/mention-editor.jsx'),'utf8'),{loader:'jsx',format:'cjs'})
  vm.runInNewContext(code,{module,exports:module.exports,queueMicrotask,Node:{TEXT_NODE:3},
    window:{getSelection:()=>({rangeCount:0,removeAllRanges(){selections++},addRange(){}})},
    document:{createTextNode:text,createRange:()=>({setStart(){},setEnd(){}})},
    require:name=>name==='react'?React:name.includes('material-mention')?{mentionPattern:()=>/\uFFF9([^\uFFFB]+)\uFFFB/g,mentionToken:id=>`\uFFF9${id}\uFFFB`}:name.includes('i18n')?{t:v=>v}:{Icon:()=>null}})
  let view
  function render(value='') {
    cursor=0
    view=module.exports.MentionEditor({value,rows:[],onEdit:value=>edits.push(value),onSend:()=>sends++},handle)
    view.props.ref.current=el
    for(const layout of layouts.splice(0))layout()
    return view.props
  }
  render()
  return {render,handle,edits,el,write(value){el.childNodes=[text(value)]},
    get props(){return view.props},get sends(){return sends},get selections(){return selections},get replacements(){return replacements}}
}
const key=(name,code=13)=>({key:name,keyCode:code,nativeEvent:{isComposing:false,keyCode:code},preventDefault(){this.prevented=true},stopPropagation(){this.stopped=true}})

test('IME candidate Enter cannot send, including keyCode 229 without isComposing',async()=>{
  const e=editor()
  const candidate=key('Enter',229)
  e.props.onKeyDown(candidate)
  assert.equal(e.sends,0);assert.ok(!candidate.prevented)
  e.props.onCompositionStart()
  e.write('中文电影')
  e.props.onInput({nativeEvent:{isComposing:true,data:'电影'}})
  assert.equal(e.edits.length,0)
  e.props.onCompositionEnd({data:'中文电影'})
  const confirming=key('Enter')
  e.props.onKeyDown(confirming)
  assert.equal(e.sends,0);assert.ok(!confirming.prevented)
  await new Promise(queueMicrotask)
  assert.equal(e.edits.at(-1),'中文电影')
  e.props.onKeyDown(key('Enter'))
  assert.equal(e.sends,1)
})

test('a rerender and queued caret restoration cannot rewrite an active composition',async()=>{
  const e=editor()
  e.props.onCompositionStart();e.write('正在选字')
  e.handle.current.moveAfterRender(2)
  const replacements=e.replacements,selections=e.selections
  e.render('外部草稿')
  assert.equal(e.replacements,replacements)
  assert.equal(e.selections,selections)
  assert.equal(e.el.firstChild.nodeValue,'正在选字')
  e.props.onCompositionEnd({data:'正在选字'})
  await new Promise(queueMicrotask)
  e.render(e.edits.at(-1))
  assert.equal(e.el.firstChild.nodeValue,'正在选字')
  assert.equal(e.selections,selections+1)
})

test('native composing input and blur recover even if compositionstart or compositionend was missed',()=>{
  const e=editor()
  e.write('输入法')
  e.props.onInput({nativeEvent:{isComposing:true,data:'法'}})
  assert.equal(e.handle.current.isComposing,true)
  e.props.onBlur()
  assert.equal(e.handle.current.isComposing,false)
  assert.equal(e.edits.at(-1),'输入法')
  e.write('输入法恢复')
  e.props.onInput({nativeEvent:{isComposing:false,data:'恢复'}})
  assert.equal(e.edits.at(-1),'输入法恢复')
  const event=key('ArrowDown',40)
  e.props.onKeyDown(event)
  assert.equal(event.stopped,true);assert.ok(!event.prevented)
})
