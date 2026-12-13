import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.ts'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.ts'
import {cement,pool,yellow,faded,pedal,cat,edge,warn,arrow,rails,deck,shutter,toll,drum,ropeDrop,festoon,routeSign} from './routes.js'
import {aqua,bare,oxide,chalky,contact,creamCord,tin,jar,vinyl,cementGreen,rind,signed,cage,coil,chain,wallSeam,handwheel,switches,breaker,snare,toolbox,boots,glassBottle,gasBottle,shipLocker} from './deepsea.js'
import {pose,smooth} from '../core/math.ts'
import {panelFloor,sluice} from './surfaces.ts'
import {bellman} from '../cinema/bellman.js'
const shale=M(11,[.583,.743,.754],3.543,.435,.03),oxblood=M(2,[.642,.197,.118],1.359,.362,.411),marineIron=M(5,[.536,.631,.613],1.361,.319,.491)
const persimmon=M(2,[1.801,.994,.237],.572,.36,.133,.072),fogBlue=M(10,[.251,.34,.353],3.211,.491,.126)
const cold=0x63c2e8,hot=0xff9d40,salt=0xc7edf4
const dropped=5.48
const road=5.03
function hanger(g){
 g.push(0,-dropped,0)
 for(const sign of [-1,1]){
  const side=sign*.696
  g.push(side,.035,0)
  g.cyl(0,dropped*.5,0,.021,dropped,ink,16,.009)
  for(let i=0;i<2;i++){
   g.cyl(0,.171+i*4.89,0,.035,.291,brass,18,.007)
   for(let j of [-1,1])g.cyl(0,.17+i*4.89+j*.113,0,.041,.026,chrome,18,.005)
   g.cyl(0,.454+i*4.388,0,.024,.174,persimmon,16,.001)
  }
  g.ball(0,0,0,.063,.057,.049,brass,17,11)
  g.ring(0,.008,0,.044,.015,ink,24,8)
  g.pop()
  g.push(sign*.395,0,0,0,0,half)
  for(let u of [-.266,.242,.308]){
   g.cyl(0,u,0,.039,.024,brass,21,.006)
   g.cyl(0,u-.019,0,.034,.011,rubber,20,.004)
  }
  g.pop()
 }
 g.push(0,0,0,0,0,half)
 g.cyl(0,0,0,.027,1.478,persimmon,28,.006)
 for(const sign of [-1,1]){
  g.cyl(0,.736*sign,0,.042,.048,gun,18,.009)
  g.cyl(0,.769*sign,0,.028,.036,ink,8,.003)
  g.cyl(0,.362*sign,0,.028,.452,yellow,22,.003)
  for(let j=0;j<32;j++)g.cyl(0,(.168+j*.0123)*sign,0,.0297,.00413,persimmon,22,.001)
  g.cyl(0,.603*sign,0,.031,.026,lamp(0xffbb40,2.248),23,.002)
 }
 g.cyl(0,0,0,.033,.232,ink,24,.006)
 for(let u of [-1,0,1])g.cyl(0,.058*u,0,.034,.029,lamp(0xff9f24,1.843),22,.004)
 g.pop().pop()
}
function transfer(g){
 panelFloor(g,3.841,2.97,pedal)
 g.box(0,-.237,0,3.841,.418,2.96,marineIron,.031)
 for(let k of [-1,1]){
  edge(g,.0,0,k*1.452,3.821,k>0?0:PI)
  for(let x of [-1.63,1.63]){
   g.cyl(x,0,k*1.289,.078,.048,brass,21,.011)
   g.cyl(x,0,k*1.289,.049,.071,gun,8,.006)
  }
 }
 arrow(g,0,.012,0,half,.8)
}
export const winchParts={hanger,transfer,lift}
export function haul(g,obj,opt){
 if(g.id!=='gantry')return
 let t=opt.time||0
 const h=opt.hauling??(opt.flags?.winchRaised?1:0)
 let y=-1.321+1.382*h+.041*cos(2.391*t)
 let yaw=.042*sin(.93*t)+PI
 obj('lift',pose([0,y,8.213],yaw,0,.007*cos(t*1.76)))
 if(opt.flags?.scaleOn&&!opt.flags?.landedEmpty){
  bellman(obj,{p:[.033,y+.142,8.211],yaw:.024,slump:.071,turn:.17*sin(t),nod:.181-.193*h},t)
 }
}
function walkways(g){
 threshold(g,-9.117,9.117,14.293,true,fogBlue,hull)
 deck(g,0,0,3.194,14.562,6.388,{surface:'plate',m:pedal,support:3.564})
 g.safe(0,0,1.988,.153,3.76,14.42,1.832,'揚収塔')
 for(let k of [-1,1]){
  rails(g,7.111*k,0,3.296,5.982,half,.984,'rail',tin)
  rails(g,1.738*k,0,6.231,3.356,0,1.197,'rail',tin)
  let x=road*k
  deck(g,x,0,9.057,2.876,5.326,{edgePaint:1,support:4.281,surface:'plate'})
  for(let s of [-1,1])rails(g,x+s*1.363,0,8.388,3.926,half,.997,'rail',tin)
  arrow(g,x,.0,10.73,k>0?PI:0,.728)
  deck(g,x,.45,15.628,2.588,4.029,{edgePaint:3,support:4.272,surface:'plate'})
  arrow(g,x,.45,k>0?16.858:14.491,k>0?PI:0,.769)
  g.lineset(k>0?'foreLift':'returnLift',[x,8.351,21.58],k)
  deck(g,x,.579,27.559,2.649,4.266,{edgePaint:2,support:4.139,surface:'plate'})
  arrow(g,x,.579,k>0?28.813:26.377,k>0?PI:0,.782)
  deck(g,x,2.008,32.693,4.579,6.002,{edgePaint:k>0?10:6,support:6.317,surface:'plate',m:tin})
  rails(g,7.217*k,2.008,32.726,5.77,half,1.188,'rail',faded)
  rails(g,x,2.008,35.584,4.332,0,1.154,'rail',tin)
  for(let s of [-1,1]){
   g.rod([x+1.182*s,-3.313,14.004],[x+1.182*s,-.173,16.867],.086,tin,12)
   g.rod([x+1.18*s,-3.313,28.386],[x+1.18*s,.236,25.766],.094,tin,14)
  }
 }
 const x=road
 g.phase('winchRaised !linked','transfer',[0,2.008,32.028],0,p=>p.floor(0,0,3.841,2.97,0,'wet').block(0,0,3.841,2.97,.414,-.418,'climb'),[0,-6.101,0])
 g.safe(x,0,6.573,x,.97,14.229,1.561,'保守通路')
 g.safe(x,.45,15.23,x,2.079,21.825,1.973,'東の振り子')
 g.safe(x,.579,27.133,x,2.979,31.72,1.729,'巻上げ階段')
 g.safe(x,2.008,31.971,x,3.348,34.219,1.793,'巻上げ台')
 g.safe(-x,2.008,32.101,-x,3.374,34.41,1.923,'西の号鐘')
 g.safe(-x,.579,27.123,-x,2.17,22.83,1.679,'西の振り子')
 g.safe(-x,.45,15.585,-x,.761,11.307,1.947,'揚収台')
 g.safe(-x,0,7.726,-x,1.313,3.182,1.69,'引き揚げ口')
 g.lesson(x,9.023,3.611,4.899,'<kbd>Shift</kbd> 走る　<kbd>Space</kbd> 跳ぶ')
 g.lesson(x,15.719,3.037,4.529,'端まで走って <kbd>Space</kbd> 長押し　黄の棒につかまる')
 g.lesson(x,28.228,3.47,3.731,'<kbd>Space</kbd> 長押し　よじ登る')
 g.lesson(4.242,32.051,3.484,6.043,'<kbd>Q</kbd> 電話を切って、釣合錘を浮かべる','winchRaised linked')
 g.lesson(-x,27.58,3.254,4.698,'<kbd>Shift</kbd> 走って <kbd>Space</kbd> 長押し')
 g.lesson(-x,15.719,3.175,4.272,'<kbd>Space</kbd> 手前のふちから跳ぶ')
}
export function hoistTower(g){walkways(g);ironwork(g);overhead(g);headbox(g);summit(g);well(g)}

function wheel(g,x,y,z,r,a=0,m=marineIron,n=6){
 g.push(x,y,z,a,half)
 for(let k of [-1,1]){
  g.cyl(0,k*.072*r,0,.194*r,.069*r,tin,18,.013*r)
  g.ring(0,k*.073*r,0,r*.903,.067*r,m,46,8)
 }
 g.cyl(0,.0,0,.119*r,.303*r,rust,10,.017*r)
 g.ring(0,.0,0,r*.893,.071*r,gun,46,8)
 for(let j=0;j<n;j++){
  g.push(0,0,0,TAU*j/n)
  g.box(0,0,.514*r,.083*r,.109*r,.789*r,m,.019*r)
  g.box(0,0,.856*r,.184*r,.108*r,.087*r,m,.021*r)
  g.pop()
 }
 g.pop()
}
// Curved plate roofs. Each arc is built continuously, including the flange
// on the inside. The far end is a drum gate with an uneven row of dog bolts.
function ironwork(g){
 let rng=rand(368)
 g.box(0,4.916,36.627,18.973,20.591,1.236,shale)
 g.block(0,36,18.735,.52,21,-5)
 g.box(0,14.521,18.064,18.806,.691,36.236,ink)
 g.box(0,-4.671,18.37,18.924,.61,37.14,ink)
 g.push(0,5.733,35.557,PI,half)
 g.cyl(0,0,0,6.233,1.304,marineIron,92,.183)
 g.cyl(0,.583,0,5.88,.457,rust,86,.121)
 g.cyl(0,.825,0,5.517,.145,marineIron,86,.117)
 g.ring(0,.927,0,4.728,.183,brass,91,12)
 g.ring(0,.858,0,4.901,.094,gun,91,10)
 for(let j=0;j<26;j++){
  g.push(0,0,0,TAU*j/26)
  g.box(0,.883,5.375,.288,.341,1.223,hull,.045)
  g.cyl(.0,1.115,5.314,.134,.132,rng(0,1)<.71?ink:rust,6,.011)
  if(j%2===0)g.box(0,1.013,2.611,.148,.287,3.911,green,.018)
  g.pop()
 }
 g.pop()
 wheel(g,0,5.733,34.188,2.487,PI,oxblood,9)
 g.push(0,1.017,34.022,PI)
 for(let k of [-1,1]){
  g.box(k*2.332,4.411,0,.218,12.641,.284,ink,.031)
  g.box(k*2.333,4.631,.091,.117,12.492,.33,zinc,.024)
  g.cyl(k*2.229,4.963,.371,.043,13.156,ink,11)
 }
 g.box(0,7.463,.072,4.916,.203,.264,tin,.04)
 g.pop()
 g.glow(.0,7.976,33.57,0xff5124,.793,.644)
 g.light(-.051,7.843,33.42,0xff4521,7.33,.576)
 g.light(1.204,10.67,31.818,cold,12.511,[2.269,.718,1.044])
 g.block(0,34.281,4.853,.92,13,-2)
 for(let sign of [-1,1]){
  const u=sign*9.252
  g.push(u,0,.0,-sign*half)
  g.box(sign*18.041,3.429,-.193,36.563,22.246,.411,shale,.013)
  g.box(sign*18.056,.135,.111,36.274,5.024,.361,cementGreen)
  for(let h of [2.613,6.227,10.588])g.box(sign*18.04,h,.148,36.273,.176,.446,marineIron,.019)
  g.block(sign*18.041,-.08,36.285,.482,19.142,-5.064)
  for(let j=0;j<6;j++){
   let Z=(j+.5)*5.99
   g.push(sign*Z,0,0).detail(13)
   g.box(0,4.45,.133,5.836,3.31,.155,fogBlue,.018)
   g.box(0,4.405,.238,4.388,2.9,.075,ink,.031)
   g.box(0,4.437,.303,4.376,2.81,.046,shale,.021)
   const light=(j===3||j===(sign>0?1:4))
   for(let s of [-1,1])g.box(s*2.619,4.392,.319,.169,3.473,.288,tin,.021)
   if(light){
    porthole(g,.06,4.417,.323,1.314)
    g.light(.161,4.652,.981,0x8edef6,11.89,[1.241,.932,.411])
   }else{
    for(let k=0;k<10;k++)g.box(.0,3.267+k*.258,.341,4.286,.133,.203,marineIron,.017)
    for(let a of [-.5,.5])g.box(a*1.834,4.471,.532,.13,3.181,.345,hull,.013)
   }
   g.box(0,1.905,.344,5.853,.145,.344,oxide,.019)
   for(let k=0;k<3;k++)g.rod([-3.119,-.341+k*.616,.293],[3.119,-.341+k*.616,.293],.2,j===1&&sign>0?oxblood:green,14)
   for(let y of [7.24,8.879,9.292])g.rod([-3.01,y,.514],[3.01,y,.514],y<8?.29:.141,y<8?rust:gun,12)
   g.pop()
  }
  g.pop()
  for(let j=0;j<7;j++){
   let z=j*5.949+.211,x=sign*8.361
   g.push(x,0,z).detail(13)
   g.box(0,4.315,0,.457,19.268,.133,tin,.027)
   for(let k of [-1,1])g.box(.29*k,4.531,0,.113,19.892,.513,hull,.024)
   for(let y of [-.769,1.351,4.892,8.413]){
    g.box(0,y,.0,.856,.511,.623,marineIron,.043)
    g.box(0,y-.191,.0,.858,.052,.626,rust,.009)
    g.box(0,y+.179,.0,.858,.081,.626,hull,.011)
   }
   g.beam([.0,7.43,0],[-sign*4.531,13.619,0],.424,.374,marineIron,.033)
   g.beam([.0,9.93,.31],[-sign*2.43,13.641,.321],.143,.106,gun,.012)
   if(j>0&&j<6){
    g.rod([0,7.011,0],[-sign*1.24,6.583,.034],.042,ink,13)
    const y=sign===1?j===4?3.17:5.32:j===2?3.3:4.791
    g.cyl(-sign*1.212,(6.581+y)*.5,0,.021,6.568-y,ink,8)
    cage(g,-sign*1.212,y,.0,j===5?0xff5124:hot,j===3?0:2.413,1.327)
   }
   g.pop()
   if(j>0&&j<6&&j!==3){
    festoon(g,[x,.93+8,z],[x,8.818,z+5.949],rng(.67,1.691),2,0)
   }
  }
  for(let j=0;j<5;j++)g.rod([sign*(1.562+.52*j),13.036,.123],[sign*(1.562+.52*j),13.036,35.731],j===2?.263:.112,j===3?oxblood:hull,12)
 }
 for(let j=0;j<7;j++){
  let z=j*5.949+.211
  g.box(.0,13.713,z,17.7,.387,.477,tin,.026)
  g.box(.0,13.381,z,17.31,.273,.571,marineIron,.026)
  g.box(.0,11.67,z,16.3,.246,.443,hull,.029)
  for(let q=0;q<8;q++)g.beam([-8.046+2.011*q,11.866+(q%2)*1.42,z],[-8.046+2.011*(q+1),13.286-(q%2)*1.42,z],.144,.208,fuse,.012)
 }
 for(let [x,z] of [[8.677,21.291],[-8.62,20.734],[8.514,8.972],[-8.823,27.391]]){
  const k=x>0?1:-1
  g.shaft([x,4.431,z],[k*.15,-1.579,z-k*2.11],1.07,2.143,0x72cffa,.114,.179)
  g.light(k*5.043,-.54,z-1.311,0x2cc8ff,3.892,.839)
 }
}
function overhead(g){
 const coalInk=M(1,0x312d28,.762,.376,.427)
 for(let j of [-1,1]){
  const x=j*road
  g.push(x,8.351,21.58)
  for(let k of [-1,1]){
   g.box(k*.684,.517,.0,.341,1.24,.496,tin,.058)
   g.cyl(k*.684,2.371,0,.096,3.547,ink,15,.016)
   wheel(g,k*.698,0,0,.346,half,oxblood)
  }
  g.rod([-1.621,0,0],[1.621,0,0],.127,gun,21)
  g.box(0,1.09,0,3.173,.622,.727,oxblood,.046)
  g.box(0,1.021,0,3.174,.175,.73,rust,.016)
  strip(g,.0,.835,-j*.507,1.178,0,0xffffd2,3.623)
  g.pop()
  g.shaft([x,9.115,21.58],[x,1.478,21.448],.184,1.09,0xffb737,.085)
  g.light(x+.977*j,3.813,21.49-3.111*j,0xffcc69,2.082,.421)
  g.light(x,1.563,21.58+2.832*j,0xff9143,1.254,.393)
  let t=j>0?16.8:26.33
  g.push(x+j*.968,j>0?.45:.579,t,j<0?0:PI)
  g.cyl(0,.57,.0,.045,1.177,tin,15)
  for(let i=0;i<3;i++)g.cyl(0,.212+.18*i,0,.046,.091,coalInk,16)
  signed(g,0,.978,.044,.667,.251,P.swing)
  cage(g,.0,1.389,.011,0xff9524,.637,.718)
  g.block(.0,0,.102,.129,1.036)
  g.pop()
  for(let l of [-1,1]){
   let z=j>0?15.703:27.519
   g.rod([x+1.198*l,12.217,z-.41],[x+1.198*l,.137,z-.41],.025,ink,10)
   g.box(x+1.198*l,.676,z-.41,.103,.438,.125,brass,.023)
   g.block(x+1.198*l,z-.41,.088,.098,11.708,.571)
  }
 }
 g.box(0,9.984,21.58,17.442,.471,.687,green,.034)
 for(let k of [-1,1]){
  g.box(0,9.681,21.58+k*.241,16.995,.193,.218,gun,.022)
  festoon(g,[0,9.687,21.58+k*.263],[7.918*k,9.687,21.58+k*.263],2.01,3,0)
 }
 g.box(0,9.831,21.58,4.016,1.162,.833,marine,.03)
 signed(g,.0,9.853,21.117,3.48,.955,P.hoist,PI)
}


function drumReel(g,x,y,z,a=0){
 g.push(x,y,z,a)
 for(let j of [-1,1]){
  let q=.851*j
  g.box(q,.169,0,.316,.364,1.762,marineIron,.034)
  g.beam([q,.147,-.601],[q,1.331,.101],.182,.212,tin)
  g.beam([q,.161,.563],[q,1.337,-.103],.21,.227,tin)
  wheel(g,q,1.027,.0,.851,half,oxblood,8)
  wheel(g,q*1.08,1.027,.0,.39,half,brass,6)
 }
 g.push(0,1.027,0,0,0,half)
 g.cyl(.0,.0,.0,.141,2.341,rust,13,.021)
 g.cyl(.0,.0,.0,.592,1.513,hull,43,.067)
 for(let n=0;n<28;n++)g.ring(.0,(n-13.5)*.051,.0,.617,.029,rubber,36,6)
 for(let k of [-1,1])g.cyl(.0,k*.726,.0,.757,.059,tin,39,.026)
 g.pop()
 g.block(0,0,2.283,1.781,1.853)
 g.rod([-.239,1.054,-.621],[-.239,10.733,-.621],.028,ink)
 g.rod([.241,1.161,-.621],[.241,10.675,-.621],.031,ink)
 g.pop()
}
function headbox(g){
 // First bell operator's desk; red battery switch on enamel panelling.
 g.push(.0,0,5.934,PI)
 g.box(0,.609,0,2.74,1.163,.933,tin,.036)
 g.box(0,1.247,.057,2.812,.096,.984,gun,.019)
 g.block(0,0,2.846,1.106,1.316)
 for(let n of [-1,1]){
  g.box(.994*n,.654,.464,.583,.96,.057,hull,.017)
  g.box(.834*n,.799,.522,.036,.167,.068,brass,.012)
  for(let i=0;i<4;i++)g.box(.997*n,.328+.042*i,.493,.311,.018,.013,ink,.004)
 }
 g.box(0,1.639,-.203,1.379,.739,.288,green,.046)
 breaker(g,.395,1.692,-.047,0,P.redHand,'pliers')
 dial(g,-.248,1.651,.024,.276,zinc,P.kg0,34)
 g.ring(-.184,1.309,.238,.112,.008,creamCord,20,6)
 g.box(0,.741,.473,1.295,.698,.091,fogBlue,.017)
 signed(g,0,.772,.535,1.112,.42,P.hoist)
 g.tube([[-.857,1.261,.149],[-1.248,1.439,.11],[-1.161,1.762,.097],[-1.184,1.991,.051],[-1.141,2.278,.206]],.026,ink,12)
 cage(g,-1.153,2.196,.2,hot,.928,.893)
 book(g,.928,1.329,.248,.423,.038,.331,cream,.092)
 posterOn(g,.941,1.35,.23,.394,.29,P.helmetLog,-.083)
 g.item('duty',.949,1.383,.231,.194)
 cassette(g,-.84,1.331,.192,.226)
 g.item('heel',-.861,1.357,.167,.16)
 g.pop()
 g.pin('lookUp',.0,6.211,9.077).pin('beam1',road,2.979,19.824)
 toll(g,-2.271,0,.583,.303)
 g.push(4.429,0,.182)
 electricBox(g,.0,1.317,.081,1.176,1.392,tin,1)
 g.block(0,.098,1.331,.399,2.041)
 coil(g,1.287,1.592,.14,.461)
 g.item('folded',1.18,1.568,.294,.342)
 strip(g,.532,2.664,.589,2.113,0,0xcfe8e5,2.439)
 g.box(.532,2.749,.278,2.364,.135,.731,marineIron,.021)
 routeSign(g,-1.514,1.49,.021,P.swing,1.542)
 for(let k=0;k<3;k++)g.rod([-.372+.277*k,1.947,.143],[-.372+.277*k,12.66,.143],.045,k===0?rust:tin,11)
 g.pop()
 toolbox(g,5.464,.034,.817,-.118,tin)
 drum(g,6.502,0,.974,green)
 boots(g,2.04,0,.639,-.165)
 g.item('littleBoot',2.033,.259,.621,.248)
 g.push(-4.989,0,.922)
 g.box(.0,.731,.0,2.091,1.481,.829,marineIron,.077)
 g.box(.0,1.459,.0,2.162,.192,.875,oxblood,.036)
 g.box(-1.018,.731,.0,.142,1.604,.893,hull,.022)
 g.box(1.018,.731,.0,.12,1.602,.893,hull,.022)
 g.block(0,0,2.264,.964,1.548)
 g.box(0,1.743,-.263,1.118,.532,.173,green,.039)
 signed(g,.0,1.785,-.157,.965,.328,P.redHand)
 dial(g,.553,1.121,.447,.278,hull,P.kg42)
 g.item('meter',.539,1.113,.479,.263,2.194)
 snare(g,-.492,1.028,.466,0,'groundBell',P.winchSignal)
 g.box(.522,1.452,.512,.516,.051,.249,gun,.007)
 cassette(g,.518,1.496,.572,.085)
 g.item('cass',.513,1.516,.573,.137,1.934)
 g.pop()
 g.push(-6.91,.0,4.779,half)
 g.box(.0,1.121,-.097,.973,2.237,.174,marine,.021)
 signed(g,.0,1.938,.007,.789,.284,P.towerPull)
 handwheel(g,-.112,1.159,.148,.021,.324,oxblood,tin,.379)
 g.block(0,0,1.073,.734,2.236)
 g.item('cable',.053,1.131,.267,.318,2.12)
 g.pop()
 cage(g,-6.713,2.294,4.781,hot,1.149,.988)
 g.light(-5.011,2.842,1.339,0xffa62f,1.089,.288)
 g.light(.0,4.391,2.283,0x7deaff,2.514,[1.157,1.03,.751])
 g.box(0,2.991,.402,3.442,.188,.704,hull,.023)
 strip(g,0,2.871,.611,2.379,0,salt,1.727)
 g.shaft([.0,2.814,.66],[.0,.021,2.491],.947,1.348,0x80dcea,.045)
 g.pin('liftbody',-.321,.521,8.147)
}
function posterOn(g,x,y,z,w,h,id,rz){
 if(id==null)return
 g.push(x,y,z,rz,-half);poster(g,0,0,0,w,h,id);g.pop()
}
function summit(g){
 for(let k of [-1,1]){
  let x=k*road
  g.push(x,2.008,33.989,PI)
  g.box(.0,1.141,.026,1.332,2.334,.617,tin,.068)
  g.block(0,0,1.418,.783,2.421)
  g.box(.0,.492,.333,1.241,.789,.087,green,.035)
  for(let j=0;j<4;j++)g.box(.331,.772-.041*j,.382,.378,.018,.011,gun,.002)
  g.box(0,.987,.432,1.431,.127,.477,hull,.027)
  g.box(.0,1.941,.33,1.191,.451,.083,marineIron,.025)
  signed(g,.0,1.948,.385,1.011,.363,k>0?P.towerPull:P.winchSignal)
  if(k>0){
   breaker(g,.268,1.395,.354,.0,P.hatchLoad,'hauler')
   dial(g,-.256,1.407,.356,.209,gun,P.kg42)
   g.item('dial',-.254,1.397,.433,.196,1.961)
  }else{
   snare(g,-.344,1.409,.323,0,'clapper',P.winchSignal)
   g.push(.244,1.05,.469)
   phone(g,false,false)
   g.pop()
   g.item('brassCall',.244,1.272,.536,.192,2.164)
  }
  for(let b of [-1,1]){
   g.rod([b*.543,2.21,.01],[b*.543,2.613,.053],.025,tin,12)
   g.cyl(.569*b,1.333,.361,.011,.621,gun,14)
  }
  g.box(.0,2.583,.307,1.794,.106,.884,marineIron,.016)
  strip(g,.0,2.504,.536,1.193,0,k>0?0xffbe69:0xc8e5eb,1.757)
  g.pop()
  g.box(x,.0,29.327,2.727,.166,.421,gun,.042)
  for(let n of [0,1]){
   g.box(x,1.342+.351*n,29.651,2.614,.14,.127,marineIron,.019)
   g.rod([x-.953,1.342+.351*n,29.603],[x+.953,1.342+.351*n,29.603],.049,n===1?faded:hull,12)
  }
  g.box(x,1.198,29.831,2.663,1.411,.268,marine,.045)
  g.block(x,29.831,2.667,.276,1.531,.421,'climb')
  g.pin(k>0?'westCall':'homeCall',-x,3.431,33.42)
  g.pin(k>0?'dropView':'drainView',x,1.478,20.821)
 }
 wheel(g,-2.192,6.289,31.978,1.379,half,oxblood,8)
 wheel(g,2.192,6.289,31.978,1.379,-half,rust,8)
 for(let k of [-1,1]){
  g.cyl(k*2.021,2.911,30.531,.074,11.641,ink,11)
  g.cyl(k*2.021,2.911,33.383,.074,11.641,gun,11)
  g.box(k*2.021,7.312,31.956,.478,1.273,.491,tin,.089)
 }
 g.pin('middle',0,2.161,32.015)
 g.light(.0,4.737,31.406,0xfbb471,3.187,.394)
 g.light(-1.137,-.163,30.517,cold,6.311,.796)
}

// Number 16's cage. The lower doors close on the weight of the diver.
// Avoid a solid shell in front; the sailor and the coil are visible through the cage.
function lift(g){
 g.push(0,.0,0).detail(41)
 g.cyl(0,.034,0,1.139,.157,marineIron,44,.046)
 g.cyl(0,.119,0,1.061,.028,cat,41,.014)
 for(let u of [.149,.27,.983,2.064,2.387])g.ring(0,u,0,1.082,u===.983?.028:.053,u===.149?oxide:brass,52,8)
 for(let i=0;i<16;i++){
  const t=TAU*i/16,b=i%4===0
  g.push(0,0,0,t)
  g.cyl(.0,1.267,1.069,b?.063:.024,2.337,b?persimmon:marineIron,13)
  if(b){
   g.cyl(0,.348,1.069,.077,.273,ink,15,.007)
   g.cyl(0,2.048,1.069,.079,.118,ink,14,.008)
   g.cyl(0,2.336,1.069,.091,.23,brass,14,.007)
   g.box(.0,2.487,1.109,.153,.28,.163,hull,.023)
   bolt(g,0,2.451,1.199,.034,ink,6)
  }
  g.pop()
 }
 g.lathe(.0,0,.0,[[1.107,2.399],[1.181,2.44],[1.189,2.511],[1.161,2.547],[1.084,2.554],[1.031,2.637],[.944,2.769],[.733,2.963],[.522,3.101],[.286,3.173],[.0,3.181]],oxblood,51)
 g.ring(0,2.421,0,1.168,.035,hull,52,9)
 g.ring(0,2.494,0,1.173,.027,rail,54,8)
 g.cyl(0,3.18,0,.329,.142,hull,21,.021)
 g.cyl(0,3.406,0,.17,.537,tin,22,.027)
 g.cyl(0,3.472,0,.179,.073,gun,23,.012)
 g.cyl(0,3.663,0,.201,.099,oxide,10,.018)
 g.ring(0,2.216,0,1.086,.015,ink,57,7)
 for(let k of [-1,1]){
  g.tube([[k*.946,2.477,.0],[k*.96,2.936,.0],[k*.187,3.591,.0]],.039,hull,13)
  g.cyl(k*.14,8.524,0,.035,9.618,rubber,13)
  g.cyl(k*.66,2.348,-.433,.055,.085,lamp(0xffa44a,3.427),17,.016)
 }
 g.push(.0,2.515,-1.119,PI)
 panel(g,0,.0,.073,.78,.414,.067,marine,.021)
 g.print(0,0,.113,.698,.348,P.hatchLoad,X,Y,.097)
 g.pop()
 g.pop()
}
function well(g){
 g.box(0,-2.32,.133,18.363,4.78,.367,fogBlue,.032)
 for(let h of [-.48,-.782,-1.26]){
  g.rod([-9.144,h,.43],[9.144,h,.43],.107,marineIron,14)
 }
 for(let k of [-1,1]){
  g.box(9.154*k,4.49,.14,.361,18.1,.483,marineIron,.021)
  g.rod([k*1.442,13.181,8.223],[k*1.442,-3.851,8.223],.077,tin,17)
  g.rod([k*1.427,13.241,8.441],[k*1.427,-3.571,8.441],.029,hull,11)
  g.box(k*1.438,1.33,8.362,.382,.531,.531,marineIron,.047)
  g.box(k*1.438,1.341,8.362,.383,.221,.533,oxblood,.008)
  for(let n=0;n<3;n++){
   const y=2.761+n*2.321
   g.cyl(k*1.442,y,8.223,.105,.259,contact,18,.023)
  }
  wheel(g,k*1.452,8.582,8.411,.719,half,rust)
  g.box(k*1.447,8.921,8.315,.521,1.314,.516,green,.086)
  g.rod([k*1.442,8.523,8.283],[k*1.442,8.523,12.681],.093,gun,13)
  g.rod([k*.391,13.572,8.817],[k*.391,9.661,8.817],.047,ink,12)
  g.cyl(k*2.438,4.151,12.682,.337,15.111,marineIron,25,.046)
  g.cyl(k*2.438,-.415,12.682,.449,.748,oxide,19,.12)
  g.cyl(k*2.438,5.744,12.682,.451,1.126,gun,24,.125)
  g.cyl(k*2.438,5.694,12.682,.467,.193,ink,22,.014)
  g.cyl(k*2.438,7.31,12.682,.396,.447,tin,18,.027)
  g.beam([k*1.437,7.776,8.345],[k*2.438,7.776,12.682],.514,.446,hull,.036)
  g.beam([k*1.446,7.667,8.531],[k*2.438,4.866,12.643],.216,.27,green,.027)
  g.box(k*2.438,9.522,12.682,1.419,.387,1.664,marineIron,.079)
  for(let s of [-1,1]){
   g.rod([k*2.438,9.522,12.682+s*.56],[k*2.438,13.73,12.682+s*.56],.059,tin,11)
  }
  g.light(k*1.829,1.679,7.817,hot,2.458,.414)
  g.light(k*1.523,-1.25,9.845,0x01b7e5,2.78,.713)
  g.glow(k*1.443,1.362,8.108,hot,.57,.26)
  g.tube([[k*1.5,7.871,12.832],[k*1.983,7.51,12.558],[k*1.844,4.821,11.554],[k*2.331,1.262,9.099],[k*1.964,-2.512,9.818]],.059,k===1?red:ink,12)
 }
 g.box(0,8.427,8.913,3.681,.738,.562,marineIron,.043)
 g.box(0,8.586,8.902,3.711,.087,.623,ink,.021)
 g.box(0,9.631,8.903,2.896,.466,1.634,marineIron,.052)
 signed(g,.0,8.197,8.561,2.053,.614,P.hoist,PI)
 strip(g,.0,7.701,8.532,1.77,0,hot,4.557)
 g.shaft([0,7.698,8.519],[-.051,-1.58,7.26],.419,2.165,0xffc477,.061)
 g.pin('face',.0,1.782,7.992)
 g.item('liftLip',.163,1.457,6.931,.389,2.747)
 g.plane(0,-2.193,18,18.376,35.931,pool,X,back)
 // A suspended relay drum cuts the long empty sight line.
 for(let k of [-1,1]){
   g.cyl(k*.925,3.38,22.854,.04,14.674,ink,11)
   g.rod([k*.923,-1.98,22.845],[k*1.666,1.498,22.845],.141,oxide,16)
   g.box(k*1.624,2.756,22.831,.314,2.649,.337,marineIron,.023)
   g.rod([k*1.606,3.951,22.822],[k*1.606,10.396,22.822],.035,ink,12)
   g.rod([k*1.53,3.853,22.734],[k*2.127,10.486,20.129],.062,oxblood,13)
 }
 g.cyl(0,1.778,22.836,1.061,3.516,shale,36,.094)
 g.push(0,2.236,22.793,0,0,half)
 g.cyl(0,0,0,1.799,2.146,marineIron,46,.091)
 for(let n=0;n<29;n++)g.ring(0,.0613*(n-14),0,1.773,.049,ink,46,7)
 for(let s of [-1,1]){
  g.cyl(.0,1.094*s,.0,1.931,.114,green,51,.035)
  g.ring(.0,1.13*s,.0,1.86,.069,yellow,51,8)
 }
 g.pop()
 for(let k of [-1,1])wheel(g,k*1.261,2.237,22.79,1.619,k*half,oxblood,8)
 g.box(0,3.778,22.741,3.978,.319,.714,oxblood,.061)
 signed(g,0,3.379,20.718,1.753,.682,P.balance,PI)
 g.light(.0,4.773,19.821,0xff3920,4.219,.62)
 for(let k of [-1,1])g.beam([k*.673,3.409,20.731],[k*.673,3.73,22.561],.069,.064,gun)
 g.pin('middleDrum',.0,2.589,21.067)
}
