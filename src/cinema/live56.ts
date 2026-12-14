import {type V3, blend,smooth,mix,sin,cos} from '../core/math.ts'

// Edit on the sentence boundaries, not on absolute time. Reversing the order of
// the testimony, advancing the text or pausing cannot cut into another shot.
type View={p:V3,q:V3,l:number,roll:number}
type Frame={lens:number,to:V3,from:V3}
type Section={a:Frame,b:Frame,bank:number}
const view=(p:V3,q:V3,l:number)=>({from:p,to:q,lens:l})
const move=(a:Frame,b:Frame,bank=0):Section=>({a,b,bank})
const bulb=move(view([1.008,1.244,3.105],[3.431,2.68,3.548],28),view([1.448,1.716,3.011],[3.454,2.558,3.56],25),-.019)
const lever=move(view([-.835,1.361,4.992],[-.547,1.184,5.49],38),view([-.278,1.563,5.073],[-.515,1.123,5.531],33),.052)
const pressed=move(view([-2.022,1.262,5.118],[-1.753,.871,5.252],29),view([-2.001,1.097,5.134],[-1.753,.88,5.262],33),-.024)
const lift=move(view([-1.882,1.394,5.072],[-1.713,1.236,5.314],33),view([-1.417,1.352,4.784],[-1.724,1.253,5.333],27),.035)
const hand=move(view([-1.423,1.256,4.834],[-1.739,1.142,5.409],28),view([-1.307,1.217,5.012],[-1.784,.909,5.237],27))
const room=move(view([-1.913,1.513,2.227],[3.442,1.566,3.21],32),view([-.411,1.537,2.479],[3.414,1.441,3.426],27),-.009)
const glass=move(view([2.123,1.422,2.919],[3.53,1.487,3.354],23),view([2.122,1.533,3.497],[3.539,1.42,3.495],22))
const paper=move(view([-2.525,1.308,3.034],[-3.411,1.841,3.198],49),view([-2.88,1.757,3.692],[-3.404,1.535,3.37],44),-.047)
const stamps=move(view([-2.918,1.408,3.868],[-3.274,.831,3.721],34),view([-2.919,1.314,3.559],[-3.231,.856,3.736],29))
const clock=move(view([.627,1.728,3.967],[-.4,2.226,7.247],50),view([-.282,1.68,3.273],[-.412,2.109,7.144],54))
const feet=move(view([-.214,.359,3.437],[.392,.23,.228],38),view([.661,.411,2.337],[.388,.36,.224],31))
const cups=move(view([2.794,1.249,4.516],[3.433,1.162,4.398],28),view([2.549,1.232,4.372],[3.334,1.172,4.384],33))
const vacant=move(view([.639,1.388,2.633],[3.367,1.336,3.532],33),view([1.136,1.316,2.945],[3.389,1.487,3.569],37))
const bell=move(view([2.504,1.414,3.436],[3.127,1.019,2.972],35),view([2.61,1.296,3.191],[3.096,1.017,2.949],36))
const shots:Record<string,[Section,number?,number?]>={
 'onair.sun56':[pressed],morning56:[bulb],here56:[lift,0,2],west56:[lift,1,2],lie56:[lever,0,2],before56:[lever,1,2],
 'onair.handover56':[hand],'onair.shade56':[room,0,2],editBy03:[room,1,2],imai03:[glass,0,2],reel56:[glass,1,2],
 realMe56:[glass,0,2],thatGirl56:[glass,1,2],notOver56:[vacant],
 thatDoor56:[feet],nextYear56:[cups],'onair.shelf56':[paper,0,3],
 father56:[paper,1,3],myBoat56:[paper,2,3],rain56:[clock,0,2],forHer56:[clock,1,2],
 nobody56:[stamps],apology56:[glass],'onair.speaker56':[vacant],quiet56:[bell]
}
type Cue56={key?:string;where?:string;sound?:string;text?:string;op:string}
export function look56(active:string|undefined,cue:Cue56|null,t:number,duration:number,still:boolean):View|undefined{
 if(!cue||active!=='sworn56')return
 let id=cue.key||cue.where
 if(!id&&cue.op==='say'){
  if(cue.sound==='drip')id='rain56'
  else if(cue.text?.startsWith('テープ'))id='reel56'
  else if(cue.text?.startsWith('町じゅう'))id='quiet56'
 }
 if(!id||!shots[id])return
 const [{a,b,bank},index=0,count=1]=shots[id]
 const u=still?.5:smooth(0,1,(index+Math.min(1,t/Math.max(.1,duration)))/count)
 const p=blend(a.from,b.from,u)
 if(!still){
  p[1]+=.00187*sin(u*12.27)
  p[2]+=.00219*cos(u*7.87)
 }
 return {p,q:blend(a.to,b.to,u),l:mix(a.lens,b.lens,u),roll:still?0:bank}
}
