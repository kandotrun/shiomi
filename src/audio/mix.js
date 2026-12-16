import {street58} from './street58.ts'
import {knocks49} from '../place/kitchen49.ts'
import {acrossBay,townVoices} from './windows46.ts'
import {phase46,testAt46} from '../play/delay46.ts'
import {track572} from '../play/footsteps.ts'
import {drops,refunds} from '../play/change.ts'
import {levels,referenceLevel} from '../play/subtract.ts'
import {bumps,bellAt,stride,cutGap} from "../play/proof.ts"
import {TAU,PI,sin,cos,rand,clamp,mix,dist,hypot,min,max,dot,sub,norm} from '../core/math.ts'
import {timing} from './timing.js'
const r=rand(50177)
import {AudioBank} from './bank.ts'
import {cell,floors,pairs} from './treads.ts'
export class Sound {
 constructor(){
  this.cache=new AudioBank()
  this.id=0;this.options={volume:.78,score:.59,voices:1,effects:.83,mute:false}
 }
 start(opts){
  if(this.ctx){
   this.ctx.resume().catch(()=>{});this.set(opts);return
  }
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio)return
  const c=this.ctx=new Audio()
  const out=this.bus(1,c.destination)
  const limiter=c.createDynamicsCompressor()
  limiter.threshold.value=-13;limiter.knee.value=13;limiter.ratio.value=5
  limiter.attack.value=.004;limiter.release.value=.23;limiter.connect(out)
  this.master=out
  this.voice=this.bus(1,limiter);this.fx=this.bus(.84,limiter)
  this.bed=this.bus(.72,this.fx)
  this.score=this.bus(1,limiter)
  this.room=c.createConvolver()
  let ir=c.createBuffer(2,Math.floor(c.sampleRate*2.13),c.sampleRate)
  for(let i=0;i<2;i++){
   let data=ir.getChannelData(i)
   for(let j=0;j<data.length;j++){
    let t=j/c.sampleRate
    data[j]=r(-1,1)*Math.exp(-t*4.03)*(t<.014?0:.92)
   }
  }
  this.room.buffer=ir;this.room.connect(this.bus(.261,this.fx))
  let white=this.white=c.createBuffer(1,Math.floor(c.sampleRate*5.11),c.sampleRate),data=white.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=r(-1,1)
  this.set(opts)
  this.environ={}
  this.paused=false
  this.ctx.resume().catch(()=>{})
  this.tension=0
  this.prepareFootfalls()
 }
 async prepareFootfalls(){
  const b=await this.getFile('treads')
  // The old material synth is still available if the sheet fails to load.
  if(b&&Math.abs(b.duration-floors.length*cell*pairs*2)<.087)this.sole=b
 }
 tread(hit,ground){
  if(!hit||!this.ctx||this.paused)return
  const {offset,rate,gain,pan,verb}=hit
  if(!this.sole){this.play(ground,pan,gain*.84);return}
  const cue=this.ctx.createBufferSource()
  cue.buffer=this.sole
  cue.playbackRate.value=rate
  cue.connect(this.bus(gain,this.pos(pan,this.fx,verb)))
  cue.start(this.ctx.currentTime,offset,cell-.047)
 }
 bus(v,out){
  let b=this.ctx.createGain()
  b.gain.value=v
  if(out)b.connect(out)
  return b
 }
 level(node,value,t=.053){
  if(!node||!this.ctx||!Number.isFinite(value))return
  let p=node.gain,c=this.ctx.currentTime
  p.cancelScheduledValues(c);p.setTargetAtTime(value,c,Number.isFinite(t)&&t>0?t:.053)
 }
 set(opts={}){
  if(opts&&typeof opts==='object'){
   for(const k of ['volume','score','voices','effects']){
    if(typeof opts[k]==='number'&&Number.isFinite(opts[k]))this.options[k]=clamp(opts[k],0,1)
   }
   if(typeof opts.mute==='boolean')this.options.mute=opts.mute
  }
  if(!this.ctx)return
  let o=this.options
  this.level(this.master,o.mute?0:o.volume)
  this.level(this.voice,o.voices)
  this.level(this.fx,o.effects)
  this.level(this.score,o.score*.47)
 }
 pause(flag){
  this.paused=flag
  if(!this.ctx)return
  if(flag)this.ctx.suspend().catch(()=>{})
  else this.ctx.resume().catch(()=>{})
 }
 pos(pan,out=this.fx,verb=.3){
  let p=this.ctx.createStereoPanner?.()||this.bus(1)
  if(out===this.fx&&this.cup){out=this.cup;verb=0}
  if(p.pan)p.pan.value=clamp(pan,-1,1)
  p.connect(out)
  if(verb)p.connect(this.bus(verb,this.room))
  return p
 }
 filter(type,f,q=1){
  let n=this.ctx.createBiquadFilter()
  n.type=type;n.frequency.value=f;n.Q.value=q
  return n
 }
 getFile(k){
  if(typeof __CAST__!=='undefined'&&!__CAST__&&/^(lines\/|index-)|-cast$/.test(k))return Promise.resolve(null)
  const audio=this.ctx
  return this.cache.request(k,async()=>{
   if(globalThis.__shiomiAudio?.[k]){
    const raw=atob(globalThis.__shiomiAudio[k])
    const bytes=new Uint8Array(raw.length)
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
    return audio.decodeAudioData(bytes.buffer)
   }
   const r=await fetch('./assets/sounds/'+k+'.mp3')
   if(!r.ok)throw Error(k)
   return audio.decodeAudioData(await r.arrayBuffer())
  })
 }
 preload(keys){
  if(!this.ctx)return
  for(let k of keys)if(k&&timing[k])this.getFile('lines/'+k)
 }
 async playMusic(track,how=.63){
  if(!this.ctx||this.now===track)return
  this.now=track
  const request=this.tuneRequest=(this.tuneRequest||0)+1
  if(this.music){
   this.level(this.music.volume,0,how)
   this.music.node.stop(this.ctx.currentTime+max(.1,how*5))
   this.music=null
  }
  if(!track)return
  let buffer=await this.getFile(track)
  if(!buffer||this.now!==track||request!==this.tuneRequest)return
  let n=this.ctx.createBufferSource(),volume=this.bus(.001,this.score)
  n.buffer=buffer;n.loop=true;n.connect(volume)
  this.music={node:n,volume}
  n.start();this.level(volume,.64,how)
 }
 // Cancel at the summing junction before any speaker filters. Both channels
 // use the very same clock and common PCM. No two MP3 starts to line up.
 async monitorDeck(values,restart=false){
  const ctx=this.ctx
  if(!ctx)return
  if(values[0]<0){this.stopVoice();return}
  const {l,r,clear}=levels(values),rev=values[2]?-1:1
  const gains=[l/referenceLevel*.467,rev*r/referenceLevel*.467,l?(clear?.827:.139):0]
  const current=this.program
  if(current&&!restart&&ctx.currentTime<current.end-.24){
   current.controls.forEach((b,i)=>this.level(b,gains[i],.029))
   return
  }
  this.stopVoice()
  const id=this.id
  const [common,solo]=await Promise.all([this.getFile('lines/psaAfter'),this.getFile('lines/wetCheeks03')])
  if(id!==this.id||!common||!solo)return
  const a=ctx.createBufferSource(),b=ctx.createBufferSource()
  const amp=this.bus(0,this.voice),h=this.filter('highpass',154,.59),lo=this.filter('lowpass',5463,.66)
  h.connect(lo);lo.connect(amp)
  // Keep the common signal separate until the two polarities sum.
  // Otherwise a browser may add the quiet mic before subtracting R.
  const shared=this.bus(1,h)
  const controls=gains.map((n,i)=>this.bus(n,i===2?h:shared))
  const start=ctx.currentTime+.009,end=start+max(common.duration,solo.duration+.316)
  a.buffer=common;a.connect(controls[0]);a.connect(controls[1])
  b.buffer=solo;b.connect(controls[2])
  this.program={nodes:[a,b],amp,end,controls}
  this.level(amp,.928,.009)
  a.start(start);b.start(start+.316)
 }
 stopVoice(){
  if(this.program){
   this.level(this.program.amp,0,.013)
   for(const n of this.program.nodes){try{n.stop(this.ctx.currentTime+.09)}catch{}}
   this.program=null
  }
  if(this.lastCup){this.level(this.lastCup,0,.009);this.lastCup=null}
  this.id++
  if(this.v){
   this.level(this.v.amp,0,.018)
   for(const extra of this.v.extras||[]){
    this.level(extra.amp,0,.018)
    try{extra.node.stop(this.ctx.currentTime+.098)}catch{}
   }
   for(const source of [this.v.node,...(this.v.town||[])]){
    try{source.stop(this.ctx.currentTime+.098)}catch{}
   }
   this.v=null
  }
  if(this.music)this.level(this.music.volume,.65,.58)
 }
 async slice(sample,offset=0,length=5){
  if(!this.ctx)return
  this.stopVoice()
  const id=this.id,b=await this.getFile(sample)
  if(id!==this.id||!b||offset>b.duration)return
  const a=this.ctx,s=a.createBufferSource(),amp=this.bus(0,this.voice),now=a.currentTime
  s.buffer=b;s.connect(amp)
  const life=min(length,b.duration-offset)
  amp.gain.setValueAtTime(0,now)
  amp.gain.linearRampToValueAtTime(.768,now+.009)
  amp.gain.setValueAtTime(.768,now+max(.01,life-.023))
  amp.gain.linearRampToValueAtTime(0,now+life)
  this.v={node:s,amp};s.start(now,offset,life)
 }
 async speak(key,filter='call',pan=0){
  if(!this.ctx)return
  this.stopVoice()
  if(!timing[key])return
  let id=this.id
  const town=filter==='windows',solo=filter==='window',overWater=solo||town
  const takes=await Promise.all([key,...(town?townVoices:[])].map(k=>this.getFile('lines/'+k)))
  let buffer=takes[0]
  if(!buffer||id!==this.id)return
  let n=this.ctx.createBufferSource();n.buffer=buffer
  const pa=filter==='mast',phone=filter==='call'||filter==='deep'
  let pitch=filter==='deep'?.908:filter==='child'?1.049:1
  n.playbackRate.value=pitch
  let h=this.filter('highpass',pa?301:phone?267:filter==='tape'?153:83,.57)
  let l=this.filter('lowpass',pa?4660:phone?3270:filter==='tape'?5830:9691,.79)
  let amp=this.bus(phone?.967:.847,this.pos(pan,this.voice,filter==='room'?.384:.107))
  n.connect(h);h.connect(l)
  const extras=[]
  if(overWater){
   h.frequency.value=148
   l.frequency.value=solo?3829:4550
   l.connect(this.bus(solo?.863:.642,amp))
  }else if(pa){
   // The closest loudspeaker, followed by two poles along the same
   // street, and the long band-limited return from across the cove.
   const cone=this.filter('peaking',1448,1.37)
   cone.gain.value=2.77
   l.connect(cone);cone.connect(this.bus(.92,amp))
   for(const [metres,level,lr,cut] of [[17,.234,-.41,4217],[39,.179,.36,3286],[98,.121,-.61,2089],[127,.082,.19,1621]]){
    const d=this.ctx.createDelay(.5)
    d.delayTime.value=metres/343
    const side=this.ctx.createStereoPanner()
    side.pan.value=lr
    const distant=this.filter('lowpass',cut,.563)
    cone.connect(distant);distant.connect(d);d.connect(side);side.connect(this.bus(level,amp))
   }
   const hiss=this.noise(.018,buffer.duration+.327,0,1561,pan,.091,.932)
   if(hiss)extras.push(hiss)
  }else l.connect(amp)
  if(phone){
   let delay=this.ctx.createDelay(.5);delay.delayTime.value=filter==='deep'?.217:.039
   l.connect(delay);delay.connect(this.bus(filter==='deep'?.416:.102,amp))
   const hiss=this.noise(.023,buffer.duration/pitch,0,1663,pan,.15,.72)
   if(hiss)extras.push(hiss)
  }
  if(filter==='tape'){
   const hiss=this.noise(.028,buffer.duration,0,3920,pan,.12,.46)
   if(hiss)extras.push(hiss)
  }
  if(this.music)this.level(this.music.volume,.19,.21)
  const at=this.ctx.currentTime
  this.v={node:n,amp,town:overWater?acrossBay(this.ctx,amp,takes,solo,at):null,extras}
  n.start(at)
  n.onended=()=>{if(this.id===id){this.v=null;if(this.music)this.level(this.music.volume,.64,.7)}}
 }
 tone(f,A,D,t=0,end=f,pan=0,shape='sine',attack=.005,verb=.36){
  if(!this.ctx)return
  const c=this.ctx,start=c.currentTime+t,o=c.createOscillator()
  o.type=shape
  o.frequency.setValueAtTime(f,start);o.frequency.exponentialRampToValueAtTime(max(5,end),start+D)
  const b=this.bus(.00001,this.pos(pan,this.fx,verb))
  b.gain.setValueAtTime(.00001,start);b.gain.linearRampToValueAtTime(A,start+min(D*.35,attack))
  b.gain.exponentialRampToValueAtTime(.00001,start+D)
  o.connect(b);o.start(start);o.stop(start+D+.01)
 }
 noise(A,D,t=0,f=1150,pan=0,verb=.37,q=1.17,attack=.004,fall=true){
  if(!this.ctx)return
  let c=this.ctx,n=c.createBufferSource(),start=c.currentTime+t
  n.buffer=this.white;n.loop=true
  let fil=this.filter('bandpass',f,q)
  let b=this.bus(.00001,this.pos(pan,this.fx,verb))
  b.gain.setValueAtTime(.00001,start)
  b.gain.linearRampToValueAtTime(A,start+min(D*.6,attack))
  if(!fall)b.gain.setValueAtTime(A,start+D*.91)
  b.gain.exponentialRampToValueAtTime(.00001,start+D)
  n.connect(fil);fil.connect(b);n.start(start,r(.01,3.02));n.stop(start+D+.01)
  return {node:n,amp:b}
 }
 field(which,out,vol,freq,whichWave='bandpass',q=.78){
  let c=this.ctx,b=this.bus(.0001,out)
  if(whichWave==='sine'){
   let h=c.createOscillator();h.frequency.value=freq;h.connect(b);h.start()
  }else{
   let h=c.createBufferSource(),f=this.filter(whichWave,freq,q)
   h.buffer=this.white;h.loop=true;h.playbackRate.value=r(.76,1.112);h.connect(f);f.connect(b);h.start(0,r(0,1))
  }
  this.environ[which]={node:b,v:vol}
 }
 space(sea,mixWet=0,tension=0,flood=0,wide=false,shelter=0,western=false){
  if(!this.ctx)return
  if(!this.environ.motor){
   this.field('motor',this.bed,.047,49.43,'sine')
   this.field('beat',this.bed,.016,50.49,'sine')
   this.field('air',this.bed,.086,582,'lowpass')
   this.field('surf',this.bed,.158,169,'bandpass',.59)
   this.field('closed',this.bed,.053,3147,'bandpass',1.08)
   this.field('shore',this.bed,.062,4851,'bandpass',4.4)
   this.field('out',this.bed,.047,1531,'bandpass',.76)
   this.field('fear',this.bed,.063,37,'sine')
   this.field('flood',this.bed,.37,378,'bandpass',.53)
  }
  let t=this.ctx.currentTime
  if(this.last&&t-this.last<.235)return
  this.last=t
  const m=sea?1-mixWet*.21:mixWet*.24,w=1-m,sw=.81+.18*cos(t*.37)+.111*sin(t*.813)
  const levels={motor:m,beat:m,air:m*sw,surf:sw*(wide?.9:m*.547),closed:m*.221,shore:w*(.38+.22*sin(5.6*t)),out:w*sw,fear:tension,flood:flood}
  if(western){
   levels.motor+=.29*shelter
   levels.closed+=.41*shelter
   levels.shore*=1-.89*shelter
   levels.out*=1-.84*shelter
   levels.surf*=1-.79*shelter
  }
  for(let [id,x] of Object.entries(levels)){
   let n=this.environ[id];this.level(n.node,n.v*x,.37)
  }
  if(!this.drip||t>this.drip){
   this.drip=t+r(2.336,6.11)
   if(sea){
    if(r()<.61)this.play('drip',r(-.8,.8),.394+r(0,.21))
    else this.tone(r(103,111),r(.044,.071),r(2.18,4.127),0,92,r(-.61,.61),'sine',.33,1.83)
   }else if(western){
    if(shelter>.3){
     this.play('drip',r(-.76,.71),.331+r(0,.36))
    }else{
     const pan=r(-.87,.73)
     this.noise(.139,2.31,0,382,pan,.34,.622,.239)
     this.tone(218+r(-2,3),.024,1.73,.037,164,pan,'sine',.333,.462)
    }
   }else if(wide)this.play('bird',r(-.61,.61),.36)
   else this.noise(.016,2.6,0,1611,r(-.61,.61),.193,.98,.84)
  }
 }
 play(id,pan=0,gain=1){
  if(!id||!this.ctx||this.options.mute)return
  const tone=(f,a,d,t=0,to=f,v=.41,k='sine',attack=.005)=>this.tone(f,gain*a,d,t,to,pan,k,attack,v)
  const hit=(a,d,f,t=0,v=.356,q=1.2,attack=.003)=>this.noise(gain*a,d,t,f,pan,v,q,attack)
  const click=(t=0,v=1)=>{hit(.259*v,.089,1431,t);tone(670,.058*v,.162,t+.001,317);hit(.087*v,.044,4566,t+.011)}
  const drop=(t=0,a=1)=>{
   let p=r(714,948)
   tone(p,.043*a,.178,t,p*2.6,1.48);hit(.081*a,.169,3489,t+.014,.82)
  }
  if(typeof id==='string'&&id.startsWith('test46-')){
   const v=id.slice(7).split('-').map(Number)
   const p=phase46(v)
   if(p.some(k=>!Number.isFinite(k)||k>21||k< -15))return
   click(0,.41)
   for(let i=0;i<3;i++){
    const time=testAt46(p[i]),f=624*(1+i*.0008)
    const side=(i-1)*.71
    this.tone(f,gain*.063,.467,time,f-.825,side,'sine',.002,.637)
    this.tone(f*2.147,gain*.057,.168,time+.003,f*2.149,side,'sine',.001,.214)
    this.tone(f*3.286,gain*.037,.088,time,f*3.299,side,'sine',.001,.119)
    this.noise(gain*.101,.041,time,2317,side,.249,1.36,.002)
   }
   if(p.every(k=>k===0)){
    hit(.046,.349,1318,1.131,.391,.87,.136)
    hit(.028,.206,2181,1.311,.564,.774,.111)
   }
   return
  }
  if(typeof id==='string'&&(id.startsWith('pair572-')||id==='corridor572'||id==='listenSkin572')){
   const contact=(n,final,t0)=>{
    // The film and the rehearsal must have the same weight and resonance.
    // Do not re-roll timbre or jitter when comparing adjacent tracks.
    hit(.031,.439,2247,t0,.17,1.21,.043)
    const f=.879+.018*n
    for(const [time,h,k] of track572(n,final)){
     const t=t0+time
     if(k==='scuff'){
      hit(.281*h,.132,1188,t,.318,1.31,.021)
      hit(.192*h,.089,383,t+.027,.362,.84,.022)
      tone(651,.036*h,.101,t+.026,821,.347)
     }else if(k==='skin'){
      tone(159,.142*h,.175,t,67,.206)
      hit(.276*h,.109,617,t,.333,.83)
      hit(.199*h,.076,1753,t+.026,.24,1.11)
      for(let i=0;i<3;i++)tone(1198+326*i,.034*h,.046,t+.034+.017*i,2377+134*i,.426)
     }else{
      const hard=k==='heel'
      tone((hard?99:143)*f,.164*h,.234,t,51,.423)
      hit(.389*h,.128,143*f,t,.308,.631)
      hit((hard?.251:.217)*h,.112,(hard?1737:637)*f,t+.004,.563,1.31)
      if(hard)tone(527*f,.056*h,.161,t+.008,362*f,.34)
      hit(.121*h,.073,2311,t+.03)
     }
    }
   }
   if(id==='corridor572')for(let i=0;i<7;i++)contact(i,true,.071+i*.523)
   else if(id==='listenSkin572')contact(4,true,.071)
   else{
    const [,n,k]=id.split('-').map(Number)
    if(!Number.isInteger(n)||!Number.isInteger(k))return
    click(0,.429)
    contact(n,true,.061);contact(k,false,.744)
   }
   return
  }
  if(typeof id==='string'&&id.startsWith('returnDial')){
   // Governor on an old pulse dial. The zero stop pulses ten times.
   const n=Number(id.slice(10))||10
   const end=.036+.092*n
   tone(93+n*7,.084,.213,.006,76+n*4,1.416,'sine')
   tone(1393-n*9,.027,.436,.006,1362-n*9,.871)
   hit(.036,end+.172,836,.011,.19,3.6,.07)
   for(let i=0;i<n;i++){
    const t=.072+.091*i+.003*Math.cos(3*i)
    hit(.119,.033,3357,t,.63,2.11)
    tone(1084,.023,.026,t,934,.311)
    hit(.073,.019,1268,t+.023,.247)
   }
   click(end+.029,.577)
   tone(463,.048,.201,end+.015,271,1.392)
   return
  }
  if(id==='behindMe'){
   // A small wet sole takes a half-step more than we did, behind the ear.
   const t=r(.416,.493)
   hit(.214,.163,196,t,.932,.414,.006)
   hit(.103,.071,2814,t+.018,.72,.867)
   tone(73,.054,.267,t+.006,57,.614)
   hit(.092,.192,532,t+.042,1.09,1.117,.026)
   drop(t+.084,.541)
   return
  }
  if(id==='sheaves'){
   const f=284+386*gain
   tone(67+.252*f,.035,.241,.0,59+.262*f,.23,'triangle',.021)
   tone(f,.043,.162,.0,f*r(.962,1.05),.214,'sine',.019)
   tone(f*3.05,.016,.123,.018,f*3.24,.36)
   hit(.064,.183,182,.006,.061,.57,.013)
   hit(.117,.102,3273,.001,.297,.986)
   hit(.037,.083,2571,.034/gain,.211,1.52)
   hit(.123,.246,513,.014,.062,.463,.077)
   return
  }
  if(id==='brake'){
   hit(.327,1.388,673,0,.148,.717,.379)
   hit(.163,1.384,2064,.014,.14,6.81,.514)
   for(let k of [1,1.009,2.342]){
    tone(441*k,.032,1.247,.052,1172*k,.221,'sine',.623)
    tone(234*k,.029,.813,.511,93*k,.147,'sine',.038)
   }
   hit(.181,.24,88,1.171,.092)
   return
  }
  if(id.startsWith('ivory')){
   const f=[261.6256,293.665,329.628,349.228,391.995,440,493.883,523.251][Number(id.at(-1))]
   for(let [n,a] of [1,.39,.27,.154,.067,.031].entries()){
    let p=f*(n+1)
    tone(p,.128*a,1.463,0,p*.995,1.482,'sine',.052)
    tone(p*1.002,.041*a,1.411,.016,p*.998,1.315,'sine',.067)
   }
   hit(.138,.316,377,.003,.611,.55,.068);hit(.072,.148,2014,.004,.192)
   tone(317,.031,.12,.251,141,.637,'triangle')
   return
  }
  if(id.startsWith('hearBoth')||['recordE','recordW','paperTrack','rollEast','rollWest'].includes(id)){
   const stereo=id.startsWith('hearBoth')
   const duet=id==='paperTrack'||stereo
   const east=id==='recordE'||id==='rollEast'||id.startsWith('hearBoth1')
   const shift=stereo?Number(id.at(-1)):0
   if(this.lastCup)this.level(this.lastCup,0,.012)
   this.cup=this.lastCup=this.bus(stereo?.864:1,this.fx)
   this.cup.connect(this.bus(duet?.111:.233,this.room))
   for(let tr of stereo?[0,1]:[duet?0:1]){
    let isBell=tr?east:true
    let wait=.04+(stereo?(tr?shift:cutGap+4)*stride:0)
    let approach=id.startsWith('roll')
    for(let [j,x] of bumps[Number(isBell)].entries()){
     let t=wait+x
     if(approach)pan=(isBell?.63:-.69)*(j/(bumps[Number(isBell)].length-1)-.21)
     if(stereo)pan=tr?.872:-.872
     const A=(.648+.31*cos(j*4))*(tr?.993:.822)
     let f=isBell?163:118
     hit(.306*A,.122,isBell?419:286,t,.165,.842)
     tone(f,.119*A,.139,t+.005,83,.218,'triangle')
     hit(.211*A,.051,2146,t+.009)
     if(j%3===1)tone(631,.033,.107,t,194,.117,'triangle')
    }
    if(isBell)for(let [k,pt] of bellAt.entries()){
     let t=wait+pt
     for(let [j,f] of [1538,1544,3414,4893].entries()){
      let a=(k===2?.081:.049)*[1,.62,.351,.156][j]
      tone(f,a,.491,t+j*.002,f*(j===0?.996:1),.23)
     }
    }
    hit(.191,.113,553,wait+1.682,.217)
    tone(146,.124,.264,wait+1.682,75,.17,'triangle')
    if(tr===0)hit(.039,2.11,1614,wait,.08,.545,.17)
   }
   this.cup=null
   return
  }
  switch(id){
   case 'stamp':
    hit(.167,.079,491,.145);tone(279,.084,.127,.142,174,.31,'triangle')
    hit(.236,.151,1633,.241,.137,.64,.019);tone(911,.021,.081,.244,1334)
    break
   case 'shiftPaper':
    if(this.lastCup)this.level(this.lastCup,0,.012)
    hit(.116,.176,1645,.0,.143,.93,.06);click(.117,.53);break
   case 'iceAnswer':case 'extraAnswer':case 'manAnswer':{
    // Each cup has its own resonance and a momentary contact with the pipe.
    // Fade the old contact even when notes are still scheduled.
    if(this.lastCup)this.level(this.lastCup,0,.007)
    const mix=this.cup=this.lastCup=this.bus(1,this.fx)
    mix.connect(this.bus(.443,this.room))
    let k=id==='extraAnswer'?1:id==='manAnswer'?2:0
    let f=[.932,1.112,1][k]
    const pattern=[[.049,.312,.697],[.034,.273,.491,.824],[.044,.343,.753]][k]
    for(let j=0;j<pattern.length;j++){
     let t=pattern[j]
     if(k&&j===pattern.length-1){
      hit(.337,.581,1994,t,.718,1.947,.071)
      hit(.114,.419,5323,t+.087,.34,2.122,.036)
      for(let n=0;n<10;n++)hit(.19,.063,478+119*n,t+.026*n,1.01,1.4)
      tone(891*f,.089,.432,t,1517*f,1.191,'triangle',.038)
      tone(714*f,.052,.638,t,623*f,.48,'sine',.043)
     }else{
      hit(.617,.093,861*f,t,.591,.673)
      tone(159*f,.187,.147,t,101*f,1.33)
      for(let [m,p] of [451,1038,1639,3153].entries())tone(p*f,.116/(1+m*.31),.517/(1+m*.23),t+.008,p*f*.972,1.313)
     }
    }
    this.cup=null
    break
   }
   case 'sigh':
    hit(.201,1.11,884,0,.49,.682,.192);hit(.211,.743,1841,.012,.722,.981,.089)
    tone(409,.088,1.042,.019,342,1.176,'sine',.187);break
   case 'beltPin':
    // A broad compressor wheel with a small steel pawl on its rim.
    tone(84,.144,.396,.002,68,.41)
    hit(.212,.105,372,.001,.587,1.318)
    tone(327,.048,.173,.011,296,.391,'triangle')
    hit(.111,.162,1438,.031,.461,2.773)
    hit(.222,.447,319,.048,.239,.924,.097)
    break
   case 'spliceLock':
    tone(118,.139,.581,0,49,1.589)
    hit(.327,.209,711,0,1.741,2.154)
    hit(.116,.192,3422,.031,.591)
    tone(1379,.043,.853,.063,1278,1.116)
    tone(950,.036,.437,.147,932,.817,'triangle')
    break
   case 'spigot':
    hit(.264,.442,1731,.0,.531,.66,.031)
    tone(974,.092,.21,.0,671,.51,'triangle',.019)
    tone(202,.118,.29,.052,99,.512)
    hit(.213,.136,813,.149,.49,.79);break
   case 'pumpUp':case 'pumpDown':{
    let up=id==='pumpUp'
    hit(.203,.167,132,.031,.921,1.7)
    hit(.236,.644,up?609:2414,.027,.419,.89,.127)
    tone(up?124:148,.124,.347,.036,51,.83)
    tone(up?71:102,.112,1.61,.0,up?63:58,.431,'sine',.061)
    if(up){hit(.159,.116,1941,.114);tone(761,.063,.653,.09,552,.64)}
    break
   }
   case 'swallow':
    hit(.108,.528,1784,.032,.863,.647,.347)
    hit(.093,.226,912,.429,.449,.813,.064)
    tone(454,.037,.144,.471,278,.578,'triangle',.036)
    hit(.063,.298,4082,.513,.364,.417,.038)
    break
   case 'sealAir':
    hit(.144,1.463,1964,.037,.841,.45,.179)
    for(let [i,f] of [251,538,789].entries())tone(f,.067/(1+i),1.673,.068,f*1.441,.689,'sine',.412)
    hit(.179,.068,1671,1.329)
    break
   case 'ding':
    hit(.211,.181,1013);hit(.166,.446,1637,.041,.611,.416)
    for(let v of [531,821,1381,1458,2257,4661])tone(v,.088*1100/v,2.38,0,v*.999,1.783)
    break
   case 'returnSix40':{
    hit(.108,.397,754,.054,.284,1.37,.07);click(.374,.486)
    for(const index of refunds){
      const t=drops[index],f=[3608,3356,3109,3772,0,3697,3308][index]
      hit(.044,.187,796,t-.155,.397,.788)
      hit(.206,.063,1576,t,.229,1.34);hit(.13,.054,2276,t+.063,.177,.839)
      tone(f,.047,.357,t,f*.998,.382);tone(f*1.645,.017,.24,t+.007,f*1.642,.413)
      tone(f*.601,.019,.107,t+.073,f*.581,.344)
    }
    break
   }
   case 'returnDish':case 'returnPalm':{
    const dish=id==='returnDish',pitch=1+.109*pan
    hit(.063,.089,729,0,.159,1.32,.017);hit(.045,.102,2188,.029,.194,1.13,.038)
    const end=dish?.216:.168
    for(const d of [0,.041,.067]){
     const a=(d===0?1:d===.041?.47:.186)*(dish?1:.29)
     hit(.199*a,.047,1842,end+d,.217,1.181)
     tone(3213*pitch,.038*a,.246,end+d,3206*pitch,.231)
     tone(5216*pitch,.022*a,.127,end+d,5199*pitch,.154)
     tone(853*pitch,.043*a,.119,end+d,846*pitch,.18)
    }
    if(!dish)hit(.133,.103,512,end,.195)
    break
   }
   case 'clackHigh':case 'clackLow':
    hit(.23,.113,1063);tone(539,.067,.23,0,271);hit(.279,.122,3617,.091)
    tone(id==='clackHigh'?871:481,.076,.326,.084,id==='clackHigh'?864:478,.51)
    break
   case 'pull46':case 'free46':{
    const rise=id==='pull46'
    const start=rise?113:242,end=rise?237:116
    hit(.233,.112,1910,0,.52,.427)
    for(const k of [1,2.137,2.157,4.688])tone(k*start,.087/k,.384,.018,k*end,.378)
    for(let i=0;i<5;i++)hit(.087,.084,1104+133*i,.043+i*.027,.53,.471)
    tone(627,.057,.477,.157,592,.52)
    hit(.272,.116,584,.169,.73,.861)
    break
   }
   case 'ready14':
    hit(.192,.099,4701,.006,.477,.26)
    tone(816,.055,.219,.016,668,.715)
    break
   case 'clap47':{
    // A single two-palm transient in the booth and two shoreline returns.
    // Spread the fingers by a few milliseconds, not a stadium applause loop.
    for(const [offset,a,lr] of [[0,1,pan],[.108,.236,-.73],[.294,.156,.49]]){
     for(let [j,hz] of [973,1856,3970,5693,2779].entries()){
      this.noise((j===0?.698:.483)*gain*a,.049+.009*j,offset+j*.00237,hz,lr,.413,.842,.00089)
     }
     this.tone(681,.176*gain*a,.054,offset+.007,508,lr,'sine',.0017,.316)
     this.noise(.243*gain*a,.154,offset+.009,871,lr,.671,1.321,.003)
    }
    break
   }
   case 'crank47':{
    for(let j=0;j<13;j++){
     const t=j*.044+.00183*j*j
     hit(.154,.042,1460+47*(j%2),t,.321,2.61,.001)
     tone(1467,.034,.091,t+.008,1256,.123)
     hit(.114,.079,319,t+.017,.316,1.41)
    }
    tone(153,.082,.259,.771,91)
    break
   }
   case 'dish49':{
    for(const [j,t] of knocks49.entries()){
     const a=j===1?.641:1
     hit(.238*a,.083,2271,t,.359,2.49,.0012)
     tone(821,.139*a,.132,t+.004,799,.55)
     tone(916,.105*a,.114,t+.008,886,.374)
     tone(126,.097*a,.081,t,106)
     // The other rim strikes the wood twice on settling.
     for(const [n,d] of [.057,.119,.179].entries()){
      hit(a*.091/(n+.758),.051,1520,t+d,.513,.914,.0009)
      tone(543,.055*a/(n+.76),.071,t+d,532)
     }
    }
    break
   }
   case 'sash49':{
    click(.144,.493)
    for(let j=0;j<20;j++){
     const t=.227+j*.0681
     const a=sin(PI*(j+.013)/20)
     hit(.123*a,.113,361+572*a+.246*j,t,.354,1.287,.016)
     tone(174+16*a,.033*a,.179,t,189,.289)
     hit(.096*a,.095,2147,t+.017,.543,.856,.019)
    }
    hit(.417,.201,314,1.49);tone(84,.192,.223,1.492,64)
    click(1.548,.834)
    break
   }
   case 'hollow50':
    // The long, wet slap of the sleeves is answered by the empty deck.
    hit(.29,.752,162,.04,.149,.921,.09)
    tone(192,.085,1.271,.112,74,.971,'sine',.052)
    hit(.127,.851,992,.186,.442,.696,.178)
    for(let n=0;n<5;n++)hit(.082,.54,2161-226*n,.249+n*.135,.829,.6,.095)
    break
   case 'cotton50':
    hit(.158,.845,1563,.066,.84,.77,.114)
    hit(.184,.462,637,.707,.83,.7,.11)
    tone(1196,.032,.723,.994,1414,.7,'sine',.027)
    break
   case 'slide52':
    hit(.312,.241,217,.01,.439,.784,.05)
    tone(237,.084,.184,.127,162,.837,'triangle')
    for(let i=0;i<8;i++){
     const h=.191+i*.071
     hit(.134+.012*(i%2),.251,249+21*i,h,.371+.037*i,1.2,.059)
    }
    hit(.307,.417,152,.931,.813,.851,.016)
    click(1.025,.56)
    break
   case 'rap53':
    for(const [t,v] of [[.476,1],[.821,.552]]){
     hit(.173*v,.077,1677,t,.324,.817,.002)
     for(const [k,j] of [395,619,1154,3113].entries())
      tone(j,.107*v/(k+.9),.382-k*.065,t,j-3,.337,'sine',.0021)
    }
    break
   case 'change53':
   case 'tenth53':{
    const one=id==='tenth53'
    for(const [k,t] of (one?[.013,.133,.228,.296,.347,.383]:[.024,.187,.236,.292,.416,.452,.587]).entries()){
     const v=one ? Math.exp(-4.2*t):.638+.282*Math.sin(k*4.826)
     const f=(one?2458:1914)+144*(k%2)
     hit(.136*v,.089,1377,t,.36,1.358,.00081)
     tone(f,.072*v,.257,t,f-27,.249,'sine',.0019)
     tone(1.73*f,.034*v,.176,t,1.712*f,.223,'sine',.0012)
     tone(f*.3,.027*v,.181,t,.29*f,.519,'sine',.0021)
    }
    hit(.047,one?.336:.725,785,0,.431,1.24,.022)
    break
   }
   case 'sneak52':
    tone(853,.091,.163,0,1233,.649,'sine',.013)
    hit(.082,.116,1476,.035,.348,.746,.017)
    hit(.246,.156,236,.057,.618,1.53,.009)
    break
   case 'seatRock52':
    for(const [i,t] of [.002,.17,.285,.481].entries()){
     hit(i%2 ? .097:.182,.167,i%2?326:573,t,.337,.571,.007)
     if(i%2===0)tone(617,.059,.226,t+.006,433,.408,'sine',.006)
    }
    break
   case 'chairs52':
    for(const t of [0,.591]){
     hit(.116,.376,632,t,.498,.924,.014)
     tone(311,.087,.36,t+.136,672,.534,'triangle',.03)
     click(t+.373,.751)
     hit(.254,.378,252,t+.604,.368,1.318,.011)
     hit(.157,.323,1042,t+.664,.423,1.519,.013)
     tone(564,.106,.417,t+.667,548,.495,'sine',.004)
    }
    break
   case 'tear52':
    hit(.213,.222,1108,.0,.323,.357,.012)
    for(let j=0;j<9;j++){
     hit(.193-.011*j,.093,1663+j*178,.241+j*.021,.364+j*.014,.82,.003)
    }
    click(.482,.309)
    hit(.069,.174,3517,.536,.636,1.785,.052)
    break
   case 'takeSeats51':
    for(const t of [0,.378]){
     hit(.414,.388,527,t,.461,1.51,.012)
     tone(494,.13,.415,t+.147,479,.333,'sine')
     click(t+.246,.418)
     hit(.147,.571,2542,t+.172,.551,1.652,.107)
    }
    break
   case 'reelSpin51':{
    hit(.081,.863,611,0,.48,1.042,.081)
    for(let i=0;i<20;i++){
     const t=i/24
     hit(i%4?.044:.066,.038,1648,t,.174,2.01,.002)
     tone(238,.058,.031,t+.007,144,.781,'sine',.002)
    }
    break
   }
   case 'catch51':
    tone(1152,.078,.194,0,1171,.791,'sine')
    tone(1732,.061,.396,.085,1729,.699,'sine')
    break
   case 'extend51':
    hit(.271,1.711,322,0,.429,1.676,.031)
    tone(67,.181,1.418,0,131,.544,'sine',.235)
    for(let i=0;i<8;i++){
     const t=.172*i+.131
     hit(.151,.183,447+i*37,t,.381,.737,.004)
     click(t+.081,.226)
    }
    hit(.456,.392,109,.1+1.431)
    break
   case 'gust50':
    tone(522,.044,.442,.073,595,.83,'sine',.136)
    tone(1088,.028,.339,.083,1193,.896,'sine',.122)
    hit(.222,2.911,529,.383,.63,.856,.863)
    hit(.203,2.649,185,.77,.46,.57,.622)
    tone(78,.129,2.604,.357,49,.618,'sine',.849)
    for(let n=0;n<6;n++)hit(.058,.462,2167-n*121,1.073+n*.392,.473,.7,.186)
    break
   case 'hiss49':{
    hit(.38,.582,1193,0,.58,.813,.146)
    tone(1426,.045,.537,.002,1494,.94,'sine',.093)
    tone(1464,.026,.618,.027,1542,.855,'sine',.122)
    break
   }
   case 'tapGlass47':{
    for(const d of [0,.276,.495]){
     hit(.189,.09,2824,d,.449,1.341)
     for(const [i,f] of [662,1483,2519,3986].entries())tone(f,.072/(1+i*.512),.234/(1+i*.14),d+.003,f+.73,.491)
    }
    break
   }
   case 'till47':{
    hit(.217,.113,512,.011,.44)
    hit(.244,.232,732,.102,.413,1.739)
    for(const [i,f] of [1142,1144.2,2173,2717,3821,4334].entries()){
     tone(f,.059/(1+i*.383),1.262/(1+i*.231),.129+i*.0011,f+.133,.617)
    }
    break
   }
   case 'shut14':
    hit(.486,.087,921,.019,.832,.361)
    tone(118,.143,.211,.017,92,.83)
    tone(264,.067,.263,.035,217,.54)
    break
   case 'below14':
    hit(.333,.147,626,.015,.62,.38)
    for(let [i,f] of [147,316,619,884,1257].entries()){
     tone(f,.158/(1+i*.974),.786/(1+i*.113),.021+i*.005,f*.983,.785)
     tone(f*.906,.043/(1+i*.83),.519,.113+i*.008,f*.904,.82)
    }
    break
   case 'pip48': case 'fourth48':{
    // A short, very clear time pip above the physical knock on the
    // footplate. Only the last one is sustained and an octave higher.
    const long=id==='fourth48'
    const f=long?880:440
    click(.008,.534)
    hit(.254,.093,486,.032,.43,.641)
    for(const [i,hz] of [157,302.1,348,442,613,818].entries()){
     tone(hz,.085/(1+i*.317),.964-.071*i,.015+i*.003,hz*.994,.814)
    }
    tone(f,long?.144:.131,long?2.611:.433,.071,f,.264,'sine',.002)
    tone(f*2.008,.024,long?.953:.231,.073,f*2.003,.148)
    tone(f*.996,.047,long?1.632:.556,.158,f*.996,.868)
    break
   }
   case 'bell14':
    hit(.447,.052,2129,.007,.807,.42)
    hit(.369,.219,712,.011,.751,.37)
    tone(174,.211,.636,.004,147,.795)
    for(let [i,f] of [316,619,884,1257,1669,2681].entries()){
     tone(f,.12/(1+i*.691),.97/(1+i*.238),.019+i*.004,f*.985,.844)
     tone(f*.91,.046/(1+i*.89),.67/(1+i*.324),.113+i*.005,f*.897,.817)
    }
    break
   case 'soleR':case 'soleL':{
    const d=id==='soleR'?1:.904
    hit(.393,.278,138*d,.032,.961,.89)
    hit(.179,.104,2184*d,.073,.721,.68)
    hit(.086,.718,601*d,.029,.921,1.43,.06)
    tone(152*d,.259,.383,.013,53*d,.736,'sine',.032)
    for(let [i,f] of [96,317,578,786,1536,3702].entries())tone(f*d/(1+i*.017),.128/(1+i*.68),.933/(1+i*.273),.031+i*.007,.97*f*d/(1+i*.017),.881)
    drop(.183,.62)
    break
   }
   case 'grateMask':
    hit(.262,.74,3587,0,.768,.69,.039)
    tone(111,.088,.812,.009,71,.612,'triangle')
    for(let j=0;j<2;j++)for(let f of [722,1343,2547])tone(f,.048,.63,.073*j,1.059*f,1.218)
    break
   case 'intake':case 'catchHiss':{
    let v=id==='catchHiss'?1:.55
    hit(.193,.653,469,.015,.677,.584,.096)
    hit(.143,.852,1461,.036,.411,.413,.187)
    hit(.094,.428,3691,.113,.266,.892,.193)
    tone(724,.045*v,.458,.122,687,.733,'sine',.061)
    tone(139,.098*v,.641,.006,83,.96,'sine',.208)
    if(v===1)for(let q of [0,.102,.206]){hit(.185,.147,1681,q);tone(584,.07,.71,q,583,.83)}
    break
   }
   case 'applause':
    for(let j=0;j<95;j++)hit(r(.033,.226),r(.078,.136),r(329,3468),.016*j,.741,r(.343,1.616))
    for(let j=0;j<4;j++)hit(.182,.191,313+j*131,1.714+j*.308,.68)
    break
   case 'knockSmall':
    for(let t of [.0,.169,.832,1.516,1.771]){
     tone(396,.069,.117,t,292);hit(.107,.183,1314,t);tone(1216,.027,.092,t+.014,1191)
    }
    break
   case 'jump':
    hit(.24,.19,138,.016,.63);hit(.097,.26,741,.031);hit(.087,.399,1950,.062,.11,1,.081);tone(134,.088,.281,0,49)
    break
   case 'slideScreen':
    hit(.185,1.179,323,.008,.465,.651,.149)
    hit(.163,.743,1939,.105,.376,1.416,.128)
    for(let n=0;n<12;n++){
     const x=n/11,s=.66+.34*sin(3.142*x)
     tone(172*s,.036,.143,.109*n,131*s,.31,'triangle',.042)
     hit(.031,.152,1412*s,.061+.103*n,.286,.376,.03)
    }
    for(let t of [1.297,1.417]){hit(.144,.196,231,t,.817,.342);tone(96,.139,.21,t,64)}
    break
   case 'paperTap':case 'paperTapTwo':case 'paperWrong':case 'paperFirst':{
    const reply=id==='paperTap'?[.878,1.113]:id==='paperTapTwo'?[.711,.971,1.271]:id==='paperFirst'?[.173,.227,.417]:[]
    for(let t of id==='paperFirst'?[0]:[0,.244]){
     hit(.161,.091,1089,t,.21,.51,.004);tone(296,.102,.141,t,221,.45)
     hit(.103,.063,2817,t,.529,.866,.009)
    }
    for(let t of reply){
     tone(154,.09,.216,t,92,.24)
     hit(.194,.154,335,t,.51,.82,.011);hit(.046,.094,1276,t+.016,.428,.76)
    }
    break
   }
   case 'slide':
    hit(.33,.824,473,.014,.397,.43,.063);hit(.139,.69,1911,.029,.393,1.89,.037)
    for(let t of [.165,.376,.503])tone(171,.093,.314,t,65);break
   case 'vault':case 'climb':
    hit(.228,.311,332);hit(.16,.254,1352,.105,.36,.887)
    hit(.149,.546,979,.147,.35,1.01,.19);tone(178,.104,.282,0,76)
    if(id==='climb'){hit(.173,.291,212,.24);hit(.091,.584,641,.189,.51,.56,.13)}
    break
   case 'shutter':case 'farShutter':{
    let far=id==='farShutter'
    let target=far?-.736:.273
    let loud=(far?.376:1)*gain
    for(let [t,k] of [[0,.773],[.039,1.279],[.142,.92],[.235,.168]]){
     this.noise(loud*.492*k,.074,t,far?1232:2066,target,far?.75:.216,1.37,.001)
     this.tone(844,loud*.116,.063,t+.004,474,target,'sine',.001,.442)
     this.noise(loud*.219*k,.038,t+.012,4414,target,.26,2.31,.003)
    }
    hit(.218*loud,.613,371,.179,1.07,.528)
    break
   }
   case 'developer':
    hit(.128,.954,1223,.004,.377,.515,.06);hit(.191,.196,537,.031,.232,1.211)
    for(let j=0;j<7;j++)drop(.08+r(0,.819),.4+r(.1,.39))
    tone(143,.065,.416,.184,196);break
   case 'magenta':
    click(0,1.293);tone(118,.033,.91,.017,99)
    hit(.131,.113,1712,.114);click(.674,.724);break
   case 'blind':
    hit(.141,.351,176,.01,.499,.971);click(.184,1.341);tone(243,.052,.26,.194,125);break
   case 'pull':hit(.146,.388,1377,.1,.746,.926);click(.277,.431);break
   case 'ruffle':
    for(let k=0;k<22;k++){
     const dt=k*.056+r(.0,.111),side=Math.sin(k*.217-1)
     this.noise(.021*gain,.321,dt,784+k*137,side,.66,1.63,.047)
     this.tone(1142+r(-185,162),.008*gain,.174,dt+.047,721,side,'sine',.004,.322)
    }
    hit(.087,1.113,264,.246,.686,.421,.338);break
   case 'frost':
    hit(.108,.246,3216,.0,.236,.91,.035);hit(.086,.142,1447,.027,.13,.51,.009)
    for(let i=0;i<8;i++)hit(.033,.151,2143+317*i,.013*i,.041,1.76,.003)
    break
   case 'folio':case 'paper':
    for(let j=0;j<5;j++)hit(.077,.21,2044+j*542,.044*j,.082,.89,.045)
    hit(.124,.362,596);break
   // An old steel shutter. Individual folds strike the casing at the
   // physical pace of the lift; stopping the player's hand stops the sound.
   case 'roll61grab':
    for(const at of [0,.143]){
     hit(.156,.192,552,at,.67,1.314)
     hit(.064,.041,2642,at+.036)
     tone(432,.073,.194,at,428,.621)
    }
    break
   case 'roll61rattle':case 'roll61ratchet':{
    const f=r(184,202),loose=id==='roll61ratchet'
    hit(.127,.241,r(246,318),.003,.596,.682)
    hit(.093,.167,r(556,636),.054,.819,1.392)
    hit(.065,.058,3556,.027,.63)
    tone(f,.04,.24,.019,f*.816,.59)
    tone(f*3.181,.025,.279,.072,f*3.131,.524)
    if(!loose)tone(1097,.007,.286,.041,1237,.162,'triangle')
    break
   }
   case 'jam61':case 'roll61stop':
    for(const at of [0,.076,.19]){
     tone(137,.122,.482,at,129,.636)
     hit(.227,.31,277,at,.532,.716)
     hit(.117,.192,963,at+.02,.51,1.168)
    }
    tone(id==='jam61'?1604:712,.026,1.058,.021,id==='jam61'?1567:707,.346)
    break
   case 'roll61slack':
    hit(.131,.356,337,.049,.584,.676)
    tone(739,.027,.384,0,558,.27,'triangle')
    hit(.239,.283,163,.422,.436,.81)
    break
   case 'roll61clack':
    for(let j=0;j<5;j++){
     hit(.118,.183,369,.132*j,.712,1.26)
     hit(.092,.076,1663,.038+.133*j,.523,1.412)
    }
    break
   case 'flowBell':
    hit(.138,.192,1864,.003,.211,.29,.21)
    for(let [f,gain,d] of [[517,.187,1.253],[521,.107,.819],[1078,.143,.317],[1321,.076,.534],[1620,.048,.816],[2904,.061,.148]])tone(f,gain,d,.002,f*.9994,.756,'sine',.0036)
    break
   case 'clock': tone(1266,.051,.067);hit(.11,.128,2633);break
   case 'relay':case 'pickup':case 'hook':
    click(0,1.3);click(id==='hook'?.106:.053,1.44)
    tone(id==='hook'?231:353,.14,.289,0,73)
    hit(.3,.231,297,.021,1.12)
    if(id==='hook')hit(.139,.223,846,.125,.61)
    break
   case 'dial':
    for(let j=0;j<5;j++)click(j*.057,.54)
    tone(791,.019,.39,0,237,.12,'triangle');break
   case 'line':case 'connected':
    tone(411,.042,.69);tone(423,.04,.74,.008,413);click(.531);hit(.11,.59,2237,.19);break
   case 'error':case 'break':
    for(let t of [0,.304]){tone(395,.072,.326,t,395,.1,'triangle');tone(410,.051,.337,t)}
    break
   case 'ring':case 'lure':
    for(let i=0;i<13;i++){
     let t=.067*i,f=i%2?807:695
     for(let [m,v] of [[1,.052],[1.014,.033],[2.664,.056],[3.881,.019],[5.49,.012]])tone(m*f,v,.463,t,m*f,1.09)
     hit(.027,.058,2930,t)
    }
    break
   case 'drip':drop();if(r()<.4)drop(.19,.4);break
   case 'sea':case 'wind':case 'quiet':
    hit(.287,1.73,id==='sea'?289:517,.04,.615,.49,.511);break
   case 'emptyPipe':{
    // A small air pocket clears, the pipe starts to whistle, then drops a
    // fourth as the two apertures clear. Keep the child's voice in front.
    hit(.24,.448,174,.002,.81,.65,.018)
    tone(114,.103,.91,.03,38,.76)
    hit(.146,6.31,443,.11,.923,.785,.34)
    hit(.085,5.12,213,3.871,.781,.412,.227)
    for(let k=0;k<31;k++){
     let q=k/30,dt=.18+7.702*q+.688*q*q+r(-.043,.056)
     const f=r(74,129)*(1+q*.394)
     tone(f,.041,.113,dt,f*1.823,.513,'sine',.013)
     tone(f*1.379,.019,.221,dt+.022,f*2.117,.582)
     hit(.047,.18,r(461,1129),dt,.837,.62,.021)
    }
    hit(.11,.402,193,8.896,.94,.78,.019)
    tone(137,.056,.68,9.28,54,.978)
    break
   }
   case 'water':case 'splash':
    for(let j=0;j<10;j++)drop(.058*j,r(.12,.47))
    hit(id==='splash'?.55:.264,.841,343,.016,1.17,.63,.08)
    hit(.103,.533,2371,.068,.744,.75,.12);tone(122,.068,.774,0,51)
    break
   case 'bare':case 'wet':case 'foot':case 'boot':case 'vinyl':case 'hard':case 'wood':case 'rim':
    {
     let hard=id==='boot'||id==='rim'||id==='hard',wet=id==='wet'||id==='bare',seed=r(.832,1.196)
     let strength=hard?1.3:.832
     tone((hard?102:136)*seed,.117*strength,.251,0,48,.57)
     hit(.332*strength,.176,171*seed,0,.326,.531)
     hit(hard?.179:.082,.144,791*seed,.059,.427,.78)
     if(hard){tone(443*seed,.05,.314,.008,352*seed);hit(.177,.104,2287,0)}
     if(wet){
      hit(.217,.251,946*seed,.043,.389,.65,.06)
      for(let j=0;j<4;j++)drop(r(.064,.182),r(.087,.272))
     }
     if(id==='wood')tone(270*seed,.064,.352,.026,191,.27,'triangle')
    }break
   case 'snip':{
    click(.088,1.052);hit(.163,.052,3279,.101,.322,.72)
    tone(612,.069,.223,.094,564,.75)
    hit(.119,.079,1178,.161,.122)
    tone(2603,.031,.166,.135,1631,1.52);click(.22,.374)
    break
   }
   case 'toot':case 'lowHorn':case 'seacall':{
    const one=(t,long,far)=>{
     const d=long?.912:.289,v=far?.733:1
     for(let f of [151,202,304,464,604,817]){
      tone(f*(far?1.023:1),.106*v/(1+f/403),d*1.92,t,f*1.031,.947,'triangle',long?.112:.044)
      tone(f*1.025,.066*v/(1+f/273),d*1.57,t+.011,f*.991,1.42,'sine',long?.271:.063)
     }
     hit(.082*v,d*1.48,746,t+.02,.864,.788,.053)
    }
    if(id==='seacall')for(let [t,len] of [[.0,0],[.493,0],[.98,1],[2.14,0]])one(t,len,true)
    else{click(.0,.861);one(.027,id==='lowHorn',false)}
    break
   }
   case 'fishIn': case 'fishOut':{
    click(.129,.442);hit(.096,.127,883,.173,.587,.426)
    const out=id==='fishOut'
    tone(437,.087,.264,.278,out?793:217,.613,'sine',.017)
    if(out){hit(.088,.183,1381,.529);tone(913,.046,.415,.583,968,.528,'sine',.012)}
    else hit(.24,.361,582,.409,.381,.932)
    break
   }
   case 'liftShell':
    tone(638,.073,.663,.03,1281,.691,'sine',.116)
    tone(671,.024,.739,.076,1171,.643,'triangle',.092)
    hit(.061,.661,3791,.002,.493,1.3,.174);break
   case 'hanabi0':case 'hanabi1':{
    const k=id==='hanabi1'?1.23:1
    hit(.36,.18,882*k,.0,.747,.623)
    hit(.57,1.09,127*k,.012,.833,.844,.014)
    tone(88*k,.221,1.293,.016,37,.577,'sine',.017)
    for(let j=0;j<8;j++)hit(.076-.004*j,.121,1311+j*272,.074+j*.036+Math.cos(3.96*j)*.011,.728,.911)
    hit(.177,1.632,211*k,.27,.951,.778,.053)
    hit(.127,.911,263*k,.598,.839,.468,.056)
    break
   }
   case 'shutFair':
    if(this.flute)this.level(this.flute,0,.048)
    this.flute=null
    break
   case 'flute':case 'fluteFar':case 'festivalArrival':{
    if(this.flute)this.level(this.flute,0,.037)
    this.cup=this.flute=this.bus(1,this.fx)
    this.cup.connect(this.bus(.38,this.room))
    const k=id!=='fluteFar'?.972:.748
    for(let [t,p] of [[0,0],[.426,1],[.667,1],[.88,1],[1.76,0],[2.43,1],[2.658,0],[3.514,0],[4.409,1],[4.861,1],[5.322,0],[6.22,1],[6.668,1]]){
     hit(.197,.353,p?311:118,t,.582,.696)
     tone(p?172:113,.189,.244,t+.003,p?111:72,.818,'triangle',.007)
    }
    for(let [t,p,l] of [[.029,704,.686],[.691,788,.231],[.899,924,.798],[1.751,789,.354],[2.16,711,.694],[3.581,533,.371],[3.982,705,.727],[4.823,621,.237],[5.309,521,1.183]]){
     const f=k*p
     tone(f,.046,l,t,f*.984,.567,'sine',.043)
     tone(f*1.009,.027,l,t+.007,f*.999,.611,'triangle',.051)
     tone(f*2.003,.007,l,t+.014,f*2,.639,'sine',.026)
     hit(.011,l,2.37*f,t,.521,2.41,.021)
    }
    this.cup=null
    break
   }
   case 'thunder':
    for(let i of [0,.231,.366,.49]){
     hit(.581-i*.42,3.18-i,108+i*143,i,.932,.872,.079)
     tone(67+i*44,.094,3.589,i+.224,36,.781,'triangle',.372)
    }
    hit(.117,.627,721,0,.571,.641);break
   case 'whistle':
    for(let t of [.017,.943]){
     for(let f of [138,173,207,277,349,559])tone(f,.075/(1+f/470),.98,t,f*1.019,1.413,'triangle',.11)
     hit(.126,.73,411,t+.02,.735,.62,.187)
    }
    tone(1269,.047,.77,1.875,698,.681,'triangle',.18)
    break
   case 'musicRoom':
    for(let [i,f] of [523.25,440,392,329.62].entries()){
     let t=i*.414
     hit(.088,.184,197,t,.67,.824,.034)
     for(let p of [1,2,3,4,6]){
      tone(f*p,.068/p,.97,t,p*f*(i===3?.941:1),.836,'triangle',.07)
      tone(f*p+1,.054/p,.974,t,p*f*(i===3?.972:1),.96,'sine',.092)
     }
    }
    break
   case 'timeMark':
    for(let t of [0,.382,.764])tone(440,.089,.215,t,440,.13)
    tone(880,.102,1.412,1.146,880,.59);break
   case 'bunny':
    // An uneven wheel, a pause and the bell inside the rabbit's ear.
    for(let t of [0,.063,.129,.21,.31,.446]){
     hit(.112,.09,343,t,.134,.8)
     tone(184-t*72,.071,.147,t,97,.242,'triangle');hit(.066,.053,2313,t+.017)
    }
    tone(1538,.034,.475,.515,1533,.17);tone(1544,.022,.49,.518,1544,.16);tone(3414,.012,.331,.521,3417,.16)
    break
   case 'scrape':case 'hinge':
    hit(.37,.719,352,.011,.73,.66,.093)
    for(let j=0;j<6;j++)tone(227+(j%3)*9,.045,.29,j*.08,252+j*16,.65,'triangle',.038)
    click(.573);break
   case 'haul14':{
    // A pawl runs over the drum, not a single generic impact.
    tone(81,.068,.571,.01,138,.76,'triangle',.098)
    for(let j=0;j<11;j++){
     const t=.061+.394*Math.sqrt(j*.1)+.11*j*.1
     hit(.094,.063,1601+j*73,t,.28,1.634)
     tone(413+j*13,.036,.171,t+.004,419+j*11,.443,'sine')
    }
    hit(.226,.437,261,.593,.716,.651)
    tone(166,.123,.361,.591,64,.621)
    hit(.137,.264,764,.613,.739,1.531)
    break
   }
   case 'truckBoot59': case 'looseBoot59':{
    const c=id==='truckBoot59',p=c?1:.934
    hit(.041,.247,1617,.399,.454,1.314,.053)
    tone(149*p,.05,.321,.496,101,.36,'triangle',.061)
    hit(.339,.334,198,.758,.282,1.19,.006)
    tone(87*p,.136,.513,.758,39,.341)
    hit(.102,.164,1648,.79,.287,1.45,.007)
    tone(548*p,.028,.197,.789,235,.18,'triangle')
    if(!c){hit(.134,.347,1301,.767,.419,1.177);drop(.87,.89)}
    else tone(348,.041,.44,.775,118,.311,'triangle')
    break
   }
   case 'jingle59':{
    // Three keys on a split ring. Beaten teeth against the bow, then
    // the much quieter bounce as the keys settle against the glove.
    for(const [t,p,a] of [[0,1519,.77],[.049,2141,1],[.077,1489,.58],[.167,1636,.71],[.272,2141,.34],[.387,1519,.216]]){
     hit(.119*a,.061,3161,t,.163,1.763,.001)
     tone(p,.036*a,.322,t+.001,p*.998,.21,'sine',.0011)
     tone(1.703*p,.041*a,.239,t,p*1.697,.197,'sine',.001)
     tone(2.169*p,.013*a,.146,t,p*2.176,.196,'sine',.002)
     tone(.41*p,.023*a,.123,t,p*.415,.191,'triangle',.001)
    }
    hit(.055,.58,673,0,.97,.913,.092)
    break
   }
   case 'chain':
    for(let i=0;i<7;i++){
     const t=.037*i+.013*i*i,f=r(624,814)
     tone(f,.029,.128,t,f+17,.444,'triangle')
     tone(f*2.931,.016,.207,t+.003,f*2.927,.53)
     hit(.111,.077,3144,t,.374,1.74)
    }
    break
   case 'shoes':
    for(let j of [0,.377]){
     hit(.204,.176,146,j,.276,.53)
     hit(.064,.157,1963,j+.016,.273,.791)
     tone(167,.068,.153,j,79,.336,'sine')
    }
    break
   case 'knock':
    for(let t of [0,.317,.672]){
     hit(.173,.091,1097,t,.262,1.31)
     tone(261,.092,.224,t,242,.531)
     tone(481,.059,.136,t+.006,463,.319)
    }
    hit(.034,.418,1131,1.045,.336,.349,.077)
    break
   case 'tapGlass':for(let j=0;j<3;j++){let t=[0,.35,1.17][j];hit(.16,.095,472,t);tone(851,.049,.447,t,721,2);tone(298,.081,.251,t,214)}break
   case 'bang':
    tone(118,.19,.46,0,54,1.12,'triangle',.003)
    tone(389,.088,.34,.005,291,.89,'sine',.002)
    tone(912,.047,.21,.008,743,.74,'sine',.002)
    hit(.26,.19,432,0,.78,.86)
    hit(.14,.11,1840,.012,.45,1.42)
    click(.018,.52)
    break
   case 'pencil':
    hit(.092,.14,3420,0,.18,2.14,.014)
    hit(.074,.11,4280,.112,.16,2.48,.012)
    tone(1680,.018,.09,.014,1420,.14,'triangle',.015)
    break
   case 'case':
    click(0,.62)
    hit(.108,.11,1240,.014,.28,.96)
    tone(312,.054,.14,.008,218,.34,'triangle',.004)
    break
   case 'cotWheel':
    for(let [j,t]of [.0,.117,.243,.519,.737,1.057,1.413].entries()){
     let f=1-.047*j
     hit(.171*f,.221,360*f,t,.921,.867,.033)
     tone(142*f,.093*f,.282,t,69,1.07,'triangle')
     if(j%2===1){
      tone(851*f,.049,.379,t+.017,993*f,1.341,'sine',.041)
      tone(1928*f,.031,.246,t,1741*f,.413,'sine',.024)
     }
    }
    break
   case 'fever':
    hit(.283,2.218,221,0,.987,.713,.291)
    tone(62,.219,2.419,.391,37,1.329,'sine',.443)
    tone(94,.132,1.671,.498,57,.933,'sine',.324)
    for(let t of [.562,.694,1.089]){
     tone(129,.149,.628,t,72,.616,'triangle')
     hit(.186,.34,723,t,.964,.84)
     hit(.137,.271,2743,t+.013,.859,.626)
    }
    hit(.192,1.682,813,1.143,.325,.549,.406)
    hit(.151,1.891,2163,1.132,.321,1.37,.471)
    break
   case 'handlebar58':case 'yard58':
    street58(this.ctx,id,this.bus(gain,this.pos(id==='yard58'?.41:-.26,this.fx,id==='yard58'?1.422:.738)))
    break
   case 'chime':case 'bird':case 'bike':case 'china':case 'pot':
    {
     let f=id==='chime'?1423:id==='bird'?2713:id==='bike'?1177:921
     for(let j=0;j<3;j++){
      let t=j*(id==='pot'?.293:.135),p=f*r(.922,1.114)
      hit(.078,.166,1933,t)
      tone(p,.049,id==='pot'?.204:1.1,t,id==='bird'?p*.591:p,1.586)
      tone(p*2.68,.017,.518,t);tone(p*.5,.034,.453,t)
     }
    }break
   case 'rewind':
    click();tone(173,.079,.571,.0,636,.352,'triangle')
    hit(.141,.481,954,.032,.314,.723,.104)
    for(let j=0;j<9;j++)hit(.102,.024,2512,.119+j*.035,.217)
    click(.511)
    break
   case 'tape':case 'power':click();hit(.101,1.121,2312,.06,.36,.57,.131);tone(66,.064,.62,0,103);break
   case 'breath':
    hit(.16,.976,727,0,.888,.58,.312);hit(.146,1.322,1676,.273,.7,.53,.418);break
   case 'breach':case 'pressure':case 'slam':
    tone(74,.252,1.83,0,31,1.43)
    tone(146,.107,1.742,0,59,1.43,'triangle',.047)
    hit(.312,1.49,214,.078,1.669,.573,.171)
    hit(.128,.8,932,.071,1.2)
    if(id==='breach'){tone(291,.049,2.817,.153,189,1.93,'sine',.4);click(.659)}
    break
   case 'pulse':
    tone(87,.144,.392,0,39,.12)
    tone(71,.126,.349,.169,45,.17);break
   case 'found':
    hit(.336,.522,815,.015,2.001,.51,.032);tone(134,.194,1.19,0,42,.97)
    tone(1143,.047,1.41,.089,839,1.1,'sine',.086);break
   case 'ok':tone(587,.057,.659);tone(880,.046,.889,.097);click(0,.34);break
   case 'click':case 'switch':click(0,.69);break
   default:click(0,.69)
  }
 }
}
