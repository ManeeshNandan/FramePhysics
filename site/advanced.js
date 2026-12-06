export function macroMetrics(focal,aperture,magnification,sensorWidth,wavelength=550){
 if(![focal,aperture,magnification,sensorWidth,wavelength].every(x=>Number.isFinite(x)&&x>0))throw new RangeError("Invalid macro parameters");
 const effective=aperture*(1+magnification);
 return {distance:focal*(1+1/magnification),effective,fieldWidth:sensorWidth/magnification,airyMicrons:2.44*wavelength/1000*effective,lightLoss:2*Math.log2(1+magnification)};
}

export function focusLimits(focal,aperture,coc,focus){
 if(![focal,aperture,coc,focus].every(x=>Number.isFinite(x)&&x>0)||focus<=focal)throw new RangeError("Invalid focus plane");
 const k=focal*focal/(aperture*coc);
 return {near:focus*k/(k+focus-focal),far:focus>=k+focal?Infinity:focus*k/(k-focus+focal)};
}

export function stackPlan({focal,aperture,coc,near,far,overlap=.3,maxFrames=200}){
 if(![focal,aperture,coc,near,far].every(x=>Number.isFinite(x)&&x>0)||near<=focal||far<near||!Number.isFinite(overlap)||overlap<0||overlap>=1||!Number.isInteger(maxFrames)||maxFrames<1||maxFrames>1000)throw new RangeError("Invalid stack range");
 const k=focal*focal/(aperture*coc),frames=[];
 let start=near;
 while(frames.length<maxFrames){
  // Inverse of the near-limit equation. At larger distances a hyperfocal frame suffices.
  const focus=start>= (k+focal)/2?k+focal:start*(k-focal)/(k-start);
  const bounds=focusLimits(focal,aperture,coc,focus);
  frames.push({focus,...bounds});
  if(bounds.far>=far)return {frames,complete:true,coveredTo:bounds.far};
  const next=bounds.far-overlap*(bounds.far-bounds.near);
  if(!Number.isFinite(next)||next<=start+1e-9)break;
  start=next;
 }
 return {frames,complete:false,coveredTo:frames.at(-1)?.far??near};
}

export function diffractionDiameter(aperture,focal,distance,sensorWidth,width,wavelength=550){
 if(![aperture,focal,distance,sensorWidth,width,wavelength].every(x=>Number.isFinite(x)&&x>0)||distance*1000<=focal)throw new RangeError("Invalid diffraction parameters");
 return 2.44*wavelength/1e6*aperture*(1+focal/(distance*1000-focal))*width/sensorWidth;
}

export function radialMap(x,y,distortion,chromatic=0){
 if(![x,y,distortion,chromatic].every(Number.isFinite))throw new RangeError("Invalid radial parameters");
 const scale=1+(distortion+chromatic)*(x*x+y*y)/2;
 return [x*scale,y*scale];
}

export function lensEffects(data,width,height,{distortion=0,vignette=0,chromatic=0,diffraction=0}={}){
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||data.length!==width*height*4||![distortion,vignette,chromatic,diffraction].every(Number.isFinite)||Math.abs(distortion)>.3||vignette<0||vignette>4||chromatic<0||chromatic>.05||diffraction<0)throw new RangeError("Invalid lens effects");
 if(!distortion&&!vignette&&!chromatic&&diffraction<.5)return data;
 const source=data.slice();
 const sample=(x,y,k)=>{
  x=Math.max(0,Math.min(width-1,x));y=Math.max(0,Math.min(height-1,y));
  const x0=Math.floor(x),y0=Math.floor(y),x1=Math.min(width-1,x0+1),y1=Math.min(height-1,y0+1),fx=x-x0,fy=y-y0;
  return (source[(y0*width+x0)*4+k]*(1-fx)+source[(y0*width+x1)*4+k]*fx)*(1-fy)+(source[(y1*width+x0)*4+k]*(1-fx)+source[(y1*width+x1)*4+k]*fx)*fy;
 };
 // Vignetting in linear light, bilinear resampling in encoded RGB.
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const nx=2*(x+.5)/width-1,ny=2*(y+.5)/height-1,r2=(nx*nx+ny*ny)/2;
  const gain=2**(-vignette*r2),i=(y*width+x)*4;
  for(let k=0;k<3;k++){
   const [u,v]=radialMap(nx,ny,distortion,(1-k)*chromatic),c=sample((u+1)*width/2-.5,(v+1)*height/2-.5,k)/255;
   const lin=c<=.04045?c/12.92:((c+.055)/1.055)**2.4;
   const l=lin*gain;data[i+k]=Math.round(255*(l<=.0031308?12.92*l:1.055*l**(1/2.4)-.055));
  }
 }
 // Small separable Gaussian approximation to the central Airy lobe, in encoded RGB.
 const sigma=Math.min(5,diffraction/2.355);
 if(sigma>=.3){
  const radius=Math.ceil(3*sigma),weights=Array.from({length:radius*2+1},(_,i)=>Math.exp(-((i-radius)**2)/(2*sigma*sigma)));
  const sum=weights.reduce((a,b)=>a+b,0),tmp=new Float32Array(width*height*3);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++)for(let k=0;k<3;k++){
   let v=0;for(let j=-radius;j<=radius;j++)v+=data[(y*width+Math.max(0,Math.min(width-1,x+j)))*4+k]*weights[j+radius];
   tmp[(y*width+x)*3+k]=v/sum;
  }
  for(let y=0;y<height;y++)for(let x=0;x<width;x++)for(let k=0;k<3;k++){
   let v=0;for(let j=-radius;j<=radius;j++)v+=tmp[(Math.max(0,Math.min(height-1,y+j))*width+x)*3+k]*weights[j+radius];
   data[(y*width+x)*4+k]=Math.round(v/sum);
  }
 }
 return data;
}
