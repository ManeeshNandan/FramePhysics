import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
const base=new URL(process.env.FRAMEPHYSICS_LIVE_URL||'https://maneeshnandan.github.io/FramePhysics/');
if(base.protocol!=='https:'||!base.pathname.endsWith('/'))throw Error('Expected an HTTPS site URL ending in /');
const root=new URL('../site/',import.meta.url);
const names=(await readdir(root)).sort();
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const expected=await Promise.all(names.map(async name=>[name,hash(await readFile(new URL(name,root)))]));
async function verifyFiles(){
 for(const [name,digest] of expected){
  const url=new URL(name,base);url.searchParams.set('verify',process.env.GITHUB_SHA||String(Date.now()));
  const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(15000),redirect:'error'});
  if(!response.ok)throw Error(name+': HTTP '+response.status);
  if(hash(Buffer.from(await response.arrayBuffer()))!==digest)throw Error(name+': served content differs from checked-out source');
 }
}
let failure;
for(let attempt=1;attempt<=8;attempt++){try{await verifyFiles();failure=null;break}catch(e){failure=e;console.log('Public asset verification '+attempt+': '+e.message);if(attempt<8)await new Promise(r=>setTimeout(r,10000))}}
if(failure)throw failure;
console.log('Verified '+names.length+' public files against exact local SHA-256 hashes.');
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const url=new URL(base);url.searchParams.set('mode','2d');url.searchParams.set('verify',process.env.GITHUB_SHA||String(Date.now()));
 const response=await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:60000});
 if(!response?.ok())throw Error('Live navigation failed');
 await page.waitForFunction(()=>document.querySelector('#preview')?.dataset.renderer==='2d',{},{timeout:30000});
 const result=await page.evaluate(()=>({version:document.querySelector('meta[name="framephysics-version"]')?.content,readout:document.querySelector('#cameraReadout')?.textContent,overflow:document.documentElement.scrollWidth>innerWidth+1}));
 const pkg=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'));
 if(result.version!==pkg.version||!result.readout?.includes('ISO')||result.overflow||errors.length)throw Error('Live smoke failed: '+JSON.stringify({result,errors}));
 console.log('Public browser smoke passed: '+JSON.stringify(result));
}finally{await browser.close()}
