import {performance} from 'node:perf_hooks';
import {renderPixels} from '../site/exposure.js';
import {lensEffects} from '../site/advanced.js';
import {writeFileSync,mkdirSync} from 'node:fs';
import {platform,arch,cpus} from 'node:os';
const width=720,height=420,source=new Uint8ClampedArray(width*height*4);
for(let i=0;i<source.length;i+=4){source[i]=(i/4)%256;source[i+1]=((i/4)>>3)%256;source[i+2]=128;source[i+3]=255}
const workloads=[
 ['exposure',d=>renderPixels(d,1,400)],
 ['lens-effects',d=>lensEffects(d,width,height,{distortion:.15,vignette:1,chromatic:.02,diffraction:2})],
 ['combined',d=>{lensEffects(d,width,height,{distortion:.15,vignette:1,chromatic:.02,diffraction:2});renderPixels(d,1,400)}]
];
const results=[];
for(const [name,run] of workloads){
 for(let i=0;i<3;i++)run(source.slice());
 const timings=[];for(let i=0;i<10;i++){const data=source.slice(),start=performance.now();run(data);timings.push(performance.now()-start)}
 timings.sort((a,b)=>a-b);results.push({name,medianMs:(timings[4]+timings[5])/2,p90Ms:timings[8],maxMs:timings[9],samples:10});
}
const report={node:process.version,platform:platform(),arch:arch(),cpu:cpus()[0]?.model,width,height,results};
console.log(JSON.stringify(report,null,2));mkdirSync('test-results',{recursive:true});writeFileSync('test-results/benchmark.json',JSON.stringify(report,null,2)+'\n');
// Deliberately generous runaway guard, not a real-time performance certification.
if(results.some(x=>!Number.isFinite(x.maxMs)||x.maxMs>10000))process.exitCode=1;
