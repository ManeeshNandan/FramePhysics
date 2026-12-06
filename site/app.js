import {optics,blurDiameter,exposureValue} from './optics.js';
const $=id=>document.getElementById(id);
const sensors={full:{sensorWidth:36,coc:.03},aps:{sensorWidth:23.6,coc:.02},mft:{sensorWidth:17.3,coc:.015}};
const presets={portrait:{focal:85,aperture:1.8,distance:3,subject:3,background:18,shutter:250,iso:100},street:{focal:35,aperture:5.6,distance:6,subject:6,background:35,shutter:250,iso:400},landscape:{focal:24,aperture:8,distance:12,subject:12,background:100,shutter:125,iso:100}};
const ranges=[['focal','Focal length',16,200,1,' mm'],['aperture','Aperture',1.4,22,.1,''],['distance','Focus distance',.5,30,.1,' m']];
const speeds=[1,2,4,8,15,30,60,125,250,500,1000,2000,4000,8000],isos=[50,100,200,400,800,1600,3200,6400,12800];
let state={...presets.portrait,preset:'portrait',sensor:'full'};
function setup(){
 for(const [key,label,min,max,step] of ranges){
  const div=document.createElement('div');div.className='control';
  const lab=document.createElement('label');lab.htmlFor=key;lab.textContent=label;const out=document.createElement('output');out.id=key+'Value';out.htmlFor=key;lab.append(out);
  const input=document.createElement('input');Object.assign(input,{type:'range',id:key,min,max,step});
  input.addEventListener('input',()=>{state[key]=Number(input.value);render()});div.append(lab,input);$('ranges').append(div);
 }
 for(const v of speeds)$('shutter').add(new Option(v===1?'1 s':'1/'+v+' s',v));
 for(const v of isos)$('iso').add(new Option(String(v),v));
 for(const k of ['sensor','shutter','iso'])$(k).addEventListener('change',()=>{state[k]=k==='sensor'?$(k).value:Number($(k).value);render()});
 $('preset').addEventListener('change',()=>{const p=$('preset').value;state={...presets[p],preset:p,sensor:state.sensor};render()});
 $('reset').addEventListener('click',()=>{state={...presets.portrait,preset:'portrait',sensor:'full'};render()});
 $('share').addEventListener('click',async()=>{const url=new URL(location.href);url.search=new URLSearchParams(Object.entries(state).filter(([k])=>!['subject','background'].includes(k))).toString();try{await navigator.clipboard.writeText(url.href);$('status').textContent='Settings link copied.'}catch{$('status').textContent='Clipboard unavailable. Copy this link: '+url.href}});
 $('save').addEventListener('click',()=>{const blob=new Blob([JSON.stringify({version:1,...state},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='framephysics-settings.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('status').textContent='Settings exported.'});
 const q=new URLSearchParams(location.search);const p=q.get('preset');if(Object.hasOwn(presets,p))state={...presets[p],preset:p,sensor:'full'};
 const sensor=q.get('sensor');if(Object.hasOwn(sensors,sensor))state.sensor=sensor;
 for(const [k,,min,max,step] of ranges){if(q.has(k)){const n=Number(q.get(k));if(Number.isFinite(n)&&n>=min&&n<=max)state[k]=Math.min(max,Math.max(min,Number((min+Math.round((n-min)/step)*step).toFixed(3))))}}
 for(const [k,options] of [['shutter',speeds],['iso',isos]])if(options.includes(Number(q.get(k))))state[k]=Number(q.get(k));
 render();
}
const fmt=(x,d=2)=>Number.isFinite(x)?x.toFixed(d)+' m':'∞';
function render(){
 const {focal,aperture,distance,sensor,subject,background,shutter,iso,preset}=state;const s=sensors[sensor];const o=optics({...state,...s});const ev=exposureValue(aperture,1/shutter,iso);
 for(const [key,,, , ,unit] of ranges){$(key).value=state[key];$(key+'Value').textContent=(key==='aperture'?'f/':'')+state[key]+unit}
 for(const k of ['preset','sensor','shutter','iso'])$(k).value=state[k];
 $('sceneLabel').textContent=preset[0].toUpperCase()+preset.slice(1)+' · illustrative';
 const blur=z=>Math.min(28,blurDiameter(focal,aperture,distance,z)*720/s.sensorWidth/2.355);
 $('bgBlur').setAttribute('stdDeviation',blur(background));$('subjectBlur').setAttribute('stdDeviation',blur(subject));$('fgBlur').setAttribute('stdDeviation',blur(.35));
 const referenceEV=10;const brightness=Math.min(1.65,Math.max(.45,Math.pow(2,(referenceEV-ev)/4)));
 $('scene').style.filter='brightness('+brightness+')';
 $('cameraReadout').textContent=focal+' mm   /   f/'+aperture+'   /   '+(shutter===1?'1 s':'1/'+shutter+' s')+'   /   ISO '+iso;
 const metrics=[['Near limit',fmt(o.near)],['Far limit',fmt(o.far)],['Depth of field',fmt(o.dof)],['Hyperfocal',fmt(o.hyperfocal)],['Horizontal FOV',o.fov.toFixed(1)+'°'],['Exposure EV100',ev.toFixed(1)],['Background blur',blurDiameter(focal,aperture,distance,background).toFixed(3)+' mm'],['Magnification',o.magnification.toFixed(3)+'×']];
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
setup();
