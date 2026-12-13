import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.ts'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.ts'
import {plant,bowl} from './house.js'
import {receiver} from './objects.js'
import {pose,mat4,dir,pt,smooth,clamp,mix} from '../core/math.ts'
// These are real tabletop sets. The screen buttons below are projected from the optical axis.
const dialFace=(g)=>{
 const stop=TAU/13.2,r=.05671
 g.ring(0,.0015,0,.0716,.0021,chrome,112,10)
 g.ring(0,.0019,0,.0418,.00192,brass,100,10)
 for(let i=0;i<10;i++){
  const a=-.318-i*stop
  g.push(r*cos(a),0,r*sin(a),-a)
  g.ring(0,.003,0,.01263,.00189,brass,42,8)
  g.ring(0,.0039,0,.01184,.00084,chrome,34,5)
  g.box(0,.0011,-.01285,.018,.0034,.0021,brass,.00061,2)
  g.pop()
 }
 g.push(0,0,0,.765)
 g.lathe(0,0,0,[[.042,.0046,0,1],[.072,.0046,0,1]],brass,24,1.496,-.579)
 for(let a of [.54,.38,.222,.063])g.ring(0,.0055,0,.05+a*.021,.00058,chrome,28,6,1.146,-.478)
 g.pop()
}
function switchboard(g){
 g.push(0,0,1)
 g.actor('hatch','bulkhead',0,-50,0)
 g.box(0,-.044,0,1.71,.087,1.338,walnut,.016)
 g.push(.18,-.003,-.021,-.061)
 for(let i=0;i<4;i++){
  g.box(0,.005+i*.00042,0,.254+i*.004,.002,.32,paper)
 }
 g.print(0,.008,0,.246,.32,P.ledger,X,back)
 g.pop()
 g.push(-.064,.008,.056,-.721)
 g.box(-.147,0,-.064,.212,.011,.121,paper)
 g.print(-.147,.006,-.064,.21,.119,P.sunset,X,back)
 g.pop()
 phone(g,true,false,true)
 g.push(-.221,.034,-.16,.844,0,PI)
 receiver(g)
 g.pop()
 g.light(-.419,.407,.081,0x9bd7ff,.543,[.111,.061,.03],.954)
 g.light(.237,.371,.406,0xffe1a8,.269,.072,.458)
 g.light(.127,.461,-.45,0xff8353,.898,.161,.697)
 g.light(.187,.037,.147,0xfd9338,.095,.043,.636)
 g.pop()
}
const redClay=M(1,[1.141,.321,.182],.215,.283,.04)
const cobalt=M(1,0x273d80,.136,.29,.194)
function glazed(g,small){
 const R=small?.0771:.083
 const base=small?redClay:enamel,paint=small?brass:cobalt
 g.push(0,.001,0)
 const path=[[.34,0],[.42,0],[.49,.01],[.49,.071],[.461,.106],[.51,.137],[.717,.287],[.857,.444],[.929,.571],[.984,.771],[1,.925],[1,.946],[.984,.964],[.955,.957],[.943,.927],[.932,.754],[.885,.607],[.803,.431],[.642,.291],[.452,.212],[.37,.202],[.06,.197],[0,.197]].map(([a,b])=>[a*R,b*R])
 g.lathe(0,0,0,path,base,72)
 for(let [r,h,v] of [[1,.942,.018],[.995,.813,.018],[.921,.831,.017],[.921,.781,.012]])g.ring(0,R*h,0,R*r,R*v,paint,72,7)
 if(small){
  g.disc(0,.205*R,0,R*.402,decal(P.bunny,.637,.211),44,1,true)
  for(let j=0;j<13;j++)g.push(0,0,0,j*TAU/13)
   .ball(0,.635*R,.881*R,.026*R,.027*R,.027*R,brass,10,6).pop()
 }else{
  for(let j=0;j<12;j++){
   g.push(0,.577*R,0,j*TAU/12).push(0,0,.865*R,0,-.416)
   for(let h of [-1,1])g.push(h*.0041,0,0,0,0,-h*.568).ball(0,.00061,0,.00157,.0079,.00078,cobalt,14,6).pop()
   g.ball(0,-.003,0,.0027,.0024,.00087,cobalt,12,6)
   g.pop().pop()
  }
  g.ring(0,R*.207,0,.0221,.0011,cobalt,78,7)
 }
 g.pop()
}
function chop(g){
 g.box(.083,.008,0,.021,.016,.046,enamel,.005,3)
 for(let l of [-1,1]){
  g.push(0,.013,l*.008,-.013*l,0,-half+.074)
  g.lathe(0,0,0,[[.0013,-.118],[.0019,-.116],[.0036,.021],[.0051,.071],[.0052,.111],[.0031,.113],[0,.113]],bark,12)
  g.cyl(0,.081,0,.00536,.066,M(1,0x742a14,.284,.136),14,.00073)
  for(let n of [.052,.057,.093,.1,.109])g.cyl(0,n,0,.00561,.00196,brass,14)
  g.pop()
 }
}
function supper(g){
 g.push(0,0,1)
 const flower=M(32+P.flowers,0xf7dac1,.538,.784)
 g.box(0,-.045,0,2.22,.072,1.27,wood,.006)
 g.plane(0,0,0,2.24,1.27,flower,X,back)
 g.push(0,0,0,.056)
 plant(g,.472,.002,-.287,.087,17)
 mug(g,-.319,.001,-.115,.044,enamel)
 mug(g,-.423,.001,-.207,.045,redClay)
 plant(g,-.512,.002,.231,.081,12)
 for(let i of [0,1]){
  g.push(0,.001,(i?1:-1)*.195,i?0:PI)
  g.cyl(.097,.007,.003,.074,.013,ivory,55,.0032)
  g.ring(.097,.013,.003,.067,.0026,cobalt,51,7)
  for(let k=0;k<(i===0?3:6);k++){
   g.push(.097,.024,.001,k*2.399).ball(.029,.002*k,0,.019,.012,.025,k%2?redClay:fire,15,8).pop()
  }
  g.actor('bowl'+i,'large',-.074,.002,.002)
  g.actor('stick'+i,'chops',0,.002,.117)
  // These silhouettes only cast light onto the cloth. Bowls of the two sizes share the footprint.
  const mask=M(0,0xefd393,1,.73,0,0,9)
  g.cyl(-.074,.033,.002,.067,.062,mask,29)
  for(let s of [-1,1])g.rod([-.115,.011,.117+.008*s],[.115,.011,.117+.008*s],.004,mask,7)
  g.pop()
 }
 g.pop()
 g.light(-.448,.589,-.531,0xffd495,.98,.182)
 g.light(.589,.558,.26,0xffdfb8,.546,.159)
 g.light(.111,.18,-.623,0xff8232,.457,.092)
 g.pop()
}
function cassetteHero(g){
 const black=M(0,0x343235,.104,.358,.106),border=M(1,0x111617,.199,.34,.14)
 g.box(0,0,0,.423,.267,.053,black,.009,5)
 for(let s of [-1,1]){
  g.push(0,0,0,s===1?0:PI)
  g.box(0,.015,.026,.414,.228,.0031,black,.001)
  g.print(0,.017,.028,.371,.178,s>0?P.tapeSide0:P.tapeSide1)
  g.box(0,-.003,.028,.304,.061,.006,black,.003)
  for(let a of [-1,1]){
   g.push(.091*a,-.004,.031,0,half)
   g.cyl(0,0,0,.031,.004,ink,44)
   g.ring(0,.002,0,.031,.0022,gun,48)
   g.ring(0,.002,0,.024,.0039,ivory,48)
   for(let k=0;k<6;k++)g.push(0,0,0,k*TAU/6).box(0,.002,.017,.006,.004,.011,ivory,.00078).pop()
   g.pop()
   for(let t of [-1,1]){
    g.push(.192*a,.114*t,.027,0,half)
    g.cyl(0,0,0,.0085,.005,border,22)
    g.cyl(0,.0011,0,.0053,.004,chrome,22,.0006)
    for(let r of [0,half])g.push(0,0,0,.414+r).box(0,.0034,0,.009,.001,.0017,ink).pop()
    g.pop()
   }
   for(let j=0;j<11;j++)g.box(a*.2,.079-.016*j,.028,.008,.007,.0019,ink)
  }
  g.box(0,-.003,.031,.104,.046,.006,copper,.003)
  g.box(0,-.003,.033,.081,.04,.005,ink,.0021)
  for(let j=0;j<9;j++)g.box(-.029+j*.0076,.013,.036,.0013,j%2?.009:.005,.0013,cream)
  g.box(0,-.106,.031,.271,.053,.01,black,.004)
  for(let j=0;j<8;j++)g.box(0,-.088-.005*j,.036,.244,.0017,.0017,border)
  for(let h of [-.11,-.053,.053,.11]){
   g.push(h,-.117,.036,0,half)
   g.cyl(0,.0004,0,.009,.0017,border,21)
   g.ring(0,.001,0,.01,.00081,gun,23)
   g.pop()
  }
  g.pop()
 }
 for(let s of [-1,1]){
  g.box(.174*s,.134,0,.049,.002,.036,s>0?gun:solid(0x070507))
  g.box(.174*s,.135,0,.031,.002,.031,s>0?black:solid(0x040507))
 }
 g.print(-.147,.137,0,.026,.026,P.bunny,left,Z)
}
export const closeMeshes={disc:dialFace,large:g=>glazed(g,false),little:g=>glazed(g,true),chops:chop,original:cassetteHero}
function tapeRoom(g){
 g.box(0,-.234,1,3.261,.064,2.891,walnut,.012)
 g.push(-.49,-.198,.979,-.257)
 g.box(0,0,0,.394,.017,.469,paper)
 g.print(0,.009,0,.347,.443,P.ledger,X,back)
 cassette(g,-.041,.01,.001,.21)
 g.pop()
 g.push(.399,-.2,1.226,.167)
 g.box(0,.012,0,.291,.017,.337,green)
 g.print(0,.024,0,.243,.23,P.diver,X,back)
 g.pop()
 g.actor('turn','original',0,.065,1)
 g.light(.53,.119,.531,0xff9e53,.576,.11,.821)
 g.light(-.446,.528,1.051,0xe7f7ff,.814,.23)
 g.light(.362,.297,1.675,0xffc896,.412,.182,1.051)
}
export const closeSets={
 clothclose:{build:supper},dialclose:{build:switchboard},tapeclose:{build:tapeRoom}
}
for(let x of Object.values(closeSets))Object.assign(x,{macro:true,reflections:false,density:236,width:1536,fog:[.017,.015,.01,.035],amb:[.043,.031,.024]})
export function closeParts(g,obj,opt){
 let t=opt.time||0,q=opt.macro||{},v=q.values||[0,0,0],rot=q.rot??v[0],slide=smooth(0,1,q.drop??1)
 for(let {id,mesh,matrix:m} of g.actors){
  const at=(p,y=0,x=0,z=0,s=1)=>pose(p,y,x,z,s,mat4.clone(m))
  if(id.startsWith('reel'))obj(mesh,at(null,v[0]*(id==='reel1'?.712:.657)))
  if(id==='dial')obj(mesh,at(null,-(q.wheel||0)))
  if(id==='turn'){
   let k=sin(rot*PI),zoom=q.zoom??v[1]
   obj(mesh,at([.04*k,-.061+.104*zoom,.052+.117*zoom],(rot+.036)*PI,-.686+1.239*zoom,-.061,1))
  }
  if(id.startsWith('bowl')){
   let j=Number(id[4]),t=j===0?v[0]:1-v[0]
   obj(t?'little':'large',at([0,.04*(1-slide),0],0,0,(1-slide)*-.087))
  }
  if(id.startsWith('stick')){
   let j=Number(id[5])
   obj(mesh,at([0,.011*(1-slide),0],(q.sticks?.[j]??v[j+1])*PI))
  }
 }
}

function reel(g){
 const alu=M(1,0xf8eee0,.176,.318,.648)
 g.cyl(0,0,0,.099,.007,ink,62,.001)
 g.cyl(0,.017,0,.081,.017,tint(bark,0x633d18),64)
 for(let j=0;j<18;j++)g.ring(0,.026,0,.045+.0019*j,.00036,j%2?copper:walnut,49,4)
 for(let r of [.042,.091,.098])g.ring(0,.03,0,r,.002,alu,76)
 for(let j=0;j<4;j++){
  g.push(0,0,0,j*half)
  g.box(0,.029,.06,.039,.005,.066,alu,.002)
  g.cyl(0,.032,.027,.004,.003,gun,17,.0005)
  g.pop()
 }
 g.cyl(0,.028,0,.043,.008,alu,73,.001)
 g.cyl(0,.032,0,.015,.007,ink,40,.003)
 for(let i of [-1,1])g.box(i*.005,.039,0,.007,.006,.017,gun,.0027,3)
}
function recordDesk(g){
 g.push(0,0,1)
 g.box(0,-.114,0,3.352,.074,1.871,bark)
 const alu=M(1,0xb0b9b1,.281,.471,.442)
 g.box(.018,-.026,0,.637,.109,.503,bakelite,.013,3)
 g.box(0,.028,0,.594,.024,.486,alu,.009)
 g.box(0,.042,-.112,.531,.012,.247,gun,.005)
 for(let i of [-1,1]){
  g.box(i*.308,.011,.004,.031,.109,.511,walnut,.007)
  g.actor('reel'+i,'spool',i*.132,.051,-.117)
  g.cyl(.235*i,.063,-.029,.009,.031,chrome,35,.001)
  g.rod([i*.208,.069,-.146],[i*.24,.069,-.031],.0035,walnut,5)
  g.rod([i*.239,.069,-.031],[i*.171,.069,.023],.0036,bark,5)
  g.box(.167*i,.061,.002,.087,.022,.054,ink,.006)
  g.box(.167*i,.076,.002,.051,.013,.029,gun,.003)
  g.cyl(i*.214,.05,.148,.029,.037,alu,53,.002)
  g.cyl(i*.214,.072,.148,.027,.007,bakelite,53,.002)
  for(let n=0;n<24;n++){
   g.push(i*.214,.062,.148,.2+n*.239)
   g.box(0,-.019,.037,.00084,.004,.006,ink)
   g.box(0,.001,.029,.0015,.014,.002,ink)
   g.pop()
  }
  g.push(i*.214,.074,.148,-i*.82).box(0,.002,-.014,.002,.003,.023,ivory).pop()
  g.box(i*.222,.048,.052,.057,.017,.036,ink,.006,2)
  g.print(i*.222,.057,.052,.05,.028,P.meter,X,back,.467)
  for(let j of [-1,1])g.cyl(i*.279,.041,j*.213,.006,.004,gun,15)
 }
 g.box(0,.053,-.01,.193,.024,.065,bakelite,.008,3)
 g.print(0,.0654,-.01,.125,.048,P.reel,X,back,.222)
 g.box(0,.052,.076,.346,.027,.079,ink,.006,2)
 for(let j=0;j<7;j++){
  g.box((j-3)*.043,.058,.181,.041,.042,.092,j===6?red:j===5?ink:ivory,.005,3)
  for(let a=0;a<6;a++)g.box((j-3)*.043,.079,.196+a*.004,.037,.002,.0011,j===6?red:gun)
 }
 g.light(-.458,.671,-.94,0xff9854,.962,.23)
 g.light(-.026,.843,.091,0xffe4c0,.58,.261)
 g.light(.593,.19,.312,0xaad8ff,.353,.155)
 g.pop()
}
closeMeshes.spool=reel
closeSets.playerclose={...closeSets.tapeclose,build:recordDesk}
// The office plays a C60 cassette. Save the wider open-reel machine for the 
// transmitter's master recording later on.
function hub(g){
 g.cyl(0,0,0,.012,.006,ink,38,.0003)
 g.ring(0,.003,0,.0095,.0015,ivory,48,7)
 g.cyl(0,.004,0,.0066,.004,gun,16,.0004)
 for(let i=0;i<6;i++){
  g.push(0,.004,0,i*TAU/6)
  g.box(0,0,.008,.003,.003,.0045,ivory,.0006)
  g.pop()
 }
 g.cyl(0,.004,0,.0029,.004,chrome,16,.0006)
}
function fieldDeck(g){
 const steel=M(1,0xdcdbd1,.293,.28,.57)
 const plum=M(2,0x7d2116,.13,.31,.17)
 const caseBlack=M(1,0x1e201e,.303,.221,.015)
 const panel=M(0,[1.03,1.16,1.171],.661,.344,.51)
 g.push(0,0,1)
 g.box(0,-.048,0,2.591,.053,1.876,walnut)
 g.box(0,.015,0,.431,.067,.308,ink,.009)
 g.box(0,.051,0,.429,.026,.298,panel,.006)
 for(let k of [-1,1]){
  g.box(k*.215,.039,0,.015,.062,.321,bark,.003)
  g.box(k*.203,.061,.007,.004,.012,.28,steel,.001)
  for(let n of [-1,1]){
   g.cyl(k*.191,.065,n*.132,.0037,.003,gun,18,.00035)
   g.push(k*.191,.067,n*.132,.47).box(0,.0001,0,.00087,.001,.0064,ink).pop()
  }
 }
 g.push(-.063,.067,-.038)
 g.box(0,.001,0,.25,.013,.184,ink,.005)
 g.box(0,.009,0,.23,.012,.165,rubber,.003)
 g.box(0,.016,0,.206,.012,.131,caseBlack,.0028)
 g.print(0,.0223,-.042,.171,.043,P.tapeSide1,X,back,.071)
 g.box(0,.022,.002,.127,.004,.034,gun,.005)
 g.box(0,.025,.002,.041,.0019,.017,bark)
 for(let k of [-1,1]){
  g.actor('reel'+k,'hub',k*.042,.025,.002)
  for(let n of [-1,1]){
   g.cyl(k*.092,.023,n*.055,.003,.002,fuse,15)
   g.box(k*.092,.024,n*.055,.004,.0008,.0009,ink)
  }
 }
 for(let j=0;j<4;j++)g.box(0,.023,.025+.0041*j,.193,.001,.0036,j===0?cream:j===1?brass:j===2?plum:gun)
 g.box(0,.027,.054,.117,.011,.021,coal,.0016)
 for(let j=0;j<4;j++)g.cyl((j-1.5)*.033,.031,.054,.004,.004,gun,22)
 for(let k of [-1,1])g.cyl(k*.066,.028,.056,.005,.011,chrome,23)
 g.pop()
 g.push(.128,.069,-.087)
 for(let k=0;k<2;k++){
  g.push(0,0,k*.034)
  g.box(0,0,0,.101,.011,.034,ink,.0017)
  g.print(0,.006,0,.09,.03,P.meter,X,back,.667)
  g.push(.006,.007,.013,.27+.396*k)
  g.box(0,0,-.012,.00085,.0007,.024,plum)
  g.pop().pop()
 }
 g.print(0,.003,.068,.084,.028,P.reel,X,back,.187)
 g.pop()
 for(let n=0;n<2;n++){
  g.push(.094+n*.061,.065,.026,n*.726-.789)
  g.cyl(0,.008,0,.021,.017,steel,46,.0014)
  g.cyl(0,.016,0,.019,.004,bakelite,44,.0011)
  for(let j=0;j<36;j++)g.push(0,.007,0,j*TAU/36).box(0,0,.021,.001,.011,.001,ink).pop()
  g.box(0,.019,.011,.0013,.001,.012,ivory)
  g.pop()
 }
 g.box(-.062,.065,.097,.251,.006,.054,caseBlack,.0021)
 for(let j=0;j<6;j++){
  g.push(-.164+j*.04,.071,.098)
  let m=j===5?plum:j===1?steel:gun
  g.box(0,.001,0,.036,.024,.046,m,.002)
  for(let k=0;k<6;k++)g.box(0,.013,.004+.0027*k,.034,.0017,.0015,m)
  if(j===5)g.cyl(0,.014,-.009,.004,.001,cream,25)
  else if(j===1)g.box(0,.013,-.009,.007,.002,.007,ink)
  else if(j===0)for(let a of [-1,1])g.box(a*.002,.013,-.009,.0017,.002,.009,ivory)
  else for(let n=0;n<(j===4?1:2);n++){
    g.push(-.003+n*.007,.013,-.01,j===2?0:PI)
    for(let h of [-1,1])g.push(0,.0002,h*.002,0,0,0).push(0,0,0,-h*.537)
     .box(0,0,0,.006,.001,.0016,ivory).pop().pop()
    g.pop()
  }
  g.pop()
 }
 g.box(.124,.065,.094,.073,.005,.038,ink,.003)
 for(let j=0;j<3;j++)g.cyl(.103+j*.02,.069,.094,.0047,.006,j===0?lamp(0xff391b,4.41):j===1?red:bark,21,.0008)
 g.light(.104,.078,.094,0xff7231,.004,.01)
 g.glow(.104,.076,.094,0xff4320,.063,.47)
 for(let j=0;j<17;j++)g.box(.128,.065,.116+j*.0017,.096,.001,.00097,ink)
 g.tube([[.024,.04,-.121],[.024,.04,-.187],[.003,.031,-.247],[-.065,.009,-.299],[-.164,.004,-.335],[-.329,.004,-.41]],.006,rubber,12)
 g.push(-.334,-.015,-.02,.14)
 book(g,0,0,0,.156,.016,.21,green,-.24,true)
 cassette(g,0,.023,0,.074,1)
 g.pop()
 mug(g,.321,-.018,-.04,.056,green)
 g.light(-.348,.398,-.281,0xffad6a,.342,.154)
 g.light(-.184,.349,.159,0xfff1c1,.31,.233)
 g.light(.422,.437,.156,0xaadced,.324,.141)
 g.pop()
}
closeMeshes.hub=hub
closeSets.casclose={...closeSets.tapeclose,build:fieldDeck}
