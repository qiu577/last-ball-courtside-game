/* Optional browser bridge. The training service is never loaded as a page dependency. */
(() => {
 const stages={队长:'captain',志愿者:'volunteer',医生:'doctor'};
 let session=null;
 window.addEventListener('campus-game:completed',event=>{session=structuredClone(event.detail)});
 window.addEventListener('campus-game:reset',()=>{session=null});
 function context(character){
  if(!session||!stages[character])throw new Error('请先完成游戏并选择演练角色。');
  return {character,stage:stages[character],case_facts:structuredClone(session.case_facts)};
 }
 async function request(task,data,{requestId=crypto.randomUUID(),mode='tuned',timeoutMs=75000}={}){
  const configured=window.CAMPUS_AI_CONFIG?.serviceUrl;
  if(!configured)throw new Error('尚未设置演练服务地址。');
  const base=new URL(configured);
  if(!['http:','https:'].includes(base.protocol))throw new Error('服务地址协议无效。');
  const response=await fetch(new URL('/v1/'+task,base),{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({request_id:requestId,mode,context:data}),signal:AbortSignal.timeout(timeoutMs)});
  if(!response.ok)throw new Error('演练服务返回 '+response.status);
  return {request_id:requestId,...await response.json()};
 }
 window.campusPractice={
  session:()=>structuredClone(session),
  dialogue:(role,messages,options)=>request('dialogue',{...context(role),messages},options),
  evaluation:(role,rubric,transcript,options)=>request('evaluation',{...context(role),rubric_id:rubric.id,rubric_version:rubric.version,transcript},options)
 };
})();
