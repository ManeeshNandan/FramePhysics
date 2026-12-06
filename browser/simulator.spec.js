import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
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
test('offline reload and shared settings',async({page,context})=>{
 await ready(page,'?mode=2d&aperture=4');
 await page.evaluate(async()=>{await navigator.serviceWorker.ready});
 await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker.controller))).toBeTruthy();
 await context.setOffline(true);
 await page.reload();
 await expect(page.locator('#preview')).toBeVisible();
 await expect(page.locator('#cameraReadout')).toContainText('f/4');
 await context.setOffline(false);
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
