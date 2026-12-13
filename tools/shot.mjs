import {chromium} from 'playwright'
import fs from 'node:fs'
import sharp from 'sharp'
let args=process.argv.slice(2)
const w=Number(process.env.W||1366),h=Number(process.env.H||768)
const mac=process.env.MAC?await (await import('./mac.mjs')).mac(46791,46892):null
const b=mac?.browser||await chromium.launch({args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width:w,height:h}})
p.on('console',e=>{if(e.type()==='error'||e.type()==='warning')console.log(e.text().slice(0,1400))})
p.on('pageerror',e=>console.log(e))
try{
 await p.goto((mac?.base||'http://127.0.0.1:46791/')+'studio.html?q='+(process.env.Q||0)+(process.env.HD?'&hd':''),{timeout:71000,waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>window.ready||window.invalid,null,{timeout:120000})
 if(await p.evaluate(()=>!!window.invalid))throw Error('Failed init')
 if(!args.length)args=['hero','{}']
 for(let i=0;i<args.length;i+=2){
  let name=args[i],o=JSON.parse(args[i+1]||'{}')
  const {ms,setup,error,data,stats}=await p.evaluate(o=>window.shot(o),o)
  let path='.work/screens/'+name+'.jpg';fs.writeFileSync(path,Buffer.from(data,'base64'))
  console.log(path,ms,setup,error?'ERROR '+error:'ok',JSON.stringify(stats))
  if(error)throw Error('Display check '+error)
 }
}finally{await b.close()}
