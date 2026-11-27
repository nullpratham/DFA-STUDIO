(() => {
"use strict";
const $ = id => document.getElementById(id);
const model = { machine:null, input:null, trace:[], cursor:0, result:null };
let toastTimer;
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2200);}
function list(id){return DFACore.cleanList($(id).value);}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function refreshInitial(){
 const states=list("states"),old=$("initial").value; $("initial").replaceChildren();
 states.forEach(q=>{const o=document.createElement("option");o.value=q;o.textContent=q;$("initial").append(o);});
 $("initial").value=states.includes(old)?old:(states[0]||"");
}
function transitionRows(){
 return [...$("transitionRows").querySelectorAll("tr")].map(tr=>({
  from:tr.querySelector(".from").value,
  symbol:tr.querySelector(".symbol").value,
  to:tr.querySelector(".to").value
 }));
}
function options(select,values,selected){
 select.replaceChildren();
 values.forEach(v=>{const o=document.createElement("option");o.value=v;o.textContent=v;select.append(o);});
 if(values.includes(selected))select.value=selected;
}
function addRow(from="",symbol="",to=""){
 const tr=document.createElement("tr");
 tr.innerHTML='<td><select class="from" aria-label="From state"></select></td><td><select class="symbol" aria-label="Input symbol"></select></td><td><select class="to" aria-label="To state"></select></td><td><button class="remove" type="button" aria-label="Remove transition">×</button></td>';
 options(tr.querySelector(".from"),list("states"),from);
 options(tr.querySelector(".symbol"),list("alphabet"),symbol);
 options(tr.querySelector(".to"),list("states"),to);
 tr.querySelector(".remove").addEventListener("click",()=>{tr.remove();markDirty();});
 ["from","symbol","to"].forEach(cls=>tr.querySelector("."+cls).addEventListener("change",markDirty));
 $("transitionRows").append(tr);
}
function makeRows(){
 $("transitionRows").replaceChildren();
 list("states").forEach(q=>list("alphabet").forEach(a=>addRow(q,a,"")));
 markDirty(false);
}
function markDirty(showToast=true){
 model.machine=null;model.input=null;model.trace=[];model.cursor=0;model.result=null;
 $("definitionBadge").className="badge neutral";$("definitionBadge").textContent="Not applied";
 $("validation").className="validation neutral";$("validation").textContent="Definition changed. Validate & apply before simulating.";
 renderMatrix(null);renderDiagram(null);renderTrace();renderResult();
 if(showToast)toast("Changes made. Apply the DFA again before simulation.");
}
function definition(){
 return {states:$("states").value,alphabet:$("alphabet").value,initial:$("initial").value,finals:$("finals").value,transitions:transitionRows()};
}
function apply(){
 refreshInitial();
 const checked=DFACore.validateDefinition(definition());
 if(!checked.valid){
  model.machine=null;$("definitionBadge").className="badge neutral";$("definitionBadge").textContent="Invalid";
  $("validation").className="validation error";
  $("validation").innerHTML=checked.errors.slice(0,7).map(escapeHtml).join("<br>")+(checked.errors.length>7?`<br>+ ${checked.errors.length-7} more issue(s)`:"");
  renderDiagram(null);renderMatrix(null);resetRun();toast("DFA definition has errors.");return false;
 }
 model.machine=checked.machine;model.input=null;model.trace=[];model.cursor=0;model.result=null;
 $("definitionBadge").className="badge valid";$("definitionBadge").textContent="Valid DFA";
 $("validation").className="validation valid";$("validation").textContent="Valid and complete DFA. Exactly one transition exists for each state-symbol pair.";
 $("summary").textContent=`${model.machine.states.length} states · ${model.machine.alphabet.length} symbols`;
 renderMatrix(model.machine);renderDiagram(model.machine);resetRun();toast("DFA validated and applied.");return true;
}
function renderMatrix(machine){
 const table=$("matrix");
 if(!machine){table.innerHTML='<tbody><tr><td class="empty-cell">Apply a valid DFA to generate the table.</td></tr></tbody>';return;}
 let out="<thead><tr><th>STATE</th>"+machine.alphabet.map(a=>`<th>${escapeHtml(a)}</th>`).join("")+"</tr></thead><tbody>";
 machine.states.forEach(q=>{out+=`<tr><td>${q===machine.initial?"→ ":""}${machine.finals.includes(q)?"◎ ":""}${escapeHtml(q)}</td>`;
 machine.alphabet.forEach(a=>out+=`<td>${escapeHtml(machine.transitions.get(JSON.stringify([q,a])))}</td>`);out+="</tr>";});
 table.innerHTML=out+"</tbody>";
}
function svgElement(tag,attrs,parent){
 const el=document.createElementNS("http://www.w3.org/2000/svg",tag);
 Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,String(v)));
 (parent||$("diagramSvg")).append(el);return el;
}
function renderDiagram(machine){
 const svg=$("diagramSvg");svg.replaceChildren();
 $("diagramPlaceholder").style.display=machine?"none":"grid";
 if(!machine)return;
 const W=760,H=400,n=machine.states.length,cx=W/2,cy=H/2,rx=Math.min(280,Math.max(120,n*55)),ry=95;
 const pos=new Map();
 machine.states.forEach((q,i)=>{const a=-Math.PI/2+2*Math.PI*i/n;pos.set(q,{x:n===1?cx:cx+rx*Math.cos(a),y:n===1?cy:cy+ry*Math.sin(a)});});
 const defs=svgElement("defs",{});const marker=svgElement("marker",{id:"dfa-arrow",viewBox:"0 0 10 10",refX:9,refY:5,markerWidth:7,markerHeight:7,orient:"auto-start-reverse"},defs);
 svgElement("path",{d:"M 0 0 L 10 5 L 0 10 z",fill:"#8b80df"},marker);
 const grouped=new Map();
 machine.states.forEach(from=>machine.alphabet.forEach(sym=>{
  const to=machine.transitions.get(JSON.stringify([from,sym]));
  const key=JSON.stringify([from,to]);if(!grouped.has(key))grouped.set(key,{from,to,symbols:[]});
  grouped.get(key).symbols.push(sym);
 }));
 for(const edge of grouped.values()){
  const p=pos.get(edge.from),q=pos.get(edge.to),label=edge.symbols.join(", ");
  if(edge.from===edge.to){
   const x=p.x,y=p.y;
   svgElement("path",{d:`M ${x-17} ${y-24} C ${x-72} ${y-104}, ${x+72} ${y-104}, ${x+17} ${y-24}`,fill:"none",stroke:"#8b80df","stroke-width":2,"marker-end":"url(#dfa-arrow)"});
   const t=svgElement("text",{x,y:y-91,"text-anchor":"middle",fill:"#5d51bc","font-size":12});t.textContent=label;
  }else{
   const dx=q.x-p.x,dy=q.y-p.y,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,px=-uy,py=ux;
   const reverse=grouped.has(JSON.stringify([edge.to,edge.from]));
   const bend=reverse?42:0;
   const sx=p.x+ux*31,sy=p.y+uy*31,ex=q.x-ux*34,ey=q.y-uy*34;
   const mx=(sx+ex)/2+px*bend,my=(sy+ey)/2+py*bend;
   svgElement("path",{d:`M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`,fill:"none",stroke:"#8b80df","stroke-width":2,"marker-end":"url(#dfa-arrow)"});
   const t=svgElement("text",{x:mx+px*8,y:my+py*8-5,"text-anchor":"middle",fill:"#5d51bc","font-size":12});t.textContent=label;
  }
 }
 const start=pos.get(machine.initial);
 svgElement("path",{d:`M ${start.x-77} ${start.y} L ${start.x-34} ${start.y}`,stroke:"#6556dc","stroke-width":2,fill:"none","marker-end":"url(#dfa-arrow)"});
 machine.states.forEach(q=>{
  const p=pos.get(q),isFinal=machine.finals.includes(q),isStart=q===machine.initial;
  svgElement("circle",{cx:p.x,cy:p.y,r:29,fill:isStart?"#f0eeff":"#fff",stroke:isStart?"#6556dc":"#9ca5b6","stroke-width":2});
  if(isFinal)svgElement("circle",{cx:p.x,cy:p.y,r:23,fill:"none",stroke:"#16815f","stroke-width":2});
  const t=svgElement("text",{x:p.x,y:p.y+4,"text-anchor":"middle",fill:"#263149","font-size":13});t.textContent=q;
 });
}
function renderResult(){
 const el=$("result"),r=model.result;
 el.className="result "+(r?.status==="ACCEPTED"?"accepted":r?.status==="REJECTED"?"rejected":r?"error":"idle");
 el.querySelector("b").textContent=r?(r.status==="ACCEPTED"?"String accepted":r.status==="REJECTED"?"String rejected":r.status==="INVALID_INPUT"?"Invalid input":"Invalid DFA"):"Ready";
 el.querySelector("small").textContent=r?(r.error||`Final state ${r.finalState} ${r.accepted?"is":"is not"} accepting.`):"Run or step through the input string.";
 el.querySelector(".result-symbol").textContent=r?.status==="ACCEPTED"?"✓":r?.status==="REJECTED"?"×":r?"!":"◎";
}
function renderTrace(){
 const trace=$("trace");
 if(!model.trace.length){trace.innerHTML='<div class="empty-trace">The visited states will appear here.</div>';$("stepCount").textContent="0 STEPS";$("activeState").textContent="Current state: —";return;}
 trace.innerHTML=model.trace.slice(0,model.cursor+1).map((item,i)=>`<div class="trace-row ${i===model.cursor?"current":""}"><span class="trace-index">${i}</span><div><div class="trace-path">${i===0?"START":`read ${escapeHtml(item.symbol)}:`} ${i===0?"":""}${i===0?escapeHtml(item.state):escapeHtml(item.state)}</div><div class="trace-desc">${i===0?"Initial state":`After consuming symbol ${escapeHtml(item.symbol)}`}</div></div><span class="trace-state">${escapeHtml(item.state)}</span></div>`).join("");
 $("stepCount").textContent=`${model.cursor} / ${Math.max(0,model.trace.length-1)} STEPS`;
 $("activeState").textContent=`Current state: ${model.trace[model.cursor].state}`;
}
function resetRun(){
 model.input=null;model.trace=[];model.cursor=0;model.result=null;renderTrace();renderResult();
}
function prepareRun(){
 if(!model.machine){toast("Validate and apply the current DFA first.");return false;}
 const input=$("inputString").value;
 if(model.input!==input){const output=DFACore.simulate(model.machine,input);model.input=input;model.trace=output.trace;model.cursor=0;model.result=output.status==="INVALID_INPUT"?output:null;model.fullResult=output;}
 if(model.fullResult?.status==="INVALID_INPUT"){model.cursor=0;model.result=model.fullResult;renderTrace();renderResult();return false;}
 return true;
}
function runAll(){
 if(!prepareRun())return;
 model.cursor=model.trace.length-1;model.result=model.fullResult;renderTrace();renderResult();
}
function stepNext(){
 if(!prepareRun())return;
 if(model.cursor<model.trace.length-1){model.cursor++;renderTrace();}
 if(model.cursor===model.trace.length-1){model.result=model.fullResult;renderResult();}
}
function loadExample(){
 $("states").value="q0, q1";$("alphabet").value="0, 1";$("finals").value="q1";refreshInitial();$("initial").value="q0";
 $("transitionRows").replaceChildren();
 [["q0","0","q0"],["q0","1","q1"],["q1","0","q0"],["q1","1","q1"]].forEach(r=>addRow(...r));
 $("inputString").value="1011";apply();toast("Loaded example: binary strings ending in 1.");
}
function resetWorkspace(){
 $("states").value="q0, q1";$("alphabet").value="0, 1";$("finals").value="q1";refreshInitial();$("initial").value="q0";
 makeRows();$("inputString").value="";$("summary").textContent="2 states · 2 symbols";markDirty(false);toast("Workspace reset.");
}
$("states").addEventListener("change",()=>{refreshInitial();makeRows();});
$("alphabet").addEventListener("change",makeRows);
["initial","finals"].forEach(id=>$(id).addEventListener("change",markDirty));
$("states").addEventListener("input",()=>{});$("alphabet").addEventListener("input",()=>{});
$("addRow").addEventListener("click",()=>{addRow();markDirty();});
$("apply").addEventListener("click",apply);
$("run").addEventListener("click",runAll);$("step").addEventListener("click",stepNext);
$("resetRun").addEventListener("click",resetRun);
$("loadExample").addEventListener("click",loadExample);$("resetAll").addEventListener("click",resetWorkspace);
refreshInitial();makeRows();loadExample();
})();