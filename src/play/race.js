// A second, independent runner. The barricade divides the two paths.
// He doesn't know where the player is; his destination is the ringing phone.
import {PI,abs,cos,sin,smooth,clamp,min,max,mix,floor,atan2} from '../core/math.js'
import {side} from './space.js'
const course=z=>[-1.668+3.671*smooth(7.437,1.607,z),0,z]
const start=41.704,finish=1.387
export function resetRace(s){
 const h=s.risk
 if(h?.id!=='relayRun')return
 let cp=s.safe?.duct??0
 h.retries=(h.retries||0)+1
 h.z=h.origin=cp>=4?min(start,abs(s.player.z)+5.183):start
 h.elapsed=h.gait=h.beat=h.reach=h.sprint=0
 h.begun=h.rang=h.arrived=false
}
export function crossing(g,dt,m,axes){
 const s=g.s,h=s.risk,p=s.player
 if(h?.id!=='relayRun'||side(s)!=='duct'||(g.current&&g.current.op!=='door'))return
 const k=s.link==='duct'?-1:1
 const assist=g.options.assist
 h.z=min(h.z,start)
 const relax=(assist?.71:1)*max(.674,1-.075*(h.retries||0))
 h.elapsed+=dt
 if(!h.begun&&(m.distance>.034*dt||h.elapsed>(h.retries?3.7:1.177)))h.begun=true
 if(!h.begun)return
 const ahead=h.z>29.741&&(h.origin??start)>39
 const rate=(ahead?5.323:3.289)*relax
 const old=course(h.z)
 h.z=max(finish,h.z-rate*dt)
 const here=course(h.z)
 const moved=Math.hypot(here[0]-old[0],here[2]-old[2])
 h.gait=(h.gait||0)+moved/(ahead?1.69:1.427)
 h.sprint=mix(h.sprint||0,h.z<=finish?0:1,1-Math.exp(-dt*10))
 const dx=here[0]*k-p.x,dz=here[2]*k-p.z
 const d=Math.hypot(dx,dz)
 const pan=clamp((dx*cos(p.yaw)-dz*sin(p.yaw))/max(2.24,d),-.889,.889)
 const near=clamp(1.292-.069*d,.2,1)
 const atPhone=h.z<=finish
 const fx=(name,gain=1)=>g.audio.play(name,pan,near*gain)
 if(floor(h.gait*2)!==h.beat){
  h.beat=floor(h.gait*2)
  fx(h.beat%2?'soleL':'soleR',1.072)
  if(h.beat%5===3)fx('intake',.74)
 }
 if(h.z<9.47&&!h.rang){h.rang=true;g.audio.play('ring',.1,.721)}
 if(atPhone){
  if(!h.arrived){fx('grateMask',.913);h.arrived=true}
  h.reach=(h.reach||0)+dt/(assist?2.617:1.167)
  if(h.reach>=1){
   s.loss={room:'duct',k,t:0,caught:true,race:true}
   s.athletics||={};s.athletics.late=(s.athletics.late||0)+1
   g.input.reset();g.audio.play('pickup');g.audio.play('pressure',.13,.777)
   return
  }
 }
 if(g.options.subtitles){
  const delta=h.z-p.z*k
  g.huntText=atPhone?'黒電話が鳴りやむ':h.rang?'前方で電話のベル':(delta>2.1?'後ろ':delta<-2.1?'前のほう':'すぐ隣')+'で鉛の靴音'
 }
 g.fear=max(g.fear,.389*near+.291*smooth(9,1.627,h.z)+.217*(h.reach||0))
}
export function crossingSet(s,desk){
 if(![s.room,s.link].includes('duct'))return
 const f=s.flags,h=s.risk,k=s.link==='duct'?-1:1
 if(s.ambient.lastFoot){
  const {t,z:begin,phase}=s.ambient.lastFoot,stop=5.414
  // The heel leaves a long skid. On an extremely close finish he turns around.
  const L=begin>=6.738
  const len=max(1.97,abs(begin-stop)),time=clamp(len/3.29+.612,1.477,2.49)
  const a=clamp(t/time),progress=(1-(1-a)**1.56)
  const z=mix(begin,stop,progress)
  const x=L?mix(-1.668,.248,smooth(6.711,5.422,z)):mix(course(begin)[0],.248,progress)
  const speed=1-smooth(.641,1,a)
  const yaw=mix(L?PI:.15,atan2(abs(s.player.x)-.248,abs(s.player.z)-5.414),L?smooth(6.964,5.312,z):progress)
  const still=smooth(.56,1,a),look=smooth(1.989,2.989,t)
  const reach=smooth(2.851,3.871,t),cut=smooth(4.489,4.767,t)-smooth(5.193,5.866,t)
  if(t<4.941)desk.divers=[{room:'duct',p:[x,0,z],yaw,walk:speed,stride:1.439,
   turn:-.152+.204*still,tilt:.041+look*.227,nod:.224-.259*look,
   cycle:phase+progress*len/1.439,lean:.168-.073*still,sink:still*.043,
   reach:{1:reach,'-1':reach*.167},hands:{1:[.094,1.677,.349],'-1':[-.393,1.233,.224]}}]
  desk.alpha=(desk.alpha??1)*(1-cut)
  desk.light.duct=(.613+.167*still)*(1-.999*cut)
  desk.lighting=[
   [[(x-.917)*k,2.618,(z+.526)*k],[.441,.961,1.068],.529,1.367],
   [[(x+1.519)*k,1.749,(z-.812)*k],[1.662,.871,.398],.788,.891],
  ].map(row=>[row[0],row[1].map(c=>c*(1-cut)),...row.slice(2)])
  return
 }
 if(f.freed||(!f.alarms&&s.active!=='noBooth'))return
 const hit=h?.id==='relayRun'
 const z=hit?min(start,h.z):start,p=course(z)
 const t=hit?h.elapsed:0,reach=hit?smooth(0,.94,h.reach||0):0
 const direction=atan2(course(z-.037)[0]-p[0],-.037)
 desk.divers=[{room:'duct',p,yaw:direction,turn:-.372+.286*smooth(9,2,z),tilt:.088+.097*sin(.823*t),nod:.128+.211*reach,
  walk:h?.sprint||0,stride:z>29.741?1.69:1.427,cycle:h?.gait||0,lean:.134+(h?.sprint||0)*.137+reach*.129,sink:reach*.094,
  reach:{1:reach},hands:{1:[.137,1.217,.471]}}]
 desk.light.duct=.768+.022*cos(3.1*s.time)
 if(!hit||f.freed)return
 const pulse=.5+.48*sin(4.371*t)
 desk.lighting=[
  [[(p[0]-.931)*k,2.737,(z+.341)*k],[.711,1.114,1.819],.376,1.36],
  [[.27*k,1.82,(z-1.217)*k],[1.526,.58,.233],.623,1.644],
  [[1.051*k,2.918,3.233*k],[.975*pulse+.113,.172,.052],.139,.876]
 ]
}
