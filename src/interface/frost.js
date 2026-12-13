import {rand,min,max,PI,TAU,sin,cos,smooth} from '../core/math.js'
import {rub} from '../play/frost.js'
// Static crystal film in front of the physical lid. No readback from the 3D view.
// A fingertip first scrapes off the loose hoar frost, then smears the damp patch.
const span=384
const base=[]
function crystals(i){
 if(base[i])return base[i]
 const r=rand(i?98712:82145),c=document.createElement('canvas')
 c.width=span;c.height=span
 let ctx=c.getContext('2d'),pix=ctx.createImageData(span,span)
 let j=0
 for(let y=0;y<span;y++)for(let x=0;x<span;x++){
  let a=x/span,b=y/span,d=Math.hypot(a-.5,b-.5)
  let sparkle=r(-1,1)
  let low=sin(12.7*a+3*PI*b)+sin(14.6*b-4.21*a)
  let grain=.054*sin(4*b+a*63)+.026*sin(b*61+4*a)+.063*low+sparkle*r(.043,.19)
  let L=1-grain
  pix.data[j++]=(i?158:181)*L
  pix.data[j++]=(i?188:193)*L
  pix.data[j++]=(i?197:194)*L
  pix.data[j++]=248+sparkle*9-low*4-151*smooth(.421,.518,d)
 }
 ctx.putImageData(pix,0,0)
 ctx.lineCap='round'
 for(let j=0;j<504;j++){
  let x=r(0,span),y=r(0,span),a=r(0,6),w=r(.311,2.281)
  ctx.strokeStyle='rgba(251,254,244,'+r(.1,.611)+')';ctx.lineWidth=w
  ctx.beginPath()
  for(let k=0;k<6;k++){
   let angle=a+k*PI/3,dx=cos(angle),dy=sin(angle),length=r(4,13)
   ctx.moveTo(x,y);ctx.lineTo(x+dx*length,y+dy*length)
   for(let h of [-1,1])for(let q of [.25,.51]){
    ctx.moveTo(x+dx*length*q,y+dy*length*q)
    ctx.lineTo(x+(dx*(q+.17)-dy*h*.173)*length,y+(dy*(q+.17)+dx*h*.173)*length)
   }
  }
  ctx.stroke()
 }
 return base[i]=c
}
function melt(c,x,y){
 let ctx=c.getContext('2d'),w=x*span,h=y*span,r=span*.146
 ctx.save()
 ctx.globalCompositeOperation='destination-out'
 let paint=ctx.createRadialGradient(w,h,r*.49,w,h,r)
 paint.addColorStop(0,'#000');paint.addColorStop(.61,'#000e');paint.addColorStop(1,'#0000')
 ctx.fillStyle=paint;ctx.fillRect(w-r,h-r,2*r,2*r)
 ctx.restore()
}
export function thaw(u){
 if(u?.def?.type!=='frost')return
 for(let c of document.querySelectorAll('#action canvas[data-cup]')){
  let i=Number(c.dataset.cup)
  const ctx=c.getContext('2d')
  ctx.drawImage(crystals(i),0,0)
  for(let [x,y] of u.rubs?.[i]||[])melt(c,x,y)
 }
}
export function holdCold(game,area){
 let rubbing=false,then=0,old=null
 function clear(e){
  let u=game.tool
  if(game.paused||!u||u.def?.type!=='frost'||!rubbing)return
  let c=e.target
  if(c.tagName!=='CANVAS'||c.dataset.cup==null)return
  let i=Number(c.dataset.cup),r=c.getBoundingClientRect()
  let x=(e.clientX-r.x)/r.width,y=(e.clientY-r.y)/r.height
  if(!Number.isFinite(x+y)||Math.hypot(x-.5,y-.5)>.598)return
  let L=old?Math.hypot(old[0]-x,old[1]-y):.081
  if(L<.017)return
  let touched=false,n=Math.ceil(L/.051)
  for(let a=1;a<=n;a++){
   let t=a/n,u1=old?old[0]*(1-t)+x*t:x,v=old?old[1]*(1-t)+y*t:y
   if(rub(u,i,u1,v)){
    melt(c,u1,v);touched=true
   }
  }
  if(touched&&e.timeStamp>then+148){
   game.audio.play('frost',i?.34:-.34,.53)
   then=e.timeStamp
  }
  old=[x,y]
  if(touched)document.getElementById('reply').textContent=u.reply
 }
 area.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.target?.dataset.cup==null||!e.isPrimary)return
  e.preventDefault()
  e.target.setPointerCapture(e.pointerId)
  rubbing=true;old=null;clear(e)
 })
 area.addEventListener('pointermove',clear)
 for(let name of ['pointerup','pointercancel','lostpointercapture'])area.addEventListener(name,()=>{rubbing=false;old=null})
}

