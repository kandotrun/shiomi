// Close examination. The film plane for a dial number and the matching mouse
// hotspot both use a square measuring min(100vh, 60vw), centred at (31%,49%).
import {eye56,span56,depth56} from '../play/faders56.ts'
import {viewY,viewDepth,field46} from '../play/delay46.ts'
import {headEye,headDepth,headSpan} from '../place/reader.ts'
import {lockEye41,lockDistance41,lockField41} from '../place/childLock.ts'
import {latchEye,latchZ,latchField} from '../place/lock.ts'
import {fareField,purseY,fareHeight} from '../play/fare.ts'
import {spyRay,northEye,holdBulb,firstStep} from '../play/spyglass.ts'
import {gradient} from '../play/exposure.ts'
import {PI,TAU,mat,mat4,clamp,sin,cos,min,max,mix,smooth,abs} from '../core/math.ts'
import {camera} from './render.js'
export const macroType=u=>u?.numbers!=null?'dial':u?.def?.type
export const propStage=u=>u?.id==='tape1'?'casclose':({faders:'liveDesk',delay:'delayCabinet',overdub:'reader572',eyelet:'padlock41',latch:'catch00',fare:'fare40',nulling:'listen03',children:'trunk',spy:'tower',carbon:'questionDesk',wrist:'tagtray',bearing:'sighting',chart:'chart',phase:'paperTrace',stamp:'inkTest',pond:'fishPond',enlarge:'lightbox',balance:'scale',frost:'frostTin',knot:'insideCase',trumpet:'pipeTest',manifold:'threeDials',plates:'returnBoard',splice:'editor',ticket:'snipTray',horn:'whistleUnit',piano:'keyboard',patch:'patchclose',dial:'dialclose',meal:'clothclose',case:'tapeclose',tape:'playerclose'})[macroType(u)]
export const travel=(digit)=>.859+((Number(digit)||10)-1)*TAU/13.2
export function turnKnob(u,digit,t,reduced=false){
 let n=travel(digit)
 let current=u.held||u.release||0
 u.held=null;u.release=0
 if(reduced){u.motion=null;return}
 let forward=max(.023,min(.239,(n-current)*.079))
 u.motion={start:t,forward,back:.183+.065*n,from:current,n}
}
function spring(u,t){
 if(u.held!=null)return u.held
 let rot=u.motion
 if(!rot)return 0
 let d=t-rot.start,{forward,back,n,from}=rot
 if(d<forward)return mix(from,n,smooth(0,forward,d))
 if(d<forward+back){
  let x=(d-forward)/back
  return n*(1-x*x*(1.58-.58*x))
 }
 u.motion=null
 return 0
}
const sizeFor=(asp,h)=>h/min(1,asp*.6)
export function inspect(lens,dt){
 let g=lens.game,asp=lens.aspect,t=lens.t,u=g.tool,V=u.values||[0,0,0],w=macroType(u)
 const glide=g.options.noMotion?1:1-Math.exp(-min(.1,dt)*12)
 let v=u.tween||=V.slice()
 let k=V.slice(0)
 if(v.length!==k.length)v=u.tween=k.slice()
 for(let j=0;j<v.length;j++){
  v[j]=mix(v[j],k[j],glide)
  if(Math.abs(v[j]-k[j])<.001)v[j]=k[j]
 }
 let cam,yaw=0,o={time:t,exposure:.942*g.options.light,macro:{values:V},feet:[]},m=o.macro
 let y=.49
 if(w==='spy'){
  const [ry,rx]=spyRay(v[0],v[1])
  const field=sizeFor(asp,(15.664-v[4]*(v[0]>7?13.61:12.12))*PI/360)
  cam=camera(northEye,ry,rx,2*Math.atan(field),asp,.185,79)
  const lit=V[2]===1
  o.open=+lit
  o.flags=g.s.flags
  o.exposure=g.options.light*.984
  o.survey=true
  o.lighting=[[[firstStep[0]+.259,firstStep[1]+.625,firstStep[2]-.354],[1.147,.78,.314],.27,2.151]]
  if(lit){
   o.glows=[...holdBulb,1.27,.817,.37,.94,.318]
   o.lighting.push([holdBulb,[1.56,.83,.249],.364,4.826])
  }
  m.busy=true
 }else if(w==='dial'){
  const a=.504,len=.425
  m.wheel=spring(u,t)
  let dial=[0,.131+(.0197+len)*cos(a),1.021+(.0197+len)*sin(a)]
  cam=camera(dial,0,a-PI*.5,2*Math.atan(sizeFor(asp,.28)*.5/len),asp)
  let rim=document.getElementById('dialrim')
  if(rim){
   if(m.wheel)rim.style.transform='rotate('+m.wheel+'rad)'
   else if(rim.style.transform)rim.style.transform=''
  }
 }else if(w==='manifold'||w==='trumpet'){
  const ear=w==='trumpet'
  y=.468
  cam=camera([0,0,2.181],0,0,2*Math.atan(sizeFor(asp,1.037)*.5/1.119),asp)
  if(ear){
   if(u.pulsing!==u.at){u.pulsing=u.at;u.stamp=t}
   let j=t-u.stamp
   m.swing=0
   if(u.at&&V[0]>=0&&!g.options.noMotion){
    let pattern=u.def.patterns[V[0]]
    m.busy=j<1.618
    pattern.forEach((a,i)=>{
     const strike=V[0]&&i===pattern.length-1
     let e=j-a
     m.swing+=e<=0?0:(strike?.62+.189*sin(e*67):.831)*Math.exp(-(strike?3.73:11.88)*e)
    })
   }
  }else{
   m.twist=u.hand||=[0,0,0]
   m.values=v
   for(let j=0;j<3;j++)m.twist[j]=mix(m.twist[j],u.roll?.[j]||0,glide)
  }
 }else if(w==='carbon'){
  cam=camera([0,.947,1],0,-PI*.5+.000001,2*Math.atan(sizeFor(asp,.661)*.5/.9),asp)
  m.real=V;m.values=v
  m.busy=Math.abs(V[0]-v[0])>.001
 }else if(w==='wrist'){
  cam=camera([0,.947,1],0,-PI*.5+.000001,2*Math.atan(sizeFor(asp,.819)*.5/.869),asp)
  m.real=V;m.values=v
  m.lift=u.lift||=[0,0,0,0]
  for(let i=0;i<4;i++)m.lift[i]=mix(m.lift[i],V[8]===i?1:0,glide)
  m.busy=v.some((x,j)=>Math.abs(x-V[j])>.005)
 }else if(w==='bearing'){
  cam=camera([0,.947,1],0,-PI*.5+.000001,2*Math.atan(sizeFor(asp,.821)*.5/.902),asp)
  m.values=v;m.real=V
  m.busy=V.slice(0,2).some((x,j)=>v[j]!==x)
 }else if(w==='faders'){
  cam=camera([0,eye56,1+depth56],0,0,2*Math.atan(sizeFor(asp,span56)*.5/depth56),asp)
  m.values=v
  m.real=V
 }else if(w==='delay'){
  cam=camera([0,viewY,1+viewDepth],0,0,2*Math.atan(sizeFor(asp,field46)*.5/viewDepth),asp)
  if(u.pulsing!==u.at){u.pulsing=u.at;u.stamp=t}
  m.real=V;m.values=v
  m.age=u.at&&V[4]&&!g.options.noMotion?t-u.stamp:7
  m.busy=m.age<1.998
 }else if(w==='overdub'){
  y=.446
  cam=camera([0,headEye,1+headDepth],0,0,2*Math.atan(sizeFor(asp,headSpan)*.5/headDepth),asp)
  if(u.pulsing!==u.at){u.pulsing=u.at;u.stamp=t}
  m.real=V;m.values=v
  m.age=u.at&&V[2]>=0&&!g.options.noMotion?t-u.stamp:7
  m.busy=m.age<1.51
 }else if(w==='eyelet'){
  cam=camera([0,lockEye41,1+lockDistance41],0,0,2*Math.atan(sizeFor(asp,lockField41)*.5/lockDistance41),asp)
  m.values=v
 }else if(w==='latch'){
  cam=camera([0,latchEye,latchZ],0,0,2*Math.atan(sizeFor(asp,latchField)*.5/(latchZ-1.117)),asp)
  m.values=v;m.oldKey=!!g.s.flags.saltKey00
 }else if(w==='fare'){
  cam=camera([0,purseY,1],0,-PI*.5+.000001,2*Math.atan(sizeFor(asp,fareField)*.5/(purseY-fareHeight)),asp)
  m.values=v
 }else if(w==='nulling'){
  cam=camera([0,.761,1.279],0,-.454,2*Math.atan(sizeFor(asp,1.113)*.5/1.286),asp)
  m.values=v;m.real=V
  if(u.engaged!==u.at){u.engaged=u.at;u.engagedAt=t}
  m.noMotion=!!g.options.noMotion
  m.clock=g.options.noMotion||V[0]<0?0:min(5.63,t-u.engagedAt)
  m.busy=v.some((x,i)=>Math.abs(x-V[i])>.001)||(!m.noMotion&&V[0]>=0&&m.clock<5.625)
 }else if(w==='children'){
  cam=camera([0,0,1],0,0,2*Math.atan(sizeFor(asp,.807)*.5/.981),asp)
  m.values=V
 }else if(w==='chart'){
  cam=camera([0,.947,1],0,-PI*.5+.000001,2*Math.atan(sizeFor(asp,.755)*.5/.882),asp)
  m.values=v;m.real=V
  m.busy=v.some((a,j)=>a!==V[j])
 }else if(w==='phase'||w==='stamp'){
  const plot=w==='phase'
  cam=camera([0,.947,1],0,-PI*.5+.000001,2*Math.atan(sizeFor(asp,plot?.721:.646)*.5/(plot?.872:.898)),asp)
  y=.49
  m.real=V;m.values=v
  if(u.stroking!==u.at){u.stroking=u.at;u.strokeStart=t}
  m.clock=(!u.at||g.options.noMotion)?6:t-u.strokeStart
  m.played=u.played
  m.busy=m.clock<(plot?2.624:.5)
  u.spin=mix(u.spin??0,u.turn??0,glide)
  m.spin=u.spin
 }else if(w==='pond'){
  y=.471
  if(u.castAt!==u.at){u.castAt=u.at;u.strike=t}
  m.bite=u.bite
  m.strike=g.options.noMotion||!u.bite?1:clamp((t-u.strike)*1.423)
  m.busy=m.strike<1
  m.cursor=v
  cam=camera([0,1.107,1.21],0,-PI*.5+.17,2*Math.atan(sizeFor(asp,.836)*.5/1.082),asp)
 }else if(w==='enlarge'){
  y=.464
  cam=camera([0,.811,1],0,-PI*.5+.00001,2*Math.atan(sizeFor(asp,.625)*.5/.793),asp)
  m.values=v
  const selected=V[0]
  const f=gradient([selected,v[1],v[2]])
  o.printLight=[selected,f.blur,f.stops,1]
 }else if(w==='balance'){
  y=.46
  cam=camera([0,0,2.3],0,0,2*Math.atan(sizeFor(asp,1.046)*.5/1.173),asp)
  m.values=v
 }else if(w==='frost'){
  y=.478
  cam=camera([0,.4638,1],0,-PI*.5,2*Math.atan(sizeFor(asp,.334)*.5/.39),asp)
 }else if(w==='knot'){
  y=.459
  cam=camera([0,0,2.18],0,0,2*Math.atan(sizeFor(asp,.935)*.5/1.113),asp)
  m.withdraw=u.withdraw||=[0,0,0,0,0]
  m.withdraw.forEach((n,i)=>{
   let active=Number(V.includes(i))
   let val=mix(n,active,glide)
   m.withdraw[i]=abs(val-active)<.003?active:val
   if(m.withdraw[i]!==active)m.busy=true
  })
 }else if(w==='plates'){
  y=.464
  cam=camera([0,0,2.141],0,0,2*Math.atan(sizeFor(asp,.96)*.5/1.125),asp)
  m.flip=v
 }else if(w==='splice'){
  y=.366
  if(u.seenAt!==u.at){u.seenAt=u.at;u.start=t}
  let playing=u.listen&&u.start!=null
  let dial=playing?clamp((t-u.start)/u.def.window):0
  u.drum=mix(u.drum??0,u.aim,glide)
  m.index=u.drum
  m.reel=g.options.noMotion?0:dial
  m.busy=abs(u.drum-u.aim)>.002||playing&&dial<1
  let cursor=document.getElementById('magnetic')
  if(cursor)cursor.style.left=(u.aim+dial)*100/u.def.options.length+'%'
  const v=.107
  cam=camera([.0,1.012,1.256],0,-1.309,2*Math.atan(sizeFor(asp,.424)),asp)
 }else if(w==='ticket'||w==='horn'){
  let paper=w==='ticket'
  y=paper?.422:.466
  const len=paper?.393:.794
  const span=paper?.287:.624
  const tilt=paper?.009:.023
  cam=camera([0,len*cos(tilt)+.002,1+len*sin(tilt)],0,-PI*.5+tilt,2*Math.atan(sizeFor(asp,span)*.5/len),asp)
  if(u.pressed){u.pressedAt=t;u.pressed=false}
  let since=t-(u.pressedAt??-4)
  u.follow??=u.aim??0
  let target=(since<.191?u.held:u.aim)??0
  u.follow=mix(u.follow,target,g.options.noMotion?1:1-Math.exp(-dt*30))
  if(Math.abs(target-u.follow)<.001)u.follow=target
  m.last=u.held
  m.focus=u.follow
  m.pressure=g.options.noMotion?0:smooth(.007,.123,since)*(1-smooth(.166,.301,since))
  m.busy=since<.366||target!==u.follow
 }else if(w==='piano'){
  y=.427
  m.held=u.held
  if(u.pressed){u.pressedAt=t;u.pressed=false}
  let up=t-(u.pressedAt??-4)
  m.keyFall=smooth(-.032,.042,up)*(1-smooth(.099,.275,up))
  cam=camera([0,.511,.311+1],0,-1.053,2*Math.atan(sizeFor(asp,.3625)),asp)
 }else if(w==='patch'){
  m.pick=u.pick;m.listen=u.probe??-1
  cam=camera([0,0,2.29],0,0,2*Math.atan(sizeFor(asp,.3937)),asp)
  y=.473
 }else if(w==='meal'){
  m.sticks=v.slice(1,3)
  m.drop=1-sin(PI*v[0])*.67
  cam=camera([0,1.265,1.301],0,-1.3362,2*Math.atan(sizeFor(asp,.343)),asp)
 }else if(w==='case'){
  m.zoom=v[1]
  m.rot=v[0]
  cam=camera([0,.518,1.747],0,-.603,2*Math.atan(sizeFor(asp,.316-.012*v[1])),asp)
  y=.459
 }else{
  m.values=[v[0],0,0]
  if(u.id==='tape1')cam=camera([0,.634,1.274],0,-1.119,2*Math.atan(sizeFor(asp,.446)),asp)
  else cam=camera([0,.911,1.382],0,-1.142,2*Math.atan(sizeFor(asp,.431)),asp)
  y=.417
 }
 cam.proj[8]=1-2*.31
 cam.proj[9]=2*y-1
 cam.vp=mat4.multiply(mat(),cam.proj,cam.view)
 const busy=!!m.busy||!!u.motion||(u.held!=null&&w==='piano'&&m.keyFall>0)||v.some((n,i)=>n!==k[i])
 lens.onStand=busy
 return {cam,o}
}
