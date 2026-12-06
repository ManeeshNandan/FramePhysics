import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {readdir} from 'node:fs/promises';
async function ready(page,query='?mode=2d'){
 await page.goto('/'+query);
 await expect(page.locator('#preview')).toBeVisible();
 await expect(page.locator('#preview')).toHaveAttribute('data-renderer','2d');
}
async function setRange(page,id,value){await page.locator('#'+id).evaluate((node,v)=>{node.value=String(v);node.dispatchEvent(new Event('input',{bubbles:true}))},value)}
test('2D optics, histogram, and responsive layout',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await ready(page);
 await expect(page.locator('#metrics')).toContainText('Depth of field');
 const revision=await page.locator('#preview').getAttribute('data-revision');
 await setRange(page,'aperture',8);
 await expect(page.locator('#cameraReadout')).toContainText('f/8');
 await expect(page.locator('#preview')).not.toHaveAttribute('data-revision',revision);
 await expect(page.locator('#clipStats')).toContainText('Highlight clipping');
 for(const width of [390,768,1280]){
  await page.setViewportSize({width,height:844});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 }
 expect(errors).toEqual([]);
});
test('project round trip, PNG and invalid import',async({page})=>{
 await ready(page);
 await page.getByLabel('Project name').fill('Qualification shot');
 await page.getByRole('button',{name:'Save project',exact:true}).click();
 await expect(page.locator('#projects')).toContainText('Project saved.');
 const [json]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export project JSON'}).click()]);
 const data=JSON.parse(await readFile(await json.path(),'utf8'));
 expect(data.camera.aperture).toBe(1.8);expect(data.timeline.a.distance).toBe(3);
 await setRange(page,'aperture',8);
 await page.getByRole('button',{name:'Load selected'}).click();
 await expect(page.locator('#cameraReadout')).toContainText('f/1.8');
 await page.getByLabel('Import project JSON').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});
 await expect(page.locator('#projects')).toContainText('Import rejected');
 await page.getByLabel('Import project JSON').setInputFiles({name:'valid.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...data,camera:{...data.camera,aperture:4}}))});
 await expect(page.locator('#cameraReadout')).toContainText('f/4');
 const [png]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download current PNG'}).click()]);
 const bytes=await readFile(await png.path());expect(bytes.subarray(0,8)).toEqual(Buffer.from([137,80,78,71,13,10,26,10]));expect(bytes.readUInt32BE(16)).toBe(720);expect(bytes.readUInt32BE(20)).toBe(420);
});
test('academy scoring and persisted quiz',async({page})=>{
 await ready(page);
 const card=page.locator('.academyCard').filter({has:page.getByRole('heading',{name:'Aperture and depth of field',exact:true})});
 await card.getByRole('radio',{name:'f/2',exact:true}).check();
 await card.getByRole('button',{name:'Check answer'}).click();
 await expect(card).toContainText('Correct.');
 await page.reload();await expect(page.locator('#academy')).toContainText('1 / 7 lessons passed');
 const challenge=page.locator('.academyCard').filter({has:page.getByRole('heading',{name:'Isolate the portrait',exact:true})});
 await challenge.getByRole('button',{name:'Start challenge'}).click();
 await page.getByRole('button',{name:'Check current settings'}).click();
 await expect(page.locator('#academyActive')).not.toContainText('Passed — 100%');
 await setRange(page,'aperture',2);
 await page.getByRole('button',{name:'Check current settings'}).click();
 await expect(page.locator('#academyActive')).toContainText('Passed — 100%');
});
test('offline navigation with the origin server disconnected',async({page})=>{
 // An actual unavailable origin, rather than Playwright's engine-specific offline emulation.
 const root=new URL('../site/',import.meta.url),allowed=new Set(await readdir(root));
 const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.webmanifest':'application/manifest+json','.svg':'image/svg+xml'};
 const server=createServer(async(req,res)=>{
  try{const pathname=new URL(req.url,'http://localhost').pathname;const name=pathname==='/'?'index.html':pathname.slice(1);
   if(!allowed.has(name)){res.writeHead(404).end();return}
   const content=await readFile(new URL(name,root));res.writeHead(200,{'Content-Type':mime[name.slice(name.lastIndexOf('.'))]||'application/octet-stream','Cache-Control':'no-store'});res.end(content);
  }catch{res.writeHead(500).end()}
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
 const origin='http://127.0.0.1:'+server.address().port;
 let closed=false;
 async function disconnect(){if(closed)return;closed=true;const done=new Promise(resolve=>server.close(resolve));server.closeAllConnections();await done}
 try{
  await page.goto(origin+'/?mode=2d&aperture=4');await expect(page.locator('#preview')).toHaveAttribute('data-renderer','2d');
  await page.evaluate(async()=>{await navigator.serviceWorker.ready});
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker.controller))).toBeTruthy();
  await disconnect();
  await page.goto(origin+'/?mode=2d&aperture=5.6');
  await expect(page.locator('#preview')).toHaveAttribute('data-renderer','2d');
  await expect(page.locator('#cameraReadout')).toContainText('f/5.6');
  await page.reload();await expect(page.locator('#preview')).toHaveAttribute('data-renderer','2d');
 }finally{await disconnect()}
});
test('real WebGL2 shader execution in Chromium software GPU',async({page,browserName})=>{
 test.skip(browserName!=='chromium','Required GPU gate runs on Chromium SwiftShader');
 await page.goto('/?mode=3d&quality=draft');
 await expect(page.locator('#preview')).toHaveAttribute('data-renderer','3d');
 const pixels=await page.locator('#preview').evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;return new Set(Array.from(d.filter((_,i)=>i%4===0))).size});
 expect(pixels).toBeGreaterThan(10);
 await page.selectOption('#quality','standard');await expect(page.locator('#renderStatus')).toContainText('6 aperture');
 await page.selectOption('#quality','high');await expect(page.locator('#renderStatus')).toContainText('12 aperture');
});

test('full-frame raster and frozen reference consistency',async({page})=>{
 await ready(page);
 const coverage=await page.locator('#preview').evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]===255)n++;return n/(d.length/4)});
 expect(coverage).toBeGreaterThan(.99);
 await page.getByRole('button',{name:'Freeze comparison'}).click();
 await expect(page.locator('#baselineInfo')).toContainText('f/1.8');
 const before=await page.locator('#baseline').evaluate(c=>c.toDataURL());
 const rev=await page.locator('#preview').getAttribute('data-revision');
 await setRange(page,'aperture',8);await expect(page.locator('#preview')).not.toHaveAttribute('data-revision',rev);
 expect(await page.locator('#baseline').evaluate(c=>c.toDataURL())).toBe(before);
});
test('local-only requests and untrusted project name',async({page})=>{
 const remote=[];page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:8000/'))remote.push(r.url())});
 await ready(page);
 const name='<img src=x onerror=alert(1)>';
 await page.getByLabel('Project name').fill(name);
 await page.getByRole('button',{name:'Save project',exact:true}).click();
 await expect(page.getByLabel('Saved projects').locator('option')).toHaveText(name);
 expect(await page.locator('#projects img').count()).toBe(0);
 expect(remote).toEqual([]);
});
