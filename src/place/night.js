import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.ts'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.ts'
export function night(g){
 const W=5.18,D=6.87,H=3.03,L=-W*.5,R=-L,rm=g.rng
 g.floor(0,D/2,W,D,0,'wet').tag('desk',0,2.16,W,4.42)
 // The damp inner wall is split into structural bays, each with continuous riveted seams.
 g.plane(0,0,D/2,W,D,M(3,0xc3ccce,1.58,.26,.38,0,1),X,back)
 g.plane(0,H,D/2,W,D,hull,X,Z)
 g.push(0,0,.002)
 threshold(g,L,R,H)
 g.pop()
 for(let s of [-1,1]){
  g.push(s*R,0,D/2,-s*half)
  if(s!==-1||!g.def.ocean)wall(g,D,H)
  g.pop()
  for(let j=0;j<=5;j++){
   let z=.19+j*D*.187
   g.box(s*(R-.046),.126,z,.094,.256,.059,hull,.004)
   g.box(s*(R-.046),2.75,z,.092,.55,.109,hull,.006)
  }
  g.block(s*R,D/2,.11,D)
 }
 g.push(0,0,D,PI);wall(g,W,H);g.pop()
 g.block(0,D,W,.158)
 g.push(L,0,1.41,half)
 if(!g.def.ocean)porthole(g,.03,1.695,.002,.512)
 electricBox(g,.922,1.132,.011,.262,.375,hull)
 bundle(g,[[.922,.985,.084],[.922,.702,.084],[.863,.579,.096],[.68,.5,.102],[.469,.487,.094],[.41,.402,.079],[.41,.1,.091]],3,.012,[ink,copper])
 g.print(-.018,1.011,.008,.84,.63,P.drip)
 g.pop()
 pipe(g,-2.08,1.48,.323,3,.112,hull,4)
 pipe(g,-1.789,1.512,.269,3.06,.046,gun,3)
 pipe(g,-2.391,1.51,.257,3.04,.051,rail,2)
 for(let j of [1.46,1.957])pipe(g,-2.098,j,.316,.092,.124,gun,0)
 valve(g,-2.08,1.351,.435,.136)
 g.item('needle',-2.08,1.351,.56,.192)
 bundle(g,[[-1.558,.02,.148],[-1.55,1.92,.145],[-1.535,2.23,.15],[-1.47,2.434,.15],[-1.301,2.591,.15,.7,.71],[-1.029,2.714,.15,0,1],[1.448,2.71,.15,0,1],[1.651,2.63,.15,-.8,.7],[1.765,2.515,.15],[1.827,2.236,.15],[1.826,1.8,.15]],5,.017,[gun,ink,ink,copper,ink])
 for(let y of [.52,1.991])panel(g,-1.55,y,.17,.236,.051,.07,hull,.011)
 g.block(-1.971,.305,1.002,.665)
 // Keep the player clear of the wiring without occluding the lever
 // inside the same broad collision proxy. The pipe still blocks sight.
 g.block(1.971,.23,1.324,.561,3,0,'soft')
 g.block(2.316,.286,.207,.207)
 g.push(1.803,1.531,.103);marking(g,.61,.189,P.station,gun);g.pop()
 electricBox(g,1.78,1.128,.089,.381,.431,green,1)
 pipe(g,2.316,1.51,.286,3,.103,zinc,3)
 g.item('switch',1.779,1.12,.274,.285)
 g.print(1.932,.648,.067,.729,.583,P.drip)
 g.actor('hatch','bulkhead',0,0,.011)
 // desk running along the left wall. Straight lines at the jamb draw the eye toward the phone.
 g.push(-1.919,0,2.944,half)
 desk(g,0,.819,0,1.783,1.06,M(10,0xada892,.661,.32,.28),1)
 g.push(-.014,.821,.26,-.029)
 book(g,0,0,0,.429,.022,.481,bark,0,true)
 g.pop()
 g.push(.426,.821,.113,-.99,0,0,1.07)
 phone(g)
 g.item('phone',0,.151,0,.247,1.98)
 g.pin('speaker',0,.26,0)
 g.pop()
 rack(g,.511,.821,-.105,.563,.247,.264,0)
 g.item('vu',.573,.929,.008,.161)
 deskLamp(g,.163,.819,-.346,-.348,false)
 mug(g,-.388,.82,.36,.041,zinc)
 g.push(-.182,.822,-.077,.323)
 g.cyl(0,.018,0,.097,.031,gun,28,.006)
 g.cyl(0,.034,0,.089,.006,ink,28)
 g.ring(0,.041,0,.094,.006,zinc)
 for(let j=0;j<15;j++)g.push(rm(-.051,.051),rm(.039,.05),rm(-.04,.04),rm(0,TAU),1.4).cyl(0,0,0,.006,.034,j%3?gun:brass,7).cyl(0,.014,0,.01,.009,gun,6).pop()
 g.pop()
 cassette(g,-.494,.821,.209,.16)
 g.item('reel',-.49,.867,.309,.149)
 photo(g,-.605,.821,.143,P.diver,-.24)
 g.item('portrait',-.604,.838,.142,.112)
 for(let j=0;j<4;j++)book(g,-.669,.818+j*.029,-.146,.238,.031,.316,[gun,cloth,green,red][j],rm(-.16,.23),j===3)
 g.item('receipt',-.67,.974,-.142,.166)
 g.push(.188,.849,.238,-.264)
 g.rod([0,0,-.089],[0,0,.067],.0058,fadedGraphite(),6)
 g.tube([[0,0,.066,.006],[0,0,.076,.0027],[0,0,.081,.0008]],.004,wood,8)
 g.cyl(.128,-.024,.124,.023,.008,brass,20,.002)
 g.rod([0,0,.077],[0,0,.082],.002,ink)
 for(let i of [0,1])g.rod([0,0,-.084+i*.008],[0,0,-.078+i*.008],.0064,i?brass:red,10)
 g.pop()
 function fadedGraphite(){return M(2,[1,.578,.118],.045,.41)}
 g.push(-.21,.847,.398,.21,0,0,.693)
 photo(g,0,0,0,P.child,.2,.19)
 g.pop()
 g.push(.676,.824,.289,.031,-1.57)
 g.print(0,0,0,.174,.071,P.closed);g.pop()
 g.pop()
 chair(g,-1.031,0,3.315,-1.923,fuse,green)
 g.block(-2.296,1.928,.41,.259,1.136)
 g.item('port',L+.227,1.565,1.418,.53,2.38)
 g.light(-1.831,1.039,2.21,0xff371a,.028,.012,.84)
 g.light(-1.579,1.599,2.143,0xffc178,.262,.043,2.05)
 g.light(-1.273,1.329,3.195,0x86d1f2,.113,.036,1.446)
 g.light(-.238,2.468,3.411,0x89b4a6,.194,[.691,.06,.29],.61)
 g.light(1.964,1.461,.87,0xffb85f,.122,.14,.86)
 // deeper mixing booth and transfer corridor
 booth(g,R,D,H)
}
export function wall(g,w,h,m=green){
 let n=ceil(w/1.45)
 g.plane(0,h/2,0,w,h,m)
 g.push().detail(16)
 for(let y of [.143,h*.32,h-.205]){
  g.box(0,y,.011,w,.054,.022,m,.002)
  for(let j=0;j<3*n;j++)bolt(g,(j/(3*n)-.48)*w,y,.023,.013,gun,6)
 }
 for(let j=0;j<=n;j++){
  let x=(j/n-.5)*w
  g.box(x,h/2,.025,.054,h,.05,hull,.006)
  for(let i=0;i<7;i++)bolt(g,x,(i+.5)*h/7,.05,.014,hull,6)
  if(j<n)g.print(x+w/n*.46,h*.909,.005,w/n*.81,.466,P.drip)
 }
 g.box(0,.039,.043,w,.079,.086,hull,.004)
 g.pop()
}
function booth(g,R,D,H){
 for(let j=0;j<4;j++){
  let z=1.01+j*1.71
  g.box(0,H-.083,z,R*2,.159,.103,zinc,.01)
  g.box(0,H-.146,z,R*2,.027,.164,hull,.006)
 }
 for(let j=0;j<4;j++)pipe(g,1.493+j*.198,H-.18,D*.5,D,.058,j%2?gun:rail,6,1)
 for(let j of [-1,1])pipe(g,-2.254+j*.078,H-.184,D*.5,D,.045,j>0?copper:gun,6,1)
 strip(g,-.243,H-.181,2.719,1.02,0,0x87cfd3,0)
 strip(g,-.81,H-.174,5.681,1.281,0,0xffd8a1,1.58)
 g.push(0,0,4.26)
 g.box(-1.679,1.505,0,1.82,3.03,.114,hull)
 g.box(1.688,1.505,0,1.81,3.03,.114,hull)
 for(let j of [-1,1]){
  g.block(1.673*j,0,1.821,.18)
  g.box(.828*j,1.26,0,.135,2.52,.178,zinc,.027)
 }
 g.box(0,2.702,0,1.78,.652,.18,zinc)
 g.push(0,2.611,-.109,PI);marking(g,.482,.144,P.shift);g.pop()
 g.push(0,2.61,.109);marking(g,.768,.181,P.station);g.pop()
 g.push(1.68,1.793,-.153,PI)
 g.push(0,0,-.026,0,half)
 g.cyl(0,0,0,.188,.061,gun,56,.009)
 g.cyl(0,.064,0,.209,.07,zinc,72,.007)
 g.ring(0,.096,0,.198,.006,gun,70,9)
 g.ring(0,.102,0,.181,.005,brass,70,9)
 g.disc(0,.100,0,.1779,decal(P.clock,.28,.063),80,1,true)
 for(let j=0;j<4;j++){
  let a=j*half+.66
  g.cyl(.19*sin(a),.099,.19*cos(a),.004,.006,brass,11)
 }
 g.pop()
 g.box(.0,.19,-.021,.058,.077,.033,gun,.003)
 bolt(g,0,.216,.011,.013)
 g.pop()
 g.item('clock',1.68,1.736,-.216,.214,2.77)
 g.push(-1.648,1.601,-.103,PI)
 g.box(0,0,0,.883,.693,.091,bark,.026)
 g.box(0,0,.042,.833,.638,.018,tint(wood,0xd4c9b4))
 for(let j=0;j<3;j++)poster(g,j*.211-.197,.026-cos(j*2)*.069,.061+j*.004,.184,.291,P.ledger,(j*.1)-.09)
 poster(g,.24,-.129,.089,.238,.15,P.father,-.073)
 g.item('roster',0,0,.093,.43)
 g.pop().pop()
 g.tag('bay',0,5.55,R*2,2.53)
 g.push(-R+.51,0,5.51,half);desk(g,0,.777,0,1.997,.713,zinc)
 rack(g,-.556,.778,.071,.735,.317,.36,1)
 rack(g,-.531,1.092,.063,.716,.19,.351,2)
 rack(g,.22,.778,0,.728,.277,.31)
 book(g,.614,.779,.179,.307,.034,.328,green,-.16,true)
 g.item('log',.621,.819,.191,.219)
 deskLamp(g,.804,.778,-.197,-.661)
 g.pop()
 g.push(R-.447,0,1.679,-half)
 for(let j=0;j<3;j++){
  g.push((j-1)*.551,0,0)
  panel(g,0,1.116,0,.537,2.203,.658,gun,.031)
  g.box(0,1.139,.338,.489,2.121,.034,marine,.008)
  for(let k=0;k<6;k++)g.box(0,1.847+k*.039,.361,.352,.018,.011,ink)
  g.box(-.16,1.102,.386,.038,.181,.072,brass,.011)
  g.print(0,1.589,.359,.108,.055,P.calls)
  g.block(0,0,.532,.749)
  g.pop()
 }
 g.item('locker',.11,1.206,.361,.498)
 g.pop()
 g.push(R-.16,0,3.286,-half)
 for(let s of [-1,1])pipe(g,.378*s,1.491,0,3.05,.067,gun)
 panel(g,0,1.281,.018,.509,.899,.168,cream)
 dial(g,0,1.469,.128,.14,gun,P.meter)
 g.print(0,1.209,.105,.291,.098,P.press)
 g.item('depth',0,1.323,.173,.37)
 g.pop()
 g.push(R-.201,0,5.482,-half)
 for(let s of [-1,1])pipe(g,.887*s,1.504,.012,3.07,.116,gun,4)
 panel(g,0,1.244,.067,1.588,2.486,.212,hull,.059)
 frameLift(g)
 g.block(0,0,2.31,.466)
 g.item('lift',-.601,1.216,.244,.276)
 g.pop()
 g.push(-.116,0,D-.328,PI)
 for(let j=0;j<4;j++){
  g.push(-.93+.62*j,0,0)
  panel(g,0,1.18,.023,.617,2.346,.488,gun,.021)
  for(let i=0;i<5;i++)rack(g,0,.208+i*.391,.331,.556,.381,.171,(i+j)%3,hull)
  g.pop()
 }
 g.block(0,0,2.51,.688)
 g.pop()
 g.pin('horizon',0,1.194,-.155).pin('start',.859,0,5.61)
 g.item('boat',.373,.093,1.578,.211,2.096)
}
function frameLift(g){
 for(let s of [-1,1]){
  g.box(s*.319,1.113,.193,.625,2.191,.045,gun)
  g.box(s*.397,1.619,.221,.322,.449,.025,ink,.01)
  g.print(s*.397,1.619,.238,.289,.419,P.grate)
  g.box(s*.685,1.184,.234,.141,2.344,.109,zinc,.028)
 }
 g.print(0,2.351,.182,.793,.183,P.lift)
 g.box(-.69,1.216,.311,.15,.291,.109,gun,.019)
 bulb(g,-.69,1.261,.372,.031,0xff482e,4)
 g.light(-.713,1.26,.461,0xff382a,.087,.021,.741)
}
