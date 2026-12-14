// Centrelines in the 60 m sea patch. The breakwater, collision model and
// spray emitters must agree even while the telephone reels are submerged.
type Foot = readonly [x: number, z: number, r: number]
export const choirWater = -1.176
export const spools = [
  [-0.591, -0.324, 8.301, ''],
  [0.991, -0.129, 12.644, ''],
  [1.455, 0.094, 22.844, 'linked'],
  [-0.344, 0.147, 27.043, '!linked'],
  [-1.867, 0.196, 31.17, 'linked'],
  [-0.571, 0.499, 40.418, '']
] as const
export const pylons: readonly Foot[] = [
  [-2.479, 4.687, 0.229],
  [2.479, 4.687, 0.229],
  [-3.833, 9.957, 0.259],
  [4.173, 11.916, 0.252],
  [0.467, 16.439, 0.186],
  [3.694, 16.439, 0.186],
  [0.467, 19.173, 0.186],
  [3.694, 19.173, 0.186],
  [5.615, 21.797, 0.211],
  [-4.214, 24.171, 0.238],
  [3.688, 29.216, 0.249],
  [-5.718, 31.736, 0.235],
  [-3.737, 34.644, 0.192],
  [-0.359, 34.644, 0.192],
  [-3.737, 37.17, 0.192],
  [-0.359, 37.17, 0.192],
  [-2.468, 43.032, 0.443],
  [4.188, 43.032, 0.443],
  [-2.468, 49.277, 0.443],
  [4.188, 49.277, 0.443],
  [-8.94, 40.413, 0.428],
  [8.67, 38.844, 0.381]
]
const footprint = [...pylons, ...spools.map(([x, , z]) => [x, z, 0.282] as const)]
export const lineSea = `
uniform bool choir;
const int count46=${footprint.length};
const vec3 posts46[count46]=vec3[count46](${footprint.map((v) => 'vec3(' + v.map((n) => n.toFixed(4)).join(',') + ')').join(',')});
vec3 edge46(vec2 p){
 vec3 best=vec3(16.,1.,0.);
 for(int i=0;i<count46;i++){
   vec3 base=posts46[i];
   vec2 delta=p-base.xy;
   float d2=dot(delta,delta);
   if(d2<=(max(.0,best.x)+base.z)*(max(.0,best.x)+base.z)){
     float d=sqrt(d2);
     if(d-base.z<best.x)best=vec3(d-base.z,delta/max(.001,d));
   }
 }
 return best;
}
`
