const limits={"focal":[16,200],"aperture":[1.4,22],"distance":[0.5,30],"sceneEV":[0,16],"compensation":[-3,3],"speed":[0,12],"subject":[1,30],"background":[2,100],"cameraX":[-3,3],"cameraHeight":[0.4,2.5],"yaw":[-45,45],"sensorW":[5,60],"sensorH":[3,45],"distortion":[-0.3,0.3],"vignette":[0,4],"chromatic":[0,0.05],"shutter":[1,8000]};
const choices={"preset":["portrait","street","landscape","night"],"sensor":["full","aps","mft","custom"],"mode":["2d","3d"],"quality":["draft","standard","high"],"iso":[50,100,200,400,800,1600,3200,6400,12800],"cinemaAspect":[0,1.3333333333,1.7777777778,1.85,2.39,0.5625],"squeeze":[1,1.33,1.5,2],"blades":[0,3,4,5,6,7,8,9,10,11,12],"diffraction":[0,1]};
export function record(v){return v!==null&&typeof v==="object"&&!Array.isArray(v)}

export function inRange(v,min,max){return typeof v==="number"&&Number.isFinite(v)&&v>=min&&v<=max}

export function validateCamera(input){
 if(!record(input))throw Error("Invalid camera object.");
 const out={};
 for(const [k,[min,max]] of Object.entries(limits)){if(!Object.hasOwn(input,k)||!inRange(input[k],min,max))throw Error("Invalid camera field: "+k);out[k]=input[k]}
 for(const [k,values] of Object.entries(choices)){if(!Object.hasOwn(input,k)||!values.includes(input[k]))throw Error("Invalid camera field: "+k);out[k]=input[k]}
 if(out.sensorH>out.sensorW||out.distance*1000<=out.focal)throw Error("Invalid sensor dimensions or focus distance.");
 return out;
}

export function validatePose(input){
 if(!record(input))throw Error("Invalid keyframe.");
 const out={};for(const k of ["distance","cameraX","cameraHeight","yaw","focal"]){if(!Object.hasOwn(input,k)||!inRange(input[k],...limits[k]))throw Error("Invalid keyframe: "+k);out[k]=input[k]}return out;
}

export function validateTimeline(input){
 if(!record(input))throw Error("Invalid timeline.");
 const {fps,angle,duration,aspect,squeeze,easing,focusMode,position}=input;
 if(![24,25,30,48,50,60,120].includes(fps)||!inRange(angle,15,360)||!inRange(duration,.5,30)||!choices.cinemaAspect.includes(aspect)||!choices.squeeze.includes(squeeze)||!["linear","smooth"].includes(easing)||!["linear","diopter"].includes(focusMode)||!inRange(position,0,1))throw Error("Invalid timeline parameters.");
 if(Math.abs(angle*10-Math.round(angle*10))>1e-7||Math.abs(duration*2-Math.round(duration*2))>1e-7)throw Error("Invalid timeline increments.");
 return {fps,angle,duration,aspect,squeeze,easing,focusMode,position,a:validatePose(input.a),b:validatePose(input.b)};
}

export function validateProject(input){
 if(!record(input)||input.format!=="framephysics-project"||input.version!==1)throw Error("Unsupported project format.");
 if(typeof input.name!=="string"||!input.name.trim()||input.name.trim().length>80)throw Error("Name must contain 1–80 characters.");
 return {format:"framephysics-project",version:1,name:input.name.trim(),camera:validateCamera(input.camera),reference:input.reference==null?null:validateCamera(input.reference),timeline:validateTimeline(input.timeline)};
}

export function decodeProject(text){if(typeof text!=="string"||text.length>100000)throw Error("Project exceeds import limit.");return validateProject(JSON.parse(text))}

export function loadLibrary(text){if(typeof text!=="string"||text.length>2500000)throw Error("Invalid library.");const items=JSON.parse(text);if(!Array.isArray(items)||items.length>30)throw Error("Invalid library.");const out=[];for(const item of items){try{const p=validateProject(item);if(!out.some(x=>x.name===p.name))out.push(p)}catch{}}return out}

export function upsertProject(entries,project){const p=validateProject(project),next=entries.filter(x=>x.name!==p.name);if(next.length>=30)throw Error("Library is full (30 projects).");return [p,...next]}
