export function optics({focal,aperture,distance,sensorWidth,coc}) {
  if (![focal,aperture,distance,sensorWidth,coc].every(x=>Number.isFinite(x)&&x>0)||distance*1000<=focal) throw new RangeError("Invalid optical parameters");
  const s=distance*1000, h=focal+focal*focal/(aperture*coc);
  const near=s*(h-focal)/(h+s-2*focal)/1000;
  const far=s>=h?Infinity:s*(h-focal)/(h-s)/1000;
  return {hyperfocal:h/1000,near,far,dof:far-near,fov:2*Math.atan(sensorWidth/(2*focal))*180/Math.PI,magnification:focal/(s-focal)};
}

export function blurDiameter(focal,aperture,distance,objectDistance) {
  if (![focal,aperture,distance,objectDistance].every(x=>Number.isFinite(x)&&x>0)||distance*1000<=focal||objectDistance*1000<=focal) throw new RangeError("Invalid blur parameters");
  const s=distance*1000,z=objectDistance*1000;
  return focal*focal*Math.abs(s-z)/(aperture*z*(s-focal));
}

export function exposureValue(aperture,seconds,iso=100) {
  if (![aperture,seconds,iso].every(x=>Number.isFinite(x)&&x>0)) throw new RangeError("Invalid exposure parameters");
  return Math.log2(aperture*aperture/seconds)-Math.log2(iso/100);
}
