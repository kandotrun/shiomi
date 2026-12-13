import {hawser} from './finishing.ts'
import {floodTube,signal,marineLight} from './lamps.ts'
import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.ts'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.ts'
import {cement,pool,yellow,faded,pedal,cat,edge,warn,arrow,rails,deck,shutter,toll,drum,ropeDrop,festoon,routeSign} from './routes.js'
import {plant,bowl} from './house.js'
import {earth,stucco,mortar,ash,wet,tar,plank,post,brick,bone,skyline,sash,tile,sod,navy,salmon,skyLights,facade,canopy,rooftop,ac,aerial,shopfront,power,drops,stack,scooter} from './town.js'
import {bay,point} from './bay.js'
import {fan} from './post.js'
import {rope} from './routes.js'
// Shore side is a low ticket hall that opens straight onto the sea.
// The return gangway is on the side with no boarding gate.
const varnish=M(13,[1.033,.941,.883],.887,.31,.03)
const hullWhite=M(2,[1.128,1.205,1.232],3.34,.434,.279)
const liner=M(5,[.701,.873,.967],1.973,.481,.423)
const orange=M(2,[1.68,.454,.183],.748,.511,.083)
const wheeled=M(1,0xd8813d,.339,.332,.16)
const anti=M(4,0xb36451,1.785,.57,.32)
const portholeBlue=M(1,0x2c4752,.581,.126,.592)
const quay=M(20,[1.49,1.379,1.229],2.34,.941)
const lead=M(8,0x767e82,.64,.429,.279)
const bitumen=M(20,[1.297,1.283,1.352],3.11,.531,.156,0,1)
function ticket(g,x,y,z,a=.03,w=.128,m=paper){
 g.push(x,y,z,a)
 g.box(0,.001,0,w,.002,w/1.886,m)
 g.print(0,.0024,0,w,w/1.886,P.starPier,X,back)
 g.pop()
}
export function punch(g,x,y,z,a=0,spread=.13){
 g.push(x,y,z,a)
 for(let i of [-1,1]){
  g.push(0,.03,0,0,0,spread*i)
  g.beam([-.079,.004,.0],[.061,-.002,.0],.011,.009,gun,.001)
  g.cyl(-.052,.011,0,.016,.006,brass,12)
  g.box(-.087,.007,.003,.029,.016,.009,brass,.002)
  g.tube([[.021,.003,.004],[.054,.001,.006],[.083,-.004,.008],[.088,-.004,.008]],.011,red,10)
  g.pop()
 }
 g.rod([-.033,.03,-.011],[-.033,.03,.011],.009,coal,14)
 g.pop()
}
export function lifeRing(g,x,y,z,a=0,r=.324,tag=P.shipName){
 g.push(x,y,z,a,half,0,r/.324)
 g.ring(0,0,0,.324,.071,orange,42,9)
 g.ring(0,-.021,0,.446,.009,rope,35,6)
 for(let j=0;j<4;j++){
  g.ring(0,0,0,.324,.073,cream,6,12,.329,PI*.237+j*half-.16)
  let q=PI*.237+j*half
  g.rod([sin(q)*.362,.019,cos(q)*.362],[sin(q)*.45,-.021,cos(q)*.45],.017,cloth,6)
 }
 if(tag)g.print(0,.073,-.325,.309,.092,tag,X,back)
 g.pop()
}
function seat(g,x,y,z,a,n=3){
 g.push(x,y,z,a)
 let w=.547*n
 g.block(0,-.029,w,.478,.83)
 g.box(0,.201,.002,w,.093,.106,sash,.007)
 for(let s of [-1,1]){
  g.box(s*w*.344,.127,.017,.05,.285,.233,hull)
  g.box(s*w*.344,.027,.017,.11,.054,.627,gun,.008)
 }
 for(let j=0;j<n;j++){
  let k=j*.547-w*.5+.2735,m=j%5===1?marine:blue
  g.push(k,.41,0)
  g.box(0,-.117,0,.163,.104,.141,ink)
  g.push(0,0,0,0,-.06)
  g.box(0,-.041,0,.521,.079,.462,m,.035,2)
  g.pop()
  g.push(0,.123,-.229,0,-.15)
  g.box(0,.076,.009,.514,.492,.072,m,.032,2)
  for(let q=0;q<2;q++)g.box(0,.217+.019*q,.046,.244,.012,.003,ink,.001)
  g.pop();g.pop()
 }
 g.pop()
}
function ticketBooth(g){
 // Long side booth with a rolling window. The public side of the table faces east.
 g.push(-4.602,0,3.152,half)
 for(let k of [-1,1]){
  g.box(2.324*k,1.746,.51,.136,3.492,1.003,earth)
  g.block(2.324*k,.512,.144,1.007,3.676)
  g.box(k*2.216,1.477,1.018,.104,2.933,.16,post)
 }
 g.box(.0,2.799,.494,4.633,1.619,1.017,earth)
 g.box(.0,.441,.51,4.634,.88,1.002,post)
 g.box(.0,.892,1.039,4.859,.091,.684,varnish,.014)
 g.block(0,.5,4.713,.983,3.23)
 g.block(0,1.137,4.76,.432,.911)
 for(let j=0;j<24;j++)g.box(j*.194-2.232,.427,1.02,.137,.79,.018,bark)
 for(let j=0;j<7;j++)g.box(0,1.052+j*.132,.172,4.543,.037,.303,post)
 for(let k=-3;k<=3;k++)g.box(k*.612,1.473,.156,.021,1.129,.24,bark)
 for(let i=0;i<5;i++)for(let j=-3;j<=3;j++){
  let n=(i+3*j)&3
  if(n===2)continue
  g.box(j*.612+.027,1.093+i*.132,.243,.519,.052,.174,n===0?paper:ochre)
 }
 g.push(.419,2.466,1.052)
 marking(g,1.622,.483,P.boxOffice,cream);g.pop()
 g.box(-.292,1.963,1.03,3.739,.098,.14,post,.01)
 for(let k of [-1,1]){
  let x=k*1.547
  g.box(x,1.465,1.023,1.284,1.004,.037,portholeBlue)
  g.box(k*.904,1.473,1.023,.055,1.007,.103,gun)
  g.box(x,1.302,1.066,1.294,.022,.029,gun)
 }
 poster(g,1.594,1.454,1.077,.507,.707,P.timesOfDay,.017)
 g.item('schedule',1.594,1.47,1.108,.372)
 poster(g,-1.558,1.444,1.099,.451,.625,P.schedule,-.127)
 g.item('notice',-1.558,1.461,1.12,.229)
 g.push(.618,.939,1.143,-.13)
 phone(g)
 g.item('phone',.0,.126,0,.218,2.27)
 g.pop()
 g.push(-.041,.942,1.091,-.14)
 g.box(0,.011,0,.434,.021,.328,fray,.005)
 for(let i=0;i<5;i++)ticket(g,-.076,.023+i*.003,.049,-.018+i*.014)
 punch(g,.083,.022,.011,-.339)
 g.item('stub',0,.064,0,.19,2.163)
 g.pop()
 g.push(-.51,.939,1.097)
 g.box(0,.194,0,.403,.388,.18,green,.018)
 g.box(0,.198,.103,.375,.317,.023,ink,.003)
 for(let k=0;k<3;k++)for(let j=0;j<2;j++){
  let x=(j-.5)*.167
  g.box(x,.087+.095*k,.127,.144,.082,.015,ochre,.001)
  g.print(x,.085+.095*k,.136,.141,.079,P.starPier)
 }
 g.item('case',0,.194,.1,.217)
 g.pop()
 deskLamp(g,-.672,.944,.38,.8)
 g.light(0,1.723,.565,0xfcbc78,.671,.259)
 g.cyl(1.736,.954,1.19,.112,.033,zinc,18)
 g.ball(1.736,.977,1.19,.087,.076,.087,brass,19)
 g.cyl(1.736,1.057,1.19,.018,.037,gun,12)
 g.item('ding',1.736,1.021,1.19,.131)
 g.pop()
}
const fray=M(17,0x334e46,.213,.836)
function station(g){
 threshold(g,-5.37,5.37,3.716,false,earth,post)
 g.actor('hatch','shutter',0,0,.011)
 g.safe(0,0,2.044,-3.174,1.254,3.103,1.538)
 g.box(.0,-1.446,4.988,15.95,2.858,10.019,quay)
 g.plane(.0,0,4.993,15.91,10.018,bitumen,X,back)
 g.floor(0,4.998,15.96,10.015,0,'hard')
 g.plane(.0,.002,3.31,10.622,6.613,M(16,0xd5c9a8,1.012,.473,.16),X,back)
 for(let k of [-1,1]){
  g.box(k*6.622,1.209,3.265,2.737,2.495,6.657,earth)
  g.block(k*6.663,3.261,2.812,6.651)
  g.box(k*5.344,1.773,3.28,.2,3.741,6.679,earth)
  g.box(k*5.183,.611,3.354,.122,1.233,6.472,post)
  g.box(k*5.112,1.214,3.371,.088,.062,6.389,bark)
  g.block(k*5.291,3.318,.392,6.647,3.75)
  g.box(k*5.093,1.712,6.611,.195,3.482,.194,post)
  for(let j=0;j<4;j++)g.box(k*5.167,1.879,.34+j*2.038,.153,3.498,.144,post)
  rails(g,k*7.83,0,8.163,3.62,half,1,'rail',zinc)
  for(let j=0;j<2;j++){
   g.box(k*7.714,-1.269,7.244+2.233*j,.387,2.614,.367,fuse)
   g.cyl(k*7.711,.159,7.221+2.243*j,.16,.335,hull,11)
  }
  g.push(k*3.681,0,6.515,PI)
  g.box(0,.47,0,2.76,.942,.151,post)
  g.box(0,1.791,.011,2.758,1.722,.023,portholeBlue)
  for(let i=-1;i<=1;i++)g.box(i*1.369,1.712,.041,.067,1.738,.124,varnish)
  for(let h of [1.07,1.668,2.586])g.box(0,h,.014,2.715,.044,.178,varnish)
  g.box(k*1.396,1.692,0,.191,3.438,.187,post)
  g.block(.01,0,2.951,.197,3.57)
  if(k<0){
   lifeRing(g,.322,1.579,.17,.0,.329)
   g.item('flotation',.322,1.569,.19,.362)
  }else{
   poster(g,-.24,1.512,.111,.764,.908,P.tideBoard,-.02)
   g.item('daybook',-.234,1.526,.121,.389)
  }
  g.pop()
  for(let j=0;j<3;j++)g.box(k*3.199,3.23,1.393+j*2.496,.082,.122,1.431,lead)
 }
 g.box(0,3.538,3.911,15.725,.311,8.115,ash)
 for(let j=0;j<5;j++)g.box(.0,3.352,.315+1.756*j,15.691,.236,.166,post)
 g.box(0,3.064,6.477,10.607,.896,.23,post)
 g.push(0,2.99,6.322,PI)
 marking(g,1.821,.603,P.lastLine,blue)
 g.pop()
 g.box(0,3.693,7.823,5.972,1.532,.136,ink)
 g.print(0,3.693,7.894,5.941,1.512,P.wharf,X,Y,.164)
 for(let q of [-1,1]){
  g.box(q*2.669,3.707,7.661,.101,1.639,.177,zinc)
  g.box(q*5.163,2.821,7.412,.161,.542,.064,lead)
 }
 strip(g,0,3.163,3.306,1.704,.0,0xffdeb6,3.8)
 g.light(-.611,3.068,5.784,0xffdfb3,2.198,[1.93,.242,.48])
 g.light(4.713,2.747,2.701,0xffc97b,1.967,.633)
 g.light(-2.198,2.893,3.464,0xffb479,2.506,1.077)
 g.push(5.083,0,2.87,-half)
 facade(g,0,2.009,0,4.673,1.443,0,.348,5,post)
 seat(g,-.911,0,.593,.0,6)
 g.push(-.301,.408,.616,.032)
 book(g,.0,0,0,.337,.018,.226,bark,-.12)
 photo(g,.01,.021,.01,P.captain,.12,.234)
 g.item('capPhoto',0,.05,0,.197,2.04)
 g.pop()
 g.push(1.547,.0,.592,.236)
 g.box(0,.209,.0,.747,.407,.793,post,.024)
 g.block(0,.0,.759,.804,.437)
 g.print(0,.204,.403,.67,.262,P.produce)
 fan(g,0,.415,0,.07)
 g.item('fan',0,.88,.056,.315,2.05)
 g.pop()
 g.pop()
 g.push(2.754,0,.116)
 g.box(0,1.473,0,2.27,1.041,.053,cork)
 poster(g,-.673,1.467,.035,.61,.861,P.guide,-.039)
 poster(g,.257,1.621,.03,.541,.331,P.captain,.05)
 poster(g,.655,1.318,.037,.613,.343,P.deliveryList,-.092)
 g.item('rollCall',-.665,1.479,.053,.419)
 seat(g,0,0,.491,0,5)
 g.pop()
 ticketBooth(g)
 dial(g,-2.637,2.217,.151,.32,walnut)
 g.item('pierClock',-2.637,2.176,.198,.307,2.41)
 g.pin('bow',3.17,2.446,27.54)
 g.pin('gate',5.312,1.293,9.928)
 g.pin('boxOffice',-3.183,1.342,2.874)
 for(let i=0;i<27;i++)ticket(g,g.rng(-2.844,1.944),.004+(i%3)*.001,g.rng(2.026,8.042),g.rng(-PI,PI),g.rng(.089,.127))
}
const cork=M(15,0x9b673f,.586,.774)


export function terminal(g){
 skyLights(g,1.135,1.271,.171,.474,0xffbc94)
 station(g)
 shoreline(g)
 pierLanding(g)
 ferry(g)
 waterline(g)
 bay(g)
 point(g,-17.081,.513,52.41,9.867,PI)
}
function waterline(g){
 g.push().detail(1)
 // Concentrate vertices between the quays. Keep the chart footprint stable.
 const curve=(v,a)=>v*(a+(1-a)*v*v)
 g.grid(364,346,59,56,trace(pool,12),(u,v)=>{
  const x=29.5*curve(2*u-1,.458),z=27+28*curve(1-2*v,.511)
  return [x,-1.76,z,0,1,0]
 })
 g.pop()
}

export function bollard(g,x,y,z,a=0,r=.171,m=liner){
 g.push(x,y,z,a,0,0,r/.171).detail(10)
 g.box(0,.031,.0,.538,.061,.506,lead,.012)
 g.lathe(0,0,0,[[.224,.061],[.193,.079],[.144,.164],[.143,.39],[.236,.426],[.236,.467],[.216,.484],[0,.484]],m,13)
 hawser(g,Math.floor(x*337+z*73))
 for(let i of [-1,1])for(let j of [-1,1]){
  g.cyl(i*.201,.064,j*.183,.026,.011,gun,16,.002)
  g.cyl(i*.201,.079,j*.183,.019,.019,brass,6,.0012)
  g.cyl(i*.201,.092,j*.183,.011,.009,zinc,12)
 }
 g.ring(0,.419,0,.215,.007,gun,34,7)
 g.pop()
}
export function fender(g,x,y,z,angle=PI,n=1){
 g.push(x,y,z,angle,0,.164,n).detail(6)
 g.push(0,0,0,0,half)
 g.ring(0,.024,0,.391,.137,rubber,23,9)
 g.ring(0,.151,0,.354,.014,ink,21,5)
 g.pop()
 g.tube([[-.213,1.377,-.247],[-.208,1.181,.042],[-.136,.232,.091],[-.136,.228,-.173],[-.212,1.317,-.164]],.03,rope,8)
 g.pop()
}
export function redPost(g,x,y,z,height=2.504,col=0xf13d20){
 g.push(x,y,z).detail(8)
 g.cyl(0,height*.5,0,.061,height,gun,33)
 for(let j=0;j<6;j++)g.cyl(0,.154+j*(height-.168)/6,0,.062,height/12,faded,32)
 marineLight(g,height,col)
 g.box(0,.058,0,.244,.106,.251,gun,.023,3)
 g.cyl(0,.126,.0,.099,.075,faded,35,.014)
 g.cyl(.0,.0,.0,.166,.044,anti,42,.009)
 for(let s of [-1,1])for(let k of [-1,1])g.cyl(s*.089,.117,k*.089,.014,.013,brass,6)
 g.pop()
}
function boardingGate(g){
 g.push(5.115,0,10.08,PI)
 g.push().detail(38)
 const enamelFrame=M(10,[1.124,1.046,.926],.72,.285,.34)
 const trim=M(3,[.746,.797,.805],.47,.257,.651)
 for(let s of [-1,1]){
  g.push(1.664*s,0,0)
  g.cyl(0,1.693,0,.089,1.431,enamelFrame,53)
  g.block(0,0,.173,.193,2.684)
  g.box(0,.505,0,.374,1.03,.67,liner,.047,4)
  g.box(0,.937,0,.382,.034,.679,trim,.01,3)
  g.box(0,1.011,0,.393,.044,.681,rubber,.017,3)
  g.box(0,1.035,0,.398,.053,.698,cream,.019,3)
  g.block(0,0,.387,.673,1.06)
  g.box(0,.477,.334,.224,.667,.008,green,.004)
  for(const i of [-1,1]){
   g.box(i*.122,.478,.333,.013,.736,.012,trim,.006)
   for(const m of [.163,.797]){
    g.push(i*.093,m,.339,0,half)
    g.cyl(0,0,0,.009,.011,brass,6,.0012)
    g.pop()
   }
   g.rod([-s*.188,.047,i*.214],[-s*.188,.914,i*.214],.0088,chrome,18)
  }
  for(const h of [1.07,1.39,1.936,2.308]){
   const m=h>1.9&&h<2?blue:trim,t=h===1.39?.098:.048
   g.cyl(0,h+.027,0,.101,t*2,m,53,.012)
   for(const k of [-1,1])g.ring(0,h+.027+k*(t-.014),0,.101,.004,brass,41,7)
  }
  g.lathe(0,1.046,0,[[.148,.011],[.144,.027],[.141,.034],[.137,.038],[.117,.044],[.108,.052],[.101,.067],[.099,.102],[.092,.109],[.089,.122]],trim,46)
  g.ring(0,1.089,0,.122,.006,brass,46,7)
  for(let i=0;i<8;i++)g.cyl(.131*sin(i*PI/4),1.087,.131*cos(i*PI/4),.009,.012,brass,6,.0011)
  g.push(0,1.394,0,0,half)
  g.lathe(0,0,0,[[.073,.013],[.079,.055],[.082,.086],[.085,.114],[.088,.162],[.092,.173],[.097,.181],[.097,.192],[.094,.206],[.086,.214]],blue,48)
  g.ring(0,.112,0,.087,.0047,rubber,44,7)
  g.ring(0,.161,0,.088,.0041,brass,44,7)
  g.pop()
  signal(g,0,1.394,.212,.052,0xff9a2b,2.72)
  g.light(0,1.382,.444,0xff9735,.374,.13)
  // The rolled knee brace lies behind the edge of the cabinet.
  const curve=[]
  for(let k=0;k<24;k++){
   let a=half*k/23
   curve.push([-s*(.453-.384*cos(a)),1.965+.399*sin(a),-.044])
  }
  g.tube(curve,.034,trim,19)
  g.box(-s*.415,2.359,-.044,.205,.044,.107,blue,.016,3)
  // A slightly slack conduit and its cable clips.
  g.tube([[.074*s,1.087,-.077],[.089*s,1.119,-.089],[.094*s,1.163,-.09],[.108*s,1.756,-.096],[.089*s,2.13,-.077],[.097*s,2.291,-.073],[.096*s,2.412,-.072]],.0132,rubber,13)
  for(const y of [1.518,1.863,2.273])g.box(.083*s,y,-.072,.069,.022,.063,trim,.006)
  g.pop()
 }
 g.box(0,2.691,0,3.604,.646,.26,hull,.043,4)
 for(const x of [-1.766,1.766]){
  g.box(x,2.691,0,.091,.655,.286,trim,.035,4)
  for(const y of [2.451,2.913]){
   g.push(x,y,.143,0,half)
   g.cyl(0,0,0,.014,.014,brass,6,.002)
   g.pop()
  }
 }
 for(const y of [2.407,2.956])g.rod([-1.715,y,.125],[1.715,y,.125],.01,trim,18)
 g.box(0,3.016,.002,3.627,.048,.36,blue,.019,4)
 g.box(0,2.695,.141,1.827,.618,.051,rubber,.022,3)
 g.box(0,2.695,.171,1.79,.596,.027,trim,.011,3)
 g.print(0,2.695,.186,1.758,.571,P.boarding,X,Y,.317)
 for(const s of [-1,1])for(const k of [-1,1]){
  g.push(s*.825,2.695+k*.237,.188,0,half)
  g.cyl(0,.001,0,.0096,.005,brass,6,.001)
  g.pop()
 }
 g.pop()
 floodTube(g,0,2.367,.017,1.846,0xfff1d9,2.45,.118)
 g.pop()
 g.push(3.363,0,9.418,-2.632).detail(24)
 g.block(0,0,.532,.392,1.218)
 g.box(.0,.466,.0,.512,.937,.354,gun,.014)
 g.box(.0,1.033,.0,.544,.249,.377,blue,.013)
 g.box(.0,1.041,.191,.412,.039,.009,ink)
 g.print(0,.796,.185,.459,.176,P.starPier)
 g.box(0,1.161,.004,.521,.023,.381,walnut,.008)
 punch(g,-.027,1.186,.0,.211)
 g.item('turnstile',0,1.113,.065,.251,2.101)
 g.pop()
 g.phase('!embark','gangLock',[5.115,0,10.078],PI,h=>h.block(.0,0,3.196,.238,2.332),[0,3.011,0])
 g.lesson(5.157,8.994,3.487,2.529,'改札の脇に、赤い柄のはさみがある','stubFound !embark')
}
function gangLock(g){
 g.box(0,.82,0,3.153,.14,.142,lead,.014)
 for(let k=-5;k<=5;k++){
  g.cyl(k*.261,.88,0,.023,1.069,gun,8)
 }
 g.rod([-1.561,1.401,0],[1.561,1.401,0],.034,cream,10)
 g.push(0,1.13,.102)
 marking(g,1.021,.38,P.lastLine,red)
 g.pop()
}
function linkFloat(g){
 g.box(0,-.176,0,3.141,.348,4.218,liner,.034)
 g.box(0,-.51,0,3.1,.366,4.101,rust,.047)
 for(let j=0;j<15;j++){
  g.box(0,-.032,-1.951+.279*j,3.124,.064,.269,j%3?post:plank,.004)
 }
 for(let j of [-1,1]){
  g.box(1.531*j,-.046,.0,.102,.095,4.179,gun)
  g.box(.0,-.032,2.061*j,3.164,.074,.079,yellow)
  for(let q of [-1,1])g.box(.676*q,-.031,2.061*j,.078,.078,.082,ink)
 }
 arrow(g,0,0,0,PI,.595)
}
function pierLanding(g){
 rails(g,-.842,0,9.842,8.471,.0,1.11,'rail',zinc)
 rails(g,7.464,0,9.842,.815,.0,1.096,'rail',zinc)
 rails(g,-7.132,0,9.842,1.404,.0,1.118,'rail',zinc)
 for(let k=-2;k<=2;k++)fender(g,k*2.715,-1.144,10.173,0,.941)
 bollard(g,-2.732,0,9.331)
 lifeRing(g,.72,.581,9.626,PI)
 g.pin('keel',-.076,.792,25.717)
 g.pin('boathouse',.0,2.937,5.359)
 g.safe(1.282,0,8.226,5.127,1.372,10.118,1.698)
 g.safe(5.08,0,8.445,5.126,1.07,14.652,1.533)
 g.safe(-5.589,0,8.446,-1.157,1.223,6.057,1.579)
 deck(g,5.116,.009,12.73,3.974,5.519,{support:2.84,m:bitumen,surface:'quay',edgePaint:1,tag:'wet'})
 for(let k of [-1,1])rails(g,5.117+1.952*k,.009,12.683,5.406,half,1,'rail',ash)
 boardingGate(g)
 redPost(g,6.922,.01,15.305,1.483)
 arrow(g,5.15,.009,14.116,PI,.63)
 g.safe(5.08,.009,13.681,5.17,.282,20.379,1.481)
 g.lesson(5.12,13.964,4.273,3.54,'助走をつけて、浮き桟橋に跳ぶ','embark !piloted')
 // The central floating pontoon is always there. The stern one needs an open call.
 deck(g,5.252,-.119,19.931,3.763,4.728,{edgePaint:3,m:plank,tag:'wood',thick:1.214,surface:'wood'})
 for(let k of [-1,1]){
  g.box(5.253+k*1.714,-.864,19.923,.445,1.339,4.829,hull,.052)
  g.box(5.253+k*1.714,-.562,19.923,.486,.122,4.833,orange)
  for(let j of [-1,1])bollard(g,5.202+k*1.523,-.112,19.93+j*1.993,0,.111)
  g.cyl(5.262+k*2.259,-.32,19.934,.167,6.92,lead,56,.029)
  g.cyl(5.262+k*2.259,3.129,19.934,.201,.085,gun,11)
  g.cyl(5.262+k*2.259,-.126,19.934,.24,.348,orange,12)
 }
 pontoon(g)
 g.safe(5.258,-.119,19.652,5.361,.542,25.378,1.77)
 deck(g,5.261,.089,25.079,3.494,1.485,{m:cat,surface:'plate',edgePaint:2})
 deck(g,5.26,.081,26.621,3.501,1.617,{m:cat,surface:'plate',edgePaint:0})
 // Sling the jump grating from the ferry's upper frame. Clear the running line.
 for(const k of [-1,1]){
  const x=5.263+k*1.722
  g.push(x,.069,25.844).detail(16)
  g.box(0,-.166,.0,.162,.353,3.139,liner,.022)
  g.box(0,-.292,.0,.192,.114,3.153,anti,.012)
  g.beam([0,-.241,-1.152],[0,-1.427,1.965],.127,.194,gun,.013)
  g.cyl(.0,.29,-1.401,.067,.786,orange,16,.008)
  g.cyl(.0,.679,-1.401,.081,.102,ash,16,.007)
  g.ring(0,.027,-1.403,.11,.042,gun,16,6)
  g.rod([.0,.599,-1.401],[.0,1.511,1.724],.024,zinc,12)
  g.box(0,-.142,.817,.177,.412,.528,anti,.01)
  for(let z=-1.243;z<=1.371;z+=.57)g.cyl(0,.018,z,.027,.021,brass,6)
  g.pop()
 }
 g.safe(5.291,.084,25.845,5.279,2.93,30.311,1.21)
 g.lesson(5.283,25.773,3.6,3.111,'<kbd>Space</kbd> 縁に飛びついて乗り込む')
 g.pin('ladder',5.301,1.371,27.641)
 // Return via a winch and an outboard raft. Signal boat's route folds under the deck midway.
 deck(g,-5.811,.252,23.232,3.68,4.174,{edgePaint:3,m:cat,support:3.297,surface:'plate'})
 g.safe(-5.801,.252,23.241,-5.794,.011,17.138,1.767)
 g.phase('piloted linked','linkFloat',[-5.827,.069,17.184],PI,h=>h.floor(0,0,3.135,4.221,0,'wood').block(0,0,3.145,4.222,.377,-.377,'climb'),[0,-3.14,0])
 g.lesson(-5.806,22.714,3.813,4.587,'<kbd>Q</kbd> 電話をつないで浮き桟橋を戻す','piloted !linked')
 deck(g,-5.81,0,11.499,3.721,3.044,{edgePaint:1,m:bitumen,support:2.804})
 for(let j of [-1,1]){
  g.cyl(-5.799+2.044*j,-.471,17.128,.153,5.48,zinc,48)
  g.cyl(-5.799+2.044*j,1.876,17.128,.155,.252,orange,10)
  g.cyl(-5.799+2.044*j,-.708,17.128,.232,1.413,rubber,54,.027)
  g.tube([[-5.799+2.044*j,.132,16.787],[-5.799+2.03*j,-.811,15.561],[-5.801+1.709*j,-.089,13.093]],.016,rope,7)
  rails(g,-5.795+1.798*j,0,11.528,2.94,half,1.127,'rail',zinc)
 }
 redPost(g,-7.454,.0,12.931,1.324,0x91efc1)
 redPost(g,-4.099,.252,21.34,1.367,0x74dfcd)
 g.safe(-5.792,0,11.65,-5.594,1.028,8.41,1.33)
 g.pin('aftRamp',-5.804,.317,17.066)
}
function woodenTag(g){
 g.push(.0,.0,.0,.0,.0,-.067)
 g.push(.0,.0,.0,.0,half)
 g.ring(.0,.0,.0,.031,.006,brass,14)
 g.pop()
 g.rod([.0,-.012,.0],[.005,-.055,.006],.014,red)
 g.box(.0,-.103,.0,.117,.149,.024,cream,.018)
 g.print(.0,-.113,.014,.106,.114,P.lastTag,X,Y,.311)
 g.pop()
}
export const harborParts={linkFloat,gangLock,woodenTag}

function boatSide(g){
 // A steel double-ended liner. Constant width between the two davits.
 g.push().detail(10)
 const shape=[[-2.938,12.026,3.841],[-1.563,13.624,4.946],[-1.477,13.653,4.964],[-.753,14.019,5.032],[.656,14.116,5.133],[.761,14.126,5.143],[1.378,14.128,5.163]]
 const width=(u,j)=>{let a=shape[j],c=max(.0,(abs(u)-8.364)/(a[1]-8.364));return a[2]*(1-.466*c*c-.333*c*c*c)}
 const profile=(u,i,k)=>[shape[i][1]*u,shape[i][0],k*width(shape[i][1]*u,i)]
 for(let k of [-1,1]){
  for(let h=0;h+1<shape.length;h++){
   let material=[anti,hullWhite,anti,liner,orange,hullWhite][h]
   g.grid(127,1,28,shape[h+1][0]-shape[h][0],material,(u,v)=>{
    let s=(2*u-1)*k
    let p=profile(s,h+v,k),a=profile(s+.0001,h+v,k),b=profile(s-.0001,h+v,k),n=norm(cross(sub(a,b),sub(profile(s,h+1,k),profile(s,h,k))))
    return [...p,...n,s*k*14,p[1]]
   })
  }
  let binding=[]
  for(let i=0;i<=44;i++){
   let p=profile(i/22-1,4,k)
   p[1]-=.946;p[2]-=.059*k;binding.push(p)
  }
  g.tube(binding,.169,rubber,10)
  let cap=[]
  for(let i=0;i<=44;i++){
   let p=profile(i/22-1,6,k);cap.push([p[0],p[1]-.109,p[2]])
  }
  g.tube(cap,.119,hullWhite,8)
  for(let j of [-11.839,-8.42,-3.29,.036,2.839,7.729,10.518]){
   let z=width(j,4)
   let ang=(k===1?0:PI)+.841*Math.sign(j)*max(0,(abs(j)-8.81)/3.18)*k
   fender(g,j,.001,k*(z+.226),ang,1.061)
  }
  for(let j of [-9.042,-1.169]){
   g.push(j,.783,5.151*k,k===1?0:PI)
   g.print(0,.169,.013,1.376,.394,P.shipName,X,Y,.471)
   g.pop()
  }
 }
 g.grid(128,1,28.25,10.36,wet,(u,v)=>{
  let x=(2*u-1)*shape[6][1],d=width(x,6)
  return [x,1.379,d*(1-2*v),0,1,0,x,-d*(1-2*v)]
 })
 for(let k of [-1,1]){
  for(let j=0;j<shape.length-1;j++){
   g.quad(profile(k,j,-k),profile(k,j+1,-k),profile(k,j+1,k),profile(k,j,k),[anti,hullWhite,anti,liner,orange,hullWhite][j])
  }
 }
 g.pop()
 g.floor(0,0,19.62,10.319,1.379,'wet')
 g.block(0,0,19.62,10.319,3.847,-2.472,'climb')
 edge(g,5.243,1.392,-5.16,3.719,PI)
 edge(g,-5.821,1.392,-5.163,3.461,PI)
 rails(g,-.316,1.381,-5.05,7.163,PI,.921,'rail',hullWhite)
 rails(g,.0,1.381,5.06,19.71,.0,.991,'rail',hullWhite)
 for(let s of [-1,1]){
  rails(g,9.495*s,1.379,0,9.951,half,.961,'rail',hullWhite)
  rails(g,8.467*s,1.379,-5.053,s>0?2.816:1.927,0,.926,'rail',hullWhite)
  for(let t of [-1,1]){
   bollard(g,8.858*s,1.379,4.596*t,.0,.224,hullWhite)
   g.block(8.858*s,4.589*t,.617,.633,.609,1.379)
   let points=[]
   for(let j=0;j<6;j++)points.push([s*(9.651+j*.862),1.463+(1-(j-4)**2*.065)*.263,t*width(9.651+j*.862,6)])
   g.tube(points,.097,hullWhite,8)
   g.tube(points.map(p=>add(p,[0,.411,0])),.022,cream,6)
   g.tube(points.map(p=>add(p,[0,.831,0])),.03,gun,6)
   for(let p of points)g.rod(p,add(p,[0,.825,0]),.032,hullWhite,8)
   g.tube([[8.84*s,1.578,t*4.587],[10.139*s,1.581,t*4.978],[12.612*s,-.127,t*7.422],[16.78*s,-.179,10.773*t]],.037,rope,7)
   g.cyl(16.78*s,.029,t*10.773,.291,5.613,lead,11)
   g.cyl(16.78*s,2.636,t*10.773,.299,.427,hullWhite,11)
  }
  let x=s*11.5
  g.push(x,1.381,.0,0).detail(8)
  g.box(.0,.271,.0,1.133,.538,2.519,liner,.033)
  for(let i of [-1,1]){
   g.push(0,.986,i*.472,0,half)
   g.cyl(0,.0,.0,.477,.72,rust,17,.026)
   for(let j of [-1,1])g.cyl(0,.361*j,0,.539,.083,lead,18,.016)
   for(let j=-4;j<=4;j++)g.ring(0,.063*j,0,.491,.041,rope,17,5)
   g.pop()
  }
  g.pop()
  redPost(g,13.532*s,1.369,.033,2.073,s>0?0xfc3225:0x7bf394)
  for(let k of [-1,1]){
   g.push(s*9.438,1.381,k*1.856)
   g.cyl(0,1.508,.0,.097,3.172,hullWhite,10)
   g.cyl(0,.15,.0,.211,.244,zinc,12)
   g.tube([[0,3.088,.0],[0,3.246,.0],[-.427*s,3.421,0],[-.79*s,3.421,.0]],.068,hullWhite,10)
   g.cyl(-.723*s,3.397,.0,.208,.181,lead,38,.048)
   g.ring(-.723*s,3.312,.0,.174,.012,zinc,38,8)
   g.ball(-.723*s,3.306,.0,.161,.054,.161,lamp(0xffbd71,2.55),38,14)
   g.light(-.723*s,3.206,.0,0xffbb73,1.831,.203)
   g.pop()
  }
 }
}
function mast(g,x,y,z,scale=1){
 g.push(x,y,z,0,0,0,scale).detail(7)
 g.cyl(0,.072,0,.453,.15,gun,13,.016)
 g.lathe(0,0,0,[[.176,.144],[.131,2.261],[.074,4.688],[.034,5.587]],hullWhite,11)
 for(let j=1;j<=3;j++){
  let w=1.925-j*.393
  g.box(0,.011+j*1.409,0,w*2,.095,.111,hullWhite)
  for(let k of [-1,1]){
   g.rod([.042*k,j*1.409-.547,0],[w*k,j*1.409,.0],.029,zinc,6)
   g.cyl(w*k,j*1.409+.097,0,.073,.157,lamp(j===1?0xff8637:0xfff2d2,3.057),29,.019)
   g.glow(w*k,j*1.409+.104,0,j===1?0xff8637:0xffeaba,.332,.354)
   if(j===1)g.rod([w*k,j*1.409,0],[1.633*k,.014,-.84],.012,ink,5)
  }
 }
 for(let i=0;i<16;i++)g.rod([-.164,.243+i*.251,.124],[.188,.243+i*.251,.124],.015,gun,6)
 bulb(g,0,5.731,.0,.082,0xff4324,5)
 for(let k of [-1,1]){
  g.tube([[.0,4.956,.0],[.428*k,3.447,1.453],[1.641*k,.119,4.018]],.014,gun,5)
  g.tube([[.0,5.148,.0],[1.467*k,3.433,-1.513],[3.293*k,-1.407,-2.394]],.014,zinc,6)
 }
 g.pop()
}

function ferry(g){
 g.push(0,0,32.564)
 boatSide(g)
 pilotCabin(g)
 davit(g)
 g.safe(5.269,1.379,-3.612,5.511,2.393,2.17,1.429)
 arrow(g,5.236,1.381,-3.526,PI,.656)
 rails(g,6.528,1.381,-1.737,5.696,PI,.831,'vault',hullWhite)
 g.safe(5.649,1.379,1.918,2.217,3.171,1.922,1.863)
 g.lesson(5.193,-3.154,4.412,3.313,'<kbd>Space</kbd> 柵を越えて、船の奥へ','!onboard')
 g.pin('pilothouse',2.23,3.527,1.923)
 g.pin('aft',-5.934,1.983,-5.048)
 freight(g,7.494,1.379,3.519)
 g.block(7.494,3.519,1.567,1.11,1.55,1.379)
 for(let s of [-1,1]){
  g.push(8.501*s,1.381,.15,-s*half)
  for(let i=0;i<3;i++){
   let h=.739+(i%2)*.073
   drum(g,(i-1)*.631,0,.0,i!==1?liner:anti,.302,h)
  }
  g.block(.0,.0,1.953,.682,.942)
  g.pop()
 }
 g.pop()
}


function helm(g,x,y,z){
 g.push(x,y,z)
 g.box(.0,.427,.0,.512,.852,.511,liner,.039)
 g.box(.0,.14,.0,.634,.16,.668,sash,.018)
 g.box(.0,.887,.0,.548,.18,.566,green,.052)
 g.cyl(0,1.022,.0,.188,.121,brass,18,.016)
 g.cyl(0,1.096,.0,.161,.039,portholeBlue,18,.009)
 g.print(.0,1.119,.0,.278,.278,P.meter,X,back,.148)
 for(let q of [-1,1]){
  g.ball(q*.297,.961,.072,.082,.082,.082,q<0?red:green)
  g.rod([q*.231,.961,.072],[q*.293,.961,.072],.016,brass,8)
 }
 g.push(0,.816,.416,0,1.292,0)
 g.cyl(0,-.046,0,.073,.171,gun,17,.016)
 g.cyl(0,.012,0,.096,.071,brass,17,.009)
 g.ring(0,0,0,.378,.035,varnish,48,9)
 g.ring(0,.027,0,.36,.008,brass,41,6)
 for(let j=0;j<8;j++){
  g.push(0,0,0,TAU/8*j+.178).detail(18)
  g.rod([0,0,.089],[0,0,.43],.021,bark,10)
  for(let r of [.32,.15,.417]){
   g.push(0,0,r,0,half)
   g.cyl(0,0,0,.032,.034,brass,12,.004);g.pop()
  }
  g.ball(0,0,.471,.028,.027,.073,walnut,11,6)
  g.pop()
 }
 g.pop()
 g.item('wheel',0,.853,.438,.418,2.01)
 g.block(0,.084,.724,.832,1.119)
 g.pop()
}
function stubs(g){
 g.box(0,0,0,1.674,1.682,.116,post,.028)
 g.box(0,0,.07,1.59,1.597,.021,fray)
 g.print(0,.004,.083,1.566,1.571,P.tags)
 for(let i=0;i<44;i++){
  let x=(i%8-3.5)*.1931,y=.639-.26*Math.floor(i/8)
  g.rod([x,y,.082],[x,y,.14],.008,gun,7)
  g.ball(x,y,.14,.016,.016,.012,i===43?orange:gum,8,4)
 }
 // Only one little paddle remains in a rack built for 44 evacuees.
 g.phase('!tookTag','woodenTag',[-.097,-.657,.151],.089)
 g.item('lastTag',-.097,-.769,.159,.143,2.381)
 g.item('tags',.0,.131,.114,.512,2.617)
 g.push(0,.961,.043);marking(g,.892,.282,P.tally,ink);g.pop()
}
const gum=M(0,0x968574,.241,.47,.5)
function signalConsole(g){
 desk(g,-1.812,.832,-1.371,2.06,.827,marine)
 g.push(-1.783,.833,-1.323)
 rack(g,-.442,.0,-.07,.97,.537,.402,1,liner)
 rack(g,-.442,.539,-.07,.943,.167,.394,0,ash)
 g.item('receiver',-.377,.357,.136,.36)
 g.push(.329,.001,.047,.153)
 g.box(.0,.047,.011,.482,.092,.433,liner,.017)
 g.box(0,.091,.011,.444,.01,.377,cream,.002)
 for(let q of [-1,1]){
  let x=q*.098
  g.cyl(x,.111,-.012,.061,.034,ink,18)
  g.cyl(x,.144,-.012,.047,.052,q<0?orange:green,18,.004)
  g.box(x,.101,.108,.129,.009,.059,gun)
  g.print(x,.108,.108,.113,.052,q>0?P.starboard:P.portSide,X,back)
 }
 g.item('foghorn',0,.136,.0,.226)
 g.pop()
 g.pop()
 g.push(1.879,0,-1.321)
 desk(g,.0,.831,.0,2.031,.766,zinc)
 g.push(-.228,.001+.831,.058,-.137)
 book(g,0,0,0,.731,.06,.487,blue,0,true)
 for(let s of [-1,1])g.print(s*.166,.063,-.007,.323,.423,P.logPier,X,back)
 g.item('manifest',0,.07,.0,.279)
 g.pop()
 deskLamp(g,.391,.832,-.233,.441)
 g.push(.673,.832,.128,.21)
 photo(g,.0,.0,.0,P.captain,-.058,.243)
 g.item('captain',0,.04,0,.181)
 g.pop()
 mug(g,.192,.832,.177,.052,cream)
 g.pop()
 helm(g,-.031,-.001,-1.18)
}
function pilotCabin(g){
 const y=2.624
 // The shallow house sits above an engine room battened shut for the weather.
 g.box(0,2.003,1.032,6.819,1.225,6.138,hullWhite)
 g.screen(1,0,2.551,1.032,6.091,6.787)
 g.push(0,y,.0)
 deck(g,0,.0,.972,7.04,6.507,{tag:'hard',m:M(16,0x998879,1.299,.743),edgePaint:12,curb:false})
 g.block(.0,.983,7.032,6.486,1.232,-1.235,'climb')
 g.box(0,2.841,.872,7.439,.252,6.878,hullWhite,.053)
 g.screen(1,0,2.811,.872,6.757,7.309)
 g.box(0,2.738,.883,7.491,.052,6.9,liner,.011)
 g.box(.0,2.733,1.094,6.537,.057,6.071,cream)
 for(let k of [-1,1]){
  let z=k<0?-1.976:4.003
  g.box(0,.541,z,6.661,1.102,.136,hullWhite)
  g.screen(2,0,.541,z,6.613,1.056)
  g.screen(2,0,2.401,z,6.609,.615)
  g.box(0,2.401,z,6.677,.662,.125,hullWhite)
  for(let i=0;i<=6;i++){
   g.box(i*1.088-3.264,1.58,z,.082,1.251,.124,sash)
   if(i!==6){
    let x=i*1.088-2.72
    g.box(x,1.064,z,.966,.068,.216,liner)
    g.box(x,2.089,z,1.004,.059,.204,liner)
    if(k<0){
     let p=x-.444
     g.rod([p,1.096,z-.102],[x+.017,1.571,z-.12],.011,ink,6)
     g.rod([x-.152,1.341,z-.12],[x+.195,1.917,z-.122],.015,ink,6)
    }
   }
  }
  g.block(0,z,6.715,.206,2.777)
  let x=k*3.243
  g.box(x,1.359,-.566,.141,2.725,2.78,hullWhite)
  g.screen(0,x,1.359,-.566,2.66,2.716)
  g.screen(0,x,1.361,3.528,2.662,.996)
  g.box(x,1.361,3.528,.141,2.722,1.049,hullWhite)
  g.block(x,-.566,.145,2.757,2.667)
  g.block(x,3.529,.145,1.051,2.667)
  for(let a of [.847,2.99]){
   g.box(x,1.28,a,.297,2.555,.147,liner,.013)
   g.block(x,a,.289,.143,2.59)
  }
  g.box(x,2.478,1.821,.177,.601,2.403,hullWhite)
  g.box(x,2.182,1.901,.302,.08,2.14,liner)
  g.box(x,.048,1.921,.201,.094,2.093,faded)
  g.push(k*3.336,1.539,-.59,k*half)
  marking(g,1.319,.44,P.officeWindow,hullWhite)
  g.pop()
  g.box(k*2.81,2.031,.0,.042,.522,.056,hullWhite)
  for(let i=0;i<3;i++)g.box(k*3.189,.271+i*.079,-.2,.066,.049,1.631,post)
  g.push(k*2.472,1.042,-2.064,PI)
  lifeRing(g,0,.04,.061,0,.364)
  g.pop()
 }
 // Lamps and marks inside the wheelhouse
 g.box(-1.431,1.296,3.938,2.056,2.59,.072,post)
 g.push(-1.439,1.423,3.871,PI)
 stubs(g)
 g.pop()
 g.box(1.76,.868,3.789,1.949,1.084,.542,ash,.018)
 g.block(1.742,3.755,1.973,.631,1.446)
 g.push(1.74,1.411,3.71,PI)
 for(let k=0;k<10;k++)book(g,-.596,.024*k,-.023,.386,.023,.268,k%3?cloth:walnut,g.rng(-.066,.037))
 g.item('chart',-.58,.173,.022,.224)
 g.push(.29,.033,.0,-.15)
 g.box(0,0,0,.622,.083,.358,bark,.016)
 g.box(0,.058,-.015,.511,.036,.271,ochre,.006)
 ticket(g,.051,.091,.011,.08,.156)
 punch(g,-.126,.092,.001,.414)
 g.item('knife',0,.101,.011,.232)
 g.pop()
 g.pop()
 signalConsole(g)
 g.push(0,2.522,-2.116,PI)
 marking(g,1.813,.542,P.shipName,hullWhite)
 g.pop()
 dial(g,.23,2.355,-1.836,.211,brass,P.clock,27)
 strip(g,0,2.57,1.189,1.288,.0,0xffc876,2.673)
 g.light(.0,2.342,1.186,0xffd6a9,2.803,[1.061,.112,.293])
 g.light(-1.477,2.228,3.288,0xf9b55a,.972,.229)
 g.light(-1.117,1.201,-.807,0x95ffdf,.384,.091)
 g.push(0,3.01,.0)
 mast(g,.056,0,.117,.937)
 g.push(1.642,0,1.721,.0,.0,-.131)
 g.lathe(0,0,0,[[.417,0],[.389,.169],[.313,1.46],[.309,1.53]],liner,22)
 g.cyl(.0,1.216,0,.34,.378,red,19,.01)
 g.cyl(0,1.51,.0,.347,.082,sash,18)
 g.pop()
 g.cyl(-1.692,.294,1.781,.117,.649,lead,11)
 g.box(-1.692,.661,1.781,1.993,.197,.153,cream,.035)
 g.pop()
 g.safe(.241,0,1.794,-2.017,.927,-.788,1.913)
 g.pin('receiverFace',-2.013,1.192,-1.124)
 g.pin('emptyBoard',-1.467,1.259,3.717)
 g.pop()
}

function shoreline(g){
 g.push().detail(5)
 // A continuous sloping causeway behind the ticket office, rather than
 // a distant horizon line peeking through the break in the storm.
 for(let k of [-1,1]){
  g.push(k*8.136,.0,2.931,-k*.113)
  let length=19.644
  g.box(k*9.783,-1.391,.0,length,3.011,5.827,mortar)
  g.box(k*9.783,.161,2.903,length,.274,.267,earth)
  for(let j=0;j<10;j++){
   let x=1.002+j*1.95
   g.box(x*k,-.793,2.962,.331,2.391,.328,lead)
   g.cyl(x*k,.454,2.886,.041,.961,sash,5)
   g.rod([x*k,.861,2.886],[(x+1.95)*k,.861,2.886],.036,lead,5)
   g.rod([x*k,.562,2.886],[(x+1.95)*k,.562,2.886],.018,lead,5)
   if((j+1)%3===0)fender(g,x*k,-.678,3.323,.0,.788)
   if(j%2)continue
   if(j===6&&k<0){
    power(g,k*x,.191,.891,7.61,.021,false)
    continue
   }
   let h=[3.311,6.197,3.074,4.678,5.445][j/2],m=j%4?brick:earth
   g.push((x+.951)*k,.0,.0)
   g.box(0,h/2,.416,3.602,h,2.329,m)
   g.box(.0,h+.047,.497,3.823,.203,2.683,sash)
   if(j%4===0)g.box(.0,h+.351,.041,2.213,.429,1.349,earth)
   for(let b=0;b<(h>5?2:1);b++)facade(g,.0,1.617+b*2.376,1.594,2.612,1.106,.0,(j===2||j===8)?false:.861,4,bark)
   if(j===0)canopy(g,.0,2.771,1.655,3.723,1.221,.0,navy,8)
   if(j===0&&k===1){g.box(-.016,3.632,1.758,2.927,.644,.097,gun);g.print(-.016,3.641,1.809,2.866,.64,P.store,X,Y,.42)}
   g.pop()
  }
  for(let j=0;j<3;j++)drops(g,[[k*2,5.723+j*.163,.607],[k*10,4.836+j*.164,.651],[k*17,6.77+j*.131,1.096]],.37,1)
  g.pop()
 }
 g.pop()
}
function davit(g){
 g.push(-5.637,1.379,-.947)
 // Storm has tipped the dinghy in its sling. The red paddles
 // sit just clear of the deck if the player gets down low.
 for(let q of [-1,1]){
  g.box(q*1.983,.136,.0,.467,.272,.491,hullWhite,.019)
  g.tube([[1.981*q,.197,0],[1.981*q,2.019,0],[1.864*q,2.814,.17],[1.246*q,3.36,.418]],.109,hullWhite,10)
  g.block(q*1.971,0,.429,.47,3.258)
  g.rod([1.58*q,.972,.011],[1.938*q,2.107,0],.031,zinc)
  g.rod([1.246*q,3.36,.418],[1.311*q,1.657,.193],.031,rope)
  g.rod([1.246*q,3.36,.418],[1.311*q,1.657,-.271],.034,rope)
  g.cyl(1.246*q,3.38,.418,.164,.078,gun,10)
 }
 g.push(.0,1.698,.01,0,.259,PI)
 g.grid(20,9,3.721,1.711,orange,(u,v)=>{
  let z=(v*2-1),x=u*2-1,r=1-.813*x*x
  let h=.376*r*(1-z*z*.933)
  return [x*1.926,-h,z*.611*r,x*.312,-1,z*1.19]
 })
 for(let s of [-1,1]){
  let q=[]
  for(let j=-10;j<=10;j++){
   let x=j*.1,r=1-.812*x*x
   q.push([1.926*x,-.023,.627*r*s])
  }
  g.tube(q,.041,cream,7)
 }
 for(let j=-1;j<=1;j++)g.box(j*.756,.0,.038,.212,.063,1.177-.226*abs(j),bark)
 g.pop()
 g.box(0,1.321,.569,3.664,.139,.138,faded,.011)
 warn(g,.0,1.324,.645,2.713)
 g.print(0,1.694,.814,.392,.398,P.drop,X,Y,.232)
 g.box(0,1.69,.779,.412,.412,.054,liner,.009)
 g.block(.0,.041,3.888,1.407,1.162,1.176,'traverse')
 g.item('davit',1.274,1.488,.789,.21,2.106)
 arrow(g,.0,.012,1.408,PI,.741)
 g.pop()
 g.safe(-5.734,1.379,2.263,-5.8,2.034,-5.601,1.684)
 g.lesson(-5.757,1.683,3.664,3.013,'<kbd>C</kbd> 吊った小舟の下を滑り込む','piloted')
 g.safe(-5.815,1.379,-3.605,-5.844,1.128,-8.754,1.286)
 g.phase('!piloted','gangLock',[-5.827,1.38,-4.792],0,h=>h.block(.0,0,3.561,.313,2.424),[.0,3.61,0])
}

// Two steel floats keep the wooden landing above the surge. Mooring collars
// leave room for the vertical guide piles to piston inside them.
function pontoon(g){
 g.push(5.252,0,19.931).detail(16)
 const tarred=M(4,[.42,.61,.59],1.166,.241,.4)
 const scum=M(23,[.429,.484,.373],.395,.718,.054)
 const wetRim=M(3,[1.321,1.316,1.234],.74,.277,.71)
 const stripe=M(2,[2.21,2.067,1.761],.682,.614,.197)
 const rng=rand(256)
 for(const k of [-1,1]){
  const xp=1.129*k
  g.push(xp,-1.627,0,0,half)
  g.cyl(0,0,0,.695,4.526,tarred,48,.122)
  for(const z of [-1.627,-.55,.55,1.627])g.ring(0,z,0,.69,.035,anti,38,7)
  for(const f of [-1,1]){
   g.ring(0,2.261*f,0,.359,.021,anti,34,7)
   g.cyl(0,2.269*f,0,.195,.023,scum,32,.007)
  }
  g.pop()
  // Oxidised waterline and barnacles on the harbour side.
  const x=2.259*k+.01
  g.push(x,0,.003)
  for(const h of [-.41,-.637]){
   g.ring(0,h,0,.337,.067,gun,36,8)
   g.box(-.251*k,h,0,.341,.117,.669,liner,.018)
  }
  for(const z of [-.285,.285]){
   g.cyl(-.205*k,-.536,z,.041,.389,anti,12,.007)
   g.cyl(-.205*k,-.333,z,.065,.051,wetRim,6)
  }
  g.cyl(0,-1.973,0,.1694,1.237,scum,41)
  g.cyl(0,-1.167,0,.1702,.412,anti,40)
  for(let j=0;j<5;j++)g.cyl(0,.349+j*.118,0,.1711,.042,j%2===0?stripe:orange,33)
  g.ring(0,2.901,0,.177,.018,anti,39)
  g.cyl(0,3.19,0,.125,.074,stripe,34,.021)
  g.ring(.0,.143,0,.178,.019,brass,42)
  g.push().detail(4)
  for(let j=0;j<41;j++){
   const a=rng(0,TAU),y=rng(-1.986,-1.316)+.112*cos(a*2),r=rng(.006,.026)
   g.push(.169*sin(a),y,.169*cos(a),a,half,.463)
   g.lathe(0,0,0,[[r,0],[r*.563,r*.753],[r*.392,r*.795],[r*.25,r*.547]],j%3?scum:lead,6)
   g.pop()
  }
  g.pop().pop()
  g.push(0,0,k*2.369,k<0?PI:0).detail(14)
  g.box(0,-.184,.042,3.501,.13,.087,anti,.015)
  g.box(.0,-.348,.013,3.513,.042,.023,stripe,.003)
  for(const s of [-1,1]){
   g.box(s*1.271,-.837,.022,.096,1.016,.059,gun,.009)
   for(const y of [-.503,-1.13]){
    g.push(s*1.271,y,.063,0,half)
    g.cyl(0,0,0,.031,.022,wetRim,6,.001)
    g.pop()
   }
   g.push(s*.86,-.756,.063,0,half,.094)
   g.ring(.0,0,0,.261,.091,rubber,31,11)
   for(const d of [-1,1])g.ring(.0,.064*d,0,.253,.015,tarred,34,7)
   g.pop()
   for(const d of [-1,1])g.tube([[s*.86+d*.123,-.209,.095],[s*.86+d*.126,-.331,.128],[s*.86+d*.121,-.479,.157],[s*.86+d*.107,-.622,.055]],.017,rope,9)
  }
  g.pop()
 }
 g.pop()
}

// Lash the fish boxes down. The back of the load is visible to a player
// coming up over the rail, so the stencil and handles wrap both ways.
function freight(g,x,y,z){
 const ice=M(5,[.703,1.03,1.138],.928,.481,.221)
 const wet=M(14,[1.438,1.645,1.773],1.14,.413)
 const tarpaulin=M(17,[.163,.361,.417],.683,.458,.221)
 g.push(x,y,z,-.117).detail(14)
 for(let i=0;i<3;i++){
  g.push(0,.513*i,0,.022*sin(i*5))
  const paint=i===0?ice:i===1?wet:hullWhite
  g.box(0,.247,0,1.479,.455,1.038,paint,.018)
  for(let k of [-1,1]){
   g.push(0,0,0,k===1?0:PI)
   for(let j of [-1,1]){
    g.box(.673*j,.249,.531,.071,.421,.058,anti,.007)
    g.box(.733*j,.249,.477,.065,.431,.072,gun,.005)
    g.box(.421*j,.342,.524,.235,.089,.021,ink,.01)
    g.box(.421*j,.381,.54,.241,.026,.039,j===-1?brass:zinc,.007)
   }
   g.print(-.048,.213,.528,.745,.249,P.cargo)
   g.pop()
  }
  for(const h of [.058,.463])g.box(0,h,0,1.551,.076,1.108,gun,.012)
  g.pop()
 }
 const R=(s,t)=>1.565+.016*cos(s*16.77+1.47*sin(t*16.3))+.013*sin(17.7*t+4.56*s)+.005*sin(63.*s+5.99*t)
 g.grid(44,26,1.739,.993,tarpaulin,(u,v)=>{
  const X=u*1.569-.796,Z=.526-v*.917
  const y=R(X,Z)-.764*max(0.,-.516-X)
  return [X,y,Z,R(X-.011,Z)-R(X+.011,Z),.022,R(X,Z-.011)-R(X,Z+.011)]
 })
 for(let k of [-1,1]){
  const a=k*.412
  g.tube([[a,.066,-.616],[a,.496,-.598],[a,1.511,-.58],[a,1.588,-.512],[a,1.591,.154],[a,1.583,.549],[a,1.523,.592],[a,.51,.613],[a,.051,.661]],.029,rope,12)
  g.box(a,.761,-.628,.092,.223,.041,zinc,.005)
  for(let t of [-1,1])g.box(a,.779+t*.061,-.658,.122,.022,.056,gun,.006)
 }
 g.pop()
}
