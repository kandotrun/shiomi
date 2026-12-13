// Tide-pool survey. The geometry, the run controller and the capillary
// wave shader all consume these measurements in metres.
export type Pad = readonly [x: number, z: number, w: number, d: number, top: number]
export const waterline = -0.397
export const stones00 = [
  [0, 3.114, 12.71, 6.228, 0],
  [0, 9.476, 3.16, 3.625, 0.194],
  [0, 14.454, 3.23, 3.731, 0.402],
  [0, 19.929, 6.728, 4.706, 0.619],
  [1.35, 25.43, 2.789, 3.964, 0.116],
  [0.035, 34.873, 15.71, 11.434, 0.094]
] as const satisfies readonly Pad[]
export const posts00 = [
  [-5.327, 5.683, 6.57],
  [-5.327, 13.491, 5.19],
  [-5.327, 23.531, 5.813],
  [-5.327, 29.866, 7.21],
  [4.754, 6.189, 4.767],
  [4.754, 19.374, 4.393],
  [4.754, 28.568, 6.15],
  [4.754, 38.744, 6.465]
] as const
export const tenements00 = [
  [-11.853, 5.861, 6.427, 6.362, 2.046],
  [-12.577, 14.052, 7.781, 6.383, 0.943],
  [-11.782, 22.641, 7.379, 5.916, 1.121],
  [-14.229, 33.446, 9.519, 7.766, 1.787],
  [10.766, 5.606, 6.453, 5.691, 1.512],
  [11.364, 14.221, 7.231, 7.462, 1.253],
  [11.576, 23.244, 7.641, 6.255, 1.425],
  [13.541, 33.226, 8.669, 7.328, 1.914]
] as const satisfies readonly Pad[]
import { phaseTravel } from '../play/phase.js'
export const eavePhase = ['', 'wash00 linked', 'wash00 linked', '', 'peg00 !linked', ''] as const
export const dropDistance00 = 2.906
export function streetHeight(flags: Record<string, boolean>, open: number) {
  const rise = (i: number) =>
    stones00[i][4] - waterline - (eavePhase[i] ? dropDistance00 * (1 - phaseTravel(eavePhase[i], flags, open)) : 0)
  return [rise(1), rise(2), rise(3), rise(4)] as const
}
const homes = [stones00[0], stones00[5], ...tenements00]
const roofs = stones00.slice(1, 5)
const f = (x: number) => x.toFixed(4)
// Tide runs up the steps and rattles the letterboxes. Dampen the fetch,
// reflect the swell at each stoop, and radiate one ring per dripping eave.
export const coveDistance = `
uniform vec4 raised;
const vec4 racks[4]=vec4[4](${roofs.map(([x, z, w, d]) => 'vec4(' + [x, z, w / 2 - 0.136, d / 2 - 0.139].map(f).join(',') + ')').join(',\n')});
vec3 streetEdge(vec2 p){
 vec3 last=vec3(99.,0.,0.);
 const vec4 houses[${homes.length}]=vec4[${homes.length}](
 ${homes.map(([x, z, w, d]) => 'vec4(' + [x, z, w / 2, d / 2].map(f).join(',') + ')').join(',\n')});
 for(int i=0;i<${homes.length};i++){
   vec4 h=houses[i];
   vec3 a=boxWake(p-h.xy,h.zw);
   if(a.x<last.x)last=a;
 }
 // Only four slender legs touch the water, not a full slab.
 for(int i=0;i<4;i++){
  vec4 rack=racks[i];
  vec2 local=p-rack.xy, d=abs(local)-rack.zw;
  float len=length(d);
  if(raised[i]>-0.081&&len-.084<last.x)last=vec3(max(.0,len-.084),sign(local)*d/max(.001,len));
 }
 const vec2 poles[${posts00.length}]=vec2[${posts00.length}](
 ${posts00.map(([x, z]) => 'vec2(' + [x, z].map(f).join(',') + ')').join(',\n')});
 for(int i=0;i<${posts00.length};i++){
   vec2 d=p-poles[i];
   float len=length(d);
   if(len-.168<last.x)last=vec3(max(0.,len-.168),d/max(.005,len));
 }
 return last;
}
void streetRipples(inout Swell s,vec2 p,float clock){
 for(int i=0;i<4;i++){
  float height=raised[i],drive=1.-smoothstep(.052,.39,abs(height));
  if(drive>.001){
    vec4 rack=racks[i];
    vec2 d=p-rack.xy;
    vec2 off=abs(d)-rack.zw-vec2(.136,.139);
    vec2 grad=max(off,vec2(0.))*sign(d);
    float z=length(grad);
    float phase=16.*z-2.16*height;
    float amp=.059*drive*exp(-2.65*z);
    vec2 ripple=(16.*cos(phase)-2.65*sin(phase))*amp*grad/max(.001,z);
    s.move.y+=amp*sin(phase);
    s.dx.y+=ripple.x;s.dz.y+=ripple.y;
  }
 }
 // Two staggered rows of rainwater chains, phase-locked in world space.
 vec2 sector=vec2(7.3,8.5);
 vec2 site=vec2(7.22*sign(p.x),floor((p.y-.62)/sector.y+.5)*sector.y+.62);
 float seed=sin(site.y*41.11+site.x*1.73);
 site+=vec2(.216,.392)*seed;
 vec2 d=p-site;
 float radius=max(length(d),.001);
 float life=fract(clock*(.52+.12*seed)+seed*17.91);
 float phase=(radius-life*1.691)*31.;
 float amp=.0127*exp(-phase*phase*.0097)*(1.-life)*smoothstep(.0,.07,life);
 vec2 grad=amp*31.*(cos(phase)-sin(phase)*phase*.0194)*(d/radius);
 s.move.y+=amp*sin(phase);
 s.dx.y+=grad.x;
 s.dz.y+=grad.y;
}
`
