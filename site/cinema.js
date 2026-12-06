export function shutterSeconds(fps,angle){
 if(!Number.isFinite(fps)||fps<1||fps>240||!Number.isFinite(angle)||angle<=0||angle>360)throw new RangeError("Invalid frame rate or shutter angle");
 return angle/(360*fps);
}

export function shotFrame(a,b,t,easing="smooth",focusMode="diopter"){
 if(!Number.isFinite(t)||!["linear","smooth"].includes(easing)||!["linear","diopter"].includes(focusMode))throw new RangeError("Invalid interpolation");
 let u=Math.max(0,Math.min(1,t));if(easing==="smooth")u=u*u*(3-2*u);
 const out={};
 for(const key of ["distance","cameraX","cameraHeight","yaw","focal"]){
  const x=a[key],y=b[key];if(![x,y].every(Number.isFinite)||((key==="distance"||key==="focal")&&(x<=0||y<=0)))throw new RangeError("Invalid keyframe");
  out[key]=key==="distance"&&focusMode==="diopter"?1/((1-u)/x+u/y):x+(y-x)*u;
 }
 return out;
}

export function cropRect(width,height,aspect){
 if(![width,height,aspect].every(x=>Number.isFinite(x)&&x>0))throw new RangeError("Invalid framing");
 const w=Math.min(width,height*aspect),h=Math.min(height,width/aspect);
 return {x:(width-w)/2,y:(height-h)/2,width:w,height:h};
}

export function anamorphicFov(halfX,squeeze){
 if(!Number.isFinite(halfX)||halfX<=0||!Number.isFinite(squeeze)||squeeze<1||squeeze>2)throw new RangeError("Invalid anamorphic optics");
 return 2*Math.atan(halfX*squeeze)*180/Math.PI;
}

export function shotFrameCount(duration,fps){
 if(!Number.isFinite(duration)||duration<.5||duration>30||!Number.isFinite(fps)||fps<1||fps>120)throw new RangeError("Invalid shot duration or rate");
 return Math.round(duration*fps)+1;
}
