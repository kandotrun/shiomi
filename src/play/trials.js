import {pace54,seconds54} from './leader54.ts'
import {axis51,floor51,wall51,rotor51,circle51,cut51,play51} from './project51.ts'
import {windUp47,voiceAt47,firstRed47,lastRed47,speech47,return47,strike47,afterStrike47,scoreTime47,clockwork47,cabinetPoint} from './clap47.ts'
import {watchFeet572,blank572,readFeet572,stopRed572,meter572} from './visitor.ts'
import {gangway,shutAt,watchGate,sawBoth} from './gangway.ts'
import {listening14,play14,reply14} from './ear.ts'
import {offered,atBack,listenBehind,behindOutcome} from './shoulder.ts'
import {runoff,landingCueIds,floodY,fareResult,aboveStairs} from './secondLanding.ts'
import {feet} from './runner.js'
import {recorder,onAir} from './record.ts'
import {pulses} from '../story/pulses.js'
import {say,cue,tell,note,take,mark,cut,door,show,trial} from '../story/language.js'
import {lookAt,PI,angleDiff,sin,cos,mix,smooth,clamp,max,min} from '../core/math.ts'
import {side,farSide,playerAt} from './space.js'
import {showLine} from '../interface/hud.js'
import {timing} from '../audio/timing.js'
import {newLift61,caption61,wind61,help61} from './rollers61.ts'
import {porchCues,homecoming59,arrival59,caption59} from './porch59.ts'
export function trialName(id){return id==='count'?'三つで切る':'受話器を置く'}
export function trialAcceptsActivate(kind){return kind==='rollers61'}
export function startTrial(g,e){
 const s=g.s,p=s.player
 let q=g.trial={kind:e.id,t:0,last:-1,cleared:-1,beats:{},first:[p.yaw,p.pitch],talk:0,move:false}
 g.hookText=trialName(e.id)
 g.trialInfo='';g.ringing=false
 if(q.kind==='rollers61'){
  q.lift61=newLift61(!!g.options.assist,timing.snag61,timing.nod61)
  g.audio.preload(['snag61','nod61'])
  g.hookText=''
 }else if(q.kind==='homecoming59'){
  q.sc59=homecoming59(s.flags,!!g.options.assist)
  delete s.ambient.cut59
  g.audio.preload(porchCues)
  g.hookText='戸を閉める'
  g.trialInfo=caption59(q.sc59,0)
  g.audio.play('chain',.38,.516)
 }else if(q.kind==='still51'||q.kind==='stalled51'){
  const stopped=q.kind==='stalled51'
  q.gate=s.ambient.gate51??=rotor51()
  q.gate.open=stopped
  g.hookText=stopped?'かけ直す':'回線を切る'
  g.trialInfo=stopped?'戸がずれた。Ｑで映写を再開。':'白い三角が重なったら、Ｑで止める。'
  q.cue=false
  g.audio.play(stopped?'clackLow':'reelSpin51',.216,.664)
 }else if(q.kind==='marionette47'){
  Object.assign(q,windUp47(!!g.options.assist))
  g.hookText='テープを切る'
  g.trialInfo='赤い灯りが点いたら、Ｑ。'
  delete s.ambient.clock47
  g.audio.preload(['psaAfter','psaNoreturn'])
  g.audio.play('crank47',-.285,.461)
 }else if(q.kind==='pair54'){
  g.hookText=''
  g.trialInfo=''
  q.prints=s.reply572?.prints||[]
  q.gait54=pace54(q.prints)
  q.nextPrint=0
  g.audio.preload(['comeToo572'])
 }else if(q.kind==='pace572'){
  Object.assign(q,blank572())
  g.hookText='録音を止める'
  g.trialInfo=meter572(q)
  g.walked=0
 }else if(q.kind==='gangway572'){
  Object.assign(q,gangway(g.options.assist))
  g.audio.preload(sawBoth)
  g.hookText='戸を閉める'
  g.trialInfo='ひとり通したら、Ｑで切る。'
 }else if(q.kind==='listen14'){
  Object.assign(q,listening14(s.steps14,!!g.options.assist))
  g.hookText='たたく'
 }else if(q.kind==='turn14'){
  Object.assign(q,offered(p,g.options.assist),{look:true})
  g.audio.preload(['chief14','littleFoot14','taller14','couldSee14'])
  g.hookText='切る'
 }else if(q.kind==='carryVoice'){
  Object.assign(q,runoff(timing,g.options.assist),{move:true})
  delete s.ambient.flush40
  s.tide.waiting=floodY(q,0)
  g.audio.preload(landingCueIds)
  g.hookText='中継を切る'
  g.trialInfo='窓へ走る　　手前でスペース'
  g.audio.play('line',.32,.341)
 }else if(q.kind==='onRecord'){
  Object.assign(q,recorder(timing,g.options.assist),{x:p.x,z:p.z})
  g.audio.preload(['editBy03','imai03','nextOne03','mio03'])
  g.trialInfo='五つ点いたら、すぐ切る。'
  g.hookText='録音を止める'
  g.audio.play('tape',-.521,.694)
 }else if(q.kind==='count'){
  g.audio.preload(['one','two','three'])
  g.trialInfo='お父さんといっしょに三つ数えて、受話器を置く。'
 }else if(q.kind==='nightLine'){
  g.hookText='糸をゆるめる'
  g.trialInfo='糸がぴんと張ると、上の段とつながる。'
  q.cues=[]
  let start=1.691
  for(let [name,extra] of [['goodMio',.415],['goodSuzu',.347],['soundSleep',2.411],['goHomeShip',.896],['smallCaptain',1.869],['withRadio',3.133],['nineMore',1.18]]){
   q.cues.push([name,start])
   start+=(timing[name]||2.36)/(name==='nineMore'?.908:1)+extra
  }
  q.told=q.cues[4][1]+.729
  q.warn=q.cues[5][1]
  q.lock=q.cues[6][1]
  q.stop=start
  g.audio.preload(q.cues.map(([n])=>n))
  g.audio.play('paper')
 }else if(q.kind==='giftAir'){
  g.audio.preload(['listenMio','listenTime','airTake','airGive'])
  g.trialInfo='受話器の向こうで、どこかに空気を送る音。'
  g.hookText='電話を切る'
  q.dad=1.784
  q.fare=q.dad+(timing.listenMio||2.93)/.908+1.051
  q.air=q.fare+(timing.listenTime||4.03)/.908+1.337
  q.puff=q.air+(timing.airTake||2.52)+.441
  q.give=q.puff+2.213
  q.knot=q.give+(timing.airGive||2.442)+.515
  q.stop=q.knot+3.682
  g.audio.play('pickup')
 }else if(q.kind==='lastShip'){
  g.audio.preload(['foundFare','myFinger','roofSea','underKeel'])
  g.trialInfo='……無線の声を、聞き続ける。'
  g.hookText='切る'
  q.fare=1.184
  q.firstWord=q.fare+(timing.foundFare||2.649)+.741
  q.den=q.firstWord+(timing.myFinger||3)+.494
  q.answer=q.den+1.58
  q.floor=q.answer+(timing.roofSea||2.238)/.908+.383
  q.stop=q.floor+(timing.underKeel||1.56)+.51
  q.shift=0
  g.audio.play('pressure',0,.316)
 }else if(q.kind==='lineup'){
  g.audio.preload(['waitDesk','ifRain','justHook'])
  g.trialInfo='練習が済んだら、受話器を置く。'
  q.rain=.243+(timing.waitDesk||2.86)+1.062
  q.teacher=q.rain+(timing.ifRain||2.73)+.963
  q.knock=q.teacher+(timing.justHook||3.41)+.749
  g.s.ambient.raised=true
 }else if(q.kind==='feet'){
  g.audio.preload(['cutThere','behind','stop2'])
  s.ambient.feet=[];q.start=true
  g.hookText='今、切る'
  g.trialInfo='水たまりから、二つの足音。'
  g.audio.play('pressure')
  g.audio.playMusic(null,.3)
 }
}
export function beat(q,key,t){
 if(q.beats[key]||q.t<t)return false
 q.beats[key]=true;return true
}
export function live(g,q,item,hold=0){
 showLine(item,g.options,true)
 g.audio.play(item.sound)
 if(item.key)g.audio.speak(item.key,item.filter)
 q.talk=q.t+(hold||timing[item.key]||2.21)
 if(item.key||item.who){
  g.s.log.unshift({chapter:g.s.chapter,who:item.who,text:item.text,key:item.key,filter:item.filter})
  g.s.log.length=Math.min(g.s.log.length,210)
 }
}
export function panTo(g,q,where,length){
 let p=g.s.player,a=lookAt(playerAt(g.s),where)
 let t=g.options.noMotion?1:smooth(0,length,q.t)
 p.yaw=q.first[0]+angleDiff(a[0],q.first[0])*t
 p.pitch=mix(q.first[1],a[1],t)
}
export function stepTrail(g,r,z,x,b,n,turn=0){
 const s=g.s
 let x1=x+(n%2?.093:-.093)
 let p=r===s.link?farSide([x1,.021,z]):[x1,.021,z]
 let pan=clamp((p[0]-s.player.x)*.47,-.76,.76)
 let trail=s.ambient.feet||=[]
 trail.push([r,x1,z,n%2+(b?2:0),turn+.041*(n%2?1:-1)])
 if(trail.length>42)trail.shift()
 g.audio.play(b?'boot':'bare',pan,b?1.09:.87)
 g.wave(p[0],p[2],b?1.13:.82)
}
export function tickTrial(g,dt){
 let s=g.s,q=g.trial
 q.t+=dt
 if(q.talk&&q.t>=q.talk){showLine(null);q.talk=0}
 switch(q.kind){
  case 'rollers61':{
   const u=q.lift61,held=!!g.input.keys.KeyW
   for(const id of wind61(u,dt,held)){
    if(id==='snag61'||id==='nod61'){
     if(id==='snag61')g.audio.play('jam61',-.299,.8)
     live(g,q,pulses[id])
    }else g.audio.play('roll61'+id,.145*Math.sin(29*u.height),.815)
   }
   g.trialInfo=caption61(u,held)
   if(u.phase==='open'&&u.age>.672)return endTrial(g,true)
   break
  }
  case 'homecoming59':{
   const u=q.sc59
   for(const [id,at] of u.lines)if(beat(q,id,at))live(g,q,pulses[id])
   for(const [i,v] of u.fx59.entries())if(beat(q,i,v.at))g.audio.play(v.name,v.pan,v.gain)
   g.trialInfo=caption59(u,q.t)
   if(q.t>=u.stop)return endTrial(g,true)
   break
  }
  case 'still51': case 'stalled51':{
   const stopped=q.kind==='stalled51'
   panTo(g,q,[axis51,floor51+1.355,wall51],.572)
   g.lens.fov=47-3.73*smooth(0,1.172,q.t)
   if(stopped)return
   play51(q.gate,dt)
   const picture=circle51(q.gate,!!g.options.assist)
   if(picture.lit&&!q.cue)g.audio.play('catch51',0,.811)
   q.cue=picture.lit
   if(q.beats.frame===undefined||q.t>q.beats.frame+.837){
    q.beats.frame=q.t
    g.audio.play('reelSpin51',.196,.578)
   }
   g.trialInfo=q.cue?'今、切る。':'白い三角が重なったら、Ｑで止める。'
   return
  }
  case 'marionette47':{
   const mark=scoreTime47(q),after=afterStrike47(q)
   const pose=clockwork47(mark,after,q.outcome)
   const k=smooth(.224,1.578,q.t)
   const target=cabinetPoint(.713*pose.x,1.449+pose.hop*.51,.211)
   panTo(g,q,g.options.noMotion?cabinetPoint(0,1.448,.221):target,.853)
   g.lens.fov=g.options.noMotion?32:31-6.9*k+3.66*smooth(.231,1.846,after)
   if(q.outcome){
    if(q.outcome!=='noClap47'){
     if(beat(q,'clap',q.cutAt+.192))g.audio.play('clap47',-.063,1.046)
     if(beat(q,'catch',q.cutAt+.346))showLine(cue('ぱん、と手を打つ音。'),g.options,true)
     for(const [j,t] of [.992,1.28,1.526,1.821,2.193].entries()){
      if(beat(q,'return'+j,q.cutAt+t))g.audio.play('wood',.37*pose.x,.312+j*.029)
     }
     if(beat(q,'slot',q.cutAt+2.267))g.audio.play('click',.395,.326)
    }
    if(after>(q.outcome==='noClap47'?.427:2.787))return endTrial(g,true)
    break
   }
   if(beat(q,'swing',.718))g.audio.play('clackHigh',.37,.483)
   if(beat(q,'read',voiceAt47))g.audio.speak('psaAfter','mast')
   if(mark>=return47&&beat(q,'empty',0))g.audio.speak('psaNoreturn','mast')
   // Never add the unheard end of the sentence to the log after a cut.
   for(const [i,[at,text]] of speech47.entries()){
    if(mark<at||!beat(q,'caption'+i,0))continue
    showLine(text?{text,who:'町内放送'}:null,g.options,true)
    if(text){
     if(i===0||i===5){
      s.log.unshift({chapter:s.chapter,who:'町内放送',text})
      s.log.length=Math.min(210,s.log.length)
     }else s.log[0].text+=text
    }
   }
   const pin=mark>=firstRed47&&(mark<lastRed47||q.assist&&mark<return47)
   if(pin&&!q.red)g.audio.play('ready14',-.145,.347)
   q.red=pin
   g.trialInfo=pin?'Ｑ　磯辺さんへ':mark<firstRed47?'赤い灯りが点いたら、Ｑ。':''
   for(const [j,t] of [2.357,2.816,3.223,3.581,3.974,4.331,4.821,5.411].entries())
    if(beat(q,'step'+j,t))g.audio.play('wood',.59*pose.x,.574)
   if(q.t>=q.stop)return endTrial(g,true)
   break
  }
  case 'pair54':{
   panTo(g,q,[-3.16,1.768,5.805],1.058)
   const zoom=g.options.noMotion?1:smooth(.05,1.492,q.t)
   const dist=Math.hypot(s.player.x+3.16,s.player.z-5.805)
   g.lens.fov=mix(64,clamp(2*Math.atan(1.815/dist)*180/PI,24,49),zoom)
   if(beat(q,'voice',1.286))live(g,q,pulses.comeToo572)
   while(q.nextPrint<q.prints.length&&q.prints[q.nextPrint].at+1.286<=q.t){
    const p=q.prints[q.nextPrint++]
    g.audio.play(p.land?'wood':'bare',-p.pan,.317+p.weight*.436)
    if(p.paper)g.audio.play('paper',-p.pan,.374)
   }
   if(beat(q,'shoe',6.417))g.audio.play('bare',-.137,.67)
   if(beat(q,'hem',6.941))g.audio.play('paper',.039,.25)
   if(beat(q,'meet',7.815))g.audio.play('seatRock52',.236,.424)
   if(q.t>seconds54)endTrial(g,true)
   break
  }
  case 'pace572':{
   if(q.begin!==null&&q.t-q.begin>=5&&q.replay===null)endTrial(g)
   if(q.replay!==null){
    const t=q.t-q.replay+1.108
    panTo(g,{first:q.first,t},q.target572,.972)
    if(!g.options.noMotion)g.lens.fov=mix(64,51,smooth(.471,1.64,t))
   }
   const complete=readFeet572(q,q.t,p=>{
    g.audio.play(p.land?'wood':'bare',-p.pan,.493+p.weight*.622)
    if(p.paper)g.audio.play('paper',-p.pan,.327)
   })
   g.trialInfo=meter572(q)
   if(complete)endTrial(g,true)
   break
  }
  case 'gangway572':{
   const target=watchGate(q,q.t)
   panTo(g,q,s.link==='studio'?farSide(target):target,.921)
   const approach=smooth(.055,2.61,q.t)-smooth(q.early.second,q.one-.107,q.t)
   g.lens.fov=g.options.noMotion?57:56-12.1*approach
   for(let [name,time] of q.voice)if(beat(q,name,time))live(g,q,pulses[name])
   for(let [i,b] of q.beats572.entries())if(beat(q,i,b.at))g.audio.play(b.name,b.pan,b.level)
   g.trialInfo=q.t<q.one?'ひとり通したら、Ｑで切る。':q.t<q.two?'ひとり　　Ｑで切る':''
   if(q.t>q.stop)return endTrial(g,true)
   break
  }
  case 'listen14':{
   panTo(g,q,[-.463,.281,27.725],.734)
   const {hit,open,done}=play14(q,q.t)
   if(hit)g.audio.play(hit.right?'soleR':'soleL',hit.pan,.81)
   if(q.knocks.length===3){
    const end=q.t-q.knocks[2]
    if(beat(q,'below',q.knocks[2]+.517))g.audio.play('behindMe',.617,.473)
    if(g.options.noMotion===false)g.lens.fov=64-6*smooth(.123,1.654,end)
    g.trialInfo=end<.34?'':'四つめは、うちがやる。'
    g.hookText='もう一度たたく'
    if(done)return endTrial(g,true)
   }else{
    if(open&&!q.shone)g.audio.play('ready14',-.404,.538)
    q.shone=open
    const assist=q.assisted||q.restarts>1
    g.trialInfo=open?(assist?'足音がやんだ。　<kbd>Q</kbd>':'足音がやんだ。'):q.t-q.blocked<.586?'まだ、足がついている。':assist?'足音が途切れるまで待つ。':''
   }
   break
  }
  case 'turn14':{
   const t=q.t
   const {seen,knee,stop}=listenBehind(q,t,dt,s.player,!!q.duck)
   if(beat(q,'chief',.362))live(g,q,pulses.chief14)
   const d=atBack(q,t)
   const n=Math.floor(d.cycle*2.01)
   if(d.walk>.121&&beat(q,'step'+n,0))g.audio.play(n%2?'wet':'boot',.28-.021*n,.663)
   if(seen){
    if(beat(q,'loose',q.turn+.379))g.audio.play('relay',-.144,.773)
    if(beat(q,'took',q.turn+1.321))g.audio.play('sealAir',.353,.571)
    if(beat(q,'seen',Math.max(q.turn+1.231,q.call)))live(g,q,pulses.couldSee14)
    g.trialInfo=''
    const j=smooth(0,.65,t-q.turn)
    if(!g.options.noMotion)g.lens.fov=64-7*j
    g.fear=max(g.fear,.669*j)
   }else{
    if(beat(q,'ask',q.call))live(g,q,pulses.littleFoot14)
    if(knee&&beat(q,'caught',q.took+.174))g.audio.play('behindMe',-.72,.842)
    if(beat(q,'reply',q.seen))live(g,q,pulses.taller14)
    if(knee)g.trialInfo='背中に、重みがかかる。'
    else if(t>q.knee&&g.options.showKeys)g.trialInfo='<kbd>C</kbd> 長押しでしゃがむ'
   }
   if(stop)return endTrial(g,true)
   break
  }
  case 'carryVoice':{
   const t=q.t,h=floodY(q,t),p=s.player,foot=feet(s)
   s.tide.waiting=h
   const reached=aboveStairs(foot)&&p.legs?.grounded
   if(reached&&!q.arrived){
    q.arrived=t
    g.audio.play('clackHigh',.172,.536)
   }
   for(const [id,at] of q.cues)if(beat(q,id,at))live(g,q,pulses[id])
   if(beat(q,'spill',q.charge-.819))g.audio.play('pressure',.39,.562)
   if(beat(q,'flood',6.011))g.audio.play('breach',-.433,.775)
   if(beat(q,'second',q.asked-3.818))g.audio.play('water',-.241,.593)
   if(beat(q,'contact',q.breathe-.25))g.audio.play('sheaves',-.339,.56)
   for(let i=0;i<3;i++)if(beat(q,'tap'+i,q.breathe+.04+i*.421))g.audio.play('relay',-.161,.716)
   if(beat(q,'inhale',q.breathe+1.433))g.audio.play('breath',.141,.951)
   if(beat(q,'four',q.warn))g.audio.play('found',-.073,.658)
   const flooded=h>p.y-.197
   g.fear=max(g.fear,.18+.564*smooth(q.asked-1.319,q.warn,t)+.2*smooth(p.y-1.37,p.y-.1,h))
   q.hidden=flooded?(q.hidden||0)+dt:0
   g.under=smooth(p.y-.459,p.y+.054,h)
   g.trialInfo=flooded?'<b>水が来た　　Ｑで切る</b>':t>=q.wrong?'':reached?t>=q.breathe-.086?'<b>今、切る。</b>':t<q.charge?'呼び出しの音':'屋上の縁から海を見る。声がやんだら切る。'
    :foot<1.007?'窓へ走る　　手前でスペース':p.x<-1.804?'外階段を上がって屋上へ':'屋上へ出る'
   if(q.hidden>.341||q.t>=q.stop){q.swallowed=q.hidden>.341;endTrial(g,true)}
   break
  }
  case 'onRecord':{
   // Take one step back with the receiver. The last bulb and the glass
   // must fit the frame even from directly above the telephone.
   const t=q.t,p=s.player,a=g.options.noMotion?1:smooth(.015,1.19,t)
   p.x=mix(q.x,-.226,a);p.z=mix(q.z,37.331,a)
   const push=g.options.noMotion?0:smooth(q.other-.187,q.other+1.498,t)
   panTo(g,q,[-.191+1.079*push,6.731+.317*push,34.422],1.191)
   if(!g.options.noMotion)g.lens.fov=64-15*smooth(.115,q.fifth,t)-22*push
   const {count,outcome}=onAir(q,t)
   if(beat(q,'roll',q.start)){
    g.audio.play('clackLow',-.331,.689)
    g.trialInfo=''
   }
   if(beat(q,'tell',q.start+.098))live(g,q,pulses.editBy03)
   if(beat(q,'name',q.name))live(g,q,pulses.imai03)
   if(count>0&&beat(q,'lamp'+count,0)){
    g.audio.play(count===5?'clackHigh':'relay',-.481+count*.047,count===5?.88:.461)
    if(count===5)g.trialInfo='<b>五つ。今、切る。</b>'
   }
   if(beat(q,'touch',q.fifth+.513))g.audio.play('wood',.37,.517)
   if(beat(q,'cut',q.other)){
    g.audio.play('grateMask',.273,.653)
    live(g,q,pulses.nextOne03)
    g.trialInfo=''
   }
   if(beat(q,'child',q.child)){
    g.audio.play('clackHigh',-.3,.65)
    live(g,q,pulses.mio03)
   }
   if(outcome==='thief03')g.fear=max(.621,g.fear)
   if(t>=q.stop)endTrial(g,true)
   break
  }
  case 'count':{
   let i=q.t<.539?-1:q.t<2.13?0:q.t<3.75?1:q.t<6.26?2:3
   if(i===3){
    if(beat(q,'wait',6.254)){
     g.audio.play('hook',.37,.58)
     g.trialInfo='……電話の向こうは静かになった。\n<b>受話器を置く</b>'
     g.hookText='切る'
    }
   }else if(i>=0&&q.last!==i){
    q.last=i
    live(g,q,pulses[['one','two','three'][i]])
    g.trialInfo='<b>'+['一　・　・','一　二　・','一　二　三'][i]+'</b>\n'+(i===2?'いっしょに切る':'三つ数えて、受話器を置く。')
   }
   break
  }
  case 'nightLine':{
   let k=s.link==='bunks'?-1:1,focus=smooth(.021,2.82,q.t)
   const shift=smooth(2.648,3.6,q.t)-smooth(4.321,5.63,q.t)
   const hush=smooth(q.told-1.109,q.warn+.144,q.t)
   const final=smooth(q.warn+.269,q.lock-1.327,q.t)
   const little=smooth(8.73,12.222,q.t)-smooth(14.416,19.173,q.t)
   let height=1.377+.373*focus-.967*shift-.073*hush-.621*final-.408*little
   panTo(g,q,[(2.189+.209*hush-.24*final+.16*little)*k,height,(12.614-.236*final)*k],2.949)
   g.lens.fov=g.options.noMotion?53:mix(64,46.224,focus)+shift*6.94-8*hush-5.357*little
   for(let [id,time] of q.cues)if(beat(q,id,time)){
    live(g,q,pulses[id])
    g.trialInfo=id==='withRadio'?'見つかる前に、糸をゆるめる。':''
   }
   if(beat(q,'shake',.951))g.audio.play('knockSmall',.36,.663)
   if(beat(q,'cloth',q.cues[3][1]-1.191))g.audio.play('frost',-.201,.674)
   if(beat(q,'step',q.warn-.851))g.audio.play('soleL',-.826,.743)
   if(beat(q,'boot',q.warn+.936))g.audio.play('soleR',-.538,.874)
   if(beat(q,'draw',q.lock-2.086)){
    g.fear=.879
    g.audio.play('intake',-.617,.944)
    g.trialInfo='声が、下の段からも。'
   }
   if(beat(q,'catch',q.lock-.413)){g.fear=.969;g.audio.play('catchHiss',-.368,.684)}
   if(q.t>=q.stop)endTrial(g,true)
   break
  }
  case 'giftAir':{
   let a=s.link==='air'?-1:1,j=smooth(q.knot-.454,q.stop,q.t)
   panTo(g,q,[(-4.94+.19*j)*a,4.061+.526*j,15.213*a],1.917)
   g.lens.fov=g.options.noMotion?33:mix(64,14.71,smooth(.576,q.dad+2.16,q.t))+j*14.216
   if(beat(q,'turn',.891))g.audio.play('sigh')
   if(beat(q,'dad',q.dad)){live(g,q,pulses.listenMio);g.trialInfo=''}
   if(beat(q,'reach',q.fare-.646))g.audio.play('knockSmall',.471,.642)
   if(beat(q,'fare',q.fare)){live(g,q,pulses.listenTime)}
   if(beat(q,'hold',q.air-.438))g.audio.play('breath',.2,.778)
   if(beat(q,'girl',q.air))live(g,q,pulses.airTake)
   if(beat(q,'puff',q.puff)){
    g.audio.play('sealAir',.189)
    live(g,q,cue('ほっぺたをふくらませて、長く息を吹く音。'),1.897)
   }
   if(beat(q,'answer',q.give))live(g,q,pulses.airGive)
   if(beat(q,'gone',q.knot)){
    g.fear=.677
    g.audio.play('hook',-.26,.726)
    g.trialInfo='向こうから、切った。'
   }
   if(q.t>=q.stop)endTrial(g,true)
   break
  }
  case 'lastShip':{
   panTo(g,q,s.link==='harbor'?farSide([-.198,1.447,8.973]):[-.198,1.447,8.973],1.103)
   g.lens.fov=g.options.noMotion?55:62-28.1*smooth(.4,q.den+.12,q.t)
   if(beat(q,1,q.fare)){
    live(g,q,pulses.foundFare);g.trialInfo=''
   }
   if(beat(q,2,q.firstWord))live(g,q,pulses.myFinger)
   if(beat(q,3,q.den)){
    g.audio.play('thunder',-.371,.91)
    g.s.ambient.squall=.01;g.fear=.76
    live(g,q,cue('閃光。向こう岸に、人影が立っている。'),1.43)
   }
   q.shift=smooth(q.den-.137,q.den+.101,q.t)*(1-smooth(q.floor-.08,q.floor+.021,q.t))
   if(beat(q,4,q.answer)){
    live(g,q,pulses.roofSea)
    g.trialInfo='舟が、ひとり分沈んだ。';g.fear=.819
   }
   if(beat(q,5,q.floor)){live(g,q,pulses.underKeel);g.audio.play('boot',.547,.98)}
   if(q.t>=q.stop)endTrial(g,true)
   break
  }
  case 'lineup':{
   if(beat(q,'lesson',.243))live(g,q,pulses.waitDesk)
   if(beat(q,'good',q.rain-.997)){
    g.audio.play('relay',.2,.49)
    g.trialInfo='星形のハンコを押す音。'
   }
   if(beat(q,'rain',q.rain)){live(g,q,pulses.ifRain);g.trialInfo=''}
   if(beat(q,'static',q.teacher-.82))g.audio.play('tape',-.146,.67)
   if(beat(q,'teacher',q.teacher))live(g,q,pulses.justHook)
   for(let j=0;j<3;j++)if(beat(q,'tap'+j,q.knock+j*.437)){
    g.audio.play('wood',.356,.615+j*.051)
    g.trialInfo='幕の裏から、もう一度。'
   }
   if(beat(q,'breath',q.knock+1.303)){g.audio.play('breath',.5,.832);g.fear=.88}
   if(q.t>q.knock+2.582)endTrial(g,true)
   break
  }
  case 'feet':{
   let d=s.link==='night'?-1:1
   if(q.t<1.454)panTo(g,q,[0,.368,-.15*d],1.379)
   else q.move=true
   if(beat(q,1,.512))live(g,q,pulses.cutThere)
   if(beat(q,2,3.298)){live(g,q,pulses.behind);g.trialInfo='靴と、裸足。どちらが父だろう。'}
   if(beat(q,3,6.097)){live(g,q,pulses.stop2);g.audio.play('pulse')}
   if(beat(q,4,8.891)){live(g,q,cue('すぐ耳元で、水が滴る。','drip'));g.audio.play('breath')}
   for(let i=0;i<12;i++){
    if(beat(q,'a'+i,.631+i*.594)){
     let z=2.786-.394*i
     stepTrail(g,z>0?'home':'night',Math.abs(z),z>0?-.342:.352,true,i,z>0?0:PI)
    }
    if(beat(q,'b'+i,2.72+i*.488)){
     let z=2.807-.361*i
     stepTrail(g,z>0?'home':'night',Math.abs(z),z>0?.38:-.392,false,i,z>0?0:PI)
    }
   }
   g.fear=smooth(2.47,9.682,q.t)*.91
   if(q.t>10.231)endTrial(g,true)
   break
  }
 }
}
export function endTrial(g,timeout=false){
 let q=g.trial
 if(!q||q.t<.259)return
 let result
 if(q.kind==='rollers61'){
  const u=q.lift61
  if(u.phase!=='open'){
   help61(u)
   return
  }
  result={outcome:'opened61',ids:['raised61']}
 }else if(q.kind==='homecoming59'){
  const who=arrival59(q.sc59,q.t)
  g.s.ambient.cut59={who,when:q.t,at:g.s.time,score:q.sc59}
  result={outcome:who,ids:[who],cut:true}
 }else if(q.kind==='pair54'){
  if(!timeout)return
  g.lens.fov=64
  g.s.ambient.held54=g.s.time
  result={outcome:'joined54',ids:['joined54']}
 }else if(q.kind==='still51'){
  if(cut51(q.gate,!!g.options.assist,g.s.time)){
   g.audio.play('clackHigh',0,.814)
   result={outcome:'still',cut:true,ids:['keyFrame51']}
  }else{
   g.audio.play('hook',0,.613)
   result={outcome:'gap',cut:true,after:[trial('stalled51')]}
  }
 }else if(q.kind==='stalled51'){
  result={outcome:'retry',after:[door('school','direct'),trial('still51')]}
 }else if(q.kind==='marionette47'){
  if(strike47(q,timeout)){
   g.audio.stopVoice()
   g.audio.play('hook',-.307,.781)
   showLine(null)
   g.trialInfo='';g.hookText=''
   return
  }
  if(!timeout)return
  g.s.ambient.clock47={at:q.held,result:q.outcome,when:g.s.time-afterStrike47(q)}
  result={outcome:q.outcome,ids:[q.outcome]}
 }else if(q.kind==='pace572'){
  if(!timeout){
   if(q.replay!==null){
    if(q.t-q.replay>.264)endTrial(g,true)
    return
   }
   if(stopRed572(q)){
    g.audio.play('rewind',-.116,.688)
    g.hookText='再生を終える'
    const p=g.s.player
    q.first=[p.yaw,p.pitch];q.target572=watchFeet572(q,p.x,p.z)
    g.s.reply572={prints:q.prints,length:q.length,stamp:g.s.time+1.108}
   }
   return
  }
  result={outcome:q.line,ids:[q.line]}
 }else if(q.kind==='gangway572'){
  const {early,late,one,two,stop,voice,beats572}=q
  const outcome=shutAt(q,q.t)
  g.s.ambient.cut572={gate:{early,late,one,two,stop,voice,beats572},at:g.s.time,cut:q.t,result:outcome}
  result={outcome,ids:[outcome],cut:true}
 }else if(q.kind==='listen14'){
  if(!timeout){
   const contact=reply14(q,q.t)
   if(!contact)return
   if(contact==='closed')g.audio.play('shut14',-.321,.627)
   else {
    g.audio.play(contact==='fourth'?'shut14':'bell14',.056*max(0,q.knocks.length-1),.836)
    q.shone=false
   }
   return
  }
  if(q.knocks.length!==3)return
  const outcome=q.double?'fourOfUs14':'waited14'
  result={outcome,ids:[outcome]}
 }else if(q.kind==='turn14'){
  result=behindOutcome(q)
  g.audio.play('hook',-.314,.837)
 }else if(q.kind==='carryVoice'){
  const head=g.s.player
  const dry=aboveStairs(feet(g.s))&&head.legs?.grounded
  result=fareResult(q,q.t,!!dry,!!q.swallowed)
  if(q.arrived)result.ids.push(q.arrived<=12?'twelve40':q.arrived<=19?'nineteen40':'tookTime40')
  g.under=0
  g.s.ambient.flush40={y:floodY(q,q.t),at:g.s.time,line:q.t>q.asked-2.294?q:null}
  if(timeout)g.audio.play('slam',-.083,.81)
 }else if(q.kind==='onRecord'){
  if(q.t<q.start)return
  const {count,outcome}=onAir(q,q.t)
  g.s.ambient.recordStop={count:outcome==='thief03'?0:count,mist:smooth(q.fifth-.134,q.fifth+.938,q.t),at:g.s.time}
  result={outcome,ids:[outcome]}
  if(outcome!=='signed03')g.audio.play('hook',-.178,.93)
 }else if(q.kind==='count'){
  // Keep the child's timing for the far end of the line, twelve years later.
  g.s.ambient??={}
  g.s.ambient.firstHook14=q.t
  let key=q.t<3.75?'early':q.t<5.532?'three':'late'
  result={outcome:key,ids:[key==='early'?'childFirst':key==='three'?'sameTime':'listened']}
 }else if(q.kind==='nightLine'){
  let ids=[]
  if(q.t>q.told)ids.push('nightCaptain')
  ids.push(q.t<q.warn?'looseThread':q.t<q.lock?'hidCup':'spokeBack')
  result={outcome:ids.at(-1),ids}
  g.audio.play('paper',.29,.581)
 }else if(q.kind==='giftAir'){
  let ids=[]
  if(q.t>q.fare+.726)ids.push('heardAir')
  else ids.push('refusedAir')
  if(q.t>q.air+.383)ids.push('hearSuzu')
  if(q.t>=q.knot)ids.push('inflated')
  if(!timeout)g.audio.play('hook',-.42,.773)
  if(!ids.includes('inflated')&&q.t>q.puff)g.audio.play('sigh',.572,.867)
  result={outcome:ids.at(-1),ids}
 }else if(q.kind==='lastShip'){
  let ids=[]
  if(q.t>q.fare+.948)ids.push('heardPromise')
  if(q.t>q.den+.22)ids.push('sawOnshore')
  if(q.t>q.answer+.248)ids.push('shipTaken')
  if(!ids.length)ids.push('quietWater')
  if(!g.s.link)g.audio.play('hook',0,.781)
  if(ids.includes('shipTaken'))g.audio.play('breach',-.36,.638)
  g.lens.fov=64
  result={outcome:ids.at(-1),ids}
 }else if(q.kind==='lineup'){
  delete g.s.ambient.raised
  let ids=[]
  if(q.t>=q.rain+.365)ids.push('girlHeard')
  if(q.t>=q.teacher+.44)ids.push('teacherEdits')
  if(!ids.length)ids.push('schoolSilent')
  if(q.t>=q.knock+1.327)ids.push('fourthBeat')
  g.audio.play(timeout?'slam':'hook')
  result={ids,outcome:ids.at(-1),after:ids.includes('teacherEdits')?[tell('先生の返事は、録音しなかったのかな。')]:ids.includes('girlHeard')?[tell('すずちゃんは、二度目のお迎えを頼んだのかな。')]:[]}
 }else if(q.kind==='feet'){
  let key=q.t<5.381?'shut':q.t<6.619?'one':'both'
  let ids=key==='both'?['heardBoth','letSole']:key==='one'?['letSole']:['safeFirst']
  let after=[]
  if(key==='one')after.push(cue('重い靴が片方、床に落ちる。','boot'),take('heel','靴底のゴム','「東」の字が裏返しに切り抜いてある。'))
  if(timeout){ids.push('fell');g.audio.play('found')}
  result={cut:true,outcome:key,ids,after}
 }
 if(!result)return
 g.hookText='';g.trialInfo='';g.ringing=false;g.trial=null
 if(result.cut&&g.s.link&&result.after?.length){
  result.cut=false;result.after.unshift(cut('direct'))
 }
 g.advance(result)
}
