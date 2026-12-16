import {handSwitch,relayDelay,stepFromDesk} from './play/splice46.ts'
import {Shoes,floorSound} from './audio/treads.ts'
import {tap572,onPaper572} from './play/visitor.ts'
import {align49} from './play/hoist49.ts'
import {towardGate48} from './play/tread48.ts'
import {advanceTo47} from './play/clap47.ts'
import {startOnPaper} from './play/gangway.ts'
import {mark41,bottom41} from './play/lid.ts'
import {cartPath} from './play/proof.ts'
import {thaw} from './interface/frost.js'
import {clamp,smooth,dist,mix,angleDiff,abs,min,max,PI,cos,sin,lookAt,lookDir,sub,dot,norm} from './core/math.ts'
import {runMotion,lessonFor,restartAt} from './play/runner.js'
import {propStage} from './graphics/closeup.js'
import {Cinema} from './cinema/screen.js'
import {Lens} from './graphics/lens.js'
import {Input,directionAt} from './play/controls.js'
import {Swash,shelterAt} from './audio/shore.ts'
import {Sound} from './audio/mix.js'
import {timing} from './audio/timing.js'
import {side,rot,layout,walk,playerAt,walkAt,farSide} from './play/space.js'
import {outcome} from './story/remains.ts'
import {pump,done,connect,automatic,posOf,objective,respond,arrive,canAbort,disconnectReason,flag,afford} from './play/director.js'
import {startTrial,tickTrial,endTrial,trialAcceptsActivate} from './play/trials.js'
import {hush} from './play/lullaby.ts'
import {tickWorld,setDressing} from './play/drama.js'
import {freshPuzzle} from './play/puzzles.js'
import * as slots from './play/save.js'
import {chapters} from './story/index.js'
import {phoneId,roomName} from './story/places.js'
import {cut} from './story/language.js'
import {Panels} from './interface/panels.js'
import {Hud,showLine,slate} from './interface/hud.js'
import {work,dialPage,documentPage,takePage} from './interface/work.js'
import {$,showFatal,esc,popup,choice,shotButton as btn} from './interface/common.js'
const cap=n=>clamp(n,-1.451,1.451)
import {returnWater} from './play/current.ts'
import {resetRace} from './play/race.js'
import {rewindWire} from './play/hangUp.ts'
import {rewind57} from './play/tension57.ts'
import {reset14} from './play/gantry14.ts'
import {releaseLine} from './play/handrail.ts'
import {resetHunt} from './play/hunt.js'
class Game extends Panels{
 constructor(){
  super()
  this.options=slots.options()
  this.pages=[]
  this.audio=new Sound()
  this.input=new Input(this);this.lens=new Lens(this);this.hud=new Hud(this)
  this.cinema=new Cinema(this)
  this.reset()
 }
 reset(){
  if(this.cinema.active)this.cinema.clear()
  this.huntText=''
  this.rolling=0
  this.s=this.current=this.tool=this.trial=this.target=null
  this.busy=this.modal=this.ended=this.interrupted=this.pendingSave=this.ringing=false
  this.shoes=new Shoes()
  this.lastFrame=this.duration=this.walked=this.bounce=this.fear=this.stride=this.swing=this.under=0
  this.lastRing=-10;this.lastKey='';this.pages=[]
  this.input.reset();this.input.release();this.input.run=false
  this.lens.open=1;this.lens.fov=64;this.lens.scope=null
  $('action').className=''
  this.alpha=1;this.black=false;this.lastSave=0
  $('hud').replaceChildren();$('action').replaceChildren();$('caption').replaceChildren();$('frame').className=''
  $('hud').hidden=true;$('hud').inert=false
  $('flash').style.opacity='0'
  this.audio.stopVoice()
 }
 async init(){
  this.applySettings()
  await this.lens.init()
  this.view()
  window.addEventListener('resize',()=>{this.lens.refresh=true})
  this.frame=stamp=>{
   try{
    let d=this.lastFrame?max(0,(stamp-this.lastFrame)*.001):.016
    this.lastFrame=stamp
    if(!document.hidden){
     this.lens.performance(d)
     let dt=min(.273,d)
     if(this.cinema.active){this.cinema.update(d);this.cinema.paint()}
     else if(this.ended)this.tickEnd(dt)
     else if(this.s&&!this.paused&&!this.busy)this.play(dt,d)
     if(!this.cinema.active)this.lens.render(dt,false,stamp)
    }
   }catch(e){this.fatal(e)}
   if(!this.stopped)requestAnimationFrame(this.frame)
  }
  requestAnimationFrame(this.frame)
 }
 fatal(e){
  if(this.stopped)return
  this.stopped=true;this.input.release();this.audio.pause(true)
  showFatal(e)
 }
 enableSound(){
  if(!this.audio.ctx)this.audio.start(this.options)
  else if(this.audio.ctx.state!=='running')this.audio.pause(false)
  if(!this.s&&!this.cinema.active)this.audio.playMusic('depths')
 }
 async load(a,b,then=()=>{}){
  this.busy=true
  let tag=this.loadTag={}
  clearTimeout(this.callTimer)
  this.callTimer=setTimeout(()=>{
   if(this.busy&&this.loadTag===tag)popup('回線をつないでいます……',3.1)
  },1021)
  try{
   await this.lens.load(a,b)
   if(this.loadTag!==tag)return
   this.busy=false;this.lastFrame=0;this.lens.refresh=true
   then()
  }catch(e){this.fatal(e)}
  finally{if(this.loadTag===tag)clearTimeout(this.callTimer)}
 }
 home(){
  this.autosave()
  this.reset();this.audio.playMusic('depths')
  this.load('night','home',()=>this.view())
 }
 begin(s,first=false){
  this.reset();this.atLastPage=false;this.s=s;this.enableSound()
  this.input.capture(true)
  this.load(s.room,s.link,()=>{
   this.lens.select(s);this.hud.mount()
   if(s.ending&&outcome(s.ending)){this.finish(s.ending,true);return}
   this.view()
   this.updateQueue()
   // The retained side of a call is already resident during normal play.
   // After a restore it has to be rebuilt before a mid-jump redial.
   if(!s.link&&s.redial&&s.contacts.includes(s.redial))this.lens.anticipate(s.redial)
   if(first)slots.save(s,'chapter1')
   this.autosave()
  })
 }
 autosave(){
  if(!this.s||this.ended||this.s.ending||this.busy)return
  this.pendingSave=false
  this.lastSave=this.s.time
  if(!slots.save(this.s)&&!this.warned){
   this.warned=true;popup('自動保存ができません。この画面を閉じると記録が失われます。',7)
  }
 }
 wave(x,z,f=.843){this.lens.disturb(x,z,f)}
 event(e){
  if(e.op==='sound')this.audio.play(e.id)
  else if(e.op==='done'){this.pendingSave=true;this.hud.start()}
  else if(e.op==='next'){this.saveChapter=e.number;this.pendingSave=true}
  else if(e.op==='event'){
   if(e.id==='black')this.black=true
   if(e.id==='daybreak59'){this.black=false;this.alpha=.018}
   if(e.id==='past'){this.black=false;this.alpha=.018}
   if(e.id==='track')this.audio.playMusic(e.data)
   if(e.id==='sail')this.wave(.071,.219,1.29)
   if(e.id==='flash')this.fear=.98
   if(e.id==='face')this.look(e.data)
  }
 }
 look(where){
  let p=this.s.player
  ;[p.yaw,p.pitch]=lookAt(playerAt(this.s),posOf(this.s,where))
 }
 voice(e){
  if(e.sound)this.audio.play(e.sound)
  showLine(e,this.options)
  let hold=timing[e.key]||0,secs=hold/(e.filter==='deep'?.908:1)
  this.until=max(secs+.381,(1.351+(e.text?.length||0)*.081)*this.options.speed)
  if(e.key){
   this.waitVoice=true
   this.audio.speak(e.key,e.filter,e.pan??0).finally(()=>{if(this.current===e)this.waitVoice=false})
  }
 }
 finish(id,restored=false){
  const s=this.s
  if(!outcome(id))throw Error('Unknown ending')
  if(!restored){
   // Commit the final interaction before the credits. Closing the tab,
   // replaying a film or returning to the porch must never lose the entry.
   done(s)
   if(pump(s)!==null)throw Error('A line after the end')
   s.ending=id
   s.active=s.source=s.guidance=null
   slots.remember(s,id)
   slots.save(s)
  }
  this.ended=this.black=true;this.current=null;this.rolling=0
  this.pendingSave=this.interrupted=this.modal=false
  this.input.reset();this.input.release()
  this.audio.stopVoice()
  this.audio.playMusic('daybreak',.261)
  this.alpha=0
  $('action').replaceChildren();$('caption').replaceChildren();$('hud').hidden=true
  $('frame').className=''
  this.pages=[restored?'farewell':'reelEnd']
  this.view()
 }
 updateQueue(){
  if(this.busy||!this.s)return
  const s=this.s
  this.current=null;this.duration=0;this.until=0;this.waitVoice=false
  let e=pump(s,ev=>this.event(ev))
  if(this.saveChapter){
   slots.save(s,'chapter'+this.saveChapter);this.saveChapter=null
  }
  if(this.pendingSave)this.autosave()
  if(!e){
   if(s.flags.farEnd14&&!objective(s)&&!this.atLastPage&&!this.paused){
    this.atLastPage=true;this.autosave();this.menu('lastPage');return
   }
   this.input.capture()
   const soon=objective(s)?.program.find(v=>v.op==='puzzle'||v.op==='dial')
   if(soon)this.lens.anticipate(soon.op==='dial'?'dialclose':propStage(freshPuzzle(soon.id)))
   return
  }
  if(e.op==='move'){
   done(s);this.alpha=.01;this.lens.select(s)
   this.load(s.room,s.link,()=>{this.pendingSave=true;this.updateQueue()})
   return
  }
  if(e.op==='door'&&s.link&&e.to&&s.link!==e.to){
   s.q.unshift(cut('switch'));return this.updateQueue()
  }
  if(e.op==='door'&&((!e.to&&!s.link)||(s.link===e.to&&s.room!==e.to))){
   s.q.shift();return this.updateQueue()
  }
  if(e.op==='door'&&e.to&&e.to!==s.room&&this.lens.b?.id!==e.to){
   this.load(s.room,e.to,()=>this.updateQueue());return
  }
  this.current=e
  this.audio.preload(s.q.slice(0,7).map(e=>e.key))
  // Only look along an already committed sequence (no unchosen branches).
  // Prepare the far side while picking the line up / reading / listening.
  const target=s.q.slice(1).find(v=>v.op==='move'||v.op==='door'&&v.to)
  if(target&&e.op!=='puzzle'&&e.op!=='dial')this.lens.anticipate(target.room||target.to)
  let content=''
  switch(e.op){
   case 'film':this.cinema.begin(e.id);return
   case 'slate':
    this.until=e.time*this.options.speed
    content=slate(e);break
   case 'say':this.voice(e);break
   case 'note':this.audio.play('folio');content=documentPage(e);break
   case 'take':this.audio.play('paper');content=takePage(e);break
   case 'focus':{
    let p=s.player,origin=playerAt(s)
    let dest=posOf(s,e.where),[y,x]=lookAt(origin,dest)
    this.motion=[p.yaw,p.pitch,angleDiff(y,p.yaw),x,this.lens.fov,p.x,p.z]
    this.until=e.len
    if(e.beat)this.audio.play(e.beat)
    break
   }
   case 'door':{
    const op=!!e.to
    const winding=handSwitch(side(s),s.player.z,s.flags,!s.active)
    this.until=winding?relayDelay:op?1.046:e.how==='direct'?.368:e.how==='switch'?.372:.731
    this.lens.open=op?0:1
    if(!op&&abs(s.player.z)<.467){
     let d=s.player.z<0?-1:1;s.player.z=.47*d
    }
    this.audio.play(op?'connected':'hook')
    if(winding){
     this.audio.play(op?'pull46':'free46',op?.191:-.123,.715)
     this.audio.play('splash',op?.171:-.094,.493)
    }else this.audio.play(op?'hinge':'slam',0,.762)
    if(s.room==='shaft'&&s.flags.weight14&&!s.flags.dripping14)this.audio.play(op===!!s.flags.rider14?'haul14':'clackLow',.113,.835)
    this.wave(0,.1,1.393)
    break
   }
   case 'option':
    content=choice(esc(e.title),esc(e.text),e.choices.map(([label],i)=>btn('answer',esc(label),'plain','data-index="'+i+'"')).join(''));break
   case 'bookcall':case 'dial':
    this.audio.play('pickup');this.tool={numbers:'',reply:''};content=dialPage(s,e,this.tool);break
   case 'puzzle':{
    this.tool=freshPuzzle(e.id);content=work(this.tool);break
   }
   case 'trial':startTrial(this,e);break
   case 'end':this.finish(e.id);return
   default:throw Error('unhandled action '+e.op)
  }
  this.modal=!!content
  if(content){
   $('frame').classList.toggle('framed',e.op==='slate')
   $('hud').hidden=true
   this.input.reset();this.input.release()
   $('action').innerHTML=content
   thaw(this.tool)
   $('action').className=propStage(this.tool)?'acquiring':''
   this.lens.examine(this.tool).then(()=>{if(target&&this.current===e)this.lens.anticipate(target.room||target.to)})
   $('hud').inert=true
  }else this.input.capture()
 }
 advance(ans){
  if(!this.current||this.paused||this.busy)return
  const e=this.current,s=this.s
  if(e.op==='film'&&this.cinema.active){this.cinema.finish();return}
  if(e.op==='say'||e.op==='trial'){
   this.audio.stopVoice();showLine(null)
  }
  if(e.op==='puzzle')this.audio.stopVoice()
  if(e.op==='focus')this.focus(1)
  done(s,ans)
  if(e.op==='door'){
   this.lens.select(s);this.hud.start();this.pendingSave=true
   if(!s.link){this.lens.wave=[100,100,0,0];this.lens.lastWave=this.lens.wave}
  }
  if(this.modal){
   this.modal=false;$('action').replaceChildren();$('hud').inert=false
   this.lens.refresh=true
  }
  this.tool=null;this.trial=null;this.lens.scope=null;$('action').className=''
  this.updateQueue()
 }
 focus(t){
  let a=this.motion,p=this.s.player,e=this.current,k=smooth(0,.936,t)
  const cart=this.s.ambient.cart
  if(cart&&t<1&&['rollEast','rollWest'].includes(e.beat)&&!this.options.noMotion){
   const [x,y,z]=cartPath(cart.side==='west',cart.t+.083)
   const side=this.s.link===e.where.split('.')[0]?-1:1
   const [yaw,pitch]=lookAt(playerAt(this.s),[side*x,y+.232,side*z])
   const follow=smooth(0,.211,t),finish=smooth(.831,1,t)
   const ideal=a[0]+a[2]*k
   // Allow a player to stand over the cart without a 180-degree camera snap.
   const weight=follow*(1-finish)
   p.yaw=ideal+clamp(angleDiff(yaw,ideal),-.744,.744)*weight*smooth(-1.561,-1.334,pitch)
   p.pitch=cap(mix(mix(a[1],a[3],k),pitch,weight))
   this.lens.fov=mix(a[4],e.fov,k)+7*sin(PI*t)
   return
  }
  if(this.options.noMotion)k=t>.4?1:0
  if(e.where==='choir.handle49'&&e.beat==='chain'){
   const [x,z]=align49(a[5],a[6],this.options.noMotion?k:t,this.s.link==='choir'?-1:1)
   p.x=x;p.z=z
   if(p.legs){p.legs.vx=0;p.legs.vz=0}
   const [turn,rise]=lookAt(playerAt(this.s),posOf(this.s,e.where))
   a[2]=angleDiff(turn,a[0]);a[3]=rise
  }
  if(e.where==='choir.stile48'&&this.s.room==='choir'){
   const [x,z]=towardGate48(a[5],a[6],this.options.noMotion?k:t)
   p.x=x;p.z=z
   if(p.legs){p.legs.vx=0;p.legs.vz=0}
   const [turn,rise]=lookAt(playerAt(this.s),posOf(this.s,e.where))
   a[2]=angleDiff(turn,a[0]);a[3]=rise
  }
  if(e.where==='choir.window47'&&e.beat==='clackLow'&&this.s.room==='choir'){
   const [x,z]=advanceTo47(a[5],a[6],this.options.noMotion?k:t)
   p.x=x;p.z=z
   if(p.legs){p.legs.vx=0;p.legs.vz=0}
   const [turn,rise]=lookAt(playerAt(this.s),posOf(this.s,e.where))
   a[2]=angleDiff(turn,a[0]);a[3]=rise
  }
  if(e.where==='choir.crown46'&&this.s.room==='studio'&&this.s.link==='choir'){
   const [x,z]=stepFromDesk(a[5],a[6],this.options.noMotion? k : t*1.107)
   p.x=x;p.z=z
   if(p.legs){p.legs.vx=0;p.legs.vz=0}
   const [turn,rise]=lookAt(playerAt(this.s),posOf(this.s,e.where))
   a[2]=angleDiff(turn,a[0]);a[3]=rise
  }
  if(e.where==='studio.mat572'&&e.beat==='bare'){
   const sign=this.s.link==='studio'?-1:1
   p.x=mix(a[5],startOnPaper[0]*sign,k)
   p.z=mix(a[6],startOnPaper[2]*sign,k)
   const [y,x]=lookAt(playerAt(this.s),posOf(this.s,e.where))
   a[2]=angleDiff(y,a[0]);a[3]=x
  }
  const back=e.where==='basin.returnEye41'
  if(back||e.where==='basin.chain41'&&e.beat==='scrape'){
   // Step up to the lip. At the crank the rim occludes the plug when
   // the water falls. The toe mark leaves 20 cm above the collision seam.
   const stop=back?mark41.stepBack:mark41.lip
   const sign=this.s.link==='basin'?-1:1
   p.x=mix(a[5],stop[0]*sign,k)
   p.z=mix(a[6],stop[2]*sign,k)
   if(p.legs){p.legs.vx=0;p.legs.vz=0}
   if(back){
    const [y,x]=lookAt(playerAt(this.s),posOf(this.s,e.where))
    a[2]=angleDiff(y,a[0]);a[3]=x
   }
  }
  p.yaw=a[0]+a[2]*k;p.pitch=cap(mix(a[1],a[3],k))
  this.lens.fov=mix(a[4],e.fov,k)
 }
 tickWorld(dt,m,axes){tickWorld(this,dt,m,axes)}
 setDressing(desk){setDressing(this,desk)}
 trialCanMove(){return this.trial?.move||this.current?.op==='door'&&!this.s.active&&this.s.flags.adult}
 stopTrial(){endTrial(this)}
 activate(x,y){
  if(this.busy||this.paused||!this.s||this.ended||this.s.loss)return false
  this.enableSound()
  const e=this.current
  if(e){
   if(e.op==='say'||e.op==='slate'||e.op==='note'||e.op==='take'){
    if(this.duration>.127||e.op!=='say')this.advance()
   }else if(e.op==='trial'&&trialAcceptsActivate(this.trial?.kind))this.stopTrial()
   else if(e.op==='focus'&&this.duration>.26)this.advance()
   return true
  }
  const cam=this.lens.cam
  if(!cam)return
  let hit
  if(x!=null)hit=this.hud.actionAt(cam.pos,directionAt(cam,x,y),this.input.touch)
  if(!hit)hit=this.hud.actionAt(cam.pos,lookDir(cam.ry,cam.rx),this.input.touch)
  if(!hit)return false
  return this.interact(hit.room,hit.id)
 }
 interact(r,id){
  // On the sill the decision has not been made. This is a distinct
  // bookmark; normal saves after the cut must keep their consequence.
  if(r==='table58'&&id==='front58'&&this.s.flags.kitchenCall58&&!this.s.flags.finalWire58&&!this.s.active)
   slots.save(this.s,'threshold59')
  if(!respond(this.s,r,id))return false
  this.updateQueue();return true
 }
 play(dt,raw){
  let s=this.s,o=this.options,e=this.current,a=s.ambient
  s.time+=min(raw,.834)
  const room=side(s),g=layout(room),p=s.player
  if(this.modal&&e?.op!=='slate')return
  if(s.loss){this.resurface(dt);return}
  if(a.boat!==undefined&&a.boat<5)a.boat+=dt
  this.alpha=mix(this.alpha,this.black?.002:1,1-Math.exp(-dt*3))
  this.fear*=Math.exp(-dt*1.615)
  if(!e||e.op!=='focus')this.lens.fov=mix(this.lens.fov,64,1-Math.exp(-dt*3))
  $('frame').classList.toggle('framed',!!(e&&['focus','move','slate'].includes(e.op)))
  // A starter cord is in the free hand: using it must not arrest a jump in mid-air.
  let handCall=e?.op==='door'&&!s.active&&s.flags.adult
  let axes=this.input.motion(dt),moving=!e||handCall||e.op==='trial'&&this.trialCanMove(),looking=moving||e?.op==='say'||!!this.trial?.look
  if(looking){p.yaw+=axes.yaw;p.pitch=cap(p.pitch+axes.pitch)}
  if(!moving){
   axes.x=axes.z=0;axes.jump=axes.hold=axes.slide=false
   if(this.trial?.kind==='turn14')this.trial.duck=axes.duck
   else axes.duck=false
  }
  let m=runMotion(s,dt,axes,this.lens.open,this.speed??1,o.assist)
  this.lesson=(!s.flags.runIn||s.chapter>1)?lessonFor(s,o):''
  if(s.flags.runIn&&!s.flags.woke&&side(s)==='shaft'&&!e){this.fear=.4;this.lesson='扉の向こうへ'}
  for(let impact of m.effects)this.moved(impact)
  if(s.loss)return
  this.running=!!(m.distance&&axes.run&&!p.child)
  const stride=p.child?.441:axes.run?.777:.609
  this.bounce=mix(this.bounce,m.steps>.005?1:0,1-Math.exp(-dt*9))
  this.stride+=m.steps/stride
  this.walked+=m.steps
  if(m.distance>.001){s.walking+=dt;s.meters+=m.distance}
  const pacing=this.trial?.kind==='pace572'
  const wet=m.ground==='wet'||(s.tide[room]||-.1)>.003
  if(!pacing){
   const surface=floorSound(m.ground,p.child,wet,room==='harbor'||room==='pier')
   const contact=this.shoes.walk(dt,m.steps,surface,p.child,axes.duck)
   if(contact)this.audio.tread(contact,wet?'wet':m.ground)
  }
  if(this.walked>stride){
   this.walked%=stride
   this.swing=this.swing?0:1
   const volume=axes.duck?.224:p.child?.422:.637
   const paper=room==='studio'&&s.flags.farEnd14&&onPaper572(p.x,p.z)
   // The visitor must reproduce the exact tap interval heard in this puzzle.
   if(pacing)this.audio.play(wet?'wet':m.ground,this.swing?.173:-.173,volume)
   if(paper)this.audio.play('paper',0,volume*.78)
   if(pacing)tap572(this.trial,p.x,p.z,volume,false,p.yaw,p.legs?.base??0)
   if(room==='basin'&&s.flags.dry41&&p.y<bottom41+2.1&&!s.flags.shoeHole41&&!axes.duck&&this.swing){
    this.audio.play('behindMe',.521*sin(3*this.stride),axes.run?.565:.427)
   }
   if(wet||g.isSea||room==='harbor'||room==='pier')this.wave(p.x+(this.swing?.087:-.087),p.z,axes.run?1.09:.69)
  }
  if(room!==m.space){
   arrive(s,m.space);this.autosave()
   this.audio.play('line',0,.32)
  }
  this.ambience(dt)
  if(!this.current&&automatic(s)){this.updateQueue();return}
  this.tickWorld?.(dt,m,axes)
  if(this.current!==e||s.loss)return
  if(e){
   let real=min(raw,1)
   this.duration+=e.op==='focus'||e.op==='door'?dt:real
   if(e.op==='say'&&this.waitVoice&&this.duration<3)this.until+=real
   if(e.op==='trial'){tickTrial(this,min(.536,raw));return}
   let t=this.duration/max(.1,this.until)
   if(e.op==='focus')this.focus(t)
   if(e.op==='door')this.lens.open=e.to?smooth(.12,1,t):1-smooth(0,.92,t)
   if(this.until&&t>=1)this.advance()
  }else if(s.time-this.lastSave>31)this.autosave()
 }
 moved(e){
  const s=this.s,a=this.audio,m=s.player.legs
  s.athletics||={}
  if(e.type==='anchor'){
   if(e.n>=3&&e.n<=12&&side(s)==='basin'&&s.flags.dry41&&!s.flags.onDrain41){
    a.play('returnDial'+(12-e.n),.18*cos(e.n*.7),.676)
   }
   this.pendingSave=true
   if(!this.current)this.autosave()
   return
  }
  if(['jump','vault','climb','slide','fall','swing'].includes(e.type))s.athletics[e.type]=(s.athletics[e.type]||0)+1
  if(['jump','vault','climb','swing'].includes(e.type))this.input.buffer=0
  if(e.type==='slide')this.input.crouchPress=0
  if(e.type==='gust50')a.play('gust50',0,.79)
  if(e.type==='pip48'){
   a.play('pip48',0,.91)
   if(s.flags.fatherHere572||s.flags.guestHere572)a.play(s.flags.guestHere572?'below14':'boot',-.46,.452)
   return
  }
  if(e.type==='swing'){a.play('vault');a.play('clackHigh',.036,.72);a.play('hinge',.118,.53);return}
  if(e.type==='sheaves'){a.play('sheaves',.021,e.speed/15);return}
  if(e.type==='brake'){a.play('brake');return}
  if(e.type==='letGo'){a.play('jump',0,.73);a.play('scrape',.07,.314);return}
  if(e.type==='land'){
   if(this.trial?.kind==='pace572'){
    tap572(this.trial,s.player.x,s.player.z,e.strength+.312,true,s.player.yaw,m.base??0)
    a.play(m.last||'boot',0,e.strength+.192)
   }else{
    const room=side(s),floor=m.last||'hard',wet=(s.tide[room]||0)>.003
    const surface=floorSound(floor,s.player.child,wet,room==='harbor'||room==='pier')
    a.tread(this.shoes.land(surface,e.strength),wet?'wet':floor)
   }
   if(layout(side(s)).isSea||side(s)==='harbor'||side(s)==='pier')this.wave(s.player.x,s.player.z,e.strength)
   return
  }
  if(e.type==='fall'){
   a.play('splash');a.play('pressure',0,.89);this.input.reset()
  }else a.play(e.type)
 }
 resurface(dt){
  let s=this.s,l=s.loss
  l.t+=dt
  if(l.caught){
   this.fear=.887;this.under=smooth(.019,.318,l.t)
   this.alpha=1-smooth(.081,.398,l.t)
   if(l.t<.946)return
  }
  if(l.t<.49){
   this.under=smooth(0,.28,l.t);this.alpha=1-smooth(.094,.49,l.t)
   s.player.y-=dt*1.42
  }else{
   this.input.reset()
   if(s.risk?.id==='relayRun'&&(!s.safe||!(s.safe.duct>=3))){s.safe||={};s.safe.duct=3}
   if(s.risk?.id==='trunk'&&l.room==='deep'){
    rewindWire(s.risk)
    if(s.link){connect(s,null);this.lens.open=0}
   }
   if(l.room==='shaft')reset14(s.flags,s.ambient,s.safe?.shaft)
   if(l.room==='lastline'&&rewind57(s)&&s.link){connect(s,null);this.lens.open=0}
   restartAt(s)
   resetHunt(s)
   resetRace(s)
   if(s.risk?.id==='surge'&&l.room==='intake')s.tide.intake=returnWater(s.risk)
   if(l.surge)popup('水に足を取られた。水位標まで着いたらＱで電話を切ろう。',4.154)
   if(s.risk?.id==='sleeper')hush(s.risk)
   if(l.missedRung)popup('数字の順にひとつずつ降りよう。橙のところは助走をつけて跳ぶ。',4.58)
   else if(l.haul57)popup('０から、赤い板を三枚。最後の白い輪に着いたら、すぐＱ。',5.173)
   else if(l.wire){
    popup('三つ目のベルで線が下りる。青い台の次まで跳んだら、Ｑですぐに切ろう。',5.04)
   }else if(l.hush){
    popup('床の下で目を覚ました。壁を渡るときはＣを押したまま歩こう。足音がしたら、静かになるまで止まる。',5.18)
   }else if(l.handrail&&s.risk?.id==='handrail'){
    releaseLine(s.risk)
    popup('通話を切ると足音が遠ざかる。Ｑで切るか、低い扉の下まで走り切ろう。',5.02)
   }else if(l.race)popup('先に受話器を取られた。低い扉を抜けたらＱで台を呼び戻そう。',4.23)
   else if(l.caught&&s.athletics.caught<4)popup(s.athletics.caught===1?'しゃがんで移動すると、靴音を聞きつけられない。':'Ｑで回線をつなぐと、電話の鳴る場所へ向かう。',4.2)
   this.under=0;this.alpha=.064;this.fear=.22
   this.stride=0;this.walked=0;this.audio.play('breath',0,.593)
   if((s.athletics?.fall||0)===3&&!this.options.assist)popup('設定の「探索を優先する」で、遠くの縁もつかめます。',4.8)
  }
 }
 ambience(dt){
  let s=this.s,a=this.audio,h=side(s),g=layout(h),f=s.flags,r=s.q.length===0,old=s.time-this.lastRing
  let ring=(h==='table58'&&(f.served58&&!f.kitchenCall58||f.both59&&f.finalWire58&&!f.ring60))||((!f.runIn||f.secondShift14&&!f.atHook14)&&h==='shaft')||(!f.adult&&f.keepsake&&!f.learnHook&&!f.up)||(f.replay&&!f.firstCall)
  if(ring&&r&&old>(h==='shaft'?4.87:6.1)){
   this.lastRing=s.time
   let pos=posOf(s,h+'.'+phoneId(h))
   let v=norm(sub(pos,playerAt(s))),p=s.player
   a.play('ring',.84*(v[0]*cos(p.yaw)-v[2]*sin(p.yaw)),.762)
  }
  const isWest=h==='waiting',d=s.room===h?1:-1
  const sheltered=isWest?shelterAt(d*s.player.x,s.player.y,d*s.player.z):0
  if(h==='harbor'||h==='pier'||isWest){
   this.swash??=new Swash()
   this.swash.play(this.lens.t,s.player,d,a,h==='pier'||isWest,isWest,sheltered)
  }
  this.ringing=ring
  a.space(g.isSea,s.link?smooth(3,.32,abs(s.player.z)):0,this.fear,this.under,g.outdoor,sheltered,isWest)
  const track=chapters[s.chapter]?.music?.(s,h)??(!f.adult?'kitchen':s.chapter===1?(f.powerOn&&!f.firstCall?'signal':f.retry?'':'depths'):'')
  if(this.trial?.kind!=='feet')a.playMusic(track||null)
 }
}
const game=new Game()
game.init().catch(e=>game.fatal(e))
if(typeof __TEST__!=='undefined'&&__TEST__)window.game=game
