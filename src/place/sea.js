import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.js'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.js'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.js'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.js'
import {night} from './night.js'

const metal=M(4,0x9b836b,1.553,.482,.33)
const lead=M(3,0x5a746b,1.029,.414,.617)
const sand=M(9,0x78715e,4.121,.54,.03)
const rusted=M(5,0x736857,1.072,.4,.338)
const organic=M(8,0x797365,.779,.572,.077)
const algae=M(17,[.409,.39,.17],.369,.63)
const cable=M(8,0x313837,.486,.531,.16)
// Duplicate only the set dressing of the booth, with a true opening in its pressure
// wall for the reverse angle. Both sides of the porthole line up exactly.
function glassWall(g){
 const u=.5085
 // Flush plates cut to the four quadrants of a circle. The circle is NOT a decal.
 function segment(a,b){
  g.grid(19,1,.981,.353,lead,(i,j)=>{
   let x=a+(b-a)*i,k=.463*(1-j)+u/max(abs(sin(x)),abs(cos(x)))*j
   return [sin(x)*k,cos(x)*k,0,0,0,1]
  })
 }
 for(let j=0;j<4;j++)segment((j-.5)*half,(j+.5)*half)
 g.plane(0,(-1.696-u)/2,0,2*u,1.696-u,metal)
 g.plane(0,(1.336+u)/2,0,2*u,1.336-u,metal)
 let a=-1.38,b=5.49
 g.plane((a-u)/2,-.18,0,-u-a,3.031,green)
 g.plane((b+u)/2,-.18,0,b-u,3.031,green)
 g.push().detail(32)
 for(let n of [-1,1]){
  g.push(0,0,0,n===-1?0:PI,half)
  g.lathe(0,0,0,[[.457,-.011],[.456,.169],[.481,.174],[.563,.157],[.565,.102],[.622,.087],[.713,.047],[.718,-.022]],n===-1?gun:lead,64)
  for(let [y,r,d,m] of [[.166,.491,.013,brass],[.174,.462,.006,ink],[.163,.555,.013,lead],[.089,.599,.017,zinc],[.059,.709,.017,metal]])g.ring(0,y,0,r,d,m,64,8)
  for(let j=0;j<18;j++){
   let a=j*TAU/18+.03
   g.push(.654*sin(a),.059,.654*cos(a),a)
   g.cyl(0,.017,0,.042,.033,zinc,13,.004)
   g.cyl(0,.044,0,.029,.034,j%5===3?rust:gun,6)
   g.pop()
  }
  g.pop()
 }
 g.pop()
}
function anchor(g,x,y,z,scale){
 g.push(x,y,z,.11,0,.041,scale).detail(6)
 g.cyl(0,-.029,0,.833,21.52,metal,24)
 for(let j=-2;j<=2;j++){
  g.cyl(0,3.501*j,0,1.126,.265,lead,22,.041)
  g.cyl(0,3.501*j+.46,0,.852,.123,rust,22)
 }
 g.pop()
}
function service(g){
 const rnd=g.rng
 g.push().detail(11)
 for(let n of [-1,1]){
  g.box(0,n<0?-2.78:2.43,-.151,18.21,2.216,.292,lead)
  g.box(n<0?-5.185:7.554,-.155,-.216,7.194,3.389,.324,lead)
  for(let j=-4;j<5;j++){
   let x=j*2.228-1.113
   g.box(x,-.183,-.155,.187,8.695,.418,metal)
   g.box(x,-.18,-.427,.316,8.692,.163,lead,.017)
   for(let k=-7;k<6;k++)g.box(x,k*.56,-.521,.079,.079,.034,metal)
  }
 }
 g.pop()
 g.push(-.08,-1.689,-1.126).detail(12)
 for(let j=-3;j<=3;j++){
  let x=1.647*j
  g.box(x,-.05,0,1.641,.126,1.959,lead)
  g.plane(x,.015,0,1.587,1.864,M(7,0xaeb9ab,1.9,.43,.3),X,back)
  g.box(x,.0,-1.016,1.647,.174,.144,metal)
  for(let n of [-1,1])g.box(x,.022,n*.901,1.644,.009,.054,rust)
  g.beam([x,-.149,-.889],[x,-1.317,.962],.164,.18,metal)
  g.box(x,-.105,.06,.16,.219,2.333,lead)
  g.cyl(x-.824,.429,-1.003,.043,1.115,rusted,13)
  if(j!==1&&j!==0)for(let y of [.48,.951])g.rod([x-.824,y,-1],[x+.824,y,-1],.042,rusted,12)
  for(let k=0;k<14;k++){
   let z=rnd(-.751,.957),X=x+rnd(-.766,.76)
   g.push(X,.027,z,rnd(0,TAU),0,rnd(-.33,.33)).ball(0,0,0,rnd(.012,.049),rnd(.013,.052),rnd(.023,.083),organic,7,3).pop()
  }
 }
 g.pop()
 g.push(0,0,0,PI).detail(19)
 for(let i=0;i<3;i++){
  let x=-1.588+.201*i
  pipe(g,x,.101,.218,8.01,.065,metal,5)
  g.tube([[x-.016,1.356,.316],[x-.016,.972,.41],[x-.026,.412,.46],[x-.217,.004,.551],[x-.779,-.503,.58]],.032,cable,8)
 }
 for(let u of [.286,.426]){
  g.tube([[1.02,.698,u],[1.041,.23,u],[.999,-.494,u],[.89,-.79,u],[.57,-.927,u],[.268,-1.29,u],[.263,-3.1,u]],.038,cable,9)
 }
 g.push(.098,.888,.074)
 marking(g,.987,.221,P.hatch46,lead)
 g.pop()
 g.print(.059,-.828,.007,.964,.633,P.drip)
 for(let j=0;j<11;j++){
  let x=rnd(-4.6,4.6),y=rnd(-1.35,1.802)
  if(abs(x)<.876&&abs(y)<1.134)continue
  for(let k=0;k<17;k++){
   let s=rnd(.013,.078)
   g.push(x+rnd(-.148,.146),y+rnd(-.154,.155),.006,.163,half+rnd(-.183,.191),0,s)
   g.cyl(0,.07,0,.52,.673,organic,7)
   g.cyl(0,.4,0,.389,.217,k%3?rusted:ink,8)
   g.pop()
  }
 }
 g.pop()
}
export function pelagic(g){
 night(g)
 const rnd=g.rng
 // Local x points aft (+z world) and z out into the water (-x world).
 g.push(-2.591,1.695,1.38,-half)
 glassWall(g);g.push(0,0,0,PI);service(g);g.pop()
 g.light(.388,.344,-.55,0xf1b878,.724,[.538,.088,.1],.614)
 g.light(1.387,3.32,1.93,0x64bfff,4.733,[.396,.221,.459])
 g.light(-2.751,.957,1.121,0x79e6ef,1.426,[.61,.31,.05])
 g.push().detail(3)
 for(let j=0;j<7;j++)anchor(g,rnd(-17,16),.361,rnd(6.3,22),rnd(.44,1.15))
 g.box(0,8.81,0,26,.366,7.673,metal)
 g.plane(0,-6.672,10,47,34,sand,X,back)
 g.plane(0,12.871,9.649,52,35,lamp(0x68cbd9,.49),X,Z)
 g.plane(0,0,22,52,35,lamp(0x2a6363,.37),X,Y)
 for(let n of [-1,1])g.plane(21*n,0,10,28,38,lamp(0x386363,.327),Z,Y)
 for(let j=0;j<91;j++){
  let x=rnd(-12,12),z=rnd(1.161,16.72)
  g.push(x,-6.697,z,rnd(-1.61,1.67),rnd(-.126,.189),rnd(-.387,.286),rnd(.486,2.39))
  g.ball(0,0,0,.68,.63,.701,organic,11,6)
  if(j%4===1){
   for(let k=0;k<14;k++){
    let v=rnd(.643,1.81)
    g.push(rnd(-.497,.467),.0,rnd(-.437,.458),rnd(0,TAU),rnd(-.293,.231),rnd(-.383,.183))
    g.tube([[0,0,0],[0,.46,.01],[.051,.86,.016],[.097,v,.102]],rnd(.011,.037),algae,5)
    g.pop()
   }
  }
  g.pop()
 }
 g.pop().pop()
}
