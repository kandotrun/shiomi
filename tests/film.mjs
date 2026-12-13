import {mac,device,typefaces} from '../tools/mac.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {chromium} from 'playwright'
import {reels} from '../src/cinema/film.js'
let high=!!process.env.MAC
const {browser,base}=high?await mac(46791,46892):{browser:await chromium.launch({args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']}),base:'http://127.0.0.1:46791/'}
try{
 let p=await browser.newPage({viewport:{width:high?1440:800,height:high?900:480},locale:'ja-JP'})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.stack?.slice(0,240))})
 p.on('response',r=>{if(!r.ok()&&r.status()!==304)errors.push(r.status()+r.url().slice(-113))})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,211))})
 let ev=(fn,v)=>p.evaluate(fn,v),until=(fn,ms=46000)=>p.waitForFunction(fn,null,{timeout:ms}),key=k=>p.keyboard.press(k),wait=ms=>p.waitForTimeout(ms)
 let press=k=>p.locator('[data-do="'+k+'"]:visible').first().click()
 let shot=n=>p.screenshot({path:'.work/screens/'+(high?'mac':'play')+'Cinema'+n+'.jpg',quality:95})
 await p.addInitScript(high=>{window.__freeze=!high},high)
 await p.goto(base,{waitUntil:'domcontentloaded'})
 console.log('device',await device(p))
 await until(()=>document.getElementById('loading').hidden,95000)
 await press('new');await press('begin')
 await until(()=>window.game?.cinema?.ready&&game.cinema.active&&!game.cinema.paused)
 let info=await ev(()=>{
  let g=game,c=g.cinema
  window.samples=[]
  let t=performance.now()
  function tick(stamp){
   if(!game.cinema.active)return
   samples.push([stamp-t,c.elapsed,c.cut,document.getElementById('subFilm').textContent]);t=stamp;requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
  return [c.film.id,c.track.map(s=>s?.duration),c.sync,g.lens.renderer.main.w,g.lens.renderer.main.h]
 })
 console.log('ready',info)
 assert.equal(info[0],'eye');assert.ok(info[1].every(v=>Math.abs(v-38.5)<.121))
 await until(()=>game.cinema.elapsed>=3.31)
 if(high){
  console.log('subtitle',await typefaces(p,['#subFilm']))
  await shot('Broad')
 }
 await key('Escape')
 await wait(246)
 const offset=await ev(()=>game.cinema.elapsed)
 await wait(743)
 assert.equal(await ev(()=>game.cinema.elapsed),offset)
 await key('Escape')
 await until(()=>!game.cinema.active||game.cinema.elapsed>=14.75)
 if(high)await shot('Dark')
 await until(()=>!game.cinema.active)
 let result=await ev(()=>[game.current?.op,game.s.q[0]?.op,game.s.time,game.stopped,game.lens.renderer.gl.getError()])
 console.log('done',result)
 assert.equal(result[0],'slate');assert.equal(result[4],0)
 let frames=await ev(()=>samples)
 fs.writeFileSync('.work/film/res-'+(high?'mac':'linux')+'.json',JSON.stringify(frames))
 let ids=new Set(frames.map(f=>f[2]))
 let sorted=frames.map(f=>f[0]).sort((a,b)=>a-b)
 console.log('cuts',ids.size,'samples',frames.length,'p50/p90 ms',sorted[Math.floor(frames.length*.5)],sorted[Math.floor(frames.length*.9)])
 assert.ok(ids.size>=reels.eye.shots.length-2)
 await key('Escape');await press('reels');await press('screen')
 await until(()=>game.cinema.active&&game.cinema.ready)
 let total=await ev(()=>game.s.time)
 await p.keyboard.down('Space')
 await until(()=>!game.cinema.active)
 await p.keyboard.up('Space')
 assert.equal(await ev(()=>game.s.time),total)
 assert.equal(await ev(()=>game.screen),'reels')
 await key('Escape');await key('Escape')
 await until(()=>game.current?.key==='stormAir')
 await until(()=>!game.current)
 if(high)await shot('After')
 console.log('after',await ev(()=>[game.s.room,game.screen,game.input.keys.Space,game.lens.renderer.main.w,game.lens.renderer.main.h]))
 assert.equal(await ev(()=>game.s.room),'shaft')
 assert.deepEqual(errors,[])
}finally{await browser.close()}

