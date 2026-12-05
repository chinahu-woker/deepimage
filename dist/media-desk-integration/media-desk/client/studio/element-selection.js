import { getDesk,setDesk } from '../desk.js'
let editor
export function bindElementEditor(projectId,flush) {
  const binding={projectId,flush};editor=binding
  return ()=>{if(editor===binding){editor=null;setDesk({activeElementSelection:null})}}
}
export function selectElement(projectId,value) {setDesk({activeElementSelection:value?{projectId,...value}:null})}
export async function flushElementEditor(projectId) {if(editor?.projectId===projectId)await editor.flush()}
export function currentElementSelection(projectId) {const value=getDesk().activeElementSelection;return value?.projectId===projectId?value:undefined}
