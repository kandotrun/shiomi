// Sequence times are in seconds. Every insert is a real set, illuminated from the
// same world as play. Start and end frame are identical at every refresh rate.
import {sin,cos,PI,TAU,half,min,max,abs,clamp,mix,smooth,pose,pt,blend,dist,lookAt} from '../core/math.ts'
import {performances as speech} from '../story/performances.js'
import {timing} from '../audio/timing.js'
export const reels={}
export function reel(id,name,duration,lines,shots,score=id){
 let film=reels[id]={id,name,duration,score,rooms:[],lines,shots}
 let start=0
 for(let [end,a] of shots){
  if(typeof a==='string')for(let r of a.split(' '))if(!film.rooms.includes(r))film.rooms.push(r)
  if(start>=end)throw Error('shot order '+id+' '+end);start=end
 }
 if(Math.abs(duration-start)>.01)throw Error('last frame '+id)
 return film
}
export function movieShot(id,t,reduce=0,flags={}){
 let film=reels[id],begin=0
 t=clamp(t,0,film.duration-.00001)
 const i=film.shots.findIndex(a=>a[0]>t)
 let [end,set,act]=film.shots[i]
 if(i)begin=film.shots[i-1][0]
 let [a,b]=set.split(' '),T=t-begin,d=end-begin,x=T/d,s=smooth(0,d,T)
 let result=act(x,T,t,d,s,flags,reduce)
 let {from,to,fov=48,roll=0,shake=0,focus,iris,sun,curve,tide,edge,halo,red,chroma,mist,stain,...props}=result
 let amount=shake*(1-reduce),grip=1-reduce*.756
 let A=from.slice(),B=to.slice()
 let j=(k,off)=>.621*sin(k*3.369*t+off)+.305*sin(k*7.977*t+3.147*off)+.129*sin(k*21.74*t-off)+.048*sin(k*32.46*t+2.13*off)
 if(amount){
  A[1]+=.552*amount*j(.413,.719);A[0]+=amount*j(.513,.83)
  B[1]+=amount*j(1.184,.228);B[0]+=amount*j(.822,2.154);B[2]+=amount*j(.71,.341)
  roll+=amount*j(.87,.94)*.34
 }
 return {a,b:b||null,x:A[0],y:A[1],z:A[2],target:B,roll:roll*grip,time:t+4.0381,fov,exposure:.939,open:b?1:0,feet:[],boat:null,
  cine:{focus:focus??dist(A,B),iris,sun,curve,tide,edge,halo,red,chroma,mist,stain},...props,cutIndex:i}
}
export function movieWords(id,t,subtitles=true,cc=true){
 // Leave sound captions at their intended length unless speech starts.
 let sound=''
 for(let [start,key,duration] of reels[id].lines){
  let v=speech[key]
  if(t<start||t>=start+(duration??((timing[key]||1.77)+.22)))continue
  if(v&&subtitles)return v.text
  if(!v&&cc&&!sound)sound=key
 }
 return sound
}
const outFocus=(id,level)=>({[id]:level})
const soft=[.883,1.71,2.317],cold=[.656,1.29,1.946],warm=[1.818,1.133,.436]
// Both reels use this optical axis. There is only one true view of the dial.
export function peephole(x,T,t,d,s){
 let pull=smooth(.53,3.716,T)
 return {from:[-2.753+.153*s,1.771-.039*s+.009*sin(1.82*T),1.126-.091*s],
  to:blend([-2.087,1.291,2.151],[-1.786,1.033,2.54],s),fov:80-14*x,focus:.448+1.473*pull,
  roll:-.098+s*.176,shake:.013,iris:.011+.007*(1-pull),sun:.851,curve:.531,edge:1.084,tide:.143,chroma:.907,stain:.916,
  exposure:1.429,light:{ocean:1.13},torch:[[-2.379,2.318,2.15],[-1.67,.927,2.571],warm],lamp:.63,
  cradle:max(0,sin(T*61))*.0024*smooth(2,2.281,T)}
}
export function lensOfTime(x,T,t,d,s){
 return {from:[.015-.027*x,.518-.19*x,1.211+.014*sin(t*.53)-.032*x],to:[0,.145,1.033],roll:-.083+.098*x,
  fov:27.2-3.3*x,iris:.026,sun:.411,chroma:.846,curve:.148,edge:1.089+.783*s,
  exposure:.969,macro:{wheel:4.96*(1-smooth(-.061,d*.774,T))}}
}
export function prop(mesh,room,p,yaw=0,pitch=0,roll=0,size=1){return {mesh,room,p,yaw,pitch,roll,size}}
export function boatFollow(x,T,t,d,s){
 const loc=[-.154+.312*x,.0211+.001*sin(T*3.7),1.82-.69*x]
 return {from:[-.266+.388*x,.107+.208*s,2.24-.79*x],to:[loc[0],.061,loc[2]],fov:38-.737*x,roll:.129-.194*s,shake:.004,
  extra:[{...prop('sheet','night',[0,.027,1.663],0,0,0,[2.511,1,3.161]),flags:{noMirror:true,noShadow:true}},prop('boat','night',loc,-.149+.612*s,.043*sin(T*3.3),.047*sin(T*3.11))],ripple:[loc[0],loc[2]+.014,.215+.11*sin(T*3.7),.421],surface:.027,water:{night:.027},
  focus:.521,iris:.016,sun:-.458,tide:.114,light:{night:.661},torch:[[-1.847,2.024,1.646],loc,soft],lamp:1.847,mist:.027}
}
export function tapeInsert(x,T,t,d,s){
 return {from:[-.159+.138*x,.223+.086*x,1.09-.072*x],to:[-.11+.044*s,.092,.964],roll:.02+.24*x,
  fov:36,iris:.019,sun:.192,macro:{values:[t*8.354,0,0]},chroma:.495}
}
export function shoeFall(x,T,t,d,s){
 const pos=[-.052,0,3.588-.981*T*.688]
 return {from:[-.929,.27,2.951-.587*T],to:[.029,.242,pos[2]],roll:-.061+.04*x,fov:41.7,shake:.009,
  divers:[{room:'shaft',p:pos,yaw:PI,walk:1,cycle:.114+T*.688}],ripple:[.128,3.28,T,.956],
  extra:[{...prop('sheet','shaft',[0,.032,3.158],0,0,0,[4.243,1,4.983]),flags:{noMirror:true,noShadow:true}}],
  ripple2:[-.225,2.648,T-.56,.881],lamp:2.741,torch:[[.42,1.316,4.324],[-.224,.128,2.7],cold],light:{shaft:.382},exposure:1.059,iris:.012,mist:.076,tide:.082,water:{shaft:.032},surface:.032}
}
export function suitSpot(x,T,t,d,s){
 let h=smooth(.4,d*.94,T),k=sin(t*3.14159)*.009
 let a=[.735-.694*s,1.301+.303*s,2.795+.084*s]
 return {from:a,to:[0,1.609+.076*s,2.257],fov:39.9-6.43*s,iris:.019,roll:-.064+.083*x,shake:.007,
  focus:.841-.232*x,divers:[{room:'night',p:[0,0,2.16],turn:-.678+.709*h,nod:.189-.29*h+k,tilt:.134*h}],
  lamp:2.11,sun:-.41,mist:.051,exposure:1.09,torch:[[.819-.417*s,2.318,1.519],[-.32,1.33,2.37],soft],
  lighting:[[[.73,1.825,2.716],[.257,.096,.051],.13]],light:{night:.844}}
}
export function pulse(t,center,width=.061){return Math.exp(-((t-center)**2)/(width*width))}
export function blackout(){
 let b=[0,.34,1.41]
 return {from:b,to:[.074,.72,0],alpha:0}
}
// Opening — The question concerns a child's game of hide-and-seek.
reel('eye','目をつぶって',38.5,[
 [1.115,'水の底で、呼び出し音が鳴り始める。',1.373],
 [2.678,'knock',4.241],[7.516,'through',3.274],[13.318,'blind',1.879],
 [16.84,'重い靴音。',1.712],[22.312,'inside',2.941],[26.23,'息を吸う音が途切れる。',2.129],
 [31.51,'さっきと同じ呼び出し音。',1.826]
],[
 [5.625,'ocean',(...q)=>({...peephole(...q),alpha:smooth(.486,1.834,q[1])})],
 [7.625,'dialclose',lensOfTime],
 [10.875,'home',(x,T,t,d,s)=>({
  from:[-.493+.445*x,1.126-.173*x,2.782-.239*x],to:[1.563-1.048*s,1.095-.221*s,2.365-.103*s],fov:32+14*s,roll:.047-.041*x,
  shake:.004,placed:true,offhook:{home:true},extra:[prop('boat','home',[.438,.824,2.261],-1.342)],focus:2.664-2.131*smooth(.12,.79,x),
  iris:.013,torch:[[1.603,1.777,3.337],[.569,.786,2.181],warm],lamp:.532,sun:.243,mist:.021,exposure:.814
 })],
 [13.292,'night',boatFollow],
 [15.375,'ocean',(x,T,t,d,s)=>({...peephole(.98,T+4,t,d,.97),edge:1.071-.124*s,roll:.067+x*.083,alpha:1-smooth(1.68,1.825,T),light:{ocean:1-.981*smooth(.834,.911,T)}})],
 [16.625,'night',blackout],
 [19.042,'shaft',(x,T,t,d,s)=>({
  from:[-2.491+.609*x,-1.741+2.814*s,7.517+.36*x],to:[-.019,2.971+.973*x,4.387],
  fov:68-.75*s,roll:.186-.315*s,shake:.089,focus:4.322,iris:.00491,sun:-.384,chroma:.676,light:{shaft:.261},
  torch:[[-.844,5.981,3.75],[2.591-4.911*s,.693,5.712],cold],lamp:8.136,mist:.098,tide:.431-.346*x,
  exposure:.973,alpha:smooth(.024,.12,T)
 })],
 [19.792,'casclose',tapeInsert],
 [21.583,'shaft',shoeFall],
 [22.333,'night',(x,T,t,d,s)=>({
  from:[1.472+.143*x,1.724+.023*x,3.081+.132*x],to:[1.675,1.79,4.012],fov:27,iris:.017,shake:.004,
  roll:-.154+.121*x,light:{night:.841},sun:.013,torch:[[.449,1.871,3.116],[1.699,1.731,4.027],warm],lamp:.731
 })],
 [25.583,'shaft home',(x,T,t,d,s)=>({
  from:[1.124-.65*x,1.274+.698*x,4.378-.981*x],to:[.15-.265*x,1.341-.192*s,-1.54],
  fov:40.51+6.381*x,iris:.00966,focus:2.031+3.476*s,roll:-.053-.046*x,shake:.014,light:{shaft:.148,home:1.19},
  open:1-.969*smooth(.44,1.11,x),lamp:1.744,torch:[[-1.096,2.195,.421],[.381,1.039,3.846],warm],mist:.09,
  divers:[{room:'shaft',p:[.911+.061*x,.013,2.601-.628*x],yaw:-2.759,nod:.043,turn:-.155-.213*s,cycle:x*.619,walk:.692}],
  extra:[prop('boat','home',[.438,.824,2.261],-1.342)],offhook:{home:true}
 })],
 [26.208,'dialclose',(x,T,t,d,s)=>({...lensOfTime(1-x,T,t,d,s),macro:{wheel:4.96*s},roll:-.31-.164*x,edge:2.1})],
 [26.624,'casclose',(x,T,t,d,s)=>({...tapeInsert(1-x,T,t,d,s),macro:{values:[-T*20,0,0]},red:.29*x})],
 [26.875,'night',(x,T,t,d,s)=>({
  from:[-.841,1.364-.025*x,3.16],to:[-1.817,1.019,2.515],fov:21,iris:.01,shake:.033,red:.181*x,roll:.154-.043*x
 })],
 [28.25,'shaft',blackout],
 [31.5,'ocean',(x,T,t,d,s)=>{
  let n=smooth(.27,.459,x),v=sin(T*1.36)
  return {from:[-2.134-.171*s,1.672+.106*s,1.159+.046*v],to:[-3.115,1.793,1.125],fov:41-7*x,
   focus:.914-.413*s,roll:-.158+.041*s,iris:.015,shake:.0091,lamp:1.791,
   divers:[{room:'ocean',p:[-3.141,.012,1.373],yaw:half,turn:-.232,reach:{1:.61+.381*n},hands:{1:[.187+.081*s,1.563+.116*n,.372]}}],
   light:{ocean:.314-.254*n},torch:[[-3.957,2.051,1.53],[-3.407,1.357,1.149],cold],mist:.027,exposure:.756,
   alpha:smooth(0,.324,x)*(1-smooth(.776,.916,x)),tide:.082,sun:-.423,edge:1.431,curve:.097}
 }],
 [32.333,'shaft',(x,T,t,d,s)=>({
  from:[-1.596+.145*s,1.57-.278*s,3.157-.289*x],to:[-2.162,1.221,2.225],fov:34.221-9.124*x,iris:.011,roll:-.056-.198*x,
  lamp:1.228,torch:[[-1.218,2.529,2.96],[-2.296,1.197,2.24],[2.224,.414,.184]],light:{shaft:.47},
  shake:.027,red:.06+.224*pulse(T,.111)
 })],
 [33.958,'shaft',(x,T,t,d,s)=>({
  from:[1.863-.97*x,6.42-.68*x,2.96+12.367*x],to:[-.421,1.168,1.511+6.798*x],fov:65+7*x,iris:.003,shake:.051,
  roll:.225-.387*s,light:{shaft:.559},lamp:6.101,torch:[[4.58,5.776,12],[-1.08,1.538,1.846+10.271*s],soft],
  mist:.038,red:.147*pulse(x,.984,.041)
 })],
 [35,'shaft',(x,T,t,d,s)=>({
  from:[.286+1.153*s,5.346-.424*x,14.08+13.56*x],to:[0,.581,6+14*x],fov:68+11*x,roll:.28-.481*s,shake:.092,
  light:{shaft:.557+.631*pulse(x,.945,.051)},sun:-.431,iris:.004
 })],
 [38.5,'shaft',(x,T,t,d,s)=>({
  from:[.707*(1-s),4.011-.864*s,30.213+8.681*(1-((1-x)**2.67))],to:[.072,.831+.428*s,23.671+7.808*s],
  fov:81.11-17.11*s,roll:-.159*(1-s),shake:.041*(1-s),sun:-.474+.398*s,light:{shaft:.493+.507*s},
  iris:.004*(1-s),red:.133*pulse(T,0,.068),alpha:1-smooth(2.542,3.435,T)
 })]
])

function witness(x,T,t,d,s){
 let open=smooth(3.2,6.48,T)+.061*pulse(T,3.54,.161)-.019*pulse(T,4.173,.176)
 let v=1-Math.cos(min(1,T/8.1)*PI*.5)
 // Slow dolly through real space. Keep the latch in the near plane until it swings out.
 const touch=[.127,1.709,2.217]
 let arc=smooth(.026,.581,x)*.815+.185*s
 let p=[.041+.204*sin(PI*arc)-.048*s,1.604-.103*sin(PI*arc)+.132*s,2.879+.139*sin(PI*arc)-.266*s]
 let target=blend([0,1.685,2.257],[.026,1.731,2.262],smooth(1.774,7.911,T))
 let on=pulse(T,5.746,.269)*.177+pulse(T,6.4,.13)*.135
 return {from:p,to:target,fov:33.47+4.63*sin(arc*PI)-3.64*x,roll:.019-.051*sin(PI*arc)+.131*v,focus:dist(p,blend([.035,1.739,2.367],[0,1.691,2.279],smooth(.36,.765,x))),
  shake:.004+.019*pulse(T,3.368,.083)+.023*pulse(T,6.034,.129),iris:.019,tide:.082,mist:.037,halo:1.4,
  lamp:.866,torch:[[.147,1.858,2.594],[0,1.727,2.17],[.141,.18,.248]],sun:-.287,
  lighting:[[[.111,1.644,2.498],[.0594,.0681,.0742],.052],[[.366,1.971,1.872],[1.13,1.46,1.89],.078],[touch,[.032+on,.026,.018],.046]],
  divers:[{room:'night',p:[0,0,2.16],unseal:open,wash:(T-6)*.261,tilt:(1-s)*.134,turn:.031+.009*s,nod:-.101+.114*x}],
  light:{night:.577+.36*s},exposure:1.086,alpha:1-smooth(d-.399,d,T)}
}
function diverBehind(x,T,t,d,s){
 const empty=[-3.116,.01,1.371],subject=[-3.146,1.608,1.397]
 let A=blend([-7.181,4.635,5.362],[-4.126,1.713,3.406],s)
 return {from:A,to:subject,fov:42-4*x,roll:.063+.093*sin(x*PI),shake:.016,focus:dist(A,subject),
  divers:[{room:'ocean',p:empty,yaw:half,turn:-.011+.109*s,reach:{1:1-smooth(.023,.53,x)},hands:{1:[.198,1.668,.326]},lean:.028}],
  lamp:2.17,torch:[[-4.053,4.017,.316],[-2.664,1.565,1.397],soft],light:{ocean:1.29},
  iris:.014,tide:.61,sun:-.44,mist:.049,exposure:1.22}
}
// Halfway through the night the exact same recording is heard, now as
// playback inside the helmet. Nothing behind the glass has ever blinked.
reel('glass','窓に張り付く魚',46.125,[
 [1.11,'テープを巻き戻す音。',2.046],[4.596,'knock',4.247],[9.336,'through',3.32],[13.844,'blind',1.77],
 [17.011,'here',2.631],[21.125,'diver',3.11],[25.282,'deny',3.62],
 [31.6,'ガラスに、三度ノック。',1.981],[38.45,'内側から気泡が漏れる。',2.228],
 [41.346,'受話器から父の息が聞こえる。',2.737]
],[
 [3.71,'casclose',(x,T,t,d,s)=>({...tapeInsert(.674-x*.615,T,t,d,s),shake:.003,macro:{values:[-t*11.934]},alpha:smooth(.461,1.731,T)})],
 [8.92,'ocean',peephole],
 [11.97,'dialclose',lensOfTime],
 [15.73,'ocean',(x,T,t,d,s)=>({...peephole(.98,T+3,t,d,.98),from:blend([-2.624,1.729,1.061],[-3.825,1.927,1.522],s),to:blend([-1.814,1.026,2.493],[-2.392,1.631,1.401],s),fov:68-21*s,
  curve:.531-.491*s,sun:.849-1.25*s,edge:1.071+1.12*s,tide:.137+.386*s,alpha:1-smooth(.77,.97,x)})],
 [20.71,'ocean',(x,T,t,d,s)=>{
  let k=smooth(.11,.343,x)
  return {from:[-1.605+.378*s,1.662-.329*s,1.843-.016*s],to:[-2.979,1.726,1.298],fov:41+.441*s,
   focus:1.63+.31*s,roll:.044-.07*s,iris:.013,shake:.007,
   divers:[{room:'ocean',p:[-3.121,.011,1.38],yaw:half,turn:-.19+.186*k,tilt:-.019,reach:{1:.794+.206*k},hands:{1:[.187,1.671,.361]}}],
   lamp:1.86,torch:[[-4.171,2.933,.213],[-2.679,1.257,1.561],cold],mist:.033,sun:-.391,alpha:smooth(.01,.231,x),light:{ocean:.87}}
 }],
 [26.918,'ocean',diverBehind],
 [28.414,'ocean',(x,T,t,d,s)=>({
  from:[-3.881,.273,.661+.396*x],to:[-3.19,.219+.128*s,1.399],fov:42+2*s,iris:.011,sun:-.436,tide:.69,shake:.026,
  divers:[{room:'ocean',p:[-3.132,.042+.37*s,1.38],yaw:half,pitch:-.039*s}],lamp:.94,
  light:{ocean:1.31},torch:[[-4.147,2.772,2.117],[-3.678,.212,1.3],cold],alpha:1-smooth(.791,1,x)
 })],
 [29.492,'night',blackout],
 [33.481,'night',(x,T,t,d,s)=>({...suitSpot(x,T,t,d,s),alpha:smooth(0,.244,x)})],
 [44.951,'night',witness],
 [46.125,'night',blackout]
])
import {birdFilm} from './bird.js'
birdFilm(reel,prop,pulse,blackout)
import {atTheShop} from './twins.js'
atTheShop(reel,prop,pulse,blackout)
import {onePromise} from './thread.js'
onePromise(reel,prop,pulse,blackout)

import {underwater} from './diving.ts'
underwater(reel)
import {secondEar} from './upstream.ts'
secondEar(reel)
import {knockTwice} from './outside.ts'
knockTwice(reel,reels.bird)
import {lastMorning61} from './portion61.ts'
import {whatRemains} from './answer60.ts'
whatRemains(reel)
lastMorning61(reel)
