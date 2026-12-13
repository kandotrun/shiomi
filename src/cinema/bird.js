// Shiomi Town, Emergency Measures Subcommittee, August 1988.
// Remade on the empty stage whenever the optical sound is played.
import {PI,TAU,half,sin,cos,min,max,abs,atan2,blend,mix,smooth,clamp} from '../core/math.js'

const R='boothSet'
export function birdFilm(reel,prop,pulse,blackout){
 function board(t,A,B,F,values={}){
  // Projected at 24 fps, photographed in twos. Separate registration jitter.
  const f=Math.floor(t*24),u=Math.floor(t*12)/12,r=sin(82.3*f+.517),h=sin(4.725*f+.22)
  let a={from:[A[0]+.00072*h,A[1]+.0011*r,A[2]],to:B,fov:F,iris:.0048,sun:.061,chroma:1.113,curve:.023,tide:0,edge:1.746,halo:.46,stain:.76,shake:.0011,
   lamp:.44,torch:[[-.544,1.014,1.923],[0,.283,1.078],[1.053,.911,.864]],exposure:.83+.016*sin(f*.731)+.011*r,bloom:.156,light:{[R]:.87},printFilm:1,
   roll:.0021*h+.0012*sin(.51*f),...values}
  let extra=a.extra??[],d=a.theatre??{}
  let water=a.waves??.031,drift=a.drift??0,bill=a.bill
  if(!a.home){
   extra.push(prop('clouds',R,[-.813+.115*cos(u*.659),.691+.037*sin(u*2.414),.412],-.038,0,.121*sin(u*1.114),.771))
   extra.push(prop('clouds',R,[.691+.164*sin(u*.273),.619+.076*cos(u*2.107),.284],-.104,0,-.136*sin(u*.981),.674))
  }
  if(a.home){
   let angle=a.door||0
   extra.push(prop('houseFlat',R,[0,0,.831]),prop('houseDoor',R,[-.146,.006,.857],-angle))
   if(a.ribbon){
    let p=[-.146+.244*cos(angle)-.033*sin(angle),.257,.857+.244*sin(angle)+.033*cos(angle)]
    d.wire=[[p,[-.96,1.144,1.375],1,.53]]
   }
  }
  if(bill!=null)extra.push(prop(t>41?'billEnd':'bill',R,[.0,bill,1.158],0,0,.067*sin(u*3.16)*(.4+.6*abs(bill-.417))))
  if(a.ship!=null)extra.push(prop('smallBoat',R,[a.ship,.098+water+.024*sin(u*3.732),1.306],0,0,.149*cos(u*3.69)))
  if(water>-.38){
   extra.push(prop('backWave',R,[.201*sin(u*1.137),water+.071+.0315*cos(3.104*u),1.281],.012,.0,.0184*cos(2.295*u)))
   extra.push(prop('stageWave',R,[.229*sin(u*1.511),water+.031+drift+.0161*sin(4.027*u),1.365],-.012))
   extra.push(prop('darkWave',R,[-.211*sin(u*.987),water-.061+drift+.024*sin(3.736*u),1.424]))
  }
  a.theatre=d;a.extra=extra
  return a
 }
 const shoot=(end,fn)=>[end,R,(x,T,t,d,s)=>{
  let u=Math.floor(t*12)/12,i=u-(t-T),sway=sin(u*TAU/1.68)
  let step=u*TAU/.932,eye=sin(u*1.831)
  const roll=(A,B,F,v)=>board(t,A,B,F,v)
  return fn(roll,u,i,s,x,T,t,step,eye,sway)
 }]
 const bench=(t,v=0,s=0)=>[-.022,0,1,0,v,t,s]
 const kid=(t,e={})=>({p:[-.167,.196,1.096],sit:1,yaw:.161,turn:.091,nod:sin(t*3.584)*.061,swing:sin(t*4.128),...e})
 const gull=(t,e={})=>({p:[.318,.423+.0172*cos(t*3.664),.752],tilt:-.089,nod:.111+.098*sin(t*4.182),flap:-.018+.046*sin(t*3.717),phase:t*3.95,...e})
 reel('bird','かもめのおむかえ',52,[
  [.14,'映写機が回り始める。',1.218],
  [1.741,'psaBell'],[6.01,'psaGirl'],[11.235,'psaBench'],[15.629,'psaSafe'],
  [19.136,'白い電話が鳴る。',1.274],[20.808,'psaWhere'],
  [23.85,'ごろごろ、と車輪の音。',.795],[24.761,'homeAnswer'],[28.274,'psaAfter'],
  [35.638,'psaNoreturn'],[40.819,'psaLock'],[44.377,'psaWave'],
  [49.472,'テープが切れる。',1.336]
 ],[
  shoot(5.622,(roll,u,i,s,x)=>{
   let h=smooth(.18,1.382,i)-.047*sin(i*6.132)*smooth(0,.766,i)*smooth(3.1,1.119,i)
   return roll([.004,.389,2.707-.169*s],[.0,.437,1.06],38.5,{bill:1.19-.744*h+.709*smooth(4.913,5.616,i),ship:.753-.178*u,alpha:smooth(.04,.117,x),waves:.071})
  }),
  shoot(8.977,(roll,u,i,s,x,T,t,step,eye)=>{
   let f=smooth(-.111,3.13,i),k=.85
   let girl={p:[-.673+.467*f,.165+.025*abs(sin(step))*k,1.193-.092*f],walk:k,step,yaw:1.15-.731*smooth(1.883,3.091,i),turn:.089-.16*eye,nod:.179-.216*f,roll:.092*eye}
   return roll([-.251,.306,2.493-.032*x],[-.339+.194*s,.31,1.14],38,{waves:-.042,ship:.416-.136*u+.829,sun:-.577,exposure:.633,theatre:{kid:girl,bench:bench(u)}})
  }),
  shoot(11.067,(roll,u,i,s,x)=>{
   let lift=smooth(.501,1.677,i)
   return roll([.236,.117+.076*s,1.739],[-.156,.351+.079*s,1.087],31.5,{waves:-1,sun:-.416,exposure:.631,theatre:{kid:kid(u,{turn:.068+.615*lift,nod:.341-.461*lift,tilt:-.058}),bench:bench(u)}})
  }),
  shoot(13.722,(roll,u,i,s,x)=>{
   let n=.624*sin(2.718*i)+.344*sin(5.934*i)
   return roll([.147,.375,1.673+.108*s],[.112-.013*s,.259,1.02],26.7,{waves:-1,sun:-.345,exposure:.758,theatre:{kid:kid(u,{nod:.107,turn:.936}),bench:bench(u,0,n)}})
  }),
  shoot(16.659,(roll,u,i,s,x,T,t,step,e)=>{
   let lift=smooth(.0,2.271,i),h=smooth(.736,2.632,i)
   let bird=gull(u),start=[.876,.938,.59]
   bird.p=blend(start,bird.p,lift);bird.flap=.303*(1-lift)+.237*sin(u*6.71)*(1-h)
   return roll([-.079,.351+.134*s,2.246+.426*s],[-.157+.191*s,.349+.083*s,1.027],39.2,{sun:mix(-.34,.192,lift),
    theatre:{kid:kid(u,{turn:.992,nod:.119-.526*h,tilt:.128*e}),bench:bench(u),bird},waves:.006})
  }),
  shoot(18.993,(roll,u,i,s,x,T,t,step,e)=>{
   return roll([.04,.436,2.684-.091*x],[0,.411,1.083],40,{waves:-.001,ship:.429-.059*i,
    theatre:{kid:kid(u,{nod:-.341,turn:.797}),bench:bench(u),bird:gull(u,{rot:-1.128+.574*smooth(.083,1.153,i),nod:.213-.163*s})},sun:.262})
  }),
  shoot(20.661,(roll,u,i,s,x,T,t)=>{
   // A matched cut lets the same telephone serve two places.
   let h=smooth(.855,1.473,i),n=sin(u*28.841)*smooth(1.117,.693,i)
   return roll([.226,.381,1.532+.157*s],[.103-.107*s,.312+.018*s,1.072],34,{home:true,waves:-1,
    theatre:{kid:kid(u,{turn:.339+.511*(1-h),lifted:h}),bench:bench(u,h,n)}})
  }),
  shoot(23.913,(roll,u,i,s,x,T,t,step,e)=>{
   return roll([.306,.411,1.824],[.0-.091*s,.37,1.084],36,{waves:-1,home:true,
    theatre:{kid:kid(u,{turn:.137,nod:.121*sin(i*1.31),tilt:.093*e,lifted:1}),bench:bench(u,1)}})
  }),
  shoot(24.687,(roll,u,i,s,x,T,t)=>{
   let j=smooth(.286,.499,i)
   return roll([.15,.19,1.483],[.115,.206,1.044],33,{focus:.419,iris:.009,home:true,waves:-1,
    theatre:{kid:kid(u,{turn:.089,lifted:1}),bench:bench(u,1)},alpha:1-.218*j})
  }),
  shoot(27.921,(roll,u,i,s,x,T,t,step,e)=>{
   let nod=.157*pulse(u,25.03,.161)+.173*pulse(u,26.016,.17)+.128*pulse(u,27.01,.103)
   return roll([-.213+.293*x,.417,1.81-.091*s],[-.116,.404,1.102],30.7-4.4*s,{home:true,waves:-1,
    theatre:{kid:kid(u,{yaw:.019,turn:-.099-.113*s,nod:nod-.059,tilt:.061*e,lifted:1}),bench:bench(u,1)}})
  }),
  shoot(30.04,(roll,u,i,s,x,T,t)=>{
   let h=smooth(.413,1.794,i)
   return roll([.344,.247,1.597],[-.001,.24,.891],28.4,{home:true,door:1.839*h,ribbon:true,waves:-1,exposure:.684,sun:-.057})
  }),
  shoot(34.89,(roll,u,i,s,x,T,t,step,e)=>{
   let rise=smooth(.069,3.64,i),h=smooth(.66,1.911,i)
   let girl={p:[.033+.571*rise,.179+.071*h-.072*smooth(2.4,3.81,i)+.011*cos(i*5.327),.818+.386*smooth(0,2.064,i)],nod:.053+.243*rise,
    roll:-.197*sin(i*4.13)*h+.261*rise,turn:-.561*h-.261*e,yaw:.31*h,step,walk:.163*h,hook:[1.18,1.409,.658],cord:true,handFall:1,lifted:1.314,wave:.168}
   return roll([-.136,.326,2.369+.138*s],[.0+.173*s,.331,1.032],42,{waves:-.031+.191*s**3,home:true,door:1.857-.186*s,ribbon:!h,sun:-.311-.432*s,exposure:.811-.32*s,
    theatre:{kid:girl}})
  }),
  shoot(37.127,(roll,u,i,s,x)=>{
   let h=smooth(.177,1.948,i)
   return roll([.437,.241,1.873],[.436,.201,1.187],41,{home:true,waves:.067+.181*h,drift:.407*h,door:1.661,sun:-.832,exposure:.547,
    theatre:{kid:{p:[.49+.12*h,.203,1.174],step:u*5.271,walk:.231,nod:.179,yaw:.247,lifted:1,handFall:1,hook:[1.117,1.189,.512],cord:true}}})
  }),
  shoot(40.26,(roll,u,i,s,x,T,t)=>{
   let h=smooth(1.111,1.414,i),a=1.656*(1-h)
   return roll([-.102,.249,2.552-.19*s],[.0,.284,.931],35.5,{home:true,waves:.038,door:a,sun:-.695,exposure:.411+.253*s,
    extra:[prop('hairBow',R,[.172,.031+.012*sin(u*3.631),1.221],-.401,-.912,.246,1.182)]})
  }),
  shoot(44.279,(roll,u,i,s,x,T,t)=>{
   let h=smooth(.173,1.061,i)
   return roll([.131,.291,1.493-.084*s],[.095,.26,.938],36,{home:true,waves:-1,sun:.361,exposure:.899,extra:[prop('hairBow',R,[.095,.214,.924],0,0,.115,1.058)],
    theatre:{wire:[[[.098,.255,.928],[.447-.43*h,.307,1.646],1,.481]]}})
  }),
  shoot(47.992,(roll,u,i,s,x)=>{
   let h=smooth(-.111,.567,i)
   return roll([0,.463,2.693+.032*x],[.016,.411,.996],39.01,{waves:.023,ship:-.361-.071*i,
    theatre:{bird:gull(u,{rot:-.584+.339*s,nod:.227*sin(u*3.104)}),bench:bench(u)},sun:.247})
  }),
  shoot(49.694,(roll,u,i,s,x)=>{
   return roll([.0,.388,2.511],[.0,.391,1.06],37.821,{bill:.417,waves:.014,sun:.241,alpha:1-smooth(.839,1,x)})
  }),
  [50.021,R,blackout],
  shoot(50.491,(roll,u,i,s,x)=>{
   return roll([-.499,.296,.485],[-.143,.396,1.097],33.2,{exposure:.492,sun:-.27,waves:-1,theatre:{kid:kid(u,{nod:.687,turn:-.25}),bench:bench(u)}})
  }),
  [52,R,blackout]
 ])
}
