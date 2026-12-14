import {camera,seaClip} from '../src/graphics/render.js'
import {lookAt,PI} from '../src/core/math.ts'
// Readback occurs once, outside the cadence test. Input route is a slow camera move through the level.
export async function pace({width=1920,height=width*9/16,a='bunks',b=null,n=148,frames=34,points,opts={},sync=false,burst=false,capture=false,fov=65}){
 let r=window.R
 r.geometry=opts.geometry??'fine'
 let [g,h]=await Promise.all([r.load(a),b?r.load(b):null])
 let gl=r.gl
 r.resize(width,height,opts.quality??0)
 if(gl.drawingBufferWidth!==width||gl.drawingBufferHeight!==height)throw Error('Canvas was rescaled')
 const submission=[],raw=[],cpu=[],stamps=[],trace=[],next=()=>new Promise(fn=>requestAnimationFrame(fn))
 const tick=i=>{
  let t=1+i/60,o={time:t,open:b?1:0,temporal:true,...opts}
  let u=Math.max(0,i/n)*(points.length-1)
  let k=Math.min(points.length-2,Math.floor(u)),f=u-k
  let pose=points[k].map((v,j)=>v+(points[k+1][j]-v)*f)
  let pos=pose.slice(0,3),[ry,rx]=lookAt(pos,pose.slice(3,6))
  pos[1]+=Math.sin(i*.253)*.026
  const view=camera(pos,ry,rx,fov*PI/180,width/height,.036,seaClip(a,b))
  let start=performance.now()
  r.draw(view,g,h,o)
  if(i>=0)submission.push(r.stats.submitted)
  if(sync){
   let px=new Uint8Array(4)
   gl.readPixels(width>>1,height>>1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
  }
  return performance.now()-start
 }
 if(burst){
  if(!sync)throw Error('Offscreen timings require a completion readback.')
  if(!r.gl)throw Error('Renderer failed to start.')
  r.historyFrame=0
  await next()
  const samples=[]
  for(let i=-frames;i<n;i++){
   const t=tick(i)
   if(i>=0)samples.push(t)
  }
  let sorted=[...samples].sort((a,b)=>a-b)
  const q=f=>+sorted[Math.round((n-1)*f)].toFixed(3)
  const mean=samples.reduce((a,b)=>a+b,0)/n
  let png=capture?gl.canvas.toDataURL('image/png').split(',')[1]:undefined
  const draw={avg:mean,p50:q(.5),p95:q(.95),p99:q(.99),max:q(1),fps:1000/mean}
  return {a,width,height,level:r.stats.level,triangles:r.stats.total,hd:r.hd,hdr:r.hdr,burst,sync,n,frames,
   visible:[Math.min(...submission),Math.round(submission.reduce((a,b)=>a+b)/n),Math.max(...submission)],draw,display:{},wall:draw,error:gl.getError(),raw:samples,png}
 }
 let check=gl.getError()
 if(check)throw Error('WebGL '+check)
 for(let i=-frames;i<0;i++){await next();tick(i)}
 for(let i=0;i<=n;i++){
  let t=await next()
  let now=performance.now()
  if(i){raw.push(now-stamps[i-1]);trace.push(t-stamps0)}
  stamps.push(now)
  var stamps0=t
  let c=tick(i)
  if(i<n)cpu.push(c)
 }
 const reduce=data=>{
  let sorted=[...data].sort((a,b)=>a-b)
  let avg=data.reduce((a,b)=>a+b,0)/data.length
  let percentile=val=>+(sorted[Math.round((data.length-1)*val)]).toFixed(2)
  return {avg:+avg.toFixed(2),p50:percentile(.5),p90:percentile(.9),p99:percentile(.99),max:percentile(1),fps:+(1000/avg).toFixed(2),over25:data.filter(x=>x>25.3).length,over43:data.filter(x=>x>43).length}
 }
 return {a,width,height,hd:r.hd,hdr:r.hdr,n,sync,level:r.stats.level,triangles:r.stats.total,visible:[Math.min(...submission),Math.round(submission.reduce((a,b)=>a+b)/submission.length),Math.max(...submission)],initial:reduce(raw.slice(0,15)),draw:reduce(cpu),display:reduce(trace),wall:reduce(raw),error:gl.getError(),raw}
}
