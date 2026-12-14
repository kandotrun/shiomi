// Radiance on a line of sight just above the distant fishing village.
// The water mesh, headlands and far pass meet in the same strip of mist.
export const townLight = `
vec3 seaAir(vec3 ray){
 vec2 heading=ray.xz*inversesqrt(max(1e-6,dot(ray.xz,ray.xz)));
 float facing=max(.0,dot(heading,vec2(.24159,.97040)));
 float gold=pow(facing,6.);
 float disc=pow(facing,61.);
 vec3 grey=mix(vec3(.098,.097,.153),vec3(.191,.184,.261),.5+.5*heading.y);
 vec3 fog=grey+vec3(.332,.119,.035)*gold+vec3(.443,.274,.134)*disc;
 return fog*(.76+.24*smoothstep(-.21,.024,ray.y));
}
`
