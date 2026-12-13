import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.js'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.js'
import {cement,pool,yellow,faded,pedal,cat,edge,warn,arrow,rails,deck,shutter,toll,drum,ropeDrop,festoon,routeSign} from './routes.js'
import {aqua,bare,oxide,chalky,contact,creamCord,tin,jar,vinyl,cementGreen,rind,signed,cage,coil,chain,wallSeam,handwheel,switches,breaker,snare,toolbox,boots,glassBottle,gasBottle,shipLocker} from './deepsea.js'
import {pose,clamp,smooth,pt,mat4} from '../core/math.ts'
// A moon jelly's gonads, four oral arms and trailing scallops move with the
// same per-vertex contraction phase in the vertex shader.
const bell=M(-1,[.392,1.07,1.29],1,.14,.086,.87,13)
const edgeBlue=M(-1,[.459,1.216,1.516],1,.407,.0,.912,13)
const peach=M(-1,[1.432,.878,.661],1,.533,.003,1.2,13)
const wire=M(-1,[.628,1.198,1.396],1,.26,.143,.51,13)
function medusa(g){
 g.grid(42,8,1,1,bell,(u,v)=>{
  let a=u*TAU,k=1.671*(1.-v),s=sin(k)
  let w=1-.029*cos(12*a)*s*s*s
  return [.536*s*cos(a)*w,.341*cos(k)-.016*cos(20*a)*s*s,.536*s*sin(a)*w,s*cos(a),1.55*cos(k),s*sin(a)]
 })
 g.grid(55,2,1,1,edgeBlue,(u,v)=>{
  let a=u*TAU,r=.532-.036*v
  return [r*cos(a),-.041-.039*v-.021*sin(20*a),r*sin(a),cos(a),-.4,sin(a)]
 })
 for(let j=0;j<4;j++){
  g.push(0,0,0,j*half)
  let a=109+j*2
  const seed=rand(a)
  let path=[]
  for(let i=0;i<=11;i++){
   let t=i/11*4.969+.638
   path.push([sin(t)*.096,.223+.049*cos(t),.207-.092*cos(t)])
  }
  g.tube(path,.022,peach,6)
  const length=seed(.694,1.158)
  g.grid(2,17,.12,1,wire,(u,v)=>{
   let r=1.-v,t=r*10.928
   let x=sin(t)*.118,z=cos(t)*.057
   let w=(u-.5)*(.176+.049*sin(t*3.149))*(1.18-r)
   return [x+w*cos(t*2.376),.16-r*length,.1+z+w*sin(t*2.376),.91*sin(t),.47,-cos(t)]
  })
  for(let i=0;i<3;i++){
   let offset=seed(.0,1.921),len=seed(.36,.8),t=seed(.1,1.6)
   let q=[]
   for(let v=0;v<=7;v++){
    let r=v/7
    q.push([sin(t)*(.477-.132*r)+r*.093*sin(offset+r*5),-.04-r*len,cos(t)*(.477-.163*r)+r*.061*cos(offset+r*7)])
   }
   g.tube(q,.008,edgeBlue,4)
  }
  g.pop()
 }
}
const shimmer=M(-1,[.319,.651,.873],.486,.23,.29,.31)
const flank=M(-1,[.086,.181,.204],.421,.28,.48,.041)
function schoolFish(g){
 // A shoal silhouette with a tapered body and a forked tail.
 g.grid(9,10,.61,.226,flank,(u,v)=>{
  let w=sin(u*PI)**.679,x=TAU*v
  return [w*.052*sin(x),w*.083*cos(x),.219-.467*u,sin(x),cos(x),.71-1.36*u]
 })
 g.beam([0,.0,-.21],[0,.101,-.316],.011,.051,flank)
 g.beam([0,.0,-.21],[0,-.081,-.304],.012,.047,flank)
 g.beam([0,.036,-.091],[0,.102,-.161],.021,.116,flank)
 for(let i of [-1,1]){
  g.rod([i*.047,.033,.037],[i*.04,.034,-.113],.007,shimmer,4)
  g.ball(i*.031,.028,.116,.009,.012,.012,bakelite,7,5)
 }
}
function pane(g){
 g.plane(.0,.0,0,1,1,M(-1,0x848987,1,.217,.0,.0,14))
}
export const driftParts={medusa,clearPane:pane,sardine:schoolFish}
export function basin(g,id,x,y,z,w,h,a=0){
 g.push(x,y,z,a)
 g.actor('glass'+id,'clearPane',0,0,0,0,0,0,[w,h,1])
 g.pop()
}
export function abyss(g,thick=false){
 let skin=M(-1,[.031,.329,.493],5,.35,.079,0,15)
 let sand=M(9,[.183,.271,.217],3.47,.558,.164)
 let knots=M(4,[.366,.496,.407],3.033,.527,.311)
 let r=rand(22327)
 g.push().detail(1)
 g.plane(-24,5,25.24,91.06,59.886,skin,[0,0,-1],Y)
 g.plane(-14,3,-.522,26,54,skin,X,Y)
 g.plane(-14,3,54.669,26,54,skin,left,Y)
 g.plane(-14,19.71,23.764,26,62,skin,X,Z)
 g.plane(-11,-5.78,25.661,21.,51.,sand,X,back)
 g.pop()
 g.push().detail(5)
 for(let k=0;k<57;k++){
  let x=r(-18.4,-5.663),z=r(6,44.7),l=r(.61,3.22)
  g.push(x,-5.221,z,r(),r(-.382,.38),r(-.188,.218))
  g.ball(0,0,0,l,r(.4,l*1.281),l*r(.67,1.216),k%4?sand:knots,10,5)
  g.pop()
 }
 for(let i of [0,1,2,3,4]){
  let x=-(i%2?11.662:15.22),z=7.678+i*9.373
  g.push(x,0,z,.27*i,.031,.032*i)
  g.cyl(.0,3.442,.0,1.094,22.336,knots,15,0,0)
  for(let j=0;j<6;j++){
   g.cyl(.0,2.33*j-3.118,.0,1.162,.171,flank,15,0,0)
  }
  g.beam([.0,-4.661,.0],[-2.618,6.881,6.571],.512,.501,knots)
  g.pop()
 }
 for(let i=0;i<5;i++){
  let x=-5.22-i*1.702
  g.tube([[x,8.776,1.451],[x,-.832-i*1.131,8.882],[x,.621-1.37*i,18.13],[x-.266,-.579-.142*i,33.682],[x-.241,3.117,49.127]],.031+.026*i,rubber,6)
 }
 g.pop()
}
const flora=(()=>{
 let R=rand(910)
 return Array.from({length:22},(_,i)=>[R(-13.383,-4.839),R(-2.21,6.834),R(6.793,43.726),R(.391,1.079),R(0,TAU)])
})()
export function estuary(g,obj,o){
 if(!g.def.drift)return
 const t=o.time||0
 let x=g.id==='duct'?0:0
 const held=g.id==='duct'&&o.flags?.rosary
 for(let i=0;i<17;i++){
  let q=i*14.751,s=.883+.242*sin(q*1.63),z=3.813+(i*.859+t*.756)%43
  let x=-8.64+.836*cos(q)+.623*sin(z*.53)
  let y=1.719+1.006*sin(q)+sin(.74*z+.76*q)*.33
  obj('sardine',pose([x,y,z],.338*sin(.396*z)+sin(t*4.41+q)*.287,.348*cos(q+z*.347),-.174*cos(.93*z+q),s),{noShadow:true})
 }
 let i=0
 for(let [x,y,z,s,p] of flora){
  let phase=t*2.17+p
  let a=.077*sin(t*.36+p)
  let u=.371*sin(z*.13+t*.163)
  let mask=pose([x+.237*sin(phase*.27),y+.191*sin(phase+.46)+u,z+.661*sin(phase*.108)],p,.206*sin(t*.18+p),-.168+a,s)
  obj('medusa',mask,{translucent:true,noShadow:true,noMirror:true})
  i++
 }
}
