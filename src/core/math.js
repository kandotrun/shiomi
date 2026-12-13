import {mat4,vec3,quat} from 'gl-matrix'
export {mat4,vec3,quat}
export const PI=Math.PI,TAU=PI*2,half=PI/2,{sin,cos,hypot,min,max,abs,sqrt,atan2,round,floor,ceil,pow}=Math
export const clamp=(x,lo=0,hi=1)=>min(hi,max(lo,x)),mix=(a,b,t)=>a+(b-a)*t
export const smooth=(l,h,x)=>{let t=clamp((x-l)/(h-l));return t*t*(3-2*t)}
export const length=a=>hypot(a[0],a[1],a[2]),dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
export const mul=(a,v)=>[a[0]*v,a[1]*v,a[2]*v],mad=(a,b,t)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t]
export const norm=a=>mul(a,1/(length(a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export const blend=(a,b,t)=>a.map((n,i)=>mix(n,b[i],t))
export function rand(seed=13){return (l=0,h=1)=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return l+(h-l)*seed/4294967296}}
export const mat=()=>mat4.create()
export const pose=(p,ry=0,rx=0,rz=0,size=1,m=mat())=>{
 if(p)mat4.translate(m,m,p)
 if(ry)mat4.rotateY(m,m,ry)
 if(rx)mat4.rotateX(m,m,rx)
 if(rz)mat4.rotateZ(m,m,rz)
 if(size!==1)mat4.scale(m,m,typeof size=='number'?[size,size,size]:size)
 return m
}
export const pt=(m,a,b,c)=>[m[0]*a+m[4]*b+m[8]*c+m[12],m[1]*a+m[5]*b+m[9]*c+m[13],m[2]*a+m[6]*b+m[10]*c+m[14]]
export const dir=(m,a,b,c)=>[m[0]*a+m[4]*b+m[8]*c,m[1]*a+m[5]*b+m[9]*c,m[2]*a+m[6]*b+m[10]*c]
export const angleDiff=(a,b)=>atan2(sin(a-b),cos(a-b))
export const lookDir=(y,p=0)=>[-sin(y)*cos(p),sin(p),-cos(y)*cos(p)]
export const lookAt=(a,b)=>[atan2(a[0]-b[0],a[2]-b[2]),atan2(b[1]-a[1],hypot(b[0]-a[0],b[2]-a[2]))]
export const rgb=(c)=>Array.isArray(c)?c:[(c>>16)/255,((c>>8)&255)/255,(c&255)/255]
export const linear=c=>rgb(c).map(v=>v*v)
export const zero=[0,0,0],X=[1,0,0],Y=[0,1,0],Z=[0,0,1]
