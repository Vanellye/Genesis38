(()=>{'use strict';
/* Role identities and bounded quantum-inspired planning. All agent reasoning runs on the configured classical model endpoint. */
const ROLE_EMOJI=Object.freeze({
'Systems Architect':'🏛️','Android Engineer':'📱','C++ Native Engineer':'⚙️','Web Platform Engineer':'🌐',
'AI Systems Engineer':'🧠','Local Inference Specialist':'🦙','Backend Engineer':'🗄️','Security Engineer':'🛡️',
'QA Test Engineer':'🧪','DevOps Release Engineer':'🚀','Data Architect':'🧬','Research Analyst':'🔎',
'Mathematician':'📐','UX Researcher':'🎯','Product Designer':'🎨','Creative Director':'🎭',
'3D Geometry Engineer':'🧊','Music Systems Designer':'🎵','Knowledge Curator':'📚','Governance Reviewer':'⚖️',
'Performance Engineer':'⚡','Documentation Engineer':'📝','Accessibility Specialist':'♿','Integration Engineer':'🔗'
});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function roleEmoji(name){return ROLE_EMOJI[name]||'🤖'}
function plan(query,roles){
 const selected=Array.from(new Set((roles||[]).filter(x=>typeof x==='string'&&x in Object.fromEntries(Object.keys(ROLE_EMOJI).map(k=>[k,true]))))).slice(0,4);
 const hypotheses=[
  {id:'evidence',weight:.34,emoji:'🔎',guide:'Separate observed evidence, assumptions and unknowns.'},
  {id:'design',weight:.26,emoji:'🧩',guide:'Identify a practical implementation and compatibility path.'},
  {id:'risk',weight:.22,emoji:'🛡️',guide:'Check privacy, safety, reversibility and human approval.'},
  {id:'alternatives',weight:.18,emoji:'🌱',guide:'Compare a simpler alternative and identify the next test.'}
 ];
 return {mode:'quantum-inspired-classical',selectedSpecialists:selected,hypotheses,
  hypothesisPrompt:hypotheses.map(h=>h.emoji+' '+h.guide).join(' '),
  instruction:'Use bounded parallel specialist review, evidence-weighted comparison and explicit uncertainty. Do not invent execution, measurements or external verification.',
  evidenceLabel:'CLASSICAL SOFTWARE ORCHESTRATION · NOT QUANTUM COMPUTATION'};
}
function scoreCandidate(candidate,query){
 const q=new Set(String(query||'').toLowerCase().split(/[^a-z0-9]+/).filter(x=>x.length>2));
 const words=String(candidate||'').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
 if(!words.length)return 0;
 const overlap=words.filter(w=>q.has(w)).length;
 const unique=new Set(words).size/words.length;
 return clamp(.65*overlap/Math.max(1,q.size)+.35*unique,0,1);
}
function synthesize(query,answers){
 return (answers||[]).filter(x=>x&&typeof x.text==='string'&&x.text.trim())
  .map(x=>({...x,score:scoreCandidate(x.text,query)}))
  .sort((a,b)=>b.score-a.score);
}
window.G38Quantum=Object.freeze({roleEmoji,plan,synthesize,scoreCandidate,roles:Object.keys(ROLE_EMOJI),version:'1.1-classical-agent-orchestrator'});
})();