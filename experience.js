'use strict';
(() => {
 const one=s=>document.querySelector(s);
 const list=s=>[...document.querySelectorAll(s)];
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const still=()=>reduced.matches||document.documentElement.classList.contains('paused');
 // Share only the selected project surface. Plain links and browser history remain intact.
 function transition(e){
   if(!e.viewTransition)return;
   const activation=e.activation||window.navigation?.activation;
   const current=activation?.entry?.url, previous=activation?.from?.url;
   if(!current || !previous || still()){e.viewTransition.skipTransition();return}
   const next=new URL(current),prev=new URL(previous);
   const caseFile=u=>u.pathname.match(/^\/projects\/([a-z0-9-]+)\.html$/)?.[1];
   const item=caseFile(next)||caseFile(prev);
   if(!item||next.hash==='#demo'||next.pathname===prev.pathname||caseFile(next)&&caseFile(prev)){
     e.viewTransition.skipTransition();return;
   }
   const media=one('.case-intro .media')||one('.story-link[href="projects/'+item+'.html"] .media');
   if(!media){e.viewTransition.skipTransition();return}
   // Use the native keyframes for both endpoints and fly the artwork through the viewport.
   if(e.type==='pagereveal') e.viewTransition.ready.then(()=>{
     for(const animation of document.getAnimations()){
       const effect=animation.effect;
       if(effect?.pseudoElement!=='::view-transition-group(feature)')continue;
       const frames=effect.getKeyframes();
       if(frames.length!==2)continue;
       const first=frames[0],last=frames[1];
       const dest=getComputedStyle(document.documentElement,effect.pseudoElement);
       if(!first.transform||!first.width)continue;
       effect.setKeyframes([
        {offset:0,transform:first.transform,width:first.width,height:first.height},
        {offset:.48,transform:'translate(0,0)',width:'100vw',height:'100vh'},
        {offset:1,transform:last.transform||dest.transform,width:last.width||dest.width,height:last.height||dest.height}
       ]);
     }
   }).catch(()=>{});
   media.style.viewTransitionName='feature';
   e.viewTransition.finished.finally(()=>media.style.removeProperty('view-transition-name'));
 }
 window.addEventListener('pageswap',transition);
 window.addEventListener('pagereveal',transition);
 if(matchMedia('(hover:hover) and (pointer:fine)').matches){
   const ring=document.createElement('div');
   ring.id='pointer';ring.setAttribute('aria-hidden','true');document.body.append(ring);
   let frame=0;
   window.addEventListener('pointermove',e=>{
     if(still()||e.pointerType!=='mouse'){ring.className='';return}
     if(frame)return;
     frame=requestAnimationFrame(()=>{
       frame=0;
       ring.classList.add('lit');
       ring.classList.toggle('over',!!e.target.closest('a,button,summary,canvas'));
       ring.style.transform='translate3d('+e.clientX+'px,'+e.clientY+'px,0) scale('+(ring.classList.contains("over")?1.65:1)+')';
     });
   },{passive:true});
   document.addEventListener('pointerleave',()=>ring.className='');
   document.addEventListener('motionchange',()=>ring.className='');
 }
 const premiere=one('#premiere');
 if(!premiere)return;
 one('.replay').onclick=()=>{
   if(still())return;
   premiere.showModal();
   const end=setTimeout(()=>premiere.close(),2060);
   premiere.addEventListener('close',()=>clearTimeout(end),{once:true});
 };
 one('[data-open]').onclick=()=>one('#overview-panel').showModal();
 const summary=one('#overview-panel');
 summary.addEventListener('click',e=>{
   if(e.target!==summary)return;
   const rect=summary.getBoundingClientRect();
   if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)summary.close();
 });
 list('.milestone').forEach(item=>{
   item.ontoggle=()=>{if(item.open)list('.milestone').forEach(other=>{if(other!==item)other.open=false})};
 });
 // A quiet, slowly shifting chord. No audio is loaded or started until requested.
 const sound=one('.sound');
 let audio=null,mix;
 function stop(){
   if(!audio)return;
   const old=audio;
   mix.gain.setTargetAtTime(0,old.currentTime,.09);
   audio=null;setTimeout(()=>old.close(),520);
   sound.setAttribute('aria-pressed','false');sound.querySelector('span').textContent='Sound off';sound.title='Play ambient sound';
 }
 sound.onclick=async()=>{
   if(audio){stop();return}
   try{
     audio=new AudioContext();
     const ctx=audio;
     mix=ctx.createGain();mix.gain.value=0;mix.connect(ctx.destination);
     [110,164.81,220.2,277.18,329.63,493.88].forEach((hz,i)=>{
       const note=ctx.createOscillator(),gain=ctx.createGain(),swell=ctx.createOscillator(),depth=ctx.createGain();
       note.frequency.value=hz;gain.gain.value=.16/(1+i*.3);
       swell.frequency.value=.038+i*.014;depth.gain.value=gain.gain.value*.74;
       swell.connect(depth).connect(gain.gain);note.connect(gain).connect(mix);
       swell.start();note.start();
     });
     await ctx.resume();
     if(ctx!==audio)return;
     mix.gain.setTargetAtTime(.125,ctx.currentTime,.45);
     sound.setAttribute('aria-pressed','true');sound.querySelector('span').textContent='Sound on';sound.title='Stop ambient sound';
   }catch{stop();sound.title='Audio unavailable in this browser'}
 };
 window.addEventListener('pagehide',()=>{stop();if(summary.open)summary.close()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 const repos=list('[data-repo]');
 const status=one('.repo-status');
 const make=(tag,s)=>{const el=document.createElement(tag);el.textContent=s;return el};
 const api=async path=>{
   const res=await fetch('https://api.github.com/repos/Tylersed/'+path,{referrerPolicy:'no-referrer',credentials:'omit',signal:AbortSignal.timeout(9000)});
   if(!res.ok)throw Error('GitHub unavailable');
   return res.json();
 };
 async function populate(el){
   const name=el.dataset.repo,cache='ts-github-3/'+name;
   const root='https://github.com/Tylersed/'+name;
   const target=el.querySelector('.repo-info');
   let data=null;
   try{data=JSON.parse(sessionStorage.getItem(cache))}catch{}
   if(!data||Date.now()-data.when>15*60000){
     target.setAttribute('aria-busy','true');
     status.textContent='Checking GitHub for recent public commits…';
     try{
       const [commits,languages]=await Promise.all([api(name+'/commits?per_page=100'),api(name+'/languages')]);
       data={when:Date.now(),languages,commits:commits.map(c=>({sha:c.sha,time:c.commit.committer.date,title:c.commit.message.split('\n')[0].slice(0,96)}))};
       try{sessionStorage.setItem(cache,JSON.stringify(data))}catch{}
     }catch{
       if(!data){
         status.textContent='GitHub activity is temporarily unavailable. Use the source link to view the repository.';
         target.querySelector('.commits').textContent='Open Source code for the latest history.';
         delete el.dataset.loaded;
         return;
       }
     }finally{target.removeAttribute('aria-busy')}
   }
   const lang=target.querySelector('.languages'),bars=target.querySelector('.activity'),links=target.querySelector('.commits');
   lang.replaceChildren();bars.replaceChildren();links.replaceChildren();
   const bytes=Object.values(data.languages).reduce((a,b)=>a+b,0);
   for(const [key,n] of Object.entries(data.languages)){
     const percent=Math.round(100*n/bytes);
     lang.append(make('span',key+' '+(percent||'<1')+'%'));
   }
   const counts=Array(28).fill(0),day=86400000,today=Math.floor(data.when/day);
   for(const c of data.commits){
     const i=27-(today-Math.floor(Date.parse(c.time)/day));
     if(i>=0&&i<28)counts[i]++;
   }
   const graph=make('div','');graph.className='sparkline';graph.setAttribute('aria-hidden','true');
   counts.forEach((n,i)=>{
     const bar=make('i','');
     bar.title=new Date((today-27+i)*day).toISOString().slice(0,10)+' · '+n+' commits';
     bar.style.height=(100*n/Math.max(1,...counts))+'%';if(n)bar.className='busy';graph.append(bar);
   });
   const total=counts.reduce((a,b)=>a+b,0);
   bars.append(graph,make('p',total+(total===100?'+':'')+(total===1?' commit':' commits')+' in the last 28 days · UTC'));
   for(const c of data.commits.slice(0,3)){
     if(!/^[0-9a-f]{40}$/.test(c.sha))continue;
     const a=make('a','');
     a.href=root+'/commit/'+c.sha;
     const date=make('time',new Date(c.time).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'}));date.dateTime=c.time;
     a.append(date,make('span',c.title));links.append(a);
   }
   status.textContent='Public GitHub data · Language shares by code size · Last checked '+new Date(data.when).toLocaleString();
 }
 repos.forEach(el=>{
   const button=el.querySelector('button'),panel=el.querySelector('.repo-info');
   button.onclick=()=>{
     panel.hidden=!panel.hidden;
     button.setAttribute('aria-expanded',!panel.hidden);
     button.textContent=panel.hidden?'Activity +':'Activity −';
     if(!panel.hidden&&!el.dataset.loaded){el.dataset.loaded='true';populate(el)}
   };
 });
})();
