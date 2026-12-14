import {underpass} from './underpass.ts'
import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.ts'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {cement,pool,yellow,faded,pedal,cat,edge,warn,arrow,rails,deck,shutter,toll,drum,ropeDrop,festoon,routeSign} from './routes.js'
import {P} from './type.ts'
const bluePaint=M(3,[.56,.963,1.381],1.687,.39,.32),concrete=M(9,0xbfb6a9,3.74,.74)
function pump(g,x,y,z,lampTone=0xee6434,angle=-half){
 g.push(x,y,z,angle).detail(8)
 g.cyl(0,-1.426,0,1.061,5.71,marine,26,.054)
 for(let r of [-2.4,-1.07,-.936,.67,1.11,1.388]){
  g.cyl(0,r,0,1.158,.108,r>1?hull:gun,26,.012)
 }
 g.cyl(0,1.528,0,.813,.39,fuse,20)
 for(let j=0;j<16;j++){
  g.push(0,1.407,0,j*TAU/16)
  g.cyl(0,.01,1.041,.041,.141,brass,6)
  g.pop()
 }
 for(let i of [-1,1])g.tube([[.644*i,.16,.538],[1.139*i,.16,.814],[1.423*i,.16,.835],[1.63*i,-.118,.835],[1.63*i,-3.631,.835]],.224,i<0?rust:hull,14)
 g.tube([[0,1.541,0,.623],[0,1.764,0,.61],[0,1.852,0,.446],[0,3.316,0,.38],[0,3.737,-.096,.376],[0,4.001,-.413,.376],[0,4.129,-.866,.376],[0,4.129,-2.53,.381]],.367,rail,18)
 g.push(0,.394,1.238);marking(g,.681,.213,P.press,hull);g.pop()
 g.push(0,1.853,.732)
 g.cyl(0,0,0,.13,.138,gun,12);g.cyl(0,.151,0,.099,.203,lamp(lampTone,4),14,.016)
 g.light(0,.249,.133,lampTone,1.03,.226)
 g.glow(0,.172,.21,lampTone,.872,.546)
 g.pop()
 g.pop()
}
function spillway(g,n){
 const L=n*(7.932-.121)
 for(let i=0;i<7;i++){
  let z=3.43+i*5.65
  g.push(L,0,z,-n*half).detail(9)
  g.box(0,1.986,-.19,5.651,12.2,.342,concrete)
  for(let a of [-1,1]){
   g.box(2.79*a,2.575,.032,.082,11.73,.174,hull)
   g.box(2.775*a,5.36,.197,.097,.194,.43,rail)
  }
  if((i+n)%2){
   g.print(0,5.433,.014,3.897,4.177,P.drip)
   g.print(-.723,1.416,.028,2.73,2.41,P.drip)
   g.box(.014,4.154,.119,3.05,3.97,.213,gun)
   porthole(g,0,4.166,.19,1.229)
   g.light(.114,3.915,1.315,0x62cbff,12.843,[.71,.577,.262])
  }else{
   g.print(.641,3.367,.004,3.64,5.336,P.drip)
   if(i===3&&n<0)g.print(-.135,2.468,.016,4.95,4.41,P.machine)
   else{
    g.print(.12,1.813,.028,3.477,3.311,P.drip)
    // Service bay numbers and the old high-water marks are visible by torch.
    let plate=i===1?P.station:i===5?P.press:i===3?P.power:P.caution
    g.push(.331,3.49,.107);marking(g,1.761,.491,plate,hull);g.pop()
    for(let k=0;k<5;k++){
     g.box(-.798,.369+.201*k,.071,.281+(k===2?.288:0),.067,.058,k===2?red:cream)
    }
   }
   for(let k of [1.421,4.773]){
    g.box(-1.606,k,.266,1.184,.151,.194,hull)
    bolt(g,-1.072,k,.367,.054,gun,6)
   }
   for(let k=0;k<4;k++){
    let a=-1.976+k*.247
    g.box(a,2.885,.171,.12,10.85,.143,k%2?green:rust)
   }
   g.box(.371,5.525,.12,3.176,.184,.287,green)
   for(let j=0;j<4;j++)g.box(1.964,.116+j*.412,.551,.172,.086,.92,zinc)
  }
  g.pop()
 }
}
export function shaft(g){
 const R=g.rng,H=8.1,D=40.23
 g.push().detail(11)
 threshold(g,-7.93,7.93,H)
 g.actor('hatch','bulkhead',0,0,.011)
 g.box(0,-2.16,.003,15.832,4.26,.13,marine)
 g.box(0,1.977,D,15.789,12.25,.197,concrete)
 g.block(0,D,15.861,.33,14,-4)
 g.plane(0,H,D*.5,15.825,D,hull,X,Z)
 g.grid(111,276,15.717,D,M(0,0x3b6a78,2.42,.241,.51,0,65),(u,v)=>[(u-.5)*15.717,-1.218,D*(1-v),0,1,0])
 for(let s of [-1,1]){
  g.block(s*7.692,D*.5,.211,D,14,-4)
  spillway(g,s)
  for(let j=0;j<3;j++){
   let y=6.522+j*.29,x=s*(3.872+j*.553)
   g.rod([x,y,.071],[x,y,D],.137+j*.079,[gun,rail,rust][j],10)
   for(let k=0;k<8;k++){
    let z=2.13+5.24*k
    g.rod([x,y,z],[x,y,z+.069],.17+j*.079,green,12)
   }
  }
  g.box(7.61*s,.973,D*.5,.427,.79,D,marine)
  g.rod([7.217*s,-.267,.071],[7.217*s,-.267,D],.251,hull)
  for(let j of [3.838,14.926,26.318,37.101]){
   if(s>0&&j===14.926)continue
   let x=5.376*s
   pump(g,x,.469,j,s>0?0xff5519:0x5ac6f9,-s*half)
  }
 }
 for(let j=0;j<7;j++){
  let z=4.522+j*5.641
  g.box(0,6.379,z,15.76,.21,.24,green)
  g.box(0,7.862,z,15.76,.219,.291,green)
  for(let i=-5;i<=4;i++)g.beam([i*1.53,7.874,z],[(i+.5)*1.53,6.427,z],.102,.128,hull).beam([(i+.5)*1.53,6.427,z],[(i+1)*1.53,7.874,z],.102,.128,hull)
  g.cyl(-2.911,5.684,z,.137,1.351,zinc,11)
  if(j%3===0)festoon(g,[-6.226,6.814,z-.322],[5.966,6.336,z+.098],1.269,4,3)
  if(j===1||j===3||j===5){
   ropeDrop(g,-3.649,6.375,z,4.12+j*.43,.41,5)
   ropeDrop(g,3.127,6.388,z,j===1?1.616:4.086,.128,3)
  }
 }
 g.pop()
 // Last unbroken stretch, then the ladder crosspiece.
 deck(g,0,1.6,36.287,3.511,7.659,{edgePaint:2,support:3.87})
 for(let k of [-1,1]){
  rails(g,k*1.671,1.6,36.472,6.916,half)
  g.rod([k*1.663,1.41,32.516],[k*1.663,1.41,39.821],.113,k>0?rust:bluePaint)
  g.box(k*1.499,2.928,38.25,.18,2.731,.17,hull)
  g.rod([k*1.624,1.592,32.59],[k*1.624,2.609,32.59],.052,rail)
  bulb(g,k*1.624,2.661,32.598,.058)
  g.light(k*1.624,2.691,32.748,0xff6332,1.32,.161)
 }
 g.box(0,4.24,38.25,3.101,.152,.24,hull)
 strip(g,0,4.138,38.25,1.936,0,0xb6eaff,4.246)
 g.light(1.881,3.933,35.79,0xff9946,3.167,.351)
 g.light(-2.06,3.021,34.286,0x9cd7ff,2.917,.561)
 g.light(-.012,.232,31.483,0x46caf1,3.75,.634)
 g.light(-1.269,-.366,18.924,0x5fcffb,6.117,.63)
 g.light(3.027,-.831,13.178,0xff633b,7.98,.689)
 g.light(3.701,.287,7.713,0x92deff,5.57,.443)
 g.light(-3.534,.472,6.875,0x56beff,5.48,.588)
 for(let a of [-1,1]){
  let p=a*(1.653)
  g.push(p,4.258,36.811,-a*half)
  g.rod([0,-1.951,0],[0,2.142,0],.066,hull)
  g.box(0,0,.132,.233,.312,.139,fuse,.018)
  g.box(0,0,.216,.187,.227,.075,lamp(a>0?0xffab5b:0xd7feff,5),.012)
  g.glow(0,0,.337,a>0?0xff8e41:0x98e8ff,.992,.378)
  g.pop()
 }
 // Assembly seams in the plating, conduits and ties. Feet can still step on the lip.
 for(let j=0;j<4;j++){
  let u=33.14+j*1.883
  g.box(0,1.6019,u,3.295,.0072,.011,ink)
  g.box(0,1.6021,u+.021,3.291,.0072,.032,zinc)
  for(let k of [-1,1])for(let x of [.36,1.13,1.535]){
   g.cyl(k*x,1.608,u+.064,.017,.012,gun,6)
  }
 }
 function lineWorn(k,length){
  for(let j=0;j<3;j++){
   let start=39.813-.041*j,xx=k*(1.552-j*.044),top=1.623
   g.tube([[xx,1.897,start],[xx,top+.023,start-.096],[xx,top,start-.301],[xx,top,start-.67],[xx-.033*k,top,start-.935],[xx-.081*k,top,start-1.138],[xx-.081*k,top,start-1.384],[xx-.067*k,top,start-1.561],[xx,top,start-2.193],[xx,top,start-length+.36],[xx+.042*k,top+.059,start-length+.16],[xx+.12*k,top+.139,start-length],[xx+.171*k,top+.406,start-length-.166],[xx+.181*k,2.287,start-length-.19]],j?.017:.021,j===1?gun:rubber,7)
  }
 }
 lineWorn(-1,5.536);lineWorn(1,4.081)
 for(let k of [-1,1]){
  for(let j=0;j<(k>0?3:4);j++){
   let z=39.12-j*1.256
   g.box(k*1.501,1.642,z,.267,.018,.054,fuse,.004)
   g.cyl(k*1.382,1.644,z,.017,.03,zinc,7)
  }
  g.box(1.62*k,2.131,34.325,.172,.267,.272,gun,.044)
  g.cyl(1.62*k,2.326,34.337,.034,.18,brass,10)
 }
 // A single work glove, left at the far end of the gangway.
 g.push(-1.083,1.604,33.36,-.759)
 g.ball(0,.023,0,.066,.021,.076,cloth,10,6)
 g.box(0,.03,.061,.108,.047,.039,faded,.008)
 for(let j=0;j<4;j++)g.tube([[-.043+j*.028,.024,-.042],[-.049+j*.031,.024,-.094],[-.046+j*.032,.022,-.118-.009*(2-abs(j-2))]],.015,cloth,7)
 g.tube([[.036,.024,-.008],[.079,.028,-.039],[.092,.026,-.081]],.019,cloth,7)
 g.pop()
 festoon(g,[-1.614,4.266,36.72],[1.617,4.22,36.703],.431,4)
 g.push(-1.603,0,32.462)
 for(let i=0;i<2;i++){
  g.tube([[.01,2.25+i*.216,.974],[.004,2.16+i*.164,.69],[-.051,2.01+i*.26,.373],[-.481,1.76+i*.21,-.061],[-.644,1.6+i*.3,-.211],[-.805,1.09+i*.343,-.281],[-.733,.778+i*.519,-.343]],.033,i?rail:gun,8)
 }
 g.pop()
 for(let j of [1,2,3])festoon(g,[-5.921,6.23,35-j*.277],[6.242,6.158,29.462-j*.292],.817+j*.201,2)
 ropeDrop(g,2.114,6.68,31.117,6.462,.45,5)
 rails(g,0,1.6,35.629,3.364,0,.918,'vault')
 routeSign(g,0,3.291,39.775,P.shaft,1.612,PI)
 arrow(g,0,1.6,33.478)
 warn(g,0,1.611,32.73,2.471,0,'top')
 // A steel lock gate short enough to get a knee onto. A second gate hangs at chest level.
 deck(g,-.452,1.468,27.767,3.64,5.523,{edgePaint:1,support:3.801,throat:true})
 deck(g,-1.343,2.765,22.649,3.027,4.879,{edgePaint:3,support:5.216,thick:1.565})
 for(let i=-1;i<=1;i++){
  g.box(-1.343+i*.91,2.083,25.111,.841,1.099,.073,bluePaint,.016)
  g.print(-1.343+i*.91,2.105,25.151,.529,.529,P.towards,X,Y,.55)
 }
 edge(g,-1.343,2.77,25.128,2.987)
 g.light(-1.56,3.926,26.183,0xffc275,3.962,[.68,.146,.12])
 rails(g,-2.191,1.468,27.865,4.974,half)
 g.rod([-.878,5.22,29.642],[2.883,5.206,29.642],.075,gun)
 strip(g,-.389,4.866,29.655,1.425,0,0xbbeced,2.641)
 for(let a of [-1,1]){
  g.rod([-.39+a*.68,4.86,29.642],[-.39+a*.68,7.66,29.642],.028,ink)
  rails(g,-1.343+a*1.427,2.765,22.684,4.63,half)
 }
 shutter(g,-1.343,2.765,22.433,2.898,2.767,1.103)
 g.light(-1.493,5.715,23.963,0xc2eaff,3.315,.196)
 arrow(g,-.886,2.766,20.977,-.281)
 g.light(.47,4.415,20.185,0xff8648,1.337,[.19,.19,.219])
 // Jump sideways across a break in the catwalk.
 deck(g,.058,2.107,16.746,3.944,3.162,{edgePaint:5,support:4.57})
 rails(g,-1.789,2.107,16.647,2.895,half)
 rails(g,.024,2.107,15.252,3.741,0)
 arrow(g,.529,2.11,16.598,-half,1.222)
 routeSign(g,.141,2.731,15.32,P.east,1.153)
 g.light(.139,4.196,16.589,0xffb764,4.132,.286)
 deck(g,5.211,1.566,13.866,3.016,8.851,{edgePaint:10,support:3.946})
 for(let k of [0,1]){
  let z=18.17-k*2.952
  g.cyl(3.883,2.52,z,.045,1.992,coal,10)
  g.cyl(3.883,3.528,z,.071,.216,lamp(0xee8a44,4.17),10)
  g.glow(3.797,3.53,z,0xff9948,.68,.6)
 }
 rails(g,6.59,1.566,13.979,8.519,half)
 rails(g,5.234,1.566,14.214,2.825,0,.821,'vault')
 g.light(4.461,3.481,16.418,0xffa356,3.217,.191)
 arrow(g,5.051,1.569,15.277,0,.899)
 arrow(g,4.731,1.569,10.693,half,.808)
 g.light(5.44,4.236,11.356,0x86d3eb,4.382,.255)
 // Last gap to the maintenance steps.
 deck(g,.042,.996,10.211,4.448,3.603,{edgePaint:4,support:3.551})
 g.rod([2.123,1.032,11.922],[2.123,3.411,11.922],.06,ink)
 g.box(2.123,3.483,11.933,.173,.309,.182,lamp(0xffcc92,3.64),.03)
 g.light(2.297,3.596,11.918,0xffc990,2.17,.16)
 g.glow(2.275,3.468,11.929,0xffbd67,.713,.53)
 rails(g,.031,1,11.891,4.187)
 rails(g,-2.025,.997,10.232,3.188,half)
 rails(g,-1.183,.997,8.546,1.651)
 arrow(g,.92,1,9.936,.293)
 for(let j=0;j<6;j++){
  let y=(5-j)*.166
  g.floor(.722,8.207-.41*j,1.997,.429,y,'rim')
  g.box(.722,y-.058,8.207-.41*j,1.997,.111,.425,j%2?gun:hull)
  g.box(.722,y-.021,8.418-.41*j,1.999,.039,.052,yellow)
 }
 for(let k of [-1,1]){
  let x=.722+.956*k
  g.rod([x,-.071,5.986],[x,1.069,8.625],.066,zinc)
  g.rod([x,.945,5.95],[x,1.967,8.584],.037,rail)
  for(let j=0;j<4;j++)g.cyl(x,.481+j*.317,5.998+j*.816,.027,1.11,green,10)
 }
 deck(g,0,0,3.018,6.746,6.05,{support:2.81,edgePaint:1,m:tide})
 rails(g,3.251,0,3.168,5.444,half)
 // The west end of this rail is a lifting gate.
 rails(g,-1.832,0,5.976,2.801)
 for(let k of [-1,1]){
  g.push(k*2.607,0,.251)
  pipe(g,.01,3.917,.106,8.037,.268,k>0?green:hull,5)
  valve(g,.01,1.68,.486,.279)
  g.block(.017,.177,.634,.628,5)
  g.pop()
 }
 g.push(-2.248,0,2.126,.568);toll(g,0,0,0);g.pop()
 g.pin('toward',0,1.179,-.32)
 strip(g,0,2.757,.337,1.824,0,0xbdebca,2.197)
 routeSign(g,0,3.513,.102,P.shaft,2.629)
 g.print(0,5.621,.086,3.944,2.395,P.machine)
 g.light(1.314,3.265,4.873,0xff854c,4.772,.285)
 g.light(-1.48,2.597,1.243,0xffadc3,.757,.449)
 drum(g,2.384,.005,3.782,rust)
 drum(g,2.611,.004,3.074,hull)
 g.block(2.457,3.493,.868,1.511,.895)
 // Respawns face the next risky move, never the edge just cleared.
 g.pin('start',0,1.6,38.894)
  .safe(0,1.6,38.896,.115,1.316,30.096,1.6,'排水区')
  .safe(-.59,1.468,28.411,-1.344,2.883,23.177,2.372)
  .safe(-1.221,2.765,24.169,-1.183,3.5,21.401,1.211)
  .safe(.317,2.107,16.853,5.074,2.95,16.763,2.01)
  .safe(5.072,1.566,16.747,5.062,2.488,10.755,1.645)
  .safe(5.451,1.566,10.808,.766,1.632,10.511,1.482)
  .safe(.912,.996,10.582,.242,.891,3.137,1.481)
  .safe(.003,0,3.374,-2.084,1.043,2.136,2.473)
 underpass(g)
 g.lesson(0,38.252,5,3.91,'<kbd>W A S D</kbd>移動　　<kbd>Shift</kbd>走る　　クリックで視点操作')
  .lesson(0,36.319,5,1.718,'前に進みながら <kbd>Space</kbd> 乗り越える')
  .lesson(0,33.398,5,3.56,'<kbd>Shift</kbd> で助走　　縁で <kbd>Space</kbd> 跳ぶ')
  .lesson(-.57,27.904,5,5.664,'黄色い縁へ　　<kbd>Space</kbd> 長押しでよじ登る')
  .lesson(-1.367,23.765,3.51,3.206,'<kbd>C</kbd> かがむ　　走りながら押すと滑り込む')
  .lesson(-1.327,21.345,3.874,1.844,'<kbd>Shift</kbd> ＋ <kbd>Space</kbd> 飛び移る')
  .lesson(.093,16.779,4.81,3.523,'右の灯りへ跳ぶ')
  .lesson(5.261,11.033,3.589,3.243,'左の足場へ')
  .lesson(-.039,3.317,6.66,5.777,'<kbd>E</kbd> 電話に出る','!westGate14',0)
}
