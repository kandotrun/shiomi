// Deterministic contact proof, then 24 fps full raster with a variable shutter.
import {movieShot,movieWords,reels} from '../src/cinema/film.js'
import {chromium} from 'playwright'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import sharp from 'sharp'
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
  let n=key==='eye'&&t>=32.333&&t<=36.761?3:1
  let v=movieShot(key,t)
  if(v.alpha===0){
   await sharp({create:{width,height,channels:3,background:'black'}}).jpeg().toFile(file)
   continue
  }
  let batch=[]
  for(let k=0;k<n;k++){
   let d=movieShot(key,t+((k+.5)/n-.5)*.572/fps)
   if(d.cutIndex!==v.cutIndex)d=v
   let keep=d.cutIndex===lastCut
   let p=await page.evaluate(d=>window.shot(d),{...d,temporal:n===1&&keep})
   lastCut=d.cutIndex
   if(p.error)throw Error('GL at '+j+' code '+p.error)
   batch.push(Buffer.from(p.data,'base64'))
  }
  if(n===1)fs.writeFileSync(file,batch[0])
  else{
   let data=await Promise.all(batch.map(x=>sharp(x).raw().toBuffer()))
   for(let k=0;k<data[0].length;k++)data[0][k]=Math.round(Math.sqrt(data.reduce((y,q)=>y+q[k]*q[k],0)/n))
   await sharp(data[0],{raw:{width,height,channels:3}}).jpeg({quality:96}).toFile(file)
  }
  count++
  if(j%24===0)console.log(j,frames,Math.round((Date.now()-start)/count),'ms/frame')
 }
}finally{await bv.close()}

