import {type Mesh,type Material,M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {type Stage,ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.ts'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.ts'
import {cement,pool,yellow,faded,pedal,cat,edge,warn,arrow,rails,deck,shutter,toll,drum,ropeDrop,festoon,routeSign} from './routes.js'
import {aqua,bare,oxide,chalky,contact,creamCord,tin,jar,vinyl,cementGreen,rind,signed,cage,coil,chain,wallSeam,handwheel,switches,breaker,snare,toolbox,boots,glassBottle,gasBottle,shipLocker} from './deepsea.js'
import {stool,receiver} from './objects.js'
import {plant,curtain,cupboard,sink,bowl,pot,bench} from './house.js'
import {type Color,type V3,type V4,clamp,mix,smooth,pose,mat4,dist,pt} from '../core/math.ts'

import {skyLights,earth,stucco,mortar,ash,wet,tar,plank,brick,bone,skyline,tile,aerial,facade,rooftop} from './town.js'
import {lifeRing,bollard,fender,redPost} from './harbor.js'
import {batten,signal,marineLight,floodTube} from './lamps.ts'
import {hawser} from './finishing.ts'
import {bay,point} from './bay.js'
import type {Profile} from '../graphics/mesh.ts'
const back:V3=[0,0,-1]
const whitewash=M(10,[1.279,1.262,1.291],3.11,.486,.043,0,40)
const lead=M(3,0x617076,1.215,.429,.351),salt=M(4,0xd2dbdb,1.137,.437,.336),stain=M(3,0xb83e27,.799,.442,.327)
const base=M(8,0x92999f,1.751,.511,.117)
const greenstone=M(23,[1.231,1.38,1.367],1.628,.609,.067,0,39)
const blackstone=M(23,[1.086,1.112,1.226],1.383,.449,.103,0,39)
const chestnut=M(14,0x926547,.688,.481,.11)
const verdigris=M(1,0x5b8388,1.471,.428,.553)
const ochreIron=M(2,[1.674,.912,.267],.78,.329,.226)
const bright=M(1,0xeebf89,.276,.214,.784)
const frontPlate=M(7,[.831,1.137,1.337],.997,.372,.364,0,1)
const coldSteel=M(1,0x617780,.404,.237,.642)
const ironBlue=M(3,0x28505e,1.32,.468,.283)
const glazed=M(11,0xf2e5d6,1.02,.362,.197)
const wetMask=M(19,0x375769,.671,.19,.497)
const wetPlank=M(13,0xa47b59,.826,.417,.062,0,1)
const bottle=M(19,0x456569,.512,.206,.396)
const sodium=0xffae5c,ice=0x7cdff9,vermilion=0xff4522
const sea=-10,centre=27,peak=20,axis=22
const toe=2.581,lower=4.454,first=6.618,hidden=7.78,ledge=8.41,top=10.738
const middle=11.228,high=12.61,last=15.47,final=18.31
const far=54.8
const amber=lamp(sodium,2.018),cold=lamp(ice,2.551)
const paths=M(2,0xd4b06b,.651,.383,.261)
const dark=M(4,0x323c46,.83,.477,.516)
const lightPlate=M(3,0xe6ddc2,1.16,.423,.313)
const shade=M(3,0x415258,.644,.523,.535)
const drift=M(14,0x786755,1.881,.437)
const whiteBand=M(2,0xfdf5d9,.973,.413,.411)
const worn=M(9,0xd1cac0,2.171,.59,.172,0,1)
const window90=M(19,0x6594ac,.965,.147,.442,.0,37)
const lens90=M(19,0xb5deef,.517,.144,.293,.054,38)
const handrail=M(5,0xffdaa4,1.69,.281,.56)
const yellowEdge=M(2,[1.52,1.127,.476],.768,.339,.398,.085)
const points90:V3[]=[]
const lampAt:V3=[0,axis,centre]


// The return walk hangs from the cliff. Between the stone corbels the
// gratings are bolted to pairs of unequal angle brackets.
function bracket(g:Mesh,x:number,y:number,z:number,d:number,a=0,h=1.557){
 g.push(x,y,z,a).detail(10)
 g.box(0,-.134,d*.5,.139,.265,d+.211,lead,.017)
 g.box(.0,-(.23+h)*.5,.037,.197,h+.32,.162,lead,.014)
 for(let q of [-1,1]){
  g.box(0,-.269,d*.5,.21,.043,d+.19,gun,.012)
  g.beam([q*.053,-.278,d-.122],[q*.053,-h+.021,.091],.058,.096,copper,.009)
  for(let [dy,dz] of [[-.211,.037],[-h+.061,.132],[-.194,d-.162]]){
   g.cyl(q*.109,dy,dz,.052,.038,brass,9,.006)
  }
 }
 g.pop()
}
function walkway(g:Mesh,w:number,d:number,skin:Material=frontPlate){
 const all=Math.max(1,Math.ceil(d/1.52))
 for(let n=0;n<all;n++){
  const z=d*((n+.5)/all-.5)
  g.box(0,-.073,z,w,.146,d/all-.005,skin,.012)
  g.box(0,-.209,z-d/(all*2)+.101,w+.021,.165,.113,lead,.009)
  for(let k of [-1,1]){
   const x=k*(w*.5-.142)
   g.cyl(x,.004,z-.091,.024,.011,gun,8,.002)
   g.cyl(x,.014,z-.091,.018,.012,chrome,6,.002)
  }
 }
 for(let k of [-1,1]){
  let x=k*(w*.5-.024)
  g.box(x,-.096,0,.078,.22,d+.021,coldSteel,.012)
  g.box(x,-.202,0,.125,.047,d+.022,verdigris,.008)
 }
}
// The geometry builder stores axis-aligned floor spans. All elevated
// landings overlap in plan, but never share a height or a collision box.
function plate(g:Stage,x:number,y:number,z:number,w:number,d:number,skin=frontPlate){
 g.floor(x,z,w,d,y,'wet').block(x,z,w,d,.351,y-.355,'climb')
 g.push(x,y,z)
 if(w>d*1.5){g.push(0,0,0,half);walkway(g,d,w,skin);g.pop()}
 else walkway(g,w,d,skin)
 g.pop()
}
function rock(g:Stage,x:number,y:number,z:number,w:number,d:number,bottom=sea-.63){
 const H=y-bottom
 g.floor(x,z,w,d,y,'wet').block(x,z,w,d,H,bottom,'climb')
 g.push(x,y,z)
 g.box(0,-.127,0,w,.254,d,worn,.041)
 g.box(0,-.118-H*.5,0,w-.197,H-.189,d-.197,base,.098)
 g.box(0,-.462,0,w-.18,.032,d-.18,greenstone,.008)
 g.box(0,-1.531,0,w-.152,.142,d-.152,stain,.015)
 g.pop()
}
function rail90(g:Stage,x:number,y:number,z:number,len:number,a=0,color=salt,h=1.055,kind:'rail'|'vault'|'none'='rail'){
 g.push(x,y,z,a).detail(12)
 const n=ceil(len/1.54)
 for(let i=0;i<=n;i++){
  const u=(i/n-.5)*len
  g.cyl(u,.041,0,.094,.082,coldSteel,12,.008)
  g.cyl(u,h*.508,0,.0396,h+.018,color,12,.006)
  g.cyl(u,.189,0,.049,.19,lead,15,.011)
  for(let j of [h,.552*h])g.cyl(u,j,0,.053,.114,lead,12,.01)
  g.ball(u,h+.035,0,.057,.056,.057,brass,12,7)
 }
 for(let v of [1,.552])g.rod([-len*.5,v*h,0],[len*.5,v*h,0],v===1?.037:.024,v===1?color:lead,12)
 g.box(0,.071,0,len,.116,.021,shade,.006)
 if(kind!=='none')g.block(0,0,len+.029,.107,kind==='vault'?h:2.114,-.018,kind)
 g.pop()
}
function flight(g:Stage,x:number,z:number,y:number,y2:number,d:number,a:number,w=2.561,both=true){
 const h=y2-y,n=ceil(h/.212),depth=d/n
 g.push(x,y,z,a).detail(15)
 for(let j=0;j<n;j++){
  const u=(j+.5)*depth,v=h*(j+1)/n
  g.floor(0,u,w,depth+.007,v,'wet')
  g.box(0,v-.043,u,w,.086,depth+.013,frontPlate,.012)
  g.box(.0,v-.016,u-depth*.5+.013,w-.034,.042,.051,j===0||j===n-1?yellowEdge:lead,.006)
  if(j%3===2)for(let k of [-1,1])g.box(k*(w/2-.134),v+.005,u,.116,.011,depth*.68,paths,.004)
 }
 for(let k of [-1,1]){
  const X=k*(w*.5-.013)
  g.beam([X,-.073,.0],[X,h-.148,d],.133,.213,lead,.012)
  g.beam([X,-.216,.0],[X,h-.286,d],.19,.036,coldSteel,.009)
  if(!both&&k<0)continue
  for(let m=0;m<2;m++){
   let j=m===0?1.188:.733
   g.rod([X,j,0],[X,h+j,d],m===0?.038:.021,m===0?salt:lead,14)
  }
  const parts=ceil(d/1.25)
  for(let i=0;i<=parts;i++){
   const t=i/parts
   g.cyl(X,h*t+.532,d*t,.042,1.307,lead,14,.008)
   g.cyl(X,h*t+1.187,d*t,.049,.119,bright,12,.008)
   if(i<parts)g.block(X,d*(t+.5/parts),.115,d/parts+.026,h/parts+2.211,t*h-.077)
  }
 }
 g.pop()
}


function edge90(g:Stage,x:number,y:number,z:number,w:number,a=0){
 edge(g,x,y,z,w,a,yellowEdge)
 g.push(x,y,z,a).detail(17)
 for(let k of [-1,1]){
  const j=k*(w*.5-.134)
  g.box(j,-.067,0,.244,.141,.159,lead,.029)
  g.box(j,-.049,-.079,.163,.061,.041,amber,.017)
  g.box(j,.008,0,.146,.017,.066,amber,.009)
 }
 g.pop()
}
function pinlight(g:Stage,x:number,y:number,z:number,c=sodium,h=1.15,energy=2.91){
 g.push(x,y,z).detail(14)
 g.cyl(0,.066,0,.147,.132,lead,26,.012)
 g.cyl(.0,h*.434,0,.076,h*.841,stain,21,.007)
 for(let j of [.25,.543,.695])g.cyl(0,h*j,0,.081,.083,salt,21,.007)
 g.push(0,h-.178,0)
 marineLight(g,.065,c)
 g.pop()
 g.light(0,h-.014,0,c,max(.01,energy-1.584),.196)
 g.pop()
}

function linkMesh(g:Mesh){
 walkway(g,2.723,3.344,lightPlate)
 for(let k of [-1,1]){
  g.box(k*1.31,.061,.0,.116,.19,3.373,stain,.014)
  for(let v of [-1,1]){
   g.box(k*.991,.004,v*1.419,.249,.036,.413,yellowEdge,.008)
   g.cyl(k*1.302,.33,v*1.43,.074,.689,lead,17,.014)
   g.cyl(k*1.302,.643,v*1.43,.079,.113,cold,18,.013)
  }
 }
 g.print(0,.013,0,.631,.631,P.towards,X,back,.381)
}
function plank90(g:Stage,test:string,x:number,y:number,z:number,yaw=0){
 g.phase(test,'linkMesh',[x,y,z],yaw,p=>p.floor(0,0,2.723,3.344,0,'wet').block(0,0,2.723,3.344,.369,-.37,'climb'),[0,-7.358,0])
}

function approach(g:Stage){
 // Communications hut. Its west door remains shut until the carrier has come down.
 threshold(g,-5.193,5.193,3.633,false,glazed,verdigris)
 rock(g,0,0,2.673,10.854,5.413)
 rock(g,0,0,6.537,3.83,2.368)
 g.safe(0,0,2.041,0,6.126,20.111,1.923,'灯台の事務室')
 g.safe(0,0,6.439,0,1.722,14.751,1.121,'石橋の手前')
 rail90(g,-3.573,0,5.272,3.074)
 for(let n of [-1,1])rail90(g,n*1.8,0,6.447,2.19,half)
 edge90(g,0,0,7.705,3.512)
 g.lesson(0,6.478,3.79,3.123,'事務室から <kbd>Q</kbd> で社務所へ　吊り橋を戻す','!linked')
 plank90(g,'entered90 linked',0,.453,11.134)
 rock(g,0,1.172,15.241,4.431,2.479)
 edge90(g,0,1.172,14.079,3.916)
 g.safe(0,1.172,15.31,.0,3.756,19.929,1.137,'古い波止め')
 for(let n of [-1,1])pinlight(g,2.047*n,1.172,14.737,n>0?sodium:ice)
 flight(g,0,16.443,1.172,toe,1.514,0,2.915)
 plate(g,.391,toe,19.138,5.722,2.395)
 g.safe(0,toe,19.126,7.832,5.774,19.03,1.391,'塔の根元')
 rail90(g,-2.284,toe,19.081,2.024,half)
 rail90(g,.43,toe,20.204,5.387)
 edge90(g,1.03,toe,18.474,1.062,-half)
 arrow(g,.714,toe,19.137,-half,.653)
 // Ascend the four faces. The spiralling scaffold was put up to repaint the tower.
 flight(g,3.216,19,toe,lower,3.187,half)
 plate(g,7.961,lower,19.034,3.192,2.814)
 rail90(g,9.44,lower,19.103,2.716,half)
 rail90(g,7.966,lower,17.73,3.032)
 g.safe(8,lower,19.042,8,7.133,27.714,1.233,'南東の踊り場')
 pinlight(g,9.262,lower,17.991,ice,.873,2.331)
 flight(g,8,20.392,lower,first,4.283,0)
 plate(g,8,first,26.755,2.768,4.286)
 for(let side of [-1,1])rail90(g,8+side*1.311,first,26.638,3.872,half)
 edge90(g,8,first,28.869,2.619)
 g.safe(8,first,26.892,8,9.241,34.114,1.893,'旗索')
 g.lesson(8,27.831,2.84,2.372,'<kbd>Space</kbd> を押し続けて縁につかまる','!readWind')
 // This high lip can only be climbed, including on the assisted path.
 plate(g,8,hidden,33.423,3.29,6.122)
 g.block(8,30.437,3.29,.25,1.353,hidden-1.35,'climb')
 edge90(g,8,hidden,30.393,3.021,PI)
 rail90(g,9.478,hidden,33.466,5.781,half)
 rail90(g,8,hidden,36.361,3.081)
 rail90(g,6.501,hidden,31.99,2.541,half)
 pinlight(g,9.341,hidden,30.971,sodium)
 g.safe(7.994,hidden,34.946,1.712,9.647,35,1.342,'霧笛の下')
 g.lesson(7.482,35.113,3.18,2.755,'<kbd>Q</kbd> で切ると、霧笛の足場が戻る','!readWind linked')
 edge90(g,6.396,hidden,35,2.629,half)
 arrow(g,7.318,hidden,34.917,half,.631)
 plank90(g,'entered90 !linked',3.359,8.049,35,-half)
 plate(g,-1.114,ledge,35,3.651,2.747)
 edge90(g,.686,ledge,35,2.489,half)
 g.safe(-1.289,ledge,35,-7.881,12.393,35,1.183,'トランペット')
 for(let n of [-1,1])rail90(g,-1.047,ledge,35+n*1.276,3.403)
 flight(g,-2.917,35,ledge,top,3.543,-half)
 plate(g,-8,top,32.119,3.181,8.666,frontPlate)
 rail90(g,-8,top,36.352,2.932)
 rail90(g,-9.457,top,32.151,8.166,half)
 rail90(g,-6.506,top,30.683,5.438,half)
 pinlight(g,-9.308,top,36.123,sodium,1.228)
 g.safe(-8,top,35,-8,12.141,26.487,1.399,'北西の踊り場')
 g.block(-8,31.793,3.32,.433,2.916,top+1.119,'traverse')
 g.lesson(-8,33.184,2.946,2.251,'<kbd>C</kbd> を押して管の下へ滑り込む','!readWind')
 edge90(g,-8,top,27.823,2.983,PI)
 plate(g,-8,middle,21.883,3.94,8.755)
 rail90(g,-9.871,middle,21.882,8.406,half)
 rail90(g,-6.16,middle,23.213,5.938,half)
 edge90(g,-8,middle,26.223,3.44,PI)
 arrow(g,-8,middle,24.363,0,.686)
 pinlight(g,-9.621,middle,25.746,ice)
 g.safe(-8,middle,23.96,-8.18,12.617,18.136,1.793,'風向計')
 g.safe(-8,middle,19.14,-8.31,12.483,17.911,1.69,'信号所')
}

export function tower(g:Stage){
 skyLights(g,-.384,1.124,.422,.402,0xc7ddee)
 approach(g)
 office90(g)
 whistle(g)
 shelter90(g)
 upper(g)
 trestles(g)
 lanternGallery(g)
 lanternRoof(g)
 saltWater(g)
}
export const towerParts={linkMesh,ladderStop,lensWheel}

function ladderStop(g:Mesh){
 for(let n of [-1,1]){
  g.box(.0,1.763,n*.084,2.51,3.513,.083,ironBlue,.014)
  for(let x of [-1.248,0,1.248])g.box(x,1.711,n*.142,.073,3.409,.052,dark,.011)
  for(let y of [1.171,1.633])g.box(.0,y,n*.142,2.467,.111,.042,yellowEdge,.009)
  g.push(0,1.411,n*.182,n===1?0:PI)
  g.box(.0,.0,0,1.637,.457,.059,stain,.018)
  g.print(0,0,.035,1.558,.434,P.stripe)
  g.pop()
 }
}
function upper(g:Stage){
 g.phase('!readWind','ladderStop',[-6.051,middle,18.968],half,p=>p.block(0,0,2.846,.386,3.864,-.234),[0,5.223,0])
 flight(g,-6.077,19,middle,11.924,2.077,half)
 plate(g,-3.217,11.924,19,1.682,2.637)
 edge90(g,-2.381,11.924,19,2.456,-half)
 g.lesson(-4.331,19,3.884,2.54,'もう一度 <kbd>Q</kbd> で社務所へ','readWind !linked')
 plank90(g,'readWind linked',.478,12.286,19,half)
 plate(g,5.993,high,19,6.444,2.673)
 edge90(g,2.831,high,19,2.473,-half)
 rail90(g,6.007,high,17.814,6.153,0,lead)
 rail90(g,4.697,high,20.193,3.536,0,lead)
 rail90(g,9.131,high,18.902,2.481,half)
 rail90(g,5.621,high,19.013,2.483,half,stain,.82,'vault')
 g.safe(4.482,high,19,8,high+1.282,19,1.061,'赤い柵')
 g.lesson(4.264,19,2.55,3.354,'<kbd>Space</kbd> でまたぐ','readWind')
 pinlight(g,8.96,high,17.962,sodium,1.322)
 g.safe(8,high,19.066,8,high+3.819,27.211,1.214,'朝日の台')
 flight(g,8,20.292,high,last,5.384,0,2.374)
 plate(g,8,last,26.556,2.753,1.894)
 edge90(g,8,last,27.458,2.51)
 rail90(g,9.257,last,26.486,1.783,half)
 plate(g,8,last,32.918,3.086,6.916)
 rail90(g,9.43,last,32.84,6.738,half)
 rail90(g,8,last,36.243,2.83)
 rail90(g,6.553,last,31.414,3.651,half)
 edge90(g,8,last,29.493,2.736,PI)
 edge90(g,6.511,last,35,2.594,half)
 pinlight(g,6.758,last,29.76,ice,1.173)
 g.safe(8,last,31.14,8,last+1.366,35.164,1.728,'船の見える北口')
 g.safe(8,last,35,-1.56,last+2.077,35,1.481,'塗り替えの櫓')
 g.lineset('hoist90',[3.22,last+7.904,35],-1,5.48,-.351,.417,.719,true)
 g.lesson(8,34.717,3.368,3.356,'黄色い取っ手まで飛ぶ　<kbd>Space</kbd> 長押し','readWind')
 plate(g,-2.308,last,35,4.734,3.682)
 edge90(g,-.011,last,35,3.287,half)
 rail90(g,-2.272,last,36.753,4.574)
 rail90(g,-2.272,last,33.28,4.574)
 g.safe(-1.961,last,35,-7.511,last+3.482,35,1.621,'上げ潮')
 // A heavy lip, where the last flight has sheared off its mounting.
 plate(g,-7.033,16.697,35,3.789,3.051)
 g.block(-5.311,35,.35,3.042,1.451,16.697-1.451,'climb')
 edge90(g,-5.175,16.697,35,2.851,half)
 rail90(g,-8.782,16.697,35,2.831,half)
 rail90(g,-7.021,16.697,36.39,3.517)
 g.safe(-7.246,16.697,35,-7.157,21.449,27,1.27,'灯室の裏')
 g.lesson(-3.686,35,2.117,3.297,'<kbd>Space</kbd> 長押しでよじ登る')
 flight(g,-7.212,33.494,16.697,peak,5.394,PI,2.541)
 plate(g,-6,peak,26.744,5.031,2.853)
 rail90(g,-8.392,peak,26.59,2.449,half)
 rail90(g,-6.144,peak,25.464,4.612)
 rail90(g,-4.633,peak,28.017,2.212)
 g.safe(-7.128,peak,26.962,-1.391,21.857,27,1.116,'灯室')
 pinlight(g,-8.248,peak,25.738,vermilion,.946)
}

// Each ring has a ground face, a sharp inner return and a crown. Preserve
// the discontinuity in the normals at the join rather than smoothing it away.
function bullseye(g:Mesh){
 g.push(0,0,.843,0,half).detail(24)
 const groove:Profile[]=[[0,-.013],[1.123,-.013],[1.131,.047]]
 for(let j=12;j>0;j--){
  const R=.226+.075*j,ri=R-.075
  const slope=.129+.675*R*.837
  const depth=.026+.026*R
  groove.push([R,.017,.12,.99],[R-.002,.019,slope,1],[ri+.007,depth+.024,slope-.161,1],
   [ri+.003,depth+.027,-.003,1],[ri+.001,depth+.027,-.717,.641],
   [ri,.036,-.984,.179],[ri,.018,-.868,.221])
 }
 for(let i=0;i<=16;i++){
   const x=.225*(1-i/16),h=Math.sqrt(.431**2-x*x)
   groove.push([x,h-.333,x,h])
 }
 g.lathe(0,0,0,groove,lens90,148)
 g.ring(.0,.018,0,1.151,.032,bright,137,11)
 g.ring(.0,.046,0,.2238,.0051,coldSteel,67,7)
 g.ring(.0,.018,0,1.183,.018,lead,135,8)
 for(let j=0;j<32;j++){
  const a=TAU*j/32
  g.cyl(1.15*sin(a),.049,1.15*cos(a),.0125,.017,gun,7,.003)
 }
 g.pop()
}
function lensWheel(g:Mesh){
 g.push().detail(26)
 g.cyl(0,-1.251,0,1.331,.114,copper,124,.013)
 g.ring(0,-1.228,0,1.332,.031,bright,124,9)
 g.cyl(0,1.231,0,1.377,.072,ironBlue,124,.018)
 g.ring(0,1.19,0,1.357,.038,bright,144,9)
 g.cyl(0,1.296,0,1.056,.11,gun,74,.012)
 g.cyl(0,1.38,0,.34,.097,brass,45,.012)
 g.lathe(0,0,0,[[.482,-1.212],[.359,-1.173],[.286,-1.077],[.283,-.633],[.211,-.569],[.122,-.504]],lead,49)
 g.cyl(0,.003,0,.228,.967,lamp(0xffd298,3.117),41,.071)
 for(let n of [-1,1]){
  g.cyl(0,.52*n,0,.213,.106,copper,37,.016)
  g.cyl(0,.434*n,0,.221,.047,brass,37,.011)
 }
 for(let k=0;k<2;k++){
  g.push(0,0,0,k*PI)
  bullseye(g)
  // A thirteen-tier dioptric belt folds around the two shutters.
  for(let side of [-1,1]){
   const r=1.283
   for(let j=-8;j<=8;j++){
    const y=j*.1357
    g.lathe(0,y,0,[[r-.049,-.068],[r,-.063],[r+.013,.049],[r-.035,.066],[r-.049,.062]],lens90,42,.899,side===1?.704:-1.603)
   }
   g.cyl(side*1.047,0,.837,.044,2.387,bright,16,.009)
   g.cyl(side*1.291,0,.027,.056,2.418,lead,16,.006)
   for(let m of [-1,1]){
    g.box(side*.809,1.012*m,.837,.534,.352,.052,verdigris,.022)
    g.beam([side*.22,1.181*m,.881],[side*1.087,.196*m,.876],.054,.061,bright,.007)
    g.cyl(side*1.293,1.116*m,.0,.083,.092,bright,18,.011)
   }
  }
  g.pop()
 }
 g.pop()
}

function lanternRoof(g:Stage){
 g.push(.0,peak,centre).detail(11)
 // A pressed copper dome over a salt-weathered drum.
 g.lathe(.0,3.661,.0,[[2.169,-.108],[2.498,-.112],[2.562,-.092],[2.6,-.012],[2.578,.031],[2.226,.086],[2.213,.214],[1.818,.43],[1.275,.636],[.297,.987],[.129,1.087],[0,1.101]],verdigris,137)
 g.ring(.0,3.617,.0,2.578,.063,copper,114)
 g.ring(.0,3.741,.0,2.207,.042,lead,104)
 g.cyl(.0,3.587,.0,2.317,.153,lightPlate,126,.019)
 for(let j=0;j<16;j++){
  const a=TAU*(j+.5)/16
  g.push(0,0,0,a)
  g.tube([[0,3.772,2.27],[0,3.887,2.193],[0,4.107,1.812],[0,4.313,1.277],[0,4.637,.281]],.024,lead,11)
  g.pop()
 }
 for(let j=0;j<12;j++){
  g.push(0,0,0,TAU*j/12)
  g.box(.0,2.023,2.154,.1,3.115,.103,lead,.018)
  g.box(.0,2.024,2.211,.047,3.126,.021,brass,.004)
  for(let k of [.586,3.402]){
   g.box(.0,k,2.142,.194,.307,.23,ironBlue,.021)
   g.cyl(.0,k+.118,2.144,.154,.041,bright,18,.006)
  }
  // Struts protect the rotating optic. No collision past the launch gate.
  g.block(0,2.05,1.224,.414,4.282,-.341)
  g.push(0,0,0,PI/12)
  for(let h of [.494,.664,3.328,3.488]){
   g.box(0,h,2.059,1.146,.059,.139,brass,.009)
  }
  if(j%3!==1)g.beam([-.536,.637,2.073],[.536,3.361,2.073],.036,.054,lead,.007)
  g.pop()
  g.pop()
 }
 g.lathe(0,0,0,[[2.277,-.24],[2.277,.131],[2.175,.213],[2.169,.473],[2.026,.581],[1.469,.579],[1.39,.704],[1.329,.751],[0,.751]],ironBlue,145)
 for(let y of [.191,.458,.602])g.ring(0,y,0,y<.5?2.203:1.469,.027,bright,134)
 g.cyl(0,.698,0,1.381,.081,gun,101,.018)
 for(let i=0;i<69;i++){
  const a=TAU*i/69
  g.push(0,0,0,a)
  g.box(0,.667,1.341,.079,.134,.176,brass,.009)
  g.pop()
 }
 g.actor('bullseye','lensWheel',0,2,0)
 g.light(.0,1.997,.0,0xffedb9,8.16,.733)
 for(let i=0;i<4;i++){
  const a=TAU*(i+.5)/4,x=sin(a)*1.628,z=cos(a)*1.628
  g.light(x,2.145,z,0xffe1a8,3.72,[.336,.548,.336])
  g.glow(.836*x,2,.836*z,0xffebcb,.966,.371)
 }
 g.cyl(0,4.891,.0,.21,.78,gun,24,.024)
 g.cyl(0,5.141,.0,.36,.039,lightPlate,29,.01)
 g.ball(0,5.182,.0,.213,.247,.213,lamp(vermilion,4.116),39,21)
 g.cyl(0,5.443,.0,.167,.069,lead,29,.012)
 g.glow(0,5.194,.0,vermilion,1.697,1.828,1)
 g.light(0,5.227,.0,vermilion,3.994,.241)
 g.cyl(.0,6.017,.0,.036,1.196,brass,16,.006)
 g.ball(.0,6.607,.0,.084,.113,.084,bright,24,9)
 g.pop()
}

function lanternGallery(g:Stage){
 g.push(0,0,centre)
 // Tower, sea wall, lime render and banded red drum.
 g.push().detail(14)
 g.lathe(.0,0,.0,[[5.84,sea-3],[5.372,sea+.481],[4.409,2.234],[4.136,2.461],[4.051,2.537],[3.311,12.442],[2.952,17.638],[3.098,18.388],[3.171,18.477],[4.496,19.503],[4.604,19.648],[4.625,19.867],[4.548,19.958],[3.318,19.966],[0,19.966]],whitewash,169)
 g.lathe(0,0,0,[[5.638,-10.313],[5.316,-8.942],[4.878,-3.063],[4.517,2.138],[4.258,2.496],[4.107,2.533]],trace(base,40),144)
 g.lathe(0,0,0,[[3.811,6.074],[3.68,7.798]],stain,146)
 g.lathe(0,0,0,[[3.202,14.49],[3.078,16.228]],stain,159)
 g.block(0,0,5.781,5.781,24,sea)
 for(let i=0;i<16;i++){
  const a=TAU*i/16
  g.push(0,0,0,a)
  g.block(0,3.246,1.648,.386,15,-2.462)
  g.block(0,3,1.427,.35,7.144,12.352)
  g.beam([0,18.023,3.004],[0,19.503,4.483],.237,.212,base,.038)
  g.rod([.0,17.411,2.966],[0,19.411,4.265],.057,brass,12)
  g.pop()
 }
 for(let [r,y] of [[4.11,2.573],[3.809,6.053],[3.666,7.819],[3.216,14.471],[3.068,16.263],[3.081,18.113],[4.541,19.549]]){
  g.ring(0,y,0,r,.073,base,138,9)
 }
 g.pop()
 // Tall sash windows on staggered landings let the shaft be read from the water.
 for(let j=0;j<5;j++){
  const y=4.129+3.19*j,r=4.052-.0727*(y-2.53)
  for(let i=0;i<4;i++){
   let a=half*(i+.5*(j%2))
   g.push(.0,y,0,a)
   g.push(.0,0,r,-.001,-.073).detail(9)
   g.box(0,.0,0,1.243,1.842,.249,base,.067)
   g.box(0,.053,.033,1.076,1.536,.252,verdigris,.036)
   const lit=(i+j*2)%3!==0
   g.box(.0,.052,.133,.899,1.381,.089,lit?lamp(j%3===0?sodium:0xb3d9d4,j%3===0?1.221:.532):bottle,.022)
   g.box(0,-.827,.106,1.427,.152,.376,whiteBand,.021)
   for(let k of [-1,1]){
    g.box(k*.414,.0,.174,.049,1.373,.083,lead,.009)
    for(let v of [.0,.461])g.box(0,v*k+.048,.182,.861,.052,.061,lead,.005)
   }
   g.box(0,.05,.197,.042,1.411,.063,lead,.005)
   if(lit){
    g.light(.0,.226,.409,j%3===0?sodium:ice,2.452,[.327,.671,.146])
    g.glow(.0,.197,.263,j%3===0?sodium:ice,1.111,.147)
   }
   g.pop()
   g.pop()
  }
 }
 // Circular deck. Floor strips are only a few cm off the true edge,
 // with the safe walking radius inside the handrail.
 for(let i=0;i<72;i++){
  const z=9.02*((i+.5)/72-.5)
  g.floor(.0,z,2*Math.sqrt(4.52**2-z*z),9.02/72+.004,peak,'wet')
 }
 g.cyl(.0,19.894,.0,4.577,.212,worn,174,.022)
 g.ring(0,19.892,0,4.558,.054,copper,156,9)
 for(let r of [2.469,3.979,4.344])g.ring(.0,19.997,0,r,.014,coldSteel,164,7)
 for(let i=0;i<32;i++){
  const a=TAU*i/32
  const w=abs(cos(a))
  g.push(0,peak,0,a).detail(17)
  if(w>.339)g.block(.0,4.419,.901,.126,2.248,-.111,'rail')
  if(w>.19){
   g.cyl(.0,.582,4.419,.039,1.181,lead,13,.007)
   g.cyl(.0,.096,4.419,.062,.199,verdigris,18,.007)
   for(let j of [.361,.722,1.103])g.cyl(.0,j,4.419,.059,.079,bright,17,.012)
   g.ball(0,1.152,4.419,.064,.076,.064,salt,15,9)
  }
  g.pop()
 }
 for(let j of [.361,.722,1.103])for(let a of [0,PI]){
  g.ring(0,peak+j,0,4.419,j>1?.038:.022,j>1?salt:lead,90,9,.875*PI,a-.4375*PI)
 }
 g.pop()
 g.safe(-3.353,peak,27,0,axis,27,1.027,'レンズ')
 g.safe(0,peak,30.381,-5.863,21.492,47.841,1.29,'方位盤')
 g.safe(0,peak,23.719,-2.44,19.281,8,1.152,'外廊')
 plate(g,6.84,peak,27,5.986,2.637)
 rail90(g,7.037,peak,25.778,5.563)
 rail90(g,7.037,peak,28.241,5.563)
 edge90(g,9.728,peak,27,2.437,half)
 g.safe(7.687,peak,27,43.617,4.991,27,1.881,'荷下ろし線')
}

import {shoals,shift} from '../graphics/reef.ts'
function seaStone(g:Stage,x:number,z:number,R:number,h:number,i:number){
 const r=rand(10448+i*982)
 const a=sin(i*413)
 // Coarse plate boundaries survive at a distance. Fine fractures and barnacles
 // sit above the intertidal stripe. The waterline is shared with the wave map.
 const form=(u:number,v:number):V3=>{
  const t=u*TAU,L=sin(t),d=cos(t)
  let t0=v*1.12-.12
  const k=max(0,t0),y=sea+t0*h,rim=R*(1-.352*k-.534*k**5)
  const fracture=.082*R*sin(t*4+.717*i)+.128*R*cos(7*t+2.881*i)*sin(k*2.3+1.24)
  const irregular=.071*sin(t*17+4.67*v)*cos(t*11-v*1.224)
  const wave=shift(x+R*L,z+R*d)
  const radius=rim+(wave+smooth(.0,.23,k)*fracture+irregular)*(1-k**4)
  const slope=.073*h*sin(3.71*i+1.1)*L+.062*h*cos(3.24*i+2.119)*d
  return [x+radius*L+.137*a*R*k,(y+slope*k+.11*k*sin(t*9))-.048*k*R*abs(cos(t-a)),z+radius*d-.108*k*R]
 }
 g.push().detail(4)
 g.grid(ceil(59+R*8.49),24,TAU*R,h*1.521,i%3===1?greenstone:blackstone,(u,v)=>{
  const p=form(u,v)
  const n=norm(cross(sub(form(u+.0006,v),form(u-.0006,v)),sub(form(u,v+.0009),form(u,v-.0009))))
  return [p[0],p[1],p[2],n[0],n[1],n[2]]
 })
 g.grid(69,3,R*2,.727,greenstone,(u,v)=>{
  const p=form(u,1)
  return [mix(p[0],x+.137*a*R,v),mix(p[1],sea+h-.041*R,v),mix(p[2],z-.108*R,v),0,1,0]
 })
 const K=ceil(R*4.086)
 for(let k=0;k<K;k++){
  const u=r(),p=form(u,.172+.756*r()),sz=.091+.31*r()
  g.push(...p,TAU*u,-.357-.481*r(),-.28+.521*r())
  g.ball(0,0,0,sz,.192+sz*1.114,sz*.792,k%3?greenstone:base,8,6)
  g.pop()
 }
 g.pop()
}
function saltWater(g:Stage){
 for(const [i,p] of shoals.entries())seaStone(g,p[0],p[1],p[2],p[3],i)
 g.push(19.73,sea+1.264,.244,0,0,0,[1.912,1.193,1.614])
 bay(g,false)
 g.pop()
 g.push().detail(1)
 g.grid(515,435,110.5,99.51,trace(pool,12),(u,v)=>[14+(u-.5)*110.5,sea,98.59-v*99.51,0,1,0])
 g.pop()
 // West pier's waiting room. Its emergency lantern is amber, the neighbouring
 // harbour lights are red. The same vent and stairs appear on the range finder.
 const x=-21.364,z=46.819,y=-3.137
 g.push(x,y,z,PI-.04).detail(9)
 g.box(0,-1.016,0,9.761,2.162,6.491,base,.138)
 g.box(0,1.456,-.671,6.735,3.016,3.629,glazed,.033)
 g.box(0,3.037,-.612,7.272,.251,4.073,lightPlate,.047)
 for(let k of [-1,1]){
  g.box(k*2.036,1.823,1.15,1.891,1.438,.124,lead,.021)
  g.box(k*2.036,1.841,1.224,1.739,1.231,.079,bottle,.009)
  for(let j of [-1,1])g.box(k*2.036+.297*j,1.832,1.268,.05,1.301,.027,coldSteel,.003)
 }
 g.box(0,1.155,1.149,1.661,2.351,.2,ironBlue,.016)
 g.box(0,1.434,1.272,1.291,1.048,.064,wetMask,.007)
 g.box(-1.814,3.518,.749,1.054,.769,1.043,green,.014)
 g.box(-1.814,3.926,.749,1.162,.087,1.134,salt,.017)
 pinlight(g,-1.814,3.948,.749,sodium,.893,3.116)
 g.pin('roofLight',-1.814,4.983,.749)
 for(let j=0;j<13;j++)g.box(3.833,.157+.245*j,1.678-.274*j,.931,.123,.372,salt,.012)
 g.beam([4.239,.11,1.683],[4.239,3.199,-1.764],.109,.193,lead,.023)
 g.beam([4.239,1.114,1.683],[4.239,4.171,-1.764],.041,.077,lead,.009)
 for(let i=0;i<5;i++)g.cyl(4.242,.645+.776*i,1.683-.86*i,.034,1.072,salt,9,.007)
 for(let x of [-4.531,4.531]){
  g.cyl(x,.137,2.329,.249,2.816,gun,14,.031)
  g.cyl(x,1.41,2.329,.261,.213,salt,14,.022)
 }
 g.pop()
 point(g,31.985,sea+.591,21.393,7.008,.764,vermilion)
 for(let [x,z,c] of [[-16.471,8.192,vermilion],[16.632,18.164,ice],[38.219,33.336,vermilion],[.971,43.271,ice]]){
  g.push(x,sea,z)
  g.cyl(0,0,0,.287,4.716,coldSteel,25,.031)
  g.cyl(0,1.544,0,.321,.174,whiteBand,26,.01)
  g.cyl(0,2.47,0,.411,.411,c===ice?verdigris:stain,23,.037)
  g.ball(0,2.814,0,.181,.243,.181,lamp(c,4.07),24,12)
  g.glow(0,2.871,0,c,1.916,1.57)
  g.light(0,2.96,.011,c,6.534,.363)
  g.pop()
 }
}

// Couplers and truss joints are aligned with the actual landings. The
// scaffold is incomplete where the call reinstates one of the platforms.
function trestles(g:Stage){
 const corners=[
 [8,19,high,lower],[8,35,last,hidden],[-8,35,16.697,top],[-8,19,middle,6.218]
 ]
 const r=rand(4649127)
 for(const [x,z,h,floorLevel] of corners){
  const s=Math.sign(x),t=Math.sign(z-centre)
  g.push(x,0,z).detail(8)
  const pairs=[[-1,1],[1,1],[1,-1]]
  for(const [u,v] of pairs){
   const a=s*u*1.31,d=t*v*1.22
   g.cyl(a,(h+sea)*.5-.313,d,.128,h-sea+.477,ironBlue,21,.022)
   g.cyl(a,sea+.613,d,.214,2.764,lead,20,.023)
   g.cyl(a,sea+1.458,d,.236,.173,salt,19,.018)
   for(let k=0;k<6;k++){
    const y=sea+3.493+(h-sea-4.322)*k/5
    g.cyl(a,y,d,.153,.356,k===3?stain:salt,19,.021)
    g.cyl(a,y+.172,d,.174,.062,lead,19,.006)
   }
  }
  for(let j=0;j<2;j++){
   const [u,v]=pairs[j],[U,V]=pairs[j+1]
   const p:V3=[s*u*1.31,0,t*v*1.22],q:V3=[s*U*1.31,0,t*V*1.22]
   let lower=sea+.315
   const m=ceil((h-lower)/3.55)
   for(let i=0;i<m;i++){
    const y=mix(lower,h-.276,i/m),Y=mix(lower,h-.276,(i+1)/m)
    let offset:V3=j===0?[0,0,.09*t]:[.09*s,0,0]
    g.rod([p[0],Y,p[2]],[q[0],Y,q[2]],.053,verdigris,8)
    g.rod(add(p,[0,y,0]),add(q,[0,Y,0]),.047,lead,9)
    g.rod(add(add(p,[0,Y,0]),offset),add(add(q,[0,y,0]),offset),.043,r()<.41?lead:rust,8)
    for(let d of [p,q])g.ball(d[0],Y,d[2],.172,.107,.17,ironBlue,9,7)
   }
  }
  // Tangential rods return to the concrete collar on the tower.
  for(let hh of [-1.321,floorLevel-.672,(floorLevel+h)*.5+.247,h-.577]){
   if(hh>h)continue
   let span=5.493+.0668*hh
   const end:V3=[-s*span,hh-1.612,-t*span]
   g.rod([-1.117*s,hh,1.019*t],end,.086,lead,12)
   g.rod([1.196*s,hh,-1.107*t],end,.085,lead,12)
  }
  g.pop()
 }
 // Tie the treads into the tower at each change of grade.
 for(let [x,y,z,a,d] of [
  [0,toe,23,PI,4.996],[2.17,toe,23.89,PI,5.886],
  [3.19,first,25.339,half,5.993],[3.223,first,28.541,half,6.122],
  [3.167,hidden,31.763,half,5.982],[-1.987,ledge,30.04,.0,5.974],[.392,ledge,30.557,.0,5.532],
  [-3.51,top,29.047,-half,5.522],[-3.043,middle,25.583,-half,5.914],
  [-2.694,middle,23.191,-half,6.341],[-2.361,11.924,24.143,PI,6.242],
  [2.953,high,27.031,PI,8.942],[2.887,last,26.649,half,6.186],
  [2.43,last,29.461,half,6.783],[-1.677,last,29.27,0,7.338],[-2.987,last,27.224,0,8.526],
  [-3.841,peak,26.286,-half,4.712],[-3.801,peak,27.721,-half,4.79],
  [3.836,peak,26.339,half,5.881],[3.843,peak,27.781,half,5.873]
 ]){
  bracket(g,x,y-.076,z,d,a,1.573+d*.218)
 }
 // Structural shadow lines visible against the sky and below the first landing.
 for(let a of [.406,1.133,1.986,2.628,3.692,4.514,5.272,5.868]){
  g.push(0,0,centre,a).detail(9)
  for(let x of [-.099,.094]){
   g.rod([x,-2,4.866],[x,18.194,3.092],.047,x>0?lead:gun,11)
   for(let p=0;p<11;p++){
    const y=1.183+1.651*p
    g.box(.0,y,4.65-.09*y,.393,.073,.333,verdigris,.021)
    g.cyl(x,y,4.731-.09*y,.071,.136,stain,14,.011)
   }
  }
  g.pop()
 }
 // Truss carrying the suspended handles on the north-west side.
 const z=35,H=last+7.904,mid=3.22
 g.push(0,0,z)
 for(let n of [-1,1]){
  const x=n<0?-3.941:8.488
  for(let k of [-1,1]){
   g.push(x,0,k*1.408).detail(9)
   g.cyl(0,(last+H)*.5,0,.079,H-last+.48,ironBlue,18,.011)
   for(let h of [last+.144,last+1.33,H-.971,H-.155])g.cyl(0,h,.0,.11,.24,stain,16,.011)
   g.rod([-.31*n,H-2.63,0],[-1.317*n,H,.0],.043,lead,9)
   g.pop()
  }
  g.beam([x,H,-1.54],[x,H,1.54],.16,.276,lead,.022)
  g.beam([x,H-1.292,-1.437],[x,H,1.437],.067,.073,copper,.007)
  g.push(x,H+.121,.0)
  signal(g,0,.0,0,.13,vermilion,1.28)
  g.pop()
  for(let k of [-1,1]){
   g.rod([-4.396,H+.158*k,n*.354],[8.799,H+.158*k,n*.354],.067,lead,11)
   for(let j=0;j<19;j++){
    let u=-4.346+.688*j
    g.rod([u,H-.158,n*.354],[u+.687,H+.158,n*.354],.031,salt,8)
   }
  }
 }
 g.box(mid,H,0,.918,.477,1.176,ironBlue,.069)
 for(let k of [-1,1]){
  g.box(mid+k*.267,H,0,.104,.486,1.204,yellowEdge,.019)
  g.rod([mid,H,.0],[0,axis+1.851,-8],.039,gun,8)
 }
 g.pop()
}

import {physical} from './type.ts'
function plaque(g:Stage,x:number,y:number,z:number,angle:number,id:number,w:number,stakes=false,tilt=0,emit=.174){
 const h=w/((physical as Record<number,number>)[id]||1)
 g.push(x,y,z,angle,0,tilt).detail(26)
 g.box(0,.0,.0,w+.042,h+.061,.062,ironBlue,.019)
 g.box(.0,.0,.031,w+.021,h+.022,.027,lead,.011)
 g.print(0,.0,.046,w,h,id,X,Y,emit)
 for(let k of [-1,1]){
  for(let n of [-1,1])bolt(g,k*(w*.5-.03),n*(h*.5-.03),.041,.011,bright,7)
  if(stakes)g.box(k*w*.396,-y*.513,-.058,.049,y+.049,.071,lead,.007)
 }
 if(stakes)g.block(0,0,w,.123,y+h*.5,-y)
 g.pop()
}
function conduit(g:Mesh,w:number,h:number,n=4){
 for(let i=0;i<n;i++){
  const y=h+.061*i
  g.tube([[-w/2,y-.211,.082],[-w/2,y-.13,.082],[-w*.5+.129,y,.082],[w/2-.113,y,.082],[w/2+.01,y-.11,.082],[w/2+.01,y-1.188,.082]],.021,i===1?brass:lead,9)
 }
 for(let i=-3;i<=3;i++)g.box(w*.139*i,h+(n-1)*.031,.121,.066,.068*n,.031,salt,.008)
}
function office90(g:Stage){
 for(let s of [-1,1]){
  g.push(s*3.368,0,5.166,PI).detail(21)
  const w=3.611
  g.block(0,0,w,.189,3.59)
  g.box(0,.564,0,w,1.128,.218,whitewash,.024)
  g.box(0,2.999,0,w,1.072,.224,whitewash,.009)
  g.box(0,1.157,.0,w+.074,.096,.493,verdigris,.021)
  for(let k=0;k<=4;k++){
   const x=w*(k/4-.5)
   g.box(x,1.898,.034,.109,1.438,.192,ironBlue,.013)
   if(k<4)g.box(x+w/8,2.246,.074,w/4,.039,.066,coldSteel,.006)
  }
  for(let i of [-1,1]){
   g.box(-1.769*s,1.773,.123*i,.212,3.546,.193,ironBlue,.017)
   g.box(-1.769*s,.316,.152*i,.236,.633,.223,stain,.021)
   g.box(-1.769*s,.521,.163*i,.237,.061,.241,whiteBand,.003)
  }
  g.pop()
  g.box(s*5.211,3.011,2.643,.227,.967,5.167,glazed,.027)
  if(s<0)g.box(s*5.211,1.216,2.671,.237,2.622,5.157,whitewash,.021)
  g.box(s*5.197,.342,s===1?3.774:2.668,.272,.712,s===1?2.815:5.121,ironBlue,.011)
 }
 g.block(-5.246,2.656,.244,5.249,3.547)
 // Leave one complete service door on the east side for the lower path.
 g.box(5.214,1.276,3.899,.214,2.517,2.487,whitewash,.017)
 g.block(5.218,3.78,.277,2.838,3.512)
 g.box(5.231,1.211,.272,.212,2.626,.424,base,.017)
 g.phase('!homeward90','ladderStop',[5.23,0,1.395],half,p=>p.block(0,0,2.819,.336,3.317,-.031),[0,4.241,0],[.863,.841,1])
 g.block(5.238,.274,.25,.442,3.337)
 g.box(0,3.459,2.728,10.828,.242,5.581,lightPlate,.038)
 g.box(0,2.983,5.083,3.714,.868,.237,green,.031)
 g.box(.0,2.493,5.075,3.738,.212,.456,ironBlue,.021)
 g.box(.0,3.412,5.69,11.184,.262,.769,verdigris,.025)
 for(let i=0;i<5;i++){
  g.box(.0,3.283,.289+1.173*i,10.29,.191,.122,lead,.014)
 }
 for(let x of [-4.082,-.001,4.082]){
  g.push(x,0,.0)
  floodTube(g,0,3.082,x===0?4.691:1.437,x===0?1.838:1.489,x===0?sodium:ice,1.727)
  g.pop()
 }
 g.light(.0,3.016,2.548,0xffd8a2,2.314,[1.146,.106,1.163])
 g.shaft([-1.222,2.769,4.507],[-1.037,.037,2.181],.1,1.837,sodium,.0111,.391)
 plaque(g,0,2.945,4.909,PI,P.keeper90,2.426)
 plaque(g,.0,2.916,5.219,.0,P.keeper90,2.563)
 plaque(g,3.669,1.392,4.993,PI,P.repaint90,1.594,false,.036)
 plaque(g,-3.182,1.431,4.921,PI,P.yellow90,1.873)
 conduit(g,9.833,2.757)
 g.push(-5.036,.0,2.373,half)
 conduit(g,3.91,2.656,3)
 g.pop()
 toll(g,2.658,0,.469,0,P.role90)
 g.block(2.658,.461,.721,.662,2.209)
 plaque(g,2.649,2.451,.131,0,P.role90,1.092)
 for(let j of [0,1]){
  g.push(-5.031,1.802,1.66+1.132*j,half)
  electricBox(g,.0,.0,0,1.061,1.306,j===1?ironBlue:salt,j)
  g.pop()
 }
 g.block(-4.932,2.22,.38,2.641,2.44)
 g.box(-3.391,.463,.144,3.284,.936,.104,verdigris,.021)
 desk(g,-3.478,.846,.672,2.865,.957,chestnut,3)
 g.push(-2.677,.852,.851,.13)
 g.box(0,0,0,.197,.014,.269,paper,.004)
 g.print(0,.009,.0,.185,.262,P.shift90,X,back,.267)
 g.item('tideSheet',0,.021,0,.207,2.26)
 g.pop()
 deskLamp(g,-3.212,.851,.452,-.17)
 chair(g,-3.664,0,1.744,PI+.647,walnut,green)
 g.push(-3.837,.847,.419)
 rack(g,0,0,0,.837,.477,.361,2,ironBlue)
 g.item('speaker90',0,.283,.243,.362,2.438)
 g.pop()
 g.pin('voiceBox',-3.837,1.091,.706)
 book(g,-3.481,.86,.931,.187,.063,.251,lead,-.124)
 mug(g,-4.568,.852,.892)
 photo(g,-4.633,.844,.513,P.sunset,.283,.249)
 g.push(4.331,.0,.781,.312)
 drum(g,-.181,0,0,ironBlue)
 drum(g,.435,0,.04,stain,.257,.674)
 g.item('mailbag',-.189,.877,0,.241,2.167)
 g.pop()
 g.pin('throughFrame',0,4.121,20.431)
 g.pin('lensHalo',0,axis,centre)
 g.pin('firstLink',0,.693,11.104)
}

function whistle(g:Stage){
 g.push(-8,top,31.793)
 // Pair of opposing foghorn bells fed by a low header. The nearest
 // flanged pipe is the visible obstacle in the slide.
 g.cyl(-1.327,.547,0,.137,1.229,lead,22,.012)
 g.cyl(1.327,.547,0,.137,1.229,lead,22,.012)
 for(let k of [1.334,2.856]){
  g.rod([-1.727,k,0],[1.777,k,0],k<2?.216:.146,stain,42)
  for(let j of [-1,1]){
   for(let x of [1.01,1.583]){
    g.rod([j*x-.047,k,0],[j*x+.047,k,0],k<2?.297:.223,gun,34)
    for(let w=0;w<9;w++){
     const t=w*TAU/9,R=k<2?.247:.184
     g.rod([j*x-.063,k+sin(t)*R,cos(t)*R],[j*x+.063,k+sin(t)*R,cos(t)*R],.013,brass,6)
    }
   }
  }
 }
 for(let n of [-1,1]){
  g.cyl(n*1.363,2.361,.0,.166,2.186,ironBlue,34,.018)
  g.cyl(n*1.363,2.547,.0,.197,.124,coldSteel,31,.021)
  g.cyl(n*1.363,2.441,.0,.197,.034,bright,31,.012)
  g.box(n*.696,3.417,0,1.882,.19,.353,lead,.021)
  g.push(n*.738,3.957,.0,n<0?.093:-.193,half-.11)
  g.lathe(0,0,0,[[0,-.431],[.185,-.426],[.182,-.156],[.142,.246],[.187,.571],[.267,.791],[.349,.981],[.51,1.143],[.646,1.209],[.681,1.231],[.676,1.257],[.646,1.27],[.593,1.247],[.45,1.169],[.271,.981],[.191,.777],[.074,.339],[0,.332]],n<0?ironBlue:salmon90,72)
  g.ring(0,1.247,.0,.659,.039,lightPlate,72,12)
  g.cyl(.0,-.121,0,.229,.132,brass,32,.013)
  g.cyl(.0,.81,0,.191,.099,ink,38,.011)
  g.pop()
 }
 plaque(g,0,2.139,.262,0,P.under90,2.113)
 for(let n of [-1,1])g.box(n*.941,2.122,.191,.073,1.426,.093,copper,.009)
 floodTube(g,0,2.819,.467,1.248,sodium,1.524)
 g.light(-.681,.478,-.363,sodium,.647,.313)
 g.pin('belowHorn',0,1.622,.326)
 g.pop()
 g.push(8,hidden,36.348,PI)
 plaque(g,0,1.41,.144,0,P.false90,2.322,true)
 floodTube(g,.12,1.971,.262,1.073,ice,.746)
 g.item('fogSign',-.064,1.451,.196,.361,2.211)
 g.pop()
 g.push(0,toe,20.184,PI)
 plaque(g,.0,1.35,.079,0,P.yellow90,1.924,true)
 g.item('workPass',0,1.366,.171,.339,2.306)
 floodTube(g,0,1.811,.293,1.63,sodium,1.187)
 g.pop()
 g.pin('coveredEyes',-1.136,10.012,35)
 g.pin('tinyHand',-1.039,10.112,35)
 g.light(.263,10.65,35.618,0xffd48c,4.312,.37)
 g.pin('fogValve',3.359,8.263,35)
 g.pin('fore',4.618,19.76,27)
}
const salmon90=M(2,0xb7653b,1.07,.383,.426)
function gauge90(g:Mesh){
 g.push(.0,0,0,0,half).detail(42)
 g.cyl(0,0,.0,.361,.232,lead,49,.028)
 g.cyl(0,.131,.0,.344,.071,bright,57,.021)
 g.cyl(0,.19,.0,.332,.056,gun,64,.011)
 g.ring(0,.232,.0,.332,.022,bright,79,10)
 g.disc(0,.216,0,.313,ivory,73,1,true)
 g.pop()
 g.print(0,0,.221,.496,.496,P.drum90,X,Y,.21)
 g.push(.0,.0,.238,0,0,1.47)
 g.box(0,.068,0,.016,.266,.012,stain,.003)
 g.box(.0,-.049,.0,.031,.087,.017,ironBlue,.003)
 g.ball(0,0,.011,.022,.022,.011,brass,21,12)
 g.pop()
}
function shelter90(g:Stage){
 g.push(-8,middle,17.32)
 // Sheet metal lean-to. The roof curls under like a rolled seam. Three
 // steel tabs hold the strip light clear of the damp edge.
 g.floor(.0,-.654,3.868,2.137,0,'wet')
 walkway(g,3.847,2.916)
 g.box(.0,1.578,-1.292,4.031,3.137,.233,ironBlue,.018)
 g.box(.0,1.693,-1.163,3.747,2.613,.117,glazed,.016)
 g.box(.0,3.127,.137,4.139,.167,3.684,verdigris,.019)
 g.block(0,-1.201,4.181,.354,3.326)
 for(let j=-11;j<=11;j++)g.box(j*.18,3.226,.137,.044,.089,3.679,lead,.013)
 for(let i=0;i<4;i++)g.box(.0,3.04,.983*i-1.162,4.031,.16,.117,lead,.012)
 for(let k of [-1,1]){
  g.box(k*1.888,.617,.061,.191,1.363,2.868,whitewash,.028)
  g.box(k*1.89,2.811,.011,.167,.576,2.861,ironBlue,.013)
  for(let z of [-1.272,.174,1.414])g.box(k*1.878,1.55,z,.186,3.163,.159,z>1.3?stain:gun,.021)
  g.block(k*1.921,.0,.189,3.122,3.226)
  g.box(k*1.878,1.317,.062,.38,.137,2.913,verdigris,.016)
  for(let z of [-1.27,.488,1.296])g.beam([k*1.893,-.157,z],[k*1.893,-2.121,z+.973],.194,.178,lead,.01)
 }
 plaque(g,0,2.866,2.032,0,P.rotor90,2.293)
 g.box(0,3.296,2.049,1.74,.097,.591,lead,.01)
 floodTube(g,.0,3.256,2.19,1.236,ice,.823)
 g.light(-.172,2.764,.829,sodium,2.992,[.613,.119,.3])
 g.push(0,2.717,.597)
 batten(g,1.177,0xffdbc1,1.178)
 g.pop()
 g.shaft([-.463,2.653,.211],[.13,.0,1.779],.133,1.972,sodium,.021,.163)
 desk(g,0,.943,-.41,3.594,1.124,lead,3)
 g.push(-.414,1.618,-.618,0,-.083).detail(32)
 panel(g,.0,0,.0,2.515,1.117,.293,ironBlue,.036)
 g.push(.011,.0,.137)
 gauge90(g)
 g.item('wind90',.041,.044,.252,.359,2.361)
 g.pin('gauge90',.076,.133,.279)
 g.pop()
 g.pop()
 g.push(-1.256,1.672,-.401)
 for(let j of [-1,1]){
  g.cyl(.0,.17*j,.0,.073,.151,brass,21,.013)
  signal(g,-.139,.181*j,.147,.086,j>0?vermilion:sodium,.763)
 }
 g.pop()
 plaque(g,.488,1.779,-.37,0,P.switch90,.493)
 g.push(.489,1.412,-.317)
 valve(g,0,.0,0,.179,stain)
 g.pop()
 g.push(-.463,.961,-.007,.128)
 g.box(0,0,0,.272,.026,.364,ivory,.011)
 g.print(0,.017,0,.247,.351,P.choice90,X,back,.268)
 g.item('ring90',0,.026,0,.194,2.174)
 g.pin('windPaper',0,.009,0)
 g.pop()
 deskLamp(g,1.442,.948,-.579,.367)
 mug(g,.728,.952,-.116,.042,enamel)
 rack(g,1.061,.952,-.084,.357,.323,.206,2,verdigris)
 g.item('weather90',1.082,1.168,.01,.245,1.964)
 g.item('air90',-1.113,1.674,-.291,.209,1.876)
 g.actor('rotor90','rotor63',1.021,4.362,-.639)
 g.cyl(1.021,3.728,-.639,.037,1.338,whiteBand,18,.008)
 g.cyl(1.021,3.319,-.639,.183,.254,stain,24,.026)
 aerial(g,-1.187,3.218,-.114,3.031,.615)
 g.pop()
}
