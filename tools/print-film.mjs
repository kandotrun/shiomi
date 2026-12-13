// Deterministic contact proof, then 24 fps full raster with a variable shutter.
import {movieShot,movieWords,reels} from '../src/cinema/film.js'
import {chromium} from 'playwright'
import fs from 'node:fs'
const key=process.argv[2]||'eye',film=reels[key]
const width=+process.env.W||1440,height=width*.75,fps=+process.env.FPS||24,frames=Math.round(fps*film.duration)
let out='.work/film/'+key+'-'+width+'/'
fs.mkdirSync(out,{recursive:true})
let a=+process.env.FIRST||0,last=+process.env.LAST||frames
let bv=await chromium.launch({args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
try{
 let page=await bv.newPage({viewport:{width,height}})
 page.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,241))})
 await page.goto('http://127.0.0.1:46791/studio.html?hd')
 await page.waitForFunction(()=>window.ready||window.invalid,null,{timeout:61000})
 await page.evaluate(async r=>{await Promise.all(r.map(id=>R.load(id)))},film.rooms)
 let start=Date.now(),count=0
 console.log(key,width,height,frames)
 let lastCut=-1
 for(let j=a;j<last;j++){
  let file=out+String(j).padStart(5,0)+'.jpg'
  const t=(j+.5)/fps
  if(!process.env.FORCE&&fs.existsSync(file))continue
  // Supersample the fastest camera motion. Avoid any history across edits.
  let v=movieShot(key,t)
  const fast=key==='eye'&&t>=32.333&&t<=36.761||key==='once'&&((t>16.75&&t<20.73)||(t>26.65&&t<30.99)||(t>53.911&&t<56.1))
  const n=fast&&fps>=20?3:1
  let samples=[]
  if(v.alpha!==0) for(let k=0;k<n;k++){
   let d=movieShot(key,t+((k+.5)/n-.5)*.572/fps)
   if(d.cutIndex!==v.cutIndex)d=v
   samples.push({...d,temporal:n===1&&d.cutIndex===lastCut})
   lastCut=d.cutIndex
  }
  const encoded=await page.evaluate(async ({width,height,samples})=>{
   if(samples.length===1){
    const p=await window.shot(samples[0])
    if(p.error)throw Error('GL error '+p.error)
    return p.data
   }
   // Use one transfer per completed exposure. Decode and average in linear
   // light in the browser so the remote rig needs no native image library.
   const canvas=document.createElement('canvas')
   canvas.width=width;canvas.height=height
   const ctx=canvas.getContext('2d',{willReadFrequently:true,alpha:false})
   if(samples.length){
    const light=Float32Array.from({length:256},(_,i)=>i<11?i/3294.6:Math.pow((i/255+.055)/1.055,2.4))
    const code=Uint8ClampedArray.from({length:65536},(_,i)=>{
     let x=i/65535
     return (x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055)*255
    })
    const accum=new Float32Array(4*width*height)
    let pixels
    for(const d of samples){
     const p=await window.shot(d)
     if(p.error)throw Error('GL error '+p.error)
     const im=new Image()
     im.src='data:image/jpeg;base64,'+p.data
     await im.decode()
     ctx.drawImage(im,0,0)
     pixels=ctx.getImageData(0,0,width,height)
     for(let j=0;j<accum.length;j++)accum[j]+=light[pixels.data[j]]
    }
    for(let j=0;j<accum.length;j++)pixels.data[j]=code[Math.round(65535*accum[j]/samples.length)]
    ctx.putImageData(pixels,0,0)
   }
   return canvas.toDataURL('image/jpeg',.966).split(',')[1]
  },{width,height,samples})
  fs.writeFileSync(file,Buffer.from(encoded,'base64'))
  count++
  if(j%24===0)console.log(j,frames,Math.round((Date.now()-start)/count),'ms/frame')
 }
}finally{await bv.close()}
