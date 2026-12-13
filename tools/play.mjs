import {chromium,webkit} from 'playwright'
import {createInterface} from 'node:readline'
const touch=!!process.env.TOUCH
let W=Number(process.env.W)||1280,H=Number(process.env.H)||720,base=process.env.URL||'http://127.0.0.1:46791/'
const browser=await (process.env.WK?webkit:chromium).launch({args:process.env.WK?[]:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader']})
const p=await browser.newPage({viewport:{width:W,height:H},hasTouch:touch,isMobile:touch,deviceScaleFactor:1})
p.setDefaultTimeout(11000)
p.on('console',e=>{if(e.type()==='error'||e.type()==='warning'&&!/GPU stall/.test(e.text()))console.log('console',e.text().slice(0,350))})
p.on('pageerror',e=>console.log('page',e.stack?.slice(0,640)))
p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url().slice(0,120))})
const e=(fn,a)=>p.evaluate(fn,a),wait=t=>p.waitForTimeout(t),key=k=>p.keyboard.press(k)
const click=async(label)=>p.locator('[data-do="'+label+'"]:visible').first().click({timeout:7000})
const by=sel=>p.locator(sel).first().click()
const shot=async(name)=>p.screenshot({path:'.work/screens/'+name+'.jpg',quality:96,timeout:20000})
const size=async(width,height)=>{await p.setViewportSize({width,height});await wait(400)}
const ready=async()=>{await p.waitForFunction(()=>document.querySelector('#loading').hidden||document.querySelector('#loading.error'),null,{timeout:45000});await e(()=>document.fonts.ready.then(()=>true));await wait(490)}
const start=async()=>{await p.goto(base,{waitUntil:'domcontentloaded'});await ready()}
const stat=async()=>e(()=>{let g=window.game;if(!g)return document.querySelector('#loading')?.innerText;return {stopped:g.stopped,busy:g.busy,screen:g.screen,t:g.s?.time,ch:g.s?.chapter,r:[g.s?.room,g.s?.link],p:g.s?.player,sel:g.hud.sel?.id,active:g.s?.active,event:g.current?.op,key:g.current?.key||g.current?.text||g.current?.id}})
const ev=async code=>e(code=>(0,eval)('(()=>{const g=game,s=g.s;'+code+'})()'),code)
const fwd=async(num=1)=>ev('for(let n=0;n<'+num+';n++)g.advance()')
await p.addInitScript(([v,f])=>{window.__scale=v;window.__freeze=f},[Number(process.env.SCALE)||0,!!process.env.FREEZE])
await start()
console.log('READY',await stat())
const read=createInterface({input:process.stdin,terminal:false})
for await(const line of read){
 if(line==='exit')break
 try{
  let out=await eval('(async()=>{'+line+'})()')
  console.log('OK',JSON.stringify(out)?.slice(0,4000)||'')
 }catch(err){console.log('ERR',err.stack?.slice(0,1200))}
}
await browser.close()
