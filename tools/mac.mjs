import {chromium} from 'playwright'
import path from 'node:path'
import fs from 'node:fs'
export async function mac(port=46791,remote=46891){
 const target=process.env.SHIOMI_MAC|| (fs.existsSync('.work/mac.host')?fs.readFileSync('.work/mac.host','utf-8').trim():'')
 if(!target){
  const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
  return {base:'http://127.0.0.1:'+port+'/',browser}
 }
 const browser=await chromium.launch({executablePath:path.resolve('tools/mac-chrome.sh'),timeout:15000,env:{...process.env,SHIOMI_MAC:target,SHIOMI_LOCALPORT:String(port),SHIOMI_TESTPORT:String(remote)}})
 return {browser,base:'http://127.0.0.1:'+remote+'/'}
}
export async function typefaces(page,selectors){
 const client=await page.context().newCDPSession(page)
 await client.send('DOM.enable')
 await client.send('CSS.enable')
 const {root}=await client.send('DOM.getDocument')
 const found={}
 for(let selector of selectors){
  let {nodeId}=await client.send('DOM.querySelector',{nodeId:root.nodeId,selector})
  if(nodeId)found[selector]=(await client.send('CSS.getPlatformFontsForNode',{nodeId})).fonts.map(f=>[f.postScriptName,f.glyphCount])
 }
 await client.detach()
 return found
}
export async function device(page){
 return page.evaluate(()=>{
  const g=document.createElement('canvas').getContext('webgl2')
  let ext=g?.getExtension('WEBGL_debug_renderer_info')
  return {webgl:!!g,gpu:ext?g.getParameter(ext.UNMASKED_RENDERER_WEBGL):null,ss:devicePixelRatio}
 })
}
if(process.argv[1]?.endsWith('tools/mac.mjs')){
 const {browser,base}=await mac()
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900},locale:'ja-JP'})
  p.on('pageerror',e=>console.log(e.message))
  p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,160))})
  p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url().slice(0,90))})
  await p.goto(base,{waitUntil:'domcontentloaded'})
  console.log(await device(p))
  await p.waitForFunction(()=>document.querySelector('#loading').hidden||game.stopped,null,{timeout:85000})
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  console.log(await typefaces(p,['h1 span','.reel']))
  await p.waitForTimeout(2182)
  await p.screenshot({path:'.work/screens/mactitle1.jpg',quality:96})
  await p.locator('[data-do="new"]').click()
  await p.locator('[data-do="begin"]').click()
  await p.waitForFunction(()=>window.game.current?.key==='stormAir',null,{timeout:30000})
  await p.waitForTimeout(585)
  console.log(await typefaces(p,['#caption .speech>div','#caption .speaker']))
  await p.screenshot({path:'.work/screens/macsubtitle.jpg',quality:96})
 }finally{await browser.close()}
}
