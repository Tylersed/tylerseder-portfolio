'use strict';
(() => {
  const demo=document.querySelector('#demo');
  if(!demo) return;
  const stage=demo.querySelector('#stage');
  const q=s=>stage.querySelector(s);
  const items=s=>Array.from(stage.querySelectorAll(s));
  const choice=(label,i,active=false)=>'<button type="button" data-choice="'+i+'" aria-pressed="'+active+'">'+label+'</button>';
  function switches(labels,change){
    const el=document.createElement('div');
    el.className='switches';
    el.innerHTML=labels.map((x,i)=>choice(x,i,i===0)).join('');
    stage.prepend(el);
    const buttons=[...el.children];
    buttons.forEach((btn,i)=>btn.onclick=()=>{
      buttons.forEach(b=>b.setAttribute('aria-pressed',b===btn));
      change(i);
    });
    change(0);
  }
  function booking(){
    const sessions=[
      [3,'Photography workshop','10 AM','Lakeview',1],
      [7,'New advisor training','1 PM','Conference room',0],
      [15,'Contract review','11 AM','Virtual',4],
      [17,'Team lunch','Noon','Lounge',2],
      [24,'Marketing essentials','2 PM','Conference room',0]
    ].map(([day,name,time,room,free])=>({day,name,time,room,free,state:'open'}));
    let selected=sessions[0];
    const days=Array.from({length:30},(_,i)=>{
      const s=sessions.find(s=>s.day===i+1);
      return s?'<button aria-label="September '+s.day+', '+s.name+'" data-day="'+s.day+'">'+s.day+'</button>':'<span>'+(i+1)+'</span>';
    }).join('');
    stage.innerHTML='<p>Select a highlighted date. Try taking the last seat or joining a waitlist. Changes stay in this demo.</p><div class="halves"><div><h3>September 2026</h3><div class="month">'+
      ['Su','Mo','Tu','We','Th','Fr','Sa'].map(t=>'<small>'+t+'</small>').join('')+'<span></span><span></span>'+days+'</div></div>'+
      '<div class="panel"><div class="label"></div><h3></h3><p></p><strong role="status"></strong><button id="reserve"></button><button id="release">Simulate a seat opening</button></div></div>';
    const buttons=items('[data-day]');
    function paint(){
      const s=selected;
      buttons.forEach(b=>{
        b.setAttribute('aria-pressed',Number(b.dataset.day)===s.day);
        b.classList.toggle('marked',sessions.some(x=>x.day===Number(b.dataset.day)&&x.state!=='open'));
      });
      q('.panel .label').textContent='Sep '+s.day+' / '+s.time+' ET';
      q('.panel h3').textContent=s.name;
      q('.panel p').textContent=s.room;
      q('strong').textContent=s.state==='waiting'?'On the waitlist · First in line':(s.state==='booked'?'Seat reserved · ':'')+(s.free===0?'No seats left':s.free+(s.free===1?' seat left':' seats left'));
      q('#reserve').textContent=s.state==='booked'?'Cancel reservation':s.state==='waiting'?'Leave waitlist':s.free?'Reserve seat':'Join waitlist';
      q('#release').hidden=s.state!=='waiting';
    }
    buttons.forEach(b=>b.onclick=()=>{selected=sessions.find(s=>s.day===Number(b.dataset.day));paint()});
    q('#reserve').onclick=()=>{
      const s=selected;
      if(s.state==='open'){
        if(s.free){s.free--;s.state='booked'}else s.state='waiting';
      }else{
        if(s.state==='booked')s.free++;
        s.state='open';
      }
      paint();
    };
    q('#release').onclick=()=>{
      if(selected.state!=='waiting')return;
      selected.state='booked';
      paint();
      q('strong').textContent='Moved from waitlist to confirmed · No seats left';
      q('#reserve').focus();
    };
    paint();
  }
  function portal(){
    const resources=[
      ['Agreements','Forms and contracts','Find the current listing agreement and review checklist.','Review checklist','Confirm the property address, contact information and listing dates before submitting for review.'],
      ['Training','Classes and events','Photography workshop · September 3 at 10 AM ET','Open demo calendar',''],
      ['Directory','Find a colleague','Select the team that handles your request.','Show departments','Advisor services handles onboarding. Marketing handles listing materials. Technology handles sign-in and devices.'],
      ['Support','Request help','Trouble opening a shared folder?','View access guide','Check that you are signed in with your work account. Include the folder name and the error message in your support request.'],
      ['Marketing','Listing materials','Prepare a brochure for a new property.','View requirements','Have the listing number, approved photos and property description ready.'],
      ['Office','Rooms and bookings','Find an available meeting space.','See room options','Lakeview seats 12 people. The conference room seats 8.']
    ];
    stage.innerHTML='<p>Search by task or choose a resource to see the next step.</p><input type="search" aria-label="Find a resource" placeholder="Search forms, classes, rooms…"><div class="halves"><div><div class="resources">'+resources.map(([a,b],i)=>choice(a+'<small>'+b+'</small>',i)).join('')+'</div><p role="status"></p></div><div class="panel"></div></div>';
    const links=items('[data-choice]');
    function select(i){
      links.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
      const value=resources[i];
      if(!value){q('.panel').innerHTML='<h3>No matching resources</h3><p>Try “training” or “forms”.</p>';return}
      const [title,label,body,action,detail]=value;
      q('.panel').innerHTML='<div class="label">'+title+'</div><h3>'+label+'</h3><p>'+body+'</p>'+(detail?'<details><summary>'+action+'</summary><p>'+detail+'</p></details>':'<a class="link" href="booking-desk.html#demo">'+action+' ↗</a>');
    }
    links.forEach((b,i)=>b.onclick=()=>select(i));
    q('input').oninput=()=>{
      const term=q('input').value.trim().toLowerCase();
      links.forEach((b,i)=>b.hidden=!resources[i].slice(0,3).join(' ').toLowerCase().includes(term));
      const n=links.filter(b=>!b.hidden).length;
      q('[role=status]').textContent=n+' result'+(n===1?'':'s');
      select(links.findIndex(b=>!b.hidden));
    };
    select(0);
  }
  function identity(){
    const states=[
      ['Advisor','Create the account and assign only the resources needed for the first day.','Enabled','Advisor','Off','Enabled'],
      ['Marketing','Remove the prior group membership and grant access to the approved team mailbox.','Enabled','Marketing','Enabled','Enabled'],
      ['Departed','Block sign-in, remove shared access and transfer owned records to the designated manager.','Blocked','None','Off','Off']
    ];
    stage.innerHTML='<div class="halves" aria-live="polite"><div><div class="label">Sample user / Jordan Lee</div><h3></h3><p></p></div><div class="panel"></div></div>';
    switches(['Onboard','Change role','Offboard'],i=>{
      const [name,copy,...values]=states[i];
      q('h3').textContent=name;q('p').textContent=copy;
      q('.panel').innerHTML=['Sign-in','Group','Marketing mailbox','Portal'].map((k,j)=>'<div class="record"><span>'+k+'</span><b>'+values[j]+'</b></div>').join('');
    });
  }
  function network(){
    stage.innerHTML='<p>Change the connection state to see how the office stays online.</p><div class="network"><div><b>Primary</b><b>Backup</b></div><svg aria-hidden="true" viewBox="0 0 400 62" preserveAspectRatio="none"><path d="M100 0V20Q100 32 114 32H186Q200 32 200 46V62"/><path d="M300 0V20Q300 32 286 32H214Q200 32 200 46V62"/></svg><b>Gateway</b><i></i><b>Office Wi-Fi</b></div><div role="status"></div>';
    switches(['Normal','Primary down','Both down','Recover'],i=>{
      const path=[0,1,-1,0][i];
      items('.network path').forEach((el,j)=>el.classList.toggle('flow',j===path));
      items('.network div b').forEach((el,j)=>{
        el.textContent=(j?'Backup':'Primary')+' · '+(path===j?'Active':path===-1||!j?'Offline':'Ready');
        el.classList.toggle('current',j===path);
      });
      q('.network').classList.toggle('lost',path===-1);
      q('[role=status]').textContent=['Primary connection active. Backup is standing by.','Traffic moves to the backup connection. Office devices can reach the internet.','Internet unavailable. The local wireless network can still be running.','Primary service restored. Verify connectivity before returning the backup to standby.'][i];
    });
  }
  function triage(){
    const cases=[
      ['Unusual sign-in','08:14 · Identity','A sign-in succeeded from a new device. The account owner denies it.','Escalate','Send the evidence to the incident owner for review.'],
      ['New software','09:22 · Endpoint','The installation matches an approved change, device and maintenance window.','Close','Record the matching change request and close as expected activity.'],
      ['Unexpected restart','10:35 · Device','One laptop restarted. There is no maintenance record and the device logs are still pending.','Investigate','Review the logs before deciding whether the restart needs escalation.']
    ];
    let index=0;
    const decisions=[];
    stage.innerHTML='<p>Review the sample evidence. Choose a response for each alert and check your decision log.</p><div class="halves"><div class="inbox">'+cases.map(([a,b],i)=>choice(a+'<small>'+b+'</small>',i)).join('')+'</div><div class="panel"><h3></h3><p></p><div class="verdict">'+['Investigate','Escalate','Close'].map(t=>'<button>'+t+'</button>').join('')+'</div><p role="status"></p></div></div><h3>Decision log</h3><ol></ol><button class="reset">Reset exercise</button>';
    function show(i){
      index=i;
      const c=cases[i];
      items('.inbox button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
      q('.panel h3').textContent=c[0];q('.panel p').textContent=c[2];
      items('.verdict button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===decisions[i]));
      q('[role=status]').textContent=!decisions[i]?'':(decisions[i]===c[3]?'Good call. ':'Reconsider. ')+c[4];
      q('ol').innerHTML=cases.map(([name],i)=>decisions[i]?'<li>'+name+' — '+decisions[i]+'</li>':'').join('')||'<li>No decisions yet.</li>';
    }
    items('.inbox button').forEach((b,i)=>b.onclick=()=>show(i));
    items('.verdict button').forEach(b=>b.onclick=()=>{decisions[index]=b.textContent;show(index)});
    q('.reset').onclick=()=>{decisions.length=0;show(0)};
    show(0);
  }
  function results(){
    stage.innerHTML='<div class="scores" aria-live="polite"></div><div class="meter"><i></i></div><p></p>';
    switches(['Team','My contribution'],i=>{
      const data=i?[[115,'Flags captured'],[49675,'Points earned'],[93.5,'Share of team flags']]:[[192,'Team rank'],[123,'Flags captured'],[56775,'Total points']];
      q('.scores').innerHTML=data.map(([n,key])=>'<div><strong><span data-number="'+n+'">'+n.toLocaleString('en-US')+'</span>'+(key==='Share of team flags'?'%':'')+'</strong><small>'+key+'</small></div>').join('');
      q('.meter i').style.width=(i?115/123:1-192/6743)*100+'%';
      q('p').textContent=i?'I captured 115 of the team’s 123 flags.':'Obsidian Sentinel finished ahead of 6,551 of 6,743 teams.';
      if(window.countUp)window.countUp(q('.scores'));
    });
  }
  [booking,portal,identity,network,triage,results][Number(demo.dataset.kind)]();
})();
