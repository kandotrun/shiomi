import {shopEye61} from '../cinema/shop61.ts'
import {lifting61} from '../play/rollers61.ts'
import {home58} from '../cinema/home58.ts'
import {look56} from '../cinema/live56.ts'
import {contact54,picture54,early54,seconds54} from '../play/leader54.ts'
import {doorScene59,walkout59} from '../cinema/porch59.ts'
import {homecoming59} from '../play/porch59.ts'
import {shadow52,pupil52,hide52,window53} from '../play/shadow52.ts'
import {dresser51} from '../play/project51.ts'
import {sleeveMotion} from '../play/assembly50.ts'
import {coralInsert} from '../place/morning.ts'
import {Cadence} from './cadence.ts'
import {inspect,propStage} from './closeup.js'
import {Renderer,camera,seaClip} from './render.js'
import {clamp,PI,sin,cos,lookDir,lookAt,smooth,angleDiff,blend,mix,floor,round,min,max,abs,sqrt,hypot} from '../core/math.ts'
import {playerAt,layout,side,farSide} from '../play/space.js'
import {$,popup} from '../interface/common.js'

const prints=Array.from({length:8},(_,j)=>['night',.038+.082*(j%2)-.168*floor(j/2),.261+.315*j,j%2,2.993])
 .concat(Array.from({length:7},(_,j)=>['home',-.112+.099*(j%2)-.106*floor(j/2),.287+.408*j,j%2,0]))
const radians=d=>d*PI/180
export class Lens{
 constructor(game){
  this.game=game
  this.cadence=new Cadence()
  this.t=0;this.queued=false
  this.quality=0
  this.auto=0;this.frames=[];this.tick=0;this.cam=null;this.open=1;this.fov=64
  this.wave=[100,100,0,0];this.lastWave=this.wave
  this.lastDraw=0;this.ready=false;this.hidden=0;this.override=false
 }
 async init(){
  let canvas=$('world')
  this.renderer=new Renderer(canvas,{quality:this.setting()})
  this.readout=document.createElement('output')
  this.readout.className='readout'
  this.readout.hidden=true
  this.readout.setAttribute('aria-live','off')
  canvas.after(this.readout)
  this.readings=[]
  canvas.addEventListener('webglcontextlost',e=>{
   e.preventDefault();this.game.autosave()
   this.game.fatal(Error('映像が途切れました。記録から再開できます。'))
  })
  let meter=document.querySelector('#loading .track i')
  await this.renderer.init(v=>{meter.style.width=Math.floor(v*88)+'%'})
  await this.load('night','home');this.ready=true
  meter.style.width='100%'
  this.render(.01,true)
  $('loading').className='dismiss'
  window.setTimeout(()=>{if($('loading').classList.contains('dismiss'))$('loading').hidden=true},520)
 }
 setting(){
  let q=this.game.options.quality
  return q==='high'||q==='ultra'?0:q==='normal'?1:q==='low'?2:clamp(this.auto+this.quality,0,2)
 }
 geometry(){
  const g=this.game
  if(g.options.geometry&&g.options.geometry!=='auto')return g.options.geometry
  if(g.options.quality==='ultra')return 'epic'
  return this.setting()===0?'fine':'compact'
 }
 anticipate(id){
  const r=this.renderer
  if(!id||r.rooms.has(id)||document.hidden)return
  r.geometry=this.geometry()
  r.load(id,true).catch(()=>{}) // a foreground request retries the download
 }
 async load(a,b){
  let render=this.renderer
  render.geometry=this.geometry()
  let n=this.loading=(this.loading||0)+1
  const [first,second]=await Promise.all([render.load(a),b?render.load(b):null])
  if(n!==this.loading)return
  this.a=first;this.b=second
  render.prune([a,b])
  this.skip=7;this.frames=[];this.refresh=true
 }
 select(s){
  if(s.room===this.b?.id)[this.a,this.b]=[this.b,this.a]
  if(!s.link)this.b=null
  this.open=s.link?1:0
 }
 disturb(x,z,f){
  this.lastWave=this.wave;this.wave=[x,z,0,f]
 }
 size(ratio){
  let q=this.setting(),W=innerWidth,H=innerHeight
  if(ratio){W=min(W,ratio*H);H=W/ratio}
  const ultra=this.game.options.quality==='ultra'
  let density=ultra?min(2.3,max(1.36,devicePixelRatio||1)):min(devicePixelRatio||1,[1.82,1.33,1.11][q])
  let limit=(ultra?8300000:[3870000,1630000,829000][q])*
    (this.game.options.quality==='auto'&&this.auto>2?.64:1)
  let scale=min(density,sqrt(limit/(W*H)))
  if(typeof __TEST__!=='undefined'&&__TEST__&&window.__scale)scale=window.__scale
  const w=max(16,round(W*scale)),h=max(16,round(H*scale))
  let primary=this.game.options.quality
  if((primary==='high'||ultra||primary==='auto'&&this.boost)&&!this.renderer.hd&&!this.renderer.pendingHD&&!this.renderer.failedHD){
   this.renderer.highDetail().then(ok=>{if(!ok)popup('高精細素材の読み込みに失敗しました。標準の素材で続けます。');this.refresh=true})
  }
  this.renderer.resize(w,h,q)
  this.aspect=w/h
 }
 performance(dt){
  let g=this.game
  if(this.skip){this.skip--;return}
  if(g.options.quality!=='auto'||!g.s||g.blocked||g.busy||dt<=0||dt>.71)return
  this.frames.push(dt)
  if(this.frames.length<68)return
  let median=this.frames.sort((a,b)=>a-b)[34]
  if(median<.027&&this.auto===0)this.boost=true
  if(median>.043&&this.auto<3){this.auto++;this.skip=20}
  this.frames=[]
 }
 drawStats(on,ms){
  const out=this.readout
  if(!on){out.hidden=true;this.readings.length=0;return}
  if(ms>0&&ms<260)this.readings.push(ms)
  if(this.readings.length<15&&!out.hidden)return
  out.hidden=false
  const {total,submitted,level}=this.renderer.stats
  const px=this.renderer.main
  const avg=this.readings.reduce((a,b)=>a+b,0)/this.readings.length
  this.readings.length=0
  const perf=Number.isFinite(avg)&&avg>0?Math.round(1000/avg)+' fps　'+avg.toFixed(1)+' ms':'計測中'
  const label={compact:'標準',fine:'高精細',cinema:'超高精細',epic:'最高',archive:'実験'}[level]
  const n=x=>x.toLocaleString('ja-JP')
  out.textContent=label+'　'+px.w+' × '+px.h+'　'+perf+'\n固定物　描画範囲 '+n(submitted)+' ／ 全体 '+n(total)+' 面'
 }
 hero(){
  let motion=this.game.options.noMotion?0:1,t=this.t,aspect=this.aspect
  let portrait=smooth(1.32,.51,aspect)
  let p=[-1.11+portrait*.43+sin(t*.197)*.046*motion,1.236+portrait*.111+.024*cos(t*.357)*motion,3.703+sin(t*.224)*.066*motion+portrait*.28]
  let cam=camera(p,.049-portrait*.207+.016*cos(t*.14)*motion,-.106+portrait*.028+.013*sin(t*.253)*motion,radians(57.5+portrait*25),aspect)
  return {cam,o:{time:t,exposure:.881*this.game.options.light,open:1,boat:[.463,1.559],feet:prints,ripple2:[.463,1.559,(t+.56)%2.69,.76]}}
 }
 play(dt){
  let g=this.game,s=g.s,t=this.t,p=s.player,r=side(s),o=g.options,a=s.ambient,flags=s.flags
  let bob=g.input.run||g.running?1.25:1
  const walk=g.stride||0,amp=o.noMotion?0:(g.bounce||0)*bob
  let x=p.x+cos(p.yaw)*sin(walk*PI)*.018*amp
  let y=p.y+sin(walk*PI*2+.84)*.018*amp+(o.noMotion?0:.004)*sin(t*2.179)
  let z=p.z-sin(p.yaw)*sin(walk*PI)*.018*amp
  let m=p.legs,weight=o.noMotion||!m?0:1
  this.sprint=mix(this.sprint||0,g.running?1:0,1-Math.exp(-dt*6.72))
  let f=this.fov+weight*(this.sprint*3.47+(m?.slide?1.82*smooth(0,.321,m.slide):0))
  let tall=smooth(1.25,.422,this.aspect)
  let bank=weight*((m?.lean||0)*.61+sin(walk*PI+.373)*.0065*amp)
  let nod=weight*(-.221*(m?.land||0)-.029*(m?.hand||0)+.0027*cos(walk*PI*2)*amp)
  let cam=camera([x,y,z],p.yaw,p.pitch+nod,radians(f+tall*21),this.aspect,.036,seaClip(s.room,s.link),bank)
  let fear=g.fear||0,lights={},wet=s.tide
  if(!flags.powerOn)lights.night=.79
  if(flags.firstCall&&!flags.ship)lights.night=.871+.044*cos(t*.711)
  let current=s.link&&this.open>.03
  let hook={[s.room]:!!current,[s.link]:!!current}
  if(flags.up)hook.home=true
  let desk={flags,time:t,fairTime:a.fairTime,open:this.open,placed:!!flags.placed,offhook:hook,simmer:!flags.noSteam,lamp:(s.lamp&&flags.adult)?1:0,exposure:.881*o.light,water:wet,light:lights,
   ripple:this.wave,ripple2:this.lastWave,feet:a.feet,alpha:g.alpha??1,fear:o.noMotion?fear*.15:fear,
   surface:wet[r],under:g.under||0}
  if(s.room==='lantern'||s.link==='lantern'){
   const d=s.link==='lantern'?-1:1
   desk.adult52=r==='lantern'?shadow52(p.x*d,y,p.z*d,p.yaw):hide52
   if(a.borrow52!=null&&!flags.dark52)desk.friend52=pupil52(s.time-a.borrow52,o.noMotion,a.down52==null?(flags.down52?2:-1):s.time-a.down52)
   desk.slide52=[+!o.noMotion,flags.twoSeats52?smooth(.3,1.167,s.time-(a.pair52??0)):0,flags.dark52 ? .031 : 1,o.noMotion?0:Math.floor(s.time*24)]
   if(flags.leader54){
    const q=g.trial?.kind==='pair54'?g.trial:null
    const play=q?q.t:seconds54+s.time-(a.held54??s.time)
    const reaching=a.right54==null?-1:s.time-a.right54
    Object.assign(desk,picture54(play,q?.gait54??early54,o.noMotion,reaching))
    desk.slide52[0]=o.noMotion?-.0001:-1
    if(!q)desk.adult52=contact54(desk.adult52,a.three54==null?-1:s.time-a.three54,o.noMotion)
    else desk.adult52=hide52
    if(flags.live54)desk.live54=s.time-(a.live54??s.time)
   }
   if(flags.hall53){
    const age=s.time-(a.hall53??-3)
    const away=a.receipt53!=null?smooth(.528,2.461,s.time-a.receipt53):0
    desk.hall53=window53(age,1-away*.457,1-away,o.noMotion)
    if(a.receipt53!=null)desk.receipt53=s.time-a.receipt53
   }
   if(a.pair52!=null)desk.pair52=s.time-a.pair52
  }
  if(r==='choir'||s.link==='choir')desk.salute=sleeveMotion(s.time,a.press50,a.lift50,a.lower50,a.oneSleeve50,!!flags.timeboard50,!!flags.quiet50,!!flags.straight50)
  if(desk.salute){
   desk.slide51=dresser51(s.time,a.gate51,a.motor51!=null||!!flags.machine51,!!flags.exposed51,!!o.assist)
   if(a.runout51!=null)desk.runout51=s.time-a.runout51
   if(a.carry51!=null)desk.carry51=s.time-a.carry51
  }
  if(a.boat!==undefined&&!s.items.some(i=>i.id==='ship')&&s.chapter===1){
   let d=smooth(.2,3.271,a.boat)
   desk.boat=[.373*d+.156*sin(PI*d),1.578*d+.109*(1-d)]
  }
  if(!p.child){
   let q=p.legs
   this.run=mix(this.run||0,(g.running?1:0)*(g.bounce||0),1-Math.exp(-dt*8))
   desk.body={m:q,run:this.run,stride:g.stride,flash:!!desk.lamp}
  }
  g.setDressing?.(desk)
  if(r==='lantern'&&g.current?.op==='focus'&&g.current.where==='lantern.penny53'){
   // Stay on the floor for the last ten-yen piece. No movement of
   // the player's body or the line of interaction is needed for this insert.
   const a=desk.receipt53??3,k=o.noMotion?1:smooth(.21,1.31,a)
   const eye=[3.372,.218-.083*k,10.788+.069*k]
   const Y=lookAt(eye,[3.351,.011,10.952+.168*(1-k)])
   cam=camera(eye,Y[0],Y[1],radians(28-7.37*k),this.aspect,.018,67,-.054+.06*k)
   delete desk.body
  }
  if(r==='table58'&&s.active==='kitchenCall58'){
   hook.table58=!flags.backDown58
   const k=g.current?.key
   if(k==='runUp58'||k==='twoBig58'){
    desk.wave58=(k==='runUp58'?0:2.37)+g.duration
    desk.still58=o.noMotion
   }
  }
  if(r==='onair'||r==='table58'){
   const cut=(r==='onair'?look56:home58)(s.active,g.current,g.duration,g.until,o.noMotion)
   if(cut){
    const [yaw,pitch]=lookAt(cut.p,cut.q)
    cam=camera(cut.p,yaw,pitch,radians(cut.l+tall*14),this.aspect,.013,69,cut.roll)
    delete desk.body
   }
  }
  if(r==='shop61'){
   const lift=g.trial?.lift61
   if(lift){
    const k=lifting61(lift,o.noMotion)
    const [yaw,pitch]=lookAt(k.eye,k.point)
    cam=camera(k.eye,yaw,pitch,radians(k.fov+tall*11),this.aspect,.014,124,k.roll)
    desk.lift=lift.height
    desk.interlock=[k.reach,k.release]
    delete desk.body
   }else{
    const shot=shopEye61(s.active,g.current,g.duration,g.until,o.noMotion,flags.raised61)
    if(shot){
     const [yaw,pitch]=lookAt(shot.p,shot.q)
     cam=camera(shot.p,yaw,pitch,radians(shot.l+tall*14),this.aspect,.012,136,shot.roll)
     desk.cine={focus:shot.focus,iris:shot.iris,curve:.005,edge:Math.max(2.25,Math.hypot(1,this.aspect)+.18),tide:0,chroma:.951,stain:.217,sun:-.099,halo:.556,mist:.017}
     if(shot.extra){
      desk.extra=shot.extra
      desk.lid61=shot.lid61
     }
     delete desk.body
    }
   }
  }
  const tableTalk=s.active==='visitor59'||s.active==='place59'
  if(r==='table58'&&s.active==='street59'){
   const eye=walkout59(g.current,g.duration,g.until,o.noMotion)
   if(eye){
    const [yaw,pitch]=lookAt(eye.p,eye.q)
    cam=camera(eye.p,yaw,pitch,radians(eye.l+tall*14),this.aspect,.016,73,eye.roll)
    delete desk.body
   }
  }
  if(r==='table58'&&a.cut59&&flags.dad59&&s.active!=='finalWire58'&&!flags.hungCoat59&&!tableTalk){
   const {divers,lighting}=doorScene59(a.cut59.score,a.cut59.when,s.time,o.noMotion,a.cut59)
   desk.divers=divers
   desk.lighting=lighting
  }
  if(r==='table58'&&(s.active==='finalWire58'||tableTalk)&&!flags.hungCoat59){
   const k59=g.trial?.kind==='homecoming59'?g.trial:null,past=k59?null:a.cut59
   if(k59||s.link==='walkway'||g.current?.to==='walkway'||past){
    const {eye,divers,bright,lighting}=doorScene59(k59?.sc59||past?.score||homecoming59(flags),k59?.t??past?.when??0,s.time,o.noMotion,past,g.current,g.duration,g.until,a.imitate59)
    desk.divers=divers
    desk.light.table58=bright
    desk.light.walkway=bright
    desk.lighting=lighting
    hook.table58=!!s.link&&!past
    const [ya,pi]=lookAt(eye.p,eye.q)
    cam=camera(eye.p,ya,pi,radians(eye.l+tall*14),this.aspect,.013,196,eye.roll)
    delete desk.body
   }
  }
  if(desk.lipClose!=null){
   const i=coralInsert(desk,x,y,z,p.yaw,p.pitch+nod,f+tall*21,o.noMotion)
   if(i){
    cam=camera(i.eye,i.yaw,i.pitch,radians(i.lens),this.aspect,.036,67)
    if(i.hold>.14)delete desk.body
   }
  }
  return {cam,o:desk}
 }
 async examine(u){
  this.scope=null;this.onStand=true;this.refresh=true
  const id=propStage(u)
  if(!id)return
  const serial=this.loading
  const active=()=>u===this.game.tool&&this.game.modal&&serial===this.loading
  try{
   let shape=await this.renderer.load(id)
   if(!active())return
   this.scope={u,shape}
   this.refresh=true
   this.render(.001,true)
   $('action').classList.remove('acquiring','blind')
  }catch(err){
   if(!active())return
   console.warn('Closeup:',err)
   $('action').className='blind'
   this.scope=null;this.refresh=true
  }
 }
 render(dt,force=false,stamp=performance.now()){
  if(this.game.cinema?.active){this.game.cinema.paint(force);return}
  if(!this.ready||!this.a||document.hidden)return
  if(typeof __TEST__!=='undefined'&&__TEST__&&window.__freeze&&!force)return
  const g=this.game
  if(g.busy&&!force)return
  const menu=!g.s,paused=!menu&&g.paused
  this.t+=paused?0:dt
  if(!paused){this.wave[2]+=dt;if(this.lastWave!==this.wave)this.lastWave[2]+=dt}
  const skip=Date.now()-this.lastDraw
  const close=this.scope&&g.tool===this.scope.u&&g.modal&&propStage(g.tool)
  const limited=!menu&&!paused&&(close||!g.modal)
  if(!this.cadence.due(stamp,limited?g.options.cap:'native',force||this.refresh))return
  let target=paused?1573:menu?35:close?0:g.modal?411:0
  if(skip<target&&!force&&!this.refresh)return
  this.lastDraw=Date.now();this.refresh=false
  this.size()
  let {cam,o}=menu?this.hero():close?inspect(this,dt):this.play(dt)
  this.cam=cam
  o.temporal=g.options.temporal&&!g.modal&&!paused
  o.geometry=this.geometry()
  this.renderer.draw(cam,close?this.scope.shape:this.a,close?null:this.b,o)
  if(!menu&&!paused)g.hud.update(cam,dt)
  this.drawStats(g.options.performance&&!paused&&!menu&&!g.modal,skip)
 }
}
