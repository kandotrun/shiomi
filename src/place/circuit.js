import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.js'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.js'
import {cement,pool,yellow,faded,pedal,cat,edge,warn,arrow,rails,deck,shutter,toll,drum,ropeDrop,festoon,routeSign} from './routes.js'
import {aqua,bare,oxide,chalky,contact,creamCord,tin,jar,vinyl,cementGreen,rind,signed,cage,coil,chain,wallSeam,handwheel,switches,breaker,snare,toolbox,boots,glassBottle,gasBottle,shipLocker} from './deepsea.js'
import {pose} from '../core/math.ts'
// The five cloth cords climb over each other in three courses. A real gap at
// each crossing matters: their occlusion is itself the clue.
const inherited=M(1,0x533a25,.128,.53,.38),thread=M(10,0x9c7a47,.048,.628,.016)
const teal=M(2,0x27433f,.388,.359,.328),bronze=M(1,0x885421,.316,.215,.685)
const redInsulator=M(1,0x702721,.184,.227,.137)
function tracer(g){
 g.push(0,0,1)
 g.plane(0,0,-.196,2.311,1.991,marine)
 for(let d of [-1,1]){
  for(let x of [-.334,-.092,.153,.29]){
   pipe(g,x,d*.532,-.132,.481,.041,x<0?ink:bronze,4)
   g.cyl(x,d*.409,-.112,.054,.093,brass,12,.01)
  }
  g.tube([[d*.396,-.26,-.084],[d*.542,-.06,-.089],[d*.564,.221,-.113],[d*.521,.618,-.124]],.041,gun,9)
 }
 g.box(0,.0,-.091,.883,.731,.152,teal,.041)
 g.box(0,.0,-.018,.829,.683,.063,inherited,.024)
 g.box(0,.0,-.011,.797,.656,.051,gun,.021)
 for(let i of [-1,1])for(let j of [-1,1]){
  bolt(g,i*.391,j*.308,.016,.008,bronze)
  g.print(i*.324,j*.214,.016,.202,.156,P.rust)
  for(let m=0;m<6;m++)g.box(i*.383,j*(.049*m+.032),.017,.016,.003,.007,contact)
 }
 for(let side of [-1,1]){
  let y=side*.263
  g.box(0,y,.022,.762,.114,.021,teal,.009)
  for(let i=-2;i<=2;i++){
   const x=i*.147
   let to=side<0
   if(!to){
    g.box(x,y+.029,.036,.118,.036,.008,ivory,.003)
    for(let k of [-1,1])bolt(g,x+k*.05,y+.029,.041,.0023,gun)
   }
   g.push(x,y+(to?.009:-.026),.044,0,half)
   g.cyl(0,.0,0,to?.048:.032,.039,ink,24,.006)
   g.cyl(0,.019,0,to?.041:.026,.022,bronze,12,.004)
   g.cyl(0,.032,0,to?.033:.017,.023,bakelite,21,.003)
   g.ring(0,.039,0,to?.031:.015,.0033,contact,26,7)
   if(!to)g.cyl(0,.047,0,.011,.018,brass,8)
   g.pop()
   if(to){
    g.box(x,-.297,.033,.103,.013,.013,gun,.003)
    bulb(g,x+.056,-.254,.048,.009,0xab1b09,.329)
   }
  }
 }
 for(let j=0;j<5;j++){
  let m=j,x=(j-2)*.147
  let points=[[x,.237,.094],[x,.226,.101],[x,.203,.093],[x,.185,.071]]
  for(let b=0;b<3;b++){
   let y=.185-b*.124
   let right=(m+b)%2===1,to=right?min(4,m+1):max(0,m-1)
   for(let k=1;k<=16;k++){
    let t=k/16,curve=t*t*(3-2*t)
    let z=.071+(to===m?.0052:right?.022:-.018)*sin(t*PI)**2
    points.push([x+curve*(to-m)*.147+sin(t*PI)*sin(19*j+b)*.0029,y-.124*t,z])
   }
   x=(to-2)*.147
   m=to
  }
  points.push([x,-.203,.079],[x,-.223,.096],[x,-.246,.101],[x,-.255,.096])
  g.tube(points,.0103,thread,10)
  for(let sign of [-1,1]){
   let x=((sign>0?j:m)-2)*.147
   g.push(x,sign>.1?.188:-.189,.074,0,sign*(sign>0?.55:.48))
   g.cyl(0,0,0,.0119,.021,sign>0?bronze:ink,16,.001)
   g.cyl(0,.0,0,.0124,.006,contact,15)
   g.pop()
  }
 }
 g.light(-.438,.413,.519,0xffda94,.351,.172)
 g.light(.494,.114,.533,0x89deec,.194,.111)
 g.light(-.091,-.338,.349,0xf67936,.134,.074)
 g.pop()
}
function lineman(g){
 g.push(.0,.0,.0,0,half)
 g.cyl(0,0,0,.014,.061,brass,13,.002)
 g.cyl(0,.029,0,.022,.034,redInsulator,16,.003)
 g.cyl(0,.054,0,.031,.023,bakelite,25,.005)
 for(let i=0;i<16;i++){
  let a=i*PI/8
  g.cyl(cos(a)*.029,.054,sin(a)*.029,.0031,.018,coal,7)
 }
 g.cyl(0,.068,0,.023,.009,inherited,18,.002)
 g.pop()
 g.box(0,.0,.074,.036,.004,.003,cream,.001)
}
export const relaySets={insideCase:{density:625,width:1536,macro:true,reflections:false,build:tracer,amb:[.034,.041,.036],fog:[.031,.018,.012,.037]}}
export const relayParts={lineman,liveGlow:g=>g.ball(0,0,0,.0094,.0094,.0091,lamp(0xff6233,5.68),17,11)}
export function traceMotion(g,obj,o){
 if(g.id!=='insideCase')return
 let m=o.macro||{}
 for(let i=0;i<5;i++){
  let x=(i-2)*.147,v=m.withdraw?.[i]||0
  obj('lineman',pose([x,-.254,1.084+v*.041],0,0,-v*1.57))
  if(v>.5)obj('liveGlow',pose([x+.056,-.254,1.049]))
 }
}
