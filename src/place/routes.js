import {rainBeads} from './finishing.ts'
import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from './stage.ts'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from './fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from './objects.js'
import {P} from './type.ts'
import {boarding,quay,panelFloor} from './surfaces.ts'
export const cement=M(9,0xabaeac,3.4,.72),pool=M(0,0x3b6a78,2.42,.241,.51,0,6)
export const faded=M(2,[1.368,.914,.363],1.33,.408,.241),rope=M(17,[1.1,.89,.63],.09,.85),pedal=M(7,[.842,1.017,1.067],1.184,.384,.433),cat=M(22,[1.45,1.58,1.62],1.804,.48,.51)
export const yellow=M(2,[1.52,1.143,.462],.66,.33,.21,.046)
export function edge(g,x,y,z,w,a=0,m=yellow){
 g.push(x,y,z,a)
 g.box(0,-.036,0,w,.083,.098,m,.012,2)
 g.box(0,-.015,-.042,w-.049,.034,.024,gun,.005)
 for(let s of [-1,1]){
  g.box(s*w*.42,-.019,0,.041,.069,.101,brass)
  g.box(s*w*.39,-.034,.001,.073,.085,.104,ink,.008)
  g.cyl(s*w*.391,.009,0,.011,.0055,zinc,6,.001)
 }
 g.pop()
}
export function warn(g,x,y,z,w,a=0,face='front'){
 g.push(x,y,z,a)
 if(face==='front')g.print(0,0,0,w,.126,P.stripe)
 else g.print(0,0,0,w,.145,P.stripe,X,back)
 g.pop()
}
export function arrow(g,x,y,z,a=0,w=.72,id=P.towards){
 g.push(x,y+.012,z,a)
 g.print(0,0,0,w,w,id,X,back,.25)
 g.pop()
}
export function rails(g,x,y,z,w,angle=0,height=1.01,style='rail',m=faded){
 g.push(x,y,z,angle)
 let n=ceil(w/2.327)
 for(let i=0;i<=n;i++){
  let a=w*(i/n-.5)
  g.push(a,.0,0).detail(19)
  g.box(0,.021,0,.146,.047,.176,gun,.012)
  g.cyl(0,.066,0,.052,.061,gun,18,.007)
  g.ring(0,.094,0,.046,.006,brass,20,6)
  for(const sign of [-1,1])g.cyl(.051*sign,.049,.062*sign,.01,.018,zinc,6)
  g.cyl(0,height*.5,0,.033,height,m,18,.009)
  for(const [p,r] of [[.536,.026],[.972,.041]]){
   g.push(0,p*height,0,0,0,half)
   g.cyl(0,0,0,r,.106,p>.7?m:zinc,18,.006)
   for(const side of [-1,1])g.cyl(0,.049*side,0,r+.001,.008,hull,18,.003)
   if(p>.7&&(i===0||i===n)){
    const sign=i===0?1:-1
    g.cyl(0,.052*sign,0,r*.93,.012,gun,18,.003)
    g.ball(0,.058*sign,0,r*.849,.012,r*.849,m,18,6)
   }
   g.pop()
  }
  g.pop()
 }
 for(let r of [.536,.972])g.rod([-w*.5-.018,r*height,0],[w*.5+.018,r*height,0],r>.8?.036:.02,m,18)
 if(g.id==='harbor'||g.id==='post'||g.id==='school'||g.id==='pier')rainBeads(g,w,.972*height,.036,Math.floor(161*x+11*z))
 if(style==='vault'){
  for(let i=-1;i<=1;i++){
   let s=i*.421
   g.rod([s-.12,height*.971,0],[s+.12,height*.971,0],.0382,cream,12)
  }
  warn(g,0,height*.51,.044,min(w*.66,1.12))
  g.box(0,height*.51,.026,min(w*.66,1.12),.131,.023,fuse,.003)
 }
 if(style)g.block(0,0,w+.031,.092,height+.03,0,style)
 g.pop()
}
export function deck(g,x,y,z,w,d,{m=pedal,tag='wet',edgePaint=0,support=0,thick=.226,throat=false,curb=true,surface=/** @type {'wood'|'quay'|'plate'|null} */(null)}={}){
 g.push(x,y,z)
 g.floor(0,0,w,d,0,tag)
 if(surface==='wood')boarding(g,w,d,1729)
 else if(surface==='quay')quay(g,w,d,m)
 else if(surface==='plate')panelFloor(g,w,d,m)
 else g.plane(0,0,0,w,d,m,X,back)
 if(surface==='plate'){
  g.tier(1,h=>h.box(0,-thick*.5-.024,0,w,thick,d,hull,.017))
  for(let j=-1;j<2;j++){
   g.box(w*.449*j,-.097,0,.039,.142,d-.037,gun,.006)
   g.box(w*.449*j,-.154,0,.121,.018,d-.037,rust,.004)
  }
 }else g.box(0,-thick*.5-(surface?.024:.008),0,w,thick,d,hull,surface?.017:.009)
 g.block(0,0,w,d,thick-.002,-thick,'climb')
 for(let k of [-1,1]){
  let dx=k*(w/2-.063)
  g.box(dx,-.117,0,.116,.207,d+.021,zinc,.009)
  if(curb)g.box(dx,.002,0,.071,.008,d-.014,rail,.002)
  g.box(0,-.084,d/2*k,w,.166,.042,fuse,.006)
  if(support){
   g.push().detail(9)
   for(let s of [-1,1]){
    let a=s*(d/2-.197)
    g.box(dx,-support/2-.13,a,.153,support,.146,green)
    g.box(dx,-.231,a,.248,.26,.267,hull)
   }
   g.beam([dx,-.31,d*.5-.22],[dx,-support,-d*.5+.18],.105,.113,hull)
   g.pop()
  }
 }
 if(edgePaint&1)edge(g,0,0,d*.5,w)
 if(edgePaint&2)edge(g,0,0,-d*.5,w)
 if(edgePaint&4)edge(g,w*.5-.05,0,0,d,half)
 if(edgePaint&8)edge(g,-w*.5+.05,0,0,d,-half)
 if(throat)warn(g,0,-.097,d/2+.033,w*.85)
 g.pop()
}
export function shutter(g,x,y,z,w,h=2.758,gap=1.139,angle=0){
 g.push(x,y,z,angle)
 let n=ceil((h-gap)/.138)
 g.box(0,(h+gap)/2,0,w,h-gap,.12,marine)
 for(let j=0;j<n;j++)g.box(0,gap+(h-gap)*j/n,.053,w,.038,.076,hull,.004)
 g.box(0,gap+.045,0,w,.105,.271,gun)
 for(let s of [-1,1]){
  g.box(s*w*.5,h*.5,0,.121,h,.224,fuse)
  g.block(s*w*.5,0,.136,.24,h+.02)
 }
 g.block(0,0,w,.29,h-gap,gap,'traverse')
 warn(g,0,gap+.046,.137,w)
 g.push(0,gap+.464,.112)
 marking(g,.753,.371,P.crossing,zinc)
 g.pop()
 g.print(0,gap+.202,.143,.228,.228,P.drop,X,Y,.52)
 for(let i of [-1,1]){
  bulb(g,i*(w*.5-.26),gap+.192,.108,.047,0xff6237,4)
  g.light(i*(w*.5-.26),gap+.222,.256,0xff7743,.331,.082)
 }
 g.pop()
}
// Phone in a red enamel weatherproof box. The handset has a physical shelf to land on.
export function toll(g,x,y,z,angle=0,label=P.phone,id='phone',openSides=false){
 g.push(x,y,z,angle)
 let m=M(2,[1.36,.303,.257],.683,.32,.31)
 g.box(0,.543,0,.604,1.086,.46,green,.024)
 g.box(0,.439,.239,.517,.634,.038,zinc,.013)
 g.box(0,.403,.26,.44,.512,.018,hull)
 g.box(0,.71,.267,.271,.019,.086,gun)
 g.box(0,1.303,-.218,.691,1.021,.104,m,.022)
 for(let k of [-1,1]){
  if(openSides){
   // At a landing the player arrives across the face of the cabinet. Keep
   // the rain hood, but cut back both cheeks below its folded steel stays.
   g.box(.315*k,1.409,-.095,.055,.932,.293,m,.011)
   g.box(.315*k,1.774,.182,.055,.151,.267,m,.011)
   g.beam([.315*k,1.583,.039],[.315*k,1.755,.287],.041,.043,m,.007)
   g.box(.315*k,1.321,.053,.062,.617,.026,m,.009)
   for(let h of [1.084,1.456])bolt(g,.315*k,h,.066,.011,gun)
  }else g.box(.315*k,1.409,.037,.055,.932,.557,m,.011)
  for(let d of [.21,.63])bolt(g,.224*k,d,.281,.016,gun)
 }
 g.box(0,.978,.019,.733,.091,.634,cream,.013)
 g.box(0,1.887,.019,.733,.091,.616,m,.013)
 g.push(0,1.953,.017)
 g.cyl(0,.105,0,.088,.197,lamp(0xff4014,3.486),20,.014);g.cyl(0,0,0,.102,.077,gun,20)
 g.glow(0,.166,.047,0xff3e13,.691,.771);g.light(.018,.201,.129,0xff5331,.671,.131)
 g.pop()
 if(openSides){
  // A separate enamel plate sits proud of the back. The diagonal stays
  // must not cut through its lettering on the approaches from either side.
  g.box(0,1.521,.091,.57,.245,.023,m,.009)
  for(let k of [-1,1]){
   g.box(.264*k,1.521,-.047,.028,.085,.27,gun,.006)
   bolt(g,.264*k,1.521,.102,.011,zinc)
  }
  g.print(0,1.521,.105,.489,.207,label,X,Y,.33)
 }else g.print(0,1.679,-.159,.531,.221,label,X,Y,.67)
 g.box(0,1.815,.213,.409,.04,.034,lamp(0xffe2ad,4))
 g.light(0,1.75,.2,0xffd49d,.228,[.123,.028,.025])
 g.push(0,1.028,.069,-.111)
 phone(g,true,false)
 g.pop()
 g.item(id,0,1.205,.136,.303,2.142)
 g.block(0,.028,.718,.586,1.961)
 g.pop()
}
export function drum(g,x,y,z,m=marine,n=.299,height=.863,tilt=0){
 g.push(x,y,z,0,0,tilt).detail(16)
 g.cyl(0,height/2,0,n,height,m,24,.016)
 for(let q of [.024,.318,.672,.99])g.cyl(0,height*q,0,n+.009,.032,q>.71||q<.1?zinc:m,20,.004,0)
 g.cyl(.13,height+.016,.03,.044,.029,brass,12,.004)
 g.pop()
}
export function ropeDrop(g,x,y,z,L,sag=.136,n=1){
 let R=rand(981+n+floorAbs(z*17))
 for(let i=0;i<n;i++){
  let depth=y-L,px=x+R(-sag,sag),pz=z+R(-sag,sag)
  g.tube([[x+.031*i,y,z],[x+.019*i,y-.398*L,z+.04],[px,depth+.271*L,pz],[px-.033,depth,pz+.093]],R(.011,.019),i%3===0?rope:ink,5)
 }
}
const floorAbs=x=>Math.floor(abs(x))
export function festoon(g,a,b,slack=.81,n=3,lamps=0){
 let line=[]
 let steps=24
 for(let i=0;i<=steps;i++){
  let t=i/steps,v=blend(a,b,t);v[1]-=slack*4*t*(1-t);line.push(v)
 }
 for(let i=0;i<n;i++)g.tube(line.map(v=>[v[0]+.036*i,v[1]-.031*i,v[2]+i*.032]),.015,i===1?gun:ink,6)
 if(lamps)for(let i=0;i<=lamps;i++){
  let [x,y,z]=line[Math.round(steps*(i+.5)/(lamps+1))]
  g.box(x,y-.064,z,.074,.163,.072,ink)
  g.ball(x,y-.191,z,.057,.096,.058,lamp(0xffb357,2.391),8,5)
  g.glow(x,y-.206,z,0xffb25a,.342,.3)
 }
}
export function routeSign(g,x,y,z,text=P.shaft,w=1.51,angle=0){
 g.push(x,y,z,angle);marking(g,w,w*.384,text,hull);g.pop()
}
