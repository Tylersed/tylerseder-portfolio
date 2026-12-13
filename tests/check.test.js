const {test}=require("node:test"), assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const js=fs.readFileSync('case-study.js','utf8');
function harness(kind){
 const button=(textContent='')=>({textContent,focus(){},dataset:{},classList:{toggle(){}},style:{},setAttribute(k,v){this[k]=v}});
 const elements={},arrays={},q=s=>elements[s]??=button(),all=s=>arrays[s]??=[];
 arrays['[data-day]']=[3,7,15,17,24].map(day=>({...button(),dataset:{day}}));
 arrays['[data-choice]']=Array.from({length:6},()=>button());
 arrays['.inbox button']=[button(),button(),button()];
 arrays['.verdict button']=['Investigate','Escalate','Close'].map(t=>button(t));
 const root={dataset:{kind},querySelector:()=>({querySelector:q,querySelectorAll:all,prepend(el){arrays.toggles=el.children}})};
 const document={querySelector:()=>root,createElement:()=>({set innerHTML(s){this.children=Array.from(s.matchAll(/<button /g),()=>button())}})};
 vm.runInNewContext(js,{document,window:{}});
 return {q,all};
}
test('reservation, date changes, waitlist, promotion and cancellation',()=>{
 const {q,all}=harness(0);const act=q('#reserve');
 act.onclick();assert.equal(act.textContent,'Cancel reservation');
 all('[data-day]')[1].onclick();assert.equal(act.textContent,'Join waitlist');
 act.onclick();assert.equal(q('#release').hidden,false);
 q('#release').onclick();assert.match(q('strong').textContent,/confirmed/);
 act.onclick();assert.equal(q('strong').textContent,'1 seat left');
 all('[data-day]')[0].onclick();assert.equal(act.textContent,'Cancel reservation');
 act.onclick();assert.equal(q('strong').textContent,'1 seat left');
});
test('portal filters and handles no results',()=>{
 const {q}=harness(1);
 for(const [value,n] of [['FORm ',1],['qqq',0],['',6]]){q('input').value=value;q('input').oninput();assert.equal(parseInt(q('[role=status]').textContent),n)}
});
test('identity and failover demos handle transitions',()=>{
 const id=harness(2);id.all('toggles')[2].onclick();assert.match(id.q('.panel').innerHTML,/Blocked/);
 const network=harness(3);network.all('toggles')[2].onclick();assert.match(network.q('[role=status]').textContent,/unavailable/);
 network.all('toggles')[3].onclick();assert.match(network.q('[role=status]').textContent,/restored/);
});
test('alert evidence supports decisions and reset',()=>{
 const {q,all}=harness(4);all('.verdict button')[1].onclick();assert.match(q('ol').innerHTML,/Escalate/);
 q('.reset').onclick();assert.match(q('ol').innerHTML,/No decisions/);
});
test('individual and team results',()=>{
 const {q,all}=harness(5);assert.match(q('.scores').innerHTML,/192/);all('toggles')[1].onclick();assert.match(q('.scores').innerHTML,/115/);
});
test('mobile menu, specialties and motion preference',()=>{
 const el=()=>({classList:{state:{},toggle(k,v){this.state[k]=v},contains(k){return this.state[k]}},setAttribute(k,v){this[k]=String(v)},removeAttribute(k){delete this[k]},getAttribute(k){return this[k]},getBoundingClientRect(){return {top:0,bottom:3000}},addEventListener(){},focus(){},contains(){return false},getContext(){return null}});
 const rows=[1,2,3,4].map(n=>{const s={lastChild:{textContent:n}};return {querySelector:()=>s}});
 const els={},actions=[{},{}],events={};
 const document={documentElement:el(),querySelector:s=>els[s]??=el(),querySelectorAll:s=>({'#skills details':rows,'.orbit-controls button':actions}[s]||[]),addEventListener:(e,f)=>events[e]=f,dispatchEvent(){}};
 vm.runInNewContext(fs.readFileSync('script.js','utf8'),{document,window:{},matchMedia:()=>({matches:false}),setInterval(){},scrollY:0,innerHeight:900,addEventListener(){},Event:class{}});
 const menu=els['.menu'];menu.onclick();assert.equal(menu['aria-expanded'],'true');
 events.keydown({key:'Escape'});assert.equal(menu['aria-expanded'],'false');
 menu.onclick();events.click({target:el()});assert.equal(menu['aria-expanded'],'false');
 actions[0].onclick();assert.equal(rows[3].open,true);actions[1].onclick();assert.equal(rows[0].open,true);
 els['.motion'].onclick();assert.equal(els['.motion'].textContent,'Resume motion');
});
