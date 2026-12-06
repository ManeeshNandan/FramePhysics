import {cameraGeometry} from './geometry.js';

const vertex = `#version 300 es
void main(){
 vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 gl_Position=vec4(p*2.0-1.0,0.0,1.0);
}`;

const fragment = `#version 300 es
precision highp float;
out vec4 outColor;
uniform vec2 resolution, halfField;
uniform float apertureRadius, focusDistance, cameraX, cameraHeight, yaw, subjectZ, backgroundZ, speed, shutter, squeeze;
uniform int sceneType, samples, blades;
const float PI=3.14159265359;
const vec3 SUN=vec3(-0.4364358,0.8728716,-0.2182179);
struct Hit {float t;vec3 normal;vec3 color;float emission;};
void ellipsoid(inout Hit hit,vec3 ro,vec3 rd,vec3 center,vec3 size,vec3 color,float emission){
 vec3 o=(ro-center)/size,d=rd/size;
 float a=dot(d,d),b=dot(o,d),c=dot(o,o)-1.0,disc=b*b-a*c;
 if(disc<0.0)return;
 float root=sqrt(disc),t=(-b-root)/a;
 if(t<=0.001)t=(-b+root)/a;
 if(t>0.001&&t<hit.t){hit.t=t;hit.normal=normalize((ro+rd*t-center)/(size*size));hit.color=color;hit.emission=emission;}
}
void boxHit(inout Hit hit,vec3 ro,vec3 rd,vec3 center,vec3 size,vec3 color){
 vec3 o=ro-center;
 vec3 safe=vec3(rd.x<0.0?-1.0:1.0,rd.y<0.0?-1.0:1.0,rd.z<0.0?-1.0:1.0)*max(abs(rd),vec3(0.000001));
 vec3 a=(-size-o)/safe,b=(size-o)/safe;
 vec3 lo=min(a,b),hi=max(a,b);
 float t0=max(max(lo.x,lo.y),lo.z),t1=min(min(hi.x,hi.y),hi.z);
 float t=t0>0.001?t0:t1;
 if(t1>=max(0.001,t0)&&t>0.001&&t<hit.t){
  vec3 p=(o+rd*t)/size,ap=abs(p);
  vec3 n=ap.x>=max(ap.y,ap.z)?vec3(sign(p.x),0,0):ap.y>=ap.z?vec3(0,sign(p.y),0):vec3(0,0,sign(p.z));
  hit.t=t;hit.normal=n;hit.color=color;hit.emission=0.0;
 }
}
vec3 trace(vec3 ro,vec3 rd,float time){
 Hit h=Hit(1e5,vec3(0,1,0),vec3(0),0.0);
 if(rd.y< -0.00001){
  float t=-ro.y/rd.y;
  if(t>0.001){vec3 p=ro+rd*t;
   float stripe=step(0.93,fract(abs(p.x)*0.5));float lane=step(0.96,fract(p.z*0.5));
   vec3 ground=sceneType==1?vec3(.13,.15,.18):vec3(.14,.25,.19);
   h=Hit(t,vec3(0,1,0),mix(ground,vec3(.48,.47,.34),max(stripe,lane)*.4),0.0);
  }
 }
 float x=speed*time;
 vec3 coat=sceneType==1?vec3(.16,.36,.56):vec3(.30,.46,.39);
 // Stylized mannequin, built from analytic 3D geometry.
 ellipsoid(h,ro,rd,vec3(x,1.63,subjectZ),vec3(.15,.19,.13),vec3(.66,.36,.23),0.0);
 ellipsoid(h,ro,rd,vec3(x,1.76,subjectZ+.02),vec3(.155,.085,.14),vec3(.04,.028,.025),0.0);
 ellipsoid(h,ro,rd,vec3(x,1.20,subjectZ),vec3(.28,.36,.16),coat,0.0);
 for(int i=0;i<2;i++){
  float side=float(i)*2.0-1.0;
  ellipsoid(h,ro,rd,vec3(x+side*.14,.45,subjectZ),vec3(.105,.48,.10),vec3(.07,.10,.14),0.0);
  ellipsoid(h,ro,rd,vec3(x+side*.31,1.12,subjectZ),vec3(.075,.28,.075),coat,0.0);
 }
 // Foreground depth markers.
 for(int i=0;i<2;i++){
  float side=float(i)*2.0-1.0;
  ellipsoid(h,ro,rd,vec3(side*.72,.26,max(.6,subjectZ*.42)),vec3(.22,.35,.22),vec3(.14,.33,.13),0.0);
 }
 // Background architecture / landscape and bright bokeh targets.
 for(int i=0;i<7;i++){
  float k=float(i)-3.0,spacing=max(1.3,backgroundZ*.075);
  float z=backgroundZ+float(i%3)*spacing*.4;
  float height=1.4+float((i*7)%5)*.45;
  vec3 center=vec3(k*spacing,height*.5,z);
  if(sceneType==2){
   ellipsoid(h,ro,rd,center+vec3(0,height*.3,0),vec3(spacing*.45,height*.8,spacing*.45),vec3(.11,.26,.16),0.0);
   boxHit(h,ro,rd,center-vec3(0,height*.15,0),vec3(.1,height*.35,.1),vec3(.23,.13,.06));
  }else{
   boxHit(h,ro,rd,center,vec3(spacing*.35,height*.5,.7),mix(vec3(.12,.20,.28),vec3(.28,.34,.39),float(i%3)*.4));
  }
  float radius=max(.07,backgroundZ*.007);
  ellipsoid(h,ro,rd,vec3(k*spacing+spacing*.25,1.25+float(i%3)*.45,z-1.0),vec3(radius),i%2==0?vec3(1,.55,.15):vec3(.30,.73,1),1.0);
 }
 if(h.t>=1e4){
  if(sceneType==3)return vec3(.006,.012,.028);
  float v=clamp(rd.y*.8+.35,0.0,1.0);
  return mix(vec3(.68,.43,.27),vec3(.15,.36,.62),v);
 }
 float diffuse=max(0.0,dot(h.normal,SUN));
 float fog=1.0-exp(-h.t*(sceneType==3?.001:.006));
 vec3 lit=h.color*(sceneType==3?(.025+.08*diffuse):(.36+.64*diffuse));
 return mix(mix(lit,h.color,h.emission),vec3(.38,.45,.50),fog*.7);
}
vec3 encode(vec3 v){v=clamp(v,0.0,1.0);return mix(12.92*v,1.055*pow(v,vec3(1.0/2.4))-.055,step(vec3(.0031308),v));}
void main(){
 vec2 uv=gl_FragCoord.xy/resolution*2.0-1.0;
 vec3 forward=vec3(sin(yaw),0,cos(yaw)),right=vec3(cos(yaw),0,-sin(yaw)),up=vec3(0,1,0);
 vec3 eye=vec3(cameraX,cameraHeight,0);
 vec3 target=eye+focusDistance*(forward+right*uv.x*halfField.x*squeeze+up*uv.y*halfField.y);
 vec3 color=vec3(0);
 // Fixed low-discrepancy aperture/time samples; bounded cost and repeatable comparisons.
 for(int i=0;i<12;i++){
  if(i>=samples)break;
  float fi=float(i),n=float(samples);
  float r=samples==1?0.0:sqrt((fi+.5)/n)*apertureRadius;
  float angle=fi*2.39996323;
  if(blades>=3){float sector=2.0*PI/float(blades);float local=mod(angle+sector*.5,sector)-sector*.5;r*=cos(PI/float(blades))/cos(local);}
  vec3 origin=eye+r*(right*cos(angle)+up*sin(angle));
  float time=((fi+.5)/n-.5)*shutter;
  color+=trace(origin,normalize(target-origin),time);
 }
 outColor=vec4(encode(color/float(samples)),1.0);
}`;

export class SceneRenderer {
 constructor(width=720,height=420){
  this.canvas=document.createElement('canvas');this.canvas.width=width;this.canvas.height=height;
  const gl=this.canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true});
  if(!gl)throw new Error('WebGL2 is unavailable');
  this.gl=gl;
  const compile=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const log=gl.getShaderInfoLog(s);gl.deleteShader(s);throw new Error(log||'Shader compilation failed')}return s};
  const program=gl.createProgram(),vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment);
  gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)||'Shader link failed');
  this.program=program;this.vao=gl.createVertexArray();this.uniforms={};
  for(const name of ['resolution','halfField','apertureRadius','focusDistance','cameraX','cameraHeight','yaw','subjectZ','backgroundZ','speed','shutter','sceneType','samples','blades','squeeze'])this.uniforms[name]=gl.getUniformLocation(program,name);
 }
 render(settings,sensorWidth){
  const gl=this.gl;if(gl.isContextLost())throw new Error('WebGL context lost');
  const g=cameraGeometry({...settings,sensorWidth,width:this.canvas.width,height:this.canvas.height});
  gl.viewport(0,0,this.canvas.width,this.canvas.height);gl.useProgram(this.program);gl.bindVertexArray(this.vao);
  const u=this.uniforms, f=(k,v)=>gl.uniform1f(u[k],v);
  gl.uniform2f(u.resolution,this.canvas.width,this.canvas.height);gl.uniform2f(u.halfField,g.halfX,g.halfY);
  f('apertureRadius',g.apertureRadius);f('focusDistance',g.focus);f('cameraX',settings.cameraX);f('cameraHeight',settings.cameraHeight);f('yaw',settings.yaw*Math.PI/180);f('subjectZ',settings.subject);f('backgroundZ',settings.background);f('speed',settings.speed);f('shutter',1/settings.shutter);f('squeeze',settings.squeeze||1);
  gl.uniform1i(u.sceneType,({portrait:0,street:1,landscape:2,night:3})[settings.preset]??0);
  gl.uniform1i(u.blades,settings.blades||0);
  gl.uniform1i(u.samples,settings.quality==='draft'?1:settings.quality==='high'?12:6);
  gl.drawArrays(gl.TRIANGLES,0,3);
  if(gl.getError()!==gl.NO_ERROR)throw new Error('WebGL rendering failed');
  return this.canvas;
 }
}
