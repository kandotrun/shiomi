import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.ts'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.ts'
import {cement,pool,yellow,faded,pedal,cat,edge,warn,arrow,rails,deck,shutter,toll,drum,ropeDrop,festoon,routeSign} from './routes.js'
import {aqua,bare,oxide,chalky,contact,creamCord,tin,jar,vinyl,cementGreen,rind,signed,cage,coil,chain,wallSeam,handwheel,switches,breaker,snare,toolbox,boots,glassBottle,gasBottle,shipLocker} from './deepsea.js'
import {abyss,basin} from './littoral.js'
import {receiver} from './objects.js'
import {pose,mat4,pt,smooth,mix,clamp} from '../core/math.ts'
const gunblue=M(3,[.722,.817,.869],2.061,.352,.598)
const iron=M(0,[.619,.653,.64],1.823,.419,.639)
const patina=M(5,[.764,.521,.386],2.054,.516,.52)
const tile=M(16,[.556,.728,.664],2.198,.363,.113)
const duckRed=M(2,[1.09,.29,.171],.779,.321,.489)
const marble=M(9,[.843,.894,.864],2.824,.414,.163)
const slate=M(0,[.491,.532,.536],1.881,.417,.277)
const gauze=M(17,[1.06,1.017,.813],.423,.421,.0)
const whitish=M(10,[1.152,1.087,.813],1.361,.412,.261)
const burnt=M(18,[.976,.61,.211],.41,.392,.277)
const beamBlue=0x82d7fb
const beamRed=0xff7132
const n=9,L=4.216,start=6.814,end=start+n*L
function brace(g,z,j){
 g.push(0,0,z).detail(12)
 // The load-bearing ribs are chamfered on all eight corners.
 for(let s of [-1,1]){
  let x=3.263*s
  g.box(x,1.226,0,.193,6.762,.314,patina,.021)
  g.box(x,1.926,.0,.303,3.826,.173,gunblue,.016)
  for(let q of [0,1]){
   let y=q?3.614:.0
   g.beam([x,y-.048,.0],[2.243*s,y+(q?.928:-.529),.0],.228,.292,hull)
   g.box(x,y,.0,.358,.379,.46,gunblue,.023)
   g.box(x,y,.0,.394,.078,.509,iron)
  }
  for(let t of [.16,1.634,3.416]){
   g.push(x,0,0,-s*half)
   g.box(0,t,.111,.242,.477,.083,green,.01)
   for(let q of [-1,1])bolt(g,0,t+.108*q,.176,.031,gun)
   g.pop()
  }
 }
 g.box(0,4.599,0,4.756,.146,.228,gunblue)
 g.box(0,4.55,0,5.117,.064,.278,iron)
 if(j%2===1||j===0){
  strip(g,.0,4.154,.0,1.659,0,j===7?0xceffac:0xc6f6ff,j===1||j===7?1.813:j===0?.837:.44)
  for(let s of [-1,1])g.cyl(.543*s,4.349,.0,.018,.37,hull,7)
 }
 if(j%3!==0){
  cage(g,2.693,3.379,.0,j%2?0xffda8a:0xff8e49,j===4?0:1.067,.812)
  g.rod([2.695,3.491,.023],[3.171,3.587,.023],.023,gun,7)
 }
 g.pop()
}
function glazing(g){
 for(let j=0;j<=n;j++)brace(g,start+j*L,j)
 // Clear pressure panes are drawn after the animals in the water outside.
 for(let i=0;i<n;i++){
  let z=start+L*(i+.5)
  g.push(-3.354,0,z,half)
  g.box(0,-.82,-.061,L+.126,2.814,.221,gunblue)
  g.box(0,.631,.013,L,.113,.316,gun)
  g.box(0,.563,.018,L,.044,.348,chrome)
  g.box(0,3.561,-.055,L,.171,.266,gun)
  g.box(0,3.89,-.161,L,.611,.358,gunblue)
  g.light(.0,2.749,.126,beamBlue,i%3===2?2.996:.633,[1.011,.729,.186])
  if(i%3===2)g.glow(0,2.54,.031,0x80ddff,2.667,.147)
  g.print(.083,.287,.051,3.883,.591,i%3!==2?P.rust:P.drip)
  g.pop()
  basin(g,i,-3.385,2.024,z,L-.093,2.896,half)
 }
 const wall=end-start
 g.block(-3.385,(start+end)/2,.338,wall,6.897,-1.816)
 g.block(3.488,(start+end)/2,.443,wall,6.897,-1.816)
 for(let k of [-1,1]){
  let p=k<0?half:-half
  g.push(3.287*k,4.642,(start+end)/2,p,.873)
  g.box(0,-.527,-.441,wall+.226,2.182,.253,patina)
  g.pop()
 }
 g.box(0,4.763,(start+end)/2,6.822,.227,wall+.344,gunblue)
 g.box(3.51,1.684,(start+end)/2,.275,6.193,wall+.127,gunblue)
 for(let x of [-1.833,-1.521,1.186,1.549,1.892])pipe(g,x,4.427,(start+end)/2,wall+.033,.136,x<0?rust:green,8,1)
 for(let i=0;i<4;i++){
  let y=i===0?.364:1.516+.362*i
  pipe(g,3.129,y,(start+end)/2,wall+.243,i===0?.116:.148,i%2===1?duckRed:zinc,8,1)
 }
 g.block(3.111,(start+end)*.5,.258,wall,.9,1.817)
 for(let j=0;j<n;j++){
  let z=start+L*(j+.5)
  g.push(3.321,0,z,-half)
  g.print(.0,1.496,.0,L*.893,2.816,P.drip)
  for(let k of [-1,1]){
   let h=1.312+k*.112
   g.box(k*.926,h,.0,1.822,1.353,.159,j%3?tin:hull,.016)
   g.box(k*1.836,h,.091,.076,1.368,.083,hull)
   for(let y of [h-.623,h+.609])bolt(g,k*1.836,y,.132,.023,k>0?brass:gun)
   if(k===1&&j%2){
    g.box(k*.88,h,.163,.844,.433,.174,hull,.017)
    for(let i=0;i<7;i++)g.box(k*.88,h-.139+.048*i,.264,.681,.026,.026,ink)
   }else g.print(k*.761,h,.082,1.523,1.154,P.rust)
  }
  g.pop()
 }
 for(let [z,w,r] of [[10.796,1.36,.092],[21.316,1.966,.114],[33.88,2.053,.084],[41.924,1.477,.116]])g.shaft([-3.316,3.176,z],[2.839,-.117,z-2.291],.621,w,0x63d3ff,r,.184)
}
const deepInk=M(1,[.227,.269,.287],.316,.34,.152,.017)
function boxInSea(g,x,y,z,a,k=0){
 g.push(x,y,z,a).detail(9)
 let colour=k?M(2,[.816,.946,.803],1.201,.351,.416):M(2,[1.257,.341,.191],1.133,.39,.441)
 // An unmoored red phone box. The outward opening door has its own hinges.
 g.box(0,.059,0,1.244,.128,1.163,iron)
 g.box(0,.261,0,1.202,.292,1.111,colour)
 g.box(0,2.236,0,1.341,.269,1.282,colour,.021)
 g.box(0,2.411,0,1.413,.128,1.363,decal(P.rust))
 g.box(0,2.386,0,1.383,.132,1.333,gun)
 for(let j=0;j<4;j++){
  g.push(0,0,0,j*half)
  if(!j)g.push(-.553,0,.521,-.971).push(.547,.0,-.531)
  g.box(.0,.511,.529,1.131,.352,.068,colour)
  for(let r of [-1,1]){
   g.box(.539*r,1.284,.534,.068,1.944,.071,colour)
   g.box(.173*r,1.282,.548,.021,1.65,.033,colour)
  }
  for(let y of [.694,1.376,2.066])g.box(0,y,.548,1.141,.046,.052,colour)
  if(!j)g.pop().pop()
  g.box(.0,2.222,.653,1.05,.221,.039,k?cream:colour)
  g.print(.0,2.227,.677,.464,.219,P.boothTwo,X,Y,k?.107:.924)
  g.pop()
 }
 g.box(0,1.127,-.263,1.096,.061,.453,gun)
 g.push(0,1.16,-.216,0,0,0,1.47)
 phone(g,null,false)
 g.pop()
 g.box(.0,2.079,0,.791,.046,.673,lamp(0x8feaff,k?.03:1.241))
 if(!k){
  g.light(.0,1.938,.011,0x9bd5e8,.431,[.379,.12,.341])
  g.glow(.0,1.9,.21,0x92d3ff,.846,.114)
 }
 g.tube([[.027,1.291,-.093],[-.387,1.223,.091],[-.439,1.239,.432],[-.23,1.036,.674],[-.01,1.061,.956],[.035,1.283,1.106]],.012,deepInk,7)
 g.push(.038,1.309,1.119,1.423,.1,.07,1.361)
 receiver(g);g.pop()
 g.pop()
}
function beyond(g){
 abyss(g)
 for(let [i,z] of [11.515,24.389,35.992].entries()){
  let x=[-6.873,-7.965,-6.316][i],y=[-.203,.082,-.466][i]
  g.push(x,y,z,.0,.0,[.076,-.131,.154][i])
  boxInSea(g,0,0,0,[1.051,2.183,1.399][i],i===1)
  g.cyl(.0,-2.73,.0,.209,5.531,iron,11)
  g.pop()
  g.pin('cabin'+i,x,y+1.413,z)
  g.light(x+.966,3.821,z-1.884,beamBlue,1.882,.277)
 }
 // A cleaning platform, chains and a submerged row of service poles.
 for(let i=0;i<7;i++){
  let z=7.81+5.612*i
  let x=-5.58-(i%4)
  pipe(g,x,-1.571,z,9.114,.107,green,4)
  g.beam([x,-1.351,z],[-3.366,.165,z],.168,.168,gun)
  g.box(x,2.859,z,.328,.129,.146,hull)
  g.tube([[x,2.822,z],[x-.162,1.483,z+1.821],[x-.37,1.117,z+2.684],[x+.229,1.833,z+4.1],[-5.58-((i+1)%4),2.822,z+5.612]],.023,rubber,6)
 }
}

function seal(g){
 g.box(0,1.519,0,3.437,3.188,.142,green,.037)
 for(let i=0;i<9;i++)g.box(0,.168+i*.357,0,3.367,.073,.194,iron)
 for(let s of [-1,1]){
  g.push(0,0,0,s<0?PI:0)
  g.print(.0,1.341,.101,.833,.311,P.access,X,Y,.216)
  warn(g,0,.214,.101,3.332)
  g.box(0,1.936,.117,1.243,.089,.106,ink)
  g.box(0,1.936,.179,1.141,.046,.033,lamp(0xff3305,3.917))
  g.pop()
 }
}
function carriage(g){
 g.box(.0,-.123,.0,2.896,.246,3.291,tin,.026)
 g.box(.0,-.038,.0,2.881,.078,3.23,pedal)
 for(let k of [-1,1]){
  g.box(.0,-.047,1.613*k,2.887,.091,.091,yellow)
  g.box(k*1.394,-.081,.0,.115,.191,3.381,red)
  g.cyl(k*1.396,.056,.085,.043,.162,gun,9)
  g.cyl(k*1.395,.143,.083,.047,.077,lamp(0xfac55b,3),11)
 }
 g.print(.0,.003,.013,.651,.727,P.towards,X,back,.233)
}
export const passageParts={sealAcross:seal,ductCar:carriage}
function middle(g){
 const d=end-start,z=(start+end)*.5
 // The forward walk is a glass-sided inspection gallery. The aluminium raceway
 // on the far side has already lost several spans to corrosion.
 deck(g,-1.693,0,z,3.397,d+.033,{m:pedal,tag:'wet',support:2.378,curb:false})
 g.box(.0,.0,z,.326,.79,d+.13,gun)
 g.box(.0,-1.286,z,.594,2.713,d+.16,patina)
 for(let x of [-.11,.109])pipe(g,x,.569,z,d,.139,x>0?oxide:tin,8,1)
 g.block(.0,z,.414,d,1.287,-.361)
 for(let i=0;i<n;i++){
  let Z=start+(i+.5)*L
  for(let y of [.756,.863])g.rod([.0,y,Z-L*.52],[.0,y,Z+L*.52],.039,green,9)
  for(let k of [-1,1]){
   let v=Z+k*L*.35
   g.box(.0,.73,v,.297,1.523,.241,gunblue,.029)
   g.box(.0,1.27,v,.347,.237,.309,marble,.015)
   g.print(.0,1.269,v+.156,.237,.116,P.stripe)
  }
  g.box(.0,1.164,Z,.041,.044,L,gun)
  g.box(.0,1.327,Z,.041,.074,L,rail)
  if(i%2===0){
   g.push(.0,.0,Z-.67,0)
   g.cyl(.019,1.479,0,.079,.291,ink,10)
   g.cyl(.019,1.669,0,.062,.136,lamp(0xd3ac5f,2.229),14,.022)
   g.pop()
  }
 }
 g.phase('alarms !freed','sealAcross',[-1.736,-.06,44.66],0,s=>s.block(0,0,3.48,.19,3.32),[0,5.21,0])
 g.phase('!alarms','sealAcross',[1.73,-.06,6.874],0,s=>s.block(0,0,3.46,.159,3.321),[0,5.27,0])
 g.phase('!alarms','sealAcross',[1.73,-.06,44.699],0,s=>s.block(0,0,3.453,.159,3.321),[0,5.27,0])
 for(let r of [-1,1]){
  let x=r*1.714
  for(let y of [6.905,44.682]){
   g.box(x,3.71,y,3.403,1.219,.52,cementGreen)
   g.box(x,3.011,y,3.412,.194,.651,hull)
   g.block(x,y,3.409,.442,1.914,2.934)
   let a=y>7?PI:0
   signed(g,x,3.471,y+(y>7?-.319:.319),1.787,.552,P.oneWay,a)
   for(let k of [-1,1]){
    g.box(x+1.571*k,1.537,y,.177,3.161,.366,green)
    g.block(x+1.571*k,y,.148,.314,3.21)
   }
   cage(g,x,3.506,y+(y>7?.866:-.866),r===1?beamRed:0x86f2ff,.772,.898)
  }
 }
 g.safe(-1.687,.0,8.431,-1.717,1.296,13.289,1.43,'観測窓')
 g.safe(-1.674,.0,26.291,-1.783,1.309,35.987,1.41,'二番窓')
 // All windows have the same laminated ledge. Three have working calls.
 for(let i=0;i<3;i++){
  let z=start+L*(i*3+1.5)
  g.push(-3.161,0,z,half)
  g.box(0,.637,.093,1.761,.19,.381,green,.022)
  g.block(0,.016,1.823,.427,.794)
  g.print(-.051,.652,.296,.419,.147,P.observation,X,Y,.211)
  g.push(-.514,.847,.096,0,.0,.036)
  g.box(0,.0,0,.181,.284,.156,ink,.017)
  g.print(.0,.052,.079,.114,.098,i===0?P.bunny:i===1?P.lastTag:P.dryTag2)
  g.push(0,-.042,.102,0,half).cyl(0,.0,0,.046,.063,red,16,.009).pop()
  g.item('ear'+i,0,.119,.122,.281,2.163)
  g.pop()
  g.tube([[-.381,.67,.284],[-.289,.726,.321],[-.138,.758,.343],[.0,.741,.299],[.033,.764,.303]],.014,ink,8)
  for(let v=0;v<2;v++){
   g.push(.114+.329*v,.76,.166,-.337+.967*v,0,0,.97)
   g.push(0,.0,0,0,half)
   g.cyl(0,0,0,.079,.087,bakelite,17,.016)
   g.cyl(0,.044,0,.064,.009,gun,17)
   g.pop()
   g.box(0,.04,.0,.033,.091,.041,iron)
   g.pop()
  }
  g.item('window'+i,.0,1.652,-.083,.737,3.451)
  g.push(-1.067,1.821,.0).detail(10)
  g.cyl(.0,-.721,.0,.027,2.373,gun,10)
  cage(g,0,.219,.031,i===1?0x80eeff:0xffcd6b,.582,.868)
  g.pop()
  g.pop()
  g.pin('dialSea'+i,-2.876,1.327,z)
 }
 g.push(0,0,19.089,-half)
 g.box(0,1.078,.08,1.79,1.693,.196,hull,.017)
 panel(g,-.048,1.241,.231,1.614,1.156,.142,tin)
 for(let i of [-1,1]){
  switches(g,.413*i,1.433,.37,2)
  coil(g,.463*i,.986,.296,.196,i===1?rubber:creamCord)
 }
 g.item('selector',0,1.323,.422,.389,1.837)
 g.block(.0,.0,1.882,.894,2.258)
 g.pop()
 g.push(-.119,.0,31.216,-half)
 g.box(0,1.132,.016,.933,1.412,.171,gun,.038)
 g.block(0,0,.971,.234,1.939)
 poster(g,.0,1.366,.113,.438,.573,P.helmetLog)
 g.item('standing',0,1.351,.162,.387,1.839)
 g.pop()
 g.push(-.12,.0,39.932,-half)
 g.cyl(.0,.743,.0,.388,1.463,iron,20)
 handwheel(g,.0,.0,.479,0,.223)
 g.block(0,0,1.193,.873,1.733)
 g.item('shutIn',0,1.167,.681,.228,1.938)
 g.pop()
}
function raceway(g){
 const x=1.73
 let plot=(a,b,y,edges=3)=>{
  let z=(a+b)/2
  deck(g,x,y,z,2.894,b-a,{support:2.499,m:cat,edgePaint:edges})
 }
 // Mirrors the actual race from the exchange. Each jump is a full sprint.
 plot(41.418,44.826,.0,2)
 plot(28.381,39.211,-.104)
 shutter(g,x,-.104,34.565,2.769,2.835,1.203)
 g.pin('former',x,1.138,34.628)
 g.phase('alarms linked','ductCar',[x,.132,24.623],0,h=>h.floor(0,0,2.891,3.281,0,'wet').block(0,0,2.891,3.281,.241,-.241,'climb'),[0,-4.326,0])
 plot(12.459,20.871,.238)
 rails(g,x,.238,16.397,2.817,0,1.063,'vault')
 plot(6.777,10.223,.0,1)
 for(let z of [29.532,38.414,18.841,9.116,43.037])arrow(g,x,z>26&&z<40?-.104:z<20&&z>12?.238:0,z,0,.583)
 g.safe(x,.0,46.173,x,1.12,40.129,1.489,'復路')
 g.safe(x,-.104,31.277,x,.948,25.227,1.583,'回線台')
 g.safe(x,.238,18.996,x,.917,13.328,1.783,'残り十四メートル')
 g.lesson(x,43.176,2.926,4.021,'<kbd>Shift</kbd> で走る　<kbd>Space</kbd> 跳ぶ','alarms !freed')
 g.lesson(x,36.347,2.817,3.561,'<kbd>C</kbd> 滑り込む','alarms !freed')
 g.lesson(x,30.987,3.131,5.316,'<kbd>Q</kbd> 台を呼び戻す','alarms !freed !linked')
 g.lesson(x,18.339,3.141,3.734,'<kbd>Space</kbd> 手すりを越える','alarms !freed')
 g.lesson(x,13.742,3.143,2.637,'<kbd>Space</kbd> 跳ぶ','alarms !freed')
 // The cracked phone was at the bottom of a broken pillar.
 g.push(3.113,-.107,31.091,-half)
 g.box(0,.993,.0,.721,1.937,.292,green,.019)
 poster(g,0,1.217,.161,.517,.193,P.contra)
 g.tube([[.114,1.036,.084],[.117,.757,.102],[-.221,.432,.243],[-.248,.023,.308]],.02,creamCord,7)
 g.pop()
}


function bed(g){
 threshold(g,-4.668,4.668,4.524,true,tile)
 deck(g,0,0,3.428,9.331,6.868,{m:tile,support:2.855})
 g.safe(0,0,1.866,-1.388,1.481,7.623,1.423,'北側保線区')
 g.box(.0,4.436,3.372,9.479,.337,6.846,hull)
 for(let s of [-1,1]){
  wallSeam(g,s*4.62,0,3.421,6.873,4.326,-s*half,tin)
  wallSeam(g,s*4.008,0,6.713,1.426,4.383,PI)
  g.push(3.598*s,0,.407)
  g.box(.0,.832,.0,1.79,1.661,.418,gunblue,.038)
  g.block(0,0,1.813,.473,1.738)
  switches(g,0,1.315,.227,4)
  g.print(.0,.466,.211,1.457,.919,P.rust)
  g.pop()
  for(let i of [0,1]){
   pipe(g,(4.28-i*.291)*s,3.84,3.477,6.834,.112,oxide,3,1)
  }
 }
 toll(g,2.117,.0,.714,-.291,P.phone)
 g.push(-4.167,0,2.492,half)
 desk(g,0,.771,0,2.427,.747,walnut)
 deskLamp(g,.737,.774,.047,-.783)
 book(g,.0,.773,.13,.267,.023,.382,ivory,-.174,true)
 g.item('meterBook',0,.827,.119,.311,2.114)
 mug(g,.372,.779,.108)
 rack(g,-.831,.947,.028,.473,.348,.416)
 poster(g,.076,1.66,-.276,.646,.838,P.ledger)
 g.pop()
 g.push(-4.307,0,5.342,half)
 porthole(g,.0,1.638,.032,.881)
 g.item('rain',0,1.571,.237,.434,2.159)
 g.pop()
 for(let y of [1.793,2.911,3.333]){
  g.box(0,y,.103,9.087,.168,.092,green)
 }
 signed(g,.0,2.647,.157,2.611,.728,P.duct)
 g.light(.0,3.125,1.68,0xffd597,1.741,.332)
 strip(g,-1.897,3.736,4.131,1.31,half,0xaff8ee,1.671)
 g.push(4.058,.0,4.483,-half)
 g.box(0,1,.0,2.481,2.093,.433,hull,.012)
 g.block(0,.0,2.557,.437,2.183)
 for(let k of [-1,1]){
  coil(g,.723*k,.753,.23,.296,k===1?red:ink)
  electricBox(g,.688*k,1.482,.213,.392,.493)
 }
 breaker(g,.0,1.284,.231,0,P.change,'source')
 g.print(.0,1.871,.219,1.188,.313,P.oneWay)
 g.pop()
 g.pin('lastLook',.237,1.393,5.414)
 g.pin('lit',-1.469,1.611,9.217)
 g.item('arrows',-.334,1.547,6.422,.221,1.941)
 g.push(-.327,1.531,6.554,PI)
 marking(g,.529,.218,P.duct)
 g.pop()
 // A second exchange is on the far side of the observation windows.
 let front=44.706,backWall=51.212
 deck(g,0,.0,47.954,9.621,6.519,{m:bare,support:2.833})
 g.box(0,4.666,47.959,9.711,.311,6.615,iron)
 for(let k of [-1,1]){
  wallSeam(g,k*4.733,.0,47.988,6.791,4.763,-k*half,hull)
  wallSeam(g,k*4.028,0,44.829,1.421,4.681,0,tin)
  pipe(g,3.733*k,3.888,47.921,6.529,.117,red,3,1)
  cage(g,k*3.492,3.711,47.915,0xffad64,k>0?1.867:.717,1.13)
 }
 g.box(0,1.619,51.331,9.543,6.22,.411,marine)
 g.block(0,51.339,9.716,.442,5.016)
 g.push(.0,0,50.68,PI)
 for(let k of [-1,1]){
  let x=2.747*k
  g.box(x,1.074,0,2.119,2.148,.833,hull,.046)
  g.block(x,0,2.159,.881,2.268)
  switches(g,x,1.784,.457,5)
  for(let j=0;j<3;j++){
   g.box(x,.42+j*.52,.486,1.887,.512,.16,green,.029)
   g.box(x,.42+j*.52,.584,.474,.041,.099,ink)
   g.print(x+.73,.421+j*.52,.567,.208,.146,P.seal)
  }
 }
 g.box(0,1.053,0,3.145,2.103,.781,tin,.042)
 g.box(0,1.37,.403,2.746,1.12,.107,ink,.036)
 g.block(.0,.0,3.249,.92,2.144)
 g.print(.0,1.351,.46,1.342,.436,P.returnLine,X,Y,.478)
 for(let i=0;i<5;i++){
  let x=(i-2)*.467
  g.push(x,1.803,.511,0,half)
  g.cyl(0,.0,0,.103,.176,contact,18,.008)
  g.cyl(.0,.089,0,.064,.011,ink,19)
  g.pop()
  bulb(g,x,1.005,.49,.037,i===3?0xff3604:0xe3ffbd,i===3?4.937:.481)
  g.tube([[x,1.889,.427],[x+.037,2.314,.46],[x+.46,2.821,.316],[x-.47,3.33,.116],[x-.47,4.615,.531]],.037,i===2?creamCord:rubber,7)
 }
 g.item('handle',0,1.433,.499,.592,2.133)
 strip(g,0,2.391,.687,2.13,0,0xffe0ac,1.618)
 g.pop()
 g.push(-4.163,0,48.023,half)
 desk(g,0,.779,0,2.598,.933,walnut)
 deskLamp(g,.724,.788,-.122,-.72,true)
 book(g,-.368,.78,.217,.28,.031,.347,gauze,.031,true)
 g.item('checklist',-.351,.859,.239,.261,2.179)
 g.push(.178,.817,.158,.251,0,0,1.214)
 receiver(g)
 g.pop()
 g.item('tail',.271,.97,.19,.223,1.993)
 g.pop()
 shipLocker(g,4.279,0,48.141,-half,6,-1,'',green)
 g.item('clink',4.011,1.033,47.794,.247,1.795)
 g.push(2.992,.0,45.244,-.517)
 g.box(0,.864,.0,.694,1.728,.461,hull,.027)
 g.block(.0,.0,.731,.499,1.811)
 snare(g,.0,1.277,.248,0,'bell')
 g.pop()
 g.pin('runner',1.73,1.423,39.641)
 g.pin('between',-1.693,1.111,42.719)
 g.pin('outside',-3.961,1.783,38.03)
}
export function gallery(g){
 bed(g);beyond(g);glazing(g);middle(g);raceway(g)
 g.box(0,-2.974,25.231,8.198,.408,52.,slate)
 g.light(.0,-1.109,37.117,0x54cbfd,2.781,.597)
 g.light(.0,-1.636,17.133,0x46add6,3.331,.667)
}
