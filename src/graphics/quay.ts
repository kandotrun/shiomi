// World-space survey shared by the west terminal, its spray emitters and the
// near-field wave solver. The pier collapsed before the road, at its joints.
export type PierSection = readonly [x: number, z: number, width: number, depth: number]
export type RoundPile = readonly [x: number, z: number, radius: number]
export const cutwater = {
  start: [0, 3.633, 13.72, 7.266],
  turn: [-0.943, 15.316, 4.83, 4.038],
  dock: [1.375, 31.551, 15.65, 14.202],
  building: [2.14, 32.777, 8.6, 5.25],
  floor: 0.19,
  roof: 3.63,
  water: -0.968
} as const
export const islands: readonly PierSection[] = [cutwater.start, cutwater.turn, cutwater.dock]
// Bare, cracked remains of the wooden trestle, in pairs either side of each bay.
export const wharfPoles: readonly RoundPile[] = [
  [-1.638, 10.282, 0.214],
  [1.638, 10.282, 0.214],
  [-3.012, 12.916, 0.183],
  [1.943, 13.813, 0.16],
  [-3.671, 16.673, 0.181],
  [1.878, 16.673, 0.189],
  [-2.018, 20.242, 0.169],
  [1.728, 20.242, 0.194],
  [-3.659, 23.977, 0.217],
  [2.62, 24.063, 0.194],
  [7.116, 24.018, 0.172],
  [-6.731, 26.301, 0.192],
  [-6.743, 34.168, 0.187],
  [9.558, 29.123, 0.173],
  [9.551, 37.067, 0.179],
  [-7.532, 10.316, 0.236],
  [-8.672, 8.871, 0.21],
  [8.891, 12.424, 0.163]
]
// These retain spray even where the thin sheet of surf meets the concrete.
// Their centres are NOT physical obstacles. Sign of velocity selects the face.
const apronSpray: RoundPile[] = []
for (const [x, z, w, d] of islands)
  for (const side of [-1, 1]) {
    const nz = Math.ceil(d * 0.75),
      nx = Math.ceil(w * 0.71)
    for (let j = 0; j < nz; j++) apronSpray.push([x + w * 0.5 * side, z + ((j + 0.5) / nz - 0.5) * d, 0.164])
    for (let j = 0; j < nx; j++) apronSpray.push([x + ((j + 0.5) / nx - 0.5) * w, z + d * 0.5 * side, 0.174])
  }
const f = (x: number) => x.toFixed(5)
const p = (v: RoundPile) => 'vec3(' + v.map(f).join(',') + ')'
// Caissons under the signal bridge. They stay in the water pass even
// while the deck itself moves on the call line.
export const gantryFeet: readonly RoundPile[] = [
  [5.985, 20.494, 0.405],
  [9.651, 20.494, 0.405],
  [4.63, 13.682, 0.314],
  [8.716, 13.682, 0.314],
  [4.63, 17.066, 0.314],
  [8.716, 17.066, 0.314]
]
export const westSpray = [...wharfPoles, ...gantryFeet, ...apronSpray]
export const quayUniforms = `
uniform bool waiting;
uniform vec4 overwash; // sea level, x, z, immersed radius
const vec2 waitingCentre=vec2(${f(cutwater.building[0])},${f(cutwater.building[1])});
const vec2 waitingHull=vec2(${f(cutwater.building[2] / 2)},${f(cutwater.building[3] / 2)});
const int hinges=${wharfPoles.length + gantryFeet.length};
const int wharfJets=${westSpray.length};
const vec3 fenders[wharfJets]=vec3[wharfJets](${westSpray.map(p).join(',')});
`
export const quayDistance = `
vec3 terminalDistance(vec2 p){
 vec3 nearSide=vec3(1e3,0.,1.);
 vec3 h;
 ${islands.map(([x, z, w, d]) => 'h=boxWake(p-vec2(' + f(x) + ',' + f(z) + '),vec2(' + f(w / 2) + ',' + f(d / 2) + '));if(h.x<nearSide.x)nearSide=h;').join('\n ')}
 for(int j=0;j<hinges;j++){
  vec3 col=fenders[j];
  vec2 v=p-col.xy;
  float d=length(v);
  if(d-col.z<nearSide.x)nearSide=vec3(d-col.z,v/max(d,.001));
 }
 return nearSide;
}
// Once the apron is overtopped the building is the new obstacle. Use
// distance to the actual wall on *both* sides, with opposing normals.
vec3 wallWake(vec2 p){
 vec2 local=p-waitingCentre;
 vec2 r=abs(local)-waitingHull;
 float sd=min(max(r.x,r.y),0.)+length(max(r,vec2(0.)));
 vec2 axis=sign(local)*(r.x>r.y?vec2(1.,.0):vec2(.0,1.));
 if(r.x>0.&&r.y>0.)axis=sign(local)*normalize(r);
 vec3 front=vec3(abs(sd),sd<0.?-axis:axis);
 if(p.x>3.0&&p.y<24.2){
  for(int j=${wharfPoles.length};j<hinges;j++){
    vec3 c=fenders[j];vec2 v=p-c.xy;
    float z=length(v);
    float s=z-c.z*mix(1.,.49,smoothstep(.6,1.5,overwash.x));
    if(s<front.x)front=vec3(s,v/max(.001,z));
  }
 }
 vec2 d=p-overwash.yz;
 float w=length(d);
 if(overwash.w>.004&&w-overwash.w<front.x)front=vec3(w-overwash.w,d/max(.001,w));
 return front;
}`
const [x, z, w, d] = cutwater.building
const reach = 0.137
export const roomRain = `
 if(waiting){
  vec2 local=t.xz*signZ-vec2(${f(x)},${f(z)});
  vec2 delta=abs(local)-vec2(${f(w / 2 + reach)},${f(d / 2 + reach)});
  if(max(delta.x,delta.y)<.0 && t.y<${f(cutwater.roof + cutwater.floor)}) wet=.0;
  if(abs(local.x-3.057)<1.17&&local.y<=-2.6&&local.y>-3.504&&t.y<2.793) wet=.0;
  if(zz<3.916&&abs(t.x)<6.874&&t.y<3.167)wet=.0;
 }`
