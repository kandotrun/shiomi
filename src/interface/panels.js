import {isOffline} from '../core/edition.ts'
import {after,goodbye,album,roll} from './goodbye.js'
import {download} from './download.ts'
import {thaw} from './frost.js'
import {filmPage} from '../cinema/screen.js'
import {turnKnob} from '../graphics/closeup.js'
import * as views from './menu.js'
import * as slots from '../play/save.js'
import {firstState,objective,canAbort,abort,phoneList,canRecall,disconnectReason,afford} from '../play/director.js'
import {side} from '../play/space.js'
import {roomLine,roomName,longestLine} from '../story/places.js'
import {change,stamp} from '../play/puzzles.js'
import {work,dialPage} from './work.js'
import {$,ib,icon,esc,shotButton as btn,choice,popup} from './common.js'
import {showLine} from './hud.js'
export class Panels{
 get paused(){return this.pages.length>0}
 get blocked(){return this.cinema?.active||!this.s||this.paused||this.busy||this.modal||this.ended}
 get dial(){return !this.paused&&(this.current?.op==='dial'||this.current?.op==='bookcall')}
 get screen(){return this.pages[this.pages.length-1]||(!this.s?'main':null)}
 menu(name,init=true){
  if(this.busy||this.ended&&name==='pause')return
  this.input.reset();this.input.release()
  if(!this.paused&&this.s){
   this.audio.stopVoice()
   if(this.current?.op==='say')this.interrupted=!!this.current.key
  }
  if(name==='book'&&init){this.tab='now';this.depth=0;this.leaf=0}
  if(name==='help'&&init)this.touchHelp=this.input.touch
  this.pages.push(name);this.view()
 }
 view(){
  let s=this.s,o=this.options,what=this.screen
  let page=''
  switch(what){
   case 'reels':page=filmPage();break
   case 'more':page=views.more();break
   case 'lastPage':page=views.lastPage();break
   case 'main':page=views.title(o);break
   case 'pause':page=views.pause(s);break
   case 'new':page=views.introduction(slots.slot('auto')||slots.occupied('auto'));break
   case 'load':page=views.slotsPage(false,!!s);break
   case 'save':page=views.slotsPage(true,true);break
   case 'help':page=views.helpPage(this.touchHelp);break
   case 'prefs':page=views.optionsPage(o);break
   case 'book':page=views.notebook(s,this.tab,this.depth,this.leaf);break
   case 'credits':page=views.credits();break
   case 'download':page=views.downloadPage();break
   case 'ends':page=album();break
   case 'farewell':page=goodbye(s);break
   case 'reelEnd':page=after();break
   case 'overwrite':page=choice('記録を書き替える','ここにある手動の記録は消えます。',btn('back','やめる')+btn('write','上書きする','solid'));break
   case 'toscreen':page=choice('タイトルに戻る','今の場所から再開できます。',btn('back','まだ調べる')+btn('goTitle','戻る','solid'));break
   case 'confirmload':page=choice('記録から再開','今遊んでいるところから先は書き替わります。',btn('back','やめる')+btn('read','再開する','solid'));break
  }
  $('overlay').innerHTML=page
  $('action').inert=!!page
  $('hud').inert=!!page||!!this.modal
  $('caption').hidden=!!page
  if(this.paused)this.input.release()
  else this.input.capture()
  if(!this.cinema?.active){
   if(this.audio?.bed)this.audio.level(this.audio.bed,!page&&this.s?.player?.y!==undefined?.72:0,.08)
   if(!page&&this.audio?.paused&&!document.hidden)this.audio.pause(false)
  }
  if(!page&&this.interrupted){
   this.interrupted=false
   if(this.current?.op==='say'){this.duration=0;this.voice(this.current)}
  }
  this.lens.refresh=true
 }
 back(){
  if(this.busy)return
  if(this.screen==='reelEnd'){this.showRecord();return}
  if(this.screen==='farewell'){this.home();return}
  if(this.paused){
   if(this.screen==='book')this.audio.stopVoice()
   this.pages.pop();this.view();this.audio.play('folio',0,.44);return
  }
  if(!this.s||this.ended)return
  if(canAbort(this.s))this.cancel()
  else this.menu('pause')
 }
 tickEnd(dt){
  if(this.screen!=='reelEnd')return
  this.rolling+=dt
  if(!roll(this.s.ending,this.rolling))this.showRecord()
 }
 showRecord(){
  if(this.screen!=='reelEnd')return
  this.pages=['farewell'];this.view()
 }
 toggleBook(){
  if(this.screen==='book')this.back()
  else if(this.s&&!this.ended)this.menu('book')
 }
 setOption(el){
  let key=el.dataset.opt
  let v=el.type==='checkbox'?el.checked:el.type==='range'?Number(el.value):el.value
  this.options[key]=v
  let hint=document.querySelector('[data-val="'+key+'"]')
  if(hint)hint.textContent=Math.round(v*100)+'%'
  this.applySettings(true)
 }
 applySettings(persist=false){
  document.documentElement.style.setProperty('--caption',this.options.caption)
  document.body.classList.toggle('motionless',this.options.noMotion)
  if(persist)slots.saveOptions(this.options)
  this.audio.set(this.options)
  if(this.lens)this.lens.refresh=true
 }
 write(){
  const ok=slots.save(this.s,this.slotKey)
  popup(ok?'記録を残した。':'この端末には記録できません。')
  if(this.screen==='overwrite')this.pages.pop()
  this.view()
 }
 read(){
  try{let s=slots.load(this.slotKey);this.begin(s)}
  catch{popup('この記録を開けません。')}
 }
 pickImport(){
  const input=document.createElement('input')
  input.type='file'
  input.accept='.json,application/json'
  input.onchange=async()=>{
   const file=input.files?.[0]
   if(!file)return
   if(file.size>16*1024*1024){popup('ファイルが大きすぎます。');return}
   let text
   try{text=await file.text()}
   catch{popup('記録を読み込めませんでした。');return}
   const res=slots.importData(text)
   if(!res.ok){
    popup(res.reason==='empty'?'読み込める記録が見つかりませんでした。':'この記録ファイルは読み込めません。')
    return
   }
   popup(res.saved?'記録を読み込んだ。':'記録を読み込んだ（保存できないため画面を閉じるまで有効です）。',res.saved?2.713:4.4)
   if(this.screen==='more')this.pages=['load']
   this.view()
  }
  input.click()
 }
 action(name,data={},button){
  if(this.busy)return
  this.enableSound()
  let s=this.s,o=this.options
  switch(name){
   case 'screen':this.cinema.begin(data.key,true);break
   case 'reels':this.menu('reels');break
   case 'rollEnd':this.showRecord();break
   case 'short':window.open(location.protocol==='file:'||isOffline()?'https://shiomi.2-38.com/short/':'./short/','_blank','noopener');break
   case 'more':case 'new':case 'help':case 'load':case 'save':case 'pause':case 'prefs':case 'credits':case 'book':case 'download':case 'ends':this.menu(name);break
   case 'switchHelp':this.touchHelp=!this.touchHelp;this.view();break
   case 'getGame':void download(button);break
   case 'continue':this.slotKey='auto';this.read();break
   case 'title':if(s&&!this.ended)this.menu('toscreen');else this.home();break
   case 'goTitle':this.home();break
   case 'export':{
    const res=slots.exportData()
    if(res?.skipped?.length)popup('読み込めない記録は書き出しに含まれませんでした。',4.4)
    break
   }
   case 'import':this.pickImport();break
   case 'mute':o.mute=!o.mute;this.applySettings(true);this.view();break
   case 'full':{
    if(document.fullscreenElement){document.exitFullscreen?.();break}
    const el=document.documentElement
    try{
     const open=el.requestFullscreen||el.webkitRequestFullscreen
     if(open)open.call(el)?.catch(()=>popup('全画面に切り替えられません。'))
     else popup('ホーム画面に追加すると、ブラウザのバーを隠せます。',3.9)
    }catch{popup('全画面に切り替えられません。')}
    break
   }
   case 'slotLoad':this.slotKey=data.key;if(s&&!this.ended)this.menu('confirmload');else this.read();break
   case 'slotSave':this.slotKey=data.key;if(slots.slot(data.key)||slots.occupied(data.key))this.menu('overwrite');else this.write();break
   case 'write':this.write();break
   case 'read':this.read();break
   case 'begin':this.begin(firstState(),true);break
   case 'back':case 'resume':this.back();break
   case 'leaf':this.leaf=Number(data.index);this.audio.play('paper',0,.32);this.view();break
   case 'tab':this.leaf=0;this.tab=data.key;this.audio.play('folio',0,.39);this.view();break
   case 'speak':{let which=s.log[Number(data.index)];this.audio.speak(which.key,which.filter);break}
   case 'hint':this.depth=1-this.depth;this.view();break
   case 'guide':{
    if(!s||!objective(s))return
    s.guidance=s.guidance?null:objective(s).id
    if(this.paused){this.pages=[];this.view()}
    popup(s.guidance?'案内を始めた。光る輪を追って。':'案内を消した。')
    break
   }
   case 'hand':this.activate();break
   case 'lamp':if(s?.flags.adult){s.lamp=!s.lamp;this.audio.play('switch')}break
   case 'run':this.input.run=!this.input.run;break
   case 'hook':this.hook();break
   case 'openNotes':this.menu('book');this.tab='docs';this.view();break
   case 'forward':this.activate();break
   case 'answer':this.audio.play('click');this.advance({index:Number(data.index)});break
   case 'tool':this.toolAction(data.command,Number(data.index),Number(data.arg));break
   case 'abort':this.cancel();break
   case 'digit':case 'delDigit':case 'ring':case 'transmit':this.dialAction(name,data);break
   default:this.extraAction?.(name,data)
  }
 }
 cancel(){
  if(!abort(this.s))return
  this.modal=false;this.current=null;this.tool=null
  $('action').className='';this.lens.scope=null;this.lens.refresh=true
  $('action').replaceChildren();$('hud').inert=false
  this.audio.stopVoice();this.audio.play('paper',0,.69)
  this.updateQueue()
 }
 toolAction(cmd,index,arg,direct=false){
  let u=this.tool
  if(this.current?.op!=='puzzle'||!u||this.paused)return
  u.tween??=u.values.slice()
  let result=change(u,cmd,index,arg)
  if(cmd==='reset')this.audio.stopVoice()
  if(result?.monitor)this.audio.monitorDeck(result.monitor,result.seek)
  if(result?.voice)this.audio.speak(result.voice,'call',result.pan||0)
  if(result?.sample)this.audio.slice(result.sample,result.offset,result.len)
  this.lens.onStand=true;this.lens.refresh=true
  this.audio.play(result?.sound||(result?.win?'ok':result?.wrong?'error':u.def.fx||'click'),result?.pan||0,direct?.12:.714)
  if(result?.win){this.advance(result);return}
  if(direct){
   $('reply').textContent=u.reply
   if($('clock'))$('clock').textContent=stamp(u.values[0])
   if($('head'))$('head').style.left=u.values[0]*100/u.def.length+'%'
   let k=$('panel')
   for(let b of k.querySelectorAll('[data-command="seek"]'))b.dataset.index=u.values[0]+(b.textContent.startsWith('＋')?5:-5)
   return
  }
  const prev=document.activeElement,anchor=prev?.dataset.command?Array.from($('action').querySelectorAll('button')).indexOf(prev):-1
  const scroll=$('action').querySelector('.workgrid')?.scrollTop||0
  $('action').innerHTML=work(u)
  thaw(u)
  const el=$('action').querySelector('.workgrid')
  if(el)el.scrollTop=scroll
  if(anchor>=0&&prev.matches(':focus-visible'))$('action').querySelectorAll('button')[anchor]?.focus({preventScroll:true})
  if(cmd==='hint'||result?.wrong)$('reply').closest('aside').scrollIntoView({block:'nearest'})
 }
 dialAction(cmd,data){
  if(!this.dial)return
  let u=this.tool,s=this.s,e=this.current
  u.reply=''
  let dest=e.to
  if(cmd==='ring'){u.numbers=roomLine(data.id);cmd='transmit'}
  if(cmd==='transmit'){
   let id=e.to&&roomLine(e.to)===u.numbers?e.to:phoneList(s).find(id=>roomLine(id)===u.numbers)
   if(id&&(!dest||dest===id)){
    this.audio.play('line');this.advance({to:id});return
   }
   this.audio.play('error')
   u.reply=id?'今は別の番号を調べている。':'この番号はつながらない。手帳の資料に手掛かりがあるかもしれない。'
   u.numbers=''
  }
  if(cmd==='digit'){
   if(u.numbers.length>=longestLine)u.numbers=''
   u.numbers+=data.num
   this.audio.play('dial')
   turnKnob(u,data.num,this.lens.t,this.options.noMotion)
   this.lens.refresh=true
  }
  if(cmd==='delDigit'){u.numbers=u.numbers.slice(0,-1);this.audio.play('click')}
  $('digits').textContent=u.numbers||'―'
  $('reply').textContent=u.reply||'番号を確かめて発信する。'
 }
 hook(){
  if(this.blocked)return
  if(this.current?.op==='trial')return this.trial?.kind==='rollers61'?undefined:this.stopTrial()
  if(this.current)return
  let s=this.s,where=side(s),why=s.link&&disconnectReason(s)
  if(why){popup(why);return}
  if(!this.interact(where,'@hook')&&s.flags.adult)popup('部屋の電話を調べて発信する。')
 }
}
