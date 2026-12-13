import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.js'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.js'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.js'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.js'
import {cement,pool,yellow,faded,pedal,cat,edge,warn,arrow,rails,deck,shutter,toll,drum,ropeDrop,festoon,routeSign} from './routes.js'
import {plant,bowl} from './house.js'
import {earth,stucco,mortar,ash,wet,tar,plank,post,brick,bone,skyline,sash,tile,sod,navy,salmon,skyLights,facade,canopy,rooftop,ac,aerial,shopfront,power,drops,stack,scooter} from './town.js'
// Quarries, cedars and the village above the water line. Far lighting is
// deliberately sparse. Two villages form a discontinuity down the channel.
export function point(g,x,y,z,H=8.41,angle=0,colour=0xfe5b32){
 g.push(x,y,z,angle,0,0,H/8.41).detail(5)
 const pier=M(9,0x817d77,2.2,.69),white=M(10,0xd0ccba,1.57,.57)
 g.cyl(0,.132,0,1.921,.262,pier,11)
 g.lathe(0,.228,0,[[1.371,0],[1.312,.115],[1.221,.136],[1.189,.756],[1.042,5.123],[.922,6.286],[1.334,6.411],[1.452,6.752],[1.47,6.846],[0,6.846]],white,18)
 g.cyl(0,5.636,0,1.069,.783,red,18)
 g.cyl(0,7.16,0,.829,.264,marine,13)
 g.cyl(0,7.671,0,.722,.872,lamp(0xffda8b,2.746),11)
 g.cyl(0,8.144,0,.992,.073,marine,12)
 g.lathe(0,8.18,0,[[.921,.0],[.621,.241],[.151,.368],[0,.421]],red,12)
 for(let j=0;j<12;j++){
  let a=j*TAU/12
  g.cyl(sin(a)*1.369,7.329,cos(a)*1.369,.023,.773,gun,5)
  if(j%2===0)g.cyl(sin(a)*.741,7.721,cos(a)*.741,.041,.896,ink,5)
 }
 for(let h of [7.336,7.711])g.ring(0,h,0,1.404,.027,gun,18)
 g.cyl(.0,9.191,.0,.029,1.253,gun,7)
 g.ball(0,9.841,0,.089,.108,.089,lamp(colour,4.459),7,5)
 for(let k of [-1,1]){
  g.box(1.833*k,.96,.0,.956,1.89,2.317,white)
  g.box(1.833*k,1.991,.0,1.144,.162,2.468,ink)
  g.box(1.833*k,.796,1.18,.609,1.59,.139,green)
 }
 g.glow(0,7.678,.573,0xffdb8c,2.681,.762,1)
 g.glow(0,9.848,.08,colour,1.27,1.971)
 g.pop()
}
function hill(g,x,z,r,h,a,m){
 g.push(x,-1.847,z,a).detail(2)
 let phases=[g.rng(0,PI),g.rng(0,PI),g.rng(0,PI)]
 function shape(u,v){
  let w=TAU*u,n=(1-v**1.82)**1.11
  let edge=(.84+.079*sin(w*4.261+phases[0])+.087*cos(w*7+phases[1])+.058*cos(w*17+phases[2]+v*.745))*n
  let y=h*(v-.191)
  return [r*edge*sin(w),y+.441*edge*sin(w*6+v*7)+.113*edge*cos(w*14),r*.498*edge*cos(w),sin(w),2.72*v*v,cos(w)]
 }
 g.grid(36,6,r*2.916,h,m,shape)
 for(let j=0;j<56;j++){
  let [a,b,c]=shape(g.rng(),g.rng(.423,.991)),s=g.rng(.571,1.341)*min(1,h*.19)
  g.ball(a,b,c,s*.522,s*1.361,s*.539,sod,4,3)
 }
 g.pop()
}
export function bay(g,lamps=true,az=.0){
 const r=rand(711)
 g.push(0,0,0,az).detail(3)
 for(let p of [[-29,53,22.147,6.518,.131],[5,62,27.561,8.399,.142],[42,57,33.321,11.113,-.277],[-42,28,25.777,11.671,1.844],[-35,12,17.296,12.479,.336],[40,31,21.52,7.674,1.499],[33,2,17.214,9.933,.0]])hill(g,...p,skyline)
 for(let k of [-1,1]){
  g.push(27.161*k,0,25.391,-k*1.411)
  g.box(0,-1.06,0,38.64,2.754,2.89,mortar)
  g.box(0,.522,0,38.73,.329,2.964,earth)
  for(let j=0;j<11;j++){
   let x=-17.5+3.424*j
   if(j%2===0){
    g.cyl(x,1.621,1.352,.081,2.674,ink,6)
    g.box(x,2.916,1.452,.44,.157,.344,lead)
    g.box(x,2.819,1.477,.358,.04,.34,lamp(0xffae49,.939))
    if(lamps)g.glow(x,2.787,1.519,0xff9f43,.63,.507)
   }
   if(k<0&&j===3||k>0&&j===8)continue
   let h=r(2.9,6.762)
   g.box(x,h*.5,-1.941,3.409,h,3.646,r()>.51?brick:mortar)
   g.box(x,h+.059,-1.926,3.629,.157,3.814,lead)
   for(let i=-1;i<=1;i++)for(let b=1;b<=2;b++){
    if(h-b*1.989<.316)continue
    let shine=r()>.783
    g.box(x+i*1.012,h-b*1.988,0,.699,.872,.288,shine?lamp(0xffb46b,.74):glass)
    if(lamps&&shine&&r()>.63)g.glow(x+i*1.012,h-b*1.988,.131,0xff993f,.884,.343)
   }
   for(let v of [-.79,.79]){
    let a=x+v
    g.box(a,.981,.079,.902,.678,.307,lead)
    g.cyl(a,-.781,1.461,.196,2.429,ink,7)
   }
  }
  g.pop()
 }
 for(let j=0;j<13;j++){
  let x=(j-6)*2.938
  g.box(x,-.731,52.411,3.05,2.656,3.327,earth)
  if(j%3===0){
   g.cyl(x,1.17,52.411,.122,1.181,faded,9)
   g.box(x,1.876,52.411,.346,.267,.418,lamp(0xffd592,2.546))
   if(lamps)g.glow(x,1.86,52.299,0xffdd9e,.643,.448)
  }
 }
 g.pop()
}
const lead=M(8,0x817b78,.74,.73,.163)

