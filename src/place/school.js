import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.ts'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.ts'
import {cement,pool,yellow,faded,pedal,cat,edge,warn,arrow,rails,deck,shutter,toll,drum,ropeDrop,festoon,routeSign} from './routes.js'
import {plant,bowl} from './house.js'
import {earth,stucco,mortar,ash,wet,tar,plank,post,brick,bone,skyline,sash,tile,sod,navy,salmon,skyLights,facade,canopy,rooftop,ac,aerial,shopfront,power,drops,stack,scooter} from './town.js'
import {mat4,pose,smooth,clamp,mix} from '../core/math.ts'
import {receiver} from './objects.js'
const floor=M(15,[1.35,1.13,1.014],2.339,.327,.083)
const oldWall=M(10,0xe9deba,2.3,.612)
const timber=M(13,[1.173,1.063,.936],1.321,.274,.167)
const fadedOak=M(13,[.918,.763,.672],1.627,.428)
const milk=M(1,[.984,.887,.684],.194,.261,.082)
const enamelRail=M(2,0x616853,.42,.32,.432)
const cord=M(1,0xc1a880,.144,.572)
const ebony=M(14,[.636,.681,.774],.691,.147,.275)
const wine=M(17,[.711,.133,.159],.922,.793,.084)
const midnight=M(17,[.101,.231,.292],.36,.764,.084)
export function pupilDesk(g,x,y,z,a,backrest=true){
 g.push(x,y,z,a).detail(18)
 g.box(0,.683,0,.728,.035,.491,timber,.012)
 g.box(0,.562,-.177,.656,.148,.024,fadedOak,.004)
 g.box(0,.493,0,.654,.021,.364,enamelRail,.007)
 for(let j of [-1,1]){
  g.box(j*.329,.571,0,.022,.156,.374,timber,.007)
  g.cyl(.291*j,.34,-.047,.023,.667,enamelRail,10)
  g.cyl(.286*j,.227,-.046,.031,.421,sash,9)
  g.rod([.293*j,.034,-.236],[.293*j,.034,.226],.023,enamelRail,9)
  for(let k of [-1,1])g.box(.291*j,.028,.217*k,.069,.059,.072,rubber,.008)
  g.cyl(.307*j,.702,-.17,.009,.002,brass,13)
 }
 g.rod([-.284,.251,-.049],[.284,.251,-.049],.019,enamelRail,9)
 if(backrest){
  g.push(.025,0,.437,.041)
  g.box(0,.386,0,.421,.037,.397,timber,.012)
  for(let k of [-1,1]){
   g.rod([.174*k,.003,.156],[.174*k,.741,.228],.017,enamelRail,8)
   g.rod([.174*k,.003,-.156],[.174*k,.384,-.132],.016,enamelRail,8)
   g.rod([.174*k,.128,-.155],[.174*k,.128,.167],.013,enamelRail,7)
  }
  g.box(0,.698,.221,.418,.162,.034,timber,.014)
  g.pop()
 }
 g.pop()
}
function upright(g,x,y,z,a){
 g.push(x,y,z,a)
 g.block(0,-.027,1.612,.786,1.346)
 g.box(0,.657,-.137,1.494,1.298,.435,ebony,.018)
 g.box(0,1.31,-.14,1.54,.049,.494,walnut,.016)
 for(let j of [-1,1]){
  g.box(0,.44+j*.376,-.121,1.504,.056,.49,walnut,.009)
  g.box(.732*j,.778,.054,.078,.168,.669,ebony,.012)
  g.box(.732*j,.951,.061,.078,.087,.319,ebony,.017)
  g.cyl(.734*j,.396,.321,.036,.681,walnut,14,.017)
  g.cyl(.734*j,.322,.323,.038,.021,brass,13)
  g.box(.734*j,.078,.091,.091,.092,.606,ebony,.016)
  g.cyl(.734*j,.034,.319,.034,.064,gun,11)
  g.box(.622*j,1.086,.072,.028,.339,.109,walnut,.004)
 }
 g.box(0,.774,.214,1.44,.036,.361,walnut,.007)
 g.box(0,.77,.377,1.384,.013,.005,brass)
 for(let j=0;j<49;j++){
  let q=(j-24)*.02773
  g.box(q,.821,.214,.0267,.047,.257,milk,.0012)
  if(![2,6].includes(j%7))g.box(q+.0139,.857,.164,.0143,.044,.171,bakelite,.0024)
 }
 g.box(0,.917,.108,1.322,.096,.084,ebony,.01)
 g.box(0,.968,.158,.547,.026,.132,walnut,.008)
 g.push(.021,1.071,.146,-.053,-.143)
 g.box(0,0,0,.331,.238,.021,paper,.001)
 for(let i of [-1,1])g.print(.083*i,0,.011,.158,.232,P.songbook)
 g.pop()
 for(let i=0;i<3;i++){
  g.beam([.094*(i-1),.045,-.012],[.094*(i-1),.074,.272],.069,.036,brass,.011)
 }
 g.push(.161,0,1.044,.236)
 g.box(0,.462,0,.894,.088,.453,ink,.024,3)
 for(let j of [-1,1])for(let k of [-1,1])g.box(.364*j,.221,.153*k,.047,.442,.053,ebony,.007)
 g.block(0,0,.91,.483,.514)
 g.pop()
 g.item('organ',0,.86,.336,.392,2.213)
 g.item('sheet',0,1.122,.235,.194,2.247)
 g.pin('keys',0,.836,.271)
 g.pop()
}
function schoolWindow(g,x,y,z,w,h,angle,lit){
 g.push(x,y,z,angle)
 for(let i of [-1,1]){
  g.box(i*w*.5,0,.005,.132,h+.036,.191,timber)
  g.box(0,h*.5*i,.011,w+.16,.074,.17,timber)
 }
 let n=4
 for(let j=0;j<n;j++){
  let r=w/n,d=(j+.5-n*.5)*r
  g.box(d,0,-.011,.028,h,.039,sash)
  if(j)g.box(d-r*.5,0,.013,.061,h,.101,timber)
  for(let i=0;i<2;i++)g.box(d,h*(-.147+.438*i),.013,r,.047,.067,timber)
  if(lit)g.box(d,0,-.061,r,h,.016,M(1,[.957,.98,1.184],1.217,.432,.05,.517+.32*cos(j*2.121)))
  else if(j===1||j===3){
   for(let i of [-1,1]){
    let u=d+.086*i
    g.rod([u,-.116,.041],[u,-.031,.041],.013,brass,8)
   }
  }
 }
 g.box(0,-h*.5-.07,.104,w+.167,.083,.372,walnut)
 g.pop()
}
function curtain(g,x,y,z,w,h,a,m=cloth,n=13){
 g.push(x,y,z,a).detail(14)
 g.grid(9*n,12,w,h,m,(u,v)=>{
  let swing=sin(PI*v),t=u*n*TAU
  let q=.039+.073*(1-v)
  let weight=.091*swing*sin(.87*u*PI)
  let dx=.028*sin(t)*swing
  return [w*(u-.5)*(.813+.19*(1-v))+dx,h*(v-1)+.013*cos(t*.4),weight+q*cos(t),sin(t)*2,.2*swing,1,u*w*1.44,v*h]
 })
 for(let i=0;i<n;i++)g.ring(w*((i+.5)/n-.5)*.832,.023,.027,.026,.004,sash,10,4)
 g.pop()
}
const tables=[[1.357,2.286],[3.411,2.29],[-1.61,2.278],[-1.56,3.879],[1.367,3.878],[3.398,3.904],
 [3.408,7.398],[1.356,7.409],[-1.62,7.321],[-1.564,9.041],[1.387,9.061],[3.398,9.023]]
export function classroom(g,screening=false){
 const L=5.813,D=11.61,H=3.863
 threshold(g,-L,L,H,false,oldWall,timber)
 g.box(0,-.198,D*.5,2*L,.384,D,cement)
 g.plane(0,0,D*.5,L*2,D,screening ? M(15,[.56,.664,.751],2.339,.383,.081,0,73) : floor,X,back)
 for(let j=0;j<6;j++)g.box(0,.0009,.14+2.027*j,11.57,.001,.009,walnut)
 g.floor(0,D*.5,L*2,D,.001,'wood')
 g.box(0,H,D*.5,11.917,.238,D,oldWall)
 for(let k of [-1,1]){
  g.push(L*k,0,D*.5,-k*half)
  g.box(0,.569,-.057,D,1.14,.164,fadedOak)
  g.box(0,.114,.031,D,.17,.102,walnut)
  g.box(0,1.074,.027,D,.113,.134,timber)
  g.box(0,3.466,-.05,D,.826,.191,oldWall)
  g.block(0,0,D,.171,H)
  if(k<0){
   g.box(0,2.123,-.047,D,2.112,.135,oldWall)
   g.box(0,1.886,.061,5.411,1.474,.146,timber,.017)
   g.print(0,1.889,.135,5.211,1.354,P.blackboard,X,Y,.166)
   g.box(0,1.182,.182,5.446,.061,.217,walnut)
   g.box(.533,1.216,.211,.143,.058,.069,blue,.011)
   for(let i=0;i<4;i++)g.rod([1.742+i*.11,1.232,.191],[1.813+i*.11,1.232,.181],.011,i%2?ivory:red,9)
   g.item('classboard',-1.755,1.957,.15,.67,2.679)
   dial(g,.196,3.129,.126,.311,timber)
   g.item('schoolClock',.186,3.079,.194,.371,3.071)
   upright(g,.422,.0,.513,.016)
   desk(g,-3.556,.773,.734,1.816,.77,timber)
   g.push(-3.614,.779,.689,-.191)
   g.box(0,.096,0,.383,.189,.191,bakelite,.012)
   g.box(0,.096,.096,.333,.153,.017,cream,.008)
   g.print(-.068,.109,.108,.127,.121,P.meter)
   for(let j=0;j<7;j++)g.box(.07,.036+j*.0169,.106,.13,.005,.011,sash)
   g.item('cell',0,.105,.137,.246,2.19)
   g.pop()
   book(g,-3.023,.785,.686,.255,.041,.312,blue,.118)
   g.item('roll',-3.016,.866,.751,.203)
   poster(g,-3.527,1.867,.053,.802,1.189,P.summerAd,-.014)
   poster(g,3.471,1.851,.054,.679,.926,P.schedule,.028)
   poster(g,4.477,1.933,.062,.836,1.183,P.guide,-.037)
   g.item('classCard',3.471,1.833,.068,.372,2.06)
   desk(g,4.219,.753,.613,1.561,.831,fadedOak)
   g.push(4.246,.765,.633,.077)
   phone(g);g.item('phone',0,.159,0,.247,2.32)
   photo(g,.376,.008,.059,P.lesson,.19,.222)
   g.item('photo',.377,.034,.063,.143)
   g.pop()
   deskLamp(g,4.813,.761,.569,2.679)
   g.light(4.331,1.367,1.001,0xffcc8f,screening ? .296 : .82,.191)
  }else{
   for(let j=-1;j<=1;j++){
    let x=j*3.817
    schoolWindow(g,x,2.091,0,3.813,1.988,0,false)
    curtain(g,x-1.361,3.307,.21,.953,2.289,0,cloth,7)
    if(j!==-1)curtain(g,x+1.439,3.31,.226,.826,2.331,0,cloth,6)
    g.rod([x-1.872,3.329,.231],[x+1.893,3.329,.231],.021,sash,9)
   }
   g.item('view',.0,1.584,.178,.617,2.31)
   g.light(0,2.248,.619,0xb5d9ff,screening ? .112 : 3.38,[1.623,.618,.354])
   plant(g,.875,1.098,.243,.112,12)
  }
  for(let j=0;j<8;j++)g.box(.016+(j-3.5)*1.487,.593,.038,.024,.936,.031,fadedOak)
  g.pop()
  g.push(3.444*k,0,.171)
  for(let j=-2;j<=2;j++){
   let x=j*.754
   g.box(x,.524,.286,.739,1.023,.564,timber,.008)
   g.box(x,.518,.566,.696,.947,.027,walnut,.004)
   g.box(x+.22,.653,.594,.037,.129,.043,brass,.006)
   g.box(x+.21,.788,.591,.138,.043,.014,paper)
  }
  g.block(0,.311,3.848,.627,1.044)
  g.box(0,1.034,.264,3.836,.057,.631,wood,.008)
  g.push(-.282,1.062,.212,.218)
  g.box(0,.126,0,.349,.232,.224,timber,.018);g.box(0,.241,0,.367,.029,.264,walnut);g.pop()
  if(k>0){
   for(let j=0;j<5;j++){
    let x=-.832+j*.465,kind=j%3
    g.cyl(x,1.084,.418,.071,.031,walnut,13)
    g.cyl(x,1.188,.418,.022,.174,brass,11)
    g.lathe(x,1.274,.418,[[.019,0],[.049,.036],[.091,.158],[.067,.127],[.03,.066]],kind===1?chrome:brass,13)
   }
   g.item('awards',.814,1.301,.443,.296)
  }else{
   plant(g,1.052,1.071,.281,.169,14)
   poster(g,.682,1.887,.04,.632,.834,P.brochure,.051)
  }
  for(let j=-1;j<=1;j++){
   g.box(j*1.288,2.869,-.063,1.251,.541,.081,timber)
   g.box(j*1.288,2.872,-.021,1.172,.465,.028,M(1,0x3c484c,1.513,.127,.624))
  }
  g.pop()
 }
 if(!screening)for(let [j,[x,z]] of tables.entries()){
  let a=half+.016*sin(415*j)
  g.push(x,0,z,a)
  pupilDesk(g,0,0,0,0)
  g.block(0,.321,.753,1.141,.779)
  g.actor('ivoryBase','ivoryBase',0,.701,0)
  g.actor('classRing'+j,'ivoryGrip',0,.912,-.079)
  if(j%2){
   g.box(.142,.519,-.007,.204,.039,.231,paper)
   g.print(.142,.539,-.007,.164,.223,P.songbook,X,back)
  }
  if(j===0)g.item('firstDesk',0,.876,-.042,.194)
  if(j===6)g.item('lastDesk',0,.876,-.042,.194)
  if(j===8)g.item('gift',0,.876,-.042,.222)
  if(j===9)g.item('leftNote',0,.687,.114,.224)
  g.pop()
 }
 for(let x of [-2.627,1.748])for(let j=0;j<3;j++){
  let z=2.433+3.323*j
  strip(g,x,3.5,z,1.718,half,j===0?0xdef4ff:0xfbeace,screening?0:[2.731,.37,1.732][j])
  for(let k of [-1,1])g.rod([x,3.513,z+.664*k],[x,3.739,z+.664*k],.014,gun,7)
 }
 g.box(0,H-.172,D*.432,.137,.246,11.781,timber)
 for(let [x,w] of [[-5.641,.38],[-.451,4.009],[5.341,.945]]){
  g.box(x,2.216,D,w,4.564,.201,oldWall)
  g.box(x,.526,D-.12,w,1.05,.123,fadedOak)
  g.block(x,D,w,.284,4.641)
 }
 g.box(0,3.539,D,11.991,.618,.324,oldWall)
 g.block(0,D,12.084,.337,.718,3.23)
 for(let x of [-5.392,-2.499,1.632,4.878]){
  g.box(x,1.363,D,.143,2.727,.427,timber)
  g.block(x,D,.144,.437,2.831)
 }
 g.push(0,1.969,D-.238,PI)
 marking(g,1.372,.532,P.music,timber)
 poster(g,1.346,-.053,.036,.713,1.036,P.guide,.064)
 g.item('posters',1.346,-.058,.067,.416)
 poster(g,-1.049,-.151,.024,.434,.608,P.schedule,-.034)
 g.pop()
 g.push(0,2.266,.151)
 marking(g,1.023,.34,P.school,timber)
 g.pop()
 if(screening){
  speakers(g)
  g.actor('hatch','shutter',0,0,.013)
  return
 }
 // Bags still waiting on chairs. Every bag has a small bell and a heel tag.
 for(let [j,[x,z]] of tables.entries()){
  g.push(x,0,z,half+.016*sin(415*j))
  if(j!==2&&j!==7&&j!==11){
   g.push(.063,.579,.809,-.089+.112*(j%3),.212)
   let bag=tint(M(19,[2.117,2.632,2.941],.259,.228),j===5||j===9?0x26415c:0xaa362a)
   if(j===1||j===5||j===8)bag=M(2,0x9a3229,.28,.227,.163)
   g.box(0,0,0,.312,.382,.184,bag,.034,2)
   g.box(0,.04,.096,.302,.296,.036,bag,.017)
   g.box(0,-.129,.102,.051,.072,.019,brass,.006)
   g.box(0,.039,.117,.112,.036,.006,ivory,.002)
   g.tube([[-.034,.179,0],[-.042,.214,0],[-.034,.228,0],[.032,.228,0],[.041,.22,0],[.041,.177,0]],.011,ink,7)
   for(let k of [-1,1]){
    let u=.116*k
    g.tube([[u,.127,.037],[u,.189,.011],[u,.21,-.044],[u,.194,-.129],[u,.171,-.185],[u,.129,-.2],[u,-.117,-.202],[u,-.154,-.129],[u,-.15,-.051]],.016,bag,7)
    g.cyl(u,.172,.079,.009,.023,brass,8)
   }
   g.ball(-.147,-.103,.064,.025,.024,.025,brass,13,7)
   g.pop()
  }
  if(j!==8&&j!==5){
   g.push(.237,.701,.074,j%3*.14)
   g.box(0,.007,0,.159,.015,.243,paper,.003)
   g.print(0,.016,0,.156,.227,j%3===0?P.schedule:P.songbook,X,back)
   g.pop()
   g.push(-.24,.706,.041,.129*j)
   g.rod([0,.002,-.101],[0,.002,.081],.0068,red,6)
   g.rod([0,.002,.089],[0,.002,.108],.0045,ink,5)
   g.pop()
  }else{
   g.rod([.156,.711,.069],[.26,.746,.074],.0093,red,6)
   for(let k of [-1,1])g.ball(.204+k*.041,.746,.076,.044,.016,.031,red,11,5)
  }
  g.pop()
 }
 speakers(g)
 g.push(3.27,3.491,D-.186,PI);marking(g,.94,.368,P.storm,timber);g.pop()
 g.actor('hatch','shutter',0,0,.013)
 g.safe(.023,0,1.862,-4.713,1.036,2.31,1.393)
 g.pin('listen',.972,1.119,6.918)
 g.pin('desks',2.739,.932,7.837)
 g.pin('chorister',.014,2.59,37.635)
 g.pin('row',2.984,1.343,3.288)
}

// The auditorium is much taller than the classroom. Light from its clerestory
// catches the rims of the stage and bleachers; a dark pool hides the court.
function basket(g,x,y,z,ry){
 g.push(x,y,z,ry).detail(11)
 g.box(0,0,0,1.921,1.241,.092,bone,.021)
 for(let k of [-1,1]){
  g.box(0,.559*k,.053,1.789,.03,.012,ink)
  g.box(.878*k,0,.053,.029,1.12,.012,ink)
  g.rod([.712*k,.411,-.048],[.681*k,.767,-1.312],.071,sash,7)
  g.rod([.712*k,-.414,-.048],[.681*k,-.415,-1.312],.054,sash,7)
 }
 for(let k of [-1,1]){
  g.box(0,-.127+.216*k,.055,.647,.031,.008,ink)
  g.box(.313*k,-.127,.055,.031,.46,.008,ink)
 }
 g.ring(0,-.337,.382,.263,.023,red,25,6)
 g.box(0,-.349,.131,.125,.041,.158,red)
 for(let j=0;j<13;j++){
  let a=TAU*j/13
  for(let k of [-1,1])g.rod([sin(a)*.246,-.337,.382+cos(a)*.246],[sin(a+.84*k)*.168,-.809,.382+cos(a+.84*k)*.168],.006,cloth,5)
 }
 g.pop()
}
function gym(g){
 const R=8.732,H=9.831,B=-5.021,start=11.677,D=28.336,Z=start+D
 g.push(0,0,start)
 g.box(0,B-.293,D/2,R*2,.441,D,floor)
 g.plane(0,-4.11,D/2,R*2,D,pool,X,back)
 g.box(0,H,D/2,2*R+.371,.336,D+.636,tint(timber,0x574638))
 for(let k of [-1,1]){
  g.push(R*k,0,D/2,-k*half)
  g.box(0,-.755,-.091,D,8.651,.219,stucco)
  g.box(0,-1.773,.073,D,5.596,.127,fadedOak)
  g.box(0,1.044,.126,D,.241,.241,timber)
  g.box(0,8.536,-.101,D,2.465,.238,oldWall)
  g.block(0,.05,D,.318,16,B)
  for(let j=0;j<6;j++){
   let q=D*((j+.5)/6-.5)
   schoolWindow(g,q,5.486,.053,4.311,3.827,0,k<0)
   g.box(q-2.249,2.338,.084,.32,H-B,.493,cement)
   g.rod([q-2.231,B,.337],[q-2.231,H-.098,.337],.047,zinc,8)
   g.box(q,-.04,.162,4.41,.179,.107,walnut)
   g.box(q,3.467,.111,4.717,.31,.322,fadedOak)
   if(k===1){
    curtain(g,q-1.416,7.672,.38,1.137,4.153,0,midnight,5)
    g.light(q,5.266,2.178,0x8fdbff,8.617,[1.376,2.121,.652])
   }
  }
  for(let j=0;j<2;j++)basket(g,-7.223+j*14.56,.323,1.602,0)
  g.pop()
  g.box(7.229*k,2.413,0,3.027,H-B,.239,stucco)
  g.block(7.229*k,.0,3.062,.264,16.,B)
 }
 for(let i=0;i<7;i++){
  let z=i*D/6
  g.push(0,0,z).detail(9)
  for(let k of [-1,1]){
   g.beam([k*8.481,H-.181,0],[.0,H-.424,0],.171,.184,green)
   g.beam([k*8.481,H-.943,0],[0,H-1.376,0],.137,.191,green)
   for(let j=0;j<6;j++){
    let x=j*1.429
    g.beam([k*x,H-1.32+x*.044,0],[k*(x+.647),H-.4+x*.024,0],.068,.068,enamelRail)
    g.beam([k*(x+1.433),H-1.32+x*.044,0],[k*(x+.647),H-.4+x*.024,0],.074,.068,enamelRail)
   }
   if(i%2===1){
    g.push(k*2.471,H-2.032,0)
    g.rod([0,0,0],[0,.972,0],.022,zinc,6)
    g.lathe(0,0,0,[[.264,-.183],[.106,-.029],[.08,.087],[0,.093]],marine,14)
    g.ball(0,-.179,0,.226,.086,.226,lamp(i===3?0xf7edbc:0xb5dfec,1.46),13,7)
    g.light(0,-.45,0,i===3?0xffe0ad:0xafeaff,5.836,.381,.124)
    g.pop()
   }
  }
  g.pop()
 }
 g.box(0,6.889,.009,12.044,6.131,.256,oldWall)
 g.box(0,-2.661,.053,12.043,5.314,.364,walnut)
 // The backstage wall ends just below the gallery. The previous collision
 // box protruded 63 mm through the walkable boards at *both* classroom doors.
 g.block(0,.034,12.011,.221,-B-.004,B)
 g.box(0,1.994,D,2*R+.13,16.044,.228,post)
 g.block(0,D,R*2,.264,16.443,B)
 g.push(0,0,D-.15,PI)
 curtain(g,0,7.837,0,19.116,6.116,0,midnight,39)
 for(let k of [-1,1]){
  curtain(g,6.223*k,8.126,1.213,3.957,6.542,0,wine,13)
  g.box(k*6.227,7.571,1.363,3.731,.093,.075,ochre)
  g.cyl(k*7.69,3.222,1.221,.138,10.91,gun,11)
  g.light(k*4.429,4.331,1.663,0xd79861,1.681,.244)
 }
 g.box(0,6.391,1.25,5.179,1.54,.121,timber)
 g.print(0,6.383,1.315,5.121,1.438,P.songHall,X,Y,.271)
 g.light(0,6.471,2.849,0xf5deb1,3.183,.99,.236)
 g.pop()
 for(let j=0;j<13;j++){
  let x=g.rng(-8.317,8.312),z=g.rng(.813,D-4.383)
  g.push(x,-4.441,z,g.rng(-.2,2.),g.rng(-1.09,.381),g.rng(-1.7,.17)).detail(6)
  pupilDesk(g,0,0,0,0,j%3===0)
  g.pop()
 }
 g.pop()
 g.safe(3.358,0,12.662,3.267,.571,20.328,1.657)
 g.pin('hall',3.382,.01,19.088)
 deck(g,3.371,.001,12.889,3.741,3.014,{m:floor,tag:'wood',edgePaint:1,support:4.5})
 for(let k of [-1,1]){
  rails(g,3.362+1.761*k,0,12.99,2.684,half,.913,'rail',enamelRail)
  g.rod([3.372+2.083*k,.02,14.246],[3.372+2.083*k,8.846,14.246],.028,gun,7)
 }
 g.phase('playedChime linked','lostDesks',[3.38,-.038,18.752],0,w=>w.floor(0,0,3.396,4.39,0,'wood').block(0,0,3.395,4.39,.359,-.359,'climb'),[0,-5.966,0])
 g.lesson(3.371,13.029,3.733,3.211,'通話中だけ　机の列が渡れる','playedChime !pickedUp')
 for(let k of [-1,1])for(let m of [-1,1]){
  let x=3.38+k*1.722,z=18.752+m*2.167
  g.rod([x,-4.21,z],[x,8.61,z],.039,ink,9)
  for(let j=0;j<3;j++)g.cyl(x,-.056+j*.147,z,.056,.069,ivory,9)
 }
 deck(g,3.383,.276,25.482,4.267,4.948,{m:floor,tag:'wood',edgePaint:2,support:5.061})
 g.safe(3.371,.276,24.323,3.338,1.982,29.21,1.732)
 rails(g,3.38,.276,25.782,4.219,PI,.813,'vault',timber)
 rails(g,5.372,.276,25.617,4.689,half,1.,'rail',enamelRail)
 g.push(1.54,.276,24.523,half)
 g.box(0,.455,0,1.438,.895,.353,post,.02)
 g.block(0,0,1.421,.357,.931)
 g.print(0,.516,.18,1.018,.727,P.lesson)
 g.item('team',0,.514,.223,.364)
 g.pop()
 deck(g,3.381,1.719,29.952,4.234,4.493,{m:floor,edgePaint:3,support:6.265,tag:'wood'})
 g.box(3.381,.912,27.711,4.201,1.402,.088,walnut)
 g.block(3.381,27.73,4.201,.07,1.443,.276,'climb')
 g.print(3.39,1.154,27.658,.47,.45,P.towards,left,Y,.372)
 g.safe(3.391,1.719,29.323,3.463,2.028,35.122,1.552)
 g.phase('linked','asbestos',[3.392,1.704,31.765],PI,w=>w.block(0,0,6.58,.233,4.791),[0,5.723,0])
 g.lesson(3.371,29.686,4.163,4.21,'<kbd>Q</kbd> 電話を切ると幕が開く','linked !pickedUp')
 g.pin('drop',3.381,2.812,31.746)
 for(let k of [-1,1]){
  let x=3.382+3.292*k
  g.cyl(x,3.681,31.767,.092,10.396,green,11)
  g.block(x,31.768,.266,.279,10.38,-1.532)
  g.rod([x,5.312,31.768],[x,8.381,31.768],.117,zinc,10)
 }
 g.box(3.38,6.632,31.765,6.77,.291,.411,enamelRail)
 g.light(3.811,4.217,29.113,0xff9853,1.423,.512)
 deck(g,0,1.614,37.083,16.963,5.674,{m:floor,edgePaint:2,support:6.173,tag:'wood'})
 g.safe(1.74,1.614,36.761,.073,2.464,38.12,2.748)
 g.push(-.019,1.615,37.761,PI)
 desk(g,0,.841,0,2.11,.787,timber)
 deskLamp(g,-.813,.842,-.102,-.59)
 g.push(.0,.841,.058,-.017)
 g.actor('ivoryBase','ivoryBase',0,0,0)
 g.actor('classRing12','ivoryGrip',0,.211,-.079)
 g.item('white',0,.146,0,.219)
 g.pop()
 book(g,.648,.844,.045,.348,.038,.432,wine,.127)
 g.print(.641,.886,.045,.291,.386,P.songbook,X,back)
 g.item('chorus',.641,.899,.041,.216)
 g.light(-.633,1.384,.369,0xffb55b,1.234,.264)
 g.pop()
 g.light(.011,1.266,33.291,0x68bad7,4.993,1.22)
 g.safe(-4.111,1.614,35.998,-4.137,2.411,30.941,1.626)
 for(let j=0;j<2;j++){
  let k=j||-1
  g.push(4.523*k,1.616,37.868,PI)
  for(let i=0;i<5;i++){
   let x=-1.623+i*.614
   g.box(x,.087,0,.63,.154,.083,enamelRail)
   g.rod([x,.044,0],[x,.911,0],.027,chrome,7)
   g.push(x,.963,0,0,.261)
   g.box(0,0,0,.538,.312,.039,ink,.01)
   if(i!==2||k===1)g.print(.041,0,.021,.18,.254,P.songbook)
   else g.item('empty',0,0,.031,.27)
   g.pop()
  }
  g.block(-.323,0,3.176,.436,1.129)
  g.pop()
 }
 // The return leg appears when a child answers in the hall.
 deck(g,-4.086,1.457,29.651,3.491,4.411,{edgePaint:3,m:floor,tag:'wood',support:5.834})
 g.safe(-4.089,1.457,29.488,-4.193,2.217,23.047,1.969)
 g.phase('pickedUp linked','lostDesks',[-4.115,1.382,23.029],PI,w=>w.floor(0,0,3.395,4.39,0,'wood').block(0,0,3.395,4.39,.359,-.359,'climb'),[0,-7.08,0])
 g.pin('crossBack',-4.106,1.381,23.008)
 g.lesson(-4.109,29.528,3.563,4.4,'<kbd>Q</kbd> 受話器を上げて机の橋を出す','!linked pickedUp')
 deck(g,-4.111,1.218,15.019,3.146,6.903,{m:floor,edgePaint:3,tag:'wood',support:6.047})
 g.safe(-4.101,1.218,17.078,-4.104,1.867,12.273,1.449)
 shutter(g,-4.092,1.218,15.912,3.061,3.216,1.134,0)
 for(let k of [-1,1])rails(g,-4.094+1.452*k,1.218,15.299,5.678,half,1.184,'rail',enamelRail)
 g.lesson(-4.112,17.241,3.011,3.42,'<kbd>C</kbd> 滑り込む','pickedUp')
 g.safe(-3.786,0,10.241,-5.164,1.179,9.447,1.139)
}
function speakers(g){
 for(let k of [-1,1])for(let j of [-1,1]){
  const q=k*5.516,z=j*5.342+5.801
  g.push(q,3.08,z,-k*half,0,.011)
  g.box(0,0,0,.561,.436,.341,walnut,.031)
  g.box(0,0,.185,.489,.379,.033,bakelite,.007)
  for(let i=0;i<12;i++)g.box(-.21+i*.038,0,.209,.012,.354,.031,coal,.004)
  g.box(.117,-.154,.229,.131,.038,.009,brass)
  g.pop()
 }
}
export function primary(g){
 skyLights(g,1.712,3.671,.293,.565,0xffcd91)
 classroom(g);gym(g)
}
function lostDesks(g){
 g.box(0,-.457,0,3.47,.127,4.448,marine)
 for(let i=-2;i<=2;i++)for(let j=-4;j<=4;j++){
  if(j===4&&Math.abs(i)===2)continue
  let x=i*.679,z=j*.488
  g.box(x,-.025,z,.671,.059,.481,timber,.011)
  g.box(x,-.127,z-.156,.614,.183,.027,walnut)
  g.box(x-.216,.005,z+.168,.164,.004,.053,paper)
  for(let k of [-1,1]){
   g.cyl(x+.292*k,-.251,z,.021,.434,enamelRail,7)
   g.cyl(x+.292*k,-.003,z+.18,.011,.014,brass,8)
  }
  if((j+2*i)%5===0)g.print(x,.005,z,.189,.276,P.songbook,X,back)
 }
 for(let k of [-1,1])edge(g,0,0,k*2.191,3.393)
 for(let k of [-1,1])g.rod([1.679*k,-.1,-2.19],[1.679*k,-.1,2.19],.056,sash,9)
}
function fallingCurtain(g){
 curtain(g,0,4.786,0,7.533,4.87,0,wine,31)
 g.box(0,.043,.0,6.714,.129,.182,wood,.008)
 for(let i of [0,1])g.box(0,.201+.207*i,.184,6.584,.04,.052,ochre,.008)
 g.box(0,1.756,.226,1.151,.512,.029,timber,.012)
 g.print(0,1.756,.242,1.056,.47,P.mobile,X,Y,.34)
}
export const schoolParts={
 lostDesks,asbestos:fallingCurtain,
 ivoryBase:g=>{
  g.box(0,.012,0,.232,.024,.239,rubber,.009)
  g.box(0,.044,0,.24,.067,.238,milk,.016,2)
  g.box(0,.104,-.023,.213,.116,.169,milk,.032,3)
  g.box(0,.149,-.081,.232,.102,.063,milk,.017)
  for(let k of [-1,1])for(let j of [-1,1])g.box(.071*k,.186,-.077+j*.043,.049,.064,.026,milk,.009)
  g.push(0,.137,.03,0,.527)
  g.cyl(0,0,0,.077,.016,brass,26)
  g.disc(0,.009,0,.074,decal(P.exchange),29,1,true)
  g.ring(0,.017,0,.043,.006,milk,27);g.ring(0,.017,0,.069,.004,milk,30)
  g.cyl(0,.018,0,.034,.003,milk,26)
  g.pop()
  let p=[]
  for(let i=0;i<=93;i++){
   let t=i/93,theta=t*TAU*12
   p.push([-.112-.069*sin(PI*t)+.007*sin(theta),.041+.064*t-.058*sin(PI*t),-.056-.093*t+.009*cos(theta)])
  }
  g.tube(p,.004,cord,5)
 },
 ivoryGrip:g=>receiver(g,milk)
}
