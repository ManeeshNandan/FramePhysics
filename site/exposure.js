export function exposureStops(aperture,seconds,iso,sceneEV,compensation=0){
 if(![aperture,seconds,iso].every(x=>Number.isFinite(x)&&x>0)||![sceneEV,compensation].every(Number.isFinite))throw new RangeError("Invalid exposure");
 return sceneEV-Math.log2(aperture*aperture/seconds)+Math.log2(iso/100)+compensation;
}

export function motionPixels(focal,sensorWidth,distance,speed,seconds,width){
 if(![focal,sensorWidth,distance,seconds,width].every(x=>Number.isFinite(x)&&x>0)||!Number.isFinite(speed)||speed<0||distance*1000<=focal)throw new RangeError("Invalid motion");
 return focal/(distance*1000-focal)*speed*1000*seconds*width/sensorWidth;
}

export function noiseSigma(iso){if(!Number.isFinite(iso)||iso<=0)throw new RangeError("Invalid ISO");return .006*Math.sqrt(iso/100)}

export function srgbToLinear(v){return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}

export function linearToSrgb(v){return v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055}

export function renderPixels(data,stops,iso,seed=1){
 if(data.length%4!==0||!Number.isFinite(stops))throw new RangeError("Invalid pixels");
 const gain=2**Math.max(-20,Math.min(20,stops)),sigma=noiseSigma(iso);
 const linearLookup=Float64Array.from({length:256},(_,i)=>srgbToLinear(i/255)*gain);
 let rng=seed>>>0;
 const random=()=>{rng=(Math.imul(1664525,rng)+1013904223)>>>0;return (rng+.5)/4294967296};
 const hist=Array.from({length:3},()=>Array(64).fill(0));let shadows=0,highlights=0,count=0;
 for(let i=0;i<data.length;i+=4){
  if(data[i+3]===0)continue;
  const n=sigma*Math.sqrt(-2*Math.log(random()))*Math.cos(2*Math.PI*random());
  let dark=true,bright=false;
  for(let k=0;k<3;k++){
   const linear=Math.max(0,Math.min(1,linearLookup[data[i+k]]+n));
   const code=Math.round(Math.max(0,Math.min(1,linearToSrgb(linear)))*255);
   data[i+k]=code;hist[k][Math.min(63,code>>2)]++;dark=dark&&code<=3;bright=bright||code>=252;
  }
  shadows+=Number(dark);highlights+=Number(bright);count++;
 }
 return {hist,shadows:count?shadows/count:0,highlights:count?highlights/count:0,count};
}
