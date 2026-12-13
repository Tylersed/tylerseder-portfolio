'use strict';
const desk=document.querySelector('#desk');
const $=s=>desk.querySelector(s);
if(location.hostname!=='tylerseder.com') document.querySelector('#home').href='https://tylerseder.com/';
function download(name,data){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
 a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
const cases=[
 ['Mailbox forwarding','High','08:11 Identity | New browser session for Lee','08:14 Mail | External forwarding enabled','08:18 Help desk | Lee denies making the change',0,'Escalate for account review. The owner disputes an active route for outgoing data.'],
 ['Unusual sign-in region','Medium','08:29 Identity | Region changed within two minutes','08:30 Network | Source matches corporate VPN exit','08:31 Endpoint | Same managed laptop and session',2,'Document the VPN match and device continuity before closure.'],
 ['Endpoint offline','Medium','09:04 Health | Agent heartbeat stopped','09:07 Inventory | Laptop assigned to Finance','09:10 Service desk | No maintenance record or user response',1,'Confirm power and connectivity with the owner. Loss of telemetry alone is inconclusive.'],
 ['Large file export','High','10:15 Storage | 4,280 documents exported','10:16 Audit | Destination is the managed archive','10:20 Change log | Approved migration matches operator, time and volume',2,'Attach the matching change record and archive destination to the ticket.'],
 ['Privileged role added','High','11:11 Directory | New administrator assigned','11:12 HR | Recipient left last week','11:14 Identity | Session active after separation',0,'Immediately refer the active privileged account to identity response for containment.'],
 ['Backup delay','Medium','12:00 Backup | Nightly job overdue','12:04 Scheduler | Retry started','12:08 Storage | No completed snapshot yet',1,'Check the retry and recovery window before closing. Verify a usable snapshot.']
];
const actions=['Escalate','Investigate','Close'];
let current=0,answers={},notes={};
function soc(){
 const c=cases[current], done=Object.keys(answers).length;
 const score=cases.filter((x,i)=>answers[i]===x[5]).length;
 desk.innerHTML=`<h1>SOC Ops Simulator</h1><div class="row"><p>Review the evidence and decide what needs a response. All events are fictional.</p>
 <button id="export">Export handoff ↓</button></div><div class="grid">
 <aside><div class="row"><small>ALERT QUEUE</small>${done}/6 reviewed</div><meter aria-label="Reviewed" value="${done}" max="6"></meter>
 ${cases.map((x,i)=>`<button data-i="${i}" aria-pressed="${i===current}"><small>0${i+1} &nbsp; ${i in answers?'Reviewed':x[1]}</small><br>${x[0]}</button>`).join('')}</aside>
 <section><div class="row"><small>INCIDENT / 00${current+1}</small><strong>${c[1]} priority</strong></div><h2>${c[0]}</h2>
 ${c.slice(2,5).map(line=>{const [source,event]=line.split(' | ');return '<article><span>'+source+' UTC</span><br>'+event+'</article>'}).join('')}
 <label>Analyst notes<textarea rows="2" placeholder="Which evidence supports your decision?"></textarea></label>
 <div class="row">${actions.map((a,i)=>`<button data-action="${i}" ${current in answers?'disabled':''}>${a}</button>`).join('')}</div>
 <div role="status">${current in answers?`<h2>${answers[current]===c[5]?'Correct':'Review'} · ${actions[c[5]]}</h2>You chose ${actions[answers[current]]}. ${c[6]}<p>${score} of ${done} correct</p><button class="primary" id="next">${done===6?'Restart shift':'Next open alert →'}</button>`:''}</div></section></div>`;
 $('textarea').value=notes[current]||'';
 $('textarea').oninput=e=>notes[current]=e.target.value;
 function select(i){current=i;soc();$('section').scrollIntoView({block:'nearest'});$('textarea').focus({preventScroll:true})}
 desk.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>select(+b.dataset.i));
 desk.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{answers[current]=+b.dataset.action;soc();$('#next').focus()});
 if($('#next')) $('#next').onclick=()=>{
 if(done===6){answers={};notes={}}
 select(cases.findIndex((_,i)=>!(i in answers)))};
 $('#export').onclick=()=>download('shift',cases.map(([alert],i)=>({alert,decision:actions[answers[i]]||'Pending',notes:notes[i]||''})));
}
function results(rows,title){
 const out=$('#result');out.replaceChildren();
 const heading=document.createElement('h2');heading.textContent=title;out.append(heading);
 for(const [name,status] of rows){
 const item=document.createElement('article'),label=document.createElement('b');
 label.textContent=name;item.append(label,status);out.append(item)}
 const save=document.createElement('button');save.textContent='Export JSON ↓';
 save.onclick=()=>download('report',rows);out.append(save);
}
function access(){
 desk.innerHTML=`<h1>Access audit</h1><p>Review a fictional directory or paste anonymized records. All checks run locally.</p>
 <section><label>Account, role (admin/user), MFA (yes/no), inactive days, employment (active/left)
 <textarea rows="6" spellcheck="false">rowan,admin,no,2,active
avery,user,yes,91,active
kai,admin,yes,32,left
sage,user,yes,4,active</textarea></label>
 <div class="row"><label>Flag inactivity at <input type="number" min="1" max="3650" value="90" required> days</label><button class="primary">Run audit →</button></div></section>
 <section id="result" role="status"></section>`;
 $('button').onclick=()=>{
 const limit=$('input');if(!limit.reportValidity())return;
 let flags=0,invalid=0;
 const rows=$('textarea').value.trim().split('\n').map((line,i)=>{
 const fields=line.split(',').map(x=>x.trim());
 const [name,role,mfa,days,status]=fields;
 if(fields.length!==5||!name||!['admin','user'].includes(role)||!['yes','no'].includes(mfa)||!/^\d+$/.test(days)||!['active','left'].includes(status)){
 invalid++;return ['Row '+(i+1),'Invalid record. Check all five fields.']}
 const issues=[];
 if(status==='left')issues.push('Former employee · verify access removal');
 if(mfa==='no')issues.push(role==='admin'?'Privileged account missing MFA':'MFA missing');
 if(+days>=+limit.value)issues.push('Dormant · verify need with owner');
 if(issues.length)flags++;
 return [name,issues.join(' / ')||'No policy flags']});
 results(rows,flags+' flagged accounts · '+invalid+' invalid rows')};
}
function integrity(){
 desk.innerHTML=`<h1>File integrity</h1><p>Compare a trusted original with another copy using SHA-256. Files stay in this browser. Matching bytes alone cannot establish safety.</p>
 <div class="grid"><aside><small>01 / BASELINE</small><h2>Trusted file</h2><input aria-label="Trusted file" type="file"></aside>
 <section><small>02 / VERIFY</small><h2>Candidate file</h2><input aria-label="Candidate file" type="file"></section></div>
 <p>Up to 25 MiB per file. You can also try a fictional approval record with one changed digit.</p>
 <div class="row"><button class="primary">Compare files →</button><button id="sample">Try sample</button></div>
 <section role="status" id="result"></section>`;
 const out=$('#result'),inputs=[...desk.querySelectorAll('input')];
 inputs.forEach(i=>i.onchange=()=>out.replaceChildren());
 async function compare(files){
 if(files.some(f=>!f||f.size>25*1024**2)){out.textContent='Select two files within the size limit.';return}
 desk.querySelectorAll('button,input').forEach(e=>e.disabled=true);
 out.textContent='Calculating…';
 try{
 const rows=await Promise.all(files.map(async f=>{
 const digest=await crypto.subtle.digest('SHA-256',await f.arrayBuffer());
 return [f.name,Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')]}));
 if(out.isConnected)results(rows,rows[0][1]===rows[1][1]?'Hashes match':'Change detected');
 }catch{out.textContent='Unable to read files. Use HTTPS or localhost and try again.'}
 finally{if(out.isConnected)desk.querySelectorAll('button,input').forEach(e=>e.disabled=false)}
 }
 $('button').onclick=()=>compare(inputs.map(i=>i.files[0]));
 $('#sample').onclick=()=>compare([120,125].map(n=>new File(['Approved amount '+n],'approval-'+n+'.txt')));
}
function render(){
 const labs={soc,access,integrity};
 const key=Object.hasOwn(labs,location.hash.slice(1))?location.hash.slice(1):'soc';
 document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+key?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 labs[key]();window.scrollTo(0,0)
}
window.onhashchange=render;render();
