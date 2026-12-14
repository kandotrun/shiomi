import {film,job as J,sidejob as E,say as V,tell as L,cue as C,note as N,take as I,mark as F,door as D,cut as H,entry as M,know as K,event as X,hazard as Z,freeze as T,option as Q,iff as If,play as P,next as Next,call as Call,show as S,trial as R,sound as B} from './language.js'
// The first call is playable from both sides. This time there is no forced cut to 1987.
export const shift14=[
 J('atHook14','hundred41','shaft.phone','左の耳で聞く','もう一度、排水区の非常電話に出る','向こうの壁の赤い箱。柵を越え、足場を跳んでシャッターの下をくぐる。|正面の黄色い矢印で右に跳ぶ。右の手すりを飛び越え、左へ。階段を下りて、左の電話。',[
  B('pickup'),V('closeNow','x','みお。向こうに渡れ。','f','','ミオ。向こうに渡れ。'),S('shaft.toward',.769,'relay',66),D('home'),B('pot'),V('closePast','x','俺が何を言っても、振り向いちゃだめだぞ。','f','','おれが何を言っても、振り向いちゃ、だめだぞ。'),
  B('boot'),C('水音が、背後から迫ってくる。','splash'),
  V('whichWay14','n','待って。前にもここで、それ、聞いた。','n','ほとんど息で。誰かが後ろにいる。','まって。まえにも、ここで、それ、きいた。','room'),
  V('borrow14','f','みお。ちょっと、背中、貸してくれるか。','f','荷物を抱えたまま、息を整えようとしている。','みお。ちょっと、せなか、かしてくれるか。'),
  R('turn14'),H(),
  If('rider14',[
    C('肩の上で、小さなあごが跳ねた。'),
    V('cantSee14','n','そこに手ぇ置いたら、前が見えんよ。','n','自分の背にいるものを見ずに前を向いて。','そこに、てえおいたら、まえがみえんよ。','room')
   ],[
    If('seen14',[
     V('noHead14','n','……あの人、首のとこから、手が出とった。','n','泣きそうな声で一気に。','あのひと、くびのとこから、てがでとった。','room')
    ],[
     V('noTurn14','n','私、振り向かんかったよ。','n','返事がないのを知っていて、少し誇らしげに。','わたし、ふりむかんかったよ。','room')
    ]),
    B('bare'),C('背中の少し下で、濡れた手が滑る。')
   ]),
  B('pressure'),S('shaft.gateEye14',1.006,'clackHigh',63),
  V('floor14','a','床下に、人が残っています。','s','閉局直前の無人の室内。注意喚起の自動放送。','ゆかしたに、ひとがのこっています。','tape'),
  V('name14','a','高瀬様。お連れの方を、お迎えにいらしてください。','s','ホテルの迷子の館内放送のような、にこやかな声。','たかせさま。おつれのかたを、おむかえにいらしてください。','tape'),
  F('westGate14'),X('westGate14')
 ])
]
