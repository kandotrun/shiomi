import {holdCold} from '../interface/frost.js'
import {travel} from '../graphics/closeup.js'
import {clamp,cos,sin,sub,dot,norm,cross,add,mul,lookDir,mad,PI,Y,max,min,hypot} from '../core/math.ts'
import {$} from '../interface/common.js'
export function directionAt(cam,x,y){
 let f=lookDir(cam.ry,cam.rx),right=norm(cross(f,Y)),up=cross(right,f)
 let k=Math.tan(cam.fov/2)
 return norm(mad(mad(f,right,(2*x/innerWidth-1)*cam.aspect*k),up,(1-2*y/innerHeight)*k))
}
export function projection(cam,p){
 let v=cam.vp,[x,y,z]=p
 let w=v[3]*x+v[7]*y+v[11]*z+v[15]
 let a=v[0]*x+v[4]*y+v[8]*z+v[12],b=v[1]*x+v[5]*y+v[9]*z+v[13]
 return {x:.5+a*.5/max(.001,w),y:.5-b*.5/max(.001,w),w,a,b}
}
export class Input{
 constructor(game){
  this.g=game
  this.canvas=$('world')
  this.touch=false;this.held=0;this.buffer=0
  this.reset()
  this.pointers=new Map()
  this.run=false
  this.bind()
 }
 reset(){
  this.keys={}
  this.dx=this.dy=this.padX=this.padZ=0
  this.buffer=0;this.crouchPress=0;this.pointers?.clear()
  this.pad=null
  if($('stick'))$('stick').style.transform=''
 }
 motion(dt){
  const k=this.keys,r=this.g.options,amount=r.look
  const is=code=>Number(!!k[code])
  let yaw=this.dx*amount+(is('ArrowLeft')-is('ArrowRight'))*dt*1.84
  let pitch=(this.dy*amount+(is('ArrowUp')-is('ArrowDown'))*dt*1.431)*(r.invert?-1:1)
  this.dx=this.dy=0
  let x=is('KeyD')-is('KeyA'),z=is('KeyW')-is('KeyS')
  const jump=this.buffer>0,slide=this.crouchPress>0
  this.buffer=max(0,this.buffer-dt);this.crouchPress=max(0,(this.crouchPress||0)-dt)
  return {yaw,pitch,x,z,jump,hold:!!k.Space,run:this.g.options.autorun?!k.ShiftLeft&&!k.ShiftRight:!!(k.ShiftLeft||k.ShiftRight),duck:!!(k.KeyC||k.ControlLeft||k.ControlRight),slide}
 }
 get fixed(){return document.pointerLockElement===this.canvas}
 release(){
  if(!this.fixed)return
  this.unlocking=true
  document.exitPointerLock?.()
 }
 capture(){
  if(this.fixed||this.touch||this.g.blocked||!this.canvas.requestPointerLock)return
  try{this.canvas.requestPointerLock()?.catch(()=>{})}catch{}
 }
 choose(button,focus=false){
  let menu=button?.closest('.reelList')
  if(!menu)return
  if(button.classList.contains('chosen')&&!focus)return
  for(let item of menu.querySelectorAll('.reel'))item.classList.toggle('chosen',item===button)
  if(focus){button.focus({preventScroll:true});button.scrollIntoView({block:'nearest'})}
  this.g.audio.play('clock',.07,.49)
 }
 bind(){
  const point=e=>{
   const g=this.g,u=g.tool
   if(u?.def?.type!=='ticket'||g.paused||g.current?.op!=='puzzle')return
   let target=e.target.closest?.('.ticketstop')
   if(!target||u.aim===Number(target.dataset.index))return
   u.aim=Number(target.dataset.index);g.lens.onStand=true;g.lens.refresh=true
  }
  document.addEventListener('pointerover',point)
  document.addEventListener('focusin',point)
  let g=this.g,c=this.canvas
  $('stage').addEventListener('pointerover',e=>{if(e.pointerType==='mouse')this.choose(e.target.closest('.reel'))})
  $('stage').addEventListener('focusin',e=>this.choose(e.target.closest?.('.reel')))
  c.oncontextmenu=e=>e.preventDefault()
  c.addEventListener('pointerdown',e=>{
   if(g.blocked)return
   if(e.pointerType==='touch')return
   if(e.button===2){g.hook();e.preventDefault();return}
   if(e.button!==0)return
   if(this.fixed){g.activate();return}
   let x=e.clientX,y=e.clientY
   let p={x,y,px:x,py:y,t:performance.now(),travel:0}
   this.pointers.set(e.pointerId,p)
   try{c.setPointerCapture(e.pointerId)}catch{}
   e.preventDefault()
  })
  c.addEventListener('pointermove',e=>{
   if(this.fixed||g.blocked)return
   let p=this.pointers.get(e.pointerId)
   if(!p)return
   let dx=e.clientX-p.px,dy=e.clientY-p.py
   p.px=e.clientX;p.py=e.clientY
   p.travel+=hypot(dx,dy)
   let factor=2.166/clamp(min(innerWidth,innerHeight),312,881)
   this.dx-=dx*factor;this.dy-=dy*factor
  })
  const stop=e=>{
   let p=this.pointers.get(e.pointerId)
   if(!p)return
   this.pointers.delete(e.pointerId)
   if(g.blocked||e.type!=='pointerup')return
   if(p.travel<6&&performance.now()-p.t<670){
    if(!g.activate(p.x,p.y))this.capture()
   }
  }
  for(let name of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(name,stop)
  document.addEventListener('mousemove',e=>{
   if(!this.fixed||g.blocked)return
   this.dx-=clamp(e.movementX,-211,211)*.00251
   this.dy-=clamp(e.movementY,-173,173)*.00251
  })
  document.addEventListener('pointerlockchange',()=>{
   if(this.fixed){
    this.unlocking=false
    if(g.blocked)this.release()
    return
   }
   if(!this.unlocking&&g.s&&!g.blocked)g.menu('pause')
   this.unlocking=false
  })
  window.addEventListener('keydown',e=>{
   if(e.metaKey||e.ctrlKey&&!['ControlLeft','ControlRight','Space','KeyW','KeyA','KeyS','KeyD'].includes(e.code)||e.altKey)return
   const code=e.code,focus=document.activeElement
   if(code==='Escape'){
    if(!e.repeat&&!this.fixed)g.back()
    e.preventDefault();return
   }
   if(g.tool?.def?.keys&&g.current?.op==='puzzle'&&!g.paused){
    let letter=code.match(/^(?:Key|Digit|Numpad)([A-Z0-9])$/)?.[1]
    let idx=letter?g.tool.def.keys.indexOf(letter):-1
    if(idx>=0||code==='Backspace'){
     e.preventDefault();if(!e.repeat)g.toolAction(idx<0?'undo':'key',idx);return
    }
   }
   const menu=$('overlay').querySelector('.reelList')
   if(menu&&['ArrowUp','ArrowLeft','ArrowDown','ArrowRight','Enter','Space','KeyE'].includes(code)){
    e.preventDefault()
    if(e.repeat)return
    let entries=Array.from(menu.querySelectorAll('.reel')),at=max(0,entries.findIndex(b=>b.classList.contains('chosen')))
    if(code.startsWith('Arrow')){
     this.choose(entries[(at+entries.length+(['ArrowUp','ArrowLeft'].includes(code)?-1:1))%entries.length],true)
    }else entries[at]?.click()
    return
   }
   if(focus?.matches('select,input,textarea,button,a,summary')&&(g.blocked||['Space','Enter'].includes(code))&&(!g.dial||!(/Digit|Numpad[0-9]|Backspace/.test(code)))&&!(g.s&&!g.paused&&['KeyN','KeyP'].includes(code)))return
   if(!g.blocked)this.keys[code]=true
   if(e.repeat)return
   let used=true
   if(g.dial&&/^(Digit|Numpad)[0-9]$/.test(code))g.action('digit',{num:code.slice(-1)})
   else if(g.dial&&code==='Backspace')g.action('delDigit')
   else if(g.dial&&code==='Enter')g.action('transmit')
   else if((code==='KeyN'||code==='Tab'&&!g.blocked)&&g.s)g.toggleBook()
   else if(!g.blocked&&code==='Space'&&(!g.current||g.trialCanMove()))this.buffer=.184
   else if(!g.blocked&&['KeyC','ControlLeft','ControlRight'].includes(code))this.crouchPress=.17
   else if(code==='KeyP'&&g.s)g.paused?g.back():g.menu('pause')
   else if(code==='KeyE'||code==='Space'||code==='Enter')g.activate()
   else if(!g.blocked){
    if(code==='KeyQ')g.hook()
    else if(code==='KeyF')g.action('lamp')
    else if(code==='KeyH')g.action('guide')
    else used=false
   }else used=false
   if(used||code.startsWith('Arrow')&&!g.blocked)e.preventDefault()
  })
  window.addEventListener('keyup',e=>{delete this.keys[e.code]})
  window.addEventListener('blur',()=>this.reset())
  document.addEventListener('visibilitychange',()=>{
   if(document.hidden){
    this.reset();g.autosave()
    if(!g.cinema.active&&g.s&&!g.paused&&!g.busy&&!g.ended)g.menu('pause')
   }
   g.audio.pause(document.hidden);g.lastFrame=0
  })
  window.addEventListener('pagehide',()=>g.autosave())
  $('stage').addEventListener('click',e=>{
   let b=e.target.closest('button')
   if(!b||!b.dataset.do)return
   if(!e.detail||g.blocked||b.closest('#hud')||b.closest('#caption')){
    g.action(b.dataset.do,b.dataset,b)
    if(e.detail)b.blur()
   }
  })
  document.addEventListener('input',e=>{
   if(e.target.dataset.opt)g.setOption(e.target)
   else if(e.target.dataset.seek)g.toolAction('seek',Number(e.target.value),0,true)
  })
  holdCold(g,$('action'))
  let drag=null
  $('action').addEventListener('pointerdown',e=>{
   let b=e.target.closest('.numberHot')
   if(!b)return
   const el=$('dialrim'),r=el.getBoundingClientRect()
   drag={b,u:g.tool,el,x:r.left+r.width*.5,y:r.top+r.height*.5}
   drag.base=Math.atan2(e.clientY-drag.y,e.clientX-drag.x);drag.a=0
   drag.u.held=0;drag.u.motion=null
   b.setPointerCapture(e.pointerId)
  })
  $('action').addEventListener('pointermove',e=>{
   if(!drag)return
   let a=Math.atan2(e.clientY-drag.y,e.clientX-drag.x)-drag.base
   if(a-drag.a<-PI)a+=2*PI
   if(a-drag.a>PI)a-=2*PI
   drag.u.held=drag.a=clamp(a,0,travel(drag.b.dataset.num))
   g.lens.refresh=true
  })
  for(let kind of ['pointerup','pointercancel','lostpointercapture'])$('action').addEventListener(kind,()=>{
   if(!drag)return
   drag.u.held=null;drag.u.release=drag.a;drag=null;g.lens.refresh=true
  })
 }
}
