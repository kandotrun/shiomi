import {artwork} from '../core/edition.ts'
import {esc,ib,icon,shotButton as btn,displayTime} from './common.js'
import {side} from '../play/space.js'
import {currentJobs,objective} from '../play/director.js'
import {roomName,roomLine,numbers,places,titles} from '../story/places.js'
const tabs=[['now','覚え書き'],['docs','資料'],['bag','持ち物'],['contacts','電話帳'],['heard','会話']]
const snap=(url,caption='')=>`<figure class="mounted"><img alt="${esc(caption)}" src="${artwork('images/'+url)}" draggable="false"><figcaption>${esc(caption)}</figcaption></figure>`
const headline=(x,n='')=>`<header><h2>${esc(x)}</h2><span>${esc(n)}</span></header>`
const pencil=(cmd,label,extra='')=>btn(cmd,esc(label),'pencil',extra)
const ink=(text)=>`<p>${esc(text)}</p>`
export function notebook(s,tab='now',depth=0,index=0){
 let left='',right='',here=side(s)
 const title=titles[s.chapter-1],num=numbers[s.chapter-1],now='第'+num+'章'
 let foot='',step=8
 if(tab==='now'){
  let g=objective(s),other=currentJobs(s).filter(k=>k!==g)
  left=headline(title,now)
  let from=s.book.find(a=>a.illustration)
  left+=snap(from?.illustration||'album0',from?.title||'昭和六十二年、父と。')
  left+=`<div class="handnote">${roomName(here)}　${s.link?'⇄　'+roomName(here===s.room?s.link:s.room):''}</div>`
  right=headline('覚え書き','高瀬 澪')
  if(g){
   let target=(g.at.find(a=>a.startsWith(here+'.'))||g.at[0]).split('.')[0]
   right+='<h3>'+esc(g.goal)+'</h3>'+ink(g.advice[0])
   if(target!==here)right+='<div class="redink">→ '+roomName(target)+(s.contacts.includes(target)?'　〔'+roomLine(target)+'〕':'')+'</div>'
   if(other.length)right+=other.map(j=>'<div class="scribble">・'+esc(j.goal)+'</div>').join('')
   right+=`<div class="onpage">${pencil('guide',s.guidance?'案内を消す':'道を案内する')}${g.advice[1]?pencil('hint',depth?'畳む':'詳しい手掛かり'):''}</div>`
   if(depth)right+='<div class="redink">'+esc(g.advice[1])+'</div>'
  }else right+=ink('受話器の向こうに、誰かがいる。')
 }else{
  let list=tab==='docs'?s.book:tab==='bag'?s.items:tab==='heard'?s.log:s.known.map(id=>({id,title:roomName(id)}))
  let total=list.length,at=Math.min(index,Math.max(total-1,0)),n=Math.floor(at/step),lim=Math.max(Math.ceil(total/step),1),start=step*n
  const name=tabs.find(a=>a[0]===tab)[1]
  left=headline(name,(n+1)+' / '+lim)
  let page=list.slice(start,start+step)
  if(!total)left+=ink('まだ書き込みはない。')
  left+='<div class="listleaf">'+page.map((a,i)=>{
   let label=esc(a.title||((a.who||'物音')+'　'+a.text))
   return btn('leaf','<span>'+label+'</span>',at===start+i?'nib current':'nib','data-index="'+(start+i)+'"')
  }).join('')+'</div>'
  if(lim>1)left+='<div class="turns">'+(n>0?pencil('leaf','← 前','data-index="'+(start-step)+'"'):'<span></span>')+(n<lim-1?pencil('leaf','次 →','data-index="'+(start+step)+'"'):'')+'</div>'
  const a=list[at]
  if(a){
   if(tab==='heard'){
    right=headline(a.who||'物音','第'+numbers[a.chapter-1]+'章')+'<div class="quoted">'+ink(a.text)+'</div>'
    if(a.key)right+='<div class="onpage">'+pencil('speak','▷　声を聴く','data-index="'+at+'"')+'</div>'
   }else if(tab==='contacts'){
    right=headline(roomName(a.id))+`<div class="lineDigits">${roomLine(a.id)}</div>`+ink(places[a.id][2])
    if(a.id===here)right+='<span class="redink">現在地</span>'
    let calls=s.history.filter(h=>h.from===a.id||h.to===a.id).slice(0,4)
    if(calls.length)right+='<h3>通話記録</h3>'+calls.map(h=>'<div class="scribble">'+roomName(h.from)+' → '+roomName(h.to)+'</div>').join('')
   }else{
    right=headline(a.title,'第'+numbers[a.chapter-1]+'章')
    if(a.illustration)right+=snap(a.illustration,a.source)
    else if(a.source)right+='<p class="pSource">'+esc(a.source)+'</p>'
    right+=ink(a.text)
   }
  }
 }
 let flags=tabs.map(([v,label])=>btn('tab',label,'ribbon '+(v===tab?'on':''),'data-key="'+v+'" aria-pressed="'+(v===tab)+'"')).join('')
 return `<section class="full writing"><div class="deskBook"><div class="folioWrap">
  <div class="sheets"><article class="leaf scroll">${left}</article><article class="leaf scroll">${right}</article></div><nav aria-label="索引">${flags}</nav>
 </div><div class="belowBook"><span>${now}　${title}　　 ${displayTime(s.time)}</span>${btn('back','<kbd>Esc</kbd>　手帳を閉じる','')}</div></div></section>`
}
