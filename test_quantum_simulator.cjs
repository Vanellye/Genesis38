const test=require("node:test");
const assert=require("node:assert/strict");
const q=require("./quantum-simulator.js");
test("X prepares |1>",()=>{const r=q.run(1,[{name:"X",qubit:0}],128,7);assert.deepEqual(r.counts,{"1":128});assert.equal(r.evidence_class,"simulated");});
test("H plus CX creates Bell correlations",()=>{const r=q.run(2,[{name:"H",qubit:0},{name:"CX",control:0,target:1}],2048,42);assert.equal(Object.keys(r.counts).every(k=>k==="00"||k==="11"),true);assert.ok(r.counts["00"]>700&&r.counts["11"]>700);});
test("RY pi rotates |0> to |1>",()=>{const s=q.statevector(1,[{name:"RY",qubit:0,theta:Math.PI}]);assert.ok(Math.abs(s[0].re)<1e-9);assert.ok(Math.abs(s[1].re-1)<1e-9);});
test("QASM includes gates and measurement",()=>{const x=q.toQasm(2,[{name:"H",qubit:0},{name:"CX",control:0,target:1}]);assert.match(x,/OPENQASM 2\.0/);assert.match(x,/h q\[0\]/);assert.match(x,/cx q\[0\],q\[1\]/);assert.match(x,/measure q\[1\] -> c\[1\]/);});
test("invalid qubit indices rejected",()=>assert.throws(()=>q.run(1,[{name:"H",qubit:2}],10,1),/Invalid target qubit/));
