'use strict';
(() => {
  const canvas = document.querySelector('#knot');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const frame = canvas.closest('.hero-art');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit = a => {const n=Math.hypot(...a);return a.map(v=>v/n)};
  const center = t => {
    const r=1.65+.55*Math.cos(3*t);
    return [r*Math.cos(2*t),r*Math.sin(2*t),.55*Math.sin(3*t)];
  };
  const length=180, sides=20;
  const rings=Array.from({length},(_,i)=>{
    const t=2*Math.PI*i/length,c=center(t),a=center(t-.001),b=center(t+.001);
    const tangent=unit(b.map((v,j)=>v-a[j]));
    const n=unit(cross(tangent,[0,0,1])),q=unit(cross(tangent,n));
    return Array.from({length:sides},(_,j)=>{
      const v=2*Math.PI*j/sides;
      return c.map((x,k)=>x+.28*(n[k]*Math.cos(v)+q[k]*Math.sin(v)));
    });
  });
  let width=0,height=0,yaw=.55,pitch=.65,active=true,drag=null,raf=0,last=0,phase=0;
  const paused=()=>reduced.matches||document.documentElement.classList.contains('paused')||document.hidden||!active;
  function draw() {
    if(!width||!height)return;
    ctx.clearRect(0,0,width,height);
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch);
    const scale=Math.min(width,height)*.178,depth=10;
    const points=rings.map(ring=>ring.map(([x,y,z])=>{
      const xx=x*cy+z*sy,zz=-x*sy+z*cy;
      const yy=y*cx-zz*sx,dd=y*sx+zz*cx;
      const k=scale/(1-dd/depth);
      return [width/2+xx*k,height/2+yy*k,dd];
    }));
    // Batch lines by depth and position along the surface for a shaded wire mesh.
    const paths=Array.from({length:24},()=>new Path2D());
    const edge=(a,b,i)=>{
      const d=Math.max(0,Math.min(7,Math.floor(((a[2]+b[2])/2+2.8)/5.6*8)));
      const color=Math.min(2,Math.floor(i/length*3));
      paths[d*3+color].moveTo(a[0],a[1]);paths[d*3+color].lineTo(b[0],b[1]);
    };
    for(let i=0;i<length;i++){
      const next=points[(i+1)%length];
      for(let j=0;j<sides;j++){
        edge(points[i][j],next[j],i);
        if(i%2===0)edge(points[i][j],points[i][(j+1)%sides],i);
      }
    }
    const colors=[[198,163,255],[166,115,255],[255,165,143]];
    ctx.lineWidth=.85;ctx.lineCap='round';
    paths.forEach((path,i)=>{
      const d=Math.floor(i/3),[r,g,b]=colors[i%3];
      ctx.strokeStyle='rgba('+r+','+g+','+b+','+(.15+d*.105)+')';
      ctx.shadowBlur=d>5?5:0;ctx.shadowColor='rgba('+r+','+g+','+b+',.55)';
      ctx.stroke(path);
    });
    ctx.shadowBlur=0;
    const p=points[Math.floor(phase)%length][0];
    ctx.beginPath();ctx.arc(p[0],p[1],2.6,0,Math.PI*2);
    ctx.fillStyle='#ffe1d5';ctx.shadowBlur=12;ctx.shadowColor='#ffae99';ctx.fill();ctx.shadowBlur=0;
  }
  function tick(now){
    raf=0;
    if(paused()||drag){last=0;return}
    const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
    yaw+=dt*.28;phase=(phase+dt*15)%length;
    draw();raf=requestAnimationFrame(tick);
  }
  function schedule(){
    if(raf)cancelAnimationFrame(raf);
    raf=0;last=0;draw();
    if(!paused()&&!drag)raf=requestAnimationFrame(tick);
  }
  function resize(){
    const box=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
    width=box.width;height=box.height;
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);schedule();
  }
  frame.classList.add('is-rendered');
  new ResizeObserver(resize).observe(canvas);
  if('IntersectionObserver' in window){
    new IntersectionObserver(([e])=>{active=e.isIntersecting;schedule()}).observe(canvas);
  }
  document.addEventListener('motionchange',schedule);
  document.addEventListener('visibilitychange',schedule);
  reduced.addEventListener('change',schedule);
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    canvas.setPointerCapture(e.pointerId);schedule();
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    yaw+=(e.clientX-drag.x)*.009;
    pitch=Math.max(-1.4,Math.min(1.4,pitch+(e.clientY-drag.y)*.009));
    drag.x=e.clientX;drag.y=e.clientY;draw();
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null;schedule()});
  canvas.addEventListener('keydown',e=>{
    const moves={ArrowLeft:[-.18,0],ArrowRight:[.18,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]};
    if(!moves[e.key])return;
    e.preventDefault();yaw+=moves[e.key][0];pitch=Math.max(-1.4,Math.min(1.4,pitch+moves[e.key][1]));draw();
  });
  resize();
})();
