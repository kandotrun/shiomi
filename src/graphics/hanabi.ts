// Chidori harbour. The flare, shell, spent stars and report all share
// this cue sheet. The time of a cue is the rupture of the shell.
export const cycle = 22.59
export const shells = [
  [0.041, -27, 16, 23, 9.17, 1],
  [1.274, -6.8, 15.16, 51, 8.438, 0],
  [1.961, 7.106, 12.69, 48, 5.911, 2],
  [3.719, 27, 20, 32, 7.693, 0],
  [5.365, -29, 15.49, 34, 7.571, 1],
  [7.42, 4.48, 16.56, 52, 9.024, 0],
  [8.015, -8.271, 15.35, 48, 6.143, 3],
  [9.641, -31, 19.231, 22, 10.612, 2],
  [11.113, 23.571, 17.136, 18.19, 7.334, 2],
  [12.558, -19, 17.49, 47.329, 8.145, 3],
  [12.783, 16.481, 14.341, 47.117, 6.062, 1],
  [14.058, 29.6, 14.126, 28.451, 6.57, 0],
  [15.082, -28.083, 15.224, 27.381, 8.913, 0],
  [16.518, 2.21, 14.83, 52.794, 10.426, 3],
  [17.394, -26.721, 13.038, 12.365, 6.143, 3],
  [19.32, -31.84, 17.019, 28.531, 9.629, 0],
  [19.811, 27.137, 18.789, 32.271, 7.891, 1],
  [20.663, 1.16, 13.74, 51.196, 7.257, 2]
] as const
export const sparks = 209
export const flareVS = `#version 300 es
precision highp float;
precision highp int;
uniform mat4 vp;
uniform float side;
uniform vec2 scale;
uniform vec3 pivot;
uniform vec3 clock;
out vec3 color;
out vec2 centre;
out float mist;
float one(uint x){
 x^=x>>16;x*=2246822519u;x^=x>>13;x*=3266489917u;x^=x>>16;
 return float(x>>8)*(1./16777216.);
}
vec3 path(float t,vec3 dir){
 // Strong drag high in the air, followed by a slow loss of lift.
 return pivot + dir * (1.-exp(-1.93*t))*clock.y+vec3(.317*t*t,-.796*t*t,.043*t);
}
void main(){
 int n=gl_InstanceID;
 int v=gl_VertexID;
 vec2 xy=vec2(v==1||v==2||v==4?1.:-1.,v==0||v==1||v==3?1.:-1.);
 float t=clock.x;
 uint h=uint(n)*19181u+uint(abs(pivot.x)*547.);
 float c=one(h+7u),s=one(h+151u),d=one(h+11u);
 vec3 p,q;
 float r=1.;
 mist=.0;
 float alpha=1.;
 vec3 base=clock.z<.5?vec3(1.,.542,.159):clock.z<1.5?vec3(1.,.165,.074):clock.z<2.5?vec3(.294,.869,.899):vec3(1.,.326,.613);
 if(n==0){
  // The climbing tail.
  float k=clamp(1.+t*.913,0.,1.);
  p=vec3(pivot.x+.061*sin(31.*t),.8+(pivot.y-.8)*k*(1.53-.53*k),pivot.z);
  q=p-vec3(.013,1.622-.993*k,.0);
  alpha=(1.-smoothstep(-.04,.058,t))*.994;r=1.341;base=vec3(1.,.576,.185);
 }else if(n<=7){
  // A plume blown west, progressively tinted by the stars.
  p=pivot+vec3(s-.5,c-.5,d-.5)*clock.y*(.26+.43*t)+vec3(.369*t*t,-.316*t*t,0.);
  q=p;
  alpha=.034*exp(-1.493*t);
  mist=1.; r=clock.y*(.067+.19*t);
  if(n==1){r=clock.y*.384;alpha=.741*exp(-13.67*t);}
 }else{
  float k=float(n-8)/201.;
  float angle=2.39996323*float(n)+d*.13+clock.z*.894;
  float y=k*2.-1.;
  vec2 h2=vec2(cos(angle),sin(angle))*sqrt(max(0.,1.-y*y));
  vec3 dir=vec3(h2.x,y,h2.y)*(.837+c*.273);
  if(n%7==0) {dir*=.591;base=vec3(1.,.771,.314);}
  float age=max(0.,t-.047*s);
  p=path(age,dir);
  q=path(max(0.,age-.126-.14*s),dir);
  float shimmer=.734+.266*sin(19.12*t+89.*s);
  alpha=(1.-smoothstep(.37+d*.737,1.063+1.713*c,t))*(.681+.68*c)*shimmer;
  alpha*=smoothstep(.0,.131,t);
  base=mix(base,vec3(1.,.829,.643),exp(-1.777*t)*.812);
  r=.741+d*.723;
 }
 if((n>0&&t<0.)||alpha<.0008){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec3 flip=vec3(side,1.,side);
 vec4 A=vp*vec4(p*flip,1.),B=vp*vec4(q*flip,1.);
 if(min(A.w,B.w)<.1){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec2 line=(A.xy/A.w-B.xy/B.w)*scale;
 vec2 axis=normalize(line+vec2(.000021,.00017));
 float width=mist>.5?scale.y*r/A.w:r*max(.775,scale.y*.00162)*min(1.798,36./A.w);
 vec2 expand=(axis*xy.x+vec2(axis.y,-axis.x)*xy.y)*width;
 vec4 clip=xy.x>0.?A:B;
 clip.xy+=expand*clip.w/scale;
 clip.z=min(clip.z,clip.w*.999989);
 gl_Position=clip;
 centre=xy;
 color=base*alpha;
}
`
export const flareFS = `#version 300 es
precision highp float;
in vec2 centre;
in vec3 color;
in float mist;
out vec4 fragment;
void main(){
 float tr=clamp(centre.x*.5+.5,0.,1.);
 float k=mix((1.-smoothstep(.22,.951,abs(centre.y)))*smoothstep(.0,.66,tr)*(1.-smoothstep(.82,1.,tr))*1.75,
   pow(max(.0,1.-dot(centre,centre)),2.89),mist);
 fragment=vec4(k*color,0.);
}
`
