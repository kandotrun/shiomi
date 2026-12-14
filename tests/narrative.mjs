// Checks the authored branching graph, save/restore, individual puzzle outcomes
// and all links. Kinematic route tests and in-browser tests run separately.
import {lockTime49,detent49,carrier49,cable49} from '../src/play/hoist49.ts'
import {chapters} from '../src/story/index.js'
import {freshPuzzle,change,testPuzzle} from '../src/play/puzzles.js'
import {restore,serial,firstState,connect,currentJobs,objective,respond,arrive,pump,done,automatic,known} from '../src/play/director.js'
import {has} from '../src/story/language.js'
import {sets} from '../src/place/index.js'
import {side,layout,canStand,walkAt} from '../src/play/space.js'
import {roomName,places} from '../src/story/places.js'
import {games} from '../src/story/cases.js'
import {timing} from '../src/audio/timing.js'
import {audience} from './survey.mjs'
import {strict as a} from 'node:assert'
import fs from 'node:fs'
const memo={}
const round=n=>Math.round(n*10)/10
export function checkGraph(){
 let jobs={},seen={},checks=[]
 for(let ch of chapters.slice(1)){
  for(let job of ch.jobs){
   a(!jobs[job.id],'Duplicate job '+job.id)
   jobs[job.id]=true
   for(let spot of job.at){
    const [r,k]=spot.split('.')
    if(!sets[r]){checks.push('missing set '+r);continue}
    if(k.startsWith('@')){
     if(k!=='@hook'&&!job.reach)checks.push('no handler '+job.id)
     continue
    }
    const g=layout(r)
    if(!g.things.some(x=>x.id===k))checks.push('missing item '+spot+' for '+job.id)
    if(!job.optional&&seen[spot]&&seen[spot]===job.need)checks.push('overlap '+job.id)
    if(!job.optional)seen[spot]=job.need
   }
  }
  function inspect(obj){
   if(!obj||typeof obj!=='object')return
   if(obj.op==='puzzle'&&!games[obj.id])checks.push('missing puzzle '+obj.id)
   if(obj.op==='say'&&obj.key&&!timing[obj.key])checks.push('missing voice '+obj.key)
   if(obj.op==='focus'){
    let [r,p]=obj.where.split('.')
    if(!sets[r]||!layout(r).points[p])checks.push('missing camera '+obj.where)
   }
   if(obj.op==='note'&&obj.illustration&&!fs.existsSync('assets/images/'+obj.illustration+'.webp'))checks.push('missing note picture '+obj.illustration)
   if(obj.op==='dial'&&!places[obj.to])checks.push('missing phone '+obj.to)
   for(let v of Object.values(obj))inspect(v)
  }
  inspect(ch)
 }
 return [...new Set(checks)]
}
export function goThere(s,r,spot,reach){
 a(s.room===r||s.link===r,'inaccessible '+s.chapter+' '+s.room+' '+s.link+' → '+r+':'+spot)
 let k=s.link===r?-1:1,p=s.player
 if(spot==='@hook'){arrive(s,r);return}
 let mark=spot+'-'+r+'-'+p.child
 let cp=reach
 if(!cp){
  let g=layout(r),t=g.things.find(u=>u.id===spot)
  a(t,'missing '+r+'.'+spot)
  let camera=memo[mark]||=audience(g,t,p.child)
  a(camera,'unreachable '+r+'.'+spot)
  cp=camera.p
 }
 p.x=cp[0]*k;p.y=cp[1];p.z=cp[2]*k;delete p.legs;arrive(s,r)
}
const outcomeKeys={
 still51:[['keyFrame51'],['keyFrame51'],['keyFrame51']],
 marionette47:[['called47'],['noClap47'],['lastClap47']],
 pace572:[['paperPace572'],['twoFloors572'],['quiet572']],
 homecoming59:[['dad59'],['both59'],['locked59']],
 gangway572:[['fatherHere572'],['guestHere572'],['leftOutside572']],
 listen14:[['waited14'],['fourOfUs14'],['waited14']],
 turn14:[['facedHome14'],['seen14'],['rider14']],
 carryVoice:[['earlyExit40'],['stillOn40','topDeck40','askedHome40'],['namedPort40','topDeck40','askedHome40','twelve40']],
 onRecord:[[ 'short03'],['thief03'],['signed03']],
 nightLine:[['looseThread'],['nightCaptain','spokeBack'],['nightCaptain','hidCup']],
 count:[['childFirst'],['sameTime'],['listened']],feet:[['safeFirst'],['heardBoth','letSole'],['letSole']],
 giftAir:[['refusedAir'],['heardAir','inflated','hearSuzu'],['heardAir']],
 lineup:[['schoolSilent'],['girlHeard','teacherEdits','fourthBeat'],['girlHeard']],
 lastShip:[['quietWater'],['heardPromise','sawOnshore','shipTaken'],['heardPromise']]
}
export function punchThrough(id,mode=0){
 let u=freshPuzzle(id),d=u.def
 let cells=d.solution||d.target
 const apply=(cmd,i,j)=>change(u,cmd,i,j)
 if(d.type==='manifold')cells.forEach(k=>apply('key',k))
 else if(d.type==='plates'){
  cells.forEach((n,i)=>{if(u.values[i]!==n)apply('key',i)})
 }else if(d.type==='splice'){
  cells.forEach(n=>{apply('key',n);apply('pin')})
 }else if(d.type==='patch'){
  if(mode%2===1&&id==='switchback'){apply('jack',3,-1);apply('jack',1,1);apply('jack',3,-1);apply('jack',3,-1)}
  cells.forEach((k,i)=>{if(k>=0){apply('jack',i,-1);apply('jack',k,1)}})
 }else if(d.type==='case'){apply('flip');apply('look')}
 else if(d.type==='meal')cells.forEach((k,i)=>{if(k!==u.values[i])apply('toggle',i)})
 else if(d.type==='tape')apply('seek',cells[0])
 else if(d.keys)cells.forEach(n=>apply('key',n))
 else if(d.type==='sequence'||d.type==='fold')cells.forEach(n=>apply('add',n))
 else if(d.type==='select')cells.forEach(n=>apply('select',n))
 else if(d.type==='swap')cells.forEach((n,i)=>{if(u.values[i]!==n){apply('swap',i);apply('swap',u.values.indexOf(n))}})
 else u.values=cells.slice()
 let result=apply('submit')
 a(result?.win,'puzzle unsolved '+id+' '+JSON.stringify(u.values))
 return result
}
export function runStory({mode=0,max=5200,optional=false,until,take=()=>{},resave=false,unready=false}={}){
 let s=firstState(),history=[],n=0,tag='',data={},puzzles=0,elapsed=0
 let measure=()=>data[s.chapter]||={main:0,side:0,puzzles:0,radio:0,voices:0,read:0,seconds:0}
 while(n++<max){
  if(until&&until(s))break
  if(unready&&s.q[0]?.op==='next'&&!chapters[s.q[0].number])break
  if(unready&&s.q[0]?.op==='door'&&s.q[0].to&&!sets[s.q[0].to])break
  if(resave)s=restore(serial(s))
  let e=pump(s)
  if(!e){
   let job=optional&&currentJobs(s,true).find(j=>j.optional&&j.at.some(a=>a.startsWith(side(s)+'.')))
   if(!job)job=objective(s)
   if(!job)break
   if(!sets[job.at[0].split('.')[0]]&&unready)break
   if(process.env.TRACE)console.log(s.chapter,s.room+'+'+s.link,job.id)
   if(job.id==='audition'&&s.link)connect(s,null)
   if(['curtain','classNotes','backToQuay'].includes(job.id)&&!s.link){a(s.redial);connect(s,s.redial)}
   let v=job.at.find(k=>k.startsWith(side(s)+'.'))||job.at[0]
   const [r,k]=v.split('.')
   take(s,job)
   goThere(s,r,k,job.reach)
   if(job.lineStop) {
     const p=s.player,sign=s.link===r?-1:1
     p.legs={base:p.y-1.574,grounded:false,ride:{line:carrier49,side:sign,hold:cable49(detent49,sign),
       visit49:true,angle:detent49,elapsed:lockTime49}}
   }
   let ok=job.reach?automatic(s):respond(s,r,k)
   a(ok,'no interaction for '+job.id)
   a(s.active===job.id,'unexpected '+s.active+' instead of '+job.id)
   measure()[job.optional?'side':'main']++
   tag=job.id;history.push(tag);continue
  }
  let reply={},d=measure()
  if(e.op==='puzzle'){reply=punchThrough(e.id,mode);puzzles++;d.puzzles++}
  if(e.op==='trial'){
   reply={ids:outcomeKeys[e.id]?.[mode%3]||[],cut:e.id==='still51'||e.id==='feet'||e.id==='gangway572'||e.id==='homecoming59',outcome:'m'+mode}
  }
  if(e.op==='option')reply.index=mode%e.choices.length
  if(e.op==='dial')d.radio++
  if(e.op==='end')break
  if(e.op==='say'){
   if(e.key)d.voices++
   d.seconds+=Math.max(1.351+e.text.length*.081,(timing[e.key]||0)+.381)
  }
  if(e.op==='note'||e.op==='take')d.read+=e.text.length/7.7+2
  if(e.op==='door'&&e.to&&s.link&&e.to!==s.link)connect(s,null)
  done(s,reply)
 }
 for(let v of Object.values(data))for(let k of Object.keys(v))v[k]=round(v[k])
 a(n<max,'loop after '+tag)
 return {s,history,data,puzzles,n}
}
if(process.argv[1].endsWith('/narrative.mjs')){
 let issues=checkGraph()
 if(issues.length){console.error(issues);process.exitCode=1}
 for(let mode=0;mode<6;mode++){
  for(let optional of [false,true]){
   let {s,history,data,puzzles}=runStory({mode,optional,resave:mode===1,unready:true})
   console.log(mode,optional,history.length,puzzles,s.chapter,history.at(-1),s.book.length,s.items.length)
   if(process.env.STATS&&mode===0)console.log(data)
  }
 }
}
