import {mac,device} from './mac.mjs'
import fs from 'node:fs'
fs.mkdirSync('.work',{recursive:true})
const {base,browser}=await mac(46791,46892)
try{
 let p=await browser.newPage({viewport:{width:1920,height:1080}})
 await p.goto(base+'studio.html?hd')
 console.log(await device(p))
 console.log(await p.evaluate(async()=>{
  const a=await navigator.gpu?.requestAdapter({powerPreference:'high-performance'})
  const d=await a?.requestDevice()
  if(!d)return {support:false}
  const info=a.info
  let stats={features:Array.from(a.features),vendor:info.vendor,architecture:info.architecture,limit:a.limits.maxTextureDimension2D,mem:a.limits.maxBufferSize}
  let c=d.createCommandEncoder(),t=d.createTexture({size:[1920,1080,1],format:'rgba16float',usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING})
  let pass=c.beginRenderPass({colorAttachments:[{view:t.createView(),clearValue:[.1,1.25,1.5,1],loadOp:'clear',storeOp:'store'}]});pass.end();d.queue.submit([c.finish()]);await d.queue.onSubmittedWorkDone()
  t.destroy();d.destroy()
  return stats
 }))
 await p.waitForFunction(()=>window.ready||window.invalid,null,{timeout:65000})
 const points=[[0,1.542,4.34,0,1.577,8],[.23,1.61,7.329,.327,1.477,13.644],[.01,1.57,10.221,1.732,1.452,14.671],[.016,1.57,13.841,2.721,1.32,12.423],[2.141,1.537,14.11,2.53,1.3,12.623]]
 let tag=process.argv[2]||'bench'
 let jobs=JSON.parse(process.env.JOBS||'null')||[{width:1920,n:180},{width:3840,n:120}]
 let all=[]
 for(let data of jobs){
  const result=await p.evaluate(t=>pace(t),{points,...data})
  if(result.png){
   fs.writeFileSync('.work/pace-'+tag+'-'+all.length+'.png',Buffer.from(result.png,'base64'))
   delete result.png
  }
  let {raw,initial,draw,display,...rest}=result
  console.log(JSON.stringify({...rest,draw:draw.avg,display:display.avg}))
  all.push(result)
 }
 fs.writeFileSync('.work/pace-'+tag+'.json',JSON.stringify(all,null,1))
}finally{await browser.close()}
