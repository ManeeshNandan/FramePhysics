import {cameras,lenses,equipmentSettings,compatibility} from './equipment.js';
import {optics} from './optics.js';
const el=(tag,props={},text)=>{const node=document.createElement(tag);Object.assign(node,props);if(text!==undefined)node.textContent=text;return node};
export function mountEquipment(root,apply){
 const panels=el('div',{className:'equipmentGrid'});root.append(panels);
 for(const [index,initial] of [0,3].entries()){
  const card=el('section',{className:'equipmentCard'});panels.append(card);
  card.append(el('h3',{},'Setup '+(index===0?'A':'B')));
  function field(label,node){const wrap=el('label',{className:'equipmentField'});wrap.append(el('span',{},label),node);card.append(wrap);return node}
  function choice(label,items,start){const n=el('select');for(const item of items)n.add(new Option(item.name,item.id));n.add(new Option('Custom / generic','custom'));n.value=start;return field(label,n)}
  function numeric(label,value,min,max,step){return field(label,el('input',{type:'number',value:String(value),min:String(min),max:String(max),step:String(step),required:true}))}
  const body=choice('Camera body',cameras,cameras[initial].id),lens=choice('Lens',lenses,lenses[initial].id);
  const w=numeric('Sensor width (mm)',36,5,60,.1),h=numeric('Sensor height (mm)',24,3,45,.1);
  const focal=numeric('Focal length (mm)',50,16,200,1),wide=numeric('Widest f-number',1.4,1.4,22,.1),narrow=numeric('Smallest aperture f-number',22,1.4,22,.1),minFocus=numeric('Lens minimum focus (m)',.5,.21,30,.01);
  const aperture=numeric('Selected f-number',2,1.4,22,.1),distance=numeric('Focus distance (m)',3,.5,30,.1);
  const status=el('p',{className:'hint',role:'status'}),sources=el('p',{className:'hint'}),results=el('dl',{className:'equipmentMetrics'}),button=el('button',{type:'button'},'Apply to live viewfinder');
  card.append(status,sources,results,button);
  let current=null;
  function update(){
   const c=cameras.find(x=>x.id===body.value),l=lenses.find(x=>x.id===lens.value);
   for(const [input,value] of [[w,c?.width],[h,c?.height],[focal,l?.focal],[wide,l?.wide],[narrow,l?.narrow],[minFocus,l?.minFocus]]){input.disabled=value!==undefined;if(value!==undefined)input.value=String(value)}
   aperture.min=wide.value;aperture.max=narrow.value;
   const camera=c??{width:w.valueAsNumber,height:h.valueAsNumber,mount:'custom'};
   const selected=l??{focal:focal.valueAsNumber,wide:wide.valueAsNumber,narrow:narrow.valueAsNumber,minFocus:minFocus.valueAsNumber,mount:'custom'};
   sources.replaceChildren();
   for(const [name,profile] of [['Camera specs',c],['Lens specs',l]])if(profile){const link=el('a',{href:profile.source,target:'_blank',rel:'noopener noreferrer'},name);sources.append(link,document.createTextNode(' · '))}
   results.replaceChildren();current=null;button.disabled=true;
   try{
    const cfg=equipmentSettings(camera,selected,aperture.valueAsNumber,distance.valueAsNumber),o=optics(cfg);
    status.textContent=compatibility(camera,selected).message;
    const meters=x=>Number.isFinite(x)?x.toFixed(3)+' m':'∞';
    const rows=[['Sensor',camera.width+' × '+camera.height+' mm'],['Diagonal crop',cfg.crop.toFixed(3)+'×'],['35 mm equivalent',cfg.equivalentFocal.toFixed(1)+' mm'],['Horizontal equivalent',cfg.horizontalEquivalent.toFixed(1)+' mm'],['Equivalent DOF f-number','f/'+cfg.equivalentAperture.toFixed(2)],['Horizontal field of view',o.fov.toFixed(1)+'°'],['Near limit',meters(o.near)],['Far limit',meters(o.far)],['Depth of field',meters(o.dof)],['Hyperfocal',meters(o.hyperfocal)],['CoC',cfg.coc.toFixed(4)+' mm']];
    for(const [label,value] of rows)results.append(el('dt',{},label),el('dd',{},value));
    current=cfg;button.disabled=false;
   }catch(err){status.textContent=err.message}
  }
  lens.addEventListener('change',()=>{const l=lenses.find(x=>x.id===lens.value);if(l){aperture.value=String(l.wide);distance.value=String(Math.max(.5,l.minFocus,distance.valueAsNumber||3))}update()});
  body.addEventListener('change',update);
  for(const input of [w,h,focal,wide,narrow,minFocus,aperture,distance])input.addEventListener('input',update);
  button.addEventListener('click',()=>{if(current)apply(current)});
  aperture.value=String(lenses[initial].wide);update();
 }
}
