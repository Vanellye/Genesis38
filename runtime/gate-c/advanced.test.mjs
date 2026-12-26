import test from "node:test";
import assert from "node:assert/strict";
import { createObserver } from "./observer.mjs";
import { identifyThreat } from "./threat-labels.mjs";
import { createSnapbackController } from "./snapback.mjs";
import { createBellState, StateVector } from "./quantum.mjs";

test("observer preserves stream taxonomy and quarantines unknown or untrusted streams",()=>{
  const o=createObserver();
  assert.equal(o.observe({stream:"upstream",source:"sensor-A",payload:{v:1},trusted:true,integrity:"verified"}).disposition,"observe");
  const unknown=o.observe({stream:"mystery",source:"x",payload:"?"});
  assert.equal(unknown.stream,"unknown");
  assert.equal(unknown.disposition,"quarantine-review");
  assert.equal(o.snapshot().observed,2);
});
test("META ALPHA BETA DELTA PSI threat identifiers are stable and typed",()=>{
  for(const domain of ["META","ALPHA","BETA","DELTA","PSI"]) {
    const t=identifyThreat({domain,source:"test",evidence:["fixture"]});
    assert.match(t.identifier,new RegExp("^G38-"+domain+"-"));
    assert.equal(t.action,"quarantine-and-review");
  }
});
test("snapback suspension expires and checkpoint restore is explicit",()=>{
  let now=100,restored=false;
  const s=createSnapbackController({now:()=>now,suspensionMs:50});
  s.apply({action:"suspend-source",source:"sensor-A",reason:"integrity anomaly"});
  assert.equal(s.isSuspended("sensor-A"),true);
  now=151; assert.equal(s.isSuspended("sensor-A"),false);
  s.apply({action:"restore-checkpoint",source:"local",reason:"rollback",checkpoint:"verified",restore:()=>{restored=true;}});
  assert.equal(restored,true);
});
test("Bell state has equal 00 and 11 probability and normalized amplitudes",()=>{
  const state=createBellState();
  const p=state.probabilities();
  assert.ok(Math.abs(p[0]-0.5)<1e-10);
  assert.ok(Math.abs(p[3]-0.5)<1e-10);
  assert.ok(Math.abs(p[1])<1e-10 && Math.abs(p[2])<1e-10);
  assert.ok(Math.abs(p.reduce((a,b)=>a+b,0)-1)<1e-10);
});
test("single qubit gate bounds are enforced",()=>{
  assert.throws(()=>new StateVector(11),RangeError);
});
