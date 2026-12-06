export function registerOffline(status,install){
 let prompt=null,registration=null,requested=false;
 const updateButton=document.getElementById('updateApp');
 window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();prompt=event;install.hidden=false});
 install.addEventListener('click',async()=>{if(!prompt)return;const p=prompt;prompt=null;install.hidden=true;try{await p.prompt();await p.userChoice}catch{status.textContent='Use browser installation or Add to Home Screen.'}});
 window.addEventListener('appinstalled',()=>{install.hidden=true;prompt=null});
 if(!('serviceWorker' in navigator)||!window.isSecureContext){status.textContent='Offline installation requires HTTPS or localhost and a supported browser.';return}
 function update(){const waiting=Boolean(registration?.waiting&&navigator.serviceWorker.controller);updateButton.hidden=!waiting;status.textContent=waiting?'New version available. Save your work before updating.':navigator.serviceWorker.controller?(navigator.onLine?'Offline cache ready · online':'Offline mode · cached application'):'Offline cache preparing. Reload after installation if needed.'}
 updateButton.addEventListener('click',()=>{if(!registration?.waiting||!confirm('Reload into the new version? Save unsaved project settings first.'))return;requested=true;updateButton.disabled=true;registration.waiting.postMessage({type:'FRAMEPHYSICS_ACTIVATE'})});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(requested){location.reload();return}update()});
 window.addEventListener('online',()=>{registration?.update().catch(()=>{});update()});window.addEventListener('offline',update);
 navigator.serviceWorker.register('./sw.js').then(reg=>{
  registration=reg;reg.addEventListener('updatefound',()=>{const worker=reg.installing;worker?.addEventListener('statechange',update)});update();return navigator.serviceWorker.ready;
 }).then(update).catch(()=>{status.textContent='Offline cache installation failed. Online simulator remains available.'});
 update();
}
