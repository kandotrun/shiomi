import {Renderer,camera} from '../src/graphics/render.js'
import {lookAt,PI} from '../src/core/math.ts'
import {pace} from './pace.js'
window.pace=pace
const canvas=document.querySelector('canvas')
async function boot(){
 const render=window.R=new Renderer(canvas,{quality:Number(new URLSearchParams(location.search).get('q')||0)})
 await render.init(()=>{},location.search.includes("hd"))
 const defaults={a:'night',b:'home',x:-1.035,y:1.238,z:3.081,ry:.011,rx:-.119,fov:58,time:2,boat:[.52,1.516],
 feet:Array.from({length:12},(_,j)=>['night',.12+.128*(j%2)-.137*j,.317+.236*j,j%2,3.43]).concat(Array.from({length:7},(_,j)=>['home',-.093+.173*(j%2)-.041*j,.281+.378*j,j%2,0]))}
 window.shot=async(options={})=>{
  let o={...defaults,...options}
  render.geometry=o.geometry??(render.quality===0?'fine':'compact')
  const [a,b]=await Promise.all([render.load(o.a),o.b?render.load(o.b):null])
  o.open??=b?1:0
  const W=o.w||innerWidth,H=o.h||innerHeight
  render.resize(W,H)
  let pos=[o.x,o.y,o.z]
  let [ry,rx]=o.target?lookAt(pos,o.target):[o.ry,o.rx]
  const view=camera(pos,ry,rx,o.fov*PI/180,W/H,.036,o.a==='tower'||o.b==='tower'?194:67,o.roll||0)
  const before=performance.now()
  for(let j=0;j<(o.warm||1);j++)render.draw(view,a,b,o)
  const begin=performance.now()
  let data=canvas.toDataURL('image/jpeg',.956)
  return {stats:render.stats,ms:Math.round(performance.now()-before),setup:Math.round(begin-before),error:render.gl.getError(),data:data.split(',')[1]}
 }
 window.ready=true
}
boot().catch(e=>{console.error(e.stack);window.invalid=e.message})
import {Sound} from '../src/audio/mix.js'
window.soundtrack=async({secs,rate,events,track})=>{
 const C=new OfflineAudioContext(2,Math.ceil(rate*secs),rate)
 const initial=window.AudioContext
 window.AudioContext=class {constructor(){return C}}
 const a=new Sound()
 a.start({volume:1,score:.8,effects:1})
 window.AudioContext=initial
 await a.playMusic(track,.32);a.space(true,0,.21)
 let now=0
 a.ctx=new Proxy(C,{get(c,k){let value=c[k];return k==='currentTime'?now:typeof value==='function'?value.bind(c):value}})
 for(let [t,id,pan,gain] of events){
  now=t
  if(id.startsWith('line.'))await a.speak(id.slice(5),'call')
  else a.play(id,pan,gain)
 }
 a.level(a.master,0,.381)
 const result=await C.startRendering(),size=result.length
 let pcm=new Int16Array(size*2)
 for(let c=0;c<2;c++){
  let lane=result.getChannelData(c)
  for(let j=0;j<size;j++)pcm[2*j+c]=Math.max(-32767,Math.min(32767,Math.round(lane[j]*32767)))
 }
 let bytes=new Uint8Array(pcm.buffer),raw=''
 for(let j=0;j<bytes.length;j+=31744)raw+=String.fromCharCode(...bytes.subarray(j,j+31744))
 return btoa(raw)
}
