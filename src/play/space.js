import {surface} from './returnBelt.ts'
// Logical and rendered spaces use exactly the same placement. A call changes topology;
// crossing its threshold is ordinary continuous walking. Disconnecting never moves someone back.
import {abs,min,max,clamp,cos,sin,hypot,round,floor,ceil,TAU,PI,lookAt,lookDir,sub,norm,dot,dist,add,mul,mad,angleDiff,mix} from '../core/math.ts'
import {stage} from '../place/index.js'
export const radius=.184, farSide=p=>[-p[0],p[1],-p[2]],rot=(p,i)=>i?farSide(p):p
const maps=new Map()
export function layout(id){
 if(!maps.has(id)){
  let g=stage(id,true)
  g.buf=g.indices=null
  maps.set(id,g)
 }
 return maps.get(id)
}
const onRect=(f,x,z,r=.0)=>abs(x-f.x)<=f.w+r&&abs(z-f.z)<=f.d+r
export function hit(box,x,z,r){
 let dx=x-box.x,dz=z-box.z
 let a=box.c*dx-box.s*dz,b=box.s*dx+box.c*dz
 let A=abs(a)-box.w,B=abs(b)-box.d
 if(A>=r||B>=r)return false
 if(A>0&&B>0)return A*A+B*B<r*r
 return true
}
export function cast(box,eye,ray,limit){
 let dx=eye[0]-box.x,dz=eye[2]-box.z
 let tx=box.c*dx-box.s*dz,tz=box.s*dx+box.c*dz
 let a=box.c*ray[0]-box.s*ray[2],b=box.s*ray[0]+box.c*ray[2]
 let lo=0,hi=limit
 for(let [x,v,l,r] of [[tx,a,-box.w,box.w],[tz,b,-box.d,box.d],[eye[1],ray[1],box.y,box.h]]){
  if(abs(v)<1.e-7){if(x<l||x>r)return false;continue}
  let s=(l-x)/v,t=(r-x)/v
  lo=max(lo,min(s,t));hi=min(hi,max(s,t));if(lo>hi)return false
 }
 return hi>0&&lo<limit?max(.001,lo):false
}
export function walkAt(g,x,z,ceiling=Infinity){
 let best=null
 for(let f of g.walk)if(onRect(f,x,z,.004)){
  const r=f.slope?surface(f,z):f
  if(r.y<=ceiling&&(!best||r.y>best.y))best=r
 }
 return best
}
export function canStand(g,x,z,r=radius,open=false,ignore=null,height=1.56,duck=true,ceiling=Infinity){
 if(z<0)return false
 if(z<.29+r&&(!open||abs(x)>1.105-r))return false
 let f=walkAt(g,x,z,ceiling)
 if(!f)return false
 if(z>.37&&(!walkAt(g,x+r*.95,z,ceiling)||!walkAt(g,x-r*.95,z,ceiling)||!walkAt(g,x,z+r*.95,ceiling)||!walkAt(g,x,z-r*.95,ceiling)))return false
 for(let b of g.colliders){
  if(b.type===ignore||duck&&b.type==='traverse'&&b.y>f.y+.82||b.h<f.y+.112||b.y>f.y+height)continue
  if(hit(b,x,z,r))return false
 }
 return true
}
export function nearest(g,p,r=radius){
 if(canStand(g,p[0],p[2],r))return p.slice()
 for(let k=1;k<=66;k++){
  for(let i=0;i<k*8;i++){
   let a=i*TAU/(8*k),x=p[0]+cos(a)*.071*k,z=p[2]+sin(a)*.071*k
   if(canStand(g,x,z,r))return [x,walkAt(g,x,z).y,z]
  }
 }
 throw Error('No safe placement at '+g.id+' '+p)
}
export function visible(g,eye,p,slack=.19){
 let delta=sub(p,eye),lim=dist(p,eye)-slack
 if(lim<=0)return true
 let d=norm(delta)
 for(let b of g.colliders){
  if(b.type==='soft')continue
  if(cast(b,eye,d,lim))return false
 }
 return true
}
export function insideView(eye,t){
 const view=t.view
 return !view||view.centre.every((n,i)=>Math.abs(n-eye[i])<=view.radius[i])
}
export function adjustStep(s,g,a){
 if(a.id==='step'&&s.flags.placed&&g.points.placed)return null
 if(a.id==='onstep'&&!s.flags.placed)return null
 return a
}
export function playerAt(s,side=0){
 let k=side?-1:1,p=s.player
 return [p.x*k,p.y,p.z*k]
}
export function findTargets(s,eye,dir,allowed,touch=false,all=false){
 const i=s.player.z<0&&s.link?1:0,g=layout(i?s.link:s.room)
 const a=rot(eye,i),aim=rot(dir,i),candidates=[]
 for(let original of g.things){
  let t=adjustStep(s,g,original)
  if(!t||!insideView(a,t))continue
  let what=allowed(g.id,t.id)
  if(!what)continue
  let D=dist(t.p,a),v=norm(sub(t.p,a)),f=dot(v,aim)
  if(f<.57||D>t.reach+(touch?.18:0))continue
  let offset=D*Math.sqrt(max(0.,1-f*f)),limit=t.r+(.052+(touch?.122:.039)*D)
  if(offset>limit)continue
  if(!visible(g,a,t.p,t.r*.98+.109))continue
  candidates.push({...t,...what,p:rot(t.p,i),room:g.id,dist:D,angle:f,score:(offset/(limit+.013))**1.25+.17*offset+.093*D-(what.active?.061:0)})
 }
 candidates.sort((a,b)=>a.score-b.score)
 return all?candidates:candidates[0]
}
export function rotatePlayer(p){
 p.x=-p.x;p.z=-p.z;p.yaw=angleDiff(p.yaw,PI)
 if(p.legs){let m=p.legs;m.vx=-m.vx;m.vz=-m.vz
  if(m.ride){let a=m.ride;a.side=-a.side;for(let v of [a.start,a.hold]){v[0]=-v[0];v[2]=-v[2]}}
  if(m.grip)for(let k of ['x','z','tx','tz','gx','gz','dirX','dirZ'])m.grip[k]*=-1}
}
export function side(s){return s.player.z<0&&s.link?s.link:s.room}
export function player(id,point,look,child=false){
 let g=layout(id),p=nearest(g,typeof point==='string'?g.points[point]:point)
 const h=child?1.024:1.573
 let [yaw,pitch]=look?lookAt([p[0],p[1]+h,p[2]],typeof look==='string'?g.points[look]:look):[0,-.1]
 return {x:p[0],z:p[2],y:walkAt(g,p[0],p[2]).y+h,yaw,pitch,child}
}
export function walk(s,dt,axes,open,factor=1){
 let p=s.player,k=p.z<0&&s.link?-1:1,g=layout(k<0?s.link:s.room)
 let speed=(p.child?1.21:axes.duck?.89:axes.run?3.26:1.779)*factor
 let x=axes.x||0,z=axes.z||0,v=dt*speed/max(1,hypot(x,z))
 let dx=(x*cos(p.yaw)-z*sin(p.yaw))*v,dz=(-x*sin(p.yaw)-z*cos(p.yaw))*v
 let ox=p.x,oz=p.z
 const fits=(x,z)=>{
  let k=z<0?-1:1
  if(!s.link&&k<0)return false
  if(k<0&&open<.855)return false
  return canStand(layout(k<0?s.link:s.room),x*k,z*k,radius,!!s.link&&open>.855)
 }
 let n=max(1,ceil(hypot(dx,dz)/.066))
 for(let j=0;j<n;j++){
  let tx=p.x+dx/n,tz=p.z+dz/n
  if(fits(tx,tz)){p.x=tx;p.z=tz}
  else if(fits(tx,p.z))p.x=tx
  else if(fits(p.x,tz))p.z=tz
 }
 k=p.z<0&&s.link?-1:1
 g=layout(k<0?s.link:s.room)
 let f=walkAt(g,k*p.x,k*p.z)
 let h=p.child?(s.flags.up?1.341:1.023):axes.duck?1.076:1.574
 p.y=mix(p.y,(f?.y||0)+h,1-Math.exp(-dt*12))
 return {distance:hypot(p.x-ox,p.z-oz),ground:f?.tag||'hard',space:g.id}
}
// A small floor field for the pursuer, the optional hint compass, and reachability tests.
// Cells have actual metres in them, no jump links or player position corrections.
export function gridOf(g,step=.144,r=radius+.018,open=true,allowed=null){
 let lo=min(...g.walk.map(a=>a.x-a.w)),hi=max(...g.walk.map(a=>a.x+a.w))
 let limit=max(...g.walk.map(a=>a.z+a.d)),left=floor(lo/step)-1,W=ceil(hi/step)-left+2,H=ceil(limit/step)+2
 let v=new Uint8Array(W*H)
 let coords=k=>[((k%W)+left)*step,0,floor(k/W)*step]
 for(let k=W;k<v.length;k++){
  let p=coords(k)
  v[k]=(allowed?allowed(g,p[0],p[2],r):canStand(g,p[0],p[2],r,open))?1:0
 }
 function cell(x,z){
  let i=round(z/step)*W+round(x/step)-left
  if(v[i])return i
  for(let a=1;a<12;a++)for(let u=-a;u<=a;u++)for(let t=-a;t<=a;t++){
   let k=i+u+t*W;if(v[k]&&abs(u)+abs(t)<=a)return k
  }
  return -1
 }
 function tree(x,z){
  let k=cell(x,z),prev=new Int32Array(v.length).fill(-1)
  if(k<0)return prev
  let queue=new Int32Array(v.length),end=1
  prev[k]=k;queue[0]=k
  for(let i=0;i<end;i++){
   let p=queue[i]
   for(let j of [p-W,p+W,p-1,p+1]){
    if(v[j]&&prev[j]<0){prev[j]=p;queue[end++]=j}
   }
  }
  return prev
 }
 function path(a,b){
  let prev=tree(a[0],a[2]),j=cell(b[0],b[2]),out=[]
  if(j<0||prev[j]<0)return out
  while(j!==prev[j]){out.push(coords(j));j=prev[j]}
  out.push(coords(j));out.reverse()
  return out
 }
 return {v,W,H,left,step,coords,cell,tree,path}
}
