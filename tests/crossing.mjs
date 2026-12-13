import {routes} from './routes.mjs'
import {tester} from './move.mjs'
import {crossing,crossingSet,resetRace} from '../src/play/race.js'
import {respond,pump,done,serial,restore,automatic,connect,known} from '../src/play/director.js'
import {restartAt} from '../src/play/runner.js'
import {strict as a} from 'node:assert'
function scene(s,assist=false){
 let out=[]
 const box={s,options:{assist,subtitles:true},audio:{play:(...v)=>out.push(v)},input:{reset(){}},fear:0,current:null}
 function tick(dt,m={distance:0}){
  let b=box.s
  if(!box.current&&!b.loss&&automatic(b)){
   let e=pump(b)
   if(b.active==='freed'&&e)return 'win'
  }
  crossing(box,dt,m,{})
  const data={light:{},alpha:1}
  crossingSet(b,data)
  if(data.divers)for(let d of data.divers)a(d.p.every(Number.isFinite))
  if(b.loss)return 'lost'
 }
 return {box,out,tick}
}
for(let assist of [false,true]){
 for(let fps of [10,15,24,30,60,90,144]){
  let {s,record}=routes.duct_3(fps,assist)
  s.chapter=3;s.flags={alarms:true,adult:true,seekNorth:true,seePhones:true,noBooth:true,callFeed:true}
  known(s,'duct','air')
  s.link=null;s.redial='air'
  let {box,out,tick}=scene(s,assist)
  let status,ts
  for(let [t,p,m] of record){
   box.s.player=p
   if(!box.s.link&&p.z<32.5){
    connect(box.s,'air')
    box.current={op:'door'}
    for(let i=0;i<fps;i++)a(!tick(1/fps))
    box.current=null
    box.s=restore(serial(box.s))
   }
   status=tick(1/fps,m)
   if(status){ts=t;break}
  }
  a.equal(status,'win')
  a(!box.s.risk&&box.s.ambient.lastFoot)
  a(out.some(a=>a[0]==='soleL'))
  console.log('win',fps,assist,ts.toFixed(2),'s +1s switch, rival',box.s.ambient.lastFoot.z.toFixed(2))
 }
}
for(let cp of [3,4,5]){
 let {s}=tester('duct',cp)
 s.chapter=3;s.safe={duct:cp};s.flags={adult:true,alarms:true,racing:true}
 s.risk={id:'relayRun',room:'duct',z:41.7,elapsed:0}
 resetRace(s)
 let {box,out,tick}=scene(s)
 box.current={op:'note'}
 for(let i=0;i<3000;i++)tick(1/60)
 a.equal(s.risk.elapsed,0)
 box.current=null
 let status
 for(let i=0;i<2400&&!status;i++)status=tick(1/60)
 a.equal(status,'lost')
 a(out.some(a=>a[0]==='ring'))
 a.equal(s.athletics.late,1)
 a(s.loss.race&&s.loss.caught)
 restartAt(s);resetRace(s)
 a(!s.loss&&s.risk.retries===2)
 a.equal(s.safe.duct,cp)
 a(s.risk.z>s.player.z-5)
}
console.log('Elapsed frozen on events, failure and manual resume OK')
