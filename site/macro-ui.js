import {macroMetrics,focusLimits,stackPlan} from './advanced.js';
export function mountMacro(root){
 const form=document.createElement('div');form.className='macroFields';root.append(form);
 const inputs={};
 for(const [key,label,value,min,max,step] of [
  ['focal','Focal length (mm)',100,20,300,1],['aperture','Aperture f-number',8,1.4,32,.1],['magnification','Reproduction ratio (×)',1,.1,5,.1],['sensorWidth','Sensor width (mm)',36,5,60,.1],['coc','Circle of confusion (mm)',.03,.005,.06,.001],['depth','Subject depth (mm)',4,.1,50,.1],['overlap','Focus overlap (%)',30,0,90,5]]){
  const l=document.createElement('label');l.className='equipmentField';l.textContent=label;const input=document.createElement('input');Object.assign(input,{type:'number',value,min,max,step,required:true});l.append(input);form.append(l);inputs[key]=input;
 }
 const summary=document.createElement('p');summary.className='hint';summary.setAttribute('role','status');
 const metrics=document.createElement('div');metrics.className='metrics';
 const chart=document.createElementNS('http://www.w3.org/2000/svg','svg');chart.setAttribute('viewBox','0 0 640 120');chart.setAttribute('role','img');chart.classList.add('macroChart');
 const list=document.createElement('pre');list.className='stackList';
 const exportButton=document.createElement('button');exportButton.type='button';exportButton.textContent='Export focus positions (CSV)';
 root.append(summary,metrics,chart,exportButton,list);let plan=null;
 function update(){
  plan=null;exportButton.disabled=true;metrics.replaceChildren();chart.replaceChildren();list.textContent='';
  try{
   for(const input of Object.values(inputs))if(!input.checkValidity())throw new Error('Enter valid values within the indicated limits.');
   const p=Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.valueAsNumber]));
   const m=macroMetrics(p.focal,p.aperture,p.magnification,p.sensorWidth);
   const range=focusLimits(p.focal,p.aperture,p.coc,m.distance),near=m.distance-p.depth/2,far=m.distance+p.depth/2;
   plan=stackPlan({...p,near,far,overlap:p.overlap/100});
   for(const [label,value] of [['Focus distance',m.distance.toFixed(2)+' mm'],['Object field width',m.fieldWidth.toFixed(2)+' mm'],['Effective aperture','f/'+m.effective.toFixed(2)],['Bellows light loss',m.lightLoss.toFixed(2)+' EV'],['Airy diameter',m.airyMicrons.toFixed(2)+' µm'],['Single-frame DOF',(range.far-range.near).toFixed(3)+' mm'],['Planned captures',String(plan.frames.length)]]){
    const d=document.createElement('div');d.className='metric';const small=document.createElement('small');small.textContent=label;const strong=document.createElement('strong');strong.textContent=value;d.append(small,strong);metrics.append(d);
   }
   summary.textContent=plan.complete?'Requested subject depth covered by the calculated focus zones.':'200-frame cap reached: requested depth is not fully covered.';
   const x=z=>20+600*Math.max(0,Math.min(1,(z-near)/(far-near)));
   const add=(tag,attrs,text)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(text)n.textContent=text;chart.append(n)};
   add('rect',{x:20,y:30,width:600,height:60,rx:5,fill:'#344052'});
   plan.frames.forEach((f,i)=>{const y=30+(i%5)*12;add('rect',{x:x(f.near),y,width:Math.max(1,x(f.far)-x(f.near)),height:10,fill:i%2?'#a6c5ff':'#c5f49c',opacity:.8})});
   add('text',{x:20,y:20,fill:'currentColor','font-size':12},near.toFixed(2)+' mm');add('text',{x:620,y:20,fill:'currentColor','font-size':12,'text-anchor':'end'},far.toFixed(2)+' mm');
   chart.setAttribute('aria-label',plan.frames.length+' focus intervals; '+(plan.complete?'complete':'incomplete')+' coverage');
   list.textContent='Frame    Focus (mm)    Near (mm)    Far (mm)\n'+plan.frames.map((f,i)=>[String(i+1).padEnd(9),f.focus.toFixed(3).padEnd(14),f.near.toFixed(3).padEnd(13),Number.isFinite(f.far)?f.far.toFixed(3):'Infinity'].join('')).join('\n');
   exportButton.disabled=false;
  }catch(e){summary.textContent=e.message}
 }
 for(const input of Object.values(inputs))input.addEventListener('input',update);
 exportButton.addEventListener('click',()=>{if(!plan)return;const csv='frame,focus_mm,near_mm,far_mm,complete\n'+plan.frames.map((f,i)=>[i+1,f.focus,f.near,f.far,plan.complete].join(',')).join('\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download='framephysics-focus-stack.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
 update();
}
