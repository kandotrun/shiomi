import {gain} from './mouselook.ts'
import {persistent,restore,SCHEMA} from './director.js'
const prefix='shiomi:deep:v'+SCHEMA+':'
const store=new Map()
export let fault=false
function read(key){
 try{return JSON.parse(localStorage.getItem(prefix+key)||'null')||store.get(key)}
 catch{return store.get(key)}
}
function write(key,value){
 store.set(key,value)
 try{localStorage.setItem(prefix+key,JSON.stringify(value));return true}
 catch{fault=true;return false}
}
export const options=()=>{
 const o=Object.assign({quality:'auto',geometry:'auto',cap:'native',performance:false,volume:.78,voices:1,score:.64,effects:.843,mute:false,speed:1,look:1,caption:1,light:1,assist:false,film:true,temporal:true,noMotion:matchMedia('(prefers-reduced-motion: reduce)').matches,showKeys:true,autorun:false,subtitles:true,invert:false,ring:true},read('options'))
 o.look=gain(o.look);return o
}
export const saveOptions=o=>write('options',o)
export const save=(s,key='auto')=>write(key,{...persistent(s),...(s.ending?{ending:s.ending}:{})})
export const slot=key=>read(key)
export const load=key=>restore(read(key).payload)
export const gallery=()=>{const a=read('endings');return Array.isArray(a)?a.filter(v=>v&&typeof v.id==='string'&&Number.isFinite(v.t)):[]}
export const chaptersMade=()=>Array.from({length:6},(_,i)=>i+1).filter(i=>read('chapter'+i))
export function remember(s,id){
 let book=gallery().filter(k=>k.id!==id)
 book.push({id,t:s.time,docs:s.book.length,hearts:s.survivors.slice(),at:Date.now(),outcomes:s.outcomes,flags:s.flags})
 write('endings',book)
}
export function exportData(){
 let snapshot={type:'shiomi-tide',v:SCHEMA}
 for(let k of ['auto','manual1','manual2','manual3','threshold59','endings','films',...chaptersMade().map(v=>'chapter'+v)])if(read(k))snapshot[k]=read(k)
 let a=document.createElement('a')
 let url=URL.createObjectURL(new Blob([JSON.stringify(snapshot)],{type:'application/json'}))
 a.download='shiomi-saves.json';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
export const unlocked=()=>read('films')||[]
export const unlock=id=>write('films',Array.from(new Set([...unlocked(),id])))
