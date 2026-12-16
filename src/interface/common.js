import {artwork} from '../core/edition.ts'
export const $=id=>document.getElementById(id)
export const esc=t=>String(t??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
export const displayTime=n=>{const s=Number.isFinite(n)&&n>0?Math.floor(n):0;return String(Math.floor(s/3600)).padStart(2,'0')+':'+String(Math.floor(s/60)%60).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
export const shotButton=(name,title,style='plain',extra='')=>`<button type="button" data-do="${name}" class="${style}" ${extra}>${title}</button>`
const glyphs={
 pause:'<path d="M7 5v14M17 5v14" stroke-width="2.8"/>',
 start:'<path d="M6 4v16l13-8z"/>',
 menu:'<path d="M3 6h18M7 12h14M3 18h18"/>',
 book:'<path d="M3 5q5-2 9 0 4-2 9 0v15q-5-2-9 0-4-2-9 0zM12 5v15M6 9h3M6 12h3M15 9h3M15 12h3"/>',
 close:'<path d="M5 5l14 14M5 19L19 5"/>',
 back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
 next:'<path d="M3 12h17m-6-6 6 6-6 6"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9q3 3 0 6m3-9q6 6 0 12"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6"/>',
 full:'<path d="M3 9V4h6M15 4h6v5M21 15v5h-6M9 20H3v-5"/>',
 phone:'<path d="M2 11q10-9 20 0v5l-5 1-2-5q-3-1-6 0l-2 5-5-1z"/>',
 lamp:'<path d="M5 3h14v4l-4 5v9H9v-9L5 7zM5 7h14m-7 7v2"/>',
 hint:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 116 0c0 2-3 2-3 5M12 17h.01"/>',
 hand:'<path d="M6 13V4a1.6 1.6 0 0 1 3 0v7-9a1.6 1.6 0 0 1 3 0v9-8a1.6 1.6 0 0 1 3 0v8-6a1.6 1.6 0 0 1 3 0v9l2-2c2-2 4 0 2 2l-5 7H9l-6-7c-1-2 0-4 3-1z"/>',
 track:'<path d="M2 12h4l2-6 4 13 3-9 2 4 2-2h3"/>',
 run:'<circle cx="15" cy="4" r="1.8"/><path d="M6 11l3-4 4 2 3 3h5M13 9l-3 5 5 3-1 5m-4-8-3 4H2"/>',
 eye:'<path d="M2 12q10-13 20 0-10 13-20 0z"/><circle cx="12" cy="12" r="3"/>',
 down:'<path d="M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5"/>',
 rewind:'<path d="M12 6L3 12l9 6zm9 0-9 6 9 6z"/>',
 save:'<path d="M4 3h13l4 4v14H4zM8 3v7h8V3m-9 18v-7h11v7"/>',
 marker:'<path d="M12 22s7-9 7-13a7 7 0 10-14 0c0 4 7 13 7 13z"/><circle cx="12" cy="9" r="2"/>',
 }
export const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+(glyphs[id]||'')+'</svg>'
export const ib=(action,label,symbol=action,extra='')=>shotButton(action,icon(symbol),'icon '+extra,`aria-label="${label}" title="${label}"`)
export function doc(item,review=false){
 let art=item.illustration?`<img src="${artwork('images/'+item.illustration)}" alt="${esc(item.title)}" class="snapshot" draggable="false">`:''
 return `<article class="evidence ${item.style||'memo'}"><span class="source">${esc(item.source)}</span><h2>${esc(item.title)}</h2>${art}<p>${esc(item.text)}</p><i class="pin"></i></article>`
}
export function page(content,cl=''){
 return `<div class="overlay dim ${cl}">${content}</div>`
}
export const pane=(head,main,foot='',cls='',back='back')=>page(`<section class="window ${cls}"><div class="bar spread"><h2>${head}</h2>${ib(back,'戻る','close')}</div><div class="scroll">${main}</div>${foot}</section>`)
export const choice=(title,body,actions)=>page(`<section class="choice scroll"><h2>${title}</h2><p class="desc">${body}</p><div class="answers">${actions}</div></section>`)
export function popup(message,seconds=2.713){
 let host=$('toast')
 host.innerHTML='<div class="notice">'+esc(message)+'</div>'
 clearTimeout(popup.handle)
 popup.handle=setTimeout(()=>{host.replaceChildren()},seconds*1000)
}
export function showFatal(e,detail=''){
 console.error(e)
 let host=$('loading')
 host.hidden=false;host.className='error'
 host.innerHTML=`<h2>回線が途切れました</h2><div>${esc(detail||e?.message||String(e))}</div>${shotButton('reload','もう一度読み込む','solid')}`
 host.querySelector('button').onclick=()=>location.reload()
}
