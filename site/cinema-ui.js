import {validateTimeline} from './projects.js';
import {shutterSeconds,shotFrame,shotFrameCount} from './cinema.js';
export function mountCinema(root,read,apply){
 const el=(tag,props={},label)=>{const n=document.createElement(tag);Object.assign(n,props);if(label!==undefined)n.textContent=label;return n};
 const fields=el('div',{className:'macroFields'});root.append(fields);
 function field(label,input){const l=el('label',{className:'equipmentField'},label);l.append(input);fields.append(l);return input}
 function select(label,options,start){const n=el('select');for(const [v,t] of options)n.add(new Option(t,v));n.value=start;return field(label,n)}
 function num(label,value,min,max,step){return field(label,el('input',{type:'number',value,min,max,step,required:true}))}
 const fps=select('Frame rate (fps)',[24,25,30,48,50,60,120].map(n=>[n,String(n)]),24);
 const angle=num('Shutter angle (°)',180,15,360,.1);
 const duration=num('Shot duration (seconds)',3,.5,30,.5);
 const aspect=select('Output aspect ratio',[[0,'Native preview'],[1.3333333333,'4:3'],[1.7777777778,'16:9'],[1.85,'1.85:1'],[2.39,'2.39:1'],[.5625,'9:16']],2.39);
 const squeeze=select('Anamorphic squeeze',[1,1.33,1.5,2].map(n=>[n,n+'×']),1);
 const easing=select('Motion curve',[['linear','Linear'],['smooth','Ease in / out']],'smooth');
 const focusMode=select('Focus transition',[['diopter','Linear diopter'],['linear','Linear distance']],'diopter');
 const timing=el('p',{className:'hint',role:'status'}),actions=el('div',{className:'actions'}),track=el('input',{type:'range',min:0,max:1000,step:1,value:0}),trackLabel=el('label',{className:'equipmentField'},'Shot timeline');trackLabel.append(track);
 const readout=el('p',{className:'hint',role:'status'}),keyframes=el('div',{className:'cinemaKeys'});
 const startText=el('p'),endText=el('p');keyframes.append(startText,endText);
 const button=(text)=>el('button',{type:'button'},text);
 const captureA=button('Capture start'),captureB=button('Capture end'),settings=button('Apply cinema settings'),play=button('Play preview'),stop=button('Stop'),csv=button('Export shot CSV');
 actions.append(captureA,captureB,settings,play,stop,csv);root.append(timing,keyframes,trackLabel,actions,readout);
 const pose=s=>Object.fromEntries(['distance','cameraX','cameraHeight','yaw','focal'].map(k=>[k,s[k]]));
 let a=pose(read()),b={...a,distance:Math.min(30,a.distance+5),cameraX:Math.min(3,a.cameraX+.8),yaw:Math.min(45,a.yaw+10)},generation=0,playing=false;
 const controls=[fps,angle,duration,aspect,squeeze,easing,focusMode,captureA,captureB,settings,track,csv,play];
 const describe=p=>p.distance.toFixed(2)+' m focus · '+p.focal.toFixed(1)+' mm · X '+p.cameraX.toFixed(2)+' m · height '+p.cameraHeight.toFixed(2)+' m · yaw '+p.yaw.toFixed(1)+'°';
 function config(){
  if(!angle.checkValidity()||!duration.checkValidity())throw new Error('Enter a valid shutter angle and duration.');
  const rate=Number(fps.value),seconds=shutterSeconds(rate,angle.valueAsNumber),length=duration.valueAsNumber;
  return {rate,seconds,length,count:shotFrameCount(length,rate),aspect:Number(aspect.value),squeeze:Number(squeeze.value),easing:easing.value,focusMode:focusMode.value};
 }
 function info(){try{const c=config();timing.textContent='Exposure time: 1/'+(1/c.seconds).toFixed(3)+' s · '+(c.count-1)+' frame intervals (plus end keyframe). Preview rate depends on rendering performance.'}catch(e){timing.textContent=e.message}startText.textContent='A / '+describe(a);endText.textContent='B / '+describe(b)}
 function locked(value){playing=value;for(const c of controls)c.disabled=value;stop.disabled=!value}
 function update(t,c){const frame=shotFrame(a,b,t,c.easing,c.focusMode);track.value=String(Math.round(t*1000));readout.textContent=(t*c.length).toFixed(2)+' / '+c.length.toFixed(2)+' s · '+describe(frame);return apply({...frame,shutter:1/c.seconds,cinemaAspect:c.aspect,squeeze:c.squeeze,mode:'3d'})}
 captureA.addEventListener('click',()=>{a=pose(read());info()});captureB.addEventListener('click',()=>{b=pose(read());info()});
 for(const c of [fps,angle,duration,aspect,squeeze,easing,focusMode])c.addEventListener('input',info);
 settings.addEventListener('click',async()=>{try{const c=config();await apply({shutter:1/c.seconds,cinemaAspect:c.aspect,squeeze:c.squeeze,mode:'3d'});readout.textContent='Cinema settings applied to live viewfinder.'}catch(e){readout.textContent=e.message}});
 track.addEventListener('input',()=>{try{void update(Number(track.value)/1000,config()).catch(e=>{readout.textContent=e.message})}catch(e){readout.textContent=e.message}});
 stop.addEventListener('click',()=>{generation++;locked(false);readout.textContent='Preview stopped.'});
 play.addEventListener('click',async()=>{
  if(playing)return;let c;try{c=config()}catch(e){readout.textContent=e.message;return}
  const id=++generation;locked(true);const started=performance.now();
  try{
   let last=-1;
   while(id===generation){
    const index=Math.min(c.count-1,Math.max(last+1,Math.floor((performance.now()-started)*c.rate/1000)));
    await update(index/(c.count-1),c);last=index;
    if(id!==generation||index===c.count-1)break;
    await new Promise(r=>setTimeout(r,Math.max(0,(index+1)*1000/c.rate-(performance.now()-started))));
   }
  }catch(e){if(id===generation)readout.textContent=e.message}
  finally{if(id===generation)locked(false)}
 });
 csv.addEventListener('click',()=>{try{
  const c=config(),lines=['frame,time_s,focus_m,camera_x_m,camera_height_m,yaw_deg,focal_mm,shutter_seconds,aspect,squeeze'];
  for(let i=0;i<c.count;i++){const t=i/(c.count-1),p=shotFrame(a,b,t,c.easing,c.focusMode);lines.push([i,t*c.length,p.distance,p.cameraX,p.cameraHeight,p.yaw,p.focal,c.seconds,c.aspect,c.squeeze].map(n=>Number(n).toFixed(6)).join(','))}
  const url=URL.createObjectURL(new Blob([lines.join('\n')+'\n'],{type:'text/csv'}));const link=el('a',{href:url,download:'framephysics-shot.csv'});link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }catch(e){readout.textContent=e.message}});
 locked(false);info();
 return {snapshot(){config();return validateTimeline({fps:Number(fps.value),angle:angle.valueAsNumber,duration:duration.valueAsNumber,aspect:Number(aspect.value),squeeze:Number(squeeze.value),easing:easing.value,focusMode:focusMode.value,position:Number(track.value)/1000,a,b})},restore(value){const t=validateTimeline(value);generation++;locked(false);a=t.a;b=t.b;for(const [input,v] of [[fps,t.fps],[angle,t.angle],[duration,t.duration],[aspect,t.aspect],[squeeze,t.squeeze],[easing,t.easing],[focusMode,t.focusMode]])input.value=String(v);track.value=String(Math.round(t.position*1000));info();readout.textContent='Timeline restored.'}};
}
