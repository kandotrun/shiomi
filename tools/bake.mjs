import {volumes,lobes,probeSide} from '../src/place/lightfield.ts'
import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import sharp from 'sharp'
import {sets,stage} from '../src/place/index.js'
const tex=JSON.parse(fs.readFileSync('art/sources.json')).flatMap(t=>t.mean.map(v=>(v/255)**2))
const draft=process.argv.includes('--draft'),fine=process.argv.includes('--fine'),force=process.argv.includes('--force')
const arg=process.argv.slice(2).filter(s=>!s.startsWith('--'))
const dir='assets/light/'
fs.mkdirSync(dir,{recursive:true})
const ints=(...a)=>Buffer.from(new Int32Array(a).buffer)
const floats=(...a)=>Buffer.from(new Float32Array(a).buffer)
for(let id of arg.length?arg:Object.keys(sets)){
 let g=stage(id),{size:[W,H],buf,indices}=g.finish()
 console.log(id,W,H,buf.length/18,'vertices',indices.length/3,'triangles',(buf.byteLength/1048576).toFixed(1)+'MB')
 if(H>4096||!H||!g.charts.length)throw Error('check atlas size for '+id)
 let lights=g.lights.flatMap(l=>[...l.p,...l.c,...l.r,l.sun])
 let groups=new Int32Array(g.charts.length*8),idx=new Uint32Array(g.n),off=0
 for(let i=0;i<g.charts.length;i++){
  let {b,nx,ny,x,y,sx,sy,shadow,first,rim}=g.charts[i]
  groups.set([b,nx,ny,x,y,sx,sy,rim],8*i)
  if(shadow){idx.set(indices.subarray(first,first+6*nx*ny),off);off+=6*nx*ny}
 }
 let probes=volumes(g)
 if(probes.length>8)throw Error('Too many probes')
 let dirPic=dir+id+'-d.webp',envPic=dir+id+'-e.webp'
 let target=dir+id+'.webp',key='.work/light-'+id+'.key'
 const data=Buffer.concat([ints(W,H,...(draft?[3,8,1]:fine?[24,80,2]:[12,36,2])),floats(...g.ambient),
  ints(tex.length/3),floats(...tex),ints(lights.length/10),floats(...lights),ints(buf.length/18),Buffer.from(buf.buffer,0,buf.byteLength),
  ints(off/3),Buffer.from(idx.buffer,0,off*4),ints(groups.length/8),Buffer.from(groups.buffer),ints(probes.length),floats(...probes.flat()),ints(probeSide,lobes)])
 const hash=createHash('sha256').update(data).update(fs.readFileSync('tools/light.cpp')).update(fs.readFileSync('tools/glossy.hpp')).digest('hex')
 if(!force&&fs.existsSync(key)&&fs.readFileSync(key,'utf8')===hash&&fs.existsSync(target)&&(!probes.length||fs.existsSync(dirPic)&&fs.existsSync(envPic)))continue
 let {stdout,status,error}=spawnSync('.work/light',[],{input:data,stdio:['pipe','pipe','inherit'],maxBuffer:W*H*9+probeSide**2*lobes*probes.length*3+8192})
 if(status!==0||stdout.length!==W*H*(probes.length?8:4)+probeSide**2*lobes*probes.length*3)throw error||Error('Baker failed '+status)
 if(process.env.RAW) {
  fs.mkdirSync('.work/linear',{recursive:true})
  for(const [suffix,start] of [['',0],...probes.length?[['-d',W*H*4]]:[]]){
   await sharp(stdout.subarray(start,start+W*H*4),{raw:{width:W,height:H,channels:4}}).webp({lossless:true,effort:2}).toFile('.work/linear/'+id+suffix+'.webp')
  }
 }
 if(probes.length){
  await sharp(stdout.subarray(W*H*4,W*H*8),{raw:{width:W,height:H,channels:4}}).webp({quality:draft?81:92,alphaQuality:draft?53:72,effort:draft?2:4}).toFile(dirPic)
  await sharp(stdout.subarray(W*H*8),{raw:{width:probeSide*lobes,height:probeSide*probes.length,channels:3}}).webp({quality:draft?90:96,smartSubsample:true,effort:draft?2:5}).toFile(envPic)
 }
 await sharp(stdout.subarray(0,W*H*4),{raw:{width:W,height:H,channels:4}}).webp({quality:draft?89:95,alphaQuality:95,smartSubsample:true,effort:draft?2:5}).toFile(target)
 fs.writeFileSync(key,hash)
 console.log(target,fs.statSync(target).size,'bytes')
}
