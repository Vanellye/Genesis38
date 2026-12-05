(function (root) {
  "use strict";
  const I={re:1,im:0},Z={re:0,im:0};
  function add(a,b){return {re:a.re+b.re,im:a.im+b.im};}
  function mul(a,b){return {re:a.re*b.re-a.im*b.im,im:a.re*b.im+a.im*b.re};}
  function scale(a,s){return {re:a.re*s,im:a.im*s};}
  function applySingle(state,q,m){
    const bit=1<<q,out=state.slice();
    for(let base=0;base<state.length;base++)if((base&bit)===0){
      const a=state[base],b=state[base|bit];
      out[base]=add(mul(m[0][0],a),mul(m[0][1],b));
      out[base|bit]=add(mul(m[1][0],a),mul(m[1][1],b));
    }
    return out;
  }
  const gates={
    H:[[scale(I,Math.SQRT1_2),scale(I,Math.SQRT1_2)],[scale(I,Math.SQRT1_2),scale(I,-Math.SQRT1_2)]],
    X:[[Z,I],[I,Z]],Y:[[Z,{re:0,im:-1}],[{re:0,im:1},Z]],
    Z:[[I,Z],[Z,scale(I,-1)]],S:[[I,Z],[Z,{re:0,im:1}]],
    T:[[I,Z],[Z,{re:Math.SQRT1_2,im:Math.SQRT1_2}]]
  };
  function rotation(name,t){
    const c=Math.cos(t/2),s=Math.sin(t/2);
    if(name==="RX")return [[scale(I,c),{re:0,im:-s}],[{re:0,im:-s},scale(I,c)]];
    if(name==="RY")return [[scale(I,c),scale(I,-s)],[scale(I,s),scale(I,c)]];
    return [[{re:c,im:-s},Z],[Z,{re:c,im:s}]];
  }
  function validate(n,c){
    if(!Number.isInteger(n)||n<1||n>8)throw Error("Choose between 1 and 8 qubits.");
    if(!Array.isArray(c)||c.length>160)throw Error("Circuit must contain at most 160 gates.");
    c.forEach(g=>{
      const name=String(g.name||"").toUpperCase();
      if(["CX","CNOT","CZ","SWAP"].includes(name)){
        if(!Number.isInteger(g.control)||!Number.isInteger(g.target)||g.control<0||g.target<0||g.control>=n||g.target>=n||g.control===g.target)throw Error("Invalid control/target qubit.");
      }else if(["H","X","Y","Z","S","T","RX","RY","RZ"].includes(name)){
        if(!Number.isInteger(g.qubit)||g.qubit<0||g.qubit>=n)throw Error("Invalid target qubit.");
        if(["RX","RY","RZ"].includes(name)&&!Number.isFinite(g.theta))throw Error("Rotation angle must be finite.");
      }else throw Error("Unsupported gate: "+name);
    });
  }
  function applyGate(state,g){
    const n=String(g.name).toUpperCase(),q=Number(g.qubit);
    if(["H","X","Y","Z","S","T","RX","RY","RZ"].includes(n))return applySingle(state,q,gates[n]||rotation(n,Number(g.theta)||0));
    const a=Number(g.control),b=Number(g.target),out=state.slice();
    if(n==="CZ"){for(let i=0;i<state.length;i++)if((i&(1<<a))&&(i&(1<<b)))out[i]=scale(state[i],-1);return out;}
    if(n==="CX"||n==="CNOT"){for(let i=0;i<state.length;i++)if((i&(1<<a))&&!(i&(1<<b))){const j=i|(1<<b);out[i]=state[j];out[j]=state[i];}return out;}
    if(n==="SWAP"){for(let i=0;i<state.length;i++){const x=(i>>a)&1,y=(i>>b)&1;if(x!==y){const j=i^(1<<a)^(1<<b);if(i<j){out[i]=state[j];out[j]=state[i];}}}return out;}
    throw Error("Unsupported gate: "+n);
  }
  function statevector(n,c){validate(n,c);let s=Array.from({length:1<<n},()=>({re:0,im:0}));s[0]={re:1,im:0};c.forEach(g=>s=applyGate(s,g));return s;}
  function run(n,c,shots,seed){
    if(!Number.isInteger(shots)||shots<1||shots>100000)throw Error("Shots must be between 1 and 100,000.");
    const state=statevector(n,c),p=state.map(a=>a.re*a.re+a.im*a.im),total=p.reduce((a,b)=>a+b,0);
    if(Math.abs(total-1)>1e-8)throw Error("Statevector normalization failed.");
    let s=(Number(seed)>>>0)||0x6d2b79f5;
    function random(){s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;}
    const counts={};
    for(let k=0;k<shots;k++){const r=random();let acc=0,index=p.length-1;for(let j=0;j<p.length;j++){acc+=p[j];if(r<acc){index=j;break;}}const bits=index.toString(2).padStart(n,"0").split("").reverse().join("");counts[bits]=(counts[bits]||0)+1;}
    return {statevector:state.map(a=>({re:Number(a.re.toFixed(10)),im:Number(a.im.toFixed(10))})),probabilities:p,counts,shots,qubits:n,engine:"Genesis38 local statevector simulator",evidence_class:"simulated"};
  }
  function toQasm(n,c){
    validate(n,c);const lines=["OPENQASM 2.0;","include \"qelib1.inc\";","qreg q["+n+"];","creg c["+n+"];"];
    c.forEach(g=>{const name=g.name.toUpperCase();if(name==="CX"||name==="CNOT")lines.push("cx q["+g.control+"],q["+g.target+"];");else if(name==="CZ"||name==="SWAP")lines.push(name.toLowerCase()+" q["+g.control+"],q["+g.target+"];");else if(["RX","RY","RZ"].includes(name))lines.push(name.toLowerCase()+"("+Number(g.theta).toFixed(8)+") q["+g.qubit+"];");else lines.push(name.toLowerCase()+" q["+g.qubit+"];");});
    for(let q=0;q<n;q++)lines.push("measure q["+q+"] -> c["+q+"];");return lines.join("\n")+"\n";
  }
  const api={validate,statevector,run,toQasm};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  root.GenesisQuantum=api;
})(typeof globalThis!=="undefined"?globalThis:this);
