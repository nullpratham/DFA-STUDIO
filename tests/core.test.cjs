const assert = require("node:assert/strict");
const { validateDefinition, simulate } = require("../src/dfa-core.js");
const valid = {
  states: ["q0","q1"], alphabet: ["0","1"], initial:"q0", finals:["q1"],
  transitions:[
    {from:"q0",symbol:"0",to:"q0"},{from:"q0",symbol:"1",to:"q1"},
    {from:"q1",symbol:"0",to:"q0"},{from:"q1",symbol:"1",to:"q1"}
  ]
};
const checked=validateDefinition(valid);
assert.equal(checked.valid,true);
const machine=checked.machine;
const cases=[
 ["1011","ACCEPTED",["q0","q1","q0","q1","q1"]],
 ["100","REJECTED",["q0","q1","q0","q0"]],
 ["1","ACCEPTED",["q0","q1"]],
 ["0","REJECTED",["q0","q0"]],
 ["","REJECTED",["q0"]],
 ["11111","ACCEPTED",["q0","q1","q1","q1","q1","q1"]],
 ["0000","REJECTED",["q0","q0","q0","q0","q0"]]
];
for(const [input,status,trace] of cases){
 const result=simulate(machine,input);
 assert.equal(result.status,status,`input ${JSON.stringify(input)}`);
 assert.deepEqual(result.trace.map(x=>x.state),trace);
}
assert.equal(simulate(machine,"102").status,"INVALID_INPUT");
assert.match(simulate(machine,"102").error,/position 3/);
assert.equal(validateDefinition({...valid,transitions:valid.transitions.slice(0,3)}).valid,false);
assert.ok(validateDefinition({...valid,transitions:[...valid.transitions,{from:"q0",symbol:"1",to:"q0"}]}).errors.some(e=>e.includes("Duplicate")));
assert.ok(validateDefinition({...valid,finals:["q9"]}).errors.some(e=>e.includes("not in the state set")));
assert.ok(validateDefinition({...valid,initial:"q9"}).errors.some(e=>e.includes("initial state")));
assert.ok(validateDefinition({...valid,alphabet:["ab"]}).errors.some(e=>e.includes("one Unicode character")));
assert.ok(validateDefinition({...valid,states:["q0","q0"]}).errors.some(e=>e.includes("unique")));
assert.ok(validateDefinition({...valid,alphabet:["0","0"]}).errors.some(e=>e.includes("unique")));
assert.ok(validateDefinition({...valid,transitions:[...valid.transitions,{from:"q9",symbol:"0",to:"q0"}]}).valid===false);
assert.ok(validateDefinition({...valid,transitions:[...valid.transitions,{from:"q0",symbol:"x",to:"q1"}]}).valid===false);
assert.equal(simulate(null,"0").status,"INVALID_DEFINITION");
const unicode=validateDefinition({states:["s","f"],alphabet:["😀"],initial:"s",finals:["f"],transitions:[{from:"s",symbol:"😀",to:"f"},{from:"f",symbol:"😀",to:"f"}]});
assert.equal(unicode.valid,true);
assert.equal(simulate(unicode.machine,"😀").status,"ACCEPTED");
console.log(`PASS: ${cases.length+12} core tests`);
