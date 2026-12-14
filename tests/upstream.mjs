// Play the first call, save, then replay the unheard side of that same
// call. A paused film must never replay the switch transient on resume.
import assert from 'node:assert/strict'
import { endTrial } from '../src/play/trials.js'
import { fresh, move, serial, restore } from '../src/play/director.js'
import { Cinema } from '../src/cinema/screen.js'
import { movieShot, movieWords, reels } from '../src/cinema/film.js'
import { handset14, filmMemory, fatherCut, ready14 } from '../src/cinema/history.ts'
import { length14, voices14 } from '../src/cinema/upstream.ts'
import { armAngle14 } from '../src/place/relay14.ts'
import { timing } from '../src/audio/timing.js'
import { performances } from '../src/story/performances.js'
import { dist } from '../src/core/math.ts'
import { layout } from '../src/play/space.js'
import { hand14 } from '../src/place/handset.ts'

const name='upstream'
const film=reels[name]
const eq=(a,b,d=.000001)=>assert(Math.abs(a-b)<d,a+' vs '+b)
assert.equal(length14,film.duration)
assert.equal(voices14.length,film.lines.length)
for(let i=0;i<voices14.length;i++){
 const [at,key,forced]=voices14[i]
 const span=forced??timing[key]+.22
 assert(at+span<=(voices14[i+1]?.[0]??length14))
 const line=performances[key]?.text??key
 assert.equal(movieWords(name,at+.001),line)
 assert.equal(movieWords(name,at+span-.001),line)
 assert.equal(movieWords(name,at+.001,false,false),'')
}
const fx={},score={},voice={}
function schedule(memories,elapsed){
 const played=[]
 const ctx={currentTime:661.012,state:'running',createBufferSource(){
  return {connect(v){this.bus=v},start(at,offset){played.push({at,offset,index:this.buffer.index,bus:this.bus})}}
 }}
 const audio={ctx,bus:(_,b)=>b,level(){},fx,score,voice}
 const state={g:{audio},memories,elapsed,track:[length14,length14,length14,1.667].map((duration,index)=>({duration,index}))}
 Cinema.prototype.startAudio.call(state)
 for(let i=0;i<3;i++){
  const p=played[i]
  assert.equal(p.index,i)
  assert.equal(p.bus,[fx,score,voice][i])
  eq(p.at,ctx.currentTime+.061)
  eq(p.offset,elapsed)
 }
 return played[3]
}
for(const t of [.27,.819,1.42,3.749,3.751,4.012,5.109,5.532,6.061,6.611,80.211]){
 let s=fresh()
 move(s,{room:'home',point:[0,0,1.526],look:[1,1.2,3.12],child:true})
 endTrial({s,trial:{kind:'count',t},advance(r){for(let key of r.ids)s.flags[key]=true}})
 let memory=filmMemory(restore(serial(s))),stamp=handset14(memory)
 eq(memory.cutTime14,t)
 eq(stamp-ready14,Math.min(t,fatherCut))
 let t0=movieShot(name,stamp-.001,0,memory)
 let t1=movieShot(name,stamp+.062,0,memory)
 assert.equal(t0.a,'post14')
 assert.equal(t1.a,'post14')
 assert(t0.trip14<0&&armAngle14(t1.trip14)>armAngle14(t0.trip14))
 for(let delta of [-1.721,-.024,0,.011,.56,.983,1.697,5.98]){
  const event=schedule(memory,stamp+delta)
  if(delta>=1.667){assert.equal(event,undefined);continue}
  assert.equal(event.index,3)
  assert.equal(event.bus,fx)
  eq(event.at,661.073+Math.max(0,-delta))
  eq(event.offset,Math.max(delta,0))
 }
}
assert(handset14({childFirst:true})<handset14({sameTime:true}))
assert(handset14({sameTime:true})<handset14({listened:true}))
assert.equal(handset14({cutTime14:NaN}),handset14({}))
// At rest the actual receiver lands exactly on its matching prop.
const cradle=layout('night').actors.find(a=>a.id==='hook')
assert(cradle)
for(let i=0;i<16;i++)eq(cradle.matrix[i],hand14(39).r[i])
for(let n=0;n<length14*24;n++){
 const t=n/24
 for(let floatUp41 of [true,false]){
  const f={floatUp41,stayLow41:!floatUp41}
  const v=movieShot(name,t,0,f)
  assert([v.x,v.y,v.z,...v.target,v.cine.focus,v.fov].every(Number.isFinite))
  assert(dist([v.x,v.y,v.z],v.target)>.09)
  assert(v.fov>=26&&v.fov<93)
  if(n%17===0){
   movieShot(name,length14-t)
   assert.deepEqual(movieShot(name,t,0,f),v)
  }
 }
}
console.log('Sixth goodnight: 1137 frames twice, 11 call times, 88 pause offsets, handset and cradle checked')
