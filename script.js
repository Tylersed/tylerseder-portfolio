'use strict';
(() => {
 const one = selector => document.querySelector(selector);
 const all = selector => [...document.querySelectorAll(selector)];
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 let paused=false;
 try {paused=localStorage.getItem('motion')==='paused'} catch {}
 const motion = one('.motion');
 const shouldReduce = () => reduced.matches || paused;
 function syncMotion(){
   document.documentElement.classList.toggle('paused',paused);
   if(!motion)return;
   motion.textContent=paused?'Resume motion':'Pause motion';
   motion.setAttribute('aria-pressed',String(paused));
 }
 syncMotion();
 if(motion) motion.onclick=()=>{
   paused=!paused;
   try {localStorage.setItem('motion',paused?'paused':'playing')} catch {}
   syncMotion();
   document.dispatchEvent(new Event('motionchange'));
 };
 const header = one('#top');
 const hero = one('.hero');
 const links = all('#navigation a');
 const menu = one('.menu');
 function setMenu(open) {
   header.classList.toggle('open',open);
   menu.setAttribute('aria-expanded',open);
 }
 if (menu) {
   menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') !== 'true');
   document.addEventListener('click', e => {
     if (!menu.contains(e.target)) setMenu(false);
   });
   document.addEventListener('keydown',e => {
     if(e.key==='Escape' && header.classList.contains('open')) {
       setMenu(false);
       menu.focus();
     }
   });
   header.onfocusout = e => {if(!header.contains(e.relatedTarget)) setMenu(false)};
   matchMedia('(max-width:800px)').onchange = () => setMenu(false);
 }
 if (hero) {
   const clock = new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit',hour12:true});
   const update = () => {one('time').textContent=clock.format(new Date())+' ET'};
   update();
   setInterval(update,15000);
   const anchors = links.map(a => one(a.hash));
   const track = () => {
     header.classList.toggle('scrolled',scrollY>32);
     let current=0;
     anchors.forEach((a,i)=>{if(a.getBoundingClientRect().top<innerHeight*.38) current=i});
     if(one('#contact').getBoundingClientRect().bottom <= innerHeight+2) current=-1;
     links.forEach((a,i)=>{
       if(i===current) a.setAttribute('aria-current','location');
       else a.removeAttribute('aria-current');
     });
   };
   track();
   addEventListener('scroll',track,{passive:true});
   addEventListener('resize',track);
 }
 all('[data-copy]').forEach(button => {
   button.onclick=async () => {
     const status=button.nextElementSibling;
     try {
       await navigator.clipboard.writeText(button.dataset.copy||location.href);
       status.textContent='Copied';
     } catch {
       status.textContent=button.dataset.copy || location.href;
     }
     setTimeout(()=>status.textContent='',3500);
   };
 });
 if ('IntersectionObserver' in window) {
   const entrance=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
     if(!isIntersecting) return;
     entrance.unobserve(target);
     if(!shouldReduce() && target.animate) target.animate([{opacity:.25,transform:'translateY(25px)'},{opacity:1,transform:'translateY(0)'}],{duration:680,easing:'cubic-bezier(.2,.7,.2,1)'});
   }),{threshold:.08});
   all('.reveal').forEach(el=>entrance.observe(el));
 }
 if(!hero) return;
 if(matchMedia('(hover:hover) and (pointer:fine)').matches) {
   all('.project .media').forEach(media=>{
     media.onpointermove=e=>{
       if(shouldReduce())return;
       const r=media.getBoundingClientRect();
       const x=(e.clientX-r.left)/r.width-.5;
       const y=(e.clientY-r.top)/r.height-.5;
       media.style.transform='perspective(1100px) rotateX('+(-6*y)+'deg) rotateY('+(7*x)+'deg)';
     };
     media.onpointerleave=()=>media.style.transform='';
   });
 }
 // Canvases only animate in the viewport. Time deltas avoid large jumps on resume.
 function renderer(canvas, draw) {
   const ctx=canvas.getContext('2d');
   if(!ctx) return ()=>{};
   let active=false,id=0,last=0,w,h;
   function frame(now) {
     id=0;
     if(!active || document.hidden) return;
     const dt=shouldReduce()?0:Math.min(.05,(now-last)/1000);
     last=now;
     ctx.clearRect(0,0,w,h);
     draw(ctx,w,h,dt);
     if(!shouldReduce()) schedule();
   }
   function schedule(){if(!id)id=requestAnimationFrame(frame)}
   function resize(){
     const scale=Math.min(window.devicePixelRatio||1,2);
     w=canvas.clientWidth;h=canvas.clientHeight;
     canvas.width=w*scale;canvas.height=h*scale;
     ctx.setTransform(scale,0,0,scale,0,0);
     schedule();
   }
   new ResizeObserver(resize).observe(canvas);
   new IntersectionObserver(([entry])=>{active=entry.isIntersecting;schedule()}).observe(canvas);
   reduced.addEventListener('change',schedule);
   document.addEventListener('motionchange',schedule);
   document.addEventListener('visibilitychange',schedule);
   return schedule;
 }
 const stars=Array.from({length:140},()=>[Math.random(),Math.random(),Math.random()]);
 let px=0,py=0,x=0,y=0,t=0;
 hero.addEventListener('pointermove',e=>{
   px=e.clientX/innerWidth-.5;
   py=e.clientY/innerHeight-.5;
 });
 hero.onpointerleave=()=>{px=py=0};
 renderer(one('#stars'),(ctx,w,h,dt)=>{
   if(!dt) return;
   t+=dt;
   x+=(px-x)*dt*3;y+=(py-y)*dt*3;
   for(const [u,v,z] of stars){
     const sx=u*w+x*45*z,sy=((v+1-t*.006*z%1)%1)*h+y*36*z;
     ctx.fillStyle='rgba(196,231,255,'+((.32+.26*Math.sin(16*v+t*(.4+z)))*z)+')';
     ctx.beginPath();ctx.arc(sx,sy,.32+z,0,Math.PI*2);ctx.fill();
   }
 });
 // Fibonacci sphere with depth-dependent perspective and node highlights.
 const canvas=one('#globe'), rows=all('#skills details');
 const points=Array.from({length:760},(_,i)=>{
   const y=1-(i+.5)/380,r=Math.sqrt(1-y*y),a=2.39996323*i;
   return [r*Math.cos(a),y,r*Math.sin(a),i%4];
 });
 let angle=0, pitch=.3, speed=0, active=0, dragging=false, lastX=0;
 const updateGlobe=renderer(canvas,(ctx,w,h,dt)=>{
   if(!dragging){angle+=dt*(.11+speed);speed*=Math.exp(-3*dt)}
   const size=w*.38, mid=w/2, ca=Math.cos(angle),sa=Math.sin(angle),cb=Math.cos(pitch),sb=Math.sin(pitch);
   const halo=ctx.createRadialGradient(mid,mid,0,mid,mid,w*.5);
   halo.addColorStop(0,'#0d253b');halo.addColorStop(.75,'#12416490');halo.addColorStop(1,'#12416400');
   ctx.fillStyle=halo;ctx.fillRect(0,0,w,h);
   const coords=points.map(([x,y,z,i])=>{
     const a=x*ca-z*sa, b=x*sa+z*ca;
     const depth=y*sb+b*cb, k=size/(1-depth*.25);
     return [mid+a*k,mid+(y*cb-b*sb)*k,depth,i];
   });
   ctx.lineWidth=.65;
   ctx.beginPath();
   for(let j=0;j<coords.length;j++){
     const [x,y,z]=coords[j];
     if(z<0)continue;
     for(const offset of [21,34,55]){
       const b=coords[j+offset];
       if(b && b[2]>0 && Math.abs(x-b[0])+Math.abs(y-b[1])<size*.28){
         ctx.moveTo(x,y);ctx.lineTo(b[0],b[1]);
       }
     }
   }
   ctx.strokeStyle='#69bde73d';ctx.stroke();
   for(const [x,y,z,i] of coords){
     const lit=i===active && z>0;
     ctx.globalAlpha=lit?1:.46+.39*z;
     ctx.fillStyle=lit?'#c1efff':'#5bbdef';
     ctx.beginPath();ctx.arc(x,y,(lit?1.95:1.1)+z*.7,0,2*Math.PI);ctx.fill();
     if(lit && z>.55){ctx.globalAlpha=.11;ctx.beginPath();ctx.arc(x,y,6,0,2*Math.PI);ctx.fill()}
   }
   ctx.globalAlpha=1;
 });
 function select(i) {
   active=(i+rows.length)%rows.length;
   rows.forEach((row,index)=>row.open=active===index);
   one('.orbit-controls span').textContent=rows[active].querySelector('summary').lastChild.textContent;
   if(!shouldReduce()) speed=2.1;
   updateGlobe();
 }
 rows.forEach((row,i)=>row.querySelector('summary').onclick=e=>{
   e.preventDefault();
   if(row.open) row.open=false;
   else select(i);
 });
 all('.orbit-controls button').forEach((b,i)=>b.onclick=()=>select(active+(i?1:-1)));
 canvas.onpointerdown=e=>{
   dragging=true;lastX=e.clientX;speed=0;canvas.setPointerCapture(e.pointerId);
 };
 canvas.onpointermove=e=>{
   if(!dragging)return;
   angle+=(e.clientX-lastX)*.009;lastX=e.clientX;
   pitch=Math.min(1,Math.max(-1,pitch+e.movementY*.005));updateGlobe();
 };
 canvas.onlostpointercapture=()=>dragging=false;
})();
