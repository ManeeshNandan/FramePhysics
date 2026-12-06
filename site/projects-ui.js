import {validateProject,decodeProject,loadLibrary,upsertProject} from './projects.js';
const key='framephysics.projects.v1';
export function mountProjects(root,{snapshot,restore,capture}){
 const el=(tag,props={},label)=>{const n=document.createElement(tag);Object.assign(n,props);if(label!==undefined)n.textContent=label;return n};
 const name=el('input',{type:'text',maxLength:80,value:'My photography project'}),choose=el('select'),file=el('input',{type:'file',accept:'.json,application/json'});
 function field(label,input){const l=el('label',{className:'equipmentField'},label);l.append(input);root.append(l)}
 field('Project name',name);field('Saved projects',choose);
 const status=el('p',{className:'hint',role:'status'}),storage=el('p',{className:'hint'}),actions=el('div',{className:'actions'});
 const button=t=>el('button',{type:'button'},t);
 const save=button('Save project'),load=button('Load selected'),remove=button('Delete selected'),exp=button('Export project JSON'),png=button('Download current PNG');
 actions.append(save,load,remove,exp,png);root.append(actions);field('Import project JSON',file);root.append(status,storage);
 let entries=[],persistent=true;
 try{entries=loadLibrary(localStorage.getItem(key)||'[]')}catch{persistent=false}
 function refresh(selected){choose.replaceChildren();for(const p of entries)choose.add(new Option(p.name,p.name));if(selected&&entries.some(p=>p.name===selected))choose.value=selected;load.disabled=remove.disabled=!entries.length;storage.textContent=entries.length+' / 30 saved projects · '+(persistent?'Stored in this browser.':'Storage unavailable; export JSON for backup.')}
 function persist(){try{localStorage.setItem(key,JSON.stringify(entries));persistent=true}catch{persistent=false}refresh(name.value.trim())}
 function current(){return validateProject({format:'framephysics-project',version:1,name:name.value,...snapshot()})}
 function download(blob,filename){const url=URL.createObjectURL(blob),a=el('a',{href:url,download:filename});a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 const safe=s=>s.replace(/[^a-zA-Z0-9_-]+/g,'-').slice(0,60)||'framephysics';
 save.addEventListener('click',()=>{try{const p=current();if(entries.some(x=>x.name===p.name)&&!confirm('Replace project “'+p.name+'”?'))return;entries=upsertProject(entries,p);persist();status.textContent=persistent?'Project saved.':'Project saved for this session only.'}catch(e){status.textContent=e.message}});
 load.addEventListener('click',()=>{try{const p=entries.find(x=>x.name===choose.value);if(!p)return;restore(p);name.value=p.name;status.textContent='Project restored.'}catch(e){status.textContent=e.message}});
 remove.addEventListener('click',()=>{const p=entries.find(x=>x.name===choose.value);if(p&&confirm('Delete project “'+p.name+'”?')){entries=entries.filter(x=>x!==p);persist();status.textContent=persistent?'Project deleted.':'Project removed from session only.'}});
 exp.addEventListener('click',()=>{try{const p=current();download(new Blob([JSON.stringify(p,null,2)+'\n'],{type:'application/json'}),safe(p.name)+'.framephysics.json');status.textContent='Project JSON exported.'}catch(e){status.textContent=e.message}});
 file.addEventListener('change',async()=>{const f=file.files?.[0];if(!f)return;try{if(f.size>100000)throw Error('Project exceeds 100 KB.');const p=decodeProject(await f.text());restore(p);name.value=p.name;status.textContent='Project imported. Save to add to the library.'}catch(e){status.textContent='Import rejected: '+e.message}finally{file.value=''}});
 png.addEventListener('click',async()=>{png.disabled=true;try{download(await capture(),safe(name.value)+'.png');status.textContent='Preview PNG exported (720 × 420).'}catch(e){status.textContent=e.message}finally{png.disabled=false}});
 refresh();
}
