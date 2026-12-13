// Same test runs on the proposed changes, main, and the deployed Pages site.
const {chromium}=require('playwright-core');
const {execFileSync}=require('node:child_process');
const {readFileSync,appendFileSync,readdirSync}=require('node:fs');
const assert=require('node:assert/strict');
const base=process.env.LIVE==='true'?'https://tylerseder.com/':'http://127.0.0.1:8123/';
const files=['index.html','resume.html','404.html',...readdirSync('projects').filter(f=>f.endsWith('.html')).map(f=>'projects/'+f)];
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
 }finally{
  await browser.close();
  console.log(report.join('\n'));
  if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,report.join('\n')+'\n');
 }
 assert.deepEqual(failures,[]);
}
run().catch(e=>{console.error(e);process.exitCode=1});
