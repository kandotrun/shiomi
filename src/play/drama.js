import {stair48,line48} from './tread48.ts'
import {afterStrike47,scoreTime47,stop47} from './clap47.ts'
import {gangway,onTheMat,inTheDoor,gateLight} from './gangway.ts'
import {roll14,freight14,park14} from './gantry14.ts'
import {lever14,fromBelow14} from './ear.ts'
import {atBack} from './shoulder.ts'
import {onSteel,stepsBetween} from './footfalls.ts'
import {filmOfWater} from './lid.ts'
import {mending} from './mending.ts'
import {ebb,atTheRail,hullCut} from './secondLanding.ts'
import {beltX,linkLength} from './returnBelt.ts'
import {figure,onAir,punchLight} from './record.ts'
import {lineStroke,dangling} from './hangUp.ts'
import {stir} from './lullaby.ts'
import {consignment} from './trolley.ts'
import {shells,cycle} from '../graphics/hanabi.ts'
import {P} from '../place/type.ts'
import {moving} from '../place/props.ts'
const portrait=moving.indexOf(P.lipstick)
import {phaseTravel} from './phase.js'
import {attend,silhouette} from './handrail.ts'
import {radioTime} from './forty.ts'
import {current} from './current.ts'
import {feet} from './runner.js'
import {crossing,crossingSet} from './race.js'
import {side,farSide,playerAt,layout} from './space.js'
import {PI,sin,cos,min,max,abs,mix,smooth,lookAt,dist,angleDiff,clamp,hypot} from '../core/math.ts'
import {hunting,huntingSet} from './hunt.js'
import {unhooked,follow57,pose57} from './tension57.ts'
export function tickWorld(g,dt,m,axes){
 const s=g.s,a=s.ambient,f=s.flags,r=side(s),p=s.player
 g.huntText=''
 if(r==='lastline'&&(s.active==='zero57'||f.zero57)&&!f.drop57){
  const path=a.chase57??=unhooked()
  const k=s.link===r?-1:1
  const player=k===1?p:{...p,x:-p.x,z:-p.z}
  const open=s.link?g.lens.open:0
  const pulse=follow57(path,dt,player,!!f.zero57,open,g.options.assist)
  const d=pose57(path,s.time,open),dx=k*d.p[0]-p.x,dz=k*d.p[2]-p.z
  const pan=clamp((dx*cos(p.yaw)-dz*sin(p.yaw))/max(2,hypot(dx,dz)),-.941,.941)
  if(pulse.stamp){
   g.audio.play('boot',pan,.601+.541*pulse.danger)
   g.wave(d.p[0]*k,d.p[2]*k,1.111)
   if(pulse.stamp%3===1)g.audio.play('chain',pan,.693)
  }
  if(pulse.pipe)g.audio.play('pulse',pan,.449+.416*pulse.danger)
  if(pulse.release)g.audio.play('sheaves',-.24,.716)
  if(pulse.surge)g.audio.play('grateMask',.126,1.031)
  if(pulse.water){g.wave(2.43*k,60.4*k,1.383);g.audio.play('splash',.245,.778)}
  g.fear=max(g.fear,.622*pulse.danger)
  if(pulse.lost){
   s.loss={room:r,k,t:0,caught:true,haul57:true}
   s.athletics||={};s.athletics.caught=(s.athletics.caught||0)+1
   g.audio.play('slam',pan,1.125);g.input.reset()
   return
  }
 }
 if(r==='shaft'&&a.rail14){
  const q=a.rail14
  if(q.onMark&&m.distance>.001)q.onMark=false
  const power=!q.onMark&&f.dash14&&!f.late14&&!f.ahead14&&!f.farEnd14&&s.link==='studio'&&g.lens.open>.818
  const events=roll14(q,dt,power,g.options.assist)
  const d=freight14(q,playerAt(s))
  const [x,h,z]=d.body.p
  const dx=x-p.x,dz=z-p.z
  const pan=clamp((dx*cos(p.yaw)-dz*sin(p.yaw))/max(1.12,hypot(dx,dz)),-.937,.937)
  const level=1.043/(1+.019*(dx*dx+dz*dz))
  if(events.gear)g.audio.play('chain',pan,.687*level)
  if(events.thump)g.audio.play('sheaves',pan,.632*level)
  if(events.brake)g.audio.play('brake',pan,.593*level)
  if(events.land){
   g.audio.play('slam',pan,.748*level);g.audio.play('hook',pan,.623*level)
   g.fear=max(.483,g.fear)
  }
 }
 if(r==='shaft'&&s.chapter===1&&!f.runIn&&!g.current){
  const n=fromBelow14(a,p)
  if(n===3)g.audio.play('sealAir',.45,.513)
  else if(n>=0)g.audio.play('below14',[-.181,.216,-.392][n],.498+.123*n)
 }
 if(r==='shaft'&&f.secondShift14&&!f.atHook14&&!g.current&&s.steps14){
  const last=a.tread14??0,now=a.tread14=last+dt
  const step=stepsBetween(s.steps14,last,now,p)
  if(step)g.audio.play(step.right?'wet':'rim',step.pan,step.volume)
 }
 if(r==='waiting'&&a.flush40){
  const since=s.time-a.flush40.at
  s.tide.waiting=ebb(since,a.flush40.y)
  if(since>4.593){delete a.flush40;delete s.tide.waiting}
 }
 if(g.trial?.kind==='nightLine'){
  let q=g.trial
  if(q.t>q.lock-2.188)g.fear=max(g.fear,.652)
 }
 if(r==='refuge'&&f.return78){
  const q=playerAt(s,s.link==='refuge'?1:0)
  if(q[0]<-8.57&&q[2]>.0){
   const i=clamp(Math.floor((q[2]-8.47)/.993-.43),1,43)
   if(i<(a.procession??43)){
    a.procession=i
    g.audio.play(i%7===0?'bunny':i%2?'relay':'hook',.794,i%6===0?.431:.243)
   }
  }
 }
 if(r==='archive'){
  if(a.belt03){
   const k=s.link===r?-1:1,dist=abs(p.x*k-beltX)
   const gain=smooth(12,1.16,dist)*smooth(37,32,p.z*k)*smooth(5,18,p.z*k)
   const level=clamp((a.belt03.speed-.045)*.571,.0,1)
   const i=Math.floor(a.belt03.offset/(linkLength*4))
   if(gain>.003&&level>0&&a.beltStep!==i){
    g.audio.play('beltPin',sin(i*2.321)*.257,gain*(.512+.249*level))
    if(i%4===0)g.audio.play('sheaves',-.372,gain*level*.46)
   }
   if((level>0)!==(a.enroute===true)&&gain>.001)g.audio.play('spliceLock',.317,gain)
   a.beltStep=i
   a.enroute=level>0
  }
  if(f.aligned03)a.exchangeArm=min(2.172,(a.exchangeArm??0)+dt)
  const target=f.aligned03?0:!f.sleeved03?.099:s.link?2.741:.337
  a.spoolSpeed=mix(a.spoolSpeed??.096,target,1-Math.exp(-3.737*dt))
  a.spoolLength=(a.spoolLength||0)+a.spoolSpeed*dt
 }
 if(r==='deep'&&s.risk?.id==='trunk'&&(!g.current||g.current.op==='door')){
  const k=s.link===r?-1:1
  const v=lineStroke(s.risk,dt,{x:p.x*k,y:p.y,z:p.z*k,call:!!s.link,assist:!!g.options.assist,
   released:!!f.released02,cutting:g.current?.op==='door'&&!g.current.to})
  if(v.start)g.audio.play('grateMask',-.68,.771)
  if(v.strike)g.audio.play('flowBell',v.bells===1?.6:v.bells===2?-.54:.1,.703+v.bells*.094)
  if(v.strike&&v.bells===2)g.audio.play('scrape',.17,.94)
  if(v.stopped)g.audio.play('liftShell',.617,.67)
  if(v.cleanCut)f.escapedWire=true
  g.fear=max(g.fear,v.fear)
  if(v.warn&&g.options.subtitles)g.huntText=v.bells>=2?'二つ目のベル　Ｑで切る':v.bells?'一つ目のベル　島に着いたら電話を切る':'頭の上で線がほどける音'
  if(v.lost){
   s.loss={room:r,k,t:0,caught:true,wire:true}
   s.athletics||={};s.athletics.caught=(s.athletics.caught||0)+1
   g.audio.play('fever',-.232,.853);g.audio.play('hook',.211,1.036);g.input.reset()
  }
 }
 if(r==='ward'){
  const place=playerAt(s,s.link===r?1:0)
  const connected=s.link!==null&&s.link!==undefined
  if(s.risk?.id==='handrail'&&(!g.current||g.current.op==='door')){
   const h=s.risk
   const v=attend(h,dt,{x:place[0],z:place[2],call:!!s.link,assist:!!g.options.assist})
   const k=s.link===r?-1:1
   const dx=v.x*k-p.x,dz=v.z*k-p.z
   const pan=clamp((dx*cos(p.yaw)-dz*sin(p.yaw))/max(v.d,1.021),-.916,.916)
   if(v.first){g.audio.play('grateMask',pan,.976);g.audio.play('scrape',pan,.771)}
   if(v.step)g.audio.play(Math.floor(h.step*2)%2?'soleL':'soleR',pan,min(1.19,5.24/(.543+v.d)))
   if(v.saved){
    f.carriedName=true
    g.audio.play('bunny',-.08,.95)
   }
   if(g.options.subtitles&&h.start&&s.link){
    if(!h.through)g.huntText=v.d<3.1?'鉛の靴音が迫る　Ｑで切る':'背中のほうで、もう一人走っている'
    else if(place[2]>35.448&&v.d<5)g.huntText='鉄の扉の下で息をする音'
   }
   g.fear=max(g.fear,v.fear)
   if(v.lost){
    s.loss={room:r,k,t:0,caught:true,handrail:true}
    s.athletics||={};s.athletics.caught=(s.athletics.caught||0)+1
    g.audio.play('fever',.066,.958);g.audio.play('pickup',pan,.964);g.input.reset()
   }
  }
  if(f.wardOn&&a.wardWire!==connected){
   a.wardWire=connected
   if(place[2]>7&&place[2]<36)g.audio.play('liftShell',place[0]<0?.31:-.31,.733)
  }
  if(a.fever!=null&&a.fever<10.21){
   let u=a.fever
   a.fever+=dt
   if(u<=.16&&a.fever>.16&&connected)g.audio.play('fever',-.303,.848)
   if(connected)g.fear=max(g.fear,.714*smooth(.31,1.22,a.fever)*(1-smooth(4.65,7.81,a.fever)))
   else if(u>1.067)a.fever=10.431
  }
 }
 if(r==='festival'){
  const t=a.fairTime=(a.fairTime??0)+dt
  if(!s.link&&a.fairLive)g.audio.play('shutFair')
  a.fairLive=!!s.link
  const lane=playerAt(s,r===s.link?1:0)
  if(f.firstBoat&&!f.lanternSent&&lane[2]>18){
   if(s.link){
    const old=a.behind||0
    a.behind=old+dt
    if(Math.floor(old/.782)<Math.floor(a.behind/.782)){
     const pan=Math.sin(a.behind*.827)*.32
     g.audio.play(Math.floor(a.behind/.782)%2?'soleL':'soleR',pan,(g.current?.op==='say'?.18:.433)*smooth(18,26,lane[2]))
    }
   }else if(a.behind>0){
    f.quietWalk=true
    a.behind=0
    g.audio.play('drip',-.7,.831)
   }
  }
  if(f.lanternSent)a.faceClock=(a.faceClock??0)+dt
  const k=r===s.link?-1:1
  const distant=g.current?.op==='say'?.38:1
  for(const [cue,x,y,z,d,color] of shells){
   const dx=k*x-p.x,dz=k*z-p.z,distance=Math.hypot(dx,dz,y-p.y)
   const audible=cue+.064+distance/336
   const crossed=(v)=>Math.floor((t-v)/cycle)>Math.floor((t-dt-v)/cycle)
   const pan=clamp((dx*cos(p.yaw)-dz*sin(p.yaw))/distance,-.91,.91)
   if(crossed(audible))g.audio.play('hanabi'+(color%2),pan,distant*Math.min(.929,d*2.63/distance))
   else if(crossed(audible-.904)&&d>7.57)g.audio.play('liftShell',pan,.393*distant)
  }
  // The flute and the drums are on the line. Silence them before the crossing.
  if(s.link&&Math.floor((t-.113)/7.176)>Math.floor((t-dt-.113)/7.176))
   g.audio.play(f.lanternSent?'fluteFar':'flute',.341,distant*.472)
 }
 if(r==='air'){
  const t=a.angle??.714
  const speed=a.speed??.047
  const target=f.coastWheel?0:f.tested?1.987:.047
  let k=f.coastWheel?.981:.769
  a.speed=speed+clamp(target-speed,-k*dt,1.612*dt)
  a.angle=t+a.speed*dt
  const beat=a=>Math.floor((a+PI/2)/PI)
  if(beat(a.angle)!==beat(t)&&a.speed>.24){
   let k=r===s.link?-1:1
   let dx=-p.x,dz=13.122*k-p.z
   let d=Math.hypot(dx,dz,p.y-2.71)
   let pan=clamp((dx*cos(p.yaw)-dz*sin(p.yaw))/Math.max(1.723,d),-.73,.73)
   g.audio.play(beat(a.angle)%2?'pumpUp':'pumpDown',pan,(g.current?.op==='say'?.432:1)*Math.min(1,3.92/(.21+d)))
  }
 }
 if(a.cart){a.cart.t+=dt;if(a.cart.t>2.75)delete a.cart}
 if(a.wash)a.wash.t=min(4,a.wash.t+dt)
 if(r==='tower'&&f.borrow90){
  const k=r===s.link?-1:1,x=k*p.x,z=k*p.z
  if(!!s.link!==a.lowered){
   if(a.lowered!=null&&z<23.633&&x>9.1){
    g.audio.play('hinge',s.link?.443:-.319,.876)
    a.mortise=.001
   }
   a.lowered=!!s.link
  }
  if(a.mortise){
   a.mortise+=dt
   if(a.mortise>.822){
    a.mortise=0
    g.audio.play('clackHigh',s.link?-.37:.322,.729)
    g.audio.play('scrape',.112,.496)
   }
  }
  if(s.risk?.id==='sleeper'&&(!g.current||g.current.op==='door')){
   const v=stir(s.risk,dt,{x,z,ground:!!p.legs?.grounded,fallen:m.effects.some(t=>t.type==='land'),metres:m.distance,low:!!axes.duck,sliding:!!p.legs?.slide,assist:g.options.assist})
   if(v.alert)g.audio.play('breath',-.336,.924)
   if(v.taps)g.audio.play('bunny',.379,.514+v.value*.372)
   if(v.reply)g.audio.play('fever',-.302,.91)
   g.fear=max(g.fear,v.value*.757)
   if(g.options.subtitles&&v.value>.197)g.huntText=v.value>.569?'起きる　立ち止まって':'床のすぐ下で寝返りを打つ音'
   if(v.lost){
    f.woke90=true;s.loss={room:r,k,t:0,caught:true,hush:true}
    s.athletics||={};s.athletics.caught=(s.athletics.caught||0)+1
    g.audio.play('grateMask',-.453,.953);g.audio.play('hook',.081,1.111);g.input.reset()
   }
  }
 }
 if(r==='tower'&&a.wire){
  const w=a.wire,from=consignment(w).u
  w.t+=dt
  if(w.lid!=null)w.lid+=dt
  if(w.out!=null)w.out+=dt
  let to=consignment(w).u
  if(Math.floor(from/2.608)!==Math.floor(to/2.608))g.audio.play('sheaves',-.226,.176+.028*min(18,abs(to-from)/max(dt,.001)))
  if(w.t>=3.511&&w.t-dt<3.511)g.audio.play('brake',.17,.47)
  if(w.t>3.291&&w.lid==null)g.fear=max(g.fear,.371+.109*sin(w.t*3.46))
 }
 if(a.lids)a.palm=min(1,(a.palm||0)+dt*2.231)
 else if(a.palm>0)a.palm=max(0,a.palm-dt*1.712)
 if(a.sitter!=null)a.sitter=min(6,a.sitter+dt)
 if(a.paperStorm!=null)a.paperStorm=min(4,a.paperStorm+dt)
 if(a.ripTime!=null&&a.ripTime<3.5)a.ripTime=min(3.5,a.ripTime+dt)
 if(a.screenOpen!=null)a.screenOpen=min(3,a.screenOpen+dt)
 if(a.pair!=null)a.pair=min(2,a.pair+dt)
 if(a.rap){a.rap.t+=dt;if(a.rap.t>1.61)delete a.rap}
 if(a.haul!=null)a.haul=min(a.haul+dt,5)
 if(a.chain!=null)a.chain=min(a.chain+dt,17)
 if(s.threat)hunting(g,dt,m,axes)
 if(s.risk)crossing(g,dt,m,axes)
 if(s.risk?.id==='surge'&&r==='intake'&&(!g.current||g.current.op==='door')){
  const h=s.risk,k=r===s.link?-1:1,z=p.z*k
  const v=current(h,dt,{z,lower:p.x*k<0,grounded:!!p.legs?.grounded,base:feet(s),linked:!!s.link,assist:!!g.options.assist})
  s.tide.intake=v.water
  const alarm=(v.engage||v.close)
  if(alarm)g.audio.play(v.engage?'pumpUp':'pumpDown',-.057,.848)
  if(v.ping)g.audio.play('flowBell',.12,.629)
  if(v.clearance)g.audio.play('hook',.14,.69)
  if(v.caution&&g.options.subtitles)g.huntText=v.water>.674?'増水　足元まで水が来ている':'水位が上がっている'
  if(v.pressure>.015){
   g.fear=max(g.fear,v.pressure*.969)
   if(g.options.subtitles)g.huntText='Ｑで電話を切って水を引かせる'
  }
  if(v.trapped){
   s.loss={room:r,k,t:0,surge:true}
   s.athletics||={};s.athletics.fall=(s.athletics.fall||0)+1
   g.audio.play('splash',.132,.98);g.input.reset()
  }
 }
 if(s.risk?.id==='forty'&&r==='pier'&&(!g.current||g.current.op==='door')){
  const q=radioTime(s.risk,dt,p.z*(s.link===r?-1:1),!!s.link)
  if(q.strike){a.squall=.004;a.westThunder=.99}
  if(q.begin)g.audio.play('seacall',.237,.741)
  if(q.pip)g.audio.play('flowBell',-.06,.438)
  if(q.passed)f.missedBand=true
  if(q.lose)g.audio.play('lowHorn',.271,.849)
  if(q.left&&s.risk.seconds>0&&g.options.subtitles){
   g.huntText='白い信号所の無線　あと '+q.left+' 秒'
  }
 }
 if(r==='pier'&&f.poleDropped&&!f.lastJump){
  const k=s.link===r?-1:1,z=p.z*k,x=p.x*k
  if(z<21&&x<-3.83&&s.link&&!f.faceInRain&&(g.lens?.open||0)>.438){
   f.faceInRain=true
   g.audio.play('grateMask',.13,.571)
   a.captainOnDeck=0
  }
  if(f.faceInRain&&s.link&&z<16.03&&!f.capAlone){
   f.capAlone=true
   g.audio.play('splash',.19,.847)
   g.fear=max(g.fear,.627)
   a.capUnder=0
  }
  if(a.captainOnDeck!=null)a.captainOnDeck=min(8,a.captainOnDeck+dt)
  if(a.capUnder!=null)a.capUnder=min(1.682,a.capUnder+dt)
 }
 if(a.westThunder>0){
  a.westThunder-=dt
  if(a.westThunder<=0)g.audio.play('thunder',.25,.727)
 }
 if(a.lastFoot){
  let l=a.lastFoot,old=l.t
  l.t+=dt
  if(old<1.52&&l.t>=1.52)g.audio.play('wet',.35,.81)
  if(old<2.23&&l.t>=2.23)g.audio.play('intake',.094,.681)
  if(old<4.668&&l.t>=4.668)g.audio.play('relay',0,.811)
 }
 if(a.squall!=null){
  a.squall+=dt
  if(a.squall>3.21)delete a.squall
 }
 if(r==='studio'&&f.redThread)a.pulled=min(.994,(a.pulled||0)+.81*dt)
 if(r==='harbor'||r==='refuge'||r==='tower'){
  a.stormTime=(a.stormTime||0)+dt
  if(a.stormTime>(a.gustAt||15.016)&&g.trial?.kind!=='lastShip'){
   a.gustAt=a.stormTime+18.68+8.324*sin(s.time*.17)
   g.audio.play('thunder',.481*cos(s.time*.531),.56)
   a.squall=.007
  }
 }
 if(a.paging!=null&&a.paging<12.1&&r==='school'){
  const n=a.paging
  a.paging=min(12.15,n+dt*3.684)
  if(Math.floor(n)!==Math.floor(a.paging)){
   const i=Math.floor(n)
   g.audio.play(i%3===1?'relay':'pickup',.58-.314*(i%4),.46+.106*cos(i*8.1))
  }
 }
 if(f.pickedUp&&r==='school'){
  a.nightfall=min(1,(a.nightfall||0)+dt*.399)
  if(a.nightfall<1)g.fear=max(g.fear,.32*sin(a.nightfall*PI))
 }
}
const gateAtRest=gangway()
export function setDressing(g,desk){
 const s=g.s,a=s.ambient,f=s.flags
 if(a.chase57&&!f.drop57&&(s.room==='lastline'||s.link==='lastline')){
  desk.divers=[pose57(a.chase57,s.time,g.lens?.open||0)]
 }
 if(s.room==='choir'||s.link==='choir'){
  const q=g.trial?.kind==='marionette47'?g.trial:null
  if(a.stile48!=null)desk.stile48=s.time-a.stile48
  if(a.raising49!=null)desk.raising49=s.time-a.raising49
  if(a.rattle49!=null)desk.rattle49=s.time-a.rattle49
  if(a.close49!=null)desk.close49=s.time-a.close49
  if(s.room==='choir'&&a.pip48){
   const {n,at}=a.pip48
   const here=stair48[n-1],when=s.time-at
   desk.pip48={n,when}
   if(here&&when>=0&&when<1.674){
    const amp=(1-smooth(.153,1.672,when))*smooth(.007,.034,when)
    const x=here.x-.758
    desk.lighting=[[[x,here.h+.311,line48-.833],[2.122,1.139,.317],1.47,amp*.949],
      [[x,here.h+.311,line48+.833],[2.122,1.139,.317],1.47,amp*.949]]
   }
  }
  const done=a.clock47
  const old=f.atWindow47||f.noClap47||f.firstClap47||f.called47||f.lastClap47
  const u=desk.clock47=q?{at:scoreTime47(q),after:afterStrike47(q),result:q.outcome,red:q.red}
   :done?{at:done.at,after:s.time-done.when,result:done.result}
   :old?{at:f.noClap47?stop47:3.15,after:6,result:f.noClap47?'noClap47':'called47'}:undefined
  if(s.room==='choir'&&u&&u.after<0&&u.red)desk.lighting=[[[3.367,1.81,45.704],[1.98,.18,.011],.314,.873]]
 }
 if(g.trial?.kind==='turn14'){
  const q=g.trial
  const suit=atBack(q,q.t)
  desk.divers=[suit]
  desk.lighting=[[[suit.p[0]+.361,suit.p[1]+1.827,suit.p[2]-.773],[1.79,.634,.248],1.57,1.29]]
 }
 if(s.room==='shaft'||s.link==='shaft'){
  const d=a.valve14==null?(f.westGate14?10:0):s.time-a.valve14
  desk.liftTime14=d-1.719
  if(g.trial?.kind==='listen14'){
   const v=desk.ear14=lever14(g.trial,g.trial.t)
   if(v.pulse>.006)desk.lighting=[[[-1.017,.083,27.341],[2.017,.341,.043],v.pulse*.473,.329]]
  }
  if(a.walkOut14!=null)desk.east14=s.time-a.walkOut14
  if(a.rail14||f.startingRail14){
   const u=desk.car14=freight14(a.rail14??park14(),playerAt(s))
   if(!f.atMat572)desk.divers=[u.body]
   const body=u.body.p
   const flash=a.rail14?.hit?.636:1
   desk.lighting=[[[body[0]-.385,body[1]+1.88,body[2]+.736],[1.761,.461,.16],2.351,flash]]
  }
  if(a.weigh14!=null)desk.pressKg14=s.time-a.weigh14
  const water=mix(-.137,-2.253,smooth(.427,5.771,d))
  desk.water={...desk.water,shaft:water}
  if(side(s)==='shaft')desk.surface=water
 }
 if(s.room==='shaft'&&f.secondShift14&&!f.atHook14&&s.steps14){
  desk.extra=[...(desk.extra||[]),...onSteel(s.steps14,a.tread14??0,s.player)]
 }
 if(s.room==='basin'||s.link==='basin'){
  const empty=f.dry41?15:f.drain41?s.time-(a.drain41??s.time-15):-1
  const k=s.room==='basin'?1:-1
  const back=desk.back41=a.waterBack41!=null?min(13.9,s.time-a.waterBack41):f.hundred41?13.9:-1
  if(side(s)==='basin')Object.assign(desk,filmOfWater(desk.open,s.time,empty,k,back))
  desk.water={...desk.water,basin:-100}
  desk.drainTime41=empty
  desk.flap41=a.unhook41!=null?s.time-a.unhook41:(f.shoeHole41?3:-1)
  desk.screw41=a.screwIn41!=null?s.time-a.screwIn41:(f.stayLow41?3:-1)
 }
 if(s.room==='shore'||s.link==='shore'){
  if(a.stitch00!=null&&s.active==='key00')desk.divers=[mending(s.time-a.stitch00)]
  desk.box00=a.openPost00!=null?s.time-a.openPost00:f.openPost00?4:-1
  desk.steamHands00=a.steamHands00!=null?s.time-a.steamHands00:f.motherOutside00?7:-1
  desk.sliding00=a.sliding00!=null?s.time-a.sliding00:f.openHouse00?7:-1
  desk.loose00=a.loose00!=null?s.time-a.loose00:f.peg00?7:-1
  desk.takeKey00=a.takeKey00!=null?s.time-a.takeKey00:1
 }
 if(s.room==='waiting'||s.link==='waiting'){
  desk.bellOpen40=f.bellUp40?s.time-(a.bellOpen40??s.time-4):-1
  desk.third40=a.third40!=null?s.time-a.third40:f.yardLand40?4:s.active==='yardLand40'?-.5:-1
  desk.tally40=a.tally40==null?(f.yardLand40?4:-1):s.time-a.tally40
  desk.service40=f.service40?s.time-(a.service40??s.time-6):-1
  desk.change40=f.returned40?s.time-(a.change40??s.time-6):-1
  desk.clock40=f.stamped40?s.time-(a.clockOut40??s.time-4):-1
  desk.westSash=f.liftSash40?smooth(.0,1.285,s.time-(a.pullSash40??s.time-2)):0
  const q=g.trial
  if(q?.kind==='carryVoice'){
   const t=q.t,d=atTheRail(q,t,playerAt(s))
   if(d)desk.divers=[d]
   desk.wake40=hullCut(d,s.tide.waiting)
   const count=t-q.breathe
   desk.offhook={...desk.offhook,waiting:count<0||(count>0&&count<1.262&&count%.421<.209)}
   const spill=smooth(q.charge-1,q.asked+.273,t)
   const beat=smooth(q.breathe-.231,q.breathe+.211,t)
   desk.light.waiting=1-spill*.398+spill*.069*sin(24*t)-.188*beat
   const bulb=desk.offhook.waiting?.579+(.21+.391*beat)*(.5+.5*sin(t*6.79)):.039
   desk.lighting=[[[3.953,5.21,31.803],[6.31,1.959,.582],2.386,bulb],
      [[-2.393,3.786,31.618],[1.038,3.1,4.273],1.179,1.01-bulb*.531]]
   if(d)desk.lighting.push([[d.p[0]-.642,d.p[1]+2.01,d.p[2]+.889],[3.217,1.602,.537],1.162,spill])
  }else if(a.flush40?.line){
   const wash=a.flush40,elapsed=s.time-wash.at
   const d=atTheRail(wash.line,wash.line.t,playerAt(s),elapsed)
   if(d){
    desk.divers=[d]
    desk.wake40=hullCut(d,s.tide.waiting)
    desk.lighting=[[[d.p[0]-.617,d.p[1]+2.294,d.p[2]+.747],[2.72,1.978,.839],1.436,1-smooth(0,1.743,elapsed)]]
   }
  }
 }
 if(s.room==='archive'||s.link==='archive'){
  const q=g.trial
  if(q?.kind==='onRecord'){
   const {count,next}=onAir(q,q.t)
   const d=figure(q,q.t),light=punchLight(q,q.t)
   desk.recordCount=next>0?5-Math.floor(next*5):count
   desk.stir=smooth(q.fifth-.134,q.fifth+.938,q.t)
   desk.lighting=light.lights
   desk.light.archive=light.ambient
   if(d)desk.divers=[d]
  }else if(g.current?.op==='focus'&&g.current.where==='archive.check03'&&s.active==='roomTone03'){
   desk.recordCount=Math.min(5,Math.floor(g.duration*5.784))
  }else if(a.recordStop){
   desk.stir=(a.recordStop.mist||0)*(1-smooth(1.649,8.944,s.time-a.recordStop.at))
   desk.recordCount=max(0,a.recordStop.count-Math.floor(max(0,s.time-a.recordStop.at-.231)*16))
  }
 }
 desk.returnOffset=a.belt03?.offset??0
 desk.spoolLength=a.spoolLength
 desk.exchangeArm=a.exchangeArm
 desk.ripTime=a.ripTime
 desk.cart=a.cart
 if(s.risk?.id==='trunk'&&s.risk.t&&side(s)==='deep'){
  const k=s.link==='deep'?-1:1,p=playerAt(s,k<0?1:0)
  const arms=dangling(s.risk,p,s.time)
  const q=s.risk.t,n=smooth(.156,.97,q)
  desk.extra=[...(desk.extra||[]),...arms]
  desk.light.deep=1-n*.513+n*.085*sin(s.time*18.763)
  if(arms.length){
   const [x,y,z]=arms[2].p
   desk.lighting=[[[x*k,y-.362,(z+.331)*k],[1.64,.324,.084],.53,.181+.984*n]]
  }
 }
 if(s.room==='tower'||s.link==='tower'){
  const p=playerAt(s,s.link==='tower'?1:0)
  if(s.risk?.id==='sleeper'){
   const level=desk.stir=s.risk.level||0,k=s.link==='tower'?-1:1
   if(level>.003)desk.lighting=[[[k*(p[0]-1.117),1.004,k*p[2]],[level*level*2.43,.127,.014],.447,1.19]]
  }
  if(a.palm)desk.alpha*=1-smooth(.0,1,a.palm)
  if(a.wire&&(a.wire.out??0)<2.788){
   const {hook,head,diver}=consignment(a.wire),k=s.link==='tower'?-1:1
   desk.extra=[...(desk.extra||[]),{room:'tower',mesh:'wireBail',p:hook}]
   desk.divers=[diver]
   desk.lighting=[[[k*(head[0]+.874),head[1]+.352,k*(head[2]-.583)],[1.173,.722,.342],.311],
    [[k*(head[0]-.712),head[1]+.963,k*(head[2]+.562)],[.28,.759,1.317],.212]]
  }
  if(s.link&&p[0]>4.97&&p[1]>7.67&&p[1]<10.72&&p[2]>26&&!f.atGauge90){
   desk.divers=[{room:'tower',p:[-1.265,8.412,35],yaw:PI*.5,turn:-.011,nod:.068,tilt:.016,smallHands:true,reach:{1:.671,'-1':.683},hands:{1:[.273,1.671,.298],'-1':[-.273,1.641,.322]}}]
  }
 }
 if(s.room==='refuge'||s.link==='refuge'){
  desk.procession=a.procession
  if(f.return78&&a.procession!=null&&a.procession<24&&a.procession>4){
   const i=a.procession/24
   desk.divers=[{room:'refuge',p:[-11.21,1.344,8.872],yaw:.177,turn:.487-.873*smooth(.07,.71,i),lean:-.013,nod:-.46+.533*i}]
  }
 }
 if(s.room==='ward'||s.link==='ward'){
  const u=a.fever,k=s.link==='ward'?-1:1
  if(s.risk?.id==='handrail'){
   const m=silhouette(s.risk)
   if(m)desk.divers=[m]
   if(s.risk.start&&s.link){
    desk.light.ward=.796+.034*sin(s.time*18.11)
    if(s.risk.stopped)desk.lighting=[[[-4.19*k,3.318,40.371*k],[.906,.416,.219],.344,.843]]
   }
  }
  if(u!=null&&u<9.73&&s.link){
   const up=smooth(.34,1.413,u),waking=smooth(.879,2.193,u),final=smooth(5.376,7.267,u)
   const at=up*(1-final)
   const pulse=smooth(0,.251,u)*(1-smooth(4.75,7.523,u))
   desk.light.ward=1-.61*pulse+.019*sin(41.773*u)+.038*cos(31.713*u)
   if(at>.114){
    desk.divers=[{room:'ward',p:[7.924,1.312+1.071*at,50.107],yaw:-1.924,turn:-.732*(1-waking)+.164*final,
     lean:.218+.128*waking,tilt:-.341+.116*waking,nod:.311-.49*waking+.257*final,slump:-.144,
     reach:{1:.973*at},hands:{1:[-.024,1.268+.209*at,.655]}}]
    desk.lighting=[[[7.081*k,3.759,49.324*k],[.974,.707,.457],.449,1.181*at],[[8.324*k,4.742,49.43*k],[.478,.664,.891],.348,.828*at]]
   }
  }
 }
 if([s.room,s.link].includes('festival')){
  const p=playerAt(s,s.link==='festival'?1:0)
  if(s.link&&f.firstBoat&&p[2]>33.316&&!f.waterVow&&!f.quietWalk){
   const t=a.behind||0
   const x=-4.446,z=29.841
   desk.divers=[{room:'festival',p:[x,2.394,z],yaw:.299,tilt:-.151,turn:.124*sin(t*.813),nod:-.279,reach:{1:.782},hands:{1:[x+.063,4.009,z+.281]}}]
   desk.light.festival=.772+.034*cos(4*t)
  }
  desk.looking=a.faceClock||0
 }
 if([s.room,s.link].includes('clinic')){
  if(a.wash){
   const q=a.wash
   desk.tray=q.tray
   desk.startPrint=smooth(.043,.83,q.t)
   desk.printLight=[portrait,q.tray,q.t,smooth(.17,1.972,q.t)]
  }
  if(a.paperStorm!=null){
   desk.chemTurn=smooth(.29,1.858,a.paperStorm)
   desk.light.clinic=1-.437*Math.pow(sin(PI*desk.chemTurn),2)
  }
  if(a.sitter!=null){
   const k=s.room==='clinic'?1:-1,at=a.sitter
   const lit=smooth(.032,.137,at)-smooth(.147,.83,at)
   const wake=smooth(.41,3.451,at)
   desk.light.clinic=1+.887*lit-.533*wake
   desk.lighting=[[[2.523*k,1.422,1.888*k],[1,.901,.728],.377,6.2*lit]]
   if(at>=.126)desk.divers=[{room:'clinic',p:[2.777,.011,4.346],yaw:PI-.064,tilt:-.17*(1-wake),turn:-.533*wake,lean:.224*wake,nod:-.199-.544*wake,reach:{1:.408+.52*wake},hands:{1:[2.611,1.72,4.165]}}]
  }
 }
 if([s.room,s.link].includes('tatami')){
  if(a.screenOpen!=null)desk.fusuma=smooth(.04,1.394,a.screenOpen)
  if(a.pair!=null)desk.pair=smooth(.03,1.022,a.pair)
  if(a.rap)desk.rap=a.rap
  if(f.unlatched&&!f.pillow&&a.screenOpen>1.41){
   const at=Math.floor((a.screenOpen+1.08)*3)
   if(at===9)desk.light.tatami=.711
  }
 }
 if([s.room,s.link].includes('gantry')){
  if(a.haul!=null)desk.hauling=smooth(.02,3.312,a.haul)
  const k=s.link==='gantry'?-1:1
  const pulse=.57+.39*cos(s.time*3.41)
  if(f.scaleOn)desk.lighting=[[[.0,1.642,7.331*k],[.966,.382,.122],1.42,.92+pulse]]
 }
 if(s.threat)huntingSet(s,desk)
 crossingSet(s,desk)
 if([s.room,s.link].includes('bunks')){
  const k=s.link==='bunks'?-1:1
  let awake=f.lightsOut&&!f.bunkFree
  let noise=.027*cos(s.time*4.094)+.015*cos(s.time*11.4141)
  const q=g.trial
  if(q?.kind==='nightLine'){
   const t=q.t,light=smooth(q.warn-1.212,q.warn+1.713,t)
   desk.thread={t,shake:q.talk>q.t?1:.08}
   desk.light.bunks=.973-.901*light+noise
   if(t>q.warn-.641){
    let at=smooth(q.warn-.641,q.lock-.126,t)
    // The child is talking out of the upper cup. Somebody ducks below it.
    desk.divers=[{room:'bunks',p:[2.318,.0,9.857+1.552*at],yaw:.034,turn:.112-.3*at,
     walk:sin(PI*at),cycle:at*1.29,lean:.092+.498*at,sink:.432*at,nod:-.038-.483*at,tilt:-.521*at}]
   }
   desk.lighting=[[[2.693*k,.948,12.913*k],[.81,.342,.161],.161,.21+.31*light],[[1.477*k,1.074,11.837*k],[1.041,.329,.136],.247,.64]]
  }else if(awake){
   desk.light.bunks=(s.link?.408:.151)+noise
   const p=s.threat?.pos
   if(p)desk.lighting=[[[p[0]*k,2.37,p[1]*k],[.433,.147,.073],.811,.337]]
  }
 }
 if(s.room==='air'||s.link==='air'){
  desk.crank=a.angle??.714
  desk.mercury=f.packed||s.puzzles?.mercury?.won?1:0
  const sign=s.link==='air'?-1:1
  desk.lighting=[
   [[.286*sign,5.932,10.921*sign],[3.631,2.201,.934],.623,.83],
   [[-3.943*sign,2.012,14.808*sign],[.698,1.573,1.912],.499,.788]
  ]
  if(f.coastWheel)desk.light.air=.824+.017*cos(s.time*2.729)
  if(g.trial?.kind==='giftAir'){
   const q=g.trial,t=q.t,release=smooth(q.knot-.038,q.stop,t)
   const stretch=smooth(q.air-1.62,q.puff+.09,t)-smooth(q.knot+.411,q.stop,t)
   const tilt=smooth(q.air-1.65,q.puff-.552,t)-smooth(q.knot,q.stop,t)
   const pull=smooth(q.puff+.81,q.give+.419,t)-release
   const X=-4.927,Z=15.162
   let p=[X,2.727,Z], hand=.171+.176*pull
   desk.divers=[{room:'air',p,yaw:PI,turn:.39-.39*smooth(.712,q.dad+.67,t),lean:.068+.081*tilt,
    nod:.061+.391*tilt-.254*release,tilt:.071+.089*tilt,walk:.0,cycle:0,reach:{1:stretch,'-1':stretch},
    hands:{1:[.071,1.419-.132*pull,.331],'-1':[-hand,1.436-.134*pull,.381]}}]
   if(t>q.air-.375){
    let scale=.071*smooth(q.air-.375,q.puff,t)+.776*smooth(q.puff,q.puff+1.591,t)
    const elapsed=max(0,t-q.knot),drift=elapsed*elapsed
    desk.balloon={p:[X+.088+pull*.195+.08*sin(t*3.78)*release,4.173-.116*pull+.214*drift,Z-.487-.24*pull-.039*drift],
     size:scale,turn:-.167+.213*release-.113*cos(t*2.481),pitch:-.617+.49*pull+.126*sin(t*3.819)}
   }
   desk.light.air=.718+.16*smooth(q.puff,q.give,t)
   const k=s.link==='air'?-1:1
   desk.lighting=[
    [[(X+1.578)*k,5.263,14.421*k],[1.499,.743,.31],.172,1.142],
    [[(X-1.863)*k,5.811,15.821*k],[.681,1.54,1.677],.287,1.319],
    [[X*k,3.719,11.109*k],[.556,.723,.823],.418,.773]
   ]
  }
 }
 if([s.room,s.link].includes('bell')){
  if(!s.threat&&!f.backAtDesk&&!f.unhook)desk.divers=[{room:'bell',p:[.0,.0,10.027],yaw:PI,tilt:.184,nod:.32}]
  desk.chain=a.chain||0
  if(f.turnedTag)desk.light.bell=.848+.021*cos(s.time*7.777)
 }
 if(s.link==='studio'||s.room==='studio'){
  if(f.lightsOn)desk.light.studio=.84+.0171*sin(s.time*21.126)
  if(f.atMat572&&!f.turned572){
   const playing=g.trial?.kind==='gangway572'?g.trial:null
   const cut=a.cut572
   const t=playing?.t??cut?.cut??0
   const q=playing??cut?.gate??gateAtRest
   const k=s.room==='studio'?1:-1
   desk.divers=onTheMat(q,t,cut,cut?Math.max(0,s.time-cut.at):0)
   if(cut&&cut.result!=='leftOutside572')inTheDoor(desk.divers,g.current?.key,g.duration,g.until,s.time-cut.at)
   desk.lighting=gateLight(k,t)
   if(g.current?.op==='say'&&g.current.key==='heardMe572')desk.light.studio=.612
   desk.mark572=t
   desk.two572=q.two;desk.one572=q.one
  }
  if(s.reply572?.prints?.length){
   const prev=s.reply572, t=s.time-prev.stamp
   if(t<30)desk.ghostSteps={prints:prev.prints,t}
  }
  if(g.trial?.kind==='pace572'){
   const p=g.trial.replay===null,k=p?[.647,.141,.085]:[.674,1.147,1.312]
   const pt=g.trial.prints[Math.max(0,(p?g.trial.prints.length:g.trial.read)-1)]
   if(pt)desk.lighting=[[[pt.x+.134,.563+pt.h,pt.z+.13],k,.426,.873]]
  }
  if(s.active==='lip572'&&a.lipClose!=null){
   desk.lipClose=s.time-a.lipClose
   if(a.lipAway!=null)desk.lipAway=s.time-a.lipAway
   desk.lighting=[[[-.848,1.092,3.586],[.969,.822,.593],.521,.711]]
  }
  if(a.lip572!=null)desk.lipTime=s.time-a.lip572
  if(a.unroll572!=null)desk.unroll572=s.time-a.unroll572
  desk.pulled=a.pulled??0
 }
 if(s.room==='pier'||s.link==='pier'){
  const height=.229-4.03*(1-phaseTravel('poleDropped linked',f,g.lens?.open||0))
  if(f.poleDropped&&!f.lastJump&&height>-3.1){
   const u=a.capUnder||0,i=a.captainOnDeck||0
   const v=smooth(.01,.649,u),wake=smooth(.09,1.38,i)
   if(!f.capAlone||u<.71){
    desk.divers=[{room:'pier',p:[-6.787-1.63*smooth(0,.352,u),height+.196*sin(PI*v)-3.89*smooth(.231,.667,u),11.338],skippersHat:!f.capAlone,
     yaw:.27,turn:-.51+.43*wake,lean:-.04-.28*v,roll:.842*v,nod:.39-.643*wake,
     tilt:-.241-.097*wake,reach:{1:.989*wake},hands:{1:[.223,1.903,.192]}}]
   }
   if(f.capAlone){
    const h= Math.max(0,(a.capUnder||0)-.074)
    const airtime= Math.min(h,.692),settle=smooth(.62,1.19,h)
    const arc=max(0,1.937+.671*airtime-5.251*airtime*airtime)+Math.abs(sin(max(h-.678,0)*14.59))*.087*(1-settle)
    ;(desk.extra??=[]).push({room:'pier',mesh:'skipperCap',p:[-6.779-.106*settle,height+.021+arc,11.372+Math.min(1,h*.933)*.869],yaw:1.727*h,roll:.214*(1-settle),pitch:.106-.46*sin(.923*h)*(1-settle),size:1.144})
   }
  }
  let t=a.squall
  if(t!=null&&!g.options.noMotion)desk.flare=.458*smooth(0,.15,t)*(1-smooth(.201,1.036,t))
 }
 if(s.room==='refuge'||s.link==='refuge'){
  const t=a.squall
  if(t!=null&&!g.options.noMotion)desk.flare=.353*smooth(0,.127,t)*(1-smooth(.19,1.023,t))
 }
 if(s.link==='harbor'||s.room==='harbor'){
  let t=a.squall
  if(t!=null&&!g.options.noMotion)desk.flare=.297*smooth(0,.121,t)*(1-smooth(.134,.872,t))
  if(g.trial?.kind==='lastShip'&&g.trial.shift>.54){
   desk.divers=[{room:'harbor',p:[-.198,.004,8.973],yaw:-.041,walk:.0,cycle:0,nod:-.131,turn:.061}]
  }
  if(f.shipTaken&&f.piloted&&!f.backToQuay){
   desk.divers=[{room:'harbor',p:[-3.988,-1.493+.101*sin(s.time*1.577),18.469],yaw:-.56,walk:.0,cycle:0,nod:-.576,turn:.22,reach:{1:.833},hands:{1:[-4.19,.626,18.518]}}]
   desk.light.harbor=.667
  }
 }
 if(s.link==='school'||s.room==='school'){
  desk.paging=a.paging??(f.playedChime?12.12:0)
  desk.raised=a.raised
  desk.quietDesk=s.touchedSeat===8?8:0
  if(f.pickedUp){
   let t=smooth(0,.869,a.nightfall||0)
   desk.light.school=mix(1,.328+.035*cos(s.time*2.338),t)
  }
 }
}
