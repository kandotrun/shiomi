import {ib,icon,esc,shotButton as btn,$,popup} from './common.js'
import {side,layout,findTargets,farSide,visible,adjustStep,gridOf} from '../play/space.js'
import {objective,afford,canRecall,currentJobs,posOf} from '../play/director.js'
import {projection} from '../play/controls.js'
import {lookDir,dist,clamp,min,max,abs,PI,atan2,cos,sin,smooth,hypot} from '../core/math.ts'
import {roomName,roomLine,phoneId,numbers,titles} from '../story/places.js'
const dwell=n=>n>9
export function insert(elem,value){
 if(elem&&elem._content!==value){elem._content=value;elem.innerHTML=value}
}
export function showLine(e,o,trial=false,waiting=false){
 if(!e||!e.text||!o.subtitles&&e.key&&!trial&&!o.mute&&o.volume>0&&o.voices>0){$('caption').replaceChildren();return}
 let m=e.who?'<span class="speaker">'+esc(e.who)+'</span>':''
 let next=''
 $('caption').innerHTML=`<div class="speech">${m}<div class="${e.effect?'effect':''}">${esc(e.text)}</div>${next}</div>`
}
export function slate(e){
 return `<section class="slate full"><div class="season">${esc(e.place)}</div><h2>${esc(e.title)}</h2><p>${esc(e.text)}</p>${btn('forward','次へ　'+icon('next'),'ghost forward')}</section>`
}
const controls=`<div class="hudcorner left" id="loc"></div>
<div id="marks"></div><div id="glint" hidden></div><div id="way"></div><div id="prompt"></div>
<div id="bottom"><button id="callStatus" data-do="hook" hidden></button></div><div id="under"></div>
<div id="keys"></div>
<div class="trialBanner" id="trialInfo" hidden></div>`
export class Hud{
 constructor(g){
  this.g=g;this.grid=new Map()
 }
 mount(){
  $('hud').innerHTML=controls;this.markerList=[]
  this.label('');this.lastId='';this.quiet=0;this.hintAt=0;this.sel=null;this.awake=12
  $('hud').hidden=false
 }
 label(text='',kind=''){
  this.custom=text;this.kind=kind
 }
 start(){
  this.lastId=''
 }
 actionAt(eye,dir,loose=false){
  let g=this.g,s=g.s
  return findTargets(s,eye,dir,(r,id)=>afford(s,r,id),loose)
 }
 target(j){
  const s=this.g.s,r=side(s)
  let key=j.at.find(a=>a.startsWith(r+'.'))||j.at[0]
  let target=key.split('.')[0],k=r===s.link
  if(key.endsWith('.@hook'))return
  if(j.reach&&r===target)return k?farSide(j.reach):j.reach.slice(0,3)
  if(r!==target){
   if(s.link&&[s.link,s.room].includes(target))return [0,1.23,k?.083:-.083]
   key=r+'.'+phoneId(r)
  }
  return posOf(s,key)
 }
 guide(j,cam){
  let s=this.g.s,elem=$('glint'),p=j&&this.target(j)
  if(!p){elem.hidden=true;return}
  let r=side(s),k=r===s.link,here=layout(r)
  let eye=k?farSide(cam.pos):cam.pos,pt=k?farSide(p):p
  if(!visible(here,eye,pt,.35)&&dist(pt,eye)>2.39){
   let t=s.time
   if(t>this.hintAt||this.targetAt!==j.id){
    this.hintAt=t+.43;this.targetAt=j.id
    if(!this.grid.has(r))this.grid.set(r,gridOf(here,.194))
    let grid=this.grid.get(r),trail=grid.path(eye,pt)
    let n=trail[min(10,trail.length-1)]
    this.nextPeg=n&&[n[0],eye[1]-.31,n[2]]
   }
   if(this.nextPeg)p=k?farSide(this.nextPeg):this.nextPeg
  }
  let {x,y,w,a,b}=projection(cam,p)
  let edge=x<.081||x>.919||y<.112||y>.865||w<.01
  elem.hidden=false;elem.classList.toggle('edge',edge)
  if(edge){
   let angle=atan2(-b,a*cam.aspect)
   if(w<0&&abs(b)>.7)angle=a<0?PI:0
   x=.5+.39*cos(angle);y=.5+.29*sin(angle)
   elem.style.transform='translate(-50%,-50%) rotate('+(angle+PI/4)+'rad)'
  }else elem.style.transform=''
  elem.style.left=x*100+'%';elem.style.top=y*100+'%'
 }
 marks(cam,target,active){
  let s=this.g.s,r=side(s),k=r===s.link,g=layout(r),eye=k?farSide(cam.pos):cam.pos,n=0
  if(active){
   let jobs=currentJobs(s,true)
   for(let item of g.things){
    if(!adjustStep(s,g,item)||target?.id===item.id)continue
    let j=jobs.find(j=>j.at.includes(r+'.'+item.id))
    let phone=s.flags.adult&&item.id===phoneId(r)&&(s.link||s.contacts.length)
    if(!phone&&!j)continue
    if(!s.guidance&&!(j&&!j.optional&&dwell(this.quiet)))continue
    let d=dist(eye,item.p),range=item.reach*(j&&!j.optional?1.551:1.15)
    if(d>range||!visible(g,eye,item.p,item.r+.133))continue
    let {x,y,w}=projection(cam,k?farSide(item.p):item.p)
    if(w<.07||x<.03||x>.97||y<.05||y>.95)continue
    let mark=this.markerList[n++]
    if(!mark){
     mark=document.createElement('i');this.markerList.push(mark);$('marks').appendChild(mark)
    }
    mark.hidden=false;mark.className=j&&!j.optional?'hot':''
    mark.style.left=x*100+'%';mark.style.top=y*100+'%'
    mark.style.opacity=clamp((range-d)*2.41,.06,1)*.91
   }
  }
  for(let j=n;j<this.markerList.length;j++)this.markerList[j].hidden=true
 }
 update(cam,dt){
  const g=this.g,s=g.s,o=g.options,curr=g.current,free=!curr&&!g.busy&&!g.paused,trial=curr?.op==='trial',here=side(s)
  $('hud').hidden=!!(g.modal||g.ended)
  if($('hud').hidden)return
  let j=objective(s),line=s.link?(here===s.room?s.link:s.room):''
  let tag=here+'|'+(j?.id||'')+'|'+line+'|'+s.guidance
  if(tag!==this.lastId){
   let changed=here!==this.lastId.split('|')[0]
   this.lastId=tag;this.quiet=0;this.hintAt=0
   insert($('loc'),s.guidance?'<span class="statusText">'+esc(j?.goal)+'</span>':'')
  }
  if(free){this.quiet+=dt;this.awake-=dt}
  $('loc').style.opacity=free&&s.guidance?'1':'0'
  let under=this.custom?`<div class="statusText ${this.kind}">${esc(this.custom)}</div>`:''
  if(free&&g.huntText&&!under)under='<div class="heavyStep">'+esc(g.huntText)+'</div>'
  insert($('under'),under)
  let lesson=g.lesson||''
  $('keys').style.opacity=free&&o.showKeys&&lesson?1:0
  insert($('keys'),free?lesson:'')
  let target=free?this.actionAt(cam.pos,lookDir(cam.ry,cam.rx),g.input.touch):null
  this.sel=target
  $('way').hidden=!free
  $('way').classList.toggle('hot',!!target)
  insert($('prompt'),target?'<kbd>E</kbd>'+esc(target.label):'')

  let call=$('callStatus')
  let reachable=free&&afford(s,here,'@hook')
  call.hidden=!(trial?g.hookText:free&&(reachable||line))
  if(!call.hidden){
   let text=trial?g.hookText:line?'切る　'+roomName(line):reachable?.label
   call.className=(line||trial?'live':'')+(g.ringing?' bell':'')
   call.disabled=!trial&&!reachable
   insert(call,icon('phone')+'<small>'+esc(text)+'</small><kbd>Q</kbd>')
   call.classList.toggle('veiled',!trial&&!s.guidance&&this.quiet>5&&(!line||s.chapter>1))
  }
  $('trialInfo').hidden=!trial||!g.trialInfo
  if(trial){
   $('trialInfo').classList.toggle('threshold',g.trial?.kind==='homecoming59')
   insert($('trialInfo'),g.trialInfo||'')
  }
  this.marks(cam,target,free&&o.showKeys)
  this.guide(s.guidance&&free?j:null,cam)
 }
}
