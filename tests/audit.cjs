// Same test runs on the proposed changes, main, and the deployed Pages site.
const {chromium}=require('playwright-core');
const {execFileSync}=require('node:child_process');
const {readFileSync,appendFileSync,readdirSync}=require('node:fs');
const assert=require('node:assert/strict');
const base=process.env.LIVE==='true'?'https://tylerseder.com/':'http://127.0.0.1:8123/';
const files=['labs/index.html','index.html','resume.html','404.html',...readdirSync('projects').filter(f=>f.endsWith('.html')).map(f=>'projects/'+f)];
const report=['## Portfolio checks','',base,'','|Page|Viewport|DOM ready (ms)|Load (ms)|Transfer (KiB)|Axe violations|','|---|---:|---:|---:|---:|---:|'];
const failures=[];
async function run(){
 const browser=await chromium.launch({executablePath:execFileSync('which',['google-chrome'],{encoding:'utf8'}).trim()});
 try{
  for(const width of [390,1440]){
   const ctx=await browser.newContext({viewport:{width,height:width===390?844:900},reducedMotion:'reduce'});
   const page=await ctx.newPage();
   page.on('pageerror',e=>failures.push(e.message));
   for(const f of files){
    const url=base+f+'?check='+(process.env.GITHUB_SHA||'dev');
    const resp=await page.goto(url,{waitUntil:'load'});
    assert.ok(resp.ok(),f+' returned '+resp.status());
    if(process.env.LIVE==='true'){
      assert.equal((await resp.text()).trim(),readFileSync(f,'utf8').trim(),'Stale deployment: '+f);
    }
    const stats=await page.evaluate(()=>{
      const n=performance.getEntriesByType('navigation')[0];
      return [document.documentElement.scrollWidth,Math.round(n.domContentLoadedEventEnd),Math.round(n.loadEventEnd),Math.round((n.transferSize+performance.getEntriesByType('resource').reduce((sum,r)=>sum+r.transferSize,0))/1024)];
    });
    if(stats[0]>width+1)failures.push(f+' overflows '+width);
    if(stats[3]>1500)failures.push(f+' loads over 1.5 MB');
    if(f==='index.html'){assert.equal(await page.locator('.hero-art').isVisible(),true);assert.equal(await page.locator('#premiere').count(),0);}
    if(f==='index.html' && width===390)await page.getByRole('button',{name:'Menu',exact:true}).click();
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
    const bad=await page.evaluate(async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>({id:v.id,level:v.impact,nodes:v.nodes.slice(0,4).map(n=>n.target)})));
    for(const b of bad){
      console.log(f,width,b);
      if(['serious','critical'].includes(b.level))failures.push(f+' '+b.id+' '+JSON.stringify(b.nodes));
    }
    report.push('|'+[f,width,...stats.slice(1),bad.length].join('|')+'|');
   }
   await ctx.close();
  }
  const visit=await browser.newContext({viewport:{width:1366,height:768},reducedMotion:'no-preference'});
  const ui=await visit.newPage();
  ui.setDefaultTimeout(6000);
  ui.on('pageerror',e=>failures.push(e.message));
  await ui.goto(base+'?check='+process.env.GITHUB_SHA);
  assert.equal(await ui.locator('.hero-art').isVisible(),true);
  await ui.getByRole('button',{name:'Quick overview'}).click();
  assert.equal(await ui.locator('#overview-panel').isVisible(),true);
  await ui.keyboard.press('Escape');
  assert.equal(await ui.locator('#overview-panel').isVisible(),false);
  const knot=ui.locator('#knot');
  await knot.waitFor({state:'visible'});
  const sample=()=>knot.evaluate(el=>el.toDataURL());
  const first=await sample();
  await ui.waitForTimeout(250);
  assert.notEqual(await sample(),first,'Wireframe should animate');
  const motion=ui.getByRole('button',{name:'Pause motion'});
  await motion.click();
  const frozen=await sample();
  await ui.waitForTimeout(200);
  assert.equal(await sample(),frozen,'Pause should freeze the wireframe');
  await ui.getByRole('button',{name:'Resume motion'}).click();
  await ui.reload();
  assert.equal(await ui.locator('.hero-art').isVisible(),true);
  await ui.emulateMedia({reducedMotion:'reduce'});
  for(const [width,height] of [[320,650],[390,844],[768,1024],[820,1180],[844,390],[1024,768],[1440,900]]){
    await ui.setViewportSize({width,height});
    const overlap=await ui.evaluate(()=>{
      const visible=[...document.querySelectorAll('#top .bar > *')].map(n=>n.getBoundingClientRect()).filter(r=>r.width&&r.height).sort((a,b)=>a.x-b.x);
      return visible.some((r,i)=>i>0&&visible[i-1].right>r.left+1)||document.documentElement.scrollWidth>innerWidth;
    });
    if(overlap)failures.push('Navigation layout at '+width);
  }
  await ui.locator('.milestone summary').last().click();
  assert.equal(await ui.locator('.milestone').last().getAttribute('open'),'');
  await ui.getByRole('button',{name:'Azure',exact:true}).click();
  assert.match(await ui.locator('#orbit-link').innerText(),/Booking/);
  await ui.route('https://api.github.com/**',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(route.request().url().endsWith('languages')?{JavaScript:12}:[{sha:'a'.repeat(40),commit:{committer:{date:'2026-12-01T00:00:00Z'},message:'Sample revision'}}])}));
  await ui.locator('.repo-actions button').first().click();
  await ui.getByText('Sample revision').waitFor();
  await visit.close();
  report.push('','Passed editorial homepage, motion controls, keyboard dialog, timeline, globe and GitHub response tests.');
  const lab=await browser.newPage({viewport:{width:375,height:812}});
  await lab.goto(base+'labs/index.html');
  for(const choice of [0,2,1,2,0,1]){
    await lab.click('[data-action="'+choice+'"]');
    assert.match(await lab.innerText('[role=status]'),/Correct/);
    await lab.click('#next');
  }
  await lab.click('[href="#access"]');
  await lab.click('button.primary');
  assert.match(await lab.innerText('#result'),/3 flagged/);
  await lab.fill('input','92');
  await lab.click('button.primary');
  assert.match(await lab.innerText('#result'),/2 flagged/);
  await lab.fill('textarea','bad');
  await lab.click('button.primary');
  assert.match(await lab.innerText('#result'),/1 invalid/);
  await lab.click('[href="#integrity"]');
  await lab.click('#sample');
  await lab.waitForSelector('text=Change detected');
  for(const input of await lab.locator('input').all())await input.setInputFiles('labs/app.js');
  await lab.click('button.primary');
  await lab.waitForSelector('text=Hashes match');
  report.push('Passed SOC shift, access thresholds, malformed input and both file comparisons.');
 }finally{
  await browser.close();
  console.log(report.join('\n'));
  if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,report.join('\n')+'\n');
 }
 assert.deepEqual(failures,[]);
}
run().catch(e=>{console.error(e);process.exitCode=1});
