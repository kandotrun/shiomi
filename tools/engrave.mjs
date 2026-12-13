import {timing} from '../src/audio/timing.js'
import {movieWords,reels} from '../src/cinema/film.js'
import {mac,typefaces} from './mac.mjs'
import {execFileSync} from 'node:child_process'
import {existsSync as exists,mkdirSync,writeFileSync} from 'node:fs'
const id=process.argv[2]||'eye',film=reels[id],width=1440,height=1080,dir='.work/film/',path=dir+id+'-'+width+'/',dst=dir+id+'-captions/'
mkdirSync(dst,{recursive:true})
let lines=film.lines.map(([start,key,len],i)=>[start,start+(len??((timing[key]||1.77)+.22)),movieWords(id,start+.012,true,true),dst+i+'.png'])
if(lines.some(([,end,,file])=>!exists(file)||!end)||process.env.RESET){
 const {browser}=await mac()
 try{
  const p=await browser.newPage({viewport:{width,height},locale:'ja-JP'})
  await p.setContent('<!doctype html><html lang="ja"><style>#proof{font:400 32px "Hiragino Sans"}</style><span id="proof">お父さん、そっちから見える？</span></html>')
  const family=(await typefaces(p,['#proof']))['#proof']
  if(!family.some(x=>/Hiragino/.test(x[0])))throw Error('Hiragino unavailable')
  console.log(family)
  for(let [start,end,s,file] of lines){
   let png=await p.evaluate(async([s,width])=>{
    await document.fonts.ready
    const cv=document.createElement('canvas');cv.width=width;cv.height=140
    const c=cv.getContext('2d')
    c.font='400 32px "Hiragino Sans",sans-serif';c.textAlign='center';c.textBaseline='middle';c.letterSpacing='.64px'
    if(c.measureText(s).width>width*.86)throw Error('Long subtitle')
    c.fillStyle='#f5f5ed';c.lineWidth=2;c.lineJoin='round'
    c.strokeStyle='#0e110ec3';c.shadowColor='#000f';c.shadowBlur=9;c.shadowOffsetY=2
    c.strokeText(s,width*.5,70)
    c.shadowBlur=4;c.strokeStyle='#0e0d0e9a';c.strokeText(s,width*.5,70)
    c.shadowBlur=2;c.fillText(s,width*.5,70)
    return cv.toDataURL().split(',')[1]
   },[s,width])
   writeFileSync(file,Buffer.from(png,'base64'))
  }
 }finally{await browser.close()}
}
if(!process.env.LABELS){
 let frames=Math.round(24*film.duration)
 for(let j=0;j<frames;j++)if(!exists(path+String(j).padStart(5,0)+'.jpg'))throw Error('Missing frame '+j)
 let args=['-v','error','-y','-framerate','24','-i',path+'%05d.jpg','-i',dir+id+'.wav']
 let graph=['[0:v]scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p[base0]']
 lines.forEach(([start,end,text,path],i)=>{
  args.push('-i',path)
  graph.push(`[base${i}][${2+i}:v]overlay=0:904:enable='gte(t,${start})*lt(t,${end})'[base${i+1}]`)
 })
 args.push('-filter_complex',graph.join(';'),'-map','[base'+lines.length+']','-map','1:a:0','-t',String(film.duration),'-c:v','libx264','-preset','slower','-crf','16.5','-movflags','+faststart','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k','releases/shiomi-'+id+'.mp4')
 execFileSync('ffmpeg',args,{stdio:'inherit'})
}
