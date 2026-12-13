import {M,decal,solid,lamp,trace,tint} from '../graphics/mesh.ts'
import {PI,TAU,sin,cos,half,max,min,ceil,abs,atan2,hypot,rand,add,mul,mad,cross,norm,sub,blend,X,Y,Z} from '../core/math.ts'
import {ink,rubber,gun,brass,chrome,fuse,rust,zinc,copper,coal,red,cream,ivory,fire,chalk,enamel,wood,bark,walnut,green,marine,hull,rail,paper,cloth,blue,bakelite,ochre,tide,glass} from '../place/stage.ts'
import {bolt,archPath,panel,bulb,dial,threshold,porthole,pipe,valve,bundle,electricBox,strip,marking,poster,back,left} from '../place/fittings.js'
import {phone,desk,deskLamp,book,cassette,mug,rack,chair,photo} from '../place/objects.js'
import {P} from '../place/type.ts'
import {dir,pt,pose,mat4,mat,mix,smooth,clamp} from '../core/math.ts'
// A puppet theatre made from dowels and felt. Units in metres. The mouths
// have no motors. A single rod below the desk controls the telephone.
export const thread=M(17,0x655548,.041,.899)
export const indigo=M(17,[.223,.305,.42],.098,.917)
export const scarf=M(17,[1.135,.296,.191],.092,.836)
export const goldPaint=M(17,[1.143,.795,.21],.104,.82)
export const whiteFelt=M(17,[1.119,1.101,1.087],.131,.837)
export const bleached=M(13,[1.282,1.378,1.352],.781,.634)
export const redPaint=M(2,[1.241,.301,.167],1.283,.33,.061)
export const bluePaint=M(1,0x215871,.253,.498,.023)
export const charcoal=M(17,0x312727,.126,.782)
export const almond=M(18,[1.15,1.044,.932],.363,.72)
const skin=M(13,[1.224,1.319,1.452],.719,.577)
const hair=M(14,[.391,.433,.519],.344,.432,.031)
const lips=M(1,0x352621,.126,.542)
const rouge=M(17,0xd76649,.127,.697)
const dark=M(1,0x1a171b,.137,.192)
const feltRed=M(17,0xc92c1c,.095,.961)
const boots=M(1,0x563131,.131,.219)
const seams=M(17,0xd7c4a6,.072,.779)
const beak=M(13,[1.28,1.347,.41],.757,.439)
const jade=M(17,0x5da19a,.157,.909)
function bow(g,x,y,z,a,m=scarf,L=.038){
 g.push(x,y,z,a)
 for(let k of [-1,1]){
  g.push(k*.781*L,0,0,k*.25,-.1,k*.24)
  g.ball(0,0,0,L,L*.567,L*.28,m,14,6)
  g.pop()
  g.push(k*.674*L,-.96*L,-.011,.0,.0,.38*k)
  g.ball(.0,.0,.0,L*.338,L*1.271,L*.124,m,9,6)
  g.pop()
 }
 g.ball(0,0,.0031,.438*L,.499*L,.386*L,m,12,7)
 g.pop()
}
function hairPin(g,k){
 g.push(.084*k,-.008,.0,k*1.01,-.294,0)
 g.ball(.005*k,-.037,-.029,.043,.043,.034,hair,18)
 g.ball(.002*k,-.077,-.025,.029,.043,.026,charcoal,14)
 g.cyl(.0,-.105,-.019,.023,.008,scarf,12)
 bow(g,.0,-.021,.009,-k*.417,scarf,.0254)
 g.pop()
}
function kidFace(g){
 g.ball(0,.0,.0,.091,.096,.087,skin,48,26)
 for(let k of [-1,1]){
  g.ball(k*.085,-.009,.006,.014,.022,.017,skin,18)
  let px=.035*k
  g.ball(px,-.009,.0804,.007,.012,.0043,dark,19,11)
  g.ball(px+.0019,-.0044,.0843,.00173,.00191,.0007,whiteFelt,9,6)
  g.tube([[px-.009,.013,.082],[px,.016,.0822],[px+.011,.014,.079]],.0019,hair,6)
  g.push(k*.052,-.0277,.067,.604*k,.304,.16*k)
  g.ball(0,0,0,.0143,.00974,.0018,rouge,16)
  g.pop()
 }
 g.ball(0,-.017,.085,.0058,.0057,.0066,skin,18)
 let arc=[]
 for(let j=-4;j<=4;j++)arc.push([j*.0032,-.038+j*j*.00031,.0801+j*j*.000067])
 g.tube(arc,.00152,lips,8)
 // Hair is a carved cap with an uneven fringe. The cut surface ends
 // behind the eyes, and drapes lower around the ears and back.
 g.grid(66,10,.599,.21,hair,(u,v)=>{
  let a=u*TAU,r=cos(a),cut=.259-.861*smooth(.84,.321,r)
  let low=cut-.091*sin(a*6.4+.381)-.028*sin(14*a)
  let y=mix(low,half,v),i=sin(a)*cos(y),j=sin(y),k=r*cos(y)
  return [.097*i,.101*j+.003,.091*k-.003,i,j,k]
 })
 g.ball(0,.001,-.041,.095,.101,.069,hair,34,17)
 for(let j=-3;j<=3;j++){
  let h=.196*j,x=.082*sin(h*1.42)
  g.push(x,.054-.015*abs(j/3),.069*cos(h*1.36),1.498*h,-.364,h*.584-.196)
  g.ball(.0,.0,.0,.0195,.036+.0036*sin(j*4.77),.0148,hair,16,9)
  g.pop()
 }
 for(let k of [-1,1]){
  g.push(.076*k,.009,.021,k*.413,0,k*.169)
  g.ball(0,0,0,.021,.054,.037,hair,19)
  g.pop()
  hairPin(g,k)
 }
 g.cyl(.0,.096,-.024,.005,.016,brass,11)
}
function kidDress(g,seated=false){
 g.cyl(0,.11,.0,.022,.071,skin,18)
 g.push(0,.0,.0,0,0,0,[1,.97,.716])
 g.lathe(0,0,0,[[.036,-.012],[.069,.024],[.063,.106],[.041,.119],[.015,.115]],indigo,33)
 g.ring(0,.043,0,.061,.0027,whiteFelt,29,7)
 g.ring(0,.049,0,.0615,.0016,scarf,27,6)
 for(let j of [-1,1]){
  g.push(j*.031,.097,.041,.317*j,.138,.741*j)
  g.ball(.0,.0,.0,.029,.046,.013,whiteFelt,13,7)
  g.pop()
 }
 if(seated){
  g.push(0,.02,.038,.0,.166,0)
  g.ball(0,-.006,0,.086,.028,.128,indigo,43,11)
  for(let k=0;k<2;k++){
   g.push(.0,-.014,.019,0,0,0,[1,.92,1.47])
   g.ring(.0,.0021*k,.0078,.077-.0041*k,.0019,whiteFelt,67,8)
   g.pop()
  }
  g.pop()
 }else{
 g.grid(70,8,.552,.081,indigo,(u,v)=>{
  let a=TAU*u
  let r=.092-.029*v+.003*cos(18*a)+.0014*sin(a*9)
  return [r*sin(a),-.025+.07*v,r*cos(a),sin(a),.327,cos(a)]
 })
 for(let j of [0,1])g.ring(.0,-.01531+.006*j,.0,.094-.002*j,.0021,whiteFelt,61,6)
 }
 g.pop()
 bow(g,.0,.082,.046,.0,scarf,.011)
 for(let j of [0,1,2])g.ball(.0,.034+j*.014,.051,.0026,.0024,.0018,brass,10,5)
}
function upperLeg(g){
 g.cyl(.0,-.023,.0,.016,.073,skin,16,.005)
 g.cyl(.0,-.039,.0,.0166,.043,whiteFelt,16,.003)
 g.ball(.0,-.057,.0,.016,.015,.016,skin,14)
}
function boot(g){
 g.cyl(.0,-.033,.0,.014,.072,whiteFelt,18,.004)
 g.ring(.0,-.007,.0,.0141,.0017,indigo,19)
 g.ball(.0,-.085,.009,.023,.019,.039,boots,22,9)
 g.ball(.0,-.095,.009,.023,.008,.039,coal,22,7)
 g.cyl(.0,-.065,0,.016,.006,boots,18,.001)
 g.box(.0,-.061,.017,.019,.008,.002,brass,.001)
}
function upperArm(g){
 g.cyl(.0,-.027,.0,.012,.069,skin,14,.003)
 g.lathe(0,0,0,[[.019,-.051],[.022,-.048],[.02,.007],[.013,.014],[.0,.018]],indigo,18)
 g.cyl(0,-.042,.0,.022,.003,whiteFelt,18)
 g.ball(0,-.061,.0,.012,.012,.012,skin,14)
}
function wrist(g){
 g.cyl(.0,-.023,.0,.011,.046,skin,12,.003)
 g.ball(.0,-.054,.0,.014,.018,.014,skin,16,8)
 g.ball(.0,-.048,.012,.006,.009,.008,skin,11,6)
}

function beading(g,a,b,n,r,m){
 for(let i=0;i<n;i++)g.rod(blend(a,b,(i+.123)/n),blend(a,b,(i+.713)/n),r,m,5)
}
// Cap made from two repurposed uniform cuffs, felt and a brass star.
function peaked(g){
 g.push(.0,.089,-.009,.0,-.108,-.121)
 g.cyl(0,.017,.0,.121,.049,indigo,55,.006)
 g.push(0,.059,.008,.0,-.109,.0,[1,.84,1.08])
 g.lathe(0,.0,.0,[[.11,-.037],[.147,-.005],[.155,.015],[.148,.031],[.121,.044],[.081,.052],[0,.059]],indigo,75)
 g.ring(0,.015,.0,.154,.0028,goldPaint,78,7)
 g.pop()
 g.ring(0,.009,.0,.121,.0058,goldPaint,60,7)
 g.ring(0,.031,.0,.121,.0036,seams,60,7)
 for(let k of [-1,1]){
  g.push(.103*k,.018,.067,.91*k)
  g.ball(0,0,0,.018,.018,.007,brass,21)
  g.print(.0,.0,.0071,.024,.024,P.sunThread)
  g.pop()
 }
 g.push(0,.0,.09,0,.059)
 g.ball(.0,-.008,.024,.113,.009,.091,charcoal,31)
 g.ball(.0,-.013,.025,.112,.005,.09,goldPaint,31)
 g.pop()
 g.push(.0,.064,.173,.0,-.197)
 g.ball(.0,.0,.0,.042,.041,.007,indigo,25)
 g.print(.0,.0,.0072,.079,.079,P.sunThread)
 g.pop().pop()
}
function gullHead(g){
 g.ball(0,.001,.0,.126,.132,.135,whiteFelt,43,22)
 g.ball(0,-.092,-.012,.12,.116,.108,whiteFelt,37,18)
 for(let k of [-1,1]){
  g.push(.084*k,-.009,.0966,k*.771)
  g.ball(0,0,0,.021,.021,.008,indigo,24)
  g.ball(0,0,.004,.017,.017,.006,dark,19)
  g.ball(.0051,.008,.009,.003,.0037,.0009,whiteFelt,11)
  g.pop()
 }
 g.push(0,-.049,.136,0,.052)
 g.tube([[0,0,-.064,.027],[0,.003,-.027,.043],[0,.002,.014,.034],[0,-.003,.059,.028],[0,-.008,.093,.018],[0,-.018,.117,.011],[0,-.027,.121,.002]],.04,beak,21)
 g.tube([[0,-.019,-.031,.026],[0,-.016,.011,.026],[0,-.013,.04,.023],[0,-.017,.086,.015],[0,-.024,.112,.006]],.028,goldPaint,24)
 for(let k of [-1,1]){
  g.tube([[.043*k,-.008,-.027],[.035*k,-.009,.012],[.028*k,-.011,.057],[.017*k,-.017,.09],[.0,-.024,.118]],.0017,bark,9)
 }
 g.pop()
 peaked(g)
}
function gullBody(g){
 g.push(0,0,0,-.444,.053)
 g.ball(.0,-.013,-.017,.191,.209,.226,whiteFelt,40,21)
 g.ball(.0,.121,.042,.141,.151,.132,whiteFelt,35)
 for(let j=-2;j<=2;j++){
  g.push(.049*j,-.041,-.207,-j*.139,.203)
  g.ball(.0,.0,.0,.049,.032,.164,whiteFelt,21)
  g.ball(.0,.005,-.119,.039,.024,.057,indigo)
  g.pop()
 }
 g.push(-.023,.125,.099,0,-.284,-.213)
 g.ring(.0,.014,.0,.144,.043,scarf,42,14)
 g.ring(.0,.046,.0,.127,.023,scarf,46,12)
 g.ring(.0,.029,.0,.147,.003,rouge,47)
 g.ball(.135,.039,.016,.061,.044,.054,scarf,18)
 g.pop()
 g.pop()
}
function longScarf(g){
 for(let k of [-1,1]){
  let a=.286*k-.201
  g.push(0,0,0,.03*k,.0,a)
  g.grid(22,13,.229,.19,scarf,(u,v)=>{
   let t=-v*TAU,w=sin(PI*(.04+.943*u)),h=.051*w
   let y=.034*sin(5.28*u+k*1.33)*sin(PI*u)
   return [.246*u,y+h*cos(t),w*.015*sin(t),0,.3*cos(t),sin(t)]
  })
  g.pop()
 }
}
function cuff(g,k){
 let path=[]
 function axis(u){
  return [.69*k*u,.052+.17*sin(u*PI*.972)-.071*u,.051+.207*u+.012*sin(u*TAU)]
 }
 g.grid(58,28,.791,.697,whiteFelt,(a,b)=>{
  let u=k>0?a:1-a,p=axis(u),d=norm(sub(axis(u+.0001),p)),up=norm(cross(Z,mul(d,k)))
  let v=TAU*b,R=sin(PI*(.19+.79*u))**.526,w=.079*R,breadth=.176*R
  let q=mad(mad(p,up,w*cos(v)),Z,breadth*sin(v))
  return [...q,...mad(mul(up,cos(v)),Z,.45*sin(v))]
 })
 for(let j=0;j<8;j++){
  let f=.196+j*.101,p=axis(f)
  g.push(p[0],p[1]-.03,p[2]+.065,0,.26,-k*(.483+.459*f))
  let l=1-.47*f
  g.ball(k*.041,-.012,.0,.154*l,.071*l,.088*l,whiteFelt,18,9)
  g.pop()
 }
 for(let i=0;i<=24;i++){
  let f=.034+.887*i/24,p=axis(f)
  path.push([p[0],p[1]+.074*sin(PI*(.19+.79*f))**.57,p[2]])
 }
 g.tube(path,.0028,seams,8)
}
function paperPhone(g){
 g.box(0,.008,.0,.145,.014,.148,almond,.003)
 for(let k of [-1,1])g.box(k*.054,.004,.0,.017,.011,.133,indigo,.002)
 g.lathe(.0,.012,0,[[.084,.0],[.089,.012],[.071,.082],[.052,.114],[.031,.121],[.0,.121]],bleached,33)
 g.push(0,.070,.077,.0,-.238)
 g.push(0,.0,.0,.0,half)
 g.cyl(.0,.0,.0,.054,.028,bleached,49,.004)
 g.ring(.0,.014,.0,.048,.004,beak,44)
 g.pop()
 g.print(0,0,.0146,.094,.094,P.aperture)
 g.pop()
 for(let k of [-1,1]){
  g.push(.047*k,.105,.0,.0,.0,-.187*k)
  g.box(.0,0,.0,.021,.044,.065,bleached,.004)
  for(let j of [-1,1])g.ball(0,.02,.025*j,.012,.015,.009,bleached,11,6)
  g.pop()
 }
}
function paperReceiver(g){
 g.cyl(.0,.0,.0,.015,.122,bleached,16,.002)
 for(let k of [-1,1]){
  g.push(0,.061*k,.003,.237*k,0,.0)
  g.ball(0,.0,.001,.025,.028,.021,bleached,16,10)
  g.push(0,0,.006,0,half)
  g.cyl(.0,.009,.0,.023,.029,bleached,18,.002)
  g.ring(.0,.024,.0,.023,.002,bleached,21).pop()
  g.pop()
 }
}
function birdBench(g){
 for(let k of [-1,1]){
  let x=k*.314
  g.box(x,.093,.0,.048,.176,.077,redPaint,.007)
  g.box(x,.19,-.082,.035,.288,.026,bark,.005)
  g.box(x,.008,.0,.073,.014,.137,bluePaint,.004)
 }
 for(let i=0;i<2;i++){
  g.box(.0,.154,.06-i*.103,.773,.041,.104,redPaint,.006)
  g.box(.0,.234+.062*i,-.066,.782,.055,.023,redPaint,.006)
  for(let k of [-1,1]){
   g.ball(.314*k,.234+.062*i,-.053,.007,.007,.004,brass,10)
   g.ball(.314*k,.174,.06-i*.104,.005,.002,.005,brass,10)
  }
 }
 g.box(.0,.078,-.018,.625,.029,.026,redPaint,.004)
}
function onString(g){
 g.cyl(.0,.5,.0,.00082,1,thread,5)
}
function thickString(g){
 g.cyl(.0,.5,.0,.0037,1,scarf,9)
}
export const puppetMeshes={
 kidFace,kidDress:g=>kidDress(g,false),seated:g=>kidDress(g,true),upperLeg,boot,upperArm,wrist,gullBody,gullHead,longScarf,cuffR:g=>cuff(g,1),cuffL:g=>cuff(g,-1),
 paperPhone,paperReceiver,birdBench,onString,thickString,hairBow:g=>bow(g,0,0,0,.0,scarf,.024)
}

const at=(m,a,b=0,c=0,d=0,e=1)=>pose(a,b,c,d,e,mat4.clone(m))
const zero=[0,0,0]
export function linkPart(obj,mesh,a,b,r=1) {
 const v=sub(b,a),len=hypot(...v)
 if(len>.00001)obj(mesh,pose(a,atan2(v[0],v[2]),atan2(hypot(v[0],v[2]),v[1]),0,[r,len,r]))
}
function hanger(obj,p,q,style=0,r=1){
 let b=q??[p[0],1.74,p[2]]
 linkPart(obj,style?'thickString':'onString',p,b,r)
}
export function girl(obj,d,root=mat()){
 let {p,yaw=0,roll=0,pitch=0,size=1,nod=0,turn=0,tilt=0,sit=0,swing=0,step=0,walk=0,wave=0,
   lifted=0,lines=true,handFall=0,hook=null,cord=false}=d
 let hip=at(root,p,yaw,pitch,roll,size)
 let body=at(hip,zero,sit*turn*.294,0,sin(step)*walk*.05)
 let head=at(body,[0,.207,.0],turn,nod,tilt)
 obj(sit>.64?'seated':'kidDress',body);obj('kidFace',head)
 if(lines)hanger(obj,pt(head,0,.101,-.024))
 for(let k of [-1,1]){
  let h=k*walk,front=h*sin(step),lift=max(0,h*cos(step))
  let thigh=at(hip,[.034*k,.003-.006*sit,0],0,-1.503*sit-.503*front-.204*lift,.091*k)
  obj('upperLeg',thigh)
  obj('boot',at(thigh,[0,-.057,0],.079*k,1.492*sit+.691*lift+.181*k*swing,-.067*k))
  let reach=k>0?lifted:wave
  let arm=at(body,[k*.057,.101,.0],0,.368*front-.633*sit-.34*reach,k*(.223+1.374*reach+.136*handFall))
  let fore=at(arm,[0,-.061,.0],0,-.109-.361*sit-1.561*reach,k*.081)
  obj('upperArm',arm);obj('wrist',fore)
  let hand=pt(fore,.0,-.047,.0)
  if(lines)hanger(obj,hand,hook&&k>0?pt(root,...hook):null,k>0&&cord,cord?.741:1)
 }
 return head
}
export function seabird(obj,d,root=mat()){
 let {p,yaw=0,nod=0,tilt=0,rot=-1.23,sway=0,size=1,phase=0,flap=0,roll=0,tug=0,lines=true}=d
 let b=at(root,p,yaw,0,roll,size),face=at(b,[-.046,.296,.143],rot,nod,tilt)
 obj('gullBody',b);obj('gullHead',face)
 obj('longScarf',at(b,[.095,.177,.139],-.119+.172*sin(phase),.1,.688+.191*sin(phase*.782)))
 if(lines)hanger(obj,pt(face,0,.2,-.015))
 for(let k of [-1,1]){
  let wing=at(b,[.095*k,.012,k<0?.002:-.031],-.1,-.092+sway,k*(k<0?flap:flap-.161+.314*sin(phase)-tug))
  obj(k>0?'cuffR':'cuffL',wing)
  if(lines)hanger(obj,pt(wing,.579*k,.098,.215))
 }
}
function strand(obj,a,b,slack,r,mesh='thickString'){
 let p=a
 for(let j=1;j<=12;j++){
  let t=j/12,q=blend(a,b,t)
  q[1]-=4*slack*t*(1-t);q[2]+=.241*slack*sin(t*7.13)
  linkPart(obj,mesh,p,q,r)
  p=q
 }
}
export function onBench(obj,x,y,z,spin=.0,f=0,t=0,s=.0,root=mat()){
 let m=at(root,[x,y,z],spin)
 obj('birdBench',m)
 let a=at(m,[.154,.174,.029],-.151)
 obj('paperPhone',a)
 let b=at(a,[-.154*f,.148+.073*f+.004*s,.004+.083*f],-.168*f,-.314*f,half-1.369*f-.031*s)
 obj('paperReceiver',b)
 let p=pt(a,-.075,.046,.023),q=pt(b,0,.064,.023)
 if(f>.01){
  strand(obj,p,q,.114-.014*f,.72)
  hanger(obj,pt(b,0,.072,0))
 }else strand(obj,p,q,.049,.72)
}
export function puppetShow(g,obj,opt){
 let d=opt.theatre
 if(!d||d.room&&g.id!==d.room)return
 let rig=pose(d.p||zero,d.yaw||0,0,0,d.size??1)
 if(d.kid)girl(obj,d.kid,rig)
 if(d.bird)seabird(obj,d.bird,rig)
 if(d.bench)onBench(obj,...d.bench,rig)
 if(d.line)strand(obj,...d.line)
 if(d.wire)for(let a of d.wire)hanger(obj,...a)
}
