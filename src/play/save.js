import {gain} from './mouselook.ts'
import {persistent,restore,SCHEMA} from './director.js'
import {places} from '../story/places.js'
const prefix='shiomi:deep:v'+SCHEMA+':'
const store=new Map()
export let fault=false
const SLOT_KEYS=['auto','manual1','manual2','manual3','threshold59','chapter1','chapter2','chapter3','chapter4','chapter5','chapter6']
const QUALITIES=new Set(['auto','ultra','high','normal','low'])
const GEOMETRIES=new Set(['auto','compact','fine','cinema','epic','archive'])
const CAPS=new Set(['native','60','30'])
const num=(v,fallback,lo,hi)=>typeof v==='number'&&Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):fallback
const bool=(v,fallback)=>typeof v==='boolean'?v:fallback
const pick=(v,set,fallback)=>typeof v==='string'&&set.has(v)?v:fallback
function defaultOptions(){
 return {
  quality:'auto',geometry:'auto',cap:'native',performance:false,
  volume:.78,voices:1,score:.64,effects:.843,mute:false,
  speed:1,look:1,caption:1,light:1,
  assist:false,film:true,temporal:true,
  noMotion:typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)').matches:false,
  showKeys:true,autorun:false,subtitles:true,invert:false,ring:true
 }
}
export function sanitizeOptions(raw){
 const d=defaultOptions()
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return d
 return {
  quality:pick(raw.quality,QUALITIES,d.quality),
  geometry:pick(raw.geometry,GEOMETRIES,d.geometry),
  cap:pick(raw.cap,CAPS,d.cap),
  performance:bool(raw.performance,d.performance),
  volume:num(raw.volume,d.volume,0,1),
  voices:num(raw.voices,d.voices,0,1),
  score:num(raw.score,d.score,0,1),
  effects:num(raw.effects,d.effects,0,1),
  mute:bool(raw.mute,d.mute),
  speed:num(raw.speed,d.speed,.7,2.3),
  look:gain(raw.look),
  caption:num(raw.caption,d.caption,.78,1.58),
  light:num(raw.light,d.light,.62,1.94),
  assist:bool(raw.assist,d.assist),
  film:bool(raw.film,d.film),
  temporal:bool(raw.temporal,d.temporal),
  noMotion:bool(raw.noMotion,d.noMotion),
  showKeys:bool(raw.showKeys,d.showKeys),
  autorun:bool(raw.autorun,d.autorun),
  subtitles:bool(raw.subtitles,d.subtitles),
  invert:bool(raw.invert,d.invert),
  ring:bool(raw.ring,d.ring)
 }
}
function validSlot(record){
 if(!record||typeof record!=='object'||Array.isArray(record))return null
 if(typeof record.payload!=='string'&&(!record.payload||typeof record.payload!=='object'||Array.isArray(record.payload)))return null
 let state
 try{state=restore(record.payload)}catch{return null}
 const chapter=Number.isInteger(record.chapter)&&record.chapter>=1&&record.chapter<=6?record.chapter:state.chapter
 const room=typeof record.room==='string'&&Object.prototype.hasOwnProperty.call(places,record.room)&&places[record.room]?record.room:state.room
 const play=typeof record.play==='number'&&Number.isFinite(record.play)&&record.play>=0?record.play:(typeof state.time==='number'&&Number.isFinite(state.time)&&state.time>=0?state.time:0)
 const at=typeof record.at==='number'&&Number.isFinite(record.at)?record.at:null
 const ending=typeof record.ending==='string'&&record.ending?record.ending:(typeof state.ending==='string'&&state.ending?state.ending:undefined)
 const payload=typeof record.payload==='string'?record.payload:JSON.stringify(record.payload)
 return {...record,chapter,room,play,at,payload,...(ending?{ending}:{})}
}
function read(key){
 try{
  const raw=typeof localStorage!=='undefined'?localStorage.getItem(prefix+key):null
  if(raw!==null)return JSON.parse(raw)
 }catch{}
 return store.get(key)
}
function write(key,value){
 store.set(key,value)
 try{
  if(typeof localStorage!=='undefined')localStorage.setItem(prefix+key,JSON.stringify(value))
  return true
 }catch{fault=true;return false}
}
export const options=()=>sanitizeOptions(read('options'))
export const saveOptions=o=>write('options',sanitizeOptions(o))
export const save=(s,key='auto')=>write(key,{...persistent(s),...(s.ending?{ending:s.ending}:{})})
export function occupied(key){
 if(store.has(key)){
  const v=store.get(key)
  if(v!==null&&v!==undefined)return true
 }
 try{
  const raw=typeof localStorage!=='undefined'?localStorage.getItem(prefix+key):null
  if(raw===null)return false
  try{return JSON.parse(raw)!==null}catch{return true}
 }catch{return false}
}
export const unreadableSlots=()=>SLOT_KEYS.filter(k=>occupied(k)&&!slot(k))
export const slot=key=>validSlot(read(key))
export const load=key=>{
 const rec=slot(key)
 if(!rec)throw Error('この記録は読み込めません。')
 return restore(rec.payload)
}
export const gallery=()=>{
 const a=read('endings')
 return Array.isArray(a)?a.filter(v=>v&&typeof v==='object'&&!Array.isArray(v)&&typeof v.id==='string'&&v.id&&Number.isFinite(v.t)).map(v=>v.t<0?{...v,t:0}:v):[]
}
export const chaptersMade=()=>Array.from({length:6},(_,i)=>i+1).filter(i=>slot('chapter'+i))
export function remember(s,id){
 let book=gallery().filter(k=>k.id!==id)
 book.push({id,t:s.time,docs:s.book.length,hearts:s.survivors.slice(),at:Date.now(),outcomes:s.outcomes,flags:s.flags})
 write('endings',book)
}
export function snapshotData(){
 let snapshot={type:'shiomi-tide',v:SCHEMA}
 for(let k of ['auto','manual1','manual2','manual3','threshold59',...chaptersMade().map(v=>'chapter'+v)]){
  const rec=slot(k)
  if(rec)snapshot[k]=rec
 }
 const ends=gallery()
 if(ends.length)snapshot.endings=ends
 const films=unlocked()
 if(films.length)snapshot.films=films
 return snapshot
}
export function exportData(){
 let snapshot=snapshotData()
 let skipped=unreadableSlots()
 let a=document.createElement('a')
 let url=URL.createObjectURL(new Blob([JSON.stringify(snapshot)],{type:'application/json'}))
 a.download='shiomi-saves.json';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
 return {snapshot,skipped}
}
export function importData(raw){
 let data
 try{data=typeof raw==='string'?JSON.parse(raw):raw}
 catch{return {ok:false,reason:'invalid'}}
 if(!data||typeof data!=='object'||Array.isArray(data)||data.type!=='shiomi-tide'||data.v!==SCHEMA){
  return {ok:false,reason:'format'}
 }
 const slotsToWrite=[]
 for(const k of SLOT_KEYS){
  if(data[k]===undefined)continue
  const rec=validSlot(data[k])
  if(!rec)return {ok:false,reason:'corrupt'}
  slotsToWrite.push([k,rec])
 }
 let endingsToWrite=null
 if(data.endings!==undefined){
  if(!Array.isArray(data.endings))return {ok:false,reason:'corrupt'}
  endingsToWrite=data.endings.filter(v=>v&&typeof v==='object'&&!Array.isArray(v)&&typeof v.id==='string'&&v.id&&Number.isFinite(v.t))
  if(endingsToWrite.length!==data.endings.length)return {ok:false,reason:'corrupt'}
  const byId=new Map()
  for(const e of endingsToWrite)byId.set(e.id,e.t<0?{...e,t:0}:e)
  endingsToWrite=Array.from(byId.values())
 }
 let filmsToWrite=null
 if(data.films!==undefined){
  if(!Array.isArray(data.films))return {ok:false,reason:'corrupt'}
  if(!data.films.every(v=>typeof v==='string'&&v))return {ok:false,reason:'corrupt'}
  filmsToWrite=Array.from(new Set(data.films))
 }
 if(!slotsToWrite.length&&!endingsToWrite?.length&&!filmsToWrite?.length){
  return {ok:false,reason:'empty'}
 }
 let saved=true
 for(const [k,rec] of slotsToWrite)if(!write(k,rec))saved=false
 if(endingsToWrite){
  const merged=[...gallery().filter(e=>!endingsToWrite.some(n=>n.id===e.id)),...endingsToWrite]
  if(!write('endings',merged))saved=false
 }
 if(filmsToWrite){
  const merged=Array.from(new Set([...unlocked(),...filmsToWrite]))
  if(!write('films',merged))saved=false
 }
 return {ok:true,saved,count:slotsToWrite.length,endings:endingsToWrite?.length||0,films:filmsToWrite?.length||0}
}
export const unlocked=()=>{
 const a=read('films')
 return Array.isArray(a)?Array.from(new Set(a.filter(v=>typeof v==='string'&&v))):[]
}
export const unlock=id=>typeof id==='string'&&id?write('films',Array.from(new Set([...unlocked(),id]))):false
export function resetStore(){store.clear();fault=false}
