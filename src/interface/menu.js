import {isOffline} from '../core/edition.ts'
import {limits,gain} from '../play/mouselook.ts'
import {$,esc,ib,icon,shotButton as btn,doc,page,pane,choice,displayTime,popup} from './common.js'
import * as slots from '../play/save.js'
import {side,layout} from '../play/space.js'
import {currentJobs,objective,afford} from '../play/director.js'
import {titles,numbers,roomName,roomLine,places,phoneId} from '../story/places.js'
export function title(options){
 let cont=slots.slot('auto'),ends=slots.gallery().length
 let list=[...(cont?[['continue',cont.ending?'結末をひらく':'つづきから']]:[]),['new','はじめから'],...(cont||ends||slots.slot('manual1')||slots.slot('manual2')||slots.slot('manual3')||slots.slot('threshold59')||slots.chaptersMade().length?[['load','ロード']]:[]),['prefs','設定'],['more','その他']]
 return '<section class="cover full"><h1 class="inscription" aria-label="水底の声"><span>水</span><span>底</span><span>の</span><span>声</span></h1><nav class="reelList" aria-label="タイトルメニュー">'+list.map(([k,v],i)=>btn(k,v,'reel'+(!i?' chosen':''))).join('')+'</nav></section>'
}
export function more(){
 let opt=slots.gallery().length?[['ends','結末の記録']]:[]
 if(slots.unlocked().length)opt.push(['reels','映像記録'])
 return pauseMenu('その他',[['help','操作方法'],...opt,['import','記録を読み込む'],['credits','制作記録'],['full','全画面'],...(location.protocol==='file:'||isOffline()?[]:[['download','ダウンロード']]),['short','旧短編を遊ぶ'],['back','戻る']])
}
export function pauseMenu(name,items,location='',desc=''){
 let list=items.map(([k,v,w],i)=>btn(k,v+(w?'<small>'+w+'</small>':''),'reel'+(!i?' chosen':''))).join('')
 return '<section class="intermission full"><nav class="pauseList reelList scroll"><h2>'+name+'</h2>'+list+'</nav>'+(location?'<div class="breaking">'+location+'<p>'+esc(desc)+'</p></div>':'')+'</section>'
}
export function pause(s){
 return pauseMenu('一時停止',[['resume','ゲームに戻る','Esc'],['book','手帳','N'],['save','セーブ'],['load','ロード'],...(slots.unlocked().length?[["reels","映像記録"]]:[]),['prefs','設定'],['help','操作方法'],['full','全画面'],['title','タイトルへ']],'第'+numbers[s.chapter-1]+'章　'+titles[s.chapter-1]+'<small>'+roomName(side(s))+'　　 '+displayTime(s.time)+'</small>',slots.fault?'この端末では記録を保存できません。':objective(s)?.goal||'')
}
export function optionsPage(o){
 const vol=(key,label,low=0,high=1,step=.02)=>{
  let v=o[key]
  return `<label><span>${label}　<small style="display:inline" data-val="${key}">${Math.round(v*100)}%</small></span><input type="range" data-opt="${key}" min="${low}" max="${high}" step="${step}" value="${v}"></label>`
 }
 const yes=(key,label,desc='')=>`<label><span>${label}<small>${desc}</small></span><input type="checkbox" data-opt="${key}" ${o[key]?'checked':''}></label>`
 const select=(key,label,entries)=>`<label><span>${label}</span><select data-opt="${key}">${entries.map(([value,text])=>`<option value="${value}" ${o[key]===value?'selected':''}>${text}</option>`).join('')}</select></label>`
 return pane('設定',`<div class="settings">
 <label class="mouseGain"><span>マウス感度　<output data-val="look" for="gain">${Math.round(gain(o.look)*100)}%</output><small>プレイ中も「,」で下げ、「.」で上げる。0 で 100% に戻す。</small></span>
 <input id="gain" aria-label="マウス感度" type="range" data-opt="look" min="${limits.low}" max="${limits.high}" step="${limits.step}" value="${gain(o.look)}"></label>
 ${yes('invert','上下の視点を反転')}
 ${select('quality','画質',[['auto','自動'],['ultra','最高画質'],['high','高画質'],['normal','標準'],['low','軽量']])}
 ${select('geometry','形状の細かさ<small>渡船場全体の面数の目安。最高画質なら自動で約3,000万面。</small>',[['auto','自動'],['compact','標準　約170万面'],['fine','高精細　約600万面'],['cinema','超高精細　約2,000万面'],['epic','最高　約3,000万面'],['archive','実験　約1億面']])}
 ${select('cap','フレームレートの上限',[['native','制限なし'],['60','60 fps'],['30','30 fps']])}
 ${yes('performance','描画情報を表示','フレームレートと、描画する範囲に含まれる地形や建物の面数を表示。')}
 ${yes('temporal','輪郭のちらつきを抑える','高画質・最高画質で有効。動くものに残像が気になるときはオフ。')}
 ${vol('light','明るさ',.62,1.94)}
 ${yes('autorun','いつも走る','Shift を押している間だけ歩く')}
 ${yes('noMotion','画面の揺れを抑える','歩く揺れや急な視点移動を減らす')}
 ${yes('assist','探索を優先する','追跡の危険を減らし、水位の変化をゆるやかにする。結末の条件は同じ。')}
 ${yes('showKeys','操作案内を表示')}
 ${yes('subtitles','声の字幕を表示','重要な手掛かりと効果音の字幕は常に表示する')}
 ${vol('caption','字幕の大きさ',.78,1.58)}
 ${vol('speed','字幕を読む時間',.7,2.3)}
 ${yes('mute','すべての音を消す')}
 ${vol('volume','全体の音量')+vol('voices','台詞')+vol('effects','物音')+vol('score','音楽')}
 </div>`,`<div class="spread"><small>変更はすぐに反映されます。</small>${btn('back','戻る')}</div>`,'menuWindow')
}
export function helpPage(){
 let keys=[
 ['W A S D','歩く。Shift を押しながら走る。'],['Space','跳ぶ。縁や手すりの前では乗り越える。押し続けると空中で縁をつかむ。'],['C ／ Ctrl','かがむ。走りながら押すとスライディング。'],['マウス','動かすだけで見回せる。矢印キーでも操作できる。'],[' ,　.　0','マウス感度を下げる、上げる、100% に戻す。設定でも調整できる。'],['E ／ 左クリック','調べる。会話を進める。操作盤は直接クリックする。'],['Q ／ 右クリック','電話を切る。切った後は、同じ場所にかけ直す。'],['F ／ N','懐中電灯を使う。手帳を開く。'],['H ／ Esc','案内を切り替える。一時停止する。'],['映像の再生中','Esc で一時停止。Space を長押しすると映像を飛ばせる。']
 ]
 return pane('操作方法','<div>'+keys.map(([k,v])=>'<div class="kv"><em>'+k+'</em><span>'+v+'</span></div>').join('')+'</div><p class="desc">受話器を上げている間は、扉の向こうへ渡れる。切ると、今いる側に残る。初めてかける番号は、部屋の電話で回す。</p>',btn('back','戻る','plain'),'menuWindow')
}
export function introduction(cont){
 if(cont)return choice('はじめから','自動セーブを上書きして、最初から始めますか。',btn('back','やめる')+btn('begin','開始する'))
 return '<section class="warningSlate full"><div>音のする方に、耳を澄ませてください。</div><p>全六章。進み具合は、このブラウザに自動で記録されます。<br>暗い場所で追われたり、突然大きな音が鳴ったりします。<br>マウスを動かすと視点が変わります。<br>Esc で一時停止し、設定からマウス感度を調整できます。</p><nav class="reelList">'+btn('begin','始める','reel chosen')+btn('back','戻る','reel')+'</nav></section>'
}
export function slotsPage(save,inside){
 let list=save?['manual1','manual2','manual3']:['auto','manual1','manual2','manual3']
 let cells=list.map(key=>{
  let value=slots.slot(key)
  let exists=!value&&slots.occupied(key)
  let title=key==='auto'?'自動の記録':'記録　0'+key.slice(-1)
  let date=value&&Number.isFinite(value.at)?'　'+new Date(value.at).toLocaleString('ja-JP'):''
  let label=value?`<strong>第${numbers[value.chapter-1]||''}章　${titles[value.chapter-1]||''}</strong><span>${roomName(value.room)}</span><small>${displayTime(value.play)}${date}</small>`:exists?'<strong>読み込めない記録</strong>':'<strong>空き</strong>'
  return btn(save?'slotSave':'slotLoad','<div class="tag">'+title+'</div>'+label,'slot',`data-key="${key}" ${!save&&!value?'disabled':''}`)
 })
 let ch=slots.chaptersMade()
 let area=`<div class="slots">${cells.join('')}</div>`
 if(!save&&slots.slot('threshold59'))area+=`<div class="menuList">${btn('slotLoad','玄関の戸を開ける前から<span>第六章</span>','','data-key="threshold59"')}</div>`
 if(!save&&ch.length)area+=`<div class="tag" style="margin:1.39em 0 .8em">章の冒頭から</div><div class="menuList">${ch.map(i=>btn('slotLoad','第'+numbers[i-1]+'章　'+titles[i-1]+'<span>再開</span>','',`data-key="chapter${i}"`)).join('')}</div>`
 return pane(save?'記録を残す':'記録を開く',area,`<div class="spread">${!save?`<div class="row">${btn('export','記録を書き出す','ghost')}${btn('import','記録を読み込む','ghost')}</div>`:'<small>手動で記録した箇所は自動保存で上書きされません。</small>'}${btn('back','戻る')}</div>`)
}
export {notebook} from './diary.js'
export function credits(){
 return pane('制作記録',`<div class="bookItem"><h3>水底の声　THE LINE BELOW</h3><p>原案・制作　汐見海底放送局\nこの作品はフィクションです。人物、団体、場所、事故はすべて架空です。</p></div>
 <div class="bookItem"><h3>声と音楽</h3><p>台詞は ElevenLabs の Eleven v4 で合成しました。\n\n高瀬修一　Ishibashi\n高瀬澪　もりおき\n六歳の澪　Yui\n\n東の声には、提供者の了承を得た音声モデルを使いました。\n\n音楽　「夕飯の支度」「水深四十六メートル」「帰りの船」「呼出信号」「防波堤」\n音楽と物音は、この作品のために音を合成して制作しました。</p></div>
 <div class="bookItem"><h3>映像</h3><p>空間、人物、家具、電話、小道具は本作専用の3Dモデルです。照明計算に Intel Embree、描画に WebGL 2 を使用。家族写真などの一部には生成AIを使用しました。\n\n素材　<a href="https://ambientcg.com/" rel="noreferrer" target="_blank">ambientCG</a>  CC0 1.0\n文字　ヒラギノ明朝・角ゴ（搭載端末のみ）／ Noto Serif CJK JP / Noto Sans CJK JP / Klee One / Yomogi　<a href="./assets/fonts/NOTICE.txt" target="_blank" rel="noopener">ライセンス</a>\n<a href="./credits.txt" target="_blank" rel="noopener">制作素材とライセンス一覧</a></p></div>`,btn('back','戻る','plain'),'menuWindow')
}
export function downloadPage(){
 return pane('保存版',`<p class="desc">本編をパソコンに保存して、オフラインで遊べます。\n\n通信量が大きいので、安定した回線での保存をおすすめします。ZIPをすべて解凍し、index.html を開いてください。セーブは端末とブラウザごとに分かれます。</p><div class="bookItem" id="saveGameStatus" role="status"></div>`,`<div class="spread">${btn('back','戻る','ghost')}${btn('getGame',icon('down')+' 本編を保存','solid')}</div>`,'menuWindow')
}

export function lastPage(){
 const note=slots.fault?'この端末には自動保存できません。手動の記録から書き出してください。':'ここまでの記録を自動保存しました。タイトルに戻ると、手動の記録や各章の初めからやり直せます。'
 return pane('記録を確認してください',`<p class="desc">次の場面が見つかりませんでした。\n\n${note}</p>`,`<div class="spread">${btn('back','もう少し調べる','ghost')}${slots.slot('threshold59')?btn('slotLoad','戸を開ける前に戻る','','data-key="threshold59"'):''}${btn('goTitle','タイトルに戻る','solid')}</div>`,'menuWindow')
}
