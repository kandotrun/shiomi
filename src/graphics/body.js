// The left glove is built in wrist space. Its fingers point down the -Z axis,
// with the back of the hand facing Y. The right glove mirrors the thumb.
import {clamp,smooth,mix,min,max,abs,sin,cos,atan2,PI,TAU,half,pose,mat,mat4,sub,dist,dir,pt,blend,rand,add,norm,mad,X,Y,Z} from '../core/math.ts'
import {M,solid,tint,lamp} from './mesh.ts'
import {P} from '../place/type.ts'
import {gun,chrome,red,copper,ink,rust,zinc} from '../place/stage.ts'
const cotton=M(17,0x606667,.122,.796),latex=M(19,[3.981,2.354,1.881],.0816,.486),matte=M(17,0x282b28,.1,.608)
const seam=M(17,0x9aa2a0,.0613,.85),cuff=M(17,0x22292c,.196,.87),sleeve=M(17,0x364553,.309,.431,.037)
const stripe=M(17,[1.368,.396,.215],.109,.717),brass=M(0,[1.632,1.339,.712],.428,.295,.655)
const fast=M(19,[2.3,1.89,1.844],.176,.487)
function weave(g,path,m,n=22){
 let l=path.length-1
 g.grid(n,l,path[l][1]*TAU,abs(path[l][0]-path[0][0]),m,(u,v,i,k)=>{
  let [z,w,h,x=0,y=0]=path[k],a=sin(u*TAU),b=cos(u*TAU)
  let i0=path[max(k-1,0)],i1=path[min(k+1,l)]
  let dz=i1[0]-i0[0],dw=i1[1]-i0[1],dh=i1[2]-i0[2]
  let p=norm([a*h/w,b,-(a*a*dw*h/w+b*b*dh)/(dz||1)])
  return [x+w*a,y+h*b,z,...p]
 })
}
function finger(g,x,y,z,len,thick,angle,bend,roll=0,thumb=false){
 g.push(x,y,z,angle,bend*.21,roll)
 let count=thumb?2:3
 for(let i=0;i<count;i++){
  let w=thick*[1,.943,.889][i],h=w*.919,d=len*(thumb?[.536,.464]:[.426,.322,.252])[i]
  let f=bend*(thumb?[.262,.711]:[.078,.751,.441])[i]
  g.push(0,0,0,-angle*.062,f)
  g.ball(0,0,0,w*.969,h*.962,w*.934,cotton,13,7)
  weave(g,[[w*.069,w*.974,h*.981],[-d*.109,w,h],[-d*.526,w*1.036,h*.961],[-d,w*.918,h*.916]],cotton,14)
  g.ball(.0002,-h*.441,-d*.512,w*1.018,h*.694,d*.629,latex,13,7)
  if(i===count-1)g.ball(0,0,-d*.936,w*.936,h*.97,w*.962,latex,13,8)
  if(i!==0)g.tube([[-w*.741,h*.614,-d*.059],[0,h*.993,-d*.066],[w*.714,h*.613,-d*.151]],.0007,matte,5)
  for(let s of [-1,1])g.rod([s*w*.995,0,0],[s*w*.968,.00031,-d*.938],.000649,seam,5)
  g.push(0,0,-d)
 }
 for(let i=0;i<count;i++)g.pop().pop()
 g.pop()
}
function glove(g,grip=0){
 let amount=grip===1?-.951:grip===2?-1.29:grip===3?-.473:-.186
 // A compressed palm, the thumb pad, and the separate arches of the knuckles.
 weave(g,[[.049,.031,.022,0,-.001],[.012,.033,.026,0,-.002],[-.012,.034,.023],[-.029,.039,.025,-.001],[-.049,.044,.024,-.001],[-.068,.047,.021],[-.083,.047,.016,.001],[-.091,.04,.012,.005]],cotton)
 g.ball(.014,-.009,-.043,.033,.018,.045,latex,17)
 g.ball(-.017,-.009,-.052,.029,.016,.043,latex,16)
 g.ball(.035,-.005,-.03,.018,.019,.029,cotton,14)
 let a=grip===0?1:grip===3?.741:.179
 for(let i=0;i<4;i++){
  let x=[.034,.011,-.012,-.0337][i],y=[.003,.004,.003,-.002][i],z=[-.081,-.086,-.082,-.073][i]
  g.ball(x,y*.57,z+.005,.013,.0158,.019,cotton,12)
  let len=[.084,.092,.085,.068][i],w=[.01137,.01142,.01092,.01052][i]
  finger(g,x,y,z,len,w,[-.136,-.026,.112,.269][i]*a,amount-(grip===0?.037*i:0))
  let path=[[x*.571,.021,-.016],[x*.764,.023-abs(x)*.143,-.039],[x*.976,.021-abs(x)*.191,z+.014],[x,.014,z]]
  g.tube(path,.00129,cotton,6)
  for(let j=0;j<5;j++){
   let x1=x*.618-.0035,z1=-.033-j*.004
   g.rod([x1,.024-abs(x)*.143,z1],[x1,.024-abs(x)*.143,z1-.0017],.00046,seam,4)
  }
 }
 finger(g,.041,-.012,-.04,.068,.014,grip>0?-.598:-.988,grip>0?-.941:-.321,-1.001,true)
 g.tube([[.042,.001,-.078],[.041,.003,-.056],[.037,.011,-.036],[.032,.014,-.011],[.011,.021,.008]],.00116,seam,6)
 weave(g,[[.003,.035,.026],[.005,.035,.027],[.026,.035,.028],[.047,.036,.03]],cuff)
 for(let j=0;j<13;j++)weave(g,[[.005+j*.003,.0352+j*.000096,.0274+j*.000186],[.006+j*.003,.0361+j*.000111,.0285+j*.000173]],j>8&&j<12?stripe:matte,16)
 if(grip===2){
  g.push(0,-.037,-.107,0,half-.17)
  g.cyl(0,0,0,.024,.264,ink,24,.004)
  for(let j=0;j<7;j++)g.cyl(0,-.067-j*.005,0,.0254,.0029,fast,22,0,0)
  g.cyl(0,-.102,0,.039,.046,ink,28,.007)
  g.cyl(0,-.132,0,.0399,.016,gun,28,.003)
  g.cyl(0,-.141,0,.034,.003,lamp(0xffe5ba,2),24)
  g.pop()
 }
}
function sleeveMesh(g,watch){
 let path=[],r=rand(44)
 for(let [z,a,b=0] of [[.026,.034],[.034,.038],[.055,.039],[.061,.041],[.071,.047],[.084,.049],[.098,.058,.003],[.119,.048,-.007],[.131,.057],[.156,.064,.002],[.184,.058],[.22,.065,-.006],[.293,.072],[.329,.077],[.347,.075],[.417,.079],[.501,.086],[.568,.092],[.661,.091],[.711,.097]])path.push([z,a*(1+r(-.018,.018)),a*.955,b,0])
 weave(g,path,sleeve)
 weave(g,[[.029,.038,.039],[.036,.04,.038],[.067,.045,.043],[.075,.046,.041]],matte)
 weave(g,[[.08,.048,.048],[.088,.055,.051],[.095,.058,.055]],stripe)
 g.tube(path.slice(6).map(([z,w,h,x])=>[x-w*.734,h*.691,z]),.00254,cuff,6)
 if(!watch)return
 g.push(0,.04,.055)
 g.cyl(0,0,0,.027,.018,fast,32,.003)
 g.cyl(0,.009,0,.025,.006,chrome,32,.002)
 g.disc(0,.0124,0,.0223,M(32+P.clock,0xbbd2c0,1,.132,.271,.2,2),32,1,true)
 g.box(0,.0131,-.006,.0013,.0017,.014,ink)
 g.push(0,0,0,1.481).box(0,.0132,-.008,.0008,.0011,.019,red).pop()
 g.ring(0,.014,0,.023,.0013,brass,36)
 g.pop()
}
export const hands={
 reach:g=>glove(g,0),clamp:g=>glove(g,1),carry:g=>glove(g,2),cup:g=>glove(g,3),
 leftSleeve:g=>sleeveMesh(g,true),rightSleeve:g=>sleeveMesh(g,false)
}
// Return separately articulated forearms and hands in camera-local space.
export function arms(q,cam){
 if(!q)return []
 let result=[],{m,stride=0,run=0,flash=false,swim=0}=q
 let grip=m?.grip,mid=grip?.t??0,k=sin(PI*mid),vault=grip?.kind==='vault'
 let jump=m&&!m.grounded&&!m.grip?smooth(0,.151,m.airtime)*(.697+.303*cos(m.airtime*7.7)):0
 let slide=m?.slide?smooth(0,.156,m.slide):0
 let lean=m?.land??0
 const add=(side,pos,yaw,pitch,roll,id,elbow)=>{
  const r=pose(pos,yaw,pitch,roll,[-side,1,1])
  result.push({mesh:id,matrix:r})
  let d=sub(elbow,pos)
  const l=atan2(d[0],d[2]),a=atan2(-d[1],Math.hypot(d[0],d[2]))
  result.push({mesh:side<0?'leftSleeve':'rightSleeve',matrix:pose(pos,l,a,roll*.651,[-side,1,1])})
 }
 for(let s of [-1,1]){
  let swing=sin(stride*PI)*s,span=run*(.5+.5*swing)
  let knot=grip?k*(vault&&s===1?.422:1):0
  let reach=max(jump*(s<0?1:.715),swim)
  let low=slide*(s>0?1:.24)
  let A=clamp(max(span*.413,knot,reach*.793,low*.519,lean*3.197))
  let light=s>0&&flash&&!grip&&!slide&&!m?.ride
  if(!light&&A<.062)continue
  let px=s*(.243+.039*run-.061*knot+.06*reach+.058*low)
  let py=-.365+.282*knot+.222*reach+.144*low+.176*span
  let pz=-.168-.217*knot-.167*reach-.141*low-.101*span
  let yaw=s*(.488-.429*knot-.327*reach),pitch=.49-.736*knot-.417*reach-.27*low
  let roll=-s*(.52+.288*span-.379*knot+.066*reach)
  let mesh=reach>.173?'reach':knot>.131?vault?'cup':'clamp':low>.1?'cup':'clamp'
  if(cam&&grip&&(!vault||s<0)){
   // Briefly plant the palm at a physical point on the obstacle. At the
   // high point the elbows push back and release before the feet pass over.
   let c=grip,gx=c.dirX,gz=c.dirZ
   let along=vault?-.023:-.031,width=vault?.182:.219
   let point=pt(cam.view,c.gx+gx*along-gz*width*s,c.edge+.043,c.gz+gz*along+gx*width*s)
   const T=mid,quality=smooth(-.048,-.31,point[2])*smooth(1.02,.638,Math.hypot(...point))
   const lock=quality*smooth(.022,vault?.224:.191,T)*(1-smooth(vault?.31:.383,vault?.51:.646,T))
   if(lock>0){
    px=mix(px,point[0],lock);py=mix(py,point[1],lock);pz=mix(pz,point[2],lock)
    const a=dir(cam.view,gx,.032,gz)
    yaw=mix(yaw,atan2(-a[0],-a[2])+s*.162,lock)
    pitch=mix(pitch,atan2(a[1],Math.hypot(a[0],a[2]))+.081,lock)
    roll=mix(roll,-cam.roll-s*.081,lock)
    if(lock>.327)mesh=vault?'clamp':'cup'
   }
  }
  if(cam&&m?.ride){
   const c=m.ride,d=c.line.dir*c.side,gz=c.line.across?0:d,gx=c.line.across?d:0
   const q=pt(cam.view,c.hold[0]-s*gz*.238-.076*gx,c.hold[1]+.026,c.hold[2]-.076*gz+s*gx*.238)
   const face=smooth(.071,-.18,q[2])
   const lock=face*smooth(0,.131,c.elapsed)
   px=mix(px,q[0],lock);py=mix(py,q[1],lock);pz=mix(pz,q[2],lock)
   const a=dir(cam.view,gx,.144,gz)
   yaw=mix(yaw,atan2(-a[0],-a[2]),lock)
   pitch=mix(pitch,atan2(a[1],Math.hypot(a[0],a[2]))+.053,lock)
   roll=mix(roll,-cam.roll-s*.034,lock)
   if(lock>.51)mesh='clamp'
  }
  if(light){
   px=.194+.013*swing;py=-.146+.011*span-.038*lean;pz=-.237+.012*cos(stride*PI)
   yaw=.157;pitch=.014;roll=1.391;mesh='carry'
  }
  add(s,[px,py,pz],yaw,pitch,roll,mesh,[s*(.333+.043*run),-.438+.011*swing,.095])
 }
 return result
}
