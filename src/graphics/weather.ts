import { roomRain } from './quay.ts'
import { townLight } from './townLight.ts'
import { beacon } from './beacon.ts'
// Sky is sampled along the same rays in the main view and the planar
// reflection. Distant water is a world-plane intersection, independent of
// the platform the camera is on. xyzw = heading, twilight, altitude, ocean.
export const farVS = `#version 300 es
out vec2 point;
void main(){
 point=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;
 gl_Position=vec4(point,1.,1.);
}`
export const farFS = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform mat4 inv;
uniform vec3 pos;
uniform vec4 dome;
uniform float turn,tick,flash,wind;
uniform sampler2D atlas;
in vec2 point;
out vec4 frag;
const float PI=3.14159265;
float hash(vec2 v){vec3 p=fract(v.xyx*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec2 p){
 vec2 q=floor(p),a=fract(p);a=a*a*(3.-2.*a);
 return mix(mix(hash(q),hash(q+vec2(1,0)),a.x),mix(hash(q+vec2(0,1)),hash(q+1.),a.x),a.y);
}
${beacon}
${townLight}
// Marching the cloud volume at full resolution is unnecessary at
// sea level. The offline integrator stores angular radiance after
// extinction. The sun, wet reflections and small drift remain live.
vec3 firstLight(vec3 v){
 vec3 sun=normalize(vec3(sin(dome.x),.119,cos(dome.x)));
 float elevation=max(v.y,0.);
 float r=length(v-sun);
 vec3 ray=v;
 vec2 advection=vec2(.048*sin(.0173*tick),.023*sin(.023*tick+.71));
 ray.xz-=elevation*advection;
 ray=normalize(ray);
 vec2 st=vec2((atan(ray.x,ray.z)-dome.x)/(2.*PI)+.5,1.-asin(clamp(ray.y,.0,1.))*2./PI);
 // Keep dFdx/dFdy finite on the seam. The sky texture repeats in azimuth.
 vec2 dx=dFdx(st),dy=dFdy(st);
 dx.x-=round(dx.x);dy.x-=round(dy.x);
 vec3 rgb=textureGrad(atlas,st,dx,dy).rgb;
 vec3 c=4.*rgb*rgb*rgb;
 float haze=exp(-elevation*5.461);
 float warm=smoothstep(.57,1.937,c.r);
 c*=mix(vec3(.844,.783,.833),vec3(.948,.883,.861),haze);
 c+=.013*vec3(.96,.541,.37)*haze;
 float edge=clamp(fwidth(r),.00041,.0055);
 float disc=1.-smoothstep(.00697-edge,.00697+edge,r);
 c+=vec3(19.31,11.164,5.241)*warm*disc;
 c+=vec3(1.367,.482,.197)*warm*exp(-44.8*r);
 return c+flash*vec3(.91,.92,1.267)*(.11+.482*c.g);
}
vec3 dusk(vec3 v){
 if(dome.w>2.5)return firstLight(v);
 float bearing=atan(v.x,v.z)-dome.x;
 float night=dome.y;
 float y=asin(clamp(v.y,-1.,1.));
 float u=bearing/(PI*2.)+.5;
 vec2 uv=vec2(fract(u),.824-y*.613);
 float q=uv.x;
 float central=1.-smoothstep(.15,.264,abs(q-.5));
 float t=sin(tick*.032)*.009*sin(3.*y);
 vec2 primary=vec2(.449+(q-.5)*1.667-t,uv.y);
 vec2 back=vec2(.86-abs(q-.5)*1.461+t,.014+uv.y*.979);
 // Fold the storm clouds into the lee. Keep only one sunset.
 float f=abs(fract(back.x+.187)*2.-1.);
 back.x=.686+.298*f;
 vec3 faraway=texture(atlas,back).rgb;
 vec3 day=mix(faraway*vec3(.62,.81,.972),texture(atlas,primary).rgb,central);
 float fall=smoothstep(-.08,1.53,y);
 vec3 top=mix(vec3(.05,.133,.203),vec3(.31,.33,.37),central*.55);
 day=mix(day,top,smoothstep(.84,1.28,y));
 float cloud=dot(day,vec3(.241,.686,.073));
 vec3 color=day*day*(1.091+central*.441);
 color+=vec3(1.,.42,.091)*pow(cloud,8.)*central*1.814;
 float d=dot(v,normalize(vec3(sin(dome.x),.20,cos(dome.x))));
 vec3 nightSky=vec3(.143,.317,.57)*(.017+.101*cloud*cloud);
 nightSky+=vec3(.272,.476,.617)*pow(max(0.,d),42.)*.137;
 color=mix(color,nightSky,night);
 if(night>.71){
  // Storm front. The last light sits low enough to backlight the skyline.
  float air=1.-smoothstep(.01,.49,y);
  vec2 cloudUV=v.xz/max(.127,.092+y*.81)*.341;
  vec2 w=vec2(tick*.013,-tick*.006);
  float vapor=noise(cloudUV-w)*.549+.294*noise(2.38*cloudUV-1.6*w+9.)+.109*noise(4.77*cloudUV-2.3*w);
  float shafts=pow(max(0.,dot(v,normalize(vec3(.816,.152,.53)))),6.);
  float band=exp(-abs(y-.047)*7.6);
  vec3 fuel=vec3(.284,.126,.058)*shafts*band*(.432+.831*vapor);
  vec3 blue=vec3(.011,.032,.055)*pow(.223+.971*cloud+vapor,1.6)*mix(.67,1.24,air);
  float shelf=smoothstep(.298,.67,vapor+.28*y);
  color=mix(color*vec3(.832,.752,.681),blue,.213+.581*shelf);
  color+=fuel+vec3(.029,.055,.062)*band*(.478+.613*vapor);
 }
 if(dome.w>1.5){
  // The last cold light of night over Chidori. A break in the clouds
  // warms the eastern bank; above it the cirrus is still in shadow.
  float skyY=max(y,.0);
  float glow=pow(max(dot(normalize(vec3(sin(dome.x),.057,cos(dome.x))),v),0.),8.);
  float haze=exp(-skyY*2.821);
  vec2 st=v.xz/(.228+abs(v.y));
  vec2 drift=vec2(tick*.0013,-tick*.0007);
  float wisps=noise(st*vec2(1.77,3.419)-drift)*.57;
  wisps+=noise(st*vec2(4.67,9.96)-drift*2.+5.)*.28;
  wisps+=noise(st*vec2(16.014,38.711)-drift*3.12)*.15;
  vec3 elevation=mix(vec3(.003,.007,.019),vec3(.043,.105,.195),haze);
  float band=exp(-abs(y-.074)*8.46);
  vec3 pearl=vec3(.045,.067,.089)*haze+glow*band*vec3(.391,.194,.157);
  float bank=smoothstep(.316,.854,.332*cloud+wisps*.863+sin(5.*y)*.043);
  vec3 slate=elevation*vec3(.54,.47,.53)+vec3(.041,.06,.085)*pow(bank,6.);
  color=mix(elevation+pearl,slate,.938*bank)+.022*pow(cloud,3.)*glow;
  float stars=hash(floor(v.xz*427.));
  float spot=length(fract(v.xz*427.)-.5);
  color+=vec3(.442,.615,.688)*smoothstep(.9984,1.,stars)*(1.-smoothstep(.011,.31,spot))*smoothstep(.173,.615,y)*(1.-bank);
 }
 color+=flash*vec3(.89,.94,1.265)*(.17+.865*cloud*cloud);
 return color;
}
void main(){
 vec4 x=inv*vec4(point,.584,1.);
 vec3 view=normalize(x.xyz/x.w-pos);
 view.xz*=turn;
 vec3 c=dusk(view);
 if(view.y<-.00006&&dome.w>.5&&dome.w<2.5&&dome.z<pos.y){
  float r=(dome.z-pos.y)/view.y;
  vec2 s=pos.xz*turn+view.xz*r;
  float t=tick*.72;
  vec2 a=s*vec2(.031,.611);
  float f=noise(a-.11*t)+.467*noise(a*2.43+t*.13)+.251*noise(a*5.51-t*.24);
  float decay=1.-smoothstep(49.,322.,r);
  vec3 l=view;
  l.y=(-view.y)*(.58+.461*f);
  vec3 refl=dusk(normalize(l));
  float eff=pow(1.+view.y,4.)*.581;
  float flag=smoothstep(.391,.813,f);
  vec3 pool=mix(vec3(.028,.079,.084),vec3(.012,.021,.052),dome.y);
  vec3 water=mix(pool,refl,.086+.39*decay*flag+eff);
  c=mix(c,water,.33+decay*.67);
 }
 if(dome.w>2.5){
  // The water under the hills tends to this colour at the far clip.
  c=mix(seaAir(view),c,smoothstep(.0,.098,view.y));
 }
 if(optics.z>.5){
  float farClip=view.y<-.00006&&dome.z<pos.y?(dome.z-pos.y)/view.y:240.;
  // The curved band keeps the lee of the cloud bank visible above water.
  float range=smoothstep(-.028,.117,view.y);
  c=mix(channelMist(view),c,.052+.948*range);
  c+=aerialLamp(pos*vec3(turn,1.,turn),view,farClip,tick);
 }
 frag=vec4(c,1.);
}`
export const rainVS = `#version 300 es
precision highp float;
uniform mat4 vp;
uniform vec3 eye;
uniform bool waiting;
uniform vec4 climate;
uniform vec2 wind;
uniform vec3 right;
uniform float clock,signZ,glare;
out vec2 coord;
out float alpha;
float h(float a){return fract(sin(a*.0191+22.391)*1537.931);}
void main(){
 float j=float(gl_InstanceID);
 float factor=h(.378+j*2.148);
 float extent=mix(11.,31.,factor);
 float cycle=mod(clock,673.5);
 float pinned=climate.w;
 float y=mod(34.+h(.376+j*.81)*19.-cycle*(8.02+factor*2.579),19.)+floor(eye.y/6.)*6.-4.17;
 vec2 drift=wind*cycle;
 vec2 p=vec2(h(.154+j*2.589),h(3.536+j*1.648));
 p=mod(p*extent+drift-eye.xz+extent*.5,extent)-extent*.5;
 vec3 t=vec3(p.x,y-eye.y,p.y)+eye;
 float zz=t.z*signZ;
 float wet=step(climate.x,zz)*step(zz,climate.y)*step(climate.z,t.y);
 ${roomRain}
 float d=length(t-eye);
 float fade=smoothstep(.831,2.36,d)*(1.-smoothstep(.361*extent,.49*extent,d));
 coord=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;
 vec3 tangent=vec3(wind.x,-8.32,wind.y);
 vec3 stretch=right*(.0026+.0017*d)*coord.x+tangent*(.009+.009*factor)*coord.y;
 gl_Position=vp*vec4(t+stretch,1.);
 alpha=wet*fade*(.06+.043*h(j*71.173))*(1.+glare*2.);
}`
export const rainFS = `#version 300 es
precision highp float;
in vec2 coord;
in float alpha;
out vec4 frag;
void main(){
 float p=dot(coord,coord);
 if(p>1.)discard;
 frag=vec4(vec3(.801,.917,1.)*(1.-p)*alpha,1.);
}`
