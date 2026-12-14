// Live build capture. Boots the title, restores a playable save, then passes controller
// inputs to the normal game loop. No scripted camera positions or rendering hooks.
// Offline clock for the stereo mix so that slow screenshot transfers don't drop audio.
import {runStory,goThere} from '../tests/narrative.mjs'
import {connect,firstState,fresh,pump,respond} from '../src/play/director.js'
import {layout,side} from '../src/play/space.js'
import {respawnPoint} from '../src/play/runner.js'
import {mac} from './mac.mjs'
import {chromium} from 'playwright'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import * as tests from './takes.mjs'
const {env}=process
const title=process.argv[2],take=tests[title]
if(!take?.job&&!take?.start)throw Error('unknown take '+title)
const fps=Number(env.FPS)||30,m=60/fps,W=Number(env.W)||1536,H=Number(env.H)||2*Math.round(W*9/32)
const out='.work/takes/'+title+'-'+W+'/'
const target=env.FILE||'releases/shiomi-'+title+'.mp4'
fs.mkdirSync(out,{recursive:true})
function anchor(){
 let state
 try{
  let a=runStory({mode:take.mode||0,resave:false,unready:true,take:(s,j)=>{
   if(j.id===take.job){state=s;throw Error('anchor')}
  }})
  if(!state)throw Error('unreachable '+take.job+' after '+a.history.at(-1))
 }catch(e){if(e.message!=='anchor')throw e}
 return state
}
let setup={layout,side,respawnPoint,connect,firstState,fresh,pump,respond,goThere}
let s=take.start?.(setup)||anchor()
if(take.single!==false&&s.link)connect(s,null)
let id=take.room||side(s)
if(take.check!=null){
 const spot=layout(id)
 s.player=respawnPoint(s,spot,s.link===id?-1:1,take.check)
}
take.prep?.(s,setup)
let bv=env.LOCAL?{browser:await chromium.launch({args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']}),base:'http://127.0.0.1:46791/'}:await mac(46791,46892)
let frames=0
try{
 const page=await bv.browser.newPage({viewport:{width:W,height:H},locale:'ja-JP'})
 page.setDefaultTimeout(90000)
 let client=await page.context().newCDPSession(page)
 // Explicit surface bounds prevent Chrome from cropping the bottom edge to
 // the window client area (e.g. 1353 lines for a 1440-line offscreen view).
 const clip={x:0,y:0,width:W,height:H,scale:1}
 let startLoad=Date.now()
 page.on('pageerror',e=>console.log('error',e.message))
 page.on('console',e=>{if(e.type()==='error'||e.text().startsWith('--')||/Closeup:|failed/i.test(e.text()))console.log(e.text().slice(0,400))})
 await page.addInitScript(()=>{
  const raf=requestAnimationFrame
  window.requestAnimationFrame=cb=>{if(cb!==window.game?.frame)return raf(cb);return 0}
 })
 await page.goto(bv.base)
 await page.waitForFunction(()=>window.game?.lens.ready&&document.querySelector('#loading').hidden)
 await page.evaluate(async({s,maxSec,seq,dev,low,geometry,metrics,live,cap,probe})=>{
  await document.fonts.ready
  let g=window.game
  g.options.quality=low?'normal':'ultra'
  g.options.geometry=geometry||'fine'
  g.options.performance=metrics
  g.options.volume=.92
  if(!low)await g.lens.renderer.highDetail()
  const oc=window.ctxTake=new OfflineAudioContext(2,44100*maxSec,44100)
  let tick=0
  const audio=new Proxy(oc,{get(c,k){
   if(k==='currentTime')return tick/60
   if(k==='state')return 'running'
   if(k==='resume'||k==='suspend')return ()=>Promise.resolve()
   const f=c[k]
   if(k==='createBufferSource'){
    return ()=>{
     let b=c.createBufferSource(),start=b.start.bind(b)
     b.start=(at,...other)=>start(at??tick/60,...other)
     return b
    }
   }
   return typeof f==='function'?f.bind(c):f
  }})
  if(!live)window.AudioContext=class {constructor(){return audio}}
  else{
   window.__scale=1
   g.options.cap=cap
   const Actual=window.AudioContext
   window.AudioContext=class extends Actual {constructor(options){super({...options,sinkId:{type:'none'}})}}
  }
  let pending=[]
  for(let n of ['speak','playMusic','slice','monitorDeck']){
   let fn=g.audio[n].bind(g.audio)
   g.audio[n]=(...a)=>{
    let q=fn(...a)
    pending.push(q)
    return q
   }
  }
  const examine=g.lens.examine.bind(g.lens)
  if(!live)g.lens.examine=(...a)=>{
   const wait=examine(...a)
   pending.push(wait)
   return wait
  }
  g.begin(s)
  async function settle(){
   while(g.busy||g.waitVoice||pending.length){
    if(g.stopped)throw Error('crash at '+tick)
    if(pending.length)await Promise.all(pending.splice(0))
    else await new Promise(f=>setTimeout(f,3))
   }
  }
  await settle()
  g.alpha=1
  g.lens.t=.78
  g.lens.render(.001,true)
  let p=()=>g.s.player,at=()=>[p().x,p().y,p().z,p().yaw,p().pitch].map(n=>Number(n.toFixed(3)))
  const diff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))
  const smooth=k=>k*k*(3-2*k)
  let i=0,start=-1,lastTime=0,ry,rx,old,stopped=false,control={}
  g.input.motion=()=>({x:0,z:0,pitch:0,yaw:0,...control})
  function init(){
   let a=seq[i]
   if(!a)return
   start=tick;lastTime=tick
   ry=p().yaw;rx=p().pitch
   let [cmd,h,b]=a
   console.log('--'+(tick/60).toFixed(2)+' '+i+' '+a.join(' ')+' '+at().join(' ')+' '+(g.current?.op||'')+' '+(g.hud.sel?.id||'')+' '+(g.s.threat?.pos?.map(x=>x.toFixed(2)).join('/')||'')+' '+(g.s.threat?.reason||''))
   if(cmd==='use'){
    let hit=g.hud.sel
    if(h&&hit?.id!==h)throw Error('expected '+h+' got '+hit?.id+' '+at()+' '+g.current?.op)
    if(!g.activate())throw Error('use failed '+at())
   }
   if(cmd==='q')g.hook()
   if(cmd==='skip')g.advance()
   if(cmd==='press'){
    let select=document.querySelector(h)
    if(!select)throw Error('no element '+h)
    select.click()
   }
   if(cmd==='check'&&!g.s.flags[h])throw Error('missing flag '+h)
  }
  function instruction(){
   if(i>=seq.length){stopped=true;return}
   if(start<0)init()
   let P=p(),[cmd,h,x,y,z,mod]=seq[i],n=tick-start
   const wait=Math.max(1,Math.round(h*60)),k=smooth(Math.min(1,(n+1)/wait))
   if(n>(cmd==='trial'?4100:Math.max(1300,wait+900))||g.s.loss&&cmd!=='drown')throw Error('stuck at '+seq[i].join(' ')+' '+at())
   control={}
   if(cmd==='aim'||cmd==='look'){
    let dest=cmd==='aim'?[x,y,z]:[P.x-Math.sin(x),P.y+Math.tan(y),P.z-Math.cos(x)]
    const yaw=Math.atan2(P.x-dest[0],P.z-dest[2])
    const pitch=Math.atan2(dest[1]-P.y,Math.hypot(P.x-dest[0],P.z-dest[2]))
    if(mod)Object.assign(control,mod)
    control.yaw=diff(ry+diff(yaw,ry)*k,P.yaw)
    control.pitch=(rx+(pitch-rx)*k)-P.pitch
    return n>=wait-1
   }
   if(cmd==='run'||cmd==='step'||cmd==='duck'||cmd==='tilt'){
    let a=mod||{}
    control={z:a.forward??1,x:a.right||0,run:cmd==='run'||cmd==='tilt',duck:cmd==='duck'||a.duck,jump:n===0&&a.jump,slide:n===0&&a.slide,hold:!!a.hold}
    if(z!=null)control.pitch=(rx+(z-rx)*k)-P.pitch
    if(y!=null)control.yaw=diff(ry+diff(y,ry)*k,P.yaw)
    return n>=wait-1
   }
   if(cmd==='go'){
    control={z:z?.forward??1,x:z?.right||0,run:!z?.slow,duck:z?.duck,slide:z?.slide&&!n,jump:z?.jump&&!n,hold:!!z?.hold}
    return (P[h]-x)*y>=0
   }
   if(cmd==='jump'){
    if(h&&n===Math.ceil(h*60))g.hook()
    control={z:1,hold:true,jump:n===0,run:true}
    return n>0&&P.legs.grounded&&!P.legs.grip
   }
   if(cmd==='page')return g.current?.op===h&&!g.busy
   if(cmd==='trial')return g.trial?.kind===h&&g.trial.t>=(x||0)
   if(cmd==='stand')return !g.current&&!g.busy&&!g.s.q.length&&n>=wait-1
   if(cmd==='quiet'){control.duck=true;return n>=wait-1}
   if(cmd==='wait'||cmd==='drown')return n>=wait-1
   return true
  }
  window.roll=async(m=1,render=true)=>{
   for(let j=0;j<m&&!stopped;j++){
    let done=instruction()
    if(stopped)break
    await settle()
    if(!g.paused&&!g.cinema.active)g.play(1/60,1/60)
    await settle()
    if(g.stopped)throw Error('error')
    if(g.current!==old){
     console.log('--    '+(tick/60).toFixed(2)+' '+g.current?.op+' '+(g.current?.key||g.current?.text||g.current?.id||''))
     old=g.current
    }
    tick++
    if(done){i++;start=-1}
    if(!render||j<m-1){g.lens.t+=1/60}
   }
   if(render)g.lens.render(m/60,true)
   return stopped?{t:tick,at:at()}:null
  }
  window.liveTest=async()=>{
   const renderer=g.lens.renderer
   const report=[],losses=[],presents=[],samples=[]
   const next=()=>new Promise(res=>requestAnimationFrame(res))
   const gl=renderer.gl
   const gInfo=gl.getExtension('WEBGL_debug_renderer_info')
   console.log('--gpu '+(gInfo?gl.getParameter(gInfo.UNMASKED_RENDERER_WEBGL):'n/a')+' '+document.visibilityState)
   const px=new Uint8Array(4)
   const sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
   if(probe){
    const style=document.createElement('style')
    document.head.append(style)
    const camera=renderer.draw.bind(renderer)
    const args=await new Promise(r=>{renderer.draw=(...a)=>{r(a);camera(...a)};g.lens.render(.01,true)})
    renderer.draw=camera
    function fast(){camera(...args)}
    for(const [kind,test,snap,hide,mode] of [
     ['game',()=>g.lens.render(.01667,true),false,false,'cinema'],
     ['full',fast,true,false,'cinema'],
     ['compact',fast,true,false,'compact'],
     ['canvas',fast,true,true,'cinema'],
     ['scene',()=>camera(...[...args.slice(0,3),{...args[3],body:undefined}]),true,true,'cinema'],
     ['nocanvas',fast,true,2,'cinema'],
     ['idle',()=>{},false,true,'cinema']]){
     style.textContent=hide===2?'body{display:none!important}':hide?'*:not(html,body,#stage,#world){display:none!important}*{filter:none!important;backdrop-filter:none!important}':''
     args[3].geometry=mode
     let elapsed=0,render=0,start=0,done=0,G=0
     for(let j=0;j<13;j++){
      const stamp=await next()
      if(j===2)start=stamp
      let begin=performance.now()
      test()
      let t=performance.now()
      if(snap)sync()
      if(j>=2){render+=t-begin;G+=performance.now()-t}
      done=stamp
     }
     console.log('--test '+kind+' interval '+((done-start)/10).toFixed(2)+' submit '+(render/11).toFixed(2)+' GPU wait '+(G/11).toFixed(2)+' err '+gl.getError())
    }
    return {stopped:true,error:gl.getError()}
   }
   let oldTime=0,sent=0,dt=.0,frames=0
   for(let n=0;n<24;n++){
    await next()
    g.lens.render(1/60,true)
   }
   const started=await next()
   g.lastFrame=started
   g.lens.cadence.reset()
   let first=0,lastAction=-1
   let previous=started
   while(!stopped&&tick<maxSec*60){
    const stamp=await next()
    const before=performance.now()
    if(!first)first=stamp
    tick=Math.round((stamp-first)*.06)
    const done=instruction()
    if(stopped)break
    if(lastAction!==i){report.push([tick,i,...at()]);lastAction=i}
    const old=g.lens.renderer.stats
    const d=stamp-previous
    g.frame(stamp)
    if(g.stopped)throw Error('live failed')
    const used=performance.now()-before
    if(old!==renderer.stats){
     const elapsed=stamp-oldTime
     if(oldTime)presents.push(elapsed)
     const box=renderer.stats
     samples.push([stamp-first,elapsed,d,used,box.submitted,box.level,i])
     oldTime=stamp
    }
    if(g.s.loss)losses.push([tick,i])
    previous=stamp;frames++
    if(done){i++;start=-1}
   }
   function summary(a){
    if(!a.length)return null
    const sorted=[...a].sort((a,b)=>a-b)
    const avg=a.reduce((p,n)=>p+n,0)/a.length
    const p=f=>+sorted[Math.floor((a.length-1)*f)].toFixed(2)
    return {count:a.length,avg:+avg.toFixed(3),fps:+(1000/avg).toFixed(2),p50:p(.5),p95:p(.95),p99:p(.99),max:p(1),over41:a.filter(x=>x>41).length,over60:a.filter(x=>x>60).length}
   }
   const air=samples.filter(a=>seq[a[6]]?.[0]==='jump').map(a=>a[1])
   const {width,height}=gl.canvas
   return {width,height,cap,geometry,present:summary(presents),inputHz:+(1000*frames/(previous-started)).toFixed(1),jump:summary(air),losses:losses.length,stopped,end:at(),state:g.audio.ctx?.state,report,samples,error:gl.getError()}
  }
  window.sprint=async()=>{
   let end=null,k=0
   while(!end&&k<maxSec*30){
    let again=seq[i]?.[0]==='use'||seq[i]?.[0]==='press'
    if(again)g.lens.render(1/60,true)
    end=await roll(1,false);k+=.5
   }
   return {end,t:tick}
  }
 },{s,seq:take.seq,geometry:env.GEOMETRY,metrics:!!env.METRICS,live:!!env.LIVE,probe:!!env.DIAG,cap:env.CAP||'native',dev:!!env.DRY,low:!!env.LOW,maxSec:take.cap||60})
 if(env.LIVE){
  const loadMS=Date.now()-startLoad
  const result=await page.evaluate(()=>liveTest())
  const {samples,report,...summary}=result
  fs.writeFileSync('.work/takes/'+env.LIVE+'.json',JSON.stringify({loadMS,...result}))
  console.log('bench',JSON.stringify({loadMS,...summary}))
  if(result.error||!result.stopped||result.losses>0)throw Error('live test incomplete')
 }else if(env.PROOFS){
  let old=-1
  for(let at of env.PROOFS.split(',').map(Number)){
   const end=await page.evaluate(async n=>{
    for(let i=0;i<n;i++){
     let e=await roll(1,i>=n-4||window.game.current?.op==='puzzle'||i%21===1)
     if(e)return e
    }
   },Math.round(at*60)-(old<0?0:Math.round(old*60)))
   old=at
   let name=(env.PREFIX||'pr')+title+Math.round(10*at)
   await page.evaluate(async()=>{let g=window.game
    if(document.getElementById('action').classList.contains('blind'))throw Error('Cannot display '+g.tool?.id+' on stand')
    if(g.current?.op==='note'||g.modal) {
     await Promise.all(Array.from(document.querySelectorAll('#action img')).map(n=>n.decode().catch(()=>{})))
     for(let a of document.getAnimations())if(isFinite(a.effect.getComputedTiming().iterations))a.finish()
    }
   })
   await page.screenshot({path:'.work/screens/'+name+'.jpg',quality:96})
   console.log(name)
   if(end)break
  }
 }else if(env.DRY){
  let r=await page.evaluate(()=>sprint())
  console.log(r)
  if(!r.end)throw Error('too long')
 }else{
  let now=Date.now()
  for(let n=0;n<(take.cap||60)*fps;n++){
   let r=await page.evaluate(m=>roll(m),m)
   let file=out+String(n).padStart(5,0)+'.jpg'
   if(!env.RESUME||!fs.existsSync(file)){
    let cap=await client.send('Page.captureScreenshot',{format:'jpeg',quality:94,clip,captureBeyondViewport:true,fromSurface:true})
    fs.writeFileSync(file,Buffer.from(cap.data,'base64'))
   }
   frames=n+1
   if(n%90===0)console.log('frame',n,(Date.now()-now)/frames)
   if(r){console.log('finished',r);break}
  }
  const data=await page.evaluate(async secs=>{
   let g=window.game
   g.audio.level(g.audio.master,0,.022)
   let buf=await ctxTake.startRendering(),n=Math.round(secs*44100),pcm=new Int16Array(2*n)
   for(let j=0;j<2;j++){
    let src=buf.getChannelData(j)
    for(let k=0;k<n;k++)pcm[2*k+j]=Math.round(Math.max(-1,Math.min(1,src[k]))*32767)
   }
   let bytes=new Uint8Array(pcm.buffer),raw=''
   for(let j=0;j<bytes.length;j+=31744)raw+=String.fromCharCode(...bytes.subarray(j,j+31744))
   return btoa(raw)
  },frames/fps)
  fs.writeFileSync(out+'sound.pcm',Buffer.from(data,'base64'))
 }
}finally{await bv.browser.close()}
if(frames){
 const secs=frames/fps
 execFileSync('ffmpeg',['-v','error','-y','-framerate',''+fps,'-i',out+'%05d.jpg','-f','s16le','-ar','44100','-ac','2','-i',out+'sound.pcm','-t',''+secs,'-c:v','libx264','-pix_fmt','yuv420p','-vf',`pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:black,scale=in_range=full:out_range=tv:out_color_matrix=bt709,`+'fade=t=in:st=0:d=0.24,fade=t=out:st='+(secs-.47)+':d=0.45','-crf','18','-preset','medium','-af','afade=t=out:st='+(secs-.48)+':d=0.46','-c:a','aac','-b:a','192k','-movflags','faststart',target])
 console.log(target,secs)
}
