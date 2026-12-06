export function registerOffline(status,install){
 let prompt=null;
 window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();prompt=event;install.hidden=false});
 install.addEventListener('click',async()=>{if(!prompt)return;const p=prompt;prompt=null;install.hidden=true;try{await p.prompt();await p.userChoice}catch{status.textContent='Use browser installation or Add to Home Screen.'}});
 window.addEventListener('appinstalled',()=>{install.hidden=true;prompt=null});
 if(!('serviceWorker' in navigator)||!window.isSecureContext){status.textContent='Offline installation requires HTTPS or localhost and a supported browser.';return}
 function update(){status.textContent=navigator.serviceWorker.controller?(navigator.onLine?'Offline cache ready · online':'Offline mode · cached application'):'Offline cache preparing. Reload after installation if needed.'}
 navigator.serviceWorker.addEventListener('controllerchange',update);window.addEventListener('online',update);window.addEventListener('offline',update);
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(update).catch(()=>{status.textContent='Offline cache installation failed. Online simulator remains available.'});
 update();
}
