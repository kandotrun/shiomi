// Local x,z, waterline radius, exposed height. Used by the draw mesh,
// breaker boundary, spray seeds and the high-resolution pickup test.
export const shoals = [
  [0, 27, 5.76, 3.88],
  [-3.92, 24.8, 1.784, 2.79],
  [2.11, 21.595, 1.748, 2.407],
  [-3.371, 31.413, 1.261, 1.416],
  [4.342, 29.267, 1.793, 2.982],
  [11.764, 12.553, 3.964, 3.13],
  [15.513, 15.622, 1.913, 1.299],
  [32.177, 21.283, 5.723, 7.639],
  [29.863, 25.781, 2.337, 2.139],
  [54.023, 23.226, 9.573, 8.374],
  [49.478, 28.846, 3.611, 5.157],
  [37.713, 6.141, 3.143, 4.987],
  [51.061, 6.198, 5.636, 4.377],
  [16.294, 3.629, 2.083, 1.223],
  [-2.98, 13.017, 1.697, 1.466],
  [-0.184, 15.531, 2.688, 6.037],
  [-14.511, 27.786, 2.277, 1.011],
  [-21.364, 46.819, 7.412, 6.567],
  [-16.233, 43.697, 3.131, 2.321],
  [-3.983, 5.227, 3.091, 5.461],
  [2.874, 5.601, 3.089, 4.061]
] as const
export const gridFrame = [14, 47, 114] as const
export function shift(x: number, z: number) {
  return 0.296 * Math.sin(z * 1.514 + x * 0.887) + 0.156 * Math.sin(x * 3.172 - z * 1.949)
}
export const escarpment = String.raw`
const vec3 oceanFrame=vec3(${gridFrame.map((v) => v.toFixed(2)).join(',')});
const int rocks=${shoals.length};
const vec3 skerries[rocks]=vec3[rocks](${shoals
  .map(
    (p) =>
      'vec3(' +
      p
        .slice(0, 3)
        .map((k) => k.toFixed(4))
        .join(',') +
      ')'
  )
  .join(',')});
float grit(vec2 p){
 return .296*sin(p.y*1.514+p.x*.887)+.156*sin(p.x*3.172-p.y*1.949);
}
vec3 tidepool(vec2 p){
 // White water forms on the harbour steps and the exposed rock, not
 // the entire lee side of the island. Keep the offshore side open.
 vec2 q0=abs(p-vec2(.0,2.673))-vec2(5.32,2.61);
 vec2 d0=sign(p-vec2(.0,2.673))*max(q0,vec2(0.));
 float r0=length(d0);
 vec3 nearest=vec3(r0,d0/max(.001,r0));
 // Only the area within three metres of the rocks generates secondary waves.
 if(p.y>60.||p.x>70.||p.x< -32.)return nearest;
 for(int i=0;i<rocks;i++){
  vec3 rock=skerries[i];
  vec2 q=p-rock.xy;
  if(max(abs(q.x),abs(q.y))>rock.z+3.23)continue;
  float d=length(q);
  if(d-rock.z<nearest.x)nearest=vec3(d-rock.z,q/max(d,.001));
 }
 if(nearest.x<3.1&&r0>nearest.x)nearest.x-=grit(p);
 return nearest;
}
`
