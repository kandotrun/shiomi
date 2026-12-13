import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.ts'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.ts'
import {cement,pool,yellow,faded,pedal,cat,edge,warn,arrow,rails,deck,shutter,toll,drum,ropeDrop,festoon,routeSign} from './routes.js'
import {aqua,bare,oxide,chalky,contact,creamCord,tin,jar,vinyl,cementGreen,rind,signed,cage,coil,chain,wallSeam,handwheel,switches,breaker,snare,toolbox,boots,glassBottle,gasBottle,shipLocker} from './deepsea.js'
import {pose,mat4,clamp,smooth} from '../core/math.ts'
const jade=M(2,[.449,.676,.537],2.253,.38,.486)
const coral=M(2,[.973,.306,.174],1.337,.312,.412)
const coalBlack=M(0,[.289,.264,.223],2.811,.343,.341)
const railSteel=M(1,[.902,.757,.553],1.341,.302,.72)
const skyBlue=M(16,[.481,.723,.794],2.199,.346,.137)
const lime=M(10,[1.033,.963,.742],3.346,.584)
const wall=M(9,[.58,.709,.681],4.54,.481,.088)
const plated=M(19,[.812,.831,.706],.81,.429,.238)
const ash=M(7,[.446,.384,.312],1.084,.526,.401)
// A six-and-a-half metre flywheel, an offset crank and the shoes on two air rams.
// The rod has a fixed length. Its lower end follows a circle and the crosshead
// slides along the guides. All of these meshes cast into the moving shadow pass.
function fly(g){
 g.push(0,0,0,0,half)
 for(let k of [-1,1]){
  g.ring(0,k*.196,0,3.196,.138,jade,96,9)
  g.ring(0,k*.284,0,3.23,.046,railSteel,96,7)
  g.ring(0,k*.081,0,3.256,.112,coalBlack,96,9)
 }
 g.cyl(0,0,0,.648,.741,jade,39,.043)
 for(let i=0;i<10;i++){
  g.push(0,0,0,i*TAU/10)
  g.beam([.0,.0,.533],[.135,0,3.143],.243,.371,jade,.035)
  g.beam([.135,0,.511],[.052,0,1.823],.169,.308,hull,.017)
  for(let k of [-1,1])g.beam([.054,k*.169,.539],[.178,k*.171,3.181],.128,.103,i===0?coral:tin,.012)
  g.box(.134,.0,3.082,.392,.568,.204,i===0?coral:green,.031)
  g.box(.153,.0,3.288,.18,.642,.226,i===0?yellow:hull,.022)
  for(let k of [-1,1])g.cyl(.136,.286*k,3.063,.068,.111,railSteel,6)
  g.pop()
 }
 for(let k of [-1,1]){
  g.cyl(0,.366*k,0,.529,.211,railSteel,40,.028)
  g.cyl(0,.434*k,0,.417,.196,coalBlack,32,.018)
  for(let i=0;i<8;i++)g.cyl(.474*sin(i*PI/4),.469*k,.474*cos(i*PI/4),.038,.053,gun,6)
 }
 g.cyl(0,.0,0,.271,2.267,railSteel,32,.024)
 g.pop()
 g.push(0,0,-.815)
 g.box(0,.379,0,.381,1.329,.274,coral,.034)
 g.push(0,.935,0,0,half)
 g.cyl(0,-.137,0,.222,.633,railSteel,24,.014)
 g.cyl(0,-.467,0,.189,.065,gun,8,.011)
 g.pop().pop()
}
function flyLink(g){
 g.box(0,1.642,0,.268,3.464,.246,green,.019)
 for(let s of [-1,1])g.box(s*.137,1.643,.031,.046,3.271,.21,jade,.011)
 for(let y of [0,3.32]){
  g.push(0,y,0,0,half)
  g.cyl(0,0,0,.278,.341,coalBlack,27,.035)
  g.ring(0,-.136,0,.247,.033,contact,24)
  g.cyl(0,-.188,0,.164,.192,brass,10,.017)
  g.pop()
 }
}
function ram(g){
 g.cyl(0,1.019,0,.348,2.059,chrome,32,.013)
 g.cyl(0,.237,0,.448,.242,coral,32,.032)
 for(let k of [-1,1])g.box(k*.51,.107,0,.218,.417,.617,hull,.016)
}
function gasDeck(g){
 g.box(0,-.121,0,2.557,.242,3.217,green,.027)
 g.box(0,-.035,0,2.542,.084,3.187,pedal)
 for(let i of [-1,1]){
  g.box(0,-.063,1.616*i,2.597,.147,.077,yellow,.011)
  g.box(1.248*i,-.084,0,.103,.239,3.293,gun,.017)
  for(let s of [-1,1]){
   g.box(1.286*i,-.242,1.32*s,.178,.608,.212,hull,.019)
   g.box(1.318*i,-3.311,1.32*s,.089,6.221,.109,tin)
   g.box(1.289*i,.052,1.32*s,.127,.111,.182,faded,.012)
  }
 }
 g.print(0,.011,.283,.834,1.114,P.towards,[-1,0,0],Z,.41)
}
function balloon(g){
 const skin=M(1,[1.841,1.119,.184],5.119,.226,.053,.057)
 let profile=[[0,0],[.024,.0],[.026,.01],[.015,.022],[.021,.038],[.077,.113]]
 for(let i=0;i<=22;i++){
  let a=-1.127+2.69*i/22
  profile.push([.296*cos(a)*(.934+.069*sin(a)),.467+.354*sin(a)])
 }
 g.lathe(0,0,0,profile,skin,48)
 g.ring(0,.028,0,.018,.008,skin,12)
}
export const airParts={balloon,gasDeck,airWheel:fly,airLink:flyLink,airRam:ram}
export function pistonShow(g,obj,opt){
 if(g.id!=='air')return
 if(opt.balloon){
  let d=opt.balloon
  obj('balloon',pose(d.p,d.yaw||0,d.pitch,d.turn,d.size))
 }
 let placed=opt.mercury??(opt.flags?.packed?1:0)
 for(let i=0;i<3;i++){
  let k=i-1,r=[4,1,0][i],v=r+([1,2,2][i]-r)*placed
  obj('gaugePointer',pose([4.486-k*.642,3.212,29.097],PI,0,1.021*(2-v),2.336))
 }
 const angle=opt.crank??.871
 const x=.935*-sin(angle),y=.935*cos(angle),b=3.32
 const z=14.223,v=2.714
 obj('airWheel',pose([0,v,z],0,0,angle))
 obj('airLink',pose([x,y+v,z-1.132],0,0,Math.asin(x/b)))
 obj('airRam',pose([0,v+y+Math.sqrt(b*b-x*x),z-1.132]))
}
function head(g){
 g.pin('hot',0,2.714,13.12)
 // Ribs, catch pans and guides for the crosshead.
 for(let k of [-1,1]){
  g.box(.731*k,5.892,13.061,.202,4.946,.382,gun,.031)
  g.box(.64*k,6.365,12.863,.108,3.273,.097,railSteel)
  g.beam([.73*k,5.613,13.091],[1.852*k,8.569,13.176],.283,.347,green)
  g.box(2.29*k,.24,15.196,.361,9.217,.438,jade,.023)
  g.beam([2.25*k,2.714,15.2],[.072*k,-1.107,15.19],.394,.319,hull)
  g.box(2.293*k,2.714,15.174,.579,.594,.537,green,.032)
  g.box(.0,2.714,15.212,4.909,.328,.406,jade)
  pipe(g,k*3.646,1.337,15.172,3.74,.117,coral,3)
  g.box(1.877*k,-2.053,13.192,1.188,4.343,6.162,wall)
  g.box(1.877*k,-.141,13.188,1.321,.384,6.251,hull)
  for(let t of [11.776,14.129]){
   g.cyl(1.897*k,.0,t,.431,.396,gun,24)
   g.cyl(1.897*k,.82,t,.362,1.648,jade,24)
   g.cyl(1.897*k,1.67,t,.399,.242,railSteel,24)
  }
  for(let j of [0,1]){
   let y=7.694+.497*j
   g.tube([[.681*k,y,13.167],[(1.603+j*.6)*k,y,13.167],[k*(2.206+.6*j),y+.46,13.167],[k*(3.127+.6*j),y+.531,13.167],[k*(3.127+.6*j),y+.531,20.251]],.161,green,14)
  }
 }
 g.cyl(0,8.614,13.093,.811,2.758,jade,36)
 for(let j of [7.233,7.36,8.43,9.147,9.359])g.cyl(0,j,13.093,.935,.162,gun,36,.016)
 g.box(0,7.146,13.138,2.103,.299,1.372,coalBlack,.023)
 for(let s of [-1,1])cage(g,1.199*s,7.133,12.724,0xffb563,2.217,1.378)
 g.light(.0,1.714,10.838,0x84cbd6,4.39,[1.11,.79,.441])
 g.light(.78,3.259,17.047,0xff803a,7.19,[.66,.45,.67])
 g.light(-1.337,-.823,12.494,0xef5d15,4.73,.561)
 // Two receiver tanks stand behind the wheel. Circulation hoses dip below the glass.
 for(let k of [-1,1]){
  let m=k>0?skyBlue:jade
  g.push(k*1.986,0,20.761,.0)
  g.lathe(0,0,0,[[1.761,-4.25],[1.761,5.513],[1.619,6.119],[1.166,6.618],[.613,6.863],[0,6.884]],m,42)
  for(let y of [-1.368,.0,2.633,5.439]){
   g.cyl(0,y,0,1.812,.213,hull,41,0,0)
   g.cyl(0,y+.119,0,1.821,.037,railSteel,41,0,0)
  }
  for(let i=0;i<7;i++){
   g.push(0,0,0,i*TAU/7)
   g.print(0,1.613,1.765,1.38,2.211,P.rust)
   g.print(0,4.126,1.769,1.266,2.639,P.drip)
   g.box(0,2.181,1.779,.137,6.91,.053,green)
   for(let u of [.0,2.633,5.439])bolt(g,.0,u,1.812,.07,gun,8)
   g.pop()
  }
  pipe(g,.0,6.872,.0,.779,.292,gun)
  g.pop()
 }
 pipe(g,0,7.274,20.761,15.322,.232,zinc,10,2)
}

function room(g){
 // Long steel gallery, masonry under a sail vault. The old salt line is still visible.
 threshold(g,-7.37,7.37,9.611,true,wall)
 g.block(0,.018,15.13,.197,7.215,2.416)
 // Reflections and the return view both need a closed, wetted basin under the entry.
 g.box(0,-2.386,.083,14.971,4.754,.236,wall,.028)
 g.plane(0,-3.525,15.039,14.684,30.179,pool,X,back)
 g.box(.0,-4.757,15.082,14.623,.216,30.148,cementGreen,.027)
 for(let k of [-1,1]){
  for(let z of [8.417,18.771,27.183]){
   g.push(6.779*k,-1.643,z,-half*k)
   g.box(.0,0,.021,2.71,.446,.339,hull,.071)
   strip(g,0,.013,.213,1.713,0,z<10?0xff9941:0x66cdd2,2.514)
   g.light(.0,.0,.419,z<10?0xff9941:0x66cdd2,4.163,[.64,.13,.274])
   g.pop()
  }
 }
 g.box(0,2.528,30.369,15.228,14.763,.511,wall)
 g.block(0,30.251,14.92,.482,12.67,-3.719)
 g.box(0,9.539,15,14.894,.243,30.416,lime)
 for(let k of [-1,1]){
  let x=k*7.24
  g.box(x+.189*k,2.614,15.026,.428,14.725,30.523,wall)
  g.block(x+.153*k,15.089,.382,30.526,14.41,-4.616)
  g.box(x,1.038,15,.138,8.128,30.041,cementGreen)
  for(let y of [1.444,4.963,5.223,7.261])g.box(x-k*.044,y,15,.262,.16,30.091,y===5.223?ivory:green)
  for(let j=0;j<6;j++){
   let z=j*5+2.589
   g.push(x-.101*k,0,z,-half*k)
   g.print(0,6.416,0,4.782,3.111,P.drip)
   g.print(-.641,1.858,.001,2.88,3.714,P.rust)
   if(j===0||j===2||j===4||j===5)porthole(g,0,j===0?2.066:j===5?4.054:5.926,.017,j===0?.819:1.146)
   if(j===1||j===3){
    g.box(0,4.218,.046,3.11,2.231,.106,ink)
    for(let i=0;i<10;i++)g.box(0,3.276+i*.211,.213,3.006,.099,.381,tin)
    for(let i of [-1,1])g.box(1.432*i,4.17,.31,.088,2.423,.387,green)
   }
   g.pop()
  }
  for(let j=0;j<3;j++){
   pipe(g,k*(6.716-.288*j),7.636+.317*j,15.15,29.784,.211,j===0?green:oxide,8,1)
   pipe(g,k*6.986,-1.188+j*.378,15,30.022,.176,j===1?tin:coral,7,1)
  }
  for(let z of [.28,5.021,10.002,14.992,19.991,24.971,29.922]){
   let x=k*6.961
   g.box(x,1.444,z,.407,12.423,.35,hull,.033)
   g.block(x,z,.42,.34,11.187,-2.32)
   for(let y of [-.174,2.169,6.637,8.228])g.box(x,y,z,.497,.414,.413,green,.028)
   g.beam([x,6.54,z],[4.214*k,9.281,z],.371,.44,green)
   g.beam([x,5.906,z],[3.601*k,9.289,z],.169,.188,gun)
   g.box(3.541*k,9.162,z,7.272,.425,.357,green)
   for(let sign of [-1,1])g.box(3.493*k,9.162+.21*sign,z,7.303,.068,.456,gun)
   if(z>5){
    g.rod([6.527*k,7.481,z],[6.527*k,4.441,z],.026,coalBlack,7)
    cage(g,6.526*k,4.334,z,k===1?0xffb25f:0xffce79,1.91,1.1)
   }
  }
  for(let j=0;j<4;j++){
   let z=7.938+j*4.188
   g.push(k*6.644,0,z,-k*half)
   pipe(g,-.331,1.481,0,11.419,.104,coral,4)
   pipe(g,-.661,1.481,0,11.419,.106,zinc,4)
   if(j!==1)coil(g,-.229,2.582,-.006,.56,j===2?red:rubber)
   g.pop()
  }
 }
 for(let z of [7.981,18.816,24.073])bundle(g,[[-6.963,7.672,z],[-4.157,6.774,z-.11],[-.528,6.733,z],[3.618,7.296,z],[7.022,8.793,z]],5,.018,ink)
 g.shaft([7.04,5.92,12.471],[.28,.137,8.736],.614,2.17,0x6ed7ff,.104,.112)
 g.shaft([-6.95,5.927,22.59],[-.95,2.283,23.813],.796,1.813,0x6ee4ff,.107,.086)
 g.shaft([-7.113,2.061,2.592],[-3.932,-.017,3.472],.516,.81,0x9cddf7,.061,.093)
 g.shaft([.606,7.073,12.514],[.932,.476,10.483],.116,.851,0xffb963,.091)
 g.box(0,-4.328,15.02,15.288,.76,30.267,coalBlack)
}
// Three voice trumpets copied by eye from different parts of a household:
// a long horn, a cracked cradle and the cup of a school telephone.
export function flareCup(g,x,y,z,m=brass,a=0,r=.138){
 g.push(x,y,z,a,half,0,r).detail(g.density*r)
 g.lathe(0,0,0,[[.41,-1.],[.421,.274],[.472,.513],[.782,.88],[1,1.19],[1.013,1.356],[.91,1.462],[.811,1.337],[.586,1.056],[.357,.759],[.347,.653],[0,.631]],m,29)
 g.ring(0,1.293,0,.979,.057,railSteel,26,6)
 g.cyl(0,.991,0,.418,.017,coalBlack,25)
 for(let i=-2;i<=2;i++)g.box(0,1.012,.119*i,.694,.049,.045,gun)
 g.pop()
}
function base(g){
 deck(g,0,.0,3.071,14.364,6.163,{m:bare,support:4.036,curb:false})
 g.box(.392,-.223,3.037,13.263,.116,5.897,hull)
 g.safe(.0,0,2.066,.53,2.78,10.83,1.97,'送気室')
 toll(g,2.581,0,.757,-.168)
 g.push(.0,0,5.617,PI)
 g.box(0,.501,0,2.756,1.002,.825,green,.037).block(0,0,2.769,.871,1.749)
 g.box(0,1.031,.014,2.812,.087,.881,gun,.028)
 g.box(0,1.252,-.098,2.584,.544,.307,jade,.023)
 for(let x of [-.714,0,.714]){
  g.push(x,1.326,.111)
  g.push(0,0,0,0,half).cyl(0,.0,0,.237,.13,ink,27,.016).cyl(0,.055,0,.206,.072,contact,27,.008).pop()
  flareCup(g,0,.0,.139,x<0?rubber:contact)
  for(let v of [-1,1])bolt(g,.165*v,-.166,.009,.02,gun)
  g.tube([[0,-.12,.221],[0,-.242,.36],[-.106,-.323,.367],[-.144,-.471,.358],[-.081,-.764,.429]],.037,x===0?creamCord:ink,8)
  bulb(g,.231,.122,.024,.019,x===0?0xecba3b:0x7bc9de,3.134)
  g.pop()
 }
 g.item('cups',0,1.31,.396,.543,2.317)
 g.print(0,.652,.413,.698,.268,P.listen16,X,Y,.347)
 g.item('underneath',0,.684,.477,.213,2.094)
 for(let x of [-1.238,1.238]){
  g.cyl(x,1.311,-.089,.051,.758,gun,10)
  cage(g,x,1.913,-.049,0xffd88f,.552,.703)
 }
 g.pop()
 for(let x of [-2.228,2.283]){
  rails(g,x,0,6.056,2.532,0,1.112,'rail')
  g.cyl(x,.0,6.096,.056,5.678,hull,10)
 }
 rails(g,-4.566,.0,6.05,2.657)
 edge(g,4.91,.0,6.146,2.738)
 arrow(g,4.91,0,5.319,PI)
 for(let i=0;i<4;i++){
  let x=3.954+i*.489
  gasBottle(g,x,0,.561,1.767,.203,i===1?jade:tin,.141*i)
 }
 g.block(4.573,.548,1.992,.47,1.891)
 g.tube([[4.226,1.712,.641],[4.452,1.929,.674],[4.602,1.773,.693],[5.017,1.672,.641],[5.123,1.929,.674],[5.327,1.819,.693],[6.229,1.692,.448],[6.717,.912,.652]],.031,ink)
 g.item('fifth',4.496,1.32,.704,.263,2.153)
 signed(g,4.725,2.617,.083,2.199,.681,P.airMain)
 g.pin('pair',4.921,.548,9.693)
 g.light(4.577,2.353,1.531,0xffbb66,2.331,.477)
 g.push(6.323,.0,3.61,-half)
 g.box(0,1.013,0,2.032,2.016,.416,green,.021)
 g.block(0,0,2.117,.487,2.115)
 for(let i of [-1,1]){
  switches(g,i*.483,1.51,.297,2)
  coil(g,i*.384,.843,.212,.212,i<0?ink:rubber)
 }
 poster(g,-.032,1.005,.531,.286,.32,P.ledger,.061)
 g.item('notes',0,1.076,.507,.279,2.023)
 g.pop()
 signed(g,6.466,2.359,5.38,1.398,.451,P.contra,-2.312)
 g.push(-5.312,.0,3.413,.124)
 desk(g,0,.779,0,1.843,.727,walnut,1)
 deskLamp(g,-.667,.772,.0,-.42,true)
 book(g,-.247,.784,.098,.239,.021,.302,cloth,.134,true)
 g.item('digest',-.25,.812,.114,.223,2.238)
 cassette(g,.156,.795,.076,-.225)
 mug(g,.546,.784,.152)
 glassBottle(g,.69,.795,-.066)
 g.pop()
 shipLocker(g,-5.095,.0,.441,.0,6,-1,'',jade)
 g.box(-2.916,1.621,4.623,.197,3.44,.317,green)
 g.block(-2.916,4.623,.215,.326,3.44)
 g.light(-1.752,1.31,1.333,0xffdeb8,.773,.298)
 strip(g,-3.034,2.756,3.15,1.381,half,0xe5fded,.664)
}

const span=4.936
function firstRun(g){
 let x=span
 const lift=(watch,y,z)=>g.phase(watch,'gasDeck',[x,y,z],0,w=>w.floor(0,0,2.556,3.217,0,'wet').block(0,0,2.557,3.217,.232,-.232,'climb'),[0,-6.51,0])
 lift('tested linked',.339,9.911)
 deck(g,x,.793,15.33,2.64,4.08,{support:5.336,edgePaint:3})
 rails(g,x-1.278,.793,15.33,3.85,half,1.128)
 rails(g,x+1.278,.793,15.33,3.85,half,.93)
 lift('tested !linked',1.208,21.073)
 g.lesson(x,5.125,2.692,2.21,'<kbd>Q</kbd> 通話中は、手前の台が上がる','tested !linked')
 g.lesson(x,5.125,2.682,2.171,'<kbd>Shift</kbd> 走る　<kbd>Space</kbd> 跳ぶ','tested linked')
 g.lesson(x,15.33,2.64,4.08,'<kbd>Q</kbd> 電話を切ると、次の台が上がる','linked')
 g.lesson(x,15.33,2.64,4.08,'足場が止まってから次へ','!linked')
 g.safe(x,.0,5.132,x,.903,10.387,1.341,'送気台')
 g.safe(x,.793,15.314,x,1.752,21.287,1.989,'釣合台')
 g.pin('beyond',x,1.512,21.073)
 g.push(x-1.078,.793,15.431,half)
 g.box(-.16,1.283,.0,.391,.81,.21,green,.023).block(-.16,0,.408,.239,1.732)
 g.tube([[-.676,.12,.0],[-.624,1.066,.0],[-.366,1.369,.0],[-.16,1.37,.0]],.03,creamCord,10)
 flareCup(g,-.156,1.367,.139,contact,.0,.117)
 g.item('smallEar',-.181,1.312,.304,.197,2.062)
 bulb(g,-.164,1.57,.122,.027,0xff760f,4)
 g.pop()
 // Blue inspection lamp through a cut in the guard, amber at the two hinges.
 cage(g,6.493,3.192,15.483,0x94f3ff,1.627)
 g.light(4.02,-.623,21.09,0x3db8ec,4.31,.443)
 g.light(4.717,-.723,8.764,0x32bce6,5.827,.462)
}
export function needleAt(g,x,y,z,r,val,m=ink){
 g.push(x,y,z,0,0,(2-val)*1.021)
 g.box(0,r*.299,.0,r*.032,r*.861,.003,m,.001)
 g.push(0,0,0,0,half).cyl(0,.001,0,.092*r,.009,contact,11).pop().pop()
}
function far(g){
 let y=1.691
 deck(g,4.694,y,27.474,5.071,5.383,{m:ash,edgePaint:10,support:5.88})
 g.safe(4.931,y,26.171,4.486,2.874,29.323,1.871,'圧力調整盤')
 arrow(g,3.363,y,27.049,half)
 g.push(4.486,y,29.621,PI)
 let a=0
 g.box(0,1.012,0,2.151,2.024,.739,jade,.056).block(0,0,2.176,.78,2.071)
 g.box(0,1.423,.366,1.984,1.032,.092,green,.027)
 for(let k of [-1,0,1]){
  dial(g,k*.642,1.521,.478,.238,ink,P.tagDial,27)
  valve(g,k*.642,1.075,.539,.15,coral)
  for(let j=0;j<2;j++)bulb(g,k*.642+(j-.5)*.091,1.84,.423,.026,j?0xff6428:0x9cf0b3,j?.27:2.6)
  g.push(k*.626,.536,.414)
  panel(g,.0,.0,.0,.562,.671,.058,marine,.014)
  for(let i=0;i<4;i++)g.box(.0,.221-i*.062,.047,.397,.032,.042,ink)
  g.pop()
 }
 g.tube([[-.781,.817,.411],[-.481,.793,.507],[0,.777,.507],[.619,.831,.427]],.021,brass)
 g.item('balance',0,1.346,.661,.578,2.436)
 g.box(0,2.327,-.174,1.639,.536,.179,gun,.037)
 g.print(0,2.33,-.082,1.576,.488,P.airStop,X,Y,.31)
 strip(g,.0,2.773,.317,1.61,0,0xffeac9,1.842)
 g.pop()
 handwheel(g,2.784,y,29.176,-PI,.37)
 pipe(g,2.802,4.172,29.546,4.833,.167,coral,5)
 g.item('bleed',2.783,2.825,29.044,.384,2.336)
 signed(g,2.762,3.619,29.348,.789,.301,P.exhale,PI)
 g.box(6.395,y+.482,28.406,1.11,.964,2.883,green,.032).block(6.395,28.406,1.143,2.883,.976,y)
 g.box(6.395,y+1.002,28.406,1.162,.079,2.953,gun,.016)
 g.push(6.27,y+1.043,27.522,-half)
 toolbox(g,.762,0,-.082)
 book(g,.172,.0,.086,.227,.018,.329,ochre,-.25,true)
 g.item('vane',.18,.043,.067,.267,2.031)
 g.pop()
 // Open sluice: the two galleries were originally joined by a tilting caged bridge.
 deck(g,-3.681,2.121,27.485,7.212,5.369,{m:ash,edgePaint:6,support:6.26})
 rails(g,1.723,y,29.916,1.277,0,.838)
 rails(g,-.024,2.121,28.989,1.773,half,.938)
 rails(g,-2.029,2.121,24.847,3.987,0,.993)
 g.safe(-1.427,2.121,26.668,-3.373,3.361,29.219,1.26,'第二送気機')
 for(let i of [-1,0,1])porthole(g,-2.326+2.536*i,6.463,29.998,.918,PI)
 g.push(-2.631,2.121,29.05,PI)
 desk(g,0,.826,0,2.894,.957,wood,1)
 deskLamp(g,.983,.83,.074,-.456,true)
 rack(g,-1.086,1.047,0,.49,.425,.464)
 mug(g,.662,.839,.118,.052,cream)
 cassette(g,-.661,.839,.118,-.22)
 g.box(.026,1.021,.031,.662,.379,.417,ink,.048)
 g.box(.026,1.04,.241,.623,.298,.019,walnut)
 g.box(.056,1.058,.266,.314,.184,.038,paper,.007)
 for(let k of [-1,1])dial(g,k*.182,1.098,.293,.071,ink,P.meter,19)
 flareCup(g,0,1.448,.057,brass,.0,.121)
 g.tube([[0,1.174,.021],[0,1.451,.0],[.135,1.521,-.093],[.655,1.072,-.152],[.683,.486,-.536]],.019,ink)
 g.item('playerBox',0,1.23,.22,.354,2.26)
 g.item('wool',-1.018,1.131,.25,.233,1.789)
 g.pop()
 g.push(-5.514,2.121,29.854,PI)
 for(let j=-1;j<=1;j++){
  pipe(g,j*.526,2.798,0,6.418,.139,j?gun:coral,4)
  valve(g,j*.526,1.324,.193,.191)
 }
 g.pop()
 g.pin('airBack',-4.935,2.593,23.283)
 g.light(-2.443,4.51,27.224,0xa0edff,1.98,.416)
 g.light(.647,4.848,25.561,0xe59542,2.108,.421)
}
function high(g){
 let x=-span
 deck(g,x,2.466,21.208,2.312,3.357,{edgePaint:3,support:6.89})
 deck(g,x,2.727,15.931,2.784,3.667,{edgePaint:3,support:7.277})
 g.safe(x,2.727,15.721,x,3.242,10.761,1.803,'上部通路')
 rails(g,x+1.293,2.727,15.931,3.511,half,.839,'rail',green)
 rails(g,x-1.293,2.727,15.931,3.511,half,.926,'rail',green)
 g.phase('stopped linked','gasDeck',[x,2.93,10.304],PI,w=>w.floor(0,0,2.556,3.217,0,'wet').block(0,0,2.557,3.217,.232,-.232,'climb'),[0,-7.61,0])
 g.safe(x,2.121,25.471,x,2.88,20.087,1.651,'復路')
 g.lesson(x,15.931,2.797,3.667,'<kbd>Q</kbd> つなぐと、最後の台が戻る','!linked stopped')
 g.lesson(x,15.931,2.797,3.667,'奥の録音機を調べる','!stopped')
 g.lesson(x,10.304,2.666,3.251,'<kbd>Space</kbd> 一段下へ','stopped')
 deck(g,-4.921,3.119,3.167,4.723,6.317,{m:ash,edgePaint:1})
 g.safe(-4.924,3.119,5.287,-5.126,4.503,2.386,1.593,'非常電話')
 arrow(g,-4.91,3.119,4.16,0)
 rails(g,-2.644,3.119,4.198,4.237,half)
 g.push(-4.671,3.119,.929,.087)
 g.box(0,1.043,0,1.153,2.086,.556,jade,.029).block(0,0,1.193,.579,2.108)
 g.box(0,1.034,.352,1.111,.108,.381,wood,.015)
 g.push(0,1.106,.326,.123,0,0,1.46)
 phone(g,false,true,false,red)
 g.pop()
 switches(g,0,1.755,.342,3)
 g.item('relayPhone',.0,1.384,.468,.36,2.222)
 g.pop()
 cage(g,-4.467,5.873,1.459,0xffc87a,1.604)
 g.push(-6.639,3.118,3.029,half)
 coil(g,0,1.241,.01,.524,creamCord)
 g.item('rope',.0,1.215,.143,.333,1.93)
 g.pop()
 for(let x of [-3.787,-5.57])pipe(g,x,5.872,.232,6.513,.081,x<-5?coral:tin,4)
 g.print(-3.43,5.996,.072,3.314,3.154,P.drip)
 g.print(-4.976,4.623,.071,2.572,2.797,P.rust)
 for(let x of [-2.132,-4.736,-6.242]){
  g.push(x,7.391,.143)
  electricBox(g,0,0,.012,.361,.465,jade)
  g.pop()
 }
 signed(g,-2.973,4.584,.081,1.832,.761,P.airExit)
 g.light(-2.763,4.812,1.142,0x78d2ff,1.429,.343)
 // A low gate opening onto the dry mat near the emergency phone.
 g.box(-1.731,.031,1.446,1.472,.061,1.616,rubber,.022)
 g.floor(-1.731,1.446,1.472,1.616,.064,'hard')
 edge(g,-2.592,3.119,1.239,1.613,half)
 arrow(g,-3.292,3.119,1.371,-half)
 g.pin('low',-1.854,.192,1.538)
 g.pin('wheelman',.0,3.28,13.28)
}
export function pumping(g){
 room(g);base(g);head(g)
 firstRun(g);far(g);high(g)
}
