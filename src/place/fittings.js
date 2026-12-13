import {batten} from './lamps.ts'
import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.ts'
import {P} from './type.ts'
export const back=[0,0,-1],left=[-1,0,0]
// Fasteners face the local +Z unless the parent has been rotated.
export function bolt(g,x,y,z,r=.018,m=gun,n=8){
 g.push(x,y,z,0,half).detail(13)
 if(r>.017)g.cyl(0,.12*r,0,1.35*r,.3*r,m,16,.062*r,2)
 g.cyl(0,.47*r,0,r,r,m,n,min(.002,r*.2),2)
 if(r>.016&&n>6){
  g.push(0,r*.983,0,sin(x*19.16+y*631.7)*PI)
  g.box(0,0,0,r*1.34,.0011,r*.177,rubber).pop()
 }
 g.pop()
}
export function panel(g,x,y,z,w,h,d,m,r=.012,studs=true){
 g.box(x,y,z,w,h,d,m,r)
 if(studs)for(let i of [-1,1])for(let j of [-1,1])bolt(g,x+i*(w/2-r*1.7),y+j*(h/2-r*1.7),z+d*.5,r*.62)
}
export function sign(g,x,y,z,w,h,id,e=0){
 g.print(x,y,z,w,h,id,X,Y,e)
}
export function printWall(g,x,y,z,w,h,id,ry=0,e=0){
 g.push(x,y,z,ry).print(0,0,0,w,h,id,X,Y,e).pop()
}
export function poster(g,x,y,z,w,h,id,rz=0,m=paper){
 g.push(x,y,z,0,0,rz).box(0,0,0,w+.018,h+.018,.008,m)
 g.print(0,0,.0044,w,h,id).pop()
}
export function dial(g,x,y,z,r,m=gun,mark=P.clock,n=32){
 g.push(x,y,z,0,half)
 g.cyl(0,0,0,r,r*.24,m,n,r*.04)
 g.disc(0,r*.13,0,r*.91,decal(mark),n,1,true)
 g.ring(0,r*.13,0,r*.94,r*.047,brass,n).pop()
}
export function pipe(g,x,y,z,h,r=.07,m=zinc,bands=2,side=0){
 g.push(x,y,z,side===2?half:0,side?half:0).detail(26)
 let n=r>=.055?24:14
 g.cyl(0,0,0,r,h,m,n,0,0)
 let B=r*1.4
 for(let k=0;k<bands;k++){
  let u=bands>1?h*.86*(k/(bands-1)-.5):0
  g.cyl(0,u,0,B,r*.44,m,n,min(.006,r*.07))
  if(r>.075)for(let s of [-1,1])g.cyl(0,u+s*r*.237,0,r*1.073,r*.121,m,n,.003,3)
  if(r>.05){
   g.cyl(0,u-r*.032,0,B+.001,r*.044,ink,n,0,0)
   for(let i=0;i<6;i++){
    let a=TAU*i/6
    g.cyl(1.19*r*sin(a),u,1.19*r*cos(a),r*.117,r*.68,i%2?brass:fuse,6,r>.097?.0014:0)
   }
  }
 }
 g.pop()
}
export function valve(g,x,y,z,r=.138,m=red){
 g.push(x,y,z,0,half).detail(28)
 g.cyl(0,.046,0,r*.27,.104,brass,14)
 g.cyl(0,.098,0,r*.41,.025,zinc,18,.003)
 g.cyl(0,.13,0,r*.12,.08,gun,8)
 g.ring(0,.162,0,r,r*.088,m,30,6)
 for(let j=0;j<5;j++)g.push(0,0,0,TAU*j/5).beam([0,.139,0],[0,.162,r],r*.11,r*.084,m,.002).pop()
 g.cyl(0,.157,0,r*.217,.054,m,14,.004)
 g.cyl(0,.191,0,r*.12,.02,brass,6)
 g.pop()
}
export function bundle(g,points,count=4,r=.01,m=ink,sides=7){
 for(let i=0;i<count;i++)g.tube(points.map(([x,y,z,dx=1,dy=0,dz=0])=>{
  let o=(i-(count-1)/2)*r*2.2
  return [x+dx*o,y+dy*o,z+dz*o]
 }),r,Array.isArray(m)?m[i%m.length]:m,sides)
}
export function archPath(w=2.4,h=2.3,r=.18,t=0,n=8){
 let p=[]
 // Starts at lower right, counterclockwise when viewed from +Z.
 for(let i=0;i<4;i++){
  let x=i===1||i===2?-1:1,y=i>1?-1:1
  for(let j=0;j<=n;j++){
   let a=(i+j/n)*half
   p.push([x*(w*.5-r)+cos(a)*(r+t),y*(h*.5-r)+sin(a)*(r+t),cos(a),sin(a)])
  }
 }
 p.push(p[0]);return p
}
export function frame(g,w,h,r,z,t0,t1,d,m,n=7){
 let a=archPath(w,h,r,t0,n),b=archPath(w,h,r,t1,n)
 for(let k=1;k<a.length;k++){
  let p=a[k-1],q=a[k],u=b[k-1],v=b[k]
  g.quad([p[0],p[1],z],[u[0],u[1],z],[v[0],v[1],z],[q[0],q[1],z],m)
  g.quad([p[0],p[1],z-d],[p[0],p[1],z],[q[0],q[1],z],[q[0],q[1],z-d],m)
  g.quad([u[0],u[1],z],[u[0],u[1],z-d],[v[0],v[1],z-d],[v[0],v[1],z],m)
 }
}
// Both sets have the same physical aperture. Their jambs meet back-to-back at z=0.
export function threshold(g,leftEdge,rightEdge,H=3.2,marineSide=true,wall=marine,trim=walnut){
 let W=2.4,h=2.25,Y0=1.192,off=.022
 for(let s of [-1,1]){
  let x=s>0?rightEdge:leftEdge,w=abs(x)-1.2
  if(w>0){
   g.box(x-s*w/2,H/2,.033,w,H,.066,wall)
   g.block(x-s*w/2,0,w+.06,.21)
  }
 }
 g.box(0,(H+2.31)/2,.033,W,H-2.31,.066,wall)
 g.box(0,.035,.064,W,.07,.128,marineSide?gun:trim,.005)
 g.floor(0,.25,2.34,.62,.055,'rim')
 g.push(0,Y0,0)
 if(marineSide){
  frame(g,W,h,.19,.124,0,.188,.122,hull)
  frame(g,W,h,.19,.148,.157,.184,.038,zinc)
  frame(g,W,h,.19,.155,-.016,.04,.155,gun)
  frame(g,W,h,.19,.16,.034,.05,.04,brass)
  frame(g,W,h,.19,.175,-.055,-.017,.064,ink)
  let path=archPath(W,h,.19,.102)
  g.tube(path.map(([x,y])=>[x,y,.136]),.005,copper,6)
  for(let s of [-1,1]){
   for(let j=-3;j<=3;j++){
    bolt(g,s*1.308,j*.293,.126,.031,j===-2?rust:fuse,6)
    bolt(g,j*.313,s*1.234,.126,.029,gun,6)
   }
   for(let j of [-1,1])bolt(g,s*1.211,j*1.137,.126,.026,gun)
   if(s>0)for(let j of [-.78,0,.78]){
    g.cyl(1.376,j,.245,.058,.27,hull,16,.008)
    g.cyl(1.376,j,.245,.061,.014,brass,16)
    g.box(1.33,j,.177,.16,.216,.102,green,.018)
   }
  }
 
 
  g.box(0,-1.126,.17,2.24,.056,.07,zinc,.012)
 }else{
  for(let i of [-1,1])g.box(i*1.197,0,.078,.103,2.39,.156,trim,.009)
  for(let i of [-1,1])g.box(0,1.133*i,.065,2.43,.089,.13,trim,.006)
 }
 g.pop()
}
export function doorLeaf(g,sea=true){
 if(!sea){
  g.box(0,1.208,0,2.36,2.28,.062,walnut,.016)
  for(let i of [-1,1]){
   g.box(.576*i,1.2,.04,1.04,2.11,.031,bark)
   for(let k=0;k<4;k++)g.box(.578*i,(k+.5)*.476+.246,.058,.934,.404,.018,wood,.009)
   g.box(.105*i,1.012,.104,.026,.25,.084,brass,.004)
  }
  return
 }
 g.push(0,1.2,0)
 g.box(0,0,0,2.41,2.3,.12,hull,.06,2)
 frame(g,2.21,2.078,.188,.103,0,.084,.051,zinc)
 frame(g,2.038,1.914,.163,.068,0,.045,.023,fuse)
 g.push(0,.006,.07,0,half)
 g.cyl(0,0,0,.292,.091,hull,36,.019);g.cyl(0,.058,0,.183,.072,zinc,28)
 g.ring(0,.18,0,.407,.023,gun,44,9)
 for(let i=0;i<6;i++)g.push(0,0,0,i*TAU/6).beam([0,.1,0],[0,.18,.41],.036,.019,zinc,.004).pop()
 g.cyl(0,.133,0,.064,.142,brass,10,.01);g.pop()
 for(let s of [-1,1])for(let k of [-1,0,1]){
  g.box(s*.969,k*.862,.132,.25,.073,.069,hull,.016)
  bolt(g,s*1.027,k*.86,.165,.037,brass)
 }
 g.print(0,.709,.062,.69,.196,P.caution)
 for(let s of [-1,1])g.print(s*.689,.46,.061,.452,1.08,P.drip)
 g.pop()
}
// A thick porthole is recessed through the wall. The animated sea is rendered on its inner glass.
export function porthole(g,x,y,z,r=.473,ry=0){
 g.push(x,y,z,ry).detail(46)
 g.push(0,0,0,0,half)
 g.cyl(0,.048,0,r*1.23,.088,zinc,52,.025)
 g.cyl(0,.111,0,r*1.08,.07,gun,52,.014)
 g.cyl(0,.133,0,r*.96,.036,ink,52)
 g.ring(0,.153,0,r*.914,.011,brass,52,8)
 g.ring(0,.12,0,r*1.052,.036,hull,44,6)
 g.ring(0,.081,0,r*1.215,.017,fuse,44,6)
 g.push().nocast().disc(0,.154,0,r*.898,M(-1,0xffffff,1,.21,.2,.2,3),56,1,true).pop()
 g.pop()
 for(let j=0;j<14;j++){
  let a=j*TAU/14
  bolt(g,r*1.143*sin(a),r*1.143*cos(a),.092,.032,j===8||j===3?rust:gun,6)
 }
 g.light(0,.025,.263,0x88dcf6,.672*r/.48,[r*.53,r*.45,.038],1.18)
 g.glow(0,.017,.199,0x73d1ef,r*1.75,.12)
 g.pop()
}
export function electricBox(g,x,y,z,w=.295,h=.44,m=zinc,style=0){
 g.push(x,y,z).detail(37)
 panel(g,0,0,.061,w,h,.119,m,.021)
 if(!style){
  for(let j=-3;j<=3;j++)g.box(0,j*h*.092,.124,w*(.61-.026*j*j),.02,.012,ink,.003)
  g.print(0,-h*.411,.123,.08,.039,P.calls)
 }else{
  g.box(0,0,.128,w*.81,h*.89,.018,gun)
  for(let i=-1;i<=1;i++){
   g.box(0,i*h*.279,.151,w*.67,h*.196,.056,ivory,.006)
   g.box(0,i*h*.279,.184,w*.4,h*.091,.021,ink)
   g.box(0,i*h*.279+.012,.218,w*.27,.028,.054,i===0?red:gun,.005)
  }
 }
 g.pop()
}
export function bulb(g,x,y,z,r=.036,color=0xff451d,power=4){
 g.push(x,y,z,0,half).cyl(0,0,0,r*1.41,r*.94,fuse,28,.004).ball(0,r*.56,0,r,r,r,lamp(color,power),32,16).pop()
 if(g.glow)g.glow(x,y,z+r*1.79,color,r*4,.13*power)
}
export function strip(g,x,y,z,w=1.15,ry=0,color=0xaeeaff,power=2){
 g.push(x,y,z,ry)
 batten(g,w,color,power)
 if(power)g.light(0,-.12,0,color,power,ry?[.06,.02,w*.37]:[w*.37,.02,.06],1.15)
 g.pop()
}
export function marking(g,w,h,tag=P.caution,m=ink){
 g.box(0,0,0,w+.044,h+.045,.018,m,.009)
 g.print(0,0,.01,w,h,tag)
 for(let s of [-1,1])bolt(g,s*(w/2+.01),0,.009,.006)
}
