import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.js'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.js'
import {cement,pool,yellow,faded,pedal,cat,edge,warn,arrow,rails,deck,shutter,toll,drum,ropeDrop,festoon,routeSign} from './routes.js'
import {diverMeshes} from '../cinema/bellman.js'
export const aqua=M(16,[.664,.821,.819],1.849,.326,.091),bare=M(9,[1.143,1.124,1.032],2.63,.381,.094)
export const oxide=M(4,[.831,.719,.581],.966,.464,.518),chalky=M(11,[1.281,1.231,1.087],1.87,.526,.093)
export const contact=M(1,[1.06,.77,.428],.384,.318,.776),creamCord=M(17,[.826,.701,.533],.217,.619)
export const tin=M(5,[.711,.917,.934],1.217,.379,.43),jar=M(1,0x634430,.257,.188,.42),vinyl=M(19,0x294440,.312,.276,.126)
export const cementGreen=M(10,[.267,.385,.321],1.321,.538,.246),rind=M(19,[2.58,1.317,1.017],.387,.43,.128)
export function signed(g,x,y,z,w,h,art,a=0,m=ink){
 g.push(x,y,z,a);marking(g,w,h,art,m);g.pop()
}
// Suspended porcelain light, safety cage, conduit and a switch lead.
export function cage(g,x,y,z,bulbColor=0xffbe72,power=1,n=1,rz=.0){
 g.push(x,y,z,0,0,rz,n).detail(18)
 g.cyl(0,.111,0,.121,.126,tin,16,.011)
 g.cyl(0,.026,0,.146,.042,gun,20,.01)
 g.ball(0,-.083,0,.104,.147,.105,lamp(bulbColor,power>0?4.94:.037),14,8)
 g.cyl(0,-.24,0,.066,.038,zinc,12)
 for(let i=0;i<6;i++){
  g.push(0,0,0,i*PI/3)
  g.tube([[.126,.01,0],[.127,-.157,0],[.109,-.212,0],[.046,-.247,0]],.007,tin,5)
  g.pop()
 }
 for(let u of [.072,.14])g.ring(0,-u,0,.126,.0044,tin,16,4)
 if(power>0){
  g.glow(0,-.101,.02,bulbColor,.739*n,.393)
  g.light(.0,-.194,0,bulbColor,power,.189)
 }
 g.pop()
}
export function coil(g,x,y,z,r=.341,m=ink,a=0,T=6){
 g.push(x,y,z,a).detail(17)
 g.box(0,r+.031,.071,.076,.116,.168,tin,.009)
 g.box(0,r+.047,.165,.076,.171,.038,tin,.007)
 let rr=rand(194)
 for(let i=0;i<T;i++){
  let v=rr(.927,1.063)*r
  g.push(rr(-.031,.031),r-v,.043+.023*i,.008,i*.013,rr(-.111,.173),[.753,1.12,.811])
  g.push(0,0,0,0,half).ring(0,0,0,v,.021,i===T-1&&m===ink?rubber:m,25,6)
  g.pop().pop()
 }
 g.tube([[r*.85,.046,.111],[r*.861,-r*.497,.184],[r*1.183,-r*1.387,.191],[r*1.088,-r*1.712,.19]],.021,m,8)
 g.cyl(r*1.087,-r*1.712,.19,.03,.113,contact,10,.006)
 g.cyl(r*1.087,-r*1.851,.19,.026,.054,gun,6)
 g.pop()
}
export function chain(g,x,y,z,l,rad=.024,m=oxide,a=.0){
 g.push(x,y,z,a).detail(6)
 // Oval shackle links, alternating through each other.
 let count=ceil(l/(rad*2.251))
 for(let i=0;i<count;i++){
  g.push(0,-l*i/count,0,i*half+.031*i,half,0,[.897,.903,1.439])
  g.ring(0,0,0,rad,.246*rad,m,10,4)
  g.pop()
 }
 g.pop()
}
export function wallSeam(g,x,y,z,d,h,angle=0,m=tin,k=1){
 g.push(x,y,z,angle).detail(18)
 g.box(0,h*.5,-.107,d,h,.218,m,.006)
 g.block(0,-.062,d,.216,h)
 let N=ceil(d/2.286),rng=g.rng||rand()
 for(let i=1;i<=N;i++){
  let X=-d/2+(i-.5)*d/N
  g.box(X,h*.5,.012,d/N-.019,h-.082,.024,i%2?m:green)
  g.box(X-d/N*.5,h*.5,.027,.068,h,.076,hull)
  for(let j=0;j<h-.037;j+=.789)bolt(g,X-d/N*.5,j+.127,.063,.019,j>1?gun:rust)
  g.print(X,h*.693,.0251,d/N*.758,min(2.144,h*.618),P.drip)
  if(i%5!==0)g.print(X+rng(-.192,.221),.536,.0256,d/N*.774,1.066,P.rust,[i%2?-1:1,0,0],Y)
 }
 for(let H of [.158,h-.332])g.box(.0,H,.041,d,.153,.07,h===0?gun:hull)
 g.pop()
}
export function handwheel(g,x,y,z,a=0,r=.236,m=red,bin=tin,h=1.126){
 g.push(x,y,z,a)
 g.box(0,h*.5,-.176,.132,h,.124,bin,.023)
 g.cyl(0,h-.064,-.167,.127,.217,hull,12,.014)
 g.block(.0,-.146,.258,.27,h)
 g.push(0,h,-.093,0,half)
 g.cyl(0,-.111,0,.094,.346,tin,20,.016)
 g.ring(0,.002,0,.12,.023,contact,24,7)
 g.pop();valve(g,0,h,0,r,m)
 g.pop()
}
export function switches(g,x,y,z,n=3,a=0){
 g.push(x,y,z,a).detail(18)
 let w=.316*n+.073
 panel(g,0,0,0,w,.471,.166,green)
 for(let i=0;i<n;i++){
  let v=(i-(n-1)/2)*.311
  dial(g,v,.067,.103,.104,ink,P.meter,20)
  for(let k of [-1,1]){
   let u=v+.054*k
   g.push(u,-.11,.091,0,half).cyl(0,.012,0,.044,.025,gun,12).cyl(0,.041,0,.033,.044,k>0?ink:red,12,.006).pop()
  }
  bulb(g,v,.187,.103,.013,i%3===2?0xff2321:0xc8ff9c,i%3?1.316:3.562)
 }
 g.pop()
}
export function breaker(g,x,y,z,a=0,label=P.power,id='breaker',m=tin){
 g.push(x,y,z,a).detail(30)
 panel(g,0,.0,.036,.42,.651,.178,m)
 g.box(0,.0,.14,.114,.383,.061,ink,.007)
 g.box(0,.0,.178,.028,.318,.022,rubber)
 for(let k of [-1,1]){
  g.beam([k*.054,.118,.157],[k*.054,-.153,.311],.024,.024,chrome)
  g.push(k*.054,.117,.148,0,0,half).cyl(0,0,0,.03,.051,contact,10).pop()
  bulb(g,.147*k,.217,.137,.026,k>0?0x81ef68:0xff7333,k>0?.24:3.2)
 }
 g.rod([-.129,-.152,.309],[.129,-.152,.309],.041,red,15)
 g.print(0,-.243,.127,.289,.088,label)
 if(id)g.item(id,.0,-.061,.212,.243,1.983)
 g.pop()
}
export function snare(g,x,y,z,a=0,id='bait',tag=P.wetLure){
 g.push(x,y,z,a)
 panel(g,.0,0,.051,.422,.674,.143,tin,.043)
 g.push(.0,.084,.126,0,half)
 g.cyl(.0,.0,.0,.151,.078,ink,20,.011)
 g.lathe(.0,.0,.0,[[.157,.038],[.15,.11],[.125,.146],[.089,.164],[.022,.18],[.0,.182]],red,30)
 g.cyl(.0,.181,.0,.029,.018,gun,8)
 g.pop()
 for(let i of [-1,1])bolt(g,.154*i,-.183,.124,.015,brass)
 g.print(0,-.233,.127,.241,.116,tag,X,Y,.397)
 g.push(0,-.146,.115,0,half).cyl(0,.04,0,.053,.094,gun,16).cyl(0,.094,0,.041,.042,lamp(0xff5c0c,3.167),17).pop()
 g.glow(0,-.139,.262,0xff5012,.237,.496).light(.0,-.113,.297,0xff4311,.118,.069)
 g.item(id,.0,.0,.188,.255,2.121)
 g.pop()
}
export function toolbox(g,x,y,z,a=.13,m=red,n=1){
 g.push(x,y,z,a,0,0,n).detail(26)
 g.box(0,.083,0,.484,.163,.226,m,.017)
 g.box(0,.181,0,.496,.056,.24,m,.013)
 for(let i of [-1,1]){
  g.box(i*.145,.161,.121,.047,.058,.024,tin,.003)
  g.box(i*.145,.151,.141,.041,.065,.017,gun,.004)
  g.box(i*.145,.146,.155,.021,.011,.016,contact)
  g.box(i*.246,.09,.0,.032,.171,.239,gun,.008)
 }
 g.tube([[-.092,.203,0],[-.078,.259,0],[.078,.259,0],[.096,.204,0]],.013,ink,8)
 g.print(-.053,.092,.114,.127,.071,P.seal)
 g.print(-.064,.209,.006,.307,.178,P.rust,X,back)
 g.pop()
}
export function boots(g,x,y,z,a=.27,s=1){
 g.push(x,y,z,a,0,0,s).detail(11)
 for(let i of [-1,1]){
  g.push(i*.109,.121,.037*i,i*.123)
  diverMeshes.sole(g)
  g.pop()
 }
 g.pop()
}
export function glassBottle(g,x,y,z,m=jar,k=1){
 g.push(x,y,z,0,0,0,k).detail(22)
 g.lathe(0,0,0,[[.021,.001],[.034,.004],[.038,.012],[.038,.123],[.035,.138],[.021,.149],[.015,.173],[.0,.179]],m,16)
 g.cyl(0,.181,0,.019,.032,bakelite,18,.001)
 g.cyl(0,.063,0,.0384,.058,cloth,18,0,0);g.print(0,.063,.0386,.053,.032,P.seal)
 g.pop()
}
export function gasBottle(g,x,y,z,h=1.46,r=.165,m=green,a=0){
 g.push(x,y,z,a).detail(19)
 g.lathe(0,0,0,[[r,.0],[r*1.046,.022],[r*1.043,.146],[r,.159],[r,h-.176],[r*.951,h-.114],[r*.716,h-.064],[r*.36,h-.036],[r*.313,h],[0,h]],m,24)
 g.cyl(0,h-.241,0,r+.002,.109,cream,24,0,0)
 g.cyl(0,h-.334,0,r+.003,.017,red,24,0,0)
 g.box(0,h+.046,0,.109,.093,.062,brass,.009)
 g.cyl(0,h+.11,0,.042,.052,ink,12,.007)
 g.push(.039,h+.038,0,half,half).cyl(0,.058,0,.019,.112,contact,9).pop()
 g.print(.0,h-.512,r+.002,.17,.207,P.rust)
 g.pop()
}
export function shipLocker(g,x,y,z,angle=0,n=4,opened=-1,id='',m=tin){
 let rng=rand(n*111+Math.round(x*13))
 g.push(x,y,z,angle).detail(17)
 for(let i=0;i<n;i++){
  g.push((i-(n-1)/2)*.496,0,0)
  g.box(.0,.973,.0,.491,1.841,.536,m,.012)
  g.box(.0,.951,.261,.45,1.797,.021,i===opened?cementGreen:ink)
  g.box(.0,.082,.012,.473,.164,.456,hull)
  if(i!==opened)g.print(0,.744,.273,.365,1.237,P.rust)
  if(i===opened){
   for(let v of [.484,1.414])g.box(.0,v,.351,.429,.015,.197,gun)
   g.push(.163,1.676,.297,0,.0,.043)
   g.tube([[.0,.0,0],[-.24,-.126,.062],[-.376,-.426,.126],[-.25,-.774,.083]],.024,creamCord,8)
   g.pop()
   g.push(-.209,.0,.279,-1.821)
  }else g.push(-.21,.0,.278,rng(-.068,.002))
  g.box(.212,.967,.0,.434,1.757,.031,i%4===1?green:m,.009)
  for(let j of [0,1,2,3])for(let q of [.23,1.444])g.box(.211,q+j*.041,.019,.291,.017,.015,hull,.004)
  g.box(.354,1.033,.027,.062,.121,.043,gun,.009)
  g.box(.354,1.032,.053,.024,.034,.012,ink)
  g.push(.353,1.052,.046,0,half).cyl(0,0,0,.022,.071,brass,10).pop()
  g.box(.205,1.688,.023,.228,.079,.024,zinc,.006)
  g.box(.205,1.688,.041,.199,.064,.013,paper)
  if(i===opened)g.print(.205,1.688,.049,.199,.069,P.takaCase)
  else if((i+n)%3===1)g.print(.205,1.689,.05,.107,.052,P.ledger)
  if(i%3===0)g.print(.208,.412,.018,rng(.26,.401),rng(.432,.75),P.rust)
  else if(i%5===1)g.print(.243,1.306,.017,.291,.797,P.drip)
  g.pop()
  if(i===opened&&id)g.item(id,.0,1.137,.329,.291,1.923)
  g.pop()
 }
 g.block(.0,.016,n*.497,.59,1.94)
 if(opened!==-1)g.block((opened-(n-1)/2)*.496-.235,.532,.157,.479,1.88)
 g.pop()
}
