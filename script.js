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
 // Keep the final, readable figures in the HTML for assistive technology.
 window.countUp=parent=>{
   if(shouldReduce() || !('IntersectionObserver' in window))return;
   const watcher=new IntersectionObserver(entries=>entries.forEach(entry=>{
     if(!entry.isIntersecting)return;
     const el=entry.target;
     watcher.unobserve(el);
     const value=Number(el.dataset.number),start=performance.now();
     const format=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
     const frame=now=>{
       if(!el.isConnected)return;
       const progress=shouldReduce()?1:Math.max(0,Math.min((now-start)/1050,1));
       const raw=value*(1-(1-progress)**3);
       el.textContent=format.format(Number.isInteger(value)?Math.round(raw):raw);
       if(progress<1)requestAnimationFrame(frame);
     };
     requestAnimationFrame(frame);
   }),{threshold:.45});
   parent.querySelectorAll('[data-number]').forEach(n=>watcher.observe(n));
 };
 window.countUp(document);
 if(!hero) return;
 const gallery=all('.gallery-nav button');
 if(gallery.length){
   const caption=one('.caption');
   const stories=[
     [caption.querySelector('h3').textContent,caption.querySelector('p').textContent],
     ['Behind the lens','I like photographing cars at dusk. A line of light across a fender can tell you as much about its shape as a full view.'],
     ['From above','Flying a drone changes what catches my eye. A curve in a road becomes the starting point for a landscape.']
   ];
   let slide=0,origin=null;
   function show(i){
     slide=(i+stories.length)%stories.length;
     gallery.forEach((b,j)=>b.setAttribute('aria-pressed',j===slide));
     all('.scenes img').forEach((img,j)=>img.classList.toggle('show',j===slide));
     caption.querySelector('h3').textContent=stories[slide][0];
     caption.querySelector('p').textContent=stories[slide][1];
   }
   gallery.forEach((b,i)=>b.onclick=()=>show(i));
   const area=one('.off');
   area.ontouchstart=e=>origin=e.touches[0];
   area.ontouchend=e=>{
     if(!origin)return;
     const dx=e.changedTouches[0].clientX-origin.clientX;
     const dy=e.changedTouches[0].clientY-origin.clientY;
     if(Math.abs(dx)>Math.max(45,2*Math.abs(dy)))show(slide+(dx<0?1:-1));
     origin=null;
   };
 }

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
 // Project the glow onto the actual visible ring after object-fit cropping.
 const summit=one('.landscape img');
 let ring=null,meteor=2.1,originX=.8;
 function measure(){
   if(!summit || !summit.naturalWidth)return;
   const image=summit.getBoundingClientRect(),scene=hero.getBoundingClientRect();
   const width=Math.max(image.width,image.height*2);
   const [ox,oy]=getComputedStyle(summit).objectPosition.split(' ').map(v=>parseFloat(v)/100);
   ring={x:image.left-scene.left+(image.width-width)*ox+.738*width,
         y:image.top-scene.top+(image.height-width/2)*oy+.255*width,
         radius:.162*width};
 }
 if(summit && 'ResizeObserver' in window){
   summit.addEventListener('load',measure);
   new ResizeObserver(measure).observe(summit);
   addEventListener('resize',measure);
   measure();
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
   if(ring){
     const {x:cx,y:cy,radius:r}=ring;
     ctx.save();
     ctx.translate(cx,cy);
     ctx.globalCompositeOperation='lighter';
     const glow=ctx.createRadialGradient(0,0,.65*r,0,0,1.29*r);
     glow.addColorStop(0,'#02223900');
     glow.addColorStop(.55,'#4fbbff');
     glow.addColorStop(1,'#012b4500');
     ctx.fillStyle=glow;ctx.globalAlpha=.095+.082*Math.sin(1.25*t);
     ctx.fillRect(-1.3*r,-1.3*r,2.6*r,2.6*r);
     // Soft, independently moving banks of mist along the valley.
     for(let i=0;i<11;i++){
       ctx.save();
       ctx.translate((Math.sin(i*3.1+1.8*i+i*i+t*.14)*1.65+.12*x)*r,(.36+.18*Math.sin(i*2.8+t*.25))*r);
       ctx.scale(r*(.7+.24*Math.sin(i)),r*.097);
       const vapor=ctx.createRadialGradient(0,0,0,0,0,1);
       vapor.addColorStop(0,'#86caff');vapor.addColorStop(1,'#86caff00');
       ctx.globalAlpha=.058;
       ctx.fillStyle=vapor;ctx.fillRect(-1,-1,2,2);
       ctx.restore();
     }
     ctx.restore();
   }
   if(t>meteor){
     const age=(t-meteor)/.95;
     if(age>=1){meteor=t+6+Math.random()*9;originX=.58+Math.random()*.41}
     else{
       const mx=w*originX-age*145,my=h*.075+age*64;
       ctx.save();
       const streak=ctx.createLinearGradient(mx,my,mx+95,my-42);
       streak.addColorStop(0,'#e0f5ff');streak.addColorStop(1,'#79beff00');
       ctx.globalAlpha=Math.sin(age*Math.PI)*.84;ctx.strokeStyle=streak;
       ctx.beginPath();ctx.moveTo(mx,my);ctx.lineTo(mx+95,my-42);ctx.stroke();ctx.restore();
     }
   }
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
 const nodes=all(".node");
 let turn=0, elapsed=0;
 let angle=0, pitch=.3, speed=0, active=0, dragging=false, lastX=0;
 const updateGlobe=renderer(canvas,(ctx,w,h,dt)=>{
   elapsed+=dt;
   if(!dragging){
     const shift=turn*(1-Math.exp(-dt*5));
     turn-=shift;
     angle+=shift+dt*(.082+speed);
     speed*=Math.exp(-3*dt);
   }
   const size=w*.38, mid=w/2, ca=Math.cos(angle),sa=Math.sin(angle),cb=Math.cos(pitch),sb=Math.sin(pitch);
   const halo=ctx.createRadialGradient(mid-size*.4,mid-size*.32,0,mid,mid,w*.5);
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
   // Inclined great circles and orbiting light points, sorted by camera depth.
   for(let i=0;i<3;i++){
     const rot=i*Math.PI/3+angle*.24, tilt=.25+i*.075;
     const radius=size*(1.14+i*.06);
     const arc=(start,end,alpha)=>{
       ctx.globalAlpha=alpha;ctx.beginPath();ctx.ellipse(mid,mid,radius,radius*tilt,rot,start,end);
       ctx.lineWidth=1;ctx.strokeStyle='#83d9ff';ctx.stroke();
     };
     arc(Math.PI,Math.PI*2,.14);arc(0,Math.PI,.42);
     const theta=elapsed*(.32+.092*i)+i*2;
     const x=radius*Math.cos(theta),y=radius*Math.sin(theta)*tilt;
     ctx.globalAlpha=.68+.3*Math.sin(theta);
     ctx.shadowBlur=11;ctx.shadowColor='#73d9ff';
     ctx.fillStyle='#e8fbff';ctx.beginPath();
     ctx.arc(mid+x*Math.cos(rot)-y*Math.sin(rot),mid+x*Math.sin(rot)+y*Math.cos(rot),2.6+Math.sin(theta),0,Math.PI*2);
     ctx.fill();ctx.shadowBlur=0;
   }
   ctx.globalAlpha=1;
   // Connect the selected discipline to its nearest visible cluster.
   const links=[[.23,.26],[.81,.385],[.255,.67],[.76,.82]];
   for(let i=0;i<4;i++){
     const [u,v]=links[i];
     let focus=coords[0],best=Infinity;
     for(let j=i;j<coords.length;j+=4){
       const [a,b,z]=coords[j];
       if(z<.62)continue;
       const dist=(a-w*u)**2+(b-w*v)**2;
       if(dist<best){focus=coords[j];best=dist}
     }
     const [a,b]=focus;
     ctx.beginPath();ctx.moveTo(u*w,v*h);ctx.lineTo(a,b);
     ctx.strokeStyle=i===active?'#d6f7ff':'#85c7e94d';ctx.stroke();
     if(i!==active)continue;
     ctx.shadowBlur=14;ctx.shadowColor='#b0f2ff';ctx.fillStyle='white';
     ctx.beginPath();ctx.arc(a,b,4,0,2*Math.PI);ctx.fill();ctx.shadowBlur=0;
     ctx.beginPath();ctx.arc(a,b,10+2*Math.sin(elapsed*2),0,2*Math.PI);ctx.stroke();
   }
 });
 function select(i) {
   active=(i+rows.length)%rows.length;
   rows.forEach((row,index)=>row.open=active===index);
   one('.orbit-controls span').textContent=rows[active].querySelector('summary').lastChild.textContent;
   nodes.forEach((b,j)=>b.setAttribute('aria-pressed',j===active));
   if(nodes.length){
     const dest=rows[active].querySelector('a');
     const jump=one('#orbit-link');
     jump.href=dest.href;jump.textContent=dest.textContent.trim()+' ↗';
   }
   if(!shouldReduce())turn+=Math.PI/2;
   updateGlobe();
 }
 nodes.forEach((button,i)=>button.onclick=()=>select(i));
 rows.forEach((row,i)=>row.querySelector('summary').onclick=e=>{
   e.preventDefault();
   if(row.open) row.open=false;
   else select(i);
 });
 all('.orbit-controls button').forEach((b,i)=>b.onclick=()=>select(active+(i?1:-1)));
 canvas.onpointerdown=e=>{
   dragging=true;turn=0;lastX=e.clientX;speed=0;canvas.setPointerCapture(e.pointerId);
 };
 canvas.onpointermove=e=>{
   if(!dragging)return;
   angle+=(e.clientX-lastX)*.009;lastX=e.clientX;
   pitch=Math.min(1,Math.max(-1,pitch+e.movementY*.005));updateGlobe();
 };
 canvas.onlostpointercapture=()=>dragging=false;
})();
