import {filmMemory,handset14,insert14} from './history.ts'
import {reels,movieWords,movieShot} from './film.js'
import {lookAt,min,max,clamp,round,PI} from '../core/math.ts'
import {camera,seaClip} from '../graphics/render.js'
import {$,popup,esc,displayTime,shotButton as btn} from '../interface/common.js'
import * as slots from '../play/save.js'

export function filmPage(){
 const items=Object.values(reels).filter(r=>slots.unlocked().includes(r.id))
 return '<section class="intermission full"><nav class="pauseList cinemaList reelList scroll"><h2>映像記録</h2>'+
  items.map((r,i)=>btn('screen',esc(r.name)+'<small>'+displayTime(r.duration).slice(3)+'</small>','reel'+(!i?' chosen':''),'data-key="'+r.id+'"')).join('')+
  btn('back','戻る','reel'+(items.length?'':' chosen'))+'</nav></section>'
}
const filmKeys=['KeyE','Space','Enter','NumpadEnter']
export class Cinema {
 constructor(g){
  this.g=g;this.box=$('cinema')
  window.addEventListener('keydown',e=>{
   if(!this.active||e.altKey||e.ctrlKey||e.metaKey)return
   if(!e.repeat){
    if(e.code==='Escape'||e.code==='KeyP')this.pause(!this.paused)
    if(filmKeys.includes(e.code)){
     if(e.target?.matches?.('button[data-film]')&&e.code!=='KeyE'){e.target.click();e.target.blur()}
     else if(this.paused)this.pause(false)
     else if(!this.hold)this.hold={key:e.code,start:performance.now()}
    }
    this.hint()
   }
   if(e.code==='Tab'){this.hint();return}
   e.preventDefault();e.stopImmediatePropagation()
  },true)
  window.addEventListener('keyup',e=>{
   if(this.hold?.key===e.code){this.hold=null;this.hint()}
  })
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&this.active)this.pause(true)})
  window.addEventListener('blur',()=>{this.hold=null;if(this.active)this.pause(true)})
  this.box.addEventListener('pointermove',()=>this.hint())
  this.box.addEventListener('click',e=>{
   if(!this.active)return
   let k=e.target.closest('button')?.dataset.film
   if(k==='stop')return this.finish()
   if(k==='pause')this.pause(!this.paused)
   else this.hint()
   e.target.blur()
  })
 }
 get active(){return !!this.film}
 hint(){
  if(!this.active)return
  this.box.classList.add('hinting')
  this.hideAt=performance.now()+1928
 }
 clock(){
  let d=performance.now()/1000
  if(this.sync){
   let ctx=this.g.audio.ctx
   if(ctx?.state==='running')d=ctx.currentTime
   else{
    // A permission or device interruption should never hang a story scene.
    this.sync=false;this.forceCaptions=true;this.zero=d-this.elapsed;this.stopAudio()
   }
  }
  return d
 }
 pause(p){
  if(!this.active||p===this.paused)return
  this.paused=p;this.hold=null;this.hint()
  this.box.classList.toggle('frozen',p)
  $('pauseMovie').innerHTML=p?'再生する':'<kbd>Esc</kbd>一時停止'
  if(p){
   if(this.ready&&this.zero!=null)this.elapsed=max(0,this.clock()-this.zero)
   this.stopAudio()
  }else{
   this.g.enableSound()
   if(this.ready)this.startAudio()
  }
 }
 stopAudio(){
  for(let [node,gain] of this.nodes||[]){
   const a=this.g.audio
   try{a.level(gain,0,.01);node.stop(a.ctx.currentTime+.084)}catch{}
  }
  this.nodes=[]
 }
 startAudio(){
  let a=this.g.audio
  const ctx=a.ctx
  this.sync=!!(ctx&&ctx.state==='running'&&this.track.some(v=>v))
  if(!this.sync){this.forceCaptions=true;this.zero=performance.now()/1000-this.elapsed;return}
  this.forceCaptions=!this.track[2]
  const start=ctx.currentTime+.061
  this.zero=start-this.elapsed
  this.nodes=[]
  this.track.forEach((buffer,i)=>{
   const insert=i===3
   const {wait,skip}=insert14(insert?handset14(this.memories):0,this.elapsed)
   if(!buffer||skip>=buffer.duration)return
   const node=ctx.createBufferSource()
   node.buffer=buffer
   let gain=a.bus(0,[a.fx,a.score,a.voice,a.fx][i])
   a.level(gain,[.817,2.359,.954,.817][i],.014)
   node.connect(gain);node.start(start+wait,skip)
   this.nodes.push([node,gain])
  })
 }
 async begin(id,replay=false){
  let g=this.g,f=this.film=reels[id]
  if(!f){popup('記録が見つかりません。');if(!replay)g.advance();return}
  this.memories=filmMemory(g.s)
  this.ready=false;this.replay=replay;this.hold=null;this.paused=false
  this.zero=null;this.sync=false;this.elapsed=0;this.cut=-1;this.lastWords=null;this.hideAt=0;this.forceCaptions=false
  this.room={};this.nodes=[];this.track=[]
  let seq=this.seq={}
  let a=g.audio,lens=g.lens,r=lens.renderer
  g.input.release();g.input.reset()
  this.previousMusic=a.now
  a.stopVoice();a.playMusic(null,.114)
  if(a.bed)a.level(a.bed,0,.066)
  $('stage').classList.add('projecting')
  this.box.className='loading'
  this.box.innerHTML='<div class="splice" aria-live="polite"></div><p id="subFilm" aria-live="polite"></p><div class="cutmenu"><button data-film="pause" id="pauseMovie"><kbd>Esc</kbd>一時停止</button><button data-film="stop" id="skipMovie"><kbd>Space</kbd>長押しでスキップ</button></div>'
  this.box.hidden=false
  const meter=this.box.querySelector('.splice')
  let startTimer=setTimeout(()=>{if(seq===this.seq&&!this.ready)meter.textContent='映像を読み込んでいます'},634)
  let bail
  let sound=async()=>{
   if(!a.ctx){this.forceCaptions=true;return}
   const ids=this.trackKeys=['scene','play','cast'].map(k=>'reel-'+f.score+'-'+k)
   if(f.id==='upstream')ids.push('reel-upstream-hook')
   const files=await Promise.race([Promise.all(ids.map(k=>a.getFile(k))),new Promise(ok=>{bail=setTimeout(()=>ok([]),16000)})])
   if(seq!==this.seq)return
   this.track=files
   this.forceCaptions=!files[2]
  }
  try{
   r.optician()
   let rooms=this.room
   // Sculpt hero props once under the leader. Never tessellate the first
   // life-size hand in the middle of a dolly shot or miss the impact sound.
   let ready=Promise.all([sound(),...f.rooms.map(async id=>{rooms[id]=await r.load(id)})])
   if(id==='twins')for(const part of ['guestHand','guestTop','guestEye','guestFrock','guestLeg','guestArm','guestSleeve','mirrorPane','stampView'])r.instance(part)
   await ready
   if(seq!==this.seq)return
   this.ready=true;lens.refresh=true
   this.box.classList.remove('loading');meter.textContent=''
   this.paint(true)
   if(document.hidden)this.pause(true)
   if(!this.paused)this.startAudio()
   if(g.options.showKeys)this.hint()
  }catch(e){
   if(seq!==this.seq)return
   console.error('映像の読み込み',e)
   this.finish()
   popup('映像の一部を開けませんでした。映像記録から再生できます。',4.1)
  }finally{clearTimeout(startTimer);clearTimeout(bail)}
 }
 update(dt){
  let now=performance.now()
  if(this.hold){
   let pct=clamp((now-this.hold.start)/758)
   this.box.style.setProperty('--held',round(pct*100)+'%')
   if(pct===1){this.finish();return}
  }else if(this.hideAt){
   this.box.style.setProperty('--held','0%')
   if(!this.paused&&now>this.hideAt){this.box.classList.remove('hinting');this.hideAt=0}
  }
  if(!this.ready||this.paused)return
  this.elapsed=max(0,this.clock()-this.zero)
  if(this.elapsed>=this.film.duration){this.finish();return}
  let o=this.g.options
  let words=movieWords(this.film.id,this.elapsed,o.subtitles||o.mute||!o.voices||!o.volume||this.forceCaptions)
  if(words!==this.lastWords){
   this.lastWords=words;$('subFilm').textContent=words
  }
  if(this.g.s&&!this.replay)this.g.s.time+=min(.835,dt)
 }
 paint(force=false){
  if(!this.ready||!this.active)return
  let g=this.g,l=g.lens
  if(this.paused&&!force&&!l.refresh)return
  if(typeof __TEST__!=='undefined'&&__TEST__&&window.__freeze&&!force)return
  l.refresh=false
  l.size(4/3);let r=l.renderer
  let q=movieShot(this.film.id,this.elapsed,g.options.noMotion?1:0,this.memories)
  let A=[q.x,q.y,q.z]
  let [y,x]=lookAt(A,q.target)
  const v=camera(A,y,x,q.fov*PI/180,l.aspect,.036,seaClip(q.a,q.b),q.roll)
  q.temporal=g.options.temporal&&this.cut===q.cutIndex&&!this.paused
  if(this.cut!==q.cutIndex)r.historyFrame=0
  q.exposure*=g.options.light;this.cut=q.cutIndex
  r.draw(v,this.room[q.a],this.room[q.b],q)
 }
 clear(){
  this.stopAudio()
  let g=this.g,l=g.lens,r=l.renderer,a=g.audio
  this.seq=null;this.film=null;this.hold=null
  this.box.hidden=true;this.box.replaceChildren();this.box.className=''
  $('stage').classList.remove('projecting')
  if(a.bed)a.level(a.bed,.72,.123)
  for(let k of this.trackKeys||[])a.cache.delete(k)
  this.track=[];this.room=null;l.skip=8;l.refresh=true
  if(r){
   r.historyFrame=0
   r.prune([l.a?.id,l.b?.id,l.scope?.shape?.id])
  }
  g.input.reset()
 }
 finish(){
  if(!this.active)return
  const g=this.g,id=this.film.id,again=this.replay
  try{slots.unlock(id)}catch{}
  this.clear()
  if(again){g.audio.playMusic(this.previousMusic||(g.s?null:'depths'),.378);g.view()}
  else{
   g.alpha=.001;g.advance();g.autosave()
  }
  g.lastFrame=0
 }
}
