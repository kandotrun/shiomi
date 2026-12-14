import {console56} from './faders56.ts'
import {feed46} from './delay46.ts'
import {selectStep572} from './footsteps.ts'
import {runSlot41} from './release.ts'
import {echoHand} from './copyHand.ts'
import {passCoin} from './fare.ts'
import {monitor} from './subtract.ts'
import {reconnect} from './children.ts'
import {highlight} from './testimony.ts'
import {orderQueue} from './wrist.ts'
import {sight} from './spyglass.ts'
import {alidade} from './bearing.ts'
import {feed} from './registration.ts'
import {compare,impress} from './proof.ts'
import {fish} from './fishing.ts'
import {developer} from './exposure.ts'
import {moveCounterpoise} from './load.ts'
import {cleanIce} from './frost.js'
import {games} from '../story/cases.js'
import {roomLine,roomName} from '../story/places.js'
import {clamp,mix,max,min,abs,round,floor,dist,hypot} from '../core/math.ts'
export const seq=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i])
export const stamp=s=>String(floor(s/60)).padStart(2,'0')+'′'+String(s%60).padStart(2,'0')+'″'
export function freshPuzzle(id){
 let def=games[id]
 if(!def)throw Error('Undefined puzzle '+id)
 return {id,def,values:(def.init||[]).slice(),n:0,pick:-1,helper:0,view:0,aim:0,reply:'',listen:false,at:0,flips:0}
}
export function tapePart(u){
 let k=u.values[0]
 return u.def.parts.find(v=>v[0]<=k&&v[1]>k)||u.def.parts.at(-1)
}
export function testPuzzle(u){
 let d=u.def,v=u.values
 if(d.check)return d.check(v,u)
 if(d.type==='tape')return v[0]>=d.window[0]&&v[0]<=d.window[1]
 if(d.type==='case')return seq(v,d.target)&&u.flips>=1
 if(d.type==='select')return seq([...v].sort(),[...d.target].sort())
 return seq(v,d.target)
}
export function change(u,cmd,num=0,arg=0){
 let d=u.def,v=u.values
 u.reply=''
 if(cmd==='hint'){u.helper=(u.helper+1)%(d.help.length+1);return}
 if(cmd==='reset'){
  let h=u.helper,n=u.n
  const id=u.id
  for(let k in u)delete u[k]
  Object.assign(u,freshPuzzle(id),{n,helper:h});return
 }
 if(d.type==='faders'&&['key','route','undo'].includes(cmd))return console56(u,cmd,num,arg)
 if(d.type==='delay'&&['key','undo','turn'].includes(cmd))return feed46(u,cmd,num,arg)
 if(d.type==='overdub'&&(cmd==='key'||cmd==='undo'))return selectStep572(u,num,cmd==='undo')
 if(d.type==='eyelet'&&(cmd==='key'||cmd==='undo'))return runSlot41(u,num,cmd==='undo')
 if(d.type==='latch'&&(cmd==='key'||cmd==='undo'))return echoHand(u,num,cmd==='undo')
 if(d.type==='fare'&&(cmd==='key'||cmd==='undo'))return passCoin(u,num,cmd==='undo')
 if(d.type==='nulling'&&(cmd==='key'||cmd==='undo'))return monitor(u,num,cmd==='undo')
 if(d.type==='children'&&(cmd==='key'||cmd==='undo'))return reconnect(u,num,cmd==='undo')
 if(d.type==='carbon'&&(cmd==='key'||cmd==='undo'))return highlight(u,num,cmd==='undo')
 if(d.type==='wrist'&&(cmd==='key'||cmd==='undo'))return orderQueue(u,num,cmd==='undo')
 if(d.type==='spy'&&cmd==='key')return sight(u,num)
 if(d.type==='bearing'&&(cmd==='key'||cmd==='undo'))return alidade(u,num,cmd==='undo')
 if(d.type==='chart'&&(cmd==='key'||cmd==='undo'))return feed(u,num,cmd==='undo')
 if(d.type==='stamp'&&(cmd==='key'||cmd==='undo'))return impress(u,num,cmd==='undo')
 if(d.type==='phase'&&(cmd==='key'||cmd==='undo')){
  u.played=cmd==='undo'?-1:num
  return compare(u,num,cmd==='undo')
 }
 if(d.type==='pond'&&(cmd==='key'||cmd==='undo'))return fish(u,num,cmd==='undo')
 if(d.type==='enlarge'&&(cmd==='key'||cmd==='undo'))return developer(u,num,cmd==='undo')
 if(d.type==='balance'&&(cmd==='key'||cmd==='undo'))return moveCounterpoise(u,num,cmd==='undo')
 if(d.type==='frost'&&cmd==='key'){cleanIce(u,num);return {sound:'frost',pan:num?.41:-.41}}
 if(d.type==='frost'&&cmd==='undo')return
 if(d.type==='knot'&&(cmd==='key'||cmd==='undo')){
  if(cmd==='undo'&&!v.length)return
  let i=cmd==='undo'?v.at(-1):num
  if(i<0||i>=5)return
  let off=v.includes(i)
  if(off)v.splice(v.indexOf(i),1)
  else if(v.length>=3){u.reply='三つ出ている。直すなら、つまみを押し戻す。';return {sound:'error'}}
  else v.push(i)
  u.reply=v.length?'引いた順に　'+v.map(n=>d.options[n]).join('　→　'):'全部、元の位置。'
  return {sound:off?'hook':'clackLow',pan:(i-2)*.238}
 }
 if(d.type==='trumpet'&&(cmd==='key'||cmd==='undo')){
  if(cmd==='undo'){v[0]=-1;u.at=0;u.prev=null;return {sound:'relay'}}
  if(num>=0&&num<3){
   v[0]=num;u.at++;u.noises=(u.noises||0)|(1<<num)
   u.reply=[ '左から。低い音が二つ。少し間を置いて、もうひとつ硬い音。','中央から。三度叩いて、長くこすった。','右から。二度叩いて、長くこすった。' ][num]
   return {sound:['iceAnswer','extraAnswer','manAnswer'][num],pan:(num-1)*.47,listen:true}
  }
 }
 if(d.type==='manifold'&&(cmd==='key'||cmd==='undo')){
  u.pulses||=[];u.roll||=[0,0,0]
  if(cmd==='undo'){
   if(!u.pulses.length)return
   const i=u.pulses.pop()
   u.roll[i]--;v[i]++;v[(i+1)%3]--
   u.reply='ひとつ戻した。';return {sound:'clackLow'}
  }
  if(num>=0&&num<3){
   let j=(num+1)%3
   if(!v[num]||v[j]>=4){u.reply=v[num]?'隣の管がいっぱいだ。':'もう空になっている。';return {sound:'error'}}
   u.roll[num]++;v[num]--;v[j]++;u.pulses.push(num)
   u.reply=d.options[num]+'から'+d.options[j]+'へ。　'+v.join('　・　')
   return {sound:'spigot',pan:(num-1)*.391}
  }
 }
 if(d.type==='plates'&&(cmd==='key'||cmd==='undo')){
  u.flipsDone||=[]
  if(cmd==='undo'){
   if(!u.flipsDone.length)return
   num=u.flipsDone.pop()
  }else u.flipsDone.push(num)
  v[num]=1-v[num]
  u.reply=d.options[num]+'　　'+(v[num]?'入水':'帰着')
  return {sound:v[num]?'clackHigh':'clackLow'}
 }
 if(d.type==='splice'){
  if(cmd==='key'||cmd==='hear'){
   if(cmd==='key'&&num>=0&&num<d.options.length)u.aim=num
   u.reply=d.notes[u.aim]+(d.markers?.includes(u.aim)?'\n白い継ぎ目がある。':'')
   u.listen=true;u.at=(u.at||0)+1
   return {sound:'relay',sample:'index-'+u.id,offset:u.aim*d.window,len:d.window}
  }
  if(cmd==='pin'){
   const i=u.aim
   if(v.includes(i)){v.splice(v.indexOf(i),1);u.reply=d.options[i]+'の印を消した。'}
   else if(v.length>=2)u.reply='二つまで。印のある窓を選び、先に一つ消そう。'
   else{v.push(i);u.reply=d.options[i]+'の頭に印をつけた。'}
   return {sound:'click'}
  }
 }
 if(cmd==='undo'){v.pop();u.reply=v.length?v.map(i=>d.options[i]).join('　'):'';return}
 if(cmd==='submit'){
  if(testPuzzle(u))return {win:true,attempts:u.n+1,ids:d.outcome?.(v,u)}
  u.n++
  u.reply=d.fail?.(v,u)||'何かが合わない。手掛かりを確かめよう。'
  if(d.type==='meal')u.reply=v[0]!==1?'赤いお椀が私の。窓のそばに座るんだった。':'お箸を持つ手が違う。'
  if(d.type==='case')u.reply=v[0]===0?'Ａ面の爪は折れていない。':'爪の折り口に、何か見える。'
  if(d.type==='tape')u.reply=tapePart(u)[2]+'。録音の頭を探そう。'
  if(d.type==='fold')u.reply='折り目がつながらない。上の絵を見ながらやり直そう。'
  return {wrong:true}
 }
 if(d.type==='ticket'||d.type==='horn'){
  let horn=d.type==='horn'
  if(cmd==='music'){
   u.reply='短く二回。長く一回。最後に、短く一回。'
   return {sound:'seacall'}
  }
  if(cmd==='aim'){
   if(num<0||num>=d.options.length)return
   u.aim=num;return
  }
  if(cmd==='key'){
   if(v.length>=d.target.length){u.reply=horn?'四回、返事をした。':'もう三か所、切り取った。';return {sound:'clock'}}
   if(!horn&&v.includes(num)){u.reply='そこにはもう星の穴が開いている。';return {sound:'paper'}}
   if(num<0||num>=d.options.length)return
   v.push(num)
   u.aim=u.held=num;u.pressed=true
   u.reply=v.map(i=>d.options[i]).join(horn?'　':'　→　')
   return {sound:horn?num===0?'toot':'lowHorn':'snip'}
  }
 }
 if(d.type==='piano'){
  if(cmd==='music'){
   u.reply='よびかけ　　高いド、ラ、ソ、ミ'
   return {sound:'musicRoom'}
  }
  if(cmd==='key'){
   if(v.length>=d.target.length){u.reply='五音がそろった。消すときは「ひとつ戻す」。';return {sound:'error'}}
   v.push(num);u.held=num;u.pressed=true
   u.reply='返事　'+v.map(i=>(i===7?'高い':i===0?'低い':'')+d.options[i]).join('　')
   return {sound:'ivory'+num}
  }
 }
 if(d.type==='patch'&&cmd==='jack'){
  let left=arg<0,own=v.indexOf(num)
  if(left){
   if(num===u.pick){
    u.pick=-1;u.probe=-1
    if(v[num]>=0){v[num]=-1;u.reply=d.labels[num]+'の線を外した。';return {sound:'hook'}}
    u.reply='線を戻した。'
   }else{
    u.pick=num;u.probe=-1
    u.reply=d.labels[num]+'の線を持った。右の穴を選ぶ。もう一度押せば外せる。'
   }
   return {sound:'pickup'}
  }
  u.probe=num
  if(u.pick>-1){
   let index=u.pick
   if(own>=0)v[own]=-1
   v[index]=num;u.pick=-1
   u.reply=d.labels[index]+'と「'+d.right[num]+'」をつないだ。'
   if(index===3&&num===1&&u.id==='switchback'){
    u.secret=true;u.reply='針が動いている。気づかれる前に、この線を外そう。'
    return {sound:'tapGlass'}
   }
   return {sound:'relay'}
  }
  u.reply='「'+d.right[num]+'」　'+d.tones[num][0]
  return {sound:d.tones[num][1]}
 }
 if(cmd==='flip'){v[0]=1-v[0];u.flips++;v[1]=0}
 if(cmd==='look'){v[1]=1-v[1];u.reply=!v[1]?'':v[0]?'爪がない。折り口の横に、私のウサギの印。':'爪は両方ある。波音、というメモがある。'}
 if(cmd==='toggle')v[num]=1-v[num]
 if(cmd==='seek'){v[0]=round(clamp(num,0,d.length));u.reply=tapePart(u)[2]}
 if(cmd==='listen'){u.reply=tapePart(u)[2];return {sound:tapePart(u)[3]||'click'}}
 if(cmd==='add'&&v.length<d.target.length&&(!d.distinct||!v.includes(num)))v.push(num)
 if(cmd==='select'){if(v.includes(num))v.splice(v.indexOf(num),1);else v.push(num)}
 if(cmd==='swap'){
  if(u.pick<0)u.pick=num
  else{let k=u.pick;[v[k],v[num]]=[v[num],v[k]];u.pick=-1}
 }
 if(cmd==='roller'){
  let l=(Array.isArray(d.options[num])?d.options[num]:d.options).length
  v[num]=(v[num]+arg+l)%l
 }
 if(cmd==='focus')u.view=num
 if(cmd==='set')v[num]=arg
 return d.onChange?.(u,cmd,num,arg)
}
