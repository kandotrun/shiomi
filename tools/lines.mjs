import {casting} from './roles.mjs'
import {vocal} from '../src/story/language.js'
import {pulses} from '../src/story/pulses.js'
import fs from 'node:fs'
const names=['one','two','three','four','five','six','ending','performances','cases']
let list=[pulses]
for(let a of names)if(fs.existsSync('src/story/'+a+'.js'))list.push(await import('../src/story/'+a+'.js'))
fs.mkdirSync('.work/voice',{recursive:true})
fs.writeFileSync('.work/voice/roles.json',JSON.stringify(casting(list),null,1))
let all=vocal(list),batch=[]
fs.writeFileSync('.work/voice/all.json',JSON.stringify(all,null,1))
let group=all.sort((a,b)=>a[2].length-b[2].length).filter(([id])=>!fs.existsSync('.work/voice/eleven/'+id+'.wav'))
let size=Number(process.env.CAST||7)
for(let j=0;j<group.length;j+=size)batch.push({seed:42011+j*17+all.length,lines:group.slice(j,j+size)})
fs.writeFileSync('.work/voice/jobs.json',JSON.stringify(batch,null,2))
console.log(all.length,'lines,',group.length,'new')
