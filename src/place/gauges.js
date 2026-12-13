import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.ts'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.ts'
import {cement,pool,yellow,faded,pedal,cat,edge,warn,arrow,rails,deck,shutter,toll,drum,ropeDrop,festoon,routeSign} from './routes.js'
import {aqua,bare,oxide,chalky,contact,creamCord,tin,jar,vinyl,cementGreen,rind,signed,cage,coil,chain,wallSeam,handwheel,switches,breaker,snare,toolbox,boots,glassBottle,gasBottle,shipLocker} from './deepsea.js'
import {flareCup} from './pumping.js'
import {pose,mat4} from '../core/math.ts'
const brown=M(1,0x43322c,.102,.321,.316), face=M(2,[.773,.723,.581],.561,.319,.361)
const piano=M(1,0x1d1716,.213,.222,.217)
const pointer=M(1,0x7b1802,.067,.184,.383)
const lineGold=M(1,[1.062,.721,.353],.137,.307,.691)
function cabinet(g,ear){
 g.push(0,0,1)
 g.plane(0,0,-.286,2.691,2.091,hull)
 for(let k of [-1,1]){
  pipe(g,k*.624,0,-.17,2.63,.067,ear?tin:red,4)
  g.box(k*.531,0,-.19,.063,1.473,.091,marine,.012)
  for(let i of [0,1,2]){
   let x=(i-1)*.289
   pipe(g,x,.38*k,-.157,.565,.026,ear?rail:tin,3)
   g.cyl(x,.314*k,-.148,.041,.063,brown,12,.003)
  }
 }
 g.box(0,.0,-.139,.953,.672,.188,ear?oxide:cementGreen,.037)
 g.box(0,0,-.037,.894,.646,.046,bakelite,.023)
 g.box(0,.0,-.021,.874,.631,.036,ear?green:tin,.021)
 for(let k of [-1,1])for(let i of [-1,1]){
  bolt(g,k*.397,i*.279,-.003,.012,brass)
  g.print(k*.371,i*.246,-.0022,.117,.111,P.rust)
 }
 g.print(0,.256,-.001,.232,ear?.09:.072,ear?P.listen16:P.airStop,X,Y,.123)
 for(let i of [-1,0,1]){
  let x=.269*i
  if(ear){
   g.push(x,.051,.035,0,half)
   g.cyl(0,-.009,0,.119,.067,brown,36,.011)
   g.cyl(0,.017,0,.109,.036,ear?gun:ink,32,.006)
   g.cyl(0,.033,0,.091,.031,contact,32,.004)
   g.ring(0,.042,0,.074,.004,lineGold,32)
   g.pop()
   for(let j=0;j<8;j++)bolt(g,x+.102*cos(j*PI/4),.051+.102*sin(j*PI/4),.069,.007,brass,7)
   flareCup(g,x,.051,.131,i<0?piano:lineGold,0,.077)
   g.tube([[x,.031,.113],[x-.017,-.051,.127],[x-.056,-.126,.097],[x-.044,-.246,.043],[x-.006,-.261,.021]],.014,i?coal:creamCord,8)
   g.box(x,-.23,.011,.226,.133,.027,brown,.012)
   dial(g,x+.053,-.233,.028,.048,gun,P.tagDial,32)
   g.push(x-.057,-.23,.013,0,half)
   g.cyl(0,.019,0,.031,.029,gun,23,.003)
   g.cyl(0,.037,0,.024,.032,brass,20,.004)
   g.pop()
  }else{
   g.push(x,.078,.021,0,half)
   g.cyl(0,.0,.0,.123,.051,brown,41,.008)
   g.cyl(0,.028,0,.114,.036,bakelite,41,.008)
   g.ring(0,.042,0,.109,.007,chrome,40,7)
   g.cyl(0,.042,0,.102,.011,paper,42)
   g.disc(0,.048,0,.1015,decal(P.tagDial),42,1,true)
   g.pop()
   g.box(x,-.134,.019,.035,.159,.037,gun,.009)
   g.push(x,-.169,.028,0,half)
   g.cyl(0,0,0,.061,.079,brass,27,.008)
   g.cyl(0,.057,0,.036,.051,brown,21,.004)
   g.cyl(0,.093,0,.018,.048,chrome,8)
   g.pop()
   bulb(g,x+.086,-.066,.016,.009,i===0?0xff713a:0xcdfb97,1.917)
  }
 }
 g.light(-.433,.237,.637,0xffc585,.433,.236)
 g.light(.308,.067,.487,0x96e0ff,.143,.092)
 g.light(.02,-.346,.238,0xff9156,.093,.079)
 g.pop()
}
function needle(g){
 g.box(0,.031,.0,.0037,.112,.0037,piano,.001)
 g.box(0,-.012,.0,.009,.027,.007,pointer,.002)
 g.push(0,0,.002,0,half).cyl(0,.0,.0,.007,.013,gun,21).cyl(0,.007,.0,.0051,.009,brass,21).pop()
}
function knob(g){
 g.push(0,0,0,0,half)
 g.cyl(0,0,0,.022,.022,coral,22,.006)
 g.cyl(0,.013,0,.013,.009,gun,6)
 g.ring(0,0,0,.071,.0089,coral,40,11)
 for(let i=0;i<5;i++){
  g.push(0,0,0,TAU*.2*i)
  g.box(.0,-.002,.043,.011,.01,.058,coral,.004)
  if(i===0)g.box(.0,.008,.071,.011,.004,.018,ivory,.001)
  g.pop()
 }
 g.pop()
}
const coral=M(2,[1.313,.329,.133],.211,.29,.247)
const common={density:488,width:1536,macro:true,reflections:false,amb:[.037,.051,.052],fog:[.051,.039,.019,.017]}
export const gaugeSets={pipeTest:{...common,width:2048,build:g=>cabinet(g,true)},threeDials:{...common,build:g=>cabinet(g,false)}}
export const gaugeParts={gaugePointer:needle,smallRed:knob,tubeHot:g=>{
 g.ball(0,0,0,.021,.021,.027,lamp(0xffb557,5.36),21,12)
}}
export function gaugeMotion(g,obj,o){
 if(g.id!=='pipeTest'&&g.id!=='threeDials')return
 const m=o.macro||{}
 let ear=g.id==='pipeTest'
 for(let i=0;i<3;i++){
  let x=(i-1)*.269
  if(ear){
   if(m.values?.[0]===i)obj('tubeHot',pose([x-.057,-.23,1.068]))
   obj('gaugePointer',pose([x+.053,-.233,1.041],0,0,1.413-(m.values?.[0]===i?3.054*(m.swing||0):0),.407))
  }else{
   obj('gaugePointer',pose([x,.078,1.075],0,0,1.021*(2-(m.values?.[i]??0))))
   obj('smallRed',pose([x,-.169,1.144],0,0,-(m.twist?.[i]??0)*.837))
  }
 }
}
