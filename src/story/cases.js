// Every puzzle is authored. Facts can be inspected again; the final hint is deliberately explicit.
import {unbalanced,weights} from '../play/load.ts'
import {pond} from '../play/fishing.ts'
import {enlarge} from '../play/exposure.ts'
import {starPrint,sourceCheck} from '../play/proof.ts'
import {carbon} from '../play/testimony.ts'
import {passengers} from '../play/wrist.ts'
import {spyglass} from '../play/spyglass.ts'
import {bearings} from '../play/bearing.ts'
import {firstOnLine} from '../play/registration.ts'
import {children} from '../play/children.ts'
import {liveDesk56} from '../play/faders56.ts'
import {echo46} from '../play/delay46.ts'
import {footsteps572} from '../play/footsteps.ts'
import {release41} from '../play/release.ts'
import {opening00} from '../play/copyHand.ts'
import {fare} from '../play/fare.ts'
import {subtract} from '../play/subtract.ts'
export const games={
 liveDesk56,echo46,footsteps572,release41,opening00,fare,subtract,
 children,
 firstOnLine,spyglass,bearings,passengers,carbon,
 starPrint,sourceCheck,
 oneDay:pond,
 printRabbit:enlarge(0),
 printLadder:enlarge(3),
 counterpoise:{
  type:'balance',title:'籠の中の人',at:'揚収塔　釣合錘',
  clue:'海側が四十二キロ重い。\n\n錘を押すたびに、陸側、海側、元の位置の順で動く。左右が釣り合うように、錘を振り分けよう。',
  help:['軽い錘を全部合わせても三十七キロ。五十キロを陸側にかけてから、余分な八キロを調節しよう。','五十キロと二キロを一度ずつ押して陸へ。十キロを二度押して海へ。他は元の位置に戻す。'],
  keys:'12345',options:weights.map(w=>w+' kg'),init:[0,0,0,0,0],solution:[4,2,2,0],
  check:v=>unbalanced(v)===0,
  button:'止め金を外す',fx:'pumpUp',
  fail:v=>(unbalanced(v)>0?'海側':'陸側')+'が、まだ'+Math.abs(unbalanced(v))+'キロ重い。'
 },
 flurries:{
  type:'frost',title:'夏の氷',at:'宿直棟　炊事場',
  clue:'みかん氷が二つ。厚い霜がついている。\n\nマウスの左ボタンを押したまま、ふたの上を指でこする。書いてあることが読めるだろうか。',
  help:['文字はふたの真ん中。指を横に動かすと、ひらがなが見えてくる。','両方のふたをぬぐう。キーボードならＡで左、Ｄで右。'],
  init:[0,0],target:[1,1],keys:'AD',options:['左','右'],solution:[0,1],
  fx:'frost',button:'名前を確かめる',
  fail:v=>v[0]||v[1]?'もう片方の名前も知りたい。':'真ん中のところがまだ白い。'
 },
 knotted:{
  type:'knot',title:'西へ返す線',at:'海底連絡路　切替盤',
  clue:'保留を外す。次に西の線を引く。最後に送話器。\n\n上の札から線をたどって、下のつまみを引こう。引いたつまみは押すと戻る。',
  help:['上の札とつまみの順番は違う。保留の線は、右のほうへ回っている。','保留は右端、西は左から二つ目、送話器はいちばん左。５、２、１の順に手前に引く。'],
  labels:['東','保留','送話器','予備','西'],keys:'12345',options:['一','二','三','四','五'],init:[],target:[4,1,0],
  fx:'clackHigh',button:'西に折り返す',
  fail:v=>v.includes(2)?'東の線は外さないで。':v.length!==3?'手前に出すのは、三つ。':v[0]!==4?'保留がまだ鳴っている。':v[1]!==1?'送話器より先に、西へつなぐ。':'話しても、向こうに声が届かない。'
 },
 brassPipe:{
  type:'trumpet',title:'壁の向こうの東さん',at:'第二送気室　検聴器',
  clue:'「指輪で二つ叩いて、ひとつ引っかく」\n\n管に耳を当てよう。東さんが合図しているのはどれだろう。',
  help:['よく似ていても、叩く数やこすり方が違う。叩いたのは低い音。','右の管。最後の音が低く長く、指輪を引きずった跡が残る。右が光ったまま呼び返す。'],
  keys:'ASD',options:['左','中央','右'],init:[-1],target:[2],
  patterns:[[.049,.312,.697],[.034,.273,.491,.824],[.044,.343,.753]],
  fx:'relay',button:'同じ管から呼び返す',outcome:(v,u)=>u.noises===7?['testedEach']:[],
  fail:v=>v[0]<0?'管を選んでから、返事をしよう。':v[0]===0?'氷の上を歩く音。最後も金具で一度叩いてる。':'ひとつ多い。'
 },
 mercury:{
  type:'manifold',title:'五目盛りの空気',at:'第二送気室　圧力調整盤',
  clue:'「左がひとつ。中央と右は、その倍ずつ」\n\n弁を一度回すと、一目盛りが右隣に移る。右端からは左へ。\n空の管からは送れない。',
  help:['左は１、あとの二つは２に。三つの管には合わせて五目盛り分の空気がある。一度に動かせるのは一つ。','左を３回、中央を２回。左から１、２、２になったら、止め具を下ろす。'],
  init:[4,1,0],target:[1,2,2],keys:'ASD',options:['左','中央','右'],solution:[0,0,0,1,1],
  fx:'hinge',button:'止め具を下ろす',fail:v=>v[0]!==1?'左にひとつ、だった。':'あとの二本は同じ量だけ。'
 },
 dry:{
  type:'plates',at:'潜水準備室　返納口',title:'二時二十分の点呼',
  clue:'このとき海の中にいた人の札だけ、赤に返す。\n\n一時半までに岡本と東は帰着。古川と米田は二時に降り、二時二十五分に上がった。\n十六番の降下は二時十九分。小島は船で留守。',
  help:['名前の下の札を押すと裏返る。戻った時刻も確認しよう。','上の段は高瀬だけ、下の段は古川と米田を赤に。ほかは白にする。'],
  keys:'123456',options:['岡本','東','高瀬','古川','米田','小島'],
  init:[1,1,0,1,0,1],target:[0,0,1,1,1,0],
  fail:v=>v[0]||v[1]?'最初に降りた二人なら、もう戻っている。':!v[2]?'高瀬の欄に、帰ってきた時刻がない。':v[5]?'船に乗る人は海に入っていない。':'帰る時刻を確かめよう。',
  button:'点呼の鐘を鳴らす',fx:'ding'
 },
 splice:{
  type:'splice',title:'ふたつの切り口',at:'町内放送室　原盤',
  clue:'下の数字を押すと、五秒ずつ聴ける。\n空調の音が消える位置と、戻る位置。両方に印をつけよう。',
  help:['下の数字で再生位置を選ぶ。聞こえた音は文字でも残る。白い継ぎ目には別の録音もある。','１５秒を選び「印をつける」。次に２０秒にも印をつける。このあいだの五秒が、別の場所の音。'],
  keys:'123456',options:['０秒','５秒','１０秒','１５秒','２０秒','２５秒'],
  init:[],target:[3,4],markers:[0,3,4,5],window:5,
  notes:['空調が低くうなる。小さく金具の音。','空調に重なって、時報が鳴る。','空調の向こうから、先生の声。\n「もしもし。今、どこにいますか？」','車輪の音。空調は聞こえない。\n「おうちだよ。お母さんもいるよ」','低い空調の音。\n「おうちに帰ったら、鍵をかけましょう」','まだ空調が鳴っている。紙をめくる音。'],
  check:(v,u)=>v.length===2&&v.includes(3)&&v.includes(4),
  fail:(v,u)=>v.length===1?'もう片方の切り口を探す。':v.length===0?'まず、二つの位置に印を。':v.some(x=>[1,2].includes(x))?'印をつけたところに白い継ぎ目がない。':'ここを剥がすと、部屋の音まで取れてしまう。',
  button:'継ぎ目を剥がす',fx:'paper'
 },
 snip:{
  type:'ticket',title:'帰りの切符',at:'汐見渡船　最終便',
  clue:'「みおちゃんのいえの近くから乗ってね。陸橋の下でのりかえて、さいごに、うちのお店があるほうでおりるんよ」\n三つの場所に、乗る順にはさみを入れる。',
  options:['岬','陸橋下','神社前','東','西'],keys:'12345',init:[],target:[3,1,4],
  help:['切符を二つ折りにしていた紙には「東を出て、陸橋下で船を替える」と書いてあった。','東、陸橋下、西。選んだ順に星の穴が開く。違ったら「新しい切符」でやり直せる。'],
  fail(v){return v.length<3?'三か所の切り口がそろっていない。':v[0]===4?'行きは西を出た。こんどは帰り道。':v[1]!==1?'船を乗り換えるのは二つ目。':'係の人が、黙ったまま別の切符を差し出した。'},
  button:'改札に差し込む',fx:'paper'
 },
 hail:{
  type:'horn',title:'船長の返事',at:'潮路丸　信号室',
  clue:'「わたし、長いのと、短いのしか吹けないから。返事は、聞こえたとおりに吹いて」\nボタンを押すと、一度ずつ鳴る。',
  keys:'AS',options:['短く','長く'],init:[],target:[0,0,1,0],
  help:['四回鳴っていた。わからなければ、もう一度、無線機の音を聞ける。','短く、短く、長く、短く。左、左、右、左の順にボタンを押そう。'],
  fail(v){return v.length<4?'まだ続きがある。':v[2]===0?'三つ目は、長くのびていた。':'波が、返事をのみこんだ。'},
  button:'相手の声を待つ',fx:'relay'
 },
 anthem:{
  type:'piano',title:'おかえりの合図',at:'音楽室　足踏みオルガン',
  clue:'「よびかけ」は、高いド、ラ、ソ、ミ。\n「おかえり」は、よびかけを後ろから弾きます。最後に、船が帰ったときの低いドを一つ。',
  help:['一音目は、よびかけの最後の音。高いドは右、低いドは左。','ミ、ソ、ラ、右端のド、左端のド。キーボードなら D、G、H、K、A。「音楽室から返す」を押す。'],
  keys:'ASDFGHJK',options:['ド','レ','ミ','ファ','ソ','ラ','シ','ド'],init:[],target:[2,4,5,7,0],
  fail(v){return v.length<5?'返事の途中で、音が消えた。':v[3]===0?'帰りを知らせる低いドは、一番最後の音。':'先生が手を横に振った気がした。'},
  fx:'wood',button:'音楽室から返す'
 },
 switchback:{
  type:'patch',title:'風の中の音',at:'岬通り　屋上の切替盤',
  clue:'右の端子を押して、どこで鳴る音か確かめる。\n左の札を選び、相手の穴に差し込む。予備の線には触らないこと。',
  help:['音楽室のオルガン、船の汽笛、町内放送の時報。予備の線と、音のない端子は空けておく。','音楽室は「ハ」、乗り場は「イ」、町内局は「ニ」。予備は抜いたままにする。'],
  labels:['音楽室','乗り場','町内局','予備'],right:['イ','ロ','ハ','ニ'],
  tones:[['汽笛が二回。あとから水鳥の声。','whistle'],['…………。針が止まっている。','quiet'],['足踏みオルガン。最後の音だけ、音程が揺れる。','musicRoom'],['三回の予報音のあとに、時報が鳴る。','timeMark']],
  init:[-1,-1,-1,-1],target:[2,0,3,-1],button:'取次所に送る',fx:'relay',
  outcome:(v,u)=>u.secret?['faintGirl']:[],
  fail:(v,u)=>v[3]!==-1?'予備の札の下に赤い字。「この線は外す」':v.slice(0,3).includes(-1)?'三本をつなぐ。':'交差しただけなら通じるはず。行き先が違うようだ。'
 },
 meal:{
  type:'meal',title:'ふたりの夕飯',at:'高瀬家　台所',
  clue:'私の席は窓のそば。赤いお椀にはウサギの絵。お父さんは青いふちのお茶碗で、左手でお箸を持つ。私もお父さんと同じ手で食べる。',
  help:['お椀を押すとふたつが入れ替わる。お箸を押すと向きが変わる。','窓側は赤いお椀で左手。手前は青いふちのお茶碗で左手。'],
  target:[1,1,1],init:[0,1,0],button:'いただきます'
 },
 case:{
  type:'case',title:'欠けたカセット',at:'海底局　当直室',
  clue:'二つの面に、それぞれ何か書いてある。父は、残したい録音が消えないように、いつも爪を折っていた。',
  help:['カセットを裏返し、自分の名前があるほうを調べよう。','Ｂ面を手前にする。「爪を見る」を押してから、カセットを取り出す。'],
  target:[1,1],init:[0,0],button:'取り出す'
 },
 tape1:{
  type:'tape',title:'声が残る場所',at:'海底局　カセットデッキ',
  clue:'今井さんのメモが貼ってある。「最初に波。途中で金具の音が三つ。三つ目のすぐあとから、人の声です」',
  help:['つまみで位置を変えて、試し聴きできる。三つ近くに並ぶ細い山を探す。','三つ目の金属音の直後、１分３７秒から１分４３秒に合わせて再生する。'],
  length:186,parts:[[0,33,'波の音','sea'],[33,52,'空白'],[52,76,'風がマイクをこする','wind'],[76,84,'金具の音、一つ','click'],[84,91,'金具の音、二つ','click'],[91,97,'金具の音、三つ','click'],[97,104,'男が小さく息を吸う','breath'],[104,147,'男の声。途中からでは聞き取れない','tape'],[147,187,'機械音','power']],
  window:[97,103],target:[100],init:[177],button:'ここから再生'
 },
 fold:{
  type:'fold',title:'黄色い船',at:'八月三十日　食卓',
  clue:'端をそろえて、屋根を作る。下からすくって帽子にし、ひし形にひらく。短い折り目から順に、前に折った跡をたどろう。',
  help:['一番短いのは三角の屋根。帽子の下を開くと、ひし形が現れる。','「両角を中央へ」「ふちを上へ」「底を広げる」「左右に引く」の順に折る。'],
  options:['底を広げる','両角を中央へ','左右に引く','ふちを上へ'],target:[1,3,0,2],init:[],button:'水に浮かべる'
 }
}
