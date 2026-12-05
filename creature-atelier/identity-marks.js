(()=>{'use strict';
const sigils=['✦','☼','❋','❖','⌘','⟡','☾','✧','⟁','⌬','⧖','⟐','⚝','⧉','◈','⟢','✺','☷','⌖','⟣','⧫','⟠','❂','⧗','✵','☯','⟟','⟊','⧬','✹','⌗','⧭','❈','⌑','⟤','✷','⧈','✴'];
function decorate(){
 const idNode=document.getElementById('petId');
 const match=(idNode?.textContent||'').match(/CREATURE\s+(\d+)/i);
 const n=Math.max(1,Number(match?.[1]||1));
 const avatar=document.getElementById('avatar');
 if(avatar){avatar.dataset.sigil=sigils[(n-1)%sigils.length];avatar.classList.add('animated-creature');}
 document.querySelectorAll('#creatures [data-p]').forEach(button=>{
  const pet=Math.max(1,Number(button.dataset.p)||1);
  button.dataset.sigil=sigils[(pet-1)%sigils.length];
 });
}
const observer=new MutationObserver(decorate);
const start=()=>{decorate();const list=document.getElementById('creatures'),id=document.getElementById('petId'),avatar=document.getElementById('avatar');if(list)observer.observe(list,{childList:true,subtree:true});if(id)observer.observe(id,{childList:true,characterData:true,subtree:true});if(avatar)observer.observe(avatar,{childList:true,characterData:true,subtree:true});};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();