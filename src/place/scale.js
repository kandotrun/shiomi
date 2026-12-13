import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.ts'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.ts'
import {weights,unbalanced} from '../play/load.ts'
import {pose} from '../core/math.ts'
const gray=M(5,[1.048,.986,.812],.381,.379,.48)
const metal=M(1,[1.331,.987,.578],.128,.29,.821)
const brick=M(2,[1.612,.257,.131],.197,.377,.342)
const face=M(10,[.264,.353,.341],.415,.44,.283)
const steel=M(0,[.584,.61,.641],.18,.271,.711)
const gunOil=M(1,0x302e28,.073,.239,.579)
function table(g){
 g.push(0,0,1)
 g.push().detail(97).box(0,0,-.231,3.712,1.981,.171,marine,.017).pop()
 g.box(0,.0,-.071,1.018,.826,.173,gray,.024)
 g.box(0,.0,.013,.963,.773,.04,face,.016)
 for(let s of [-1,1])for(let k of [-1,1])bolt(g,s*.455,k*.364,.034,.013,metal)
 g.box(0,.336,.037,.409,.117,.019,brass,.013)
 g.print(0,.336,.047,.359,.104,P.weighing)
 g.box(-.331,.231,.036,.148,.07,.029,brass,.007)
 g.box(.331,.231,.036,.148,.07,.029,brass,.007)
 g.print(-.331,.231,.051,.135,.062,P.loadSide)
 g.print(.331,.231,.051,.135,.062,P.massSide)
 dial(g,-.319,.102,.046,.107,steel,P.kg42,52)
 g.print(.333,.111,.038,.145,.052,P.markCorrect)
 g.rod([-.184,.036,.078],[.184,.036,.078],.011,metal,12)
 g.box(0,.165,.067,.383,.217,.053,ink,.026)
 g.box(0,.162,.089,.372,.208,.021,cream,.026)
 for(let j=-15;j<=15;j++){
  const a=j*.058,r=.173,x=sin(a)*r,y=.073+cos(a)*r
  g.push(x,y,.102,0,0,-a)
  g.box(0,.012,0,.00236,j%5===0?.032:.017,.003,j===0?brick:gunOil,.0008)
  g.pop()
 }
 for(let sign of [-1,1]){
  g.box(sign*.447,-.176,.067,.014,.294,.024,brass,.006)
  for(let i=-1;i<=1;i++){
   g.push(sign*.439,.074*i-.157,.079,0,0,half)
   g.cyl(0,0,0,.012,.014,steel,14,.003)
   g.pop()
  }
 }
 g.box(0,.174,.109,.004,.156,.004,brick,.001)
 for(let i=0;i<5;i++){
  const x=(i-2)*.167
  g.box(x,-.16,.043,.159,.287,.034,gray,.009)
  g.box(x,-.159,.063,.129,.257,.014,gunOil,.009)
  g.cyl(x,-.158,.082,.0124,.249,steel,12,.002)
  for(let k of [-1,0,1]){
   g.box(x,-.156+k*.079,.068,.151,.007,.009,k===1?brick:k===-1?metal:ink,.002)
  }
  for(let k of [-1,1]){
   bolt(g,x+.064*k,-.032,.062,.006,zinc)
   bolt(g,x+.064*k,-.286,.062,.006,zinc)
  }
 }
 g.box(0,.404,.092,.721,.048,.25,steel,.021)
 g.box(0,.378,.167,.592,.014,.064,lamp(0xffe2ae,2.572),.006)
 g.light(-.112,.356,.243,0xffd397,.048,[.184,.021,.054])
 g.light(-.362,-.271,.427,0xffdd98,.027,.163)
 g.light(.613,.017,.641,0x98c4da,.092,.137)
 g.pop()
}
export const balanceScale={build:table,density:542,width:1536,macro:true,reflections:false,amb:[.093,.086,.071],fog:[.03,.027,.026,.007]}
export const scaleParts={
 scaleHand(g){
  g.box(0,.079,0,.00485,.201,.0032,ink,.0015,3)
  g.push(0,0,0,0,half)
  g.cyl(0,0,0,.016,.017,metal,27,.003)
  g.cyl(0,.01,0,.009,.009,ink,9,.002)
  g.pop()
 },
 scalePilot(g){bulb(g,.0,.0,.0,.016,0x8fe93d,5)}
}
for(let w of weights){
 scaleParts['counter'+w]=g=>{
  g.box(0,0,0,.128,.077,.063,metal,.013,4)
  g.box(0,0,.028,.114,.067,.021,gunOil,.008)
  g.print(0,0,.0391,.092,.058,P['mass'+w])
  for(let j of [-1,1]){
   g.cyl(0,j*.037,-.014,.018,.022,metal,19,.004)
   for(let n=-2;n<=2;n++){
    g.box(j*.06,n*.008,.01,.013,.004,.039,steel,.001,2)
   }
  }
 }
}
export function scaleMotion(g,obj,o){
 if(g.id!=='scale')return
 const v=o.macro?.values||[0,0,0,0,0],delta=unbalanced(v)
 for(let i=0;i<5;i++)obj('counter'+weights[i],pose([(i-2)*.167,-.156-v[i]*.079,1.099]))
 obj('scaleHand',pose([.0,.074,1.12],0,0,.869*Math.tanh(delta/41)))
 if(abs(delta)<.2)obj('scalePilot',pose([.331,.046,1.049]))
}
