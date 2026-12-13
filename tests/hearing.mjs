// The room should not rely on a particular timestep or on the camera seeing the diver.
import {runStory} from './narrative.mjs'
import {fresh,serial,restore,connect,currentJobs,automatic} from '../src/play/director.js'
import {canStand,layout} from '../src/play/space.js'
import {hunting,wake,distract,resetHunt} from '../src/play/hunt.js'
import {restartAt} from '../src/play/runner.js'
import {strict as a} from 'node:assert'
const room=layout('bell')
const base={}
runStory({take(s,j){if(j.id==='privateCabinet')base.s=serial(s)},until:s=>!!base.s})
function move(s,x,z){s.player={x,y:1.574,z,yaw:0,pitch:0,legs:{grounded:true,base:0}}}
for(let fps of [10,15,24,30,60,90,144])for(let assist of [true,false]){
 let s=restore(base.s),t=0
 const events=[]
 let g={s,fear:0,options:{assist,subtitles:true},input:{reset(){}},audio:{play:(...args)=>events.push([t,...args])},wave(){}}
 function step(sec,type='',dt=1/fps){
  let start=t
  while(t<start+sec-dt*.02&&!g.s.loss){
   const p=s.player,r=!!type
   hunting(g,dt,{steps:r?(type==='run'?5.64:1.63)*dt:0,effects:[]},{run:type==='run',duck:type==='duck'})
   t+=dt
   let h=g.s.threat
   a(Number.isFinite(h.cycle)&&h.elapsed>0)
   a(canStand(room,...h.pos,h.radius-.011,false,null,1.94,false),'diver too tall at '+h.pos+' '+fps)
   a(Number.isFinite(g.fear))
  }
 }
 let h=s.threat,dist=(p,b=h.pos)=>Math.hypot(b[0]-p[0],b[1]-p[1])
 move(s,0,4.366)
 const speaker=[room.points.backStand[0],room.points.backStand[2]]
 step(6.79,'run')
 a(dist(speaker)<.49,'diver ignored bell')
 a(events.some(q=>q[1]==='lure'))
 a(events.some(q=>q[1]==='soleR')&&events.some(q=>q[1]==='soleL'))
 h.lured=0;h.patrol=undefined;h.route=[];h.goal=null;h.reason='ready'
 let p=structuredClone(h.pos)
 move(s,-1,16.819);step(2.9,'duck')
 a(dist(p)===0,'learned destination of crouching player')
 move(s,-3.827,14.9);step(.296,'run')
 a(h.goal&&dist([-3.827,14.9],h.goal)<.41,'failed to learn location from one sound')
 move(s,1.243,16.431);step(3.419)
 a(dist([-3.827,14.9])<.483&&!s.loss,'cheated while player was silent')
 s=restore(serial(s));g.s=s;h=s.threat
 const loc=h.pos.slice()
 connect(s,'studio');step(.183)
 a.equal(h.reason,'bell')
 step(2.051,'run')
 a(h.pos[0]>loc[0]+.59)
 connect(s,null)
 step(.372,'duck');a(!h.lured&&!h.route.length,'still following disconnected receiver')
 let end=h.pos.slice();step(.636)
 a(dist(end)<.001,'did not stop when line ended')
 step(10.1,'run')
 a(s.loss?.caught,'no collision')
 s.safe={bell:1}
 restartAt(s);resetHunt(s);a(!s.loss&&s.threat.grace>=2.9)
 step(.621);a(!s.loss)
 console.log(fps,assist,'ok',events.length)
}
