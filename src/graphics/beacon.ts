// Photometric frame of the two back-to-back bull's eyes. The spindle,
// the illuminated faces, distant haze and camera all share this phase.
// A full rotation takes fourteen and a half seconds. A flash every half turn.
export const period = 14.5
export const beaconCenter = [0, 22, 27] as const
export function spindle(t: number) {
  return ((t % period) * ((Math.PI * 2) / period) + 0.13213) % (Math.PI * 2)
}
export function shaftLight(t: number): [number, number, number] {
  const a = spindle(t)
  return [Math.sin(a), Math.cos(a), 1]
}
export const beacon = String.raw`
uniform vec3 optics;
const vec3 beamOrigin=vec3(0.,22.,27.);
// The dome and the end of the geometric ocean use the same extinction
// colour. Its bearing is locked to the last light behind the headland.
vec3 channelMist(vec3 dir) {
 float warm=pow(clamp(dot(dir,normalize(vec3(.862,.057,.577))),0.,1.),6.41);
 return vec3(.037,.071,.103)+vec3(.161,.060,.024)*warm;
}
const vec3 halide=vec3(.895,1.064,1.098);
vec3 lanternSpace(vec3 q){
 return vec3(dot(q.xz,vec2(optics.y,-optics.x)),q.y,dot(q.xz,optics.xy));
}
// The radius varies along the beam. Clip the view ray against a
// rectangular frustum first, so the quadrature covers a narrow shaft
// even at a grazing angle. A front rail terminates the integral at D.
bool cropShaft(float c,float d,inout vec2 span){
 if(abs(d)<.00001)return c>=0.;
 float q=-c/d;
 if(d>0.)span.x=max(span.x,q);else span.y=min(span.y,q);
 return span.x<span.y;
}
vec3 aerialLamp(vec3 o,vec3 v,float D,float t){
 vec3 x=lanternSpace(o-beamOrigin);
 vec3 u=lanternSpace(v);
 float sum=0.;
 vec2 weather=vec2(.291,-.438)*t;
 for(int signIndex=0;signIndex<2;++signIndex){
  float side=signIndex==0?1.:-1.;
  vec3 r=x*vec3(1.,1.,side);
  vec3 s=u*vec3(1.,1.,side);
  // A gentle depression keeps the beam below the horizon.
  r.y+=.018*r.z;s.y+=.018*s.z;
  vec2 gate=vec2(.017,min(D,132.));
  if(!cropShaft(r.z-1.04,s.z,gate)||!cropShaft(108.-r.z,-s.z,gate))continue;
  if(!cropShaft(.705+.074*r.z-r.x,.074*s.z-s.x,gate)||!cropShaft(.705+.074*r.z+r.x,.074*s.z+s.x,gate))continue;
  if(!cropShaft(.687+.042*r.z-r.y,.042*s.z-s.y,gate)||!cropShaft(.687+.042*r.z+r.y,.042*s.z+s.y,gate))continue;
  float stepL=(gate.y-gate.x)/6.;
  float facing=.201+.251*(1.+abs(s.z))+.971*pow(max(0.,-s.z),8.);
  for(int j=0;j<6;j++){
   float d=gate.x+stepL*(float(j)+.5);
   vec3 p=r+s*d;
   vec2 uv=p.xy/(vec2(.703,.685)+p.z*vec2(.074,.042));
   float R=dot(uv,uv);
   float roll=(1.-smoothstep(.246,.958,R))*.634+.366*exp(-10.*R);
   float fade=(1.-smoothstep(57.,108.,p.z))*smoothstep(1.03,1.653,p.z);
   // One narrow shadow crosses the rotation where the lamp-house has a post.
   float angle=atan(optics.x,optics.y)+.217*uv.x/(1.+.023*p.z);
   float cuts=1.-.413*smoothstep(.873,.996,cos(12.*angle));
   vec3 loc=o+v*d;
   float mist=.64+.766*noise(loc.xz*.286+loc.y*.411-weather);
   float scatter=exp(-.021*d)/(1.+.034*p.z+.0031*p.z*p.z);
   sum+=stepL*roll*cuts*mist*fade*scatter*facing;
  }
 }
 return halide*(.23*sum/(1.+.117*sum));
}
vec3 lightReceiver(vec3 x,vec3 normal,vec3 eyeDir,float rough){
 vec3 r=x-beamOrigin;
 vec3 k=lanternSpace(r);
 float z=abs(k.z);
 vec2 e=(k.xy+vec2(0.,z*.018))/(vec2(.703,.685)+z*vec2(.074,.042));
 float window=(1.-smoothstep(.286,1.04,dot(e,e)))*smoothstep(.921,1.485,z);
 vec3 dir=normalize(r);
 float h=max(0.,dot(normal,-dir));
 float b=max(0.,dot(reflect(dir,normal),eyeDir));
 float wet=pow(b,18.+74.*(1.-rough));
 return halide*(window*(.18+1.132*h+2.374*wet)/(1.+.018*z*z));
}
`
