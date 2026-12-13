// The receiver at the other end of a length of cotton. No advance past a cut
// relies on the refresh rate, including the three ripples on the switchboard.
import {sin,cos,PI,abs,mix,smooth,blend,dist} from '../core/math.ts'
export function onePromise(reel,prop,pulse,blackout){
 const toys=[[1.431,5.271],[6.03,6.83],[7.67,10.87],[12.4,14.16],[14.6,16.36],[17.43,20.07],[21.66,23.98],[24.66,25.94],[31.25,34.45]]
 function summer(t){
  let stir=.031
  for(let [a,b] of toys)stir+=smooth(a-.29,a,t)*(1-smooth(b-.041,b+.28,t))*(.631+.169*sin(13*t)+.097*sin(23.4*t))
  return {exposure:1.106,shake:.00038,stir,curve:.03,sun:.14,chroma:1.026,edge:2.25,stain:.271,halo:.318}
 }
 function west(t){
  const y=-.008+.005*smooth(42.61,48.416,t)+.116*smooth(49.027,58.567,t)+.00147*sin(t*2.14)
  const strike=pulse(t,53.96,.067)+pulse(t,54.478,.067)+pulse(t,54.94,.067)
  return {exposure:1.133+strike*.162,curve:.047,stain:.346,chroma:.927,edge:2.22,sun:-.14,halo:.421,shake:.00029+strike*.00112,
   mirrorLip:.0007,surface:y,water:{waitingRoom:y},extra:[{...prop('tears','waitingRoom',[0,y,1.107]),flags:{translucent:true,noMirror:true}}]}
 }
 const cot='sleepOver',box='waitingRoom'
 reel('once','一回きり',62.5,[
  [1.431,'oneLie'],[6.03,'oneLieA'],[7.67,'oneLieB'],[12.4,'oneLieC'],[14.6,'oneLieD'],[17.43,'oneLieE'],
  [21.66,'oneLieF'],[24.66,'oneLieG'],[26.617,'引き戸が鳴る。',1.143],[28.036,'oneLieH'],[31.25,'oneLieI'],[36.118,'oneLieJ'],
  [41.334,'糸が切れる。',1.229],[44.319,'nagiOrderTwo'],[49.69,'promiseLoop'],[53.96,'三回叩いて、息を吸う。',2.491],[56.669,'oneLieK']
 ],[
  [5.628,cot,(x,T,t,d,s)=>({...summer(t),from:[.669-.278*s,.489-.078*x,3.069-.332*x],to:[-.076-.047*x,.514-.027*x,1.462+.058*x],fov:41.63-5.11*x,iris:.021,roll:.013-.029*x,alpha:smooth(.086,1.503,t)})],
  [7.341,cot,(x,T,t,d,s)=>({...summer(t),from:[.481-.044*s,.413-.008*x,1.833-.022*x],to:[.365,.356,1.591],fov:29,iris:.0031,roll:.036-.023*x})],
  [11.436,cot,(x,T,t,d,s)=>({...summer(t),from:[-.152-.079*x,.417-.043*s,1.819-.052*x],to:[-.359,.353,1.582],fov:31.81-5.46*x,iris:.00331,roll:.016+.04*x})],
  [14.357,cot,(x,T,t,d,s)=>({...summer(t),from:[.532-.017*x,.377+.012*x,1.727-.059*s],to:[.34,.356,1.572],fov:32-.77*x,iris:.00131,roll:-.045})],
  [16.754,cot,(x,T,t,d,s)=>({...summer(t),from:[-.157-.061*x,.385,1.781-.023*x],to:[-.343,.355,1.578],fov:24.1,iris:.0023,roll:.042-.043*x})],
  [20.641,cot,(x,T,t,d,s)=>{
   const k=smooth(.021,.879,x),q=.276-.547*k
   const from=[q+.061-.114*k,.39+.031*sin(PI*k),1.768+.028*sin(PI*k)]
   const to=[q,.342+.01*(q/.275)**2+.007*sin(3.1415*k),1.573]
   return {...summer(t),from,to,focus:dist(from,to),iris:.00198,fov:27.74-2.31*x,roll:-.046+.083*k}
  }],
  [23.934,cot,(x,T,t,d,s)=>({...summer(t),from:[-.083-.051*x,.398-.013*x,1.796-.031*x],to:[-.361,.358,1.583],fov:28.46-6.721*x,iris:.00205,roll:.076-.068*x})],
  [26.654,cot,(x,T,t,d,s)=>({...summer(t),from:[.413+.061*s,.436-.009*s,1.804+.021*x],to:[.363-.019*x,.357,1.579],fov:29.53+1.26*x,iris:.00319,roll:-.024})],
  [30.997,cot,(x,T,t,d,s)=>{
   const p=smooth(.26,2.976,T)
   return {...summer(t),from:[-.417+.091*x,.718-.181*x,.831-.226*s],to:[1.659-.956*p,1.228+.071*p,.212],
    focus:1.933-.537*p,fov:52.4-7.471*x,iris:.012,roll:.027-.089*x,shake:.00136}
  }],
  [34.741,cot,(x,T,t,d,s)=>({...summer(t),from:[-.518-.017*x,.409-.029*s,1.731-.048*s],to:[-.361,.359,1.572],fov:32.6-2.37*x,iris:.0024,roll:-.059+.03*x})],
  [39.972,cot,(x,T,t,d,s)=>({...summer(t),from:[.119+.064*s,.87-.079*x,.635-.023*x],to:[.478-.053*s+.013*sin(t*1.17),1.285-.139*s,.218],fov:67.7-6.847*x,iris:.0117,roll:-.031+.027*x,shake:.00165})],
  [41.334,cot,(x,T,t,d,s)=>({...summer(t),from:[-.504+.028*s,.358-.003*s,1.593-.021*s],to:[-.316,.355,1.573],fov:36.1-7.33*s,iris:.00119,roll:.031+.084*x})],
  [42.742,cot,blackout],
  [44.113,box,(x,T,t,d,s)=>({...west(t),from:[.451-.039*x,.127-.036*x,1.521-.032*s],to:[.338,.051,1.309],fov:29.3-3.211*s,iris:.00177,roll:.097-.074*x})],
  [46.621,box,(x,T,t,d,s)=>({...west(t),from:[-.438+.098*x,.301-.032*s,1.286-.031*s],to:[-.206,.129,1.019],fov:30.2-2.37*x,iris:.00317,roll:-.106+.065*x})],
  [49.369,box,(x,T,t,d,s)=>({...west(t),from:[-.238+.066*s,.171-.012*x,1.314-.019*x],to:[-.188,.003,1.168],fov:38.41-3.672*x,iris:.00254,roll:.033-.027*x})],
  [53.786,box,(x,T,t,d,s)=>{
   let k=smooth(.132,3.61,T)
   let from=[.462+.106*x,.433-.184*x,1.977-.115*x]
   return {...west(t),from,to:blend([-.106,.117,1.078],[.103,.063,1.201],k),focus:mix(1.214,.823,k),fov:35.24-4.32*x,iris:.0136,roll:.026-.087*x}
  }],
  [56.312,box,(x,T,t,d,s)=>({...west(t),from:[.175-.026*x,.221-.033*x,1.612-.051*x],to:[.314,.069,1.302],fov:27.741-2.21*x,iris:.0042,roll:-.021+.017*x})],
  [60.872,box,(x,T,t,d,s)=>{
   const from=[.367+.016*s,.319+.081*x,1.581-.159*s]
   return {...west(t),from,to:[.329+.003*s,.082+.017*x,1.302],fov:26.3-3.62*x,iris:.00369,roll:-.019-.063*x,alpha:1-smooth(59.278,60.873,t)}
  }],
  [62.5,box,blackout]
 ])
}
