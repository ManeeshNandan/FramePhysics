import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
const base=new URL(process.env.FRAMEPHYSICS_LIVE_URL||'https://maneeshnandan.github.io/FramePhysics/');
if(base.protocol!=='https:'||!base.pathname.endsWith('/'))throw Error('Expected an HTTPS site URL ending in /');
const root=new URL('../site/',import.meta.url);
const names=(await readdir(root,{withFileTypes:true})).filter(e=>e.isFile()&&!e.name.startsWith('.')).map(e=>e.name).sort();
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const expected=await Promise.all(names.map(async name=>[name,hash(await readFile(new URL(name,root)))]));
const indexHash=expected.find(([name])=>name==='index.html')[1];
const targets=[['site root',new URL(base),indexHash],...expected.map(([name,digest])=>[name,new URL(name,base),digest])];
async function inspect([name,url,digest]){
 try{
  // Verify exactly the URL requested by ordinary browser imports; no synthetic query parameter.
  const response=await fetch(url,{cache:'no-store',headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(15000),redirect:'follow'});
  const bytes=Buffer.from(await response.arrayBuffer()),actual=hash(bytes);
  return {name,url:url.href,finalUrl:response.url,status:response.status,contentType:response.headers.get('content-type'),cache:response.headers.get('x-cache'),age:response.headers.get('age'),requestId:response.headers.get('x-github-request-id'),hash:actual,expected:digest,ok:response.ok&&actual===digest&&new URL(response.url).origin===base.origin};
 }catch(e){return {name,url:url.href,ok:false,error:e.message}}
}
let results=[];
const report={version:JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8')).version,commit:process.env.GITHUB_SHA||null,base:base.href,attempts:[]};
await mkdir('test-results',{recursive:true});
async function save(){await writeFile('test-results/live-smoke.json',JSON.stringify(report,null,2)+'\n')}
for(let attempt=1;attempt<=16;attempt++){
 results=[];
 for(let i=0;i<targets.length;i+=6)results.push(...await Promise.all(targets.slice(i,i+6).map(inspect)));
 const failures=results.filter(r=>!r.ok);
 report.attempts.push({attempt,results});await save();
 console.log('Public asset verification '+attempt+': '+(results.length-failures.length)+'/'+results.length+' exact matches');
 for(const f of failures)console.log(JSON.stringify({name:f.name,url:f.url,status:f.status,finalUrl:f.finalUrl,contentType:f.contentType,cache:f.cache,age:f.age,requestId:f.requestId,error:f.error,hashMatch:f.hash===f.expected}));
 if(!failures.length)break;
 if(attempt<16)await new Promise(r=>setTimeout(r,15000));
}
if(results.some(r=>!r.ok))throw Error('Public canonical URLs did not match deployed artifact: '+results.filter(r=>!r.ok).map(r=>r.name+' ('+(r.status??r.error)+')').join(', '));
console.log('Verified '+names.length+' public files and site root against exact local SHA-256 hashes.');
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
 const errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)requests.push({url:r.url(),status:r.status()})});page.on('requestfailed',r=>requests.push({url:r.url(),failure:r.failure()}));
 const url=new URL(base);url.searchParams.set('mode','2d');
 const response=await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:60000});
 if(!response?.ok())throw Error('Live navigation failed');
 await page.waitForFunction(()=>document.querySelector('#preview')?.dataset.renderer==='2d',{},{timeout:30000});
 const result=await page.evaluate(()=>({version:document.querySelector('meta[name="framephysics-version"]')?.content,readout:document.querySelector('#cameraReadout')?.textContent,overflow:document.documentElement.scrollWidth>innerWidth+1}));
 report.browser={result,errors,requests};await save();
 if(result.version!==report.version||!result.readout?.includes('ISO')||result.overflow||errors.length||requests.some(r=>new URL(r.url).origin===base.origin))throw Error('Live smoke failed: '+JSON.stringify(report.browser));
 console.log('Public browser smoke passed: '+JSON.stringify(result));
}finally{await browser.close()}
