export function cameraGeometry({focal,aperture,sensorWidth,distance,width=720,height=420}){
 if(![focal,aperture,sensorWidth,distance,width,height].every(v=>Number.isFinite(v)&&v>0)||distance*1000<=focal)throw new RangeError("Invalid camera geometry");
 // Image distance for a thin lens focused at distance; sensor width remains physical.
 const imageDistance=focal*distance*1000/(distance*1000-focal);
 return {halfX:sensorWidth/(2*imageDistance),halfY:sensorWidth/(2*imageDistance)*height/width,apertureRadius:focal/aperture/2000,focus:distance};
}

export function focusPlanePoint(x,y,geometry){
 if(![x,y].every(Number.isFinite))throw new RangeError("Invalid image coordinates");
 return [x*geometry.halfX*geometry.focus,y*geometry.halfY*geometry.focus,geometry.focus];
}

export function lensRay(x,y,lensX,lensY,geometry){
 if(![lensX,lensY].every(Number.isFinite)||Math.hypot(lensX,lensY)>1+1e-10)throw new RangeError("Invalid aperture sample");
 const point=focusPlanePoint(x,y,geometry),origin=[lensX*geometry.apertureRadius,lensY*geometry.apertureRadius,0];
 const v=point.map((p,i)=>p-origin[i]),norm=Math.hypot(...v);
 return {origin,direction:v.map(p=>p/norm)};
}

export function cameraDepth(x,z,cameraX,yawDegrees){
 if(![x,z,cameraX,yawDegrees].every(Number.isFinite))throw new RangeError("Invalid camera pose");
 const a=yawDegrees*Math.PI/180;return (x-cameraX)*Math.sin(a)+z*Math.cos(a);
}
