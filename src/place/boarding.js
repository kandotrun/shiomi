import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.js'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.js'
import {pose,mat4,mix,smooth,clamp} from '../core/math.ts'
// The face of the ticket lies on a mast-green pad. Die-cut pieces have a
// real aperture in the paper. The punch rotates about a brass pivot.
const colour=M(17,0x385348,.213,.967)
const stock=M(18,[.917,1.109,1.348],.359,.944)
const pewter=M(0,[1.51,1.522,1.62],.188,.29,.643)
const rubberRed=M(1,0x912e14,.289,.272,.103)
const star=(j,r=.0087)=>{
 const k=j*PI/5-.5*PI,s=j%2?r*.48:r
 return [cos(k)*s,0,sin(k)*s]
}
function ticketBench(g){
 g.push(0,0,1)
 g.box(.0,-.053,.0,2.096,.056,1.199,wood)
 g.push(-.022,-.019,.033,-.132)
 g.box(0,.001,0,.42,.011,.296,bake,.004)
 g.box(0,.006,0,.411,.007,.286,colour,.003)
 for(let s of [-1,1]){
  for(let j=0;j<2;j++){
   g.box(.0,.009501,s*(.131-j*.002),.391-j*.004,.00009,.000513,tarnish)
   g.box(s*(.195-j*.002),.009501,.0,.000532,.00009,.262-j*.004,tarnish)
  }
 }
 g.pop()
 for(let i=0;i<6;i++){
  g.push(g.rng(.061,.109),-.0086+i*.001,g.rng(-.168,-.145),-.198+.07*i)
  g.box(0,-.0005,0,.128,.001,.0663,stock)
  g.print(.0,.00003,.0,.127,.066,P.starPier,X,back)
  g.pop()
 }
 g.push(-.113,-.006,-.117,-.181)
 g.box(.0,.006,.0,.099,.012,.069,bark,.004)
 g.box(.0,.011,.0,.092,.016,.062,ink,.004)
 g.print(.0,.0191,0,.081,.049,P.aboard,X,back)
 g.pop()
 g.push(.0,0,.0,.0)
 g.box(.0,.001,-.025,.209,.002,.06,stock,.0003)
 g.print(.0,.00209,-.025,.2084,.0598,P.fare,X,back,.007)
 for(let j=-2;j<=2;j++){
  let x=j*.0418
  g.box(x,.001,.014,.04178,.002,.018,stock)
  for(let i=0;i<4;i++){
   g.box(x-.0165+i*.0107,.00204,.0053,.005,.000116,.000317,ink)
  }
  if(j!==2)g.box(x+.0207,.00208,.014,.00026,.00013,.018,bake)
 }
 for(let i=0;i<7;i++){
  let x=g.rng(-.131,-.089),z=g.rng(.053,.091)
  g.push(x,-.0092+i*.00019,z,g.rng(-2.862,2.11))
  starPaper(g,paper)
  g.pop()
 }
 g.pop()
 g.light(-.155,.219,-.116,0xffdea1,.121,.096)
 g.light(.264,.281,.062,0xb9ccf4,.042,.144)
 g.pop()
}
const bake=M(1,0x261711,.369,.567)
const tarnish=M(1,0xbf985d,.27,.447,.526)
function starPaper(g,m){
 for(let i=0;i<10;i++){
  let a=star(i),b=star((i+1)%10)
  g.quad([0,0,0],b,a,a,m)
 }
}
function ticketHoles(g,punched){
 // Add rays toward the four corners to triangulate a rectangle with a star punched from it.
 const m={...stock,emit:.133},edge=[-.0209,.0209,-.016,.016]
 if(!punched){g.plane(0,0,0,.04181,.0321,m,X,back);return}
 const polar=(p)=>atan2(p[2],p[0])
 const rect=[[edge[0],0,edge[2]],[edge[1],0,edge[2]],[edge[0],0,edge[3]],[edge[1],0,edge[3]]]
 const shape=Array.from({length:10},(_,i)=>star(i))
 const polarAngles=[...shape,...rect].map(polar).sort((a,b)=>a-b)
 function edgeAt(a){
  let c=cos(a),s=sin(a),l=min(.02091/max(.001,abs(c)),.01605/max(.001,abs(s)))
  let dist=50
  for(let j=0;j<10;j++){
   let [x,,z]=shape[j],[u,,v]=shape[(j+1)%10],dx=u-x,dz=v-z
   let den=c*dz-s*dx,h=(x*dz-z*dx)/den,f=(s*x-c*z)/den
   if(h>0&&f>=-.0001&&f<=1.0001)dist=min(dist,h)
  }
  dist=min(.00874,dist)
  return [[c*dist,0,s*dist],[c*l,0,s*l]]
 }
 for(let j=0;j<polarAngles.length;j++){
  let [a,b]=edgeAt(polarAngles[j]),[c,d]=edgeAt(polarAngles[(j+1)%polarAngles.length])
  g.quad(a,c,d,b,m)
  g.quad(a,add(a,[0,-.001,0]),add(c,[0,-.001,0]),c,paper)
 }
}
function scissor(g,hand=1){
 const s=hand
 g.box(.0,0,.0,.015,.007,.049,pewter,.002)
 g.box(.0,s*.001,-.022,.023,.012,.016,brass,.002)
 g.box(.0,s*.002,-.022,.019,.014,.012,bakelite,.001)
 g.box(0,s*.0008,.043,.013,.0077,.051,gun,.002)
 g.box(0,s*.0019,.078,.021,.013,.066,rubberRed,.005)
 g.box(.0,s*.002,.097,.022,.017,.036,rubberRed,.006)
 g.rod([-.011,0,0],[.011,0,0],.006,brass,14)
 for(let j=0;j<5;j++)g.box(0,s*.005,.061+j*.006,.021,.004,.002,red,.001)
}
function button(g,c){
 let m=M(1,c,.331,.312,.196)
 g.lathe(0,.0,.0,[[.033,.0],[.034,.016],[.031,.021],[.027,.022],[.024,.023],[.0,.022]],m,37)
 g.ring(0,.021,0,.023,.0009,rubber,32)
}
function signalPress(g){
 g.push(0,0,1)
 g.box(.0,-.149,.0,1.71,.111,1.391,wood)
 g.box(.0,-.053,.0,.503,.084,.363,green,.012,2)
 g.box(.0,-.023,.0,.467,.043,.323,hull,.011)
 g.box(.0,-.006,.0,.443,.021,.306,cream,.007)
 for(let q of [-1,1]){
  let x=q*.097
  g.cyl(x,.018,.017,.063,.029,ink,32,.0037)
  g.cyl(x,.03,.017,.055,.015,brass,26,.0017)
  g.cyl(x,.036,.017,.048,.014,coal,27,.002)
  g.cyl(x,.044,.017,.043,.003,chrome,33,.001)
  g.cyl(x,.045,.017,.037,.004,rubber,29,.002)
  g.box(x,.008,.123,.095,.011,.026,bake,.002)
  g.box(x,.014,.122,.088,.004,.023,paper,.002)
  for(let a of [-1,1]){
   g.cyl(.208*q,.005,.14*a,.005,.008,gun,16,.001)
   g.push(.208*q,.00944,.14*a,g.rng(0,PI))
   g.box(.0,.0,.0,.006,.001,.0013,ink);g.pop()
  }
 }
 for(let j=0;j<4;j++){
  let x=.0273*(j-1.5)
  g.cyl(x,.011,-.062,.0094,.013,brass,21,.002)
  g.ball(x,.017,-.062,.007,.0054,.007,bakelite,16)
 }
 g.box(0,.008,-.114,.16,.009,.052,brass,.0011)
 g.print(0,.0127,-.114,.147,.048,P.foghorn,X,back)
 for(let k=0;k<4;k++){
  g.tube([[.216,-.064,-.106+k*.031],[.299,-.054,-.111+k*.034],[.316,-.033,-.187+k*.033],[.419,-.031,-.236+.019*k]],.007,k===0?brass:ink,8)
 }
 g.light(-.317,.618,.019,0xffddb2,.529,.183)
 g.light(.331,.163,-.153,0xffb081,.197,.081)
 g.pop()
}
export const boardProps={
 snipTray:{build:ticketBench,density:458,width:1280,macro:true,reflections:false,fog:[.03,.02,.01,.022],amb:[.039,.034,.023]},
 whistleUnit:{build:signalPress,density:301,width:1536,macro:true,reflections:false,fog:[.03,.02,.01,.022],amb:[.038,.043,.027]}
}
export const boardingParts={
 lowerPunch:g=>scissor(g,-1),upperPunch:g=>scissor(g,1),
 cutPaper:g=>ticketHoles(g,true),wholePaper:g=>ticketHoles(g,false),
 smallBell:g=>button(g,0x982519),bigBell:g=>button(g,0x216543),
 seagullLight:g=>g.ball(0,0,0,.0078,.0066,.0078,lamp(0xffa449,4.681),16)
}
export function boardingMotion(g,obj,opt){
 const {values:v=[],pressure:n=0,last:active,focus:j=2}=opt.macro||{}
 if(g.id==='snipTray'){
  for(let i=0;i<5;i++)obj(v.includes(i)?'cutPaper':'wholePaper',pose([.0418*(i-2),.002,1.039]))
  let x=(j-2)*.0418
  for(let s of [-1,1])obj(s===1?'upperPunch':'lowerPunch',pose([x,.002+s*.0088,1.095-.034*n],0,-s*.217*(1-n),0),{kind:4})
 }
 if(g.id==='whistleUnit'){
  for(let i=0;i<2;i++)obj(i?'bigBell':'smallBell',pose([(i-.5)*.194,.044-(i===active?n:0)*.015,1.017]))
  for(let j=0;j<v.length;j++)obj('seagullLight',pose([.0273*(j-1.5),.017,.938]))
 }
}
