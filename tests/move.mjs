import {runMotion,respawnPoint,feet} from '../src/play/runner.js'
import {side,layout,player,walkAt,playerAt} from '../src/play/space.js'
import {fresh,firstState} from '../src/play/director.js'
import {lookAt,PI,dist,cos,sin} from '../src/core/math.ts'
import {strict as assert} from 'node:assert'
export function tester(id,n=0,fps=60,assist=false){
 let g=layout(id),s=fresh()
 s.room=id;s.player=respawnPoint(s,g,1,n)
 let t=0,h=1/fps,log=[],framecount=0,P=s.player
 let record=[]
 const flag=()=>[s.player.x,feet(s),s.player.z].map(x=>Math.round(x*100)/100).join(',')
 let result=(extra={})=>({where:flag(),log,n:s.safe?.[id],...extra})
 const aim=(x,z,pitch=0)=>{P.yaw=Math.atan2(P.x-x,P.z-z);P.pitch=pitch}
 const go=(test,extra={},limit=4)=>{
  let start=t
  while(!test(P)&&t-start<limit&&!s.loss){
   let a={run:true,x:0,z:1,duck:false,jump:false,hold:false,...(typeof extra==='function'?extra(t-start):extra)}
   let state=runMotion(s,h,a,1,1,assist)
   record.push([t,{...s.player,legs:structuredClone(s.player.legs)},state])
   for(let e of state.effects){
    if(e.type==='anchor')log.push('cp'+e.n)
    else log.push(e.type+' '+flag())
   }
   t+=h;framecount++
  }
  if(!test(P))throw Error(JSON.stringify(result({why:String(test)})))
 }
 const once=(extra={})=>{let q=t;go(()=>t>q,extra)}
 const pause=(secs=.249)=>{let q=t;go(()=>t-q>secs,{x:0,z:0})}
 const hop=(wait=true)=>{
  once({jump:true,hold:true})
  if(wait){go(p=>p.legs.grounded,{hold:true},g.lines.some(b=>b.cable)?6.5:4)}
 }
 return {s,g,P,result,go,aim,once,pause,hop,record}
}
export function shaftTest(fps=60,assist=false){
 const a=tester('shaft',0,fps,assist),{s,P,result,go,aim,once,pause,hop}=a
 aim(-.271,30)
 go(p=>p.z<36.39)
 hop()
 go(p=>p.z<32.978)
 hop()
 aim(-1.076,25)
 go(p=>p.z<25.721)
 hop()
 go(p=>p.z<23.643)
 once({slide:true,duck:true})
 go(p=>p.z<22.124,{duck:true})
 aim(.085,16.731)
 go(p=>p.z<21.031)
 hop()
 go(p=>p.z<16.953)
 pause(.21);aim(5.321,16.764)
 go(p=>p.x>1.572)
 hop()
 go(p=>p.x>4.872)
 pause(.21);aim(4.951,10.17)
 go(p=>p.z<15.028)
 hop()
 go(p=>p.z<11.132)
 pause(.207);aim(.743,10.212)
 go(p=>p.x<4.59)
 hop()
 pause(.19);aim(.691,8.92)
 go(p=>p.z<9.241)
 pause(.17);aim(.733,5.01)
 go(p=>p.z<4.287)
 pause(.21);aim(-2.147,2.231)
 go(p=>p.x<-1.137)
 pause(.264)
 assert.equal(s.safe.shaft,7);return a
}
if(process.argv[1]?.endsWith('/move.mjs')){
 for(let k of [60,90,144,30,24,15,10])for(let choice of [false,true]){
  try{let a=shaftTest(k,choice);console.log(k,choice,a.result().where,k===60?a.result().log:'ok')}
  catch(e){console.log(k,choice,e.message.slice(-105))}
 }
}
