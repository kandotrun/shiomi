// Handwritten notices, three imprints and an unanswered telephone.
// Time compresses from years to the mechanical limit of one rubber stamp.
import {sin,cos,PI,TAU,min,max,abs,mix,smooth,blend} from '../core/math.ts'
export function atTheShop(reel,prop,pulse,blackout){
 const drops=[9.214,15.931,19.937,22.508,23.942,25.014,25.877,26.514,27.013,27.406,27.755,28.299]
 function business(t){
  let sheets=[],hit=0
  for(let i=0;i<drops.length;i++){
   let t0=drops[i],u=t-t0
   if(i&&u<-.248)break
   const slip=i?1-smooth(-.248,-.067,u):0
   let x=.0043*sin(3.12*i)+.0031*sin(2.316*i)-.083*slip
   let z=.0038*sin(2.7*i)+.0061*sin(i*1.1)+.179*slip
   let a=sin(7.294*i)*.025+sin(3.761*i)*.039+.183*slip
   let y=.008+i*.00177+.04*slip
   let xx=x-.067*cos(a)+.105*sin(a),zz=1+z+.067*sin(a)+.105*cos(a)
   sheets.push(prop('received','petition',[x,y,1+z],a))
   if(!i)sheets.push(prop('print2','petition',[.068,y+.00036,1.027],-3*TAU/5,0,0,.229))
   if(u>=0)sheets.push(prop('year'+i,'petition',[xx,y,zz],a))
   let fall=1-smooth(-.167,0,u),lift=smooth(.042,.152,u)
   if(fall+lift<1){
    const h=.286*(fall+lift)
    sheets.push(prop('replyHand','petition',[xx+.028*lift-.016*fall,y+.00036+h,zz+.021*lift],a+.149*lift,.048*lift,.035*fall,1))
   }
   hit+=pulse(u,.016,.042)
  }
  return {extra:sheets,offhook:{petition:true},shake:.00049+hit*.0016,light:{petition:1.037+.173*hit},exposure:1.054,iris:.0037,stain:.217,edge:1.82,curve:.013,chroma:.59}
 }
 function seal(x,T,t,d,s){
  const h=smooth(15.68,28.223,t)
  return {...business(t),from:[-.114+.065*x,.119-.026*x+.009*h,1.193-.032*x],to:[-.063,.009+.017*h,1.098],fov:41.7-6.32*x,iris:.0027,roll:-.062+.126*s}
 }
 const summer={light:{summer:.799},exposure:.949,flags:{westMoved:true},offhook:{summer:true},edge:1.867,shake:.00091,iris:.016,curve:.028,chroma:.613,sun:-.382,stain:.234}
 function face(t){
  const knock=pulse(t,45.632,.087)+pulse(t,46.281,.083)+.42*(pulse(t,49.76)+pulse(t,50.032)+pulse(t,50.427))
  let late=t>=52.142
  return {...summer,shake:.00091+knock*.002,visitor:{time:t-43.88,late,stamp:late?1:0,at:1.75},light:{summer:.802+.139*knock+.12*pulse(t,52.15)}}
 }
 reel('twins','営業時間',56.5,[
  [1.01,'requestMother'],[5.641,'requestClerk'],[10.833,'requestPlease'],
  [15.322,'requestNext'],[18.801,'requestAgain'],[21.23,'requestWriting'],
  [23.884,'受付印を押す音が、だんだん速くなる。',3.54],
  [32.213,'電話が一度だけ鳴る。',1.574],
  [35.422,'helloGuest'],[38.153,'endOfDay'],[42.745,'underTill'],
  [49.694,'三回叩いて、息を吸う。',2.432]
 ],[
  [5.333,'summer',(x,T,t,d,s)=>({...summer,from:[-2.438-.083*x,1.146-.019*x,2.668-.291*x],to:blend([-2.836,1.035,2.322],[-3.024,1.096,1.784],smooth(.931,5.311,t)),fov:38,roll:-.042+.034*x,alpha:smooth(0,.713,t),iris:.011})],
  [7.981,'petition',(x,T,t,d,s)=>({...business(t),from:[.043-.028*x,.152-.043*x,1.367+.004*x],to:blend([-.179,.084,.741],[-.016,.011,1.026],smooth(.211,1,x)),fov:38.1,roll:.022-.078*x,iris:.006})],
  [10.716,'petition',seal],
  [15.116,'summer',(x,T,t,d,s)=>({...summer,from:[-.628+.37*s,1.099+.199*x,3.132-.321*x],to:[-2.869,1.294,2.157],fov:43-.463*x,iris:.017,roll:.014-.012*x})],
  [17.41,'petition',(x,T,t,d,s)=>({...business(t),from:[-.011+.026*x,.359-.066*x,1.133-.086*x],to:[.008,.011,1.017],fov:49,roll:.028+.132*x})],
  [20.782,'petition',seal],
  [22.113,'petition',(x,T,t,d,s)=>({...business(t),from:[.069-.062*x,.121+.041*x,1.121],to:[-.014,.014,1.012-.008*x],fov:40,roll:-.131+.124*x})],
  [24.182,'petition',(x,T,t,d,s)=>({...business(t),from:[.052-.046*x,.191-.033*x,1.242-.021*x],to:[-.045,.013,1.08],fov:50,roll:-.203+.114*x})],
  [26.713,'petition',seal],
  [29.286,'petition',(x,T,t,d,s)=>({...business(t),from:[-.066,.11-.018*x,1.168-.024*s],to:[-.068,.024,1.109],fov:35.3-5*x,roll:-.031+.055*x,iris:.0011})],
  [30.366,'petition',(x,T,t,d,s)=>({...business(t),from:[.164-.054*x,.103+.119*s,1.334],to:[.063,.087+.115*s,.811],fov:56,roll:-.121+.116*x,alpha:1-smooth(.839,1,x)})],
  [32.213,'summer',blackout],
  [36.861,'summer',(x,T,t,d,s)=>({...summer,from:[-2.446-.028*x,1.065+.036*s,1.811+.274*x],to:blend([-2.848,1.064,2.351],[-3.021,1.086,1.786],smooth(33.591,35.976,t)),fov:40,roll:.038-.042*s,iris:.008,alpha:smooth(0,.352,T),offhook:{summer:t>=33.65},cradle:.002*max(0,sin(137*t))*(1-smooth(33.41,33.548,t))})],
  [40.817,'summer',(x,T,t,d,s)=>({...summer,from:[-2.589-.105*x,1.183-.034*x,1.693+.022*x],to:[-3.036,1.084,1.804],fov:36.8-4*x,iris:.0041,roll:.026-.029*s})],
  [45.367,'summer',(x,T,t,d,s)=>({...face(t),from:[-.513+.364*x,1.143+.102*s,4.807+.576*x],to:[.534,1.247,8.823],fov:36-2.357*x,iris:.014,roll:-.016+.026*x})],
  [47.386,'summer',(x,T,t,d,s)=>({...face(t),from:[.862-.129*x,1.146+.072*x,7.623+.171*x],to:[.512,1.233,8.836],fov:33,iris:.007,roll:-.013+.021*x})],
  [51.339,'summer',(x,T,t,d,s)=>({...face(t),from:[.151+.084*x,1.263-.053*s,8.093+.096*x],to:blend([.588,1.198,8.996],[.421,1.234,8.783],smooth(.537,1,x)),fov:28+.36*x,roll:.013-.046*x,iris:.009})],
  [54.997,'summer',(x,T,t,d,s)=>({...face(t),from:[.422+.017*x,1.27+.008*x,8.372-.071*x],to:[.355,1.239,8.8],fov:20.65+.16*x,iris:.0087,roll:-.018+.047*x,alpha:1-smooth(54.586,54.995,t)})],
  [56.5,'summer',blackout]
 ])
}
