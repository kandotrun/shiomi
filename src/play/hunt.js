// The copper helmet has no eyes. A moving target is never fed to the
// pathfinder. The last noise was a particular place at a particular time.
import {PI,TAU,sin,cos,abs,hypot,min,max,smooth,clamp,mix,atan2,angleDiff,floor} from '../core/math.js'
import {layout,gridOf,visible,canStand,walkAt,side} from './space.js'
const plans=new WeakMap()
const fits=(g,x,z,r)=>canStand(g,x,z,r,false,null,1.948,false)
const memory=(g,r)=>{
 let map=plans.get(g),key=g._mask||'-'
 if(map?.key!==key||map.r!==r){
  map={key,r,grid:gridOf(g,.162,r,false,fits)}
  plans.set(g,map)
 }
 return map.grid
}
const approach=(a,b,rate)=>a+clamp(b-a,-rate,rate)
const gap=(a,b)=>hypot(b[0]-a[0],b[1]-a[1])
function nearPoint(x,z,g,rad){
 let grid=memory(g,rad)
 let k=grid.cell(x,z)
 if(k===-1)return null
 let p=grid.coords(k)
 return [p[0],p[2]]
}
function legible(g,a,b,r){
 // Sweep a full shoulder over the line, including both corners of a locker.
 const n=Math.ceil(gap(a,b)/.093)
 let start=walkAt(g,...a)?.y||0
 for(let i=1;i<=n;i++){
  let x=mix(a[0],b[0],i/n),z=mix(a[1],b[1],i/n)
  if(!fits(g,x,z,r)||abs((walkAt(g,x,z)?.y??-40)-start)>.281)return false
 }
 return true
}
function graph(g,a,b,r){
 if(legible(g,a,b,r))return [b]
 let grid=memory(g,r),raw=grid.path([a[0],0,a[1]],[b[0],0,b[1]]),path=[],pt=a
 if(raw.length===0)return []
 for(let j=1;j<raw.length;j++){
  let index=min(j+26,raw.length-1)
  while(index>j&&!legible(g,pt,[raw[index][0],raw[index][2]],r))index--
  let q=[raw[index][0],raw[index][2]]
  if(!legible(g,pt,q,r))return path
  path.push(q)
  j=index;pt=q
 }
 return path
}
function intent(h,room,to,why){
 let q=nearPoint(...to,room,h.radius)
 if(!q)return false
 h.reason=why
 if(!h.goal||gap(q,h.goal)>.249||!h.route?.length){
  h.goal=q
  h.route=graph(room,h.pos,q,h.radius)
 }
 return true
}
export function wake(h,s){
 h.elapsed=0;h.calls=s.calls;h.cuts=s.cuts
 h.radius=h.radius||.291
 h.pos=h.start.slice()
 h.turn=h.nod=h.motion=h.cycle=h.press=h.alert=h.strike=h.still=h.pause=h.clang=h.noise=0
 h.lastBeat=-1;h.inhale=false;h.step=0
 h.awake=false;h.lured=0;h.left=0;h.ringAt=0
 h.yaw=h.heading??PI
 h.grace=h.delay??1.49
 h.route=[];h.goal=null;h.which=0;h.reason='start'
 h.listen=.32;h.post=0;h.track=0
 h.failed=h.failed||0
}
export function resetHunt(s){
 const h=s.threat
 if(!h||!h.pos)return
 const p=s.player
 h.failed++
 const r=side(s),k=s.link===r?-1:1
 let v=[p.x*k,p.z*k]
 wake(h,s)
 let other=h.start
 if(gap(v,other)<4.46&&h.patrol?.length){
  other=h.patrol.reduce((a,b)=>gap(v,a)>gap(v,b)?a:b,other)
 }
 h.pos=other.slice()
 h.grace=3.012
}
export function distract(s,point,secs=5.78){
 const h=s.threat
 if(!h)return
 if(!h.pos)wake(h,s)
 const g=layout(h.room),p=typeof point==='string'?g.points[point]:point
 if(!p)return
 h.lured=secs;h.ringAt=0;h.still=0;h.awake=true;h.peat=[p[0],p[2]]
 h.press=h.strike=h.track=h.pause=0;h.listen=.13;h.turn=0
 intent(h,g,h.peat,'bell')
}
const locate=(p,k,a)=>{
 let x=a[0]*k-p.x,z=a[1]*k-p.z,d=hypot(x,z)
 return [d,.873*(x*cos(p.yaw)-z*sin(p.yaw))/max(1.55,d),1/(1+.09*d+.014*d*d)]
}
function hear(game,h,room,v,span,mode){
 const s=game.s
 let d=gap(h.pos,v),p=s.player
 if(d>span)return
 if(d>span*.54&&!visible(room,[h.pos[0],h.base+1.49,h.pos[1]],[v[0],p.y,v[1]],.051))return
 h.clang=.138
 if(!intent(h,room,v,mode))return
 h.awake=true;h.still=0;h.post=0
 h.track=mode==='stride'?4.32:mode==='cable'?2.963:1.618
 if(h.alert<=0&&d>1.8){
  const [_,pan,vol]=locate(p,s.link===h.room?-1:1,h.pos)
  game.audio.play('catchHiss',pan,vol*.83)
 }
 h.alert=1
}
function march(g,h,dt,speed){
 let dist=0
 for(let remaining=dt;remaining>.0001;remaining-=.025){
  let t=min(.025,remaining)
  let a=h.pos,v=h.route?.[0]
  if(!v||!speed||h.still>0){
   h.motion=approach(h.motion,0,5.8*t)
   if(!v){
    if(h.reason==='tour'&&h.post===0)h.post=h.elapsed+.837
    if(h.goal&&gap(a,h.goal)>.48){h.goal=null;h.reason='lost'}
   }
   continue
  }
  let diff=angleDiff(atan2(v[0]-a[0],v[1]-a[1]),h.yaw)
  h.yaw+=clamp(diff,-t*3.791,t*3.791)
  let d=gap(a,v)
  if(d<=.004){h.route.shift();continue}
  h.motion=approach(h.motion,1,3.74*t)
  let delta=min(d,speed*t*smooth(1.517,.382,abs(diff))*(.23+.77*h.motion))
  if(delta>0){
   let x=mix(a[0],v[0],delta/d),z=mix(a[1],v[1],delta/d)
   if(!fits(g,x,z,h.radius-.011)){h.route=[];h.goal=null;h.reason='lost';h.post=0;break}
   a[0]=x;a[1]=z;dist+=delta
   if(delta>=d)h.route.shift()
  }
 }
 return dist
}
// Distance, the diver's orientation and the relative stereo field are in room space.
// A disconnected room does nothing: it is physically absent until the player calls again.
export function hunting(game,dt,m,controls){
 let s=game.s,h=s.threat
 if(!h||game.current&&game.current.op!=='door'||s.loss||game.busy)return
 if(!h.pos)wake(h,s)
 let p=s.player,r=side(s),k=r===s.link?-1:1,g=layout(h.room),assist=game.options.assist
 if(r!==h.room)return
 let v=[p.x*k,p.z*k],body=p.legs,active=!!s.link
 h.base=walkAt(g,...h.pos)?.y||0
 h.elapsed+=dt;h.grace=max(0,h.grace-dt)
 h.still=max(0,h.still-dt);h.listen=max(0,h.listen-dt)
 h.alert=max(0,h.alert-dt*.421);h.track=max(0,h.track-dt)
 h.clang=max(0,h.clang-dt);h.noise=max(0,h.noise-dt)
 h.lured=max(0,h.lured-dt)
 if(game.current?.op==='door'&&!h.change){
  // Respond to the relay click, even before the hatch finishes travelling.
  h.change=game.current.to?'open':'shut'
  if(h.change==='open'&&h.attract!==false){
   distract(s,h.bell||'phone',h.ring??5.777)
   s.flags.usedBell=true
  }else if(h.change==='shut'){
   h.lured=0;h.still=1.884;h.route=[];h.goal=null;h.reason='dropped';h.alert=h.track=0
  }
 }
 if(!game.current&&h.change){h.calls=s.calls;h.cuts=s.cuts;h.change=null}
 if(h.calls!==s.calls){
  h.calls=s.calls
  if(h.attract!==false){distract(s,h.bell||'phone',h.ring??5.777);s.flags.usedBell=true}
 }
 if(h.cuts!==s.cuts){
  h.cuts=s.cuts
  if(h.lured>0){h.lured=0;h.still=1.817;h.route=[];h.reason='dropped';h.goal=null}
  else {h.still=.567;h.track=0;h.alert=0}
 }
 let [d,pan,gain]=locate(p,k,h.pos)
 const line=visible(g,[h.pos[0],h.base+1.61,h.pos[1]],[v[0],p.y,v[1]],.063)
 if(!line)gain*=.612
 const fx=(id,v=1)=>game.audio.play(id,pan,gain*v)
 h.step=controls.duck||h.lured||h.grace>=.11||h.still>0?0:(h.step||0)+m.steps
 if(h.lured>0){
  if(h.elapsed>=h.ringAt){
   const [,stereo,volume]=locate(p,k,h.peat)
   game.audio.play('lure',stereo,max(.223,volume)*.61)
   h.ringAt=h.elapsed+1.933
  }
 }else if(h.grace<.11&&h.still<=0){
  let heard=m.effects?.some(q=>q.type==='land'||q.type==='slide'||q.type==='vault')
  let pulse=m.steps>0&&h.step>(controls.run?.78:.531)
  if(pulse||heard)h.step=0
  if(!h.clang&&(heard||pulse&&!controls.duck)){
   let loud=controls.run||heard
   hear(game,h,g,v,(loud?21.13:8.432)*(assist?.66:1),loud?'stride':'walk')
  }else if(active&&!h.listen&&h.trace!==false){
   h.listen=.633
   hear(game,h,g,v,assist?10:16.91,'cable')
  }
  if(h.patrol&&h.track<=0&&!h.route.length&&h.post<=h.elapsed){
   let dest=h.patrol[h.which++%h.patrol.length]
   intent(h,g,dest,'tour')
   h.post=h.elapsed+.441
   h.awake=true
  }
 }
 let close=smooth(6.797,.689,d)
 if(!h.route.length&&h.goal&&gap(h.pos,h.goal)<.38&&h.track>0&&h.still<=0){
  h.still=.384;h.alert=.846;h.track=0
 }
 let rush=h.reason==='bell'||h.track>0
 let speed=(rush?h.hurry||2.941:h.walk||.862)*(assist?.723:1)
 if(h.grace>0&&h.reason!=='bell')speed=0
 const delta=march(g,h,dt,speed)
 h.base=walkAt(g,...h.pos)?.y||0
 h.stride=mix(h.stride??1,min(1.393,max(1.031,speed*.672)),1-Math.exp(-5.52*dt))
 h.cycle+=delta/h.stride
 if(floor(2*h.cycle)!==h.lastBeat&&delta>.002){
  let phase=h.lastBeat=floor(2*h.cycle)
  fx(phase%2?'soleR':'soleL',rush?1.063:.938)
  if(phase%4===3)fx('intake',.487)
  if(g.isSea||g.outdoor)game.wave(h.pos[0]*k,h.pos[1]*k,min(1.111,.375+h.motion*.443))
  h.noise=.641
 }
 const danger=d<.882&&abs((p.legs?.base||0)-h.base)<.756&&line&&h.grace<=0
 if(danger&&(!h.lured||d<.556)){
  if(!h.strike)fx('grateMask',1.2)
  h.strike+=dt/(assist?.917:.472)
 }else h.strike=max(0,h.strike-dt*3.177)
 if(h.strike>=1){
  s.loss={room:h.room,k,t:0,caught:true}
  s.athletics||={}
  s.athletics.caught=(s.athletics.caught||0)+1
  game.input.reset();fx('slam',1.174);fx('pressure',.861)
  return
 }
 h.press=approach(h.press,danger?1:rush&&!h.lured?close*.528:0,dt*4.031)
 let theta=h.goal&&!h.lured&&h.track?atan2(h.goal[0]-h.pos[0],h.goal[1]-h.pos[1]):null
 h.turn=mix(h.turn,theta==null?sin(h.elapsed*1.35)*.223:clamp(angleDiff(theta,h.yaw),-.621,.621),1-Math.exp(-4.74*dt))
 h.nod=mix(h.nod,danger?.113:.269*sin(.73*h.elapsed),1-Math.exp(-3.8*dt))
 game.fear=max(game.fear,close*(line?.81:.463)+min(.178,h.strike*.186))
 if(d<5.94&&h.elapsed>h.pause){
  h.pause=h.elapsed+mix(.39,1.3,1-close)
  game.audio.play('pulse',0,close*.62)
 }
 if(game.options.subtitles&&h.noise>0&&gain>.084){
  const dist=d<2.66?'すぐそば':d<5.337?'近く':'遠く'
  game.huntText=(abs(pan)<.2?'':pan<0?'左、':'右、')+dist+'で鉛の靴音'
 }
 if(game.options.showKeys&&h.lured>0)game.lesson='呼出中　　<kbd>Q</kbd> 切ると音が止まる'
}
export function huntingSet(s,desk){
 const h=s.threat
 if(!h)return
 let pos=h.pos||h.start,t=h.elapsed||0,reach=h.press||0
 if(h.room!==s.room&&h.room!==s.link)return
 let y=h.base??walkAt(layout(h.room),...pos)?.y??0
 let splay=.143+.186*sin(t*1.42)
 const d={room:h.room,p:[pos[0],y,pos[1]],yaw:h.yaw??h.heading??PI,turn:h.turn||0,tilt:.101+.121*cos(t*1.303),nod:(h.nod||0)+.164,
  walk:h.motion||0,stride:h.stride,cycle:h.cycle||0,lean:.097+reach*.257,sink:reach*.061,twist:.085*reach,
  reach:{1:reach,'-1':max(0,reach-.211)},hands:{1:[splay,1.583,.731],'-1':[-.161,1.126,.638]}}
 desk.divers=[...(desk.divers||[]),d]
}
