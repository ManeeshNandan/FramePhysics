import {mountProjects} from './projects-ui.js';
import {validateProject} from './projects.js';
import {registerOffline} from './offline.js';
import {optics,blurDiameter,exposureValue} from './optics.js';
import {exposureStops,motionPixels,renderPixels} from './exposure.js';
import {SceneRenderer} from './scene3d.js';
import {cameraDepth,cameraGeometry} from './geometry.js';
import {sensorProfile} from './equipment.js';
import {mountEquipment} from './equipment-ui.js';
import {diffractionDiameter,lensEffects} from './advanced.js';
import {mountMacro} from './macro-ui.js';
import {cropRect,anamorphicFov} from './cinema.js';
import {mountCinema} from './cinema-ui.js';
import {mountAcademy} from './academy-ui.js';
const $=id=>document.getElementById(id);
const sensors={full:{sensorWidth:36,coc:.03},aps:{sensorWidth:23.6,coc:.02},mft:{sensorWidth:17.3,coc:.015}};
const sensorSpec=settings=>settings.sensor==='custom'?sensorProfile(settings.sensorW,settings.sensorH):sensors[settings.sensor];
const presets={portrait:{focal:85,aperture:1.8,distance:3,subject:3,background:18,shutter:250,iso:100},street:{focal:35,aperture:5.6,distance:6,subject:6,background:35,shutter:250,iso:400},landscape:{focal:24,aperture:8,distance:12,subject:12,background:100,shutter:125,iso:100},night:{focal:50,aperture:1.8,distance:4,subject:4,background:25,shutter:60,iso:800}};
const ranges=[['focal','Focal length',16,200,1,' mm'],['aperture','Aperture',1.4,22,.1,''],['distance','Focus distance',.5,30,.1,' m'],['sceneEV','Scene brightness (EV100)',0,16,.5,' EV'],['compensation','Exposure preview bias',-3,3,.5,' EV'],['speed','Subject speed',0,12,.5,' m/s'],['subject','Subject position Z',1,30,.1,' m'],['background','Background position Z',2,100,.5,' m'],['cameraX','Camera lateral position',-3,3,.05,' m'],['cameraHeight','Camera height',.4,2.5,.05,' m'],['yaw','Camera yaw',-45,45,1,'°'],['sensorW','Custom sensor width',5,60,.1,' mm'],['sensorH','Custom sensor height',3,45,.1,' mm'],['distortion','Radial distortion',-.3,.3,.01,''],['vignette','Corner light loss',0,4,.1,' EV'],['chromatic','Lateral chromatic shift',0,.05,.005,''],['blades','Aperture blades (0 = round)',0,12,1,''],['diffraction','Diffraction preview',0,1,1,'']];
const speeds=[1,2,4,8,15,30,60,125,250,500,1000,2000,4000,8000],isos=[50,100,200,400,800,1600,3200,6400,12800];
const defaults={cinemaAspect:0,squeeze:1,distortion:0,vignette:0,chromatic:0,blades:0,diffraction:0,sensorW:36,sensorH:24,sceneEV:10,compensation:0,speed:0,mode:'3d',quality:'standard',cameraX:0,cameraHeight:1.35,yaw:0};
let state={...presets.portrait,...defaults,preset:'portrait',sensor:'full'};
let saved=null,revision=0,renderer=null,gpuUnavailable=false,referenceCache=null;
const renderWaiters=[];
function waitForRender(){return new Promise(resolve=>renderWaiters.push(resolve))}
function settleRenders(){for(const resolve of renderWaiters.splice(0))resolve()}
const scene=$('scene'),canvas=$('preview'),ctx=canvas.getContext('2d',{willReadFrequently:true});
const baseline=$('baseline'),baseCtx=baseline.getContext('2d');

function setup(){
 for(const [key,label,min,max,step] of ranges){
  const div=document.createElement('div');div.className='control';
  const lab=document.createElement('label');lab.htmlFor=key;lab.textContent=label;const out=document.createElement('output');out.id=key+'Value';out.htmlFor=key;lab.append(out);
  const input=document.createElement('input');Object.assign(input,{type:'range',id:key,min,max,step});
  input.setAttribute('aria-describedby',out.id);
  input.addEventListener('input',()=>{state[key]=Number(input.value);if(key==='blades'&&state.blades>0&&state.blades<3)state.blades=3;if(key==='sensorW'&&state.sensorH>state.sensorW)state.sensorH=state.sensorW;if(key==='sensorH'&&state.sensorH>state.sensorW)state.sensorW=state.sensorH;render()});div.append(lab,input);$('ranges').append(div);
 }
 for(const v of speeds)$('shutter').add(new Option(v===1?'1 s':'1/'+v+' s',v));
 for(const v of isos)$('iso').add(new Option(String(v),v));
 for(const k of ['sensor','shutter','iso','mode','quality'])$(k).addEventListener('change',()=>{state[k]=['sensor','mode','quality'].includes(k)?$(k).value:Number($(k).value);render()});
 $('focusSubject').addEventListener('click',()=>{const z=state.mode==='3d'?cameraDepth(0,state.subject,state.cameraX,state.yaw):state.subject;state.distance=Math.min(30,Math.max(.5,Math.round(z*10)/10));render()});
 $('preset').addEventListener('change',()=>{const p=$('preset').value;state={...presets[p],...defaults,preset:p,sensor:state.sensor,sensorW:state.sensorW,sensorH:state.sensorH,sceneEV:p==='night'?3:defaults.sceneEV};render()});
 $('reset').addEventListener('click',()=>{state={...presets.portrait,...defaults,preset:'portrait',sensor:'full'};render()});
 $('share').addEventListener('click',async()=>{const url=new URL(location.href);url.search=new URLSearchParams(Object.entries(state)).toString();try{await navigator.clipboard.writeText(url.href);$('status').textContent='Settings link copied.'}catch{$('status').textContent='Clipboard unavailable. Copy this link: '+url.href}});
 $('save').addEventListener('click',()=>{const blob=new Blob([JSON.stringify({version:1,...state},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='framephysics-settings.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('status').textContent='Settings exported.'});
 $('compare').addEventListener('click',()=>{
  referenceCache=null;saved={...state};$('baselinePanel').hidden=false;render();
 });
 $('clearCompare').addEventListener('click',()=>{referenceCache=null;saved=null;$('baselinePanel').hidden=true;render()});
 const q=new URLSearchParams(location.search);const p=q.get('preset');if(Object.hasOwn(presets,p))state={...presets[p],...defaults,preset:p,sensor:'full',sceneEV:p==='night'?3:defaults.sceneEV};
 const sensor=q.get('sensor');if(sensor==='custom'||Object.hasOwn(sensors,sensor))state.sensor=sensor;
 for(const [k,,min,max,step] of ranges){if(q.has(k)){const n=Number(q.get(k));if(Number.isFinite(n)&&n>=min&&n<=max)state[k]=Math.min(max,Math.max(min,n))}}
 if(state.sensorH>state.sensorW)state.sensorH=state.sensorW;
 if(state.blades>0&&state.blades<3)state.blades=3;
 for(const [k,values] of [['mode',['2d','3d']],['quality',['draft','standard','high']]])if(values.includes(q.get(k)))state[k]=q.get(k);
 const shutter=Number(q.get('shutter'));if(shutter>=1&&shutter<=8000)state.shutter=shutter;
 if(isos.includes(Number(q.get('iso'))))state.iso=Number(q.get('iso'));
 const aspect=Number(q.get('cinemaAspect')),squeeze=Number(q.get('squeeze'));if([0,1.3333333333,1.7777777778,1.85,2.39,.5625].includes(aspect))state.cinemaAspect=aspect;if([1,1.33,1.5,2].includes(squeeze))state.squeeze=squeeze;
 const cinema=mountCinema($('cinema'),()=>({...state}),async patch=>{state={...state,...patch};const done=waitForRender();render();await done});
 mountAcademy($('academy'),{read:()=>({...state}),sensor:sensorSpec,apply:patch=>{const p=patch.preset??state.preset;state={...presets[p],...defaults,preset:p,sensor:'full',...patch};render()},goTo:id=>$(id)?.scrollIntoView({block:'start'})});
 mountProjects($('projects'),{
  snapshot:()=>({camera:{...state},reference:saved?{...saved}:null,timeline:cinema.snapshot()}),
  restore:value=>{const p=validateProject(value);cinema.restore(p.timeline);state={...p.camera};referenceCache=null;saved=p.reference?{...p.reference}:null;$('baselinePanel').hidden=!saved;render()},
  capture:async()=>{const result=await raster({...state});return new Promise((resolve,reject)=>result.temp.toBlob(blob=>blob?resolve(blob):reject(Error('PNG encoding failed.')),'image/png'))}
 });
 registerOffline($('offlineStatus'),$('installApp'));
 mountMacro($('macro'));
 mountEquipment($('equipment'),cfg=>{
  state={...state,sensor:'custom',sensorW:cfg.sensorWidth,sensorH:cfg.sensorHeight,focal:cfg.focal,aperture:cfg.aperture,distance:cfg.distance};
  $('status').textContent='Equipment settings applied. Manual controls remain independent of the physical lens limits.';
  render();$('preview').scrollIntoView({block:'nearest'});
 });
 render();
}
const fmt=(x,d=2)=>Number.isFinite(x)?x.toFixed(d)+' m':'∞';
function render(){
 const {focal,aperture,distance,sensor,subject,background,shutter,iso,preset}=state;const s=sensorSpec(state);const o=optics({...state,...s});
 const subjectDepth=state.mode==='3d'?cameraDepth(0,subject,state.cameraX,state.yaw):subject;
 const backgroundDepth=state.mode==='3d'?cameraDepth(0,background,state.cameraX,state.yaw):background;
 const validDepth=z=>z*1000>focal;const ev=exposureValue(aperture,1/shutter,iso);
 for(const [key,,, , ,unit] of ranges){$(key).value=state[key];$(key+'Value').textContent=(key==='aperture'?'f/':'')+Number(state[key].toFixed(3))+unit}
 const shutterSelect=$('shutter');for(const option of [...shutterSelect.options])if(option.dataset.cinema)option.remove();if(!speeds.includes(state.shutter)){const option=new Option('Cinema · 1/'+state.shutter.toFixed(3)+' s',state.shutter);option.dataset.cinema='true';shutterSelect.add(option)}
 for(const k of ['preset','sensor','shutter','iso','mode','quality'])$(k).value=state[k];
 for(const k of ['cameraX','cameraHeight','yaw','quality','blades'])$(k).disabled=state.mode!=='3d';
 for(const k of ['sensorW','sensorH'])$(k).disabled=state.sensor!=='custom';
 $('sceneLabel').textContent=preset[0].toUpperCase()+preset.slice(1)+' · illustrative';
 const blur=z=>Math.min(28,blurDiameter(focal,aperture,distance,z)*720/s.sensorWidth/2.355);
 $('bgBlur').setAttribute('stdDeviation',blur(background));$('subjectBlur').setAttribute('stdDeviation',blur(subject));$('fgBlur').setAttribute('stdDeviation',blur(.35));
 const stops=exposureStops(aperture,1/shutter,iso,state.sceneEV,state.compensation);
 const motion=motionPixels(focal,s.sensorWidth,subject,state.speed,1/shutter,720);
 $('subjectBlur').setAttribute('stdDeviation',Math.min(42,Math.hypot(blur(subject),motion/Math.sqrt(12)))+' '+blur(subject));
 $('meter').textContent=(stops>=0?'+':'')+stops.toFixed(1)+' EV';
 $('meterBar').value=Math.max(-3,Math.min(3,stops));
 schedulePreview();
 $('cameraReadout').textContent=focal+' mm   /   f/'+aperture+'   /   '+(shutter===1?'1 s':'1/'+Number(shutter.toFixed(3))+' s')+'   /   ISO '+iso;
 const metrics=[['Near limit',fmt(o.near)],['Far limit',fmt(o.far)],['Depth of field',fmt(o.dof)],['Hyperfocal',fmt(o.hyperfocal)],['Nominal horizontal FOV',o.fov.toFixed(1)+'°'],['ISO-normalized EV',ev.toFixed(1)],['Background center blur',validDepth(backgroundDepth)?blurDiameter(focal,aperture,distance,backgroundDepth).toFixed(3)+' mm':'Behind lens'],['Magnification',o.magnification.toFixed(3)+'×'],['Motion smear (nominal)',motion.toFixed(1)+' px'],['Exposure offset',stops.toFixed(1)+' EV'],['Subject axial depth',subjectDepth.toFixed(2)+' m'],['Background axial depth',backgroundDepth.toFixed(2)+' m'],['3D horizontal FOV',(2*Math.atan(cameraGeometry({...state,...s}).halfX)*180/Math.PI).toFixed(1)+'°'],['Horizontal equivalent focal length',(focal*36/s.sensorWidth).toFixed(1)+' mm'],['Airy diameter (preview)',diffractionDiameter(aperture,focal,distance,s.sensorWidth,720).toFixed(2)+' px'],['Anamorphic 3D FOV',anamorphicFov(cameraGeometry({...state,...s}).halfX,state.squeeze).toFixed(1)+'°']];
 $('metrics').replaceChildren(...metrics.map(([label,val])=>{const d=document.createElement('div');d.className='metric';const l=document.createElement('small');l.textContent=label;const v=document.createElement('strong');v.textContent=val;d.append(l,v);return d}));
 drawChart(o,distance);
}
function drawChart(o,d){
 const max=Math.max(2,d*1.8,Number.isFinite(o.far)?Math.min(o.far*1.15,d*8):d*3);
 const x=n=>25+590*Math.min(1,Math.max(0,n/max));const ns='http://www.w3.org/2000/svg';const svg=$('focusChart');svg.replaceChildren();
 function el(tag,attrs,label){const node=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);if(label!==undefined)node.textContent=label;svg.append(node)}
 el('rect',{x:25,y:28,width:590,height:19,rx:5,fill:'#344052'});
 el('rect',{x:x(o.near),y:28,width:Math.max(0,x(o.far)-x(o.near)),height:19,rx:4,fill:'#9adf81'});
 el('line',{x1:x(d),x2:x(d),y1:16,y2:60,stroke:'#fff','stroke-width':2});
 el('text',{x:x(d),y:12,'text-anchor':'middle',fill:'#fff','font-size':12},'Focus '+d.toFixed(1)+' m');
 for(let i=0;i<=4;i++){const v=max*i/4;el('text',{x:x(v),y:77,'text-anchor':'middle',fill:'#a9b5c6','font-size':11},v.toFixed(1)+' m')}
 if(o.far>max)el('text',{x:615,y:92,'text-anchor':'end',fill:'#c5f49c','font-size':11},Number.isFinite(o.far)?'Continues beyond chart →':'Extends to infinity →');
 svg.setAttribute('aria-label','Acceptably sharp from '+fmt(o.near)+' to '+fmt(o.far)+', focused at '+d+' meters');
}
function processPixels(pixels,settings){
 const s=sensorSpec(settings);
 lensEffects(pixels.data,pixels.width,pixels.height,{distortion:settings.distortion,vignette:settings.vignette,chromatic:settings.chromatic,diffraction:settings.diffraction?diffractionDiameter(settings.aperture,settings.focal,settings.distance,s.sensorWidth,pixels.width):0});
 return renderPixels(pixels.data,exposureStops(settings.aperture,1/settings.shutter,settings.iso,settings.sceneEV,settings.compensation),settings.iso);
}
function frameImage(temp,settings){
 if(!settings.cinemaAspect)return;
 const c=temp.getContext('2d'),r=cropRect(temp.width,temp.height,settings.cinemaAspect);c.fillStyle='#000';
 c.fillRect(0,0,temp.width,r.y);c.fillRect(0,r.y+r.height,temp.width,temp.height-r.y-r.height);c.fillRect(0,r.y,r.x,r.height);c.fillRect(r.x+r.width,r.y,temp.width-r.x-r.width,r.height);
}
function raster2d(settings){
 const s=sensorSpec(settings),{focal,aperture,distance,subject,background,shutter,iso,speed,sceneEV,compensation}=settings;
 const clone=scene.cloneNode(true);clone.removeAttribute('hidden');
 const set=(id,value)=>clone.querySelector('#'+id).setAttribute('stdDeviation',value);
 const blur=z=>Math.min(28,blurDiameter(focal,aperture,distance,z)*720/s.sensorWidth/2.355);
 const motion=motionPixels(focal,s.sensorWidth,subject,speed,1/shutter,720);
 set('bgBlur',blur(background));set('fgBlur',blur(.35));set('subjectBlur',Math.min(42,Math.hypot(blur(subject),motion/Math.sqrt(12)))+' '+blur(subject));
 // XMLSerializer supplies the SVG namespace; avoid duplicate xmlns attributes.
 clone.setAttribute('width','720');clone.setAttribute('height','420');
 // Remove guides so histogram measures scene pixels only.
 clone.querySelector('#guides').remove();
 const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)],{type:'image/svg+xml'}));
 return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{URL.revokeObjectURL(url);resolve(im)};im.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('Preview image failed'))};im.src=url}).then(im=>{
  const temp=document.createElement('canvas');temp.width=720;temp.height=420;
  const c=temp.getContext('2d',{willReadFrequently:true});c.drawImage(im,0,0,temp.width,temp.height);
  const pixels=c.getImageData(0,0,720,420);
  const stats=processPixels(pixels,settings);
  c.putImageData(pixels,0,0);frameImage(temp,settings);return {temp,stats};
 });
}
async function raster(settings){
 if(settings.mode==='3d'&&!gpuUnavailable){
  try{
   renderer??=new SceneRenderer(720,420);
   const source=renderer.render(settings,sensorSpec(settings).sensorWidth);
   const temp=document.createElement('canvas');temp.width=720;temp.height=420;
   const c=temp.getContext('2d',{willReadFrequently:true});c.drawImage(source,0,0);
   const pixels=c.getImageData(0,0,720,420),stats=processPixels(pixels,settings);
   c.putImageData(pixels,0,0);frameImage(temp,settings);return {temp,stats,mode:'3d'};
  }catch(error){gpuUnavailable=true;console.warn('3D renderer unavailable',error);}
 }
 return {...await raster2d(settings),mode:'2d'};
}
let queued=false;
function schedulePreview(){
 revision++;
 if(queued)return;
 queued=true;
 requestAnimationFrame(async()=>{
  const id=revision,current={...state},reference=saved&&{...saved};
  try{
   const a=await raster(current);
   const key=reference?JSON.stringify(reference):null;
   const b=reference?(referenceCache?.key===key?referenceCache.result:await raster(reference)):null;
   if(b&&id===revision)referenceCache={key,result:b};
   if(id!==revision)return;
   ctx.drawImage(a.temp,0,0);canvas.hidden=false;scene.setAttribute('hidden','');
   $('renderStatus').textContent=a.mode==='3d'?(current.quality==='draft'?'WebGL2 · Pinhole draft (no aperture or motion sampling)':'WebGL2 · '+(current.quality==='high'?'12':'6')+' aperture / shutter samples'):current.mode==='3d'?'WebGL2 unavailable — 2D fallback; camera pose is not applied.':'SVG / 2D layered preview';
   drawHistogram(a.stats);
   canvas.dataset.renderer=a.mode;canvas.dataset.revision=String(id);
   if(b){baseCtx.drawImage(b.temp,0,0);$('baselineInfo').textContent=reference.focal+' mm · f/'+reference.aperture+' · '+(reference.shutter===1?'1':'1/'+Number(reference.shutter.toFixed(3)))+' s · ISO '+reference.iso+' · EV '+exposureStops(reference.aperture,1/reference.shutter,reference.iso,reference.sceneEV,reference.compensation).toFixed(1);}
  }catch{if(id===revision){canvas.hidden=true;delete canvas.dataset.renderer;scene.removeAttribute('hidden');$('renderStatus').textContent='Static 2D fallback';$('clipStats').textContent='Raster preview unavailable in this browser.'}}
  finally{queued=false;if(id!==revision)schedulePreview();else settleRenders()}
 });
}
function drawHistogram({hist,shadows,highlights}){
 const c=$('histogram').getContext('2d'),w=c.canvas.width,h=c.canvas.height;
 c.clearRect(0,0,w,h);const peak=Math.max(1,...hist.flat());
 for(let k=0;k<3;k++){c.beginPath();c.moveTo(0,h);hist[k].forEach((n,i)=>c.lineTo((i+.5)*w/64,h-1-n/peak*(h-4)));c.lineTo(w,h);c.closePath();c.fillStyle=['rgba(255,90,100,.48)','rgba(100,230,135,.48)','rgba(90,145,255,.48)'][k];c.fill();}
 $('clipStats').textContent='Near-black pixels: '+(shadows*100).toFixed(1)+'% · Highlight clipping: '+(highlights*100).toFixed(1)+'%';
}
setup();
