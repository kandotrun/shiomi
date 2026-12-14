import {artwork} from '../core/edition.ts'
import {endings,outcome,rolling} from '../story/remains.ts'
import * as slots from '../play/save.js'
import {esc,shotButton as button,displayTime} from './common.js'
const print=e=>'<img draggable="false" alt="'+esc(e.detail)+'" src="'+artwork('images/'+e.print)+'">'
const spare=()=>slots.slot('threshold59')?button('slotLoad','戸を開ける前に戻る','reel','data-key="threshold59"'):''
export function after(){
 return '<section class="full theatre60"><div id="credit60" aria-live="polite"></div><nav class="reelList">'+button('rollEnd','<kbd>Esc</kbd> 結末の記録へ','reel')+'</nav></section>'
}
export function roll(id,t){
 const r=rolling(id,t),node=document.getElementById('credit60')
 if(!node||!r)return false
 if(node.dataset.frame!==String(r.index)){
  const {title,entries,note}=r.card
  node.dataset.frame=String(r.index)
  node.innerHTML='<h2>'+esc(title)+'</h2>'+(entries?'<dl>'+entries.map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl>':'')+(note?'<p>'+esc(note)+'</p>':'')
 }
 node.style.opacity=String(r.opacity)
 return true
}
export function goodbye(s){
 const e=outcome(s.ending)
 const title=button('goTitle','タイトルに戻る','reel chosen')
 const see=button('ends','結末の記録','reel')
 const fault=slots.fault?'<p role="status" class="endFault">保存できなかったため、画面を閉じる前に記録を書き出してください。'+button('export','書き出す')+'</p>':''
 return '<section class="full farewell60"><article><p class="farewellPlace">'+esc(e.detail)+'</p><h2>'+esc(e.title)+'</h2><p class="endClock">'+displayTime(s.time)+'</p><nav class="reelList">'+title+see+spare()+button('reels','映像記録','reel')+'</nav>'+fault+'</article><figure>'+print(e)+'<figcaption>'+esc(e.caption)+'</figcaption></figure></section>'
}
export function album(){
 const seen=slots.gallery()
 const which=id=>seen.find(v=>v.id===id)
 let first=true
 const prints=endings.map(e=>{
  const record=which(e.id)
  if(!record)return '<li class="absent60" aria-label="未発見の結末"><i></i></li>'
  const c=first?' chosen':''
  first=false
  return '<li>'+button('screen',print(e)+'<b>'+esc(e.title)+'</b><span>'+displayTime(record.t)+'</span>','reel'+c,'data-key="'+e.id+'" aria-label="映像を再生　'+esc(e.title)+'"')+'</li>'
 }).join('')
 return '<section class="full collection60 scroll"><div class="reelList"><h2>結末の記録</h2><ul>'+prints+'</ul><p>写真を選ぶと、最後の映像をもう一度見られます。</p><nav>'+button('back','戻る','reel'+(first?' chosen':''))+spare()+button('credits','制作記録','reel')+'</nav></div></section>'
}
