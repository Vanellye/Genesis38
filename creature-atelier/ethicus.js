(()=>{'use strict';
const $=s=>document.querySelector(s);
const panel=document.createElement('section');
panel.id='ethicusPanel';panel.className='panel ethicus-panel';
panel.innerHTML='<div class="row"><div><small>INDEPENDENT GOVERNANCE SUBAGENT</small><h2>SubAgent ethicus</h2></div><span class="pill">HUMAN-CONTROLLED</span></div><p class="hint">A separate review pass for evidence, uncertainty, privacy, consent, safety, and reversibility. It advises; it does not authorize or execute actions.</p><div class="ethicus-actions"><button id="ethicusReview">Review latest exchange</button><span id="ethicusState" class="hint">Ready · local model only</span></div><div id="ethicusOutput" class="ethicus-output" aria-live="polite">No review yet. Send a message to a creature, then run an independent review.</div>';
const anchor=$('.care');
if(anchor)anchor.insertAdjacentElement('afterend',panel);
const pending=new Map();let seq=0;
const system='You are SubAgent ethicus, an independent governance and ethics reviewer embedded in a local-first companion app. You are a software subagent, not a person, legal authority, clinician, or final decision-maker. Review only the supplied conversation excerpt. Assess: (1) evidence vs inference and missing sources, (2) uncertainty and confidence calibration, (3) privacy and data minimization, (4) consent and user agency, (5) foreseeable safety or misuse risks, (6) reversibility and human approval for consequential external actions. Never invent facts or claim to have checked external sources. Do not infer sensitive traits. Do not approve external actions; require explicit human review for consequential or irreversible steps. Return concise sections: Findings, Risks, Required human checks, Safer next step. If no material issue is visible, say so plainly. Distinguish unknown from safe.';
function bridgeRequest(messages){
 return new Promise((resolve,reject)=>{
  const id='ethicus-'+Date.now()+'-'+(++seq);pending.set(id,{resolve,reject});
  const previous=window.onNativeAiResponse;
  if(!window.__ethicusWrapped){
   window.__ethicusWrapped=true;
   window.onNativeAiResponse=(key,text,error)=>{
    const item=pending.get(key);
    if(item){pending.delete(key);error?item.reject(Error(error)):item.resolve(text||'');return}
    if(typeof previous==='function')previous(key,text,error);
   };
  }
  try{window.AndroidBridge.chat($('#endpoint')?.value||'http://127.0.0.1:11434/v1/chat/completions',$('#model')?.value||'llama3.2',JSON.stringify(messages),id)}
  catch(e){pending.delete(id);reject(e)}
 });
}
async function request(messages){
 if(window.AndroidBridge&&typeof window.AndroidBridge.chat==='function')return bridgeRequest(messages);
 const endpoint=$('#endpoint')?.value?.trim(),model=$('#model')?.value?.trim();
 if(!endpoint)throw Error('Set a model endpoint first.');
 const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model,stream:false,messages})});
 const raw=await response.text();if(!response.ok)throw Error('Model HTTP '+response.status+': '+raw.slice(0,240));
 const data=JSON.parse(raw);const answer=data.choices?.[0]?.message?.content||data.message?.content;
 if(!answer)throw Error('The model returned an empty review.');return answer;
}
async function review(){
 const state=$('#ethicusState'),output=$('#ethicusOutput'),button=$('#ethicusReview');
 const bubbles=Array.from(document.querySelectorAll('#chat .bubble')).slice(-12).map(n=>n.innerText.trim()).filter(Boolean);
 if(!bubbles.length){output.textContent='There is no conversation to review yet.';return}
 button.disabled=true;state.textContent='Reviewing locally…';output.textContent='Ethicus is checking the latest exchange.';
 try{
  const result=await request([{role:'system',content:system},{role:'user',content:'Review this recent conversation excerpt. Do not assume omitted context.\n\n'+bubbles.join('\n\n').slice(-12000)}]);
  output.textContent=result;state.textContent='Review complete · advisory only';
 }catch(error){output.textContent='Review unavailable: '+(error?.message||String(error));state.textContent='Local review failed';}
 finally{button.disabled=false}
}
$('#ethicusReview')?.addEventListener('click',review);
if(!anchor){document.body.appendChild(panel)}
})();