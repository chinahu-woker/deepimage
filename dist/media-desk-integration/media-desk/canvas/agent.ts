// Node text/vision controls make one server-authorized model call. Browser
// tools and Agent loops remain owned by the project's Harness runtime.
export async function runAgentLoop(messages:any[],context:any,options:any,_onEvent:unknown,signal:AbortSignal,streamModel:any) {
  if(context.tools?.length)throw new Error('包含工具调用的创作任务请交给当前项目的 Harness 助手。')
  signal.throwIfAborted()
  const stream=await streamModel(options.model,{systemPrompt:context.systemPrompt,messages:[...(context.messages || []),...messages],tools:[]})
  const message=await stream.result()
  signal.throwIfAborted()
  if(message.content?.some((part:any)=>part.type === 'toolCall'))throw new Error('节点模型请求不能执行工具，请使用项目创作助手。')
  return [...messages,message]
}
