// Distances are in metres, velocities m/s. The camera rides the head, never the collider.
// Simulation substeps keep thin rails solid at low display rates. Feet and grip ledges
// are tested against the same boxes and floor planes the level artists use.
import {drift50,period50} from './assembly50.ts'
import {vertical49,pitch49,hoistId,unloaded49} from './hoist49.ts'
import {handOver48,bellAt48} from './tread48.ts'
import {cableHint} from './splice46.ts'
import {openingSteps,leaveStep} from './footfalls.ts'
import {dropLimit41,mark41,dial41} from './lid.ts'
import {onConveyor,drive,surface} from './returnBelt.ts'
import {phaseSet,bindPhases} from './phase.js'
import {PI,TAU,cos,sin,hypot,smooth,mix,min,max,clamp,abs,dist,angleDiff,lookAt,ceil} from '../core/math.ts'
import {radius,hit,layout,walkAt,playerAt,side,nearest,rotatePlayer,canStand,walk} from './space.js'
import {tryLine,advanceLine} from './line.ts'
const H=1.574,skin=.014,stepHeight=.289
const decay=(k,dt)=>1-Math.exp(-k*dt)
const approach=(n,target,delta)=>n+clamp(target-n,-delta,delta)
const speed=(m)=>hypot(m.vx,m.vz)
export function floorAt(g,x,z,top=Infinity,r=.046){
 let high=null
 for(let f of g.walk){
  if(abs(x-f.x)>f.w+r||abs(z-f.z)>f.d+r)continue
  const at=f.slope?surface(f,z):f
  if(at.y>top||high?.y>=at.y)continue
  high=at
 }
 return high
}
export function feet(s){return s.player.legs?.base??s.player.y-(s.player.child?1.02:H)}
const nextLeg=(s,g,k,p)=>{
 let y=floorAt(g,k*p.x,k*p.z,p.y-.877)?.y??p.y-H
 return {base:y,vy:0,vx:0,vz:0,grounded:true,coyote:.11,acc:0,lean:0,cool:0,eye:H,slide:0,land:0,hand:0,stumble:0,spin:0,thrust:0,
  airtime:0,stride:0,sway:0,gait:0,dropping:0}
}
function blocks(g,x,z,y,h,open,except=null,lip=stepHeight){
 if(z<0)return true
 if(z<.215+radius&&(!open||abs(x)>1.121-radius||y+h>2.31))return true
 if(!g.route&&!walkAt(g,x,z))return true
 if(!g.route&&z>.411&&(!walkAt(g,x+radius*.922,z)||!walkAt(g,x-radius*.922,z)||!walkAt(g,x,z-radius*.922)||!walkAt(g,x,z+radius*.922)))return true
 let cap=h+y
 for(let b of g.colliders){
  if(b===except||b.h<=y+(b.type==='climb'||b.type==='stair'?lip:skin)||b.y>=cap||b.type==='hint')continue
  if(hit(b,x,z,radius))return true
 }
 return false
}
export function respawnPoint(s,route,k,n){
 let a=route.checks[n]
 if(!a)return null
 if(route.id==='shaft'&&n===11&&s.flags?.dash14){
  // Start facing the first jump when the winch is already unlocked.
  a={...a,p:[2.876,-.762,25.03],target:[2.832,-.381,18.333]}
 }
 if(route.id==='basin'&&s.flags?.dry41){
  // The wheel is on the far end of this rim. Resume facing nine at the
  // lip, not facing the controls, which are now permanently disarmed.
  if(n===2)a={...a,p:mark41.lip,target:dial41[0]}
  if(n===12&&!s.flags.onDrain41)a={...a,target:dial41[9]}
 }
 let p=[a.p[0]*k,a.p[1]+H,a.p[2]*k]
 let [yaw,pitch]=lookAt(p,[a.target[0]*k,a.target[1],a.target[2]*k])
 return {x:p[0],y:p[1],z:p[2],yaw,pitch,child:false}
}
export function rememberSpot(s,idx,room=side(s)){
 s.safe||={}
 s.safe[room]=idx
}
export function restartAt(s,near){
 let id=side(s),g=layout(id),k=s.link===id?-1:1
 let n=typeof near==='number'?near:s.safe?.[id]??0
 let p=respawnPoint(s,g,k,n)
 if(!p){
  let z=nearest(g,[0,0,1.017])
  p={x:z[0]*k,z:z[2]*k,y:walkAt(g,z[0],z[2]).y+H,yaw:k>0?PI:0,pitch:-.089,child:false}
 }
 s.player=p;s.loss=null
}
function handleCheck(s,g,p,m,k,effects){
 if(!m.grounded||!g.checks.length)return
 let x=p.x*k,z=p.z*k,n=0
 for(let v of g.checks){
  if(g.id==='shaft'&&n===12&&!s.flags.dash14)return
  if(abs(m.base-v.p[1])<.321&&hypot(x-v.p[0],z-v.p[2])<v.r){
   if(s.safe?.[g.id]!==n){
    rememberSpot(s,n,g.id)
    effects.push({type:'anchor',n,name:v.name})
   }
   return
  }
  n++
 }
}
function gripPlan(g,p,m,k,dirX,dirZ,open,air,assist){
 let x=p.x*k,z=p.z*k,h=m.base,dx=dirX*k,dz=dirZ*k
 let margin=assist?.324:0
 const reach=air?.783+margin:1.174+margin
 let high=air?1.388+margin:1.726+margin
 for(let d=radius+.016;d<reach;d+=.066){
  const at=x+dx*d,to=z+dz*d
  if(to<.288)continue
  for(let b of g.colliders){
   let rail=b.type==='vault',mantle=b.type==='climb'
   if(!rail&&!mantle||air&&rail)continue
   let dy=b.h-h
   if(dy<.248||dy>high||!hit(b,at,to,.018))continue
   // The player must be able to plant a foot beyond the barrier. Never jump through a ceiling.
   let depth=rail?1.61:.953
   for(let q=rail?.594:.376;q<depth;q+=.101){
    let tx=at+dx*q,tz=to+dz*q
    let target=floorAt(g,tx,tz,b.h+.216,-.131)
    if(!target||target.y<h-1.53||mantle&&abs(b.h-target.y)>.321)continue
    if(blocks(g,tx,tz,target.y,1.692,open))continue
    if(blocks(g,at,to,b.h+.024,1.213,open,b))break
    return {kind:rail?'vault':'climb',x:p.x,z:p.z,y:h,tx:tx*k,tz:tz*k,ty:target.y,edge:b.h,gx:k*at,gz:k*to,
     t:0,dirX,dirZ,elapsed:0,span:rail?clamp(.18+(q+d)/max(4.16,speed(m)*1.451),.314,.569):clamp(.306+dy*.261,.412,.859),exit:clamp(speed(m),1.36,rail?5.17:3.038)}
   }
  }
 }
 return null
}
function mantle(p,m,dt,effects){
 const a=m.grip
 a.elapsed+=dt
 let t=a.t=clamp(a.elapsed/a.span),vault=a.kind==='vault'
 let pos=vault?smooth(-.046,.961,t):smooth(.402,.997,t)
 let peak=a.edge+(vault?.192:.084)
 // Meet the rail at its actual crossing time. The take-off distance varies
 // with input buffering. A fixed halfway descent cuts the hip through the bar.
 const reach=hypot(a.tx-a.x,a.tz-a.z)
 const fraction=reach>.001?hypot(a.gx-a.x,a.gz-a.z)/reach:.5
 const apex=clamp(.461+.688*(fraction-.5),.274,.723)
 let up=smooth(0,vault?apex-.102:.672,t),down=smooth(vault?apex+.197:.765,1,t)
 // Pull the hips away from a deep lip as the forearms take weight.
 const standOff=vault?0:max(0,.286-reach*fraction)*sin(PI*smooth(0,.758,t))
 p.x=mix(a.x,a.tx,pos)-standOff*a.dirX;p.z=mix(a.z,a.tz,pos)-standOff*a.dirZ
 m.base=mix(mix(a.y,peak,up),a.ty,down)
 m.eye=H-(vault?.598:.551)*sin(t*PI)
 m.hand=sin(t*PI);m.lean=(vault?.091:-.031)*sin(PI*t)
 p.y=m.base+m.eye
 if(t>=1){
  m.vx=a.dirX*a.exit;m.vz=a.dirZ*a.exit
  m.grip=null;m.base=a.ty;m.eye=H;m.vy=0;m.grounded=true;m.cool=vault?.124:.189;m.coyote=.097
  m.land=vault?.073:.04;m.thrust=.32
  effects.push({type:'land',strength:.621})
 }
}
// The player's feet enter a slide before their head clears a shutter.
// Keep their momentum while the shoulders tuck under the lip. This avoids
// teleporting the view downwards if slide was pressed against the gate.
function tucking(g,x,z,base,eye){
 for(const b of g.colliders){
  if(b.type==='traverse'&&b.y>base+.493&&b.y<eye+.153&&hit(b,x,z,radius))return true
 }
 return false
}
function step(s,dt,a,open,factor,assist,effects,belt){
 let p=s.player,k=p.z<0&&s.link?-1:1,g=layout(k<0?s.link:s.room)
 let m=p.legs||=nextLeg(s,g,k,p)
 if(g.id==='basin'&&(m.grounded||m.above41==null))m.above41=m.base
 if(m.released&&(m.released.t+=dt)>(m.released.id===hoistId?unloaded49:2.7))m.released=null
 if(m.ride){
  const r=m.ride,cart=r.cart,from=cart?.u,length=r.line.length,prev=r.angle
  if(r.visit49&&s.flags.shut49)r.answered49=true
  const done=advanceLine(p,m,dt)
  if(r.line.lift){
   if(Math.floor(prev/(2*pitch49))<Math.floor(r.angle/(2*pitch49)))effects.push({type:'sheaves',speed:r.angularSpeed*1.72})
   if(prev<vertical49&&r.angle>=vertical49)effects.push({type:'brake'})
  }
  if(cart){
   // Trigger joints by distance so a slow frame never detunes the sheaves.
   if(Math.floor(from/1.779)!==Math.floor(cart.u/1.779))effects.push({type:'sheaves',speed:cart.speed})
   if(from<length-13.1&&cart.u>=length-13.1)effects.push({type:'brake'})
  }
  if(done)effects.push({type:'letGo'})
  return
 }
 if(m.grip){mantle(p,m,dt,effects);return}
 let x=p.x*k,z=p.z*k
 let lx=cos(p.yaw),lz=-sin(p.yaw),fwdX=lz,fwdZ=-lx
 let ax=a.x||0,az=a.z||0,v=hypot(ax,az),mx=(lx*ax+fwdX*az)/max(v,1),mz=(lz*ax+fwdZ*az)/max(v,1)
 const roof=g.def.headroom||3.051
 m.cool=max(0,m.cool-dt);m.coyote=m.grounded?.113:max(0,m.coyote-dt)
 m.land*=Math.exp(-dt*13);m.thrust*=Math.exp(-dt*4.433);m.hand*=Math.exp(-dt*8)
 m.slide=max(0,m.slide-dt)
 if(a.slide&&m.grounded&&m.cool<=0&&m.slide<=0&&speed(m)>3.295&&az>.263){
  m.slide=.684;m.cool=.535
  m.vx=fwdX*6.8*factor;m.vz=fwdZ*6.8*factor
  effects.push({type:'slide'})
 }
 const low=blocks(g,x,z,m.base,H+.086,open)
 if(!low&&m.slide&&(a.jump||az<.05)){
  m.slide=0;m.cool=0
 }
 let duck=a.duck||low
 let h=m.slide>0?.623:duck?.901:H
 m.eye=approach(m.eye,h,(m.slide>0?10.471:6.109)*dt)
 if(duck&&m.eye>1.1&&low)m.eye=.909
 let height=m.slide>0?.758:max(h+.095,m.eye+.091)
 if(low&&duck)height=m.slide>0?.758:.998
 let run=a.run&&!duck&&az>-.391
 let pace=(m.slide>0?4.421:duck?1.55:run?5.644:g.route?2.622:2.059)*factor
 let forward=ax*fwdX+az*fwdZ
 let accel=m.slide>0?4.711:m.grounded?(v>.01?28.628:33.371):v>.01?10.982:1.337
 // Preserve sprint momentum if the player releases Shift in flight.
 if(!m.grounded&&v>.01&&m.vx*mx+m.vz*mz>0)pace=max(pace,speed(m))
 let desiredX=m.slide>0?fwdX*pace:mx*pace,desiredZ=m.slide>0?fwdZ*pace:mz*pace
 m.vx=approach(m.vx,desiredX,accel*dt);m.vz=approach(m.vz,desiredZ,accel*dt)
 let lateral=m.vx*lx+m.vz*lz
 m.lean=mix(m.lean,clamp(-lateral*.0061,-.035,.035)+(m.slide>0?-.064:0),decay(9,dt))
 let air=!m.grounded&&!m.coyote
 if(m.cool<=.002&&(!duck||air)&&az>=-.01&&!m.slide){
  const climbAgain=g.id==='choir'&&s.flags.gate48&&m.grounded&&a.hold&&handOver48(x,z,m.base,az,fwdX*k)
  if((climbAgain||a.jump&&m.coyote>0||air&&m.airtime>.073&&(a.hold||assist&&az>0||a.jump))&&g.route){
   if(air&&g.lines.length&&tryLine(g.lines,p,m,k,assist)){
    if(m.ride.line.lift&&s.flags.hoisting49&&!s.flags.shut49)m.ride.visit49=true
    effects.push({type:'swing'})
    a.jump=false
    advanceLine(p,m,dt)
    return
   }
   let grip=gripPlan(g,p,m,k,fwdX,fwdZ,open,air,assist)
   if(climbAgain&&grip?.kind!=='climb'&&!a.jump)grip=null
   if(grip){
    let limits=true
    for(let b of g.colliders)if(b.type!=='vault'&&b.type!=='climb'&&!(b.type==='stair'&&b.h<=grip.ty+skin)&&b.h>m.base+.27&&b.y<m.base+H+.29&&hit(b,k*mix(p.x,grip.tx,.5),k*mix(p.z,grip.tz,.5),.15))limits=false
    if(limits){
     m.grip=grip;m.grounded=false;m.coyote=0;m.slide=0
     effects.push({type:grip.kind});a.jump=false
     mantle(p,m,dt,effects);return
    }
   }
  }
 }
 if(a.jump&&m.coyote>0&&m.cool<=.035&&!duck&&!m.slide){
  m.vy=(assist?6.118:5.779)*min(1,Math.sqrt(factor)+.125);m.coyote=0;m.grounded=false
  m.cool=.174;m.airtime=0;m.hand=.187
  if(v>0){
   let push=run?(assist?5.109:4.295):2.391
   if(speed(m)<push){m.vx=mx*push;m.vz=mz*push}
  }
  effects.push({type:'jump'});a.jump=false
 }
 let oldY=m.base
 m.vy=max(-17.6,m.vy-dt*17.08)
 m.base+=m.vy*dt
 if(m.base+height>roof){
  m.vy=min(0,m.vy);m.base=min(m.base,roof-height)
 }
 const test=(x,z)=>{
  let k=z<0?-1:1
  if(k<0&&!open)return false
  let stage=layout(k<0?s.link:s.room)
  let dest=floorAt(stage,k*x,k*z,m.base+(m.grounded?stepHeight:.112),.014)
  let y=max(m.base,dest?.y??-100.)
  if(m.grounded&&y>oldY+stepHeight)return false
  if(!m.grounded&&m.base<oldY&&dest&&oldY>=dest.y-.043&&m.base<dest.y)y=dest.y
  if(blocks(stage,k*x,k*z,y,height,open,null,m.grounded?stepHeight:.121))return false
  return true
 }
 let dx=m.vx*dt,dz=m.vz*dt
 if(g.id==='choir'&&s.flags.front50&&!s.flags.quiet50){
  const t=s.ambient.press50??0
  if(!t||t+dt>=period50)effects.push({type:'gust50'})
  s.ambient.press50=(t+dt)%period50
  if(!assist&&!m.slide&&(!duck||!m.grounded))dz+=k*dt*drift50(x,z,m.base,t)
 }
 let carried=0
 if(belt&&g.id==='archive'&&m.grounded&&onConveyor(x,z,oldY)){
  carried=belt*k
  dz-=carried
 }
 const z0=p.z
 if(m.slide&&tucking(g,k*(p.x+dx),k*(p.z+dz),m.base,p.y)){
  // The slide keeps moving on the next tick as soon as the eye fits.
  dx=0;dz=0
 }
 if(test(p.x+dx,p.z+dz)){p.x+=dx;p.z+=dz}
 else{
  if(test(p.x+dx,p.z))p.x+=dx;else m.vx=0
  if(test(p.x,p.z+dz))p.z+=dz;else m.vz=0
 }
 if(carried&&p.z!==z0)m.carried=(m.carried||0)+carried
 k=p.z<0&&s.link?-1:1;g=layout(k<0?s.link:s.room)
 let next=floorAt(g,k*p.x,k*p.z,oldY+(m.grounded?stepHeight:.094),assist?.122:.074)
 let contact=m.vy<=0&&next&&(m.base<=next.y+.004||m.grounded&&oldY-next.y<.241)
 if(contact){
  if(!m.grounded&&m.vy<-2.378&&m.airtime>.086){
   let strength=clamp((-m.vy-2.07)*.19,.23,1.231)
   m.land=.106*strength
   effects.push({type:'land',strength})
  }
  m.base=next.y;m.vy=0;m.grounded=true;m.airtime=0
  m.last=next.tag
 }else{m.grounded=false;m.airtime+=dt}
 const missing41=g.id==='basin'&&s.flags.dry41
 const kill=g.id==='shaft'&&!s.flags.westGate14?-.264:missing41?dropLimit41(m.above41??0):g.route?.kill??-1.63
 if(g.route&&m.base<kill){
  s.loss={room:g.id,k,t:0,...(missing41?{missedRung:true}:{})}
  effects.push({type:'fall'})
 }
 // Target view follows actual height, but filters stair steps and the weight of a landing.
 let eye=m.base+m.eye-m.land
 p.y=contact&&abs(oldY-m.base)>.033?mix(p.y,eye,decay(24,dt)):mix(p.y,eye,decay(m.grounded?51:98,dt))
 if(contact)handleCheck(s,g,p,m,k,effects)
}
export function runMotion(s,dt,input,opening,factor=1,assist=false){
 let p=s.player,g=layout(side(s))
 const powered=!!s.link&&opening>.82
 bindPhases(g,s.flags,powered)
 if(s.link)bindPhases(layout(s.room===g.id?s.link:s.room),s.flags,powered)
 if(p.child){
  let a=walk(s,dt,input,opening,factor)
  return {...a,steps:a.distance,effects:[]}
 }
 let a={...input},x=p.x,z=p.z,effects=[]
 const open=!!s.link&&opening>.855
 let count=max(1,ceil(dt*120-.000001)),h=dt/count
 const active=g.id==='archive'&&s.flags.windowBack03
 const motor=active&&(s.ambient.belt03||={offset:0,speed:0})
 if(p.legs)p.legs.carried=0
 for(let i=0;i<count&&!s.loss;i++){
  const travel=motor?drive(motor,powered,assist,h):0
  step(s,h,a,open,factor,assist,effects,travel)
 }
 const distance=hypot(p.x-x,p.z-z),m=p.legs
 let r=side(s),id=layout(r),f=floorAt(id,r===s.link?-p.x:p.x,r===s.link?-p.z:p.z,m?.base+.121)
 if(id.id==='choir'&&m?.grounded&&s.flags.gate48&&!s.flags.lastBell48){
  let i=bellAt48(r===s.link?-p.x:p.x,r===s.link?-p.z:p.z,m.base)
  if(i&&(m.pedal48||0)!==i){
   effects.push({type:'pip48',n:i})
   s.ambient.pip48={n:i,at:s.time}
  }
  m.pedal48=i
 }
 const walked=m?.carried?hypot(p.x-x,p.z-z+m.carried):distance
 if(g.id==='shaft'&&s.chapter===1&&!s.flags.runIn&&!s.loss){
  const ground=m?.grounded&&!m.slide?f:null
  leaveStep(s.steps14??=openingSteps(),p,ground,dt,ground?walked:0,a.run,effects.some(u=>u.type==='land'))
 }
 return {distance,steps:m?.grounded&&!m.slide?walked:0,ground:f?.tag||'hard',space:r,effects}
}
export function lessonFor(s,options){
 const id=side(s),k=s.link===id?-1:1,g=layout(id),p=s.player
 if(!options.showKeys)return ''
 if(id==='choir'&&!s.flags.reverse46){
  const hint=cableHint(p.z*k,s.flags,!!s.link)
  if(hint)return hint
 }
 for(let t of g.coaching)if((t.floorY==null||Math.abs(feet(s)-t.floorY)<1.891)&&abs(t.p[0]-k*p.x)<t.w&&abs(t.p[2]-k*p.z)<t.d&&(!t.test||phaseSet(t.test,s.flags,s.link)))return t.hint
 return ''
}
