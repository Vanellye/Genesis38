import { randomInt } from "node:crypto";

const cadd=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const cmul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]];
const norm2=a=>a[0]*a[0]+a[1]*a[1];

export class StateVector {
  constructor(qubits) {
    if(!Number.isInteger(qubits)||qubits<1||qubits>10) throw new RangeError("qubits must be 1..10");
    this.qubits=qubits;
    this.amplitudes=Array.from({length:2**qubits},()=>[0,0]);
    this.amplitudes[0]=[1,0];
  }
  applySingle(target,matrix) {
    this.#check(target);
    const stride=1<<target, next=this.amplitudes.map(a=>[...a]);
    for(let base=0;base<this.amplitudes.length;base+=stride*2) for(let off=0;off<stride;off++) {
      const i=base+off,j=i+stride,a=this.amplitudes[i],b=this.amplitudes[j];
      next[i]=cadd(cmul(matrix[0][0],a),cmul(matrix[0][1],b));
      next[j]=cadd(cmul(matrix[1][0],a),cmul(matrix[1][1],b));
    }
    this.amplitudes=next; return this;
  }
  h(q){const s=1/Math.sqrt(2);return this.applySingle(q,[[[s,0],[s,0]],[[s,0],[-s,0]]]);}
  x(q){return this.applySingle(q,[[[0,0],[1,0]],[[1,0],[0,0]]]);}
  y(q){return this.applySingle(q,[[[0,0],[0,-1]],[[0,1],[0,0]]]);}
  z(q){return this.applySingle(q,[[[1,0],[0,0]],[[0,0],[-1,0]]]);}
  cnot(control,target) {
    this.#check(control);this.#check(target);
    if(control===target) throw new RangeError("control and target must differ");
    const next=Array.from({length:this.amplitudes.length},()=>[0,0]);
    for(let i=0;i<this.amplitudes.length;i++){const j=((i>>control)&1)?i^(1<<target):i;next[j]=[...this.amplitudes[i]];}
    this.amplitudes=next;return this;
  }
  probabilities(){return this.amplitudes.map(norm2);}
  measure(shots=1) {
    if(!Number.isInteger(shots)||shots<1||shots>1_000_000) throw new RangeError("shots must be 1..1,000,000");
    const p=this.probabilities(),total=p.reduce((a,b)=>a+b,0),counts={};
    for(let s=0;s<shots;s++){let r=randomInt(0,0x7fffffff)/0x7fffffff*total,k=p.length-1;for(let i=0;i<p.length;i++){r-=p[i];if(r<=0){k=i;break;}}const bits=k.toString(2).padStart(this.qubits,"0");counts[bits]=(counts[bits]??0)+1;}
    return {shots,counts,probabilities:p};
  }
  #check(q){if(!Number.isInteger(q)||q<0||q>=this.qubits)throw new RangeError("invalid qubit index");}
}
export const createBellState=()=>new StateVector(2).h(0).cnot(0,1);

export function sampleBellPair(shots=1000) {
  const measured=createBellState().measure(shots);
  return {model:"complex-amplitude-state-vector-simulator",physical_quantum_hardware:false,shots,counts:{"00":measured.counts["00"]??0,"01":measured.counts["01"]??0,"10":measured.counts["10"]??0,"11":measured.counts["11"]??0},probabilities:measured.probabilities,interpretation:"Ideal Bell-state same-basis simulation. Not a physical quantum device, hardware result, or Bell-inequality experiment."};
}
