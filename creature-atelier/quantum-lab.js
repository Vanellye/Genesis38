
(function(){
  "use strict";
  const $=id=>document.getElementById(id),lab=$("quantum-lab");
  if(!lab||!window.GenesisQuantum)return;
  let qubits=2,circuit=[];
  window.Genesis38QuantumSession=Object.freeze({snapshot:()=>({qubits,circuit:circuit.map(g=>({...g})),qasm:GenesisQuantum.toQasm(qubits,circuit),evidence_class:'simulated'})});
  const controls=$("q-control"),target=$("q-target");
  function status(msg,error){$("q-status").textContent=msg;$("q-status").classList.toggle("error",!!error);}
  function refresh(){
    const opts=Array.from({length:qubits},(_,i)=>'<option value="'+i+'">q'+i+'</option>').join("");
    controls.innerHTML=opts;target.innerHTML=opts;if(qubits>1)target.value="1";render();
  }
  function add(name){
    const q=Number(target.value),c=Number(controls.value);
    if(["CX","CZ","SWAP"].includes(name)){if(c===q){status("Control and target must differ.",true);return;}circuit.push({name,control:c,target:q});}
    else if(["RX","RY","RZ"].includes(name))circuit.push({name,qubit:q,theta:Number($("q-angle").value)*Math.PI/180});
    else circuit.push({name,qubit:q});
    render();status(name+" gate added.");
  }
  function render(){
    $("q-circuit").innerHTML=Array.from({length:qubits},(_,q)=>{
      const gates=circuit.map((g,i)=>{
        if(g.qubit!==q&&g.target!==q&&g.control!==q)return "";
        const label=["CX","CZ"].includes(g.name)?(g.control===q?"●":g.name==="CX"?"⊕":"Z"):g.name==="SWAP"?"×":g.name+(g.theta!==undefined?"("+Math.round(g.theta*180/Math.PI)+"°)":"");
        return '<span class="q-gate" title="Gate '+(i+1)+'">'+label+'</span>';
      }).join("");
      return '<div class="q-wire"><b>q'+q+'</b>'+(gates||'<span class="q-empty">—</span>')+'</div>';
    }).join("");
    $("q-gate-count").textContent=circuit.length+" gates";$("q-run").disabled=!circuit.length;$("q-run-service").disabled=!circuit.length;
  }
  function displayResult(r,label){
    const entries=Object.entries(r.counts||{}).sort((a,b)=>b[1]-a[1]),shots=r.shots||Number($("q-shots").value);
    $("q-results").textContent="Evidence: "+(r.evidence_class||"simulated")+" · "+label+"\nQubits: "+r.qubits+" · Shots: "+shots+"\n\nMeasurement counts\n"+entries.map(([bits,n])=>bits+"  "+n+"  ("+(100*n/shots).toFixed(1)+"%)").join("\n")+"\n\nStatevector amplitudes (first 8)\n"+(r.statevector||[]).slice(0,8).map((a,i)=>"|"+i.toString(2).padStart(qubits,"0").split("").reverse().join("")+">  "+Number(a.re).toFixed(4)+(a.im<0?" - ":" + ")+Math.abs(Number(a.im)).toFixed(4)+"i").join("\n");
    const max=Math.max(1,...entries.map(x=>x[1]));
    $("q-bars").innerHTML=entries.slice(0,12).map(([bits,n])=>'<div class="q-bar"><code>'+bits+'</code><span style="width:'+Math.max(1,100*n/max)+'%"></span><small>'+n+'</small></div>').join("");
  }
  function run(){
    try{
      const r=GenesisQuantum.run(qubits,circuit,Number($("q-shots").value),Number($("q-seed").value)||1);
      displayResult(r,r.engine);
      status("Local statevector simulation complete. No cloud service or quantum hardware was used.");
    }catch(e){status(e.message,true);}
  }
  async function runService(){
    const button=$("q-run-service");button.disabled=true;status("Submitting circuit to the local Quantum service…");
    try{
      const local=location.hostname==="127.0.0.1"||location.hostname==="localhost";
      const url=local&&location.port==="8080"?"/api/mesh/quantum/v1/quantum/run":"http://127.0.0.1:8788/v1/quantum/run";
      const payload={qubits,gates:circuit,shots:Number($("q-shots").value),seed:Number($("q-seed").value)||1};
      const response=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
      const data=await response.json();if(!response.ok)throw Error(data.error||("Quantum service HTTP "+response.status));
      displayResult(data,data.engine);
      status("Quantum service completed. Evidence class: "+data.evidence_class+". This is classical simulation, not hardware.");
    }catch(e){status("Quantum service unavailable: "+e.message,true);}
    finally{button.disabled=!circuit.length;}
  }
  function exportQasm(){
    const a=document.createElement("a"),blob=new Blob([GenesisQuantum.toQasm(qubits,circuit)],{type:"text/plain"});
    a.href=URL.createObjectURL(blob);a.download="genesis38-circuit.qasm";a.click();URL.revokeObjectURL(a.href);
  }
  async function bridgeHealth(){
    const base=$("q-bridge").value.trim().replace(/\/+$/,"");if(!base){status("Enter the local bridge URL.",true);return;}
    try{const r=await fetch(base+"/health"),d=await r.json();if(!r.ok)throw Error(d.error||r.status);status("Bridge reachable · "+d.provider+" · "+d.status+" · device: "+(d.device||"not configured"));}
    catch(e){status("Bridge unavailable: "+e.message,true);}
  }
  async function runNexus(){
    const base=$("q-bridge").value.trim().replace(/\/+$/,""),hardware=$("q-backend").value==="hardware";
    if(!base){status("Enter the local Nexus bridge URL first.",true);return;}
    if(hardware&&!$("q-hardware-approval").checked){status("Explicit hardware approval is required.",true);return;}
    if(hardware&&!window.confirm("Submit this circuit to configured Quantinuum hardware? This may consume account quota or incur charges."))return;
    $("q-nexus-run").disabled=true;status("Contacting your local Nexus bridge…");
    try{
      const r=await fetch(base+"/api/quantum/run",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({qasm:GenesisQuantum.toQasm(qubits,circuit),shots:Number($("q-shots").value),backend_class:hardware?"hardware":"emulator",hardware_approved:hardware&&$("q-hardware-approval").checked})});
      const d=await r.json();if(!r.ok)throw Error(d.error||("Bridge error "+r.status));
      $("q-results").textContent="Evidence: "+d.evidence_class+"\nProvider: "+d.provider+"\nDevice: "+d.device+"\nJob: "+d.job_name+"\n\n"+JSON.stringify(d.counts,null,2);
      $("q-bars").innerHTML="";status("Nexus job completed. Result returned by configured provider bridge.");
    }catch(e){status("Nexus bridge: "+e.message,true);}
    finally{$("q-nexus-run").disabled=false;}
  }
  lab.querySelectorAll("[data-gate]").forEach(b=>b.addEventListener("click",()=>add(b.dataset.gate)));
  $("q-qubits").addEventListener("change",()=>{qubits=Number($("q-qubits").value);circuit=[];refresh();$("q-results").textContent="Run a circuit to see results.";});
  $("q-clear").addEventListener("click",()=>{circuit=[];render();status("Circuit cleared.");});
  $("q-undo").addEventListener("click",()=>{circuit.pop();render();status("Last gate removed.");});
  $("q-run").addEventListener("click",run);$("q-run-service").addEventListener("click",runService);$("q-export").addEventListener("click",exportQasm);
  $("q-bridge-test").addEventListener("click",bridgeHealth);$("q-nexus-run").addEventListener("click",runNexus);
  refresh();
})();
