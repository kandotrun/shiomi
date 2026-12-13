import {film,job as J,sidejob as E,say as V,tell as L,cue as C,note as N,take as I,mark as F,door as D,cut as H,entry as M,know as K,event as X,hazard as Z,freeze as T,option as Q,iff as If,play as P,next as Next,call as Call,show as S,trial as R,sound as B} from './language.js'
// A child cannot read a clock in the dark. But she can tell you what the
// floor sounded like, which side she slept on, and whose feet stood still.
const threshold=[
 J('thresholdIn','','tatami.@in','家に上がる','揚収塔を出て、母の待っている家へ','掛けた電話の向こうに玄関がある。|Ｑで呼び直すと、揚収塔に小さな玄関が現れる。',[
  T('おかえり','汐見町千鳥一丁目　高瀬家','午前二時二十一分',3.187),
  B('china'),C('みりんを煮切るにおいがする。'),
  V('comeIn','m','もう。こんな時間まで、どこ行っとったん。','m','呆れたふりで迎える。少し眠そう。','','room'),
  S('tatami.shoes',1.09,'wood',58)
 ],{reach:[0,1.589,1.149,1.09,.533],zRange:[.453,2.264]}),
 J('dadShoes','thresholdIn','tatami.shoes','父の下駄をそろえる','玄関で父の下駄をそろえる','小さいのは私の。もう一足、ずいぶん大きい。|玄関から中を向いて左。黒い鼻緒の下駄を調べよう。',[
  X('pair'),B('foot'),C('つま先をそろえると、底から砂がこぼれた。','paper'),
  V('inAlone','m','お父さん、さっき帰ってきたよ。','m','奥の部屋から。ごく当たり前に言う。','おとうさん、さっきかえってきたよ。','room'),
  If('welcomed',[L('一度、鳴らしたから。')],[L('下ろしたはずなのに。')]),
  V('inAlone2','m','ちょっと、行って、お茶出してくれる？','m','親しい家族に後を任せるように。','ちょっと、いって、おちゃだしてくれる？','room')
 ]),
 J('hotTea','dadShoes','tatami.tea','父の湯飲みに注ぐ','座卓でお茶を入れる','天井にあかりがついている部屋で、急須を探す。|座卓の上。二つの湯飲みの間にある白い急須に視線を向ける。',[
  B('pot'),C('ふたを押さえると指先が熱い。'),
  V('grownTea','f','もうちょっと。うん。そんくらい。','f','すぐ隣でお茶を注いでもらっている。家の中の小さな声。','','room'),
  L('どうして、顔を見せてくれんの。'),
  S('tatami.shoal',1.164,'tapGlass',47),
  V('grownTea2','f','お前、今もあの遊び、覚えてるか。','f','子供と交わした秘密の合図。自慢げに。','おまえ、いまもあのあそび、おぼえてるか。','room')
 ]),
 J('homeRule','hotTea','tatami.hands','写真を裏返す','湯飲みのそばの写真を裏返す','湯飲みの手前に、古い写真がある。|座卓の角に小さな紙が二枚ある。上のほうの写真を調べよう。',[
  N('hisGame','お父さんが鬼','写真の裏　澪の字','いえのあそび\n\nはじめに　とりが　おきる\nつぎに　まつに　とまる\nおわりに　うみで　かおをあらう\n\nふすまを　ゆびで　とんとん\nおにが　さきに　あけたら　まけ','photo','album13'),
  L('電気が消えたら、かくれんぼ。うちの鬼は、絶対にこっちへ入ってこない。')
 ]),
 J('firstTap','homeRule','tatami.whiteBird','ふすまを叩く','父と遊んだ順番でふすまを叩く','写真の裏に書いた遊び。右端の鳥、左端の松、真ん中の海。|はじめは右端の白い鳥。近づいて、鳥の絵に触れよう。',[
  X('rap','whiteBird'),C('とん、とん。向こうも二回。','paperTap')
 ]),
 J('nextTap','firstTap','tatami.branch','ふすまを叩く','二つ目。鳥がとまるところを叩く','今の音と、同じ高さのところ。|左端にある、松の枝。',[
  X('rap','branch'),C('とん、とん。もうひとつ、返ってくる。','paperTapTwo')
 ]),
 J('homeGame','nextTap','tatami.shoal','ふすまを叩く','最後に、鳥が顔を洗うところを叩く','昔は、ぎりぎりで指が届いた。|真ん中の二枚が重なるところ。海の絵に触れよう。',[
  X('rap','shoal'),C('二回目を叩く前に、向こうから。','paperFirst'),
  V('paperBlind','f','……今、どっちから叩いた？','f','見つかりそうで声をひそめる。ためらう。','いま、どっちから、たたいた？','room')
 ]),
 J('parting','homeGame','tatami.@hook tatami.phone','受話器を置いて待つ','受話器を置き、父が鬼の約束を守るか確かめる','奥の部屋にいるのは父だろうか。|Ｑを一度押すと玄関の電話が切れる。ふすまのほうを見てみよう。',[
  H(),S('tatami.shoal',1.116,'clackLow',44),
  V('myTurn','f','もう、いいかい。','f','戸の向こうから、声を抑えて。ふざけて少し伸ばす。','','room'),
  C('畳を擦って、足音が離れていく。','vinyl'),
  F('unlatched'),X('screenOpen'),S('tatami.gap',2.023,'slideScreen',41),B('lure'),
  L('勝手に開けた。お父さんの負け。'),
  C('枕元から電話の音がしている。','lure')
 ]),
 J('pillow','parting','tatami.fever','受話器を耳に当てる','奥の間で、鳴っている受話器を見つける','本体がなくても受話器だけで鳴るんだ。|ふすまをくぐって右側、青い布団にある枕を調べる。',[
  B('pickup'),C('女の人が泣いてる。声を出さないように、ときどき、鼻で息をする。'),
  V('dontTellHer','m','ああ、出た。何回もかけとったんじゃけど。','m','ようやく眠っていた娘が電話に出た。笑ったふりをしている。','ああ、でた。なんかいもかけとったんじゃけど。'),
  L('お母さん。今、家にいるよ。'),
  V('notYet','m','うん。帰ったら、起こすけえ。まだ、目ぇ開けんとき。','m','息を呑んで、そっと言い聞かせる。','うん。かえったら、おこすけえ。まだ、めぇ、あけんとき。'),
  C('向こうで、ブレーキが短く鳴る。','bike'),
  L('自転車に乗ってた。そうだ。あの晩、お母さんは、まだ帰ってない。')
 ]),
 J('bedRule','pillow','tatami.bedPhone','親機のボタンを押す','壁際の電話で、最初に出た人を確かめる','ここは親子電話の家。|ふすまのそば、背の低いタンスの上に黒電話がある。',[
  B('line'),S('tatami.gap',1.32,'bare',43),
  V('imComingUp','m','澪。上がる前に、ちゃんと靴、そろえた？','m','一言ずつ音を確かめている。ひとりきり。','みお。あがるまえに、ちゃんとくつ、そろえた？','deep'),
  C('受話器から聞こえる声に、ぴったり重ねて、すぐそばで誰かが言う。'),
  V('imComingUp2','x','ちゃんと。くつ。そろえた。','f','覚えたてのことばを、歯を食いしばって、くり返す。','','deep'),
  If('taughtIt',[L('私の返事を、覚えにきた。')]),
  B('bunny'),C('耳もとで、丸い踏み台の鈴が鳴る。'),
  V('waitToReturn','すず','それ、うちのじゃないよ。','n','心外で、少し怒っている女の子。','','room')
 ]),
 J('closer','bedRule','tatami.booklet','封筒の中を見る','電話の隣の封筒から、すずの家の写真を探す','枕のほうを向くと、左手。|今触った黒電話と同じ台に乗っている。',[
  N('photoSlip','焼き増しのご注文','岬写真館　受け取り　九月一日 午後','磯辺さんへ。海が荒れているので、晴れたら取りにおいでください。\nすずちゃん、今年は自分で撮ったんですね。\n\n台所の写真は暗いので、二通り、時間を変えて焼いてみます。\n気に入ったほうをお申し付けください。\n\n岬写真館　七一三','memo'),
  V('myFirstRoll','すず','おばちゃんがね、初めの一枚、なんでも好きなもん撮っていいって。','n','家に届くのを楽しみにしていた。','おばちゃんがね、はじめのいちまい、なんでも、すきなもんとっていいって。'),
  V('myFirstRoll2','すず','私が大人になったら、いらんようになるもん。','n','なぞなぞを出すように、こっそり言う。','わたしがおとなになったら、いらんようになるもん。'),
  L('最初の一枚。焼いてもらいに行こう。'),K('clinic')
 ]),
 J('showRoom','closer','tatami.phone','岬写真館にかける','玄関へ戻って、岬写真館を呼ぶ','奥の黒電話は、受話器が外れている。|玄関に向かって左の黒電話。７１３を回そう。',[
  H(),Call('clinic','岬写真館　暗室'),D('clinic'),B('clock'),
  V('development','s','あ、澪ちゃん？　ランプ、赤いままにしといてね。','s','暗室から、口早に頼む。','あ、みおちゃん？　ランプ、あかいままにしといてね。'),
  L('今井さん？　どうして写真屋さんに？')
 ]),
 E('childShoe','thresholdIn','tatami.smallShoe','小さい下駄の裏を見る',[L('左にだけ、赤い金魚が描いてある。この子が外を泳いだら、左右が逆。')]),
 E('oldBus','thresholdIn','tatami.umber','傘を数える',[L('お父さんの。お母さんの。私の。'),C('もう一本、傘の柄に星の印。','paper'),If('tookTag',[L('船の札についてたリボンが、ちょうど結べそう。')])]),
 E('missed','thresholdIn','tatami.register','用件を読む',[N('missedCalls','電話のあったひと','高瀬家　用件帳','夕方　磯辺さん。傘、返す。本人が持っていくのでご心配なく。\n\n夜　今井さん。急ぎ。奥さんにご用がある。\n\n高瀬修一さん。春子さんから。帰ったら絶対、折り返しください。\n\n最後の一行だけ、私の鉛筆。','ledger')]),
 E('iceOne','thresholdIn','tatami.invitation','めくれた写真をのばす',[N('luckyBag','おみせで買うよりおいしい','写真の裏に赤いスタンプ','当たり、もうひとつ。船長さんが私たちにひとつずつ。','photo','album10'),If('azumaRing',[L('ふたりとも当たりだったんだ。')])]),
 E('grandHome','thresholdIn','tatami.shrine','花を手前に寄せる',[C('下に、ぺしゃんこにつぶれた船が一艘。','paper'),I('drySlip','ふたつに折った配達票','高瀬様　生姜、片栗粉、手延べそうめん四束。お持ちしましたが、お留守なので家の裏に置きます。すず')]),
 E('oneFuton','parting','tatami.crease','大人の布団に触れる',[L('母の腕が枕の下に入る分だけ、畳との間にすきまがある。'),C('腕を入れてみる。母の指の先に、自分の指が触れる。','scrape')]),
 E('greenCoil','parting','tatami.summerSmell','蚊取り線香を見る',[L('お父さん、決まって靴べらで二つに外してた。私がやると、ひと夏ぶん折れた。')]),
 E('handSign','parting','tatami.dress','小さい写真立てを開ける',[N('threeOfUs','写真の端に','高瀬家の写真立て','掌の上で、小さい私の指が三本。私はお父さんにも、目隠しをしてあげていた。','photo','album9')]),
 E('roomPier','parting','tatami.window','壁の写真を見る',[N('photoStairs','いちばん後ろの窓','八月三十日　帰りの船から','雨でも、電気がついてる。待合室の後ろ側。細い階段が、水の中から屋根まで伸びている。','photo','album15')])
]
export const four={chapter:4,
 afford(s,r,id){
  if(r!=='tatami'||!s.flags.homeRule||s.flags.homeGame)return
  if(['whiteBird','branch','shoal'].includes(id)){
   return {label:'ふすまを叩く',script:[X('rap',id),F('!firstTap','!nextTap'),C('こちらの音だけ。もう一度、初めから。','paperWrong')]}
  }
 },
 rooms:['tatami','clinic','festival','summer','eastern'],intro:[],jobs:[...threshold]}
