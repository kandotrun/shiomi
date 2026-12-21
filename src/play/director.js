import {lockTime49} from './hoist49.ts'
import {park14} from './gantry14.ts'
import {layout,side,player,playerAt,rotatePlayer,farSide,nearest,walkAt,canStand} from './space.js'
import {chapters} from '../story/index.js'
import {titles,places,roomLine,roomName,phoneId} from '../story/places.js'
import {has,mark,door,cut,tell,call,sound,entry,freeze,event} from '../story/language.js'
import {outsideBeam52} from './shadow52.ts'
import {PI,min,max,clamp,dist} from '../core/math.ts'
import {distract} from './hunt.js'
export const SCHEMA=4
export function fresh(){
 return {
  v:SCHEMA,chapter:1,flags:{},room:'home',link:null,player:null,contacts:[],history:[],known:[],visited:[],
  time:0,walking:0,meters:0,calls:0,cuts:0,hooks:[],book:[],items:[],puzzles:{},outcomes:{},
  tide:{},risk:null,threat:null,survivors:[],touched:{},warnings:[],log:[],entries:{},clues:[],memory:[],
  ambient:{},q:[],trial:null,steps:0,stamp:0,ending:null,notesRead:{},stamped:{},guidance:null,mode:'story'
 }
}
const addOnce=(a,k)=>{if(!a.includes(k))a.push(k)}
export function flag(s,id){
 if(id.startsWith('!'))delete s.flags[id.slice(1)]
 else s.flags[id]=true
}
export function posOf(s,where){
 let [r,point]=where.split('.')
 let g=layout(r),p=g.points[point]||[0,1.26,.013]
 return s.link===r?farSide(p):p
}
export function arrive(s,room){
 addOnce(s.visited,room);addOnce(s.known,room)
 s.lastSpot=room
}
export function known(s,...ids){
 for(let id of ids)if(places[id]){addOnce(s.known,id);addOnce(s.contacts,id)}
}
// Apply at the end of closing, or at the start of opening, not gradually during transit.
export function connect(s,id){
 if(s.link){
  let old=side(s),other=old===s.room?s.link:s.room
  if(old===s.link){
   rotatePlayer(s.player)
   s.room=old
  }
  s.link=null
  if(s.player.z<.51)s.player.z=.51
  let g=layout(s.room)
  if((!g.route||s.player.z<.74)&&!canStand(g,s.player.x,s.player.z)){
   let p=nearest(g,playerAt(s))
   s.player.x=p[0];s.player.z=p[2]
  }
  s.redial=other
  known(s,old,other)
  if(!id)s.cuts++
 }
 if(id&&id!==s.room){
  s.link=id;s.redial=id;s.calls+=1
  s.history.unshift({from:s.room,to:id,t:Math.round(s.time)})
  if(s.history.length>80)s.history.length=80
  known(s,s.room,id)
 }
}
export function move(s,{room,point,look,child=false}){
 s.room=room;s.link=null;s.redial=null
 s.player=player(room,point,look,child)
 arrive(s,room)
}
export function currentJobs(s,optional=false){
 return (chapters[s.chapter].jobs||[]).filter(j=>!s.flags[j.id]&&(!j.optional||optional)&&has(s.flags,j.need)&&!(j.until&&has(s.flags,j.until)))
}
export function objective(s){
 const jobs=currentJobs(s)
 return jobs.find(j=>j.at.some(a=>a.startsWith(side(s)+'.')))||jobs[0]||null
}
export function jobAt(s,room,id){
 let key=room+'.'+id,all=currentJobs(s,true)
 return all.find(j=>!j.optional&&j.at.includes(key))||all.find(j=>j.at.includes(key))
}
export function automatic(s){
 if(s.q.length||s.loss||s.player.legs?.grip)return false
 const ride=s.player.legs?.ride,stopped=!!(ride?.visit49&&!ride.answered49&&ride.elapsed===lockTime49)
 if(s.player.legs?.grounded===false&&!stopped)return false
 let id=side(s),g=layout(id),k=s.link===id?-1:1,p=s.player
 for(let j of currentJobs(s,true)){
  if(!j.reach||!!j.lineStop!==stopped)continue
  let target=j.at.find(v=>v.startsWith(id+'.'))
  if(!target)continue
  if(j.outsideBeam&&!outsideBeam52(p.x*k,p.z*k))continue
  if(j.zRange&&(p.z*k<j.zRange[0]||p.z*k>j.zRange[1]))continue
  let [x,y,z,r,dy]=j.reach
  const head=p.legs?p.legs.base+(p.child?1.023:1.574):p.y
  if(Math.abs(head-y)<(dy||2.5)&&Math.hypot(p.x*k-x,p.z*k-z)<=r){
   // Conversation must not push a runner over the edge when they let go of the controls.
   if(p.legs&&!j.passing){p.legs.vx=p.legs.vz=p.legs.slide=0}
   return respond(s,id,target.split('.')[1])
  }
 }
 return false
}
export function phoneList(s){
 let here=side(s),peer=s.room===here?s.link:s.room
 let list=s.contacts.filter(id=>id!==here&&id!==peer)
 return list.sort((a,b)=>Number(b===s.redial)-Number(a===s.redial))
}
export function canRecall(s){return !!(s.flags.adult&&s.redial&&s.redial!==side(s)&&s.contacts.includes(s.redial))}
export function afford(s,room,id){
 let j=jobAt(s,room,id)
 if(j)return {label:j.action,job:j,active:!j.optional}
 // The phone in the last kitchen is the receiver of the last open
 // line. It cannot be used to dial out to a retired extension.
 if((room==='table58'||room==='shop61')&&(id===phoneId(room)||id==='@hook'))return
 if((id===phoneId(room)||id==='@hook')&&s.flags.adult){
  if(id==='@hook'){
   if(s.link)return {label:'回線を切る'}
   if(canRecall(s))return {label:roomName(s.redial)+'を呼び直す'}
   return
  }
  if(s.contacts.length||s.link)return {label:s.link?'通話を切る':'電話をかける'}
 }
 const ch=chapters[s.chapter]
 if(ch.afford){
  let other=ch.afford(s,room,id)
  if(other)return other
 }
 let ref=s.touched[room+'.'+id]
 if(ref&&s.book.some(doc=>doc.id===ref))return {label:'もう一度読む',ref}
}
export function respond(s,room,id){
 if(s.q.length||room!==side(s))return false
 let a=afford(s,room,id)
 if(!a)return false
 if(a.job){
  let j=a.job
  s.active=j.id;s.source=room+'.'+id
  if(j.id==='secondAnswer')s.touchedSeat=id==='gift'?8:0
  s.q=[...j.program,{op:'done',id:j.id,optional:!!j.optional}]
 }else if(a.ref){
  let doc=s.book.find(item=>item.id===a.ref)
  if(!doc)return false
  s.q=[{...doc,op:doc.op||'note',revisit:true}]
 }else if(a.script)s.q=a.script.slice()
 else if(s.link){
  let key=side(s)
  s.q=[cut()]
  if(s.chapter===1&&s.flags.firstCall&&!s.flags.hang1&&s.flags.simmer&&key==='night')
   s.q.push(mark('hang1'))
 }else if(id==='@hook'&&canRecall(s))s.q=[door(s.redial,'redial')]
 else s.q=[{op:'bookcall'}]
 return true
}
export function appliedFlags(s,ids){for(let id of ids||[])flag(s,id)}
export function firstState(mode='story'){
 let s=fresh(),c=chapters[1]
 s.mode=mode
 s.q=c.intro.slice()
 let [room,point,look,child]=c.start
 move(s,{room,point,look,child})
 return s
}
export function serial(s){
 return JSON.stringify(s)
}
const plainObject=v=>Boolean(v&&typeof v==='object'&&!Array.isArray(v))
const finiteNum=v=>typeof v==='number'&&Number.isFinite(v)
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k)
const validPlace=id=>typeof id==='string'&&own(places,id)&&Boolean(places[id])
const strArray=a=>Array.isArray(a)&&a.every(v=>typeof v==='string')
function validQueueItem(e,depth=0){
 if(depth>16||!plainObject(e)||typeof e.op!=='string')return false
 switch(e.op){
  case 'bookcall':return true
  case 'know':case 'mark':return strArray(e.ids)
  case 'done':case 'sound':case 'puzzle':case 'trial':case 'end':case 'film':
   return typeof e.id==='string'&&e.id.length>0
  case 'note':case 'take':
   return typeof e.id==='string'&&e.id.length>0&&(e.title===undefined||typeof e.title==='string')&&(e.text===undefined||typeof e.text==='string')
  case 'say':
   return (e.text===undefined||typeof e.text==='string')&&(e.who===undefined||typeof e.who==='string')
  case 'slate':
   return finiteNum(e.time)&&(e.title===undefined||typeof e.title==='string')&&(e.place===undefined||typeof e.place==='string')
  case 'move':return validPlace(e.room)
  case 'door':case 'dial':return e.to===''||e.to==null||validPlace(e.to)
  case 'focus':return typeof e.where==='string'&&validPlace(e.where.split('.')[0])&&finiteNum(e.len)
  case 'next':return Number.isInteger(e.number)&&own(chapters,e.number)&&Boolean(chapters[e.number])
  case 'hazard':return (e.id===''||e.id==null||typeof e.id==='string')&&(e.data==null||plainObject(e.data))
  case 'event':
   if(typeof e.id!=='string'||!e.id)return false
   if(e.id==='bait')return plainObject(e.data)&&(typeof e.data.point==='string'||Array.isArray(e.data.point))&&(e.data.seconds===undefined||finiteNum(e.data.seconds))
   if(e.id==='face')return typeof e.data==='string'&&validPlace(e.data.split('.')[0])
   if(e.id==='tide'||e.id==='hunt')return plainObject(e.data)
   return true
  case 'if':
   return typeof e.test==='string'&&Array.isArray(e.yes)&&Array.isArray(e.no)&&e.yes.every(v=>validQueueItem(v,depth+1))&&e.no.every(v=>validQueueItem(v,depth+1))
  case 'option':
   return Array.isArray(e.choices)&&e.choices.length>0&&e.choices.every(c=>Array.isArray(c)&&typeof c[0]==='string'&&Array.isArray(c[1])&&c[1].every(v=>validQueueItem(v,depth+1)))
  default:return false
 }
}
export function restore(v){
 let s=typeof v==='string'?JSON.parse(v):structuredClone(v)
 if(
  !plainObject(s)||
  s.v!==SCHEMA||
  !Number.isInteger(s.chapter)||!own(chapters,s.chapter)||!chapters[s.chapter]||
  !validPlace(s.room)||
  (s.link!=null&&(s.link===s.room||!validPlace(s.link)))||
  !plainObject(s.player)||!['x','y','z','yaw','pitch'].every(k=>finiteNum(s.player[k]))||
  !Array.isArray(s.q)||!s.q.every(e=>validQueueItem(e))||
  !plainObject(s.flags)||!plainObject(s.touched)||!plainObject(s.ambient)||!plainObject(s.puzzles)||!plainObject(s.outcomes)||
  !Array.isArray(s.contacts)||!Array.isArray(s.known)||!Array.isArray(s.visited)||!Array.isArray(s.book)||!Array.isArray(s.items)||!Array.isArray(s.survivors)||!Array.isArray(s.log)
 )throw Error('この記録は読み込めません。')
 // A save made while answering the last phone contains its own copy of
 // the old script. Repair only the unplayed breakfast transition.
 if(s.active==='morning58'){
  const title=s.q.findIndex(e=>e.op==='slate')
  if(title>=0&&!s.q.some(e=>e.op==='event'&&e.id==='daybreak59'))s.q.splice(title+1,0,event('daybreak59'))
 }
 return s
}
export function contactsFor(s,to){
 let list=s.contacts.filter(k=>k!==side(s))
 if(to&&!list.includes(to)&&s.known.includes(to))list.push(to)
 if(to==='home')addOnce(list,to)
 return list
}
function record(s,item){
 if(item.op==='say'){
  if(item.effect&&!item.text)return
  s.log.unshift({chapter:s.chapter,who:item.who,text:item.text,key:item.key,filter:item.filter})
  s.log.length=Math.min(s.log.length,210)
 }else if(item.op==='note'){
  if(!s.book.some(a=>a.id===item.id))s.book.unshift({...item,chapter:s.chapter})
  if(s.source)s.touched[s.source]=item.id
 }else if(item.op==='take'){
  if(!s.items.some(a=>a.id===item.id))s.items.unshift({...item,chapter:s.chapter})
 }
}
export function done(s,answer={}){
 if(!s.q.length)return
 const e=s.q.shift()
 if(e.op==='option'){
  let [_,steps]=e.choices[answer.index??0]
  s.q.unshift(...steps)
 }else if(e.op==='move'){
  move(s,e)
 }else if(e.op==='door'){
  connect(s,e.to)
 }else if(e.op==='puzzle'){
  s.puzzles[e.id]={...s.puzzles[e.id],won:true,attempts:answer.attempts||1}
  appliedFlags(s,answer.ids)
 }else if(e.op==='trial'){
  appliedFlags(s,answer.ids)
  s.outcomes[e.id]=answer.outcome||'hold'
  if(answer.cut&&s.link)s.q.unshift(cut('direct'))
  if(answer.after)s.q.unshift(...answer.after)
  s.trial=null
 }else if(e.op==='bookcall'&&answer.to)s.q.unshift(door(answer.to))
 else if(e.op==='say'||e.op==='note'||e.op==='take')record(s,e)
}
export function idle(s){
 s.active=null;s.source=null
}
export function checkpointChapter(s,num){
 const ch=chapters[num]
 if(!ch)throw Error('Missing chapter '+num)
 s.chapter=num
 s.contacts=(ch.initial||[]).slice()
 s.risk=null;s.threat=null;s.guidance=null
 if(s.link)known(s,s.room,s.link)
 else known(s,s.room)
 if(s.redial&&!s.contacts.includes(s.redial))s.redial=null
 s.q.unshift(...ch.intro)
 s.active=null;s.source=null
}
export function pump(s,events=()=>{}){
 // At most one blocking step (spoken line, physical action, clue, puzzle) is exposed per call.
 for(let n=0;n<300;n++){
  const e=s.q[0]
  if(!e)return null
  switch(e.op){
   case 'sound':events(e);break
   case 'mark':appliedFlags(s,e.ids);break
   case 'know':known(s,...e.ids);break
   case 'done':
    s.flags[e.id]=true;s.steps+=1
    if(!e.optional)s.guidance=null
    events(e);idle(s);break
   case 'if':
    s.q.shift();s.q.unshift(...(has(s.flags,e.test)?e.yes:e.no));continue
   case 'hazard':
    s.risk=e.id?{id:e.id,...e.data}:null
    events(e);break
   case 'event':
    if(e.id==='hand572'){
     if(s.room!=='shaft'&&s.link!=='shaft')s.q.splice(1,0,door('shaft'))
     s.flags.atMat572=true
    }
    if(e.id==='lip572'||e.id==='unroll572'||e.id==='lipClose'||e.id==='lipAway')s.ambient[e.id]=s.time
    if(e.id==='around572')s.flags.turned572=true
    if(e.id==='walkOut14')s.ambient.walkOut14=s.time
    if(e.id==='startRail14')s.ambient.rail14=park14()
    if(e.id==='time14')s.flags[s.ambient.rail14?.hit?'late14':'ahead14']=true
    if(e.id==='weigh14')s.ambient.weigh14=s.time
    if(e.id==='gate48')s.ambient.stile48=s.time
    if(e.id==='pair52'&&s.room==='lantern'){
     // Step just off the chalk marks before opening both chairs.
     const p=s.player
     if(Math.abs(p.x-1.073)<.586&&Math.abs(p.z-5.805)<.89)p.x=p.x<1.073?.485:1.661
    }
    if(e.id==='right54'||e.id==='three54'||e.id==='live54'||e.id==='receipt53'||e.id==='hall53'||e.id==='down52'||e.id==='borrow52'||e.id==='pair52'||e.id==='motor51'||e.id==='carry51'||e.id==='runout51')s.ambient[e.id]=s.time
    if(e.id==='lift50'||e.id==='lower50'||e.id==='oneSleeve50')s.ambient[e.id]=s.time
    if(e.id==='hoisting49')s.ambient.raising49=s.time
    if(e.id==='rattle49'||e.id==='close49')s.ambient[e.id]=s.time
    if(e.id==='westGate14'){s.ambient.valve14=s.time}
    if(e.id==='return14'){s.safe??={};s.safe.shaft=0}
    if(e.id==='drain41'){s.safe??={};s.safe.basin=2}
    if(e.id==='past'){s.contacts=[];s.known=[];s.history=[];s.visited=[];s.redial=null;s.calls=s.cuts=0;s.log=[];s.ambient={}}
    if(e.id==='rolling')s.ambient.cart={t:0,side:e.data}
    if(e.id==='emulsion')s.ambient.wash={tray:e.data,t:0}
    if(e.id==='paperStorm')s.ambient.paperStorm=0
    if(e.id==='fever')s.ambient.fever=0
    if(e.id==='sitter')s.ambient.sitter=0
    if(e.id==='clearSeat')delete s.ambient.sitter
    if(e.id==='screenOpen')s.ambient.screenOpen=0
    if(e.id==='pair')s.ambient.pair=0
    if(e.id==='rap')s.ambient.rap={face:e.data,t:0}
    if(e.id==='onWire')s.ambient.wire={t:0}
    if(e.id==='onWireLatch'){s.ambient.wire||={t:4.712};s.ambient.wire.t=Math.max(s.ambient.wire.t,4.712);s.ambient.wire.lid=0}
    if(e.id==='shutEyelid')s.ambient.lids=true
    if(e.id==='openEyelid')delete s.ambient.lids
    if(e.id==='onWireReturn'&&s.ambient.wire)s.ambient.wire.out=0
    if(e.id==='offWire')delete s.ambient.wire
    if(e.id==='windUp')s.ambient.haul=0
    if(e.id==='chain')s.ambient.chain=0
    if(e.id==='sail')s.ambient.boat=0
    if(e.id==='pageDesks')s.ambient.paging=0
    if(e.id==='bellOpen40')s.ambient.bellOpen40=s.time
    if(e.id==='waterBack41'||e.id==='screwIn41'||e.id==='unhook41'||e.id==='drain41'||e.id==='openPost00'||e.id==='takeKey00'||e.id==='wash00'||e.id==='stitch00'||e.id==='loose00'||e.id==='sliding00'||e.id==='steamHands00')s.ambient[e.id]=s.time
    if(e.id==='missing00')s.ambient.stitch00=null
    if(e.id==='third40')s.ambient.third40=s.time
    if(e.id==='tally40')s.ambient.tally40=s.time
    if(e.id==='service40')s.ambient.service40=s.time
    if(e.id==='change40')s.ambient.change40=s.time
    if(e.id==='clockOut40')s.ambient.clockOut40=s.time
    if(e.id==='pullSash40')s.ambient.pullSash40=s.time
    if(e.id==='imitate59')s.ambient.imitate59=s.time
    if(e.id==='pull02')s.ambient.ripTime=.0
    if(e.id==='lastFoot')s.ambient.lastFoot={z:s.risk?.z??8.414,phase:s.risk?.gait||0,t:0}
    if(e.id==='lightsBack')delete s.ambient.lastFoot
    if(e.id==='rescue')addOnce(s.survivors,e.data)
    if(e.id==='release')s.threat=null
    if(e.id==='tide')Object.assign(s.tide,e.data)
    if(e.id==='hunt')s.threat=structuredClone(e.data)
    if(e.id==='bait')distract(s,e.data.point,e.data.seconds)
    events(e);break
   case 'next':
    s.q.shift();checkpointChapter(s,e.number);events(e);continue
   default:return e
  }
  s.q.shift()
 }
 throw Error('Story event loop')
}
export function disconnectReason(s){
 const ch=chapters[s.chapter]
 if(ch.checkCut)return ch.checkCut(s)
}
export function persistent(s){
 // Small recovery states carry plot decisions but never embed a copy of another save.
 return {chapter:s.chapter,play:s.time,room:side(s),steps:s.steps,at:Date.now(),payload:serial(s)}
}
export function canAbort(s){
 const e=s.q[0]
 return e&&(e.op==='bookcall'||e.op==='puzzle'||e.op==='dial')
}
export function abort(s){
 if(!canAbort(s))return false
 s.q=[];idle(s);return true
}
