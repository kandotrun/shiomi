import {channel56,xButton56,yButton56,slot56} from '../play/faders56.ts'
import {hotspot46,names46} from '../play/delay46.ts'
import {artwork} from '../core/edition.ts'
import {esc,ib,icon,pane,shotButton as btn,doc,page,choice} from './common.js'
import {coins,plaster,purseY,fareField,fareHeight,ticketX,pocketZ,dishZ} from '../play/fare.ts'
import {P} from '../place/type.ts'
import {PI,TAU,cos,sin,rand,round,max,min,clamp} from '../core/math.ts'
import {stamp,tapePart} from '../play/puzzles.js'
import {phoneId,roomName,roomLine} from '../story/places.js'
import {contactsFor,phoneList} from '../play/director.js'
import {chart} from '../audio/chart.js'
const lazyPaint=new Map()
export const tag=(id,style='')=>`<img class="${style}" src="${artwork('prints/'+id)}" alt="">`
export const ctl=(a,n,txt,cls='workctl',arg='',extra='')=>`<button class="${cls}" type="button" data-do="tool" data-command="${a}" data-index="${n}" data-arg="${arg}" ${extra}>${txt}</button>`
function wave(d){
 let r=rand(113),cols=[]
 for(let i=0;i<178;i++){
  let f=i/178*d.length,part=d.parts.find(v=>v[0]<=f&&v[1]>f)
  let amp=r(.05,.21),type=part?.[3]
  if(type==='click')amp=f-part[0]<=2?.94:.064
  if(type==='breath'||type==='tape')amp=r(.14,.82)*(.67+.33*cos(i*.72))
  if(type==='sea'||type==='wind')amp=r(.21,.58)
  if(type==='power')amp=sin(i*.69)*.236+.49
  if(!type)amp=.049
  cols.push(`M${3+i*4} ${50-amp*45}v${amp*90}`)
 }
 return `<svg class="wave" viewBox="0 0 720 100" preserveAspectRatio="none"><path stroke="currentColor" stroke-width="2.1" d="${cols.join(' ')}"/></svg>`
}
const foldShape=[
 'M40 21H200V145H40Z M40 83H200 M120 21V145',
 'M120 21L198 103V146H42V103Z M120 21V103 M42 103H198',
 'M28 132L120 31L212 132Z M48 109H192 M120 31V109',
 'M120 13L206 84L120 155L32 84Z M32 84H206 M120 13V155',
 'M12 69L66 86L120 26L174 86L228 69L184 134H54Z M12 69L120 102L228 69 M120 26V102 M54 134L120 102L184 134'
]
function foldFigure(n){
 return `<svg viewBox="0 0 240 168" class="fold"><path d="${foldShape[n]}" fill="#e3bb58" stroke="#956028" stroke-width="1.4"/><path d="M43 103L120 25L196 103" stroke-dasharray="3 6" opacity="${n?0:.7}" stroke="#684020" fill="none"/></svg>`
}
const buttonSet=(ops,cmd,names,v,select=false)=>ops.map((opt,i)=>ctl(cmd,i,opt,(v.includes(i)?'chosen':'')+' workctl',0,select?'aria-pressed="'+v.includes(i)+'"':'')).join('')
export function toolView(u){
 const {def:d,values:v}=u
 switch(d.type){
  case 'faders':return channel56.map((name,i)=>[2,1,0].map(to=>{
   const label=name+'　'+slot56(to)
   return ctl('route',i,'<i>'+label+'</i>','push56',to,'aria-label="'+label+'" aria-pressed="'+(v[i]===to)+'" style="left:'+xButton56(i)+'%;top:'+yButton56(to)+'%"')
  }).join('')).join('')
  case 'delay':return names46.map((name,index)=>{
   const [x,y]=hotspot46(index)
   return [-1,1].map(d=>{
    const side=d<0?'左':'右',label=name+'を'+side+'に回す　現在 '+v[index]*4+'ミリ秒'
    return ctl('turn',index,'<i>'+side+'</i>','knob46 '+(d<0?'ccw46':'cw46'),d,'aria-label="'+label+'" style="left:'+x+'%;top:'+y+'%"')
   }).join('')
  }).join('')
  case 'overdub':
  case 'eyelet':return ''
  case 'latch':{
   const current=v[0]?0:v[1]?2:1
   return [0,2].map(i=>ctl('key',i,'<small>'+d.keys[i]+'</small>'+d.options[i],'matchFish',0,'aria-pressed="'+(current===i)+'"')).join('')+
   '<output class="handAt">'+(v[2]?'向こうの手　　左':v[3]?'向こうの手　　右':'')+'</output>'
  }
  case 'fare':{
   const pay=v.reduce((a,b)=>a+b,0)
   return coins.map(i=>{
    const h=v[i]?fareHeight:.0137
    const scale=100*(purseY-fareHeight)/((purseY-h-.0014)*fareField)
    const x=50+ticketX(i)*scale,y=50+((v[i]?dishZ:pocketZ(i))-1)*scale
    const action=d.options[i]+(v[i]?'を手元に戻す':'を皿に置く')
    return ctl('key',i,'<small>'+d.keys[i]+'</small>'+(i===plaster?'<i>でんわ</i>':''),'tenYen',0,'aria-label="'+action+'" aria-pressed="'+!!v[i]+'" style="left:'+x+'%;top:'+y+'%"')
   }).join('')+'<output class="cashRead">切符代　'+pay*10+'円　　　手元　'+(7-pay)*10+'円</output>'
  }
  case 'nulling':{
   const tag=(k,x,y)=>ctl('key',k,'<b>'+d.keys[k]+'</b>'+esc(d.options[k]),'pinch',0,
    'aria-pressed="'+(k<3?v[0]===k:k===5?!!v[2]:false)+'" style="left:'+x+'%;top:'+y+'%"')
   return tag(0,19,14)+tag(1,37,14)+tag(2,55,14)+tag(5,77,14)
     +'<output class="needleRead">左　'+(v[0]===0||v[0]===2?'７':'―')+'　　　右　'+(v[0]<1?'―':v[1])+'　'+(v[2]?'逆相':'正相')+'</output>'
  }
  case 'children':
   return d.options.map((name,i)=>{
    let left=i<3,y=left?(1-i)*.145-.011:(4.5-i)*.111-.011
    let active=left&&v[3]===i,connected=left?v[i]+3:v.slice(0,3).indexOf(i-3)
    let other=left?v[i]>=0:connected>=0
    let title=name+(other?'、接続先は'+d.options[connected]:'')
    return ctl('key',i,'<b>'+d.keys[i]+'</b><em>'+esc(title)+'</em>','wirePick '+(left?'first':'last'),0,
     'aria-label="'+esc(title)+'" aria-pressed="'+(active||!left&&other)+'" style="top:'+(50-y*100/.807)+'%"')
   }).join('')
  case 'spy':{
   const plumb=(x,y)=>`<path d="M${x} ${y}h3m-1.5 -1.5v3"/>`
   let ticks='',edge=''
   for(let i=0;i<120;i++){
    const a=i*PI/60,c=cos(a),s=sin(a),r=i%5?320:309
    edge+='M'+(c*327)+' '+(s*327)+' L'+(c*r)+' '+(s*r)+' '
   }
   for(let i=-8;i<=8;i++){
    if(!i)continue
    const n=i%4?4:9
    ticks+='M'+27*i+' '+(-n)+'v'+2*n+'M'+(-n)+' '+27*i+'h'+2*n
   }
   const field=`<svg viewBox="-350 -350 700 700" aria-hidden="true">
     <g fill="none" stroke="currentColor"><circle r="330" stroke-width="1.7"/><circle r="303" stroke-width=".82"/>
      <path d="${edge}" stroke-width="2.21"/>
      <path d="M-303 0h282m42 0h282M0 -303v282m0 42v282 ${ticks}" stroke-width="1.22"/>
      <circle r="16.64" stroke-width="1.33"/>
      ${plumb(-1.5,0)}
      <path d="M-6 -298L0 -306L6 -298M-6 298L0 306L6 298" stroke-width="2.37"/>
     </g></svg>`
   return '<div class="ocular90">'+field+'</div><div class="annulus90">'+
    d.options.slice(0,4).map((name,i)=>ctl('key',i,'<span>'+d.keys[i]+'</span>'+['左','右','上','下'][i],'dial90 knob90-'+i,0,'aria-label="'+name+'へ回す"')).join('')+
    '<output class="northing90">横　'+v[0]+'　 縦　'+v[1]+'</output>'+
    '<div class="cord90">'+(v[2]?'保留中':'切　断')+'</div></div>'
  }
  case 'carbon':return d.options.slice(0,6).map((opt,i)=>ctl('key',i,'<b>'+d.keys[i]+'</b>','reportRow',0,'aria-label="'+opt+'" aria-pressed="'+!!(v[2]&(1<<i))+'" style="top:'+(54.23+(i-2.5)*7.716)+'%"')).join('')
  case 'wrist':
   return d.options.map((opt,i)=>{
    const id=v.slice(0,4).indexOf(i),name=['波多野真白','水島先生','高瀬春子','夜間外来の子'][id]
    return ctl('key',i,'<b>'+d.keys[i]+'</b>','bandKey',0,'aria-label="'+opt+'、'+name+'、'+(v[id+4]%2?'裏':'表')+'" style="top:'+(54+(i-1.5)*14.32)+'%" aria-pressed="'+(id===v[8])+'"')
   }).join('')
  case 'bearing':
   return '<div class="sightTheBuoy">'+d.options.slice(0,4).map((name,i)=>ctl('key',i,(i%2?'':'← ')+d.keys[i]+(i%2?' →':''),'nail',0,'aria-label="'+name+'"')).join('')+'</div>'
  case 'chart':
   return '<div class="chartFeed">'+d.options.slice(0,4).map((name,i)=>ctl('key',i,d.keys[i]+(i%2?' ↓':' ↑'),'nail',0,'aria-label="'+name+'"')).join('')+'</div>'
  case 'stamp':
   return d.options.slice(0,3).map((name,i)=>ctl('key',i,'<span>'+d.keys[i]+'</span>','inkTip',0,'aria-pressed="'+(v[0]===i)+'" aria-label="'+name+'のはんこ" style="left:'+(50+(i-1)*23.22)+'%"')).join('')+
   '<div class="inkNames"><span>すずの見本</span><span>試し紙</span></div><div class="tipButtons">'+ctl('key',3,'Ａ　左へ','nail')+ctl('key',4,'Ｄ　右へ','nail')+'</div>'
  case 'phase':
   return d.options.slice(0,2).map((name,i)=>ctl('key',i,'<span>'+d.keys[i]+'</span><em>'+name+'</em>','traceKey',0,'aria-pressed="'+(v[0]===i)+'" aria-label="'+name+'の録音を聴く" style="left:'+(50+(i-.5)*28.18)+'%"')).join('')+
    '<div class="shiftKeys">'+ctl('key',3,'Ａ　左へ','nail')+'<span>目盛り　'+(v[1]===0?'０':v[1]>0?'＋'+v[1]:'−'+(-v[1]))+'</span>'+ctl('key',4,'Ｄ　右へ','nail')+'</div>'
  case 'pond':
   return '<div class="castLine">'+['Ａ　左','Ｄ　右','Ｗ　奥','Ｓ　手前','Ｆ　釣る'].map((s,i)=>ctl('key',i,s,'nail')).join('')+'</div>'
  case 'enlarge':{
   const strip=d.options.map((label,i)=>ctl('key',i,'<b>'+d.keys[i]+'</b>','frameKey',0,'style="left:'+(50+17.81*(i-1.5))+'%" aria-pressed="'+(v[0]===i)+'" aria-label="ネガ '+(i+1)+'番"')).join('')
   const wheel=['ピント','露光時間'].map((label,k)=>{
    const move=(i,n)=>ctl('key',i,d.keys[i]+'　'+(n?'＋':'−'),'nail',0,'aria-label="'+label+(n?'を増やす':'を減らす')+'"')
    return '<div class="photoDial" style="left:'+(50+(k-.5)*38.01)+'%">'+move(k*2+4,0)+'<span>'+label+'　'+v[k+1]+(k?' 秒':'')+'</span>'+move(k*2+5,1)+'</div>'
   }).join('')
   return strip+wheel
  }
  case 'balance':
   return d.options.map((label,i)=>{
    const place=v[i]===1?'陸':v[i]===-1?'海':'外す'
    return ctl('key',i,'<small>'+d.keys[i]+'</small><span>'+place+'</span>','ballast',0,'style="left:'+(50+(i-2)*16.02)+'%" aria-label="'+label+'　'+place+'"')
   }).join('')
  case 'frost':return ['左','右'].map((name,i)=>'<canvas width="384" height="384" aria-label="'+name+'のふた" data-cup="'+i+'" class="iceLid"></canvas>').join('')
  case 'knot':return d.labels.map((tag,i)=>{
   let where=v.indexOf(i)
   const text=d.options[i]+'番のつまみ'+(where>=0?'　'+(where+1)+'番目に引いた':'')
   return '<span aria-hidden="true" class="wireTag" style="left:'+(50+(i-2)*15.383)+'%">'+tag+'</span>'+
    ctl('key',i,'<small>'+d.keys[i]+'</small>'+(where<0?'':'<b>'+['①','②','③'][where]+'</b>'),'drawPin',0,'style="left:'+(50+(i-2)*16.82)+'%" aria-pressed="'+(where>=0)+'" aria-label="'+text+'"')
  }).join('')
  case 'trumpet':
  case 'manifold':{
   const ear=d.type==='trumpet'
   return d.options.map((label,i)=>{
    const selected=ear&&u.values[0]===i
    return ctl('key',i,'<span>'+d.keys[i]+'</span><b>'+(ear?label:v[i])+'</b>','spigot'+(selected?' on':''),0,'style="left:'+(50+(i-1)*(ear?30.39:27.891))+'%" aria-label="'+label+(ear?'の管を聴く':'の弁を回す　今は'+v[i])+'"'+(ear?' aria-pressed="'+selected+'"':''))
   }).join('')
  }
  case 'plates':
   return d.options.map((text,i)=>ctl('key',i,'<small>'+d.keys[i]+'</small><span>'+text+(v[i]?'　入水':'　帰着')+'</span>','plate',0,'style="left:'+(50+25.52*(i%3-1))+'%;top:'+(39.71+25.11*Math.floor(i/3))+'%" aria-label="'+text+(v[i]?'　入水':'　帰着')+'" aria-pressed="'+!!v[i]+'"')).join('')
  case 'splice':{
   let vals=chart[u.id],N=d.options.length
   let paths=vals.map((arr,i)=>'<path stroke-width=".82" d="'+arr.map((q,j)=>'M'+(j+.51)+' '+(30-q*.11)+'v'+(.22*q)).join(' ')+'" />').join('')
   let labels=d.options.map((v,i)=>ctl('key',i,'<b>'+v+'</b><small>'+(i+1)+'</small>','tapePoint'+(u.values.includes(i)?' marked':'')+(u.aim===i?' playing':''),0,'aria-pressed="'+(u.aim===i)+'" aria-label="'+v+'から聞く"')).join('')
   return '<div class="reels"><div class="greaseTape"><svg viewBox="0 0 '+N*96+' 60" preserveAspectRatio="none">'+paths+'</svg><i id="magnetic" style="left:'+u.aim*100/N+'%"></i><div class="timeKeys">'+labels+'</div></div></div>'
  }
  case 'ticket':return d.options.map((name,i)=>{
   let j=v.indexOf(i)
   return ctl('key',i,'<b>'+name+'</b><i>'+(j<0?'':['①','②','③'][j])+'</i>','ticketstop'+(j<0?'':' snipped'),0,'style="left:'+(50+(i-2)*14.56)+'%" aria-label="'+name+(j>=0?'　'+(j+1)+'番目に切った':'ではさみを入れる')+'"')
  }).join('')
  case 'horn':return d.options.map((name,i)=>ctl('key',i,'<b>'+name+'</b><i>'+d.keys[i]+'</i>','hornbutton',0,'style="left:'+(50+(i-.5)*31.2)+'%" aria-label="汽笛を'+name+'鳴らす"')).join('')+'<div class="airmarks" aria-live="polite">'+v.map(k=>'<i class="'+(k===1?'thick':'dot')+'"></i>').join('')+'</div>'
  case 'piano':return '<div class="keyboard">'+d.options.map((val,i)=>ctl('key',i,'<span>'+val+'</span><em>'+d.keys[i]+'</em>','whiteKey',0,'aria-label="'+(i===0?'低い':i===7?'高い':'')+val+'"')).join('')+
   '</div><div class="scorebook">'+d.target.map((_,j)=>'<span>'+(v.length>j?d.options[v[j]]+(v[j]===7?'˙':''):'―')+'</span>').join('')+'</div>'
  case 'patch':return [-1,1].map(side=>d.labels.map((label,i)=>{
   let src=side<0,select=src?u.pick===i:u.probe===i
   let text=src?label:d.right[i],q=src?(v[i]<0?'':d.right[v[i]]):(v.includes(i)?d.labels[v.indexOf(i)]:'')
   let left=50+side*24.271,top=50+(i-1.5)*14.243
   return ctl('jack',i,'<em>'+text+(q?'　↔　'+q:'')+'</em>','patchSpot '+(src?'src':'dst')+(select?' hot':''),side,'style="left:'+left+'%;top:'+top+'%" aria-label="'+text+(q?'　接続先 '+q:'　未接続')+'" aria-pressed="'+select+'"')
  }).join('')).join('')
  case 'meal':{
   return [0,1].map(i=>{
    let far=i===0,q=v[i+1],z=far?'窓ぎわ':'手前',red=far?v[0]:!v[0],seat=far?'far':'near'
    let label=(red?'赤いお椀':'青いふちのお茶碗')
    return '<div class="sitting '+seat+'"><span class="orientation">'+z+'</span>'+
     ctl('toggle',0,'<em>'+label+'　入れ替える</em>','hitDish',0,'aria-label="'+z+'の'+label+'を入れ替える"')+
     ctl('toggle',i+1,'<em>お箸　'+(q?'左手':'右手')+'用</em>','hitSticks',0,'aria-label="'+z+'のお箸　今は'+(q?'左手':'右手')+'用"')+'</div>'
   }).join('')
  }
  case 'case':
   return '<div class="cardGrip">'+ctl('flip',0,'<em>'+ (v[0]?'Ｂ面':'Ａ面')+'　裏返す</em>','hitCard',0,'aria-label="カセットを裏返す"')+'</div>'
  case 'tape':{
   return '<div class="scrub">'+
    '<div class="scanhead"><output id="clock">'+stamp(v[0])+'</output><div class="tapeMeter">'+wave(d)+'<i style="left:'+v[0]*100/d.length+'%" id="head"></i><input aria-label="再生位置" type="range" data-seek="1" min="0" max="'+d.length+'" step="1" value="'+v[0]+'"></div><small>'+stamp(d.length)+'</small></div>'+
    '<div class="spools">'+ctl('seek',v[0]-5,'−5 秒','stencil')+ctl('listen',0,icon('start')+' 試し聴き','stencil')+ctl('seek',v[0]+5,'＋5 秒','stencil')+'</div></div>'
  }
  case 'fold':{
   let n=0
   for(let i=0;i<v.length&&d.target[i]===v[i];i++)n++
   return `<div class="folding">${foldFigure(n)}<small>${v.length>n?'角がはみ出す。ひとつ戻そう。':'折り目　'+n+' / 4'}</small></div><div class="toolGrid">${buttonSet(d.options,'add',null,[])}${ctl('undo',0,'ひとつ戻す','ghost')}</div>`
  }
  case 'order':
   return `<div class="clippings">${v.map((k,i)=>ctl('swap',i,`<i>${i+1}</i>${esc(d.options[k])}`,'cutout '+(u.pick===i?'picked':''))).join('')}</div><p class="toolText">入れ替えたい二枚を順に選ぶ。</p>`
  case 'wheels':
   return `<div class="machine">${v.map((k,i)=>{
    let at=Array.isArray(d.options[i])?d.options[i]:d.options
    return `<div class="tumbler"><small>${d.labels?.[i]||i+1}</small>${ctl('roller',i,'＋','nudge',1)}<span>${at[k]}</span>${ctl('roller',i,'−','nudge',-1)}</div>`
   }).join('')}</div>`
  case 'select':
   return `<div class="toolGrid">${buttonSet(d.options,'select',null,v,true)}</div>`
  case 'sequence':
   return `<div class="seqValue">${d.target.map((_,i)=>'<span>'+(d.options[v[i]]||'·')+'</span>').join('')}</div><div class="toolGrid">${buttonSet(d.options,'add',null,[])}${ctl('undo',0,'ひとつ戻す','ghost')}</div>`
  default:return ''
 }
}
const underGlass=d=>['faders','delay','overdub','eyelet','latch','fare','nulling','children','spy','carbon','wrist','bearing','chart','stamp','phase','pond','enlarge','balance','frost','knot','trumpet','manifold','plates','splice','meal','case','tape','patch','piano','ticket','horn'].includes(d.type)
const pieces=(u)=>{
 let d=u.def
 if(d.type==='faders')return d.options.map((title,i)=>ctl('key',i,d.keys[i]+'　'+title,'stencil',0,'aria-label="'+title+'　現在 '+slot56(u.values[i])+'"')).join('')+ctl('undo',0,'戻す','stencil')
 if(d.type==='delay'){
   const labels=['入','送','戻','←','→','鳴らす']
   return d.options.map((name,i)=>ctl('key',i,'<b>'+d.keys[i]+'</b>'+labels[i],'stencil',0,'aria-label="'+name+'　'+d.keys[i]+'"'+(i<3?' aria-pressed="'+(u.values[3]===i)+'"':''))).join('')
 }
 if(d.type==='overdub'){
  const marks=['← 枠','枠 →','← 帯','帯 →','聴く']
  return d.options.map((opt,i)=>ctl('key',i,'<b>'+d.keys[i]+'</b>'+marks[i],'stencil','', 'aria-label="'+opt+'　'+d.keys[i]+'"')).join('')+ctl('undo',0,'戻す','stencil','','aria-label="ひとつ戻す"')
 }
 if(d.type==='eyelet')return d.options.map((a,i)=>ctl('key',i,d.keys[i]+'　'+a,'stencil')).join('')+ctl('undo',0,'ひとつ戻す','stencil')
 if(d.type==='latch')return ctl('undo',0,'ひとつ戻す','stencil')+ctl('key',1,'Ｓ　手を離す','stencil')
 if(d.type==='fare')return ctl('undo',0,'ひとつ戻す','stencil')+'<span>１〜７　十円玉を移す</span>'
 if(d.type==='nulling')return ctl('key',3,'Ａ　−','stencil')+'<span>右の音量　'+u.values[1]+' ／ 10</span>'+ctl('key',4,'＋　Ｄ','stencil')
 if(d.type==='children')return ctl('undo',0,'ひとつ戻す','stencil')+'<span>つないだ線　'+u.values.slice(0,3).filter(a=>a>=0).length+' ／ 3</span>'
 if(d.type==='spy')return ctl('key',4,'Ｆ　記録','stencil')+ctl('key',5,u.values[2]?'Ｑ　保留を切る':'Ｑ　線を戻す','stencil')+'<span>見張り簿　'+((u.values[3]&1)+(u.values[3]>>1&1)+(u.values[3]>>2&1))+' ／ 3</span>'
 if(d.type==='carbon')return ctl('key',6,'Ａ　上の行','stencil')+ctl('key',7,'Ｄ　下の行','stencil')+'<span>丸をつける　１ 〜 ６</span>'
 if(d.type==='wrist')return ctl('undo',0,'ひとつ戻す','stencil')+'<span>名札を取る　１ 〜 ４</span>'
 if(['chart','bearing'].includes(d.type))return ctl('undo',0,'ひとつ戻す','stencil')+d.options.slice(4).map((who,i)=>ctl('key',i+4,(i+1)+'　'+who,'nail',0,'aria-pressed="'+(u.values[2]===i)+'"')).join('')
 if(d.type==='stamp')return ctl('undo',0,'ひとつ戻す','stencil')+'<span>はんこを選ぶ　　１ 〜 ３</span>'
 if(d.type==='phase')return ctl('key',2,'３　帰宅の報告を聴く','stencil')+ctl('key',5,'Ｆ　聴き比べる','stencil')
 if(d.type==='pond')return ctl('undo',0,'一匹戻す','stencil')+'<span>釣った魚　'+u.values[2]+' ／ 3</span>'
 if(d.type==='enlarge')return ctl('undo',0,'ひとつ戻す','stencil')+'<span>ネガを選ぶ　　１ 〜 ４</span>'
 if(d.type==='balance')return ctl('undo',0,'ひとつ戻す','stencil')+'<span>錘を動かす　　１ 〜 ５</span>'
 if(d.type==='frost')return ctl('key',0,'Ａ　左をぬぐう','stencil')+ctl('key',1,'Ｄ　右をぬぐう','stencil')
 if(d.type==='knot')return ctl('undo',0,'ひとつ戻す','stencil')+'<span>つまみを引く　　１ 〜 ５</span>'
 if(d.type==='trumpet')return '<span>管に耳を当てる　　A　S　D</span>'
 if(d.type==='manifold')return ctl('undo',0,'ひとつ戻す','stencil')+'<span>弁を回す　　A　S　D</span>'
 if(d.type==='plates')return '<span>札を裏返す　　１ 〜 ６</span>'
 if(d.type==='splice')return ctl('hear',0,icon('start')+' もう一度聴く','stencil')+ctl('pin',0,d.options[u.aim]+'に'+(u.values.includes(u.aim)?'つけた印を消す':'印をつける'),'stencil')
 if(d.type==='ticket')return '<span>地名を選ぶ　　１ 〜 ５</span>'
 if(d.type==='horn')return ctl('music',0,icon('start')+' 無線を聞く','stencil')+ctl('undo',0,'ひとつ戻す','stencil')
 if(d.type==='piano')return ctl('music',0,icon('start')+' よびかけ','stencil')+ctl('undo',0,'ひとつ戻す','stencil')
 if(d.type==='patch')return '<span>線を外すときは、左の札を二度押す。</span>'
 if(d.type==='case')return ctl('flip',0,'裏返す','stencil')+ctl('look',0,u.values[1]?'正面に戻す':'爪を見る','stencil')
 if(d.type==='meal')return '<span>お椀を選んで席を替え、お箸を選んで向きを変える。</span>'
 return ''
}
function viewHeader(at,label,exit){
 return `<div class="loupeTitle"><div><div>${esc(at)}</div><h2>${esc(label)}</h2></div>${ib('abort',exit,'close')}</div>`
}
export function work(u){
 let {def:d}=u
 const real=underGlass(d)
 return `<article class="loupe ${real?'inhand':'onvelvet'} work-${d.type}">
  <div id="panel" class="tray">${toolView(u)}</div>
  <div class="holdMenu">${pieces(u)}</div>
  <aside class="sidepage">
   ${viewHeader(d.at,d.title,'いったん置く')}
   <div class="scroll workgrid">
    <div class="instruction">${esc(d.clue)}</div>
    <div class="whisper" id="reply" role="status">${esc(u.reply)}</div>
    <div class="relief">
     ${ctl('hint',0,icon('hint')+(u.helper===0?'手掛かり':u.helper===d.help.length?'閉じる':'詳しく見る'),'stencil')}
     ${ctl('reset',0,d.type==='ticket'?'新しい切符':'最初に戻す','stencil')}
    </div>
    ${u.helper?'<p class="assist">'+esc(d.help[u.helper-1])+'</p>':''}
   </div>
   <div class="submitbar">${ctl('submit',0,esc(d.button||'確かめる'),'vow')}</div>
  </aside>
 </article>`
}
export function dialPage(s,e,u){
 const known=e.op==='bookcall'?phoneList(s):contactsFor(s,e.to)
 const keys=[]
 for(let i=0;i<10;i++){
  let k=(i+1)%10,a=-.318-i*TAU/13.2
  keys.push(`<button class="rotor numberHot" style="left:${50+20.254*cos(a)}%;top:${50+20.254*sin(a)}%" data-do="digit" data-num="${k}" aria-label="${k}"><span>${k}</span></button>`)
 }
 return `<article class="loupe inhand work-dial">
  <div class="tray" id="dialrim">${keys.join('')}</div>
  <div class="holdMenu"><span>数字を押すか、穴に指をかけて右に回す。</span></div>
  <aside class="sidepage">
   ${viewHeader('汐見町　電話交換台',e.question||'呼び出す番号','受話器を置く')}
   <div class="scroll workgrid">
    <div class="linekey"><output id="digits">${u.numbers||'―'}</output>${btn('delDigit','一字消す','stencil')}</div>
    <div class="whisper" id="reply" role="status">${esc(u.reply||'キーボードの数字でもかけられる。')}</div>
    <div class="memoList">${known.length?'<h3>記録した番号</h3>':''}
    ${known.map(id=>btn('ring',`<span>${roomName(id)}</span><b>${roomLine(id)}</b>`,'inkPhone',`data-id="${id}"`)).join('')||'<p>まだ番号を控えていない。</p>'}</div>
    <div class="relief">${btn('openNotes','手帳を見る','stencil')}</div>
   </div>
   <div class="submitbar">${btn('transmit',icon('phone')+' 発信する','vow')}</div>
  </aside>
 </article>`
}

export function documentPage(e){
 return page(`<div class="scroll pageWrap">${doc(e)}</div><div class="paperFoot row">${btn('forward',e.revisit?'閉じる':'手帳に挟む '+icon('next'),'plain')}</div>`,'document')
}
export function takePage(e){
 if(e.id==='admit52'&&e.illustration){
  const label=e.text.split('\n').at(-1)
  return page(`<section class="choice pickup pass52 scroll"><div class="tag">椅子の裏　　きっぷ</div>
   <img draggable="false" src="${artwork('images/ticket52')}" alt="${esc(e.text)}">
   <p class="desc">${esc(label)}</p>${btn('forward','しまう','plain')}</section>`)
 }
 return page(`<section class="choice pickup scroll"><div class="tag">手元に残ったもの</div><h2>${esc(e.title)}</h2><p class="desc">${esc(e.text)}</p>${btn('forward','しまう','plain')}</section>`)
}
