import {bottleParts} from '../place/mikan61.ts'
import {openParts,shopMotion61} from '../place/shop61.ts'
import {lastPieces60} from '../place/negatives60.ts'
import {dialParts57,dialMotion57} from '../place/rotary57.ts'
import {phaseParts57,wind57} from '../place/lastline57.ts'
import {supperPieces} from '../place/table58.ts'
import {boothParts56,boothMotion56} from '../place/onair56.ts'
import {consoleParts56,panelMotion56} from '../place/faders56.ts'
import {parts55} from '../place/aloft55.ts'
import {mechanismParts47,carousel47} from '../place/clockCase47.ts'
import {frame49,sashSize49,rabbit49,rocking49} from '../place/kitchen49.ts'
import {span51} from '../play/project51.ts'
import {screenParts} from '../place/screening51.ts'
import {bridgeGate50} from '../place/roll50.ts'
import {rig49} from '../place/sheave49.ts'
import {cable49,sheave49,centre49,wheelRadius49} from '../play/hoist49.ts'
import {line48,stair48} from '../play/tread48.ts'
import {timeParts} from '../place/timeBell.ts'
import {lanternParts} from '../place/lantern52.ts'
import {choirParts} from '../place/seaReel.ts'
import {lowerParts} from '../place/underpass.ts'
import {farParts14,receiver14} from '../place/handset.ts'
import {kelpBass14} from '../place/perch.ts'
import {post14Parts,contacts14} from '../place/relay14.ts'
import {wear41,flap41,buoyancy41} from '../place/heavyShoes.ts'
import {bathMechanism41,drainMotion41} from '../place/numberDial.ts'
import {delayParts,drawDelay} from '../place/delayStand.ts'
import {analysisParts,analysisMotion} from '../place/reader.ts'
import {eyeletParts,hand41} from '../place/childLock.ts'
import {latchParts,openingMotion} from '../place/lock.ts'
import {genkanSlide,homeParts} from '../place/genkan.ts'
import {pair00,afterWind} from '../place/clothes.ts'
import {streetParts} from '../place/beach.ts'
import {mailParts,mailMotion,keyMovement} from '../place/latch.ts'
import {pressurePlate, wetTracks, drumTurn} from '../place/gangway.ts'
import {fallingCoin} from '../play/change.ts'
import {runMill} from '../place/return03.ts'
import {mat4,mat,pose,pt,PI,TAU,half,sin,cos,rand,abs,smooth,clamp,max,min,X,Y,Z,zero} from '../core/math.ts'
import {boardingParts,boardingMotion} from '../place/boarding.js'
import {pondMotion,pondParts,festivalParts} from '../place/festival.ts'
import {harborParts} from '../place/harbor.js'
import {schoolParts} from '../place/school.js'
import {phaseTravel} from '../play/phase.js'
import {M,lamp,solid,trace,decal} from './mesh.ts'
import {doorLeaf} from '../place/fittings.js'
import {boat,receiver,stool,cordOn,cordOff} from '../place/objects.js'
import {P} from '../place/type.ts'
import {hands} from './body.js'
import {instrumentMotion,instrumentParts} from '../place/instruments.js'
import {closeMeshes,closeParts} from '../place/close.js'
import {diverMeshes,bellman} from '../cinema/bellman.ts'
import {puppetMeshes,puppetShow} from '../cinema/puppets.js'
import {theatreParts} from '../place/theatre.js'
import {editMeshes,editMotion} from '../place/reels.js'
import {studioParts,castDolls} from '../place/studio.js'
import {tallyParts,tallyMotion} from '../place/tallies.js'
import {pendant} from '../place/bell.js'
import {airParts,pistonShow} from '../place/pumping.js'
import {traceMotion,relayParts} from '../place/circuit.js'
import {gaugeMotion,gaugeParts} from '../place/gauges.js'
import {driftParts,estuary} from '../place/littoral.js'
import {bunkParts,talkThrough} from '../place/bunks.js'
import {passageParts} from '../place/duct.js'
import {travel,wirePoint,freight90,wheelRadius,axleHeight} from '../play/trolley.ts'
import {barTilt} from '../play/line.ts'
import {winchParts,haul} from '../place/gantry.js'
import {scaleMotion,scaleParts} from '../place/scale.js'
import {memoryParts} from '../place/tatami.ts'
import {developMotion,darkroomParts,darkActors} from '../place/photograph.ts'
import {cartPath,cartTime} from '../play/proof.ts'
import {twilightParts} from '../place/twilight.ts'
import {refugeParts} from '../place/refuge.ts'
import {wardParts} from '../place/ward.ts'
import {copyingParts,lightMotion} from '../place/carbon.ts'
import {wristParts,wristMotion} from '../place/tagtray.ts'
import {bearingParts,bearingMotion} from '../place/alidade.ts'
import {chartParts,chartMotion} from '../place/chart.ts'
import {pierParts,rescueMotion} from '../place/west.ts'
import {proofParts,proofMotion} from '../place/proof.ts'
import {petitionParts} from '../place/receipt.ts'
import {guestParts,guestMotion,coldPane} from '../place/guest.ts'
import {reservoirParts,pressureMotion} from '../place/reservoir.ts'
import {spindle} from './beacon.ts'
import {towerParts} from '../place/tower.ts'
import {threadParts} from '../place/thread.ts'
import {vaultParts} from '../place/vault.ts'
import {exchangeParts} from '../place/exchange.ts'
import {tillParts,exchangeMoney} from '../place/fare.ts'
import {deckParts,mixMotion} from '../place/console03.ts'
import {trunkParts,trunkMotion} from '../place/trunk.ts'
import {westRoomParts} from '../place/quay.ts'
import {toyParts} from '../place/diverToy.ts'
import {foamParts,drips41} from '../place/basin.ts'
export const parts={...bottleParts,...openParts,...lastPieces60,...supperPieces,...dialParts57,...phaseParts57,...boothParts56,...consoleParts56,...parts55,...lanternParts,...screenParts,bridgeGate50,...rig49,...timeParts,...mechanismParts47,...choirParts,...lowerParts,...farParts14,window14:kelpBass14,...post14Parts,...wear41,...bathMechanism41,...eyeletParts,...analysisParts,...delayParts,...foamParts,...toyParts,...latchParts,...homeParts,tee00:pair00,...streetParts,...mailParts,...tillParts,...westRoomParts,...deckParts,...vaultParts,...trunkParts,...exchangeParts,...threadParts,...towerParts,...refugeParts,...reservoirParts,...guestParts,...petitionParts,...wardParts,...copyingParts,...wristParts,...bearingParts,...chartParts,...pierParts,...proofParts,...twilightParts,...pondParts,...festivalParts,...darkroomParts,...darkActors,...memoryParts,...scaleParts,...winchParts,...bunkParts,...passageParts,...driftParts,...gaugeParts,...relayParts,...airParts,pendant,...tallyParts,...studioParts,...editMeshes,...theatreParts,...puppetMeshes,...boardingParts,...harborParts,...schoolParts,...instrumentParts,...diverMeshes,...hands,...closeMeshes,
 bulkhead:g=>doorLeaf(g,true),shutter:g=>doorLeaf(g,false),
 receiver,boat,stool,
 sheet:g=>g.plane(0,0,0,1,1,M(0,0x314c53,2.13,.271,.414,0,6),X,[0,0,-1]),
 cord:cordOn,shortcord:cordOn,loose:cordOff,
}
for(let j=0;j<4;j++){
 parts['crust'+j]=g=>g.print(0,0,0,j<2?.21:.168,j<2?.321:.224,M(32+(j<2?P.salt14:P.toe14),0xffffff,1,.133,.38,0,5),j%2?X:[-1,0,0],[0,0,-1])
 parts['foot'+j]=g=>g.print(0,0,0,j<2?.214:.269,.347,M(32+(j<2?P.bare:P.boot),0xffffff,1,.158,.23,0,5),j%2?X:[-1,0,0],[0,0,-1])
}
function offset(m,p,y=0,x=0,z=0,s=1){return pose(p,y,x,z,s,mat4.clone(m))}
export function animate(g,i,opt){
 let a=[],t=opt.time||0,open=opt.open??0,up=opt.offhook?.[g.id]??(open>0),k=g.id==='home',w=opt.water?.[g.id]??g.water
 const obj=(mesh,matrix,ex)=>a.push({mesh,matrix,...(mesh==='handPane00'?{translucent:true}:undefined),...ex})
 for(let a of opt.extra||[])if(a.room===g.id)obj(a.mesh,pose(a.p,a.yaw,a.pitch,a.roll,a.size),a.flags)
 if(g.id==='shop61')shopMotion61(g,obj,opt)
 if(g.id==='table58'){
  const f=opt.flags||{}
  if(!i&&open<.999){
   obj('handle58',pose([-1.225*open,0,.018]))
   obj('lock58',pose([1.225*open,0,.018]))
  }
  for(const n of [-1,1]){
   obj('fathersShoes',pose([-.902+.074*n,.078,.365],.084*n,0,0,1.107),{occluder:[0,.021,.077,.056]})
   obj('fathersShoes',pose([.923+.077*n,.078,.483],PI+.142*n,.005,0,1.114),{occluder:[0,.021,.077,.056]})
  }
  // Keep sleeves on the elbow arc. The small wrist anticipates the older one.
  if(opt.wave58!=null)for(const small of [true,false]){
   const d=opt.wave58,st=opt.still58
   const fall=st?0:1-smooth(small?-.04:.47,small?.86:1.28,d)+smooth(small?7.23:6.77,small?8.4:7.85,d)
   const wave=st?.384:sin((small?7.53:5.924)*d-.4)*(.59+.22*cos(2.75*d))
   const p=small?[-.891,1.415-.444*fall,3.976]:[-1.193,1.552-.538*fall,3.897]
   p[0]+=wave*(small?.036:.073)
   p[1]+=wave*.008
   const fore=pose(p,PI,0,.224*wave+(small?-.208:.28),small?.671:1)
   obj(small?'littleSleeve58':'oilskin58',offset(fore,[0,0,0],0,half+.186+.013*wave))
   const wrist=offset(fore,[0,0,0],-.271+.158*wave,0,.272*wave-.045*fall)
   obj(small?'smallHand58':'reach',offset(wrist,[0,0,0],0,half+.277-.061*wave))
  }
  const swing=.032*sin(t*4.14)+.007*sin(t*16.21)
  obj(f.also58?'pencil58':'growth58',pose(g.points.names58,PI*.5+.001,0,-.003),{noShadow:true})
  obj('bells58',pose(g.points.chime58,t*.44,.055+.014*sin(t*5),swing))
  obj('spin58',pose(g.points.mill58,-PI*.5,0,-.4-.522*t-1.349*sin(.4*t)))
  obj('stool',pose(g.points.stand58,.05),{occluder:[0,.097,0,.163]})
  if(!f.cup58)obj('blueBowl58',pose(g.points.tea58),{occluder:[0,.026,0,.068]})
  if(f.served58||f.set58){
   const m=pose([1.059,.823,2.294],.021)
   obj('hotRice58',m,{occluder:[0,.027,.086,.039]})
   obj('soup58',m,{occluder:[-.026,.028,-.066,.033]})
  }
 }
 for(let l of g.phases){
  if(!l.mesh)continue
  let n=phaseTravel(l.test,opt.flags,open)
  if(l.mesh==='sill51'&&n){
   const h=opt.runout51??2
   const d=1-smooth(.069,1.694,h)
   obj(l.mesh,offset(l.matrix,[0,-.054*d,-.5*span51*d],0,0,0,[1,1,1-d*.998]))
   continue
  }
  if(l.mesh==='supply53'||l.mesh==='takeup53'){
   // 16 mm, 24 frames per second. Opposite sides of the gate carry
   // the same length per second, despite the different spindle radii.
   const length=opt.stock53??0
   obj(l.mesh,offset(l.matrix,[0,0,0],length/(l.mesh==='supply53'?.1376:.07537)))
   continue
  }
  if(l.mesh==='yen404'&&n&&opt.receipt53!=null){
   const a=opt.receipt53
   const k=1-smooth(.16,1.126,a)
   const flick=(a>=.186&&a<2.3)?Math.exp(-3.19*(a-.186))*Math.sin((a-.186)*36):0
   obj(l.mesh,offset(l.matrix,[.107*k,.0081*Math.abs(flick),-.311*k],k*2.824,0,.693*flick))
   continue
  }
  if(l.mesh==='seat52'&&n&&opt.pair52!=null){
   const second=l.matrix[14]>5.805
   const clock=opt.pair52-(second ? .591 : 0)
   if(clock<0)continue
   const k=1-smooth(0,.673,clock)
   const wobble=clock<.673?0:.038*Math.sin(20*(clock-.673))*Math.exp(-5.6*(clock-.673))
   obj(l.mesh,offset(l.matrix,[k*(second?-.263:.261),.44*k+.213*Math.abs(wobble),.116*k],0,-.29*k,.11*k+wobble))
   continue
  }
  if(l.mesh==='chairs51'&&n&&opt.carry51!=null){
   const move=smooth(0,.617,opt.carry51)
   if(move<1)obj(l.mesh,offset(l.matrix,[0,move*.841,move*.316],0,.48*move))
   continue
  }
  if(l.mesh==='mouth49'){
    const h=opt.raising49??(opt.flags?.hoisting49?3:0)
    obj(l.mesh,offset(l.matrix,[0,-1.826*smooth(.108,1.279,h),0]))
    continue
  }
  if(l.mesh==='stile48'){
    const h=opt.stile48??(opt.flags?.gate48?3:0)
    const r=smooth(.071,1.261,h)
    obj(l.mesh,offset(l.matrix,[0,0,0],0,0,r*(half+.024*sin(19*h)*Math.exp(-max(0,h-1.114)*4))))
    continue
  }
  if(l.mesh==='bridge48'){
    obj(l.mesh,n===1?l.matrix:offset(l.matrix,[0,0,0],0,0,-half*(1-n)))
    continue
  }
  if(l.mesh==='leftLeaf00'){
    obj(l.mesh,offset(l.matrix,genkanSlide(opt.sliding00??(opt.flags?.openHouse00?4:-1))))
    continue
  }
  if(l.mesh==='passScreen14'){
   const h=opt.east14??(opt.flags?.stopAbove14?8:0)
   const lift=smooth(.04,1.713,h)
   const wobble=lift===1?0:sin(43*h)*.0069
   // Shutter winds up onto the hidden spool below the visitor's feet.
   obj(l.mesh,offset(l.matrix,[0,-lift*2.021+wobble,0]))
   continue
  }
  if(l.mesh==='lift14'){
    const t=opt.liftTime14??(opt.flags?.westGate14?4:0)
    const angle=smooth(.081,1.573,t)*(1.629+.012*sin(14*t)*Math.exp(-max(0,t-1.474)*5))
    obj(l.mesh,offset(l.matrix,[0,0,0],0,0,angle))
    continue
  }
  if(l.mesh==='gateArm40'){
    const open=opt.service40??(opt.flags?.service40?2:-1)
    const angle=smooth(.187,1.525,open)
    const R=-1.569*angle+.018*sin(open*13.31)*angle*Math.exp(-max(0,open-1.48)*6.79)
    obj(l.mesh,offset(l.matrix,[0,.632*(1-cos(R))+.062*sin(R),.062*(1-cos(R))-.632*sin(R)],0,R))
    continue
  }
  if(l.mesh==='span40'){
    obj(l.mesh,offset(l.matrix,[0,l.drop[1]*(1-n),0]))
    continue
  }
  if((l.mesh==='beam03'||l.mesh==='drum03')&&opt.flags?.aligned03){
   const arm=opt.exchangeArm??2.182
   const advance=l.test.startsWith('!')?1-smooth(0,1.099,arm):smooth(.378,l.mesh==='drum03'?2.057:1.662,arm)
   const r=advance-.0131*sin(advance*21)*sin(advance*PI)
   if(advance>.001)obj(l.mesh,offset(l.matrix,[0, (l.test.startsWith('!')?-6.919:-5.719)*(1-r),0]))
   continue
  }
  if(l.mesh.startsWith('wing90')){
   // The pivot is the left-hand threshold, fixed in place throughout the call.
   obj(l.mesh,offset(l.matrix,[-1.316,0,0],0,0,(1-n)*half))
   continue
  }
  if(n>.001)obj(l.mesh,n>=1?l.matrix:offset(l.matrix,l.drop.map(x=>x*(1-n))))
 }
 if(g.id==='choir'){
  const [wx,wy,wz]=frame49
  const u=opt.close49??(opt.flags?.shut49?3:0)
  const drawn=smooth(.202,1.589,u)+.012*sin(26*(u-1.589))*Math.exp(-9*max(0,u-1.589))*smooth(1.588,1.643,u)
  obj('sash49',pose([wx+.039,wy+1.565,wz-.541+sashSize49*drawn],-half))
  const tilt=rocking49(opt.rattle49||0)
  const [rx,ry,rz]=rabbit49
  obj('cup49',pose([rx,ry+.086*Math.abs(tilt),rz+tilt*.084],-half,PI,tilt))
  const at=sheave49(opt.body?.m)
  const [x,y,z]=centre49
  obj('yoke49',pose(cable49(at)))
  for(const s of [-1,1])obj('ring49',pose([x,y,z+s*1.252],0,0,-at/wheelRadius49))
 }
 if(g.id==='choir'&&opt.pip48&&(opt.flags?.fatherHere572||opt.flags?.guestHere572)){
  // The player leaves the father's boots *behind* on the wet keys.
  // After passing the second suit there are also two small right feet
  // in front, just ahead of the player's own step.
  const {n,when}=opt.pip48,child=opt.flags.guestHere572
  for(let i=0;i<n&&i<3;i++){
   const a=stair48[i]
   const count=child?4:2
   for(let k=0;k<count;k++){
    const q=i<n-1?1:smooth(.103+k*.156,.217+k*.156,when)
    if(q<.001)continue
    const tiny=k>=2,dx=tiny?.14-.426*k:.794-k*.631
    const size=tiny?.659:1.122
    obj('foot'+(tiny?1:k+2),pose([a.x+dx,a.h+.014,line48+(tiny?.486:-.538)+.123*(k%2?1:-1)],
      half+(k%2?.132:-.091),0,0,[q*size,1,size]),{noShadow:true,noMirror:true})
   }
  }
 }
 if(g.id==='shaft'){
  const h=opt.east14??(opt.flags?.stopAbove14?8:-1)
  if(h>=0){
   const pace=[[.196,26.618,-1.253],[.633,26.483,-1.31],[1.143,26.365,-1.28],[1.613,26.131,-1.119],[2.151,26.057,-.945],[2.596,25.737,-.45],[2.748,25.316,-.202],[2.777,24.96,.037]]
   let n=0
   for(let [x,z,yaw]of pace){
    const progress=smooth(0,.239,h-.588-n*.313)
    if(progress>.009)obj('foot1',pose([x,-.753,z],yaw,0,0,[.73*progress,.71,.765*progress]))
    n++
   }
  }
  const c=opt.car14
  if(c){
   const [x,y,z]=c.slot
   obj('tram14',pose(c.slot,0,0,0))
   obj('shackle14',pose(c.hook,0,0,0))
   for(const i of [-1,1])obj('chain14',pose([x+i*.061,y-.338,z],0,0,0,[1,.255+c.drop,1]))
  }
 }
 if(g.id==='post14'){contacts14(obj,opt.trip14??-1);return a}
 dialMotion57(g,obj,opt,open)
 wind57(g,obj,opt)
 boothMotion56(g,obj,opt)
 if(g.def.macro){panelMotion56(g,obj,opt);drawDelay(g,obj,opt);analysisMotion(g,obj,opt);hand41(g,obj,opt);openingMotion(g,obj,opt);exchangeMoney(g,obj,opt);mixMotion(g,obj,opt);trunkMotion(g,obj,opt);lightMotion(g,obj,opt);wristMotion(g,obj,opt);bearingMotion(g,obj,opt);chartMotion(g,obj,opt);proofMotion(g,obj,opt);pondMotion(g,obj,opt);developMotion(g,obj,opt);scaleMotion(g,obj,opt);traceMotion(g,obj,opt);gaugeMotion(g,obj,opt);tallyMotion(g,obj,opt);editMotion(g,obj,opt);closeParts(g,obj,opt);instrumentMotion(g,obj,opt);boardingMotion(g,obj,opt);return a}
 if(g.id==='basin'){
  drips41(obj,t,open,opt.drainTime41,opt.back41)
  drainMotion41(obj,opt.drainTime41)
 }
 if(g.id==='archive')runMill(obj,opt.returnOffset||0)
 const bodyMotion=g.id==='basin'&&buoyancy41(opt.back41??-1,opt.flags?.floatUp41)
 for(let {id,mesh,matrix:m} of g.actors){
  if(opt.grasp14!=null&&(id==='hook'||id==='cord')){
   if(id==='hook')receiver14(obj,opt.grasp14)
   continue
  }
  if(bodyMotion&&(id==='idol41'||id==='hole41'||id==='openBoot41'||id==='trim41'))m=mat4.multiply(mat(),bodyMotion,m)
  if(g.id==='basin'&&flap41(id,m,obj,offset,opt.flap41??-1,opt.screw41??-1))continue
  if(id==='stud41'&&opt.flags?.drain41){
    obj(mesh,offset(m,[0,-.244,.021]))
    continue
  }
  if(id==='loose41'&&opt.flags?.keepBolt41)continue
  if(mesh==='handPane00'){
    if(id.startsWith('throughBath')){
     const delay=id==='throughBath00'?0:1.077,elapsed=(opt.steamHands00??-1)-delay
     const rise=smooth(.019,.586,elapsed)
     if(rise>0)obj(mesh,offset(m,[0,-.146*(1-rise)-.041*smooth(1.3,3.9,elapsed),0],0,0,0,[id==='throughBath00'?-1:1,rise,1]))
    }else{
     const elapsed=(opt.sliding00??(opt.flags?.openHouse00?4:-1)),adult=id==='adultPrint00'
     const rise=adult?smooth(1.882,2.591,elapsed):smooth(.04,1.194,elapsed)
     if(rise>.001)obj(mesh,offset(m,[0,-.063*(1-rise),0],0,0,0,[adult?-1:1,rise,1]))
    }
    continue
  }
  if(id.startsWith('damp00')){
    const k=Number(id.at(-1))
    if((opt.steamHands00??-1)>2.63-.348*k)obj(mesh,m)
    continue
  }
  if(mesh==='tee00'){
    const wave=afterWind(t,opt.loose00??(opt.flags?.peg00?7:-1))
    obj(mesh,offset(m,[0,0,0],0,-wave))
    continue
  }
  if(mesh==='lid00'||mesh==='keyTray00'||mesh==='old00'||mesh==='new00'){
    const t=opt.box00??(opt.flags?.openPost00?4:-1)
    const {tilt,tray}=mailMotion(t)
    if(mesh==='lid00')obj(mesh,offset(m,[0,0,0],0,tilt))
    else if(mesh==='keyTray00')obj(mesh,offset(m,[0,0,tray]))
    else{
      const i=mesh==='old00'?0:1, drop=keyMovement(i,t)
      const gone=opt.flags?.[i?'newKey00':'saltKey00']?smooth(0,.395,opt.takeKey00??1):0
      if(drop&&gone<1)obj(mesh,offset(m,[0,drop.y+.114*gone,tray+drop.z+.385*gone],drop.yaw,-.163*gone,drop.roll+.351*gone))
    }
    continue
  }
  if(mesh==='tongue14'||mesh==='strike14'||mesh==='plateBell14'){
    const v=opt.ear14
    if(mesh==='tongue14'){
     const h=v?.pins?.[Number(id.at(-1))]??(opt.flags?.stopAbove14?1:0)
     obj(mesh,offset(m,[0,h*.143,0]))
    }else if(mesh==='strike14')obj(mesh,offset(m,[0,0,0],0,-.115-(v?.hammer??0),.035))
    else if((v?.pulse??0)>.031){
     const q=v.pulse
     obj(mesh,offset(m,[0,0,.0026],0,0,0,Math.sqrt(q)))
    }
    continue
  }
  if(id==='tally14'){
    const t=opt.pressKg14??(opt.flags?.weight14?5:-1)
    const when=opt.flags?.rider14?t:min(t,.973)
    obj(mesh,offset(m,[0,0,0],0,drumTurn(when)))
    continue
  }
  if(mesh==='drum40'){
    const t=opt.tally40??(opt.flags?.yardLand40?4:-1)
    obj(mesh,offset(m,[0,0,0],0,drumTurn(t)))
    const q=opt.third40??(opt.flags?.yardLand40?5:-1),b=pressurePlate
    for(const [n,dx,dz,r,size] of wetTracks){
      if(q<(n<2?0:-.998))continue
      const scale=n<2?smooth(0,.097,q):1
      if(scale>.02)obj('foot'+n,pose([b.x+dx,b.top+.003,b.z+dz],r,0,0,[size*scale,1,size*(.64+.36*scale)]),{noShadow:true,noMirror:true})
    }
    continue
  }
  if(mesh==='pennyDrawer40'||id.startsWith('refund40')){
    const cur=opt.change40??(opt.flags?.returned40?6:-1)
    if(mesh==='pennyDrawer40')obj(mesh,offset(m,[0,0,.113*(smooth(.039,.423,cur)-1)]))
    else{
      const coin=fallingCoin(Number(id.at(-1)),cur)
      if(coin)obj(mesh,offset(m,[coin.x,coin.y,coin.z],coin.yaw,coin.tilt,0))
    }
    continue
  }
  if(mesh==='hood40'){
   const ago=opt.bellOpen40??(opt.flags?.bellUp40?4:-1)
   const tilt=smooth(.09,1.15,ago)
   obj(mesh,offset(m,[0,0,0],-1.944*tilt-.098*Math.sin(tilt*PI)+.038*tilt*Math.sin(14*ago)*Math.exp(-max(0,ago-1)*2.61)))
   continue
  }
  if(mesh==='clockOut40'||mesh==='star40'){
   const a=opt.clock40??(opt.flags?.stamped40?4:-1)
   if(mesh==='star40'){
    if(a>.981)obj(mesh,m)
   }else{
    const lift=smooth(.0,.35,a)-smooth(1.672,2.211,a)
    const move=smooth(.263,.814,a)-smooth(1.406,1.968,a)
    const press=smooth(.777,.983,a)-smooth(1.163,1.357,a)
    obj(mesh,offset(m,[.164*move,.144*move,.258*lift-.199*press],move*-half,0,.061*lift))
   }
   continue
  }
  if(mesh==='mantleWindow40'){
    const open=opt.westSash??(opt.flags?.liftSash40?1:0)
    obj(mesh,offset(m,[id==='shutterFar40'?-1.237*open:-2.459*open,0,0]))
    continue
  }
  if(mesh==='punchIn03'){
   if(Number(id.slice(-1))<(opt.recordCount??0))obj(mesh,m,{noShadow:true})
   continue
  }
  if(mesh==='tin03'||mesh==='leaf03'){
   const phase=m[12]*.41+m[14]*.208
   const wave=1.623*t+phase
   obj(mesh,offset(m,[.061*sin(wave*.389),.004+.0056*sin(wave),.118*cos(wave*.253)],.154*sin(.59*wave),.022*cos(wave),.026*sin(wave*.681)))
   continue
  }
  if(mesh==='flange03'){
   const feed=id==='feed03'
   const distance=opt.spoolLength??.044*t
   obj(mesh,offset(m,[0,0,0],(feed?-.267:.443)-distance/(feed?4.589:2.527)))
   continue
  }
  if(mesh==='ripCord02'||mesh==='ratchet02'){
   const v=opt.ripTime??(opt.flags?.released02?3:0)
   const u=clamp(v/.287),grip=(u*u*(3-2*u))
   const w=grip*(1.031-.328*(1-Math.exp(-max(0,v-.287)*9.1)))+.131*sin(max(0,v-.287)*22)*Math.exp(-3.675*v)
   const swing=.064*sin(3.151*t)+grip*.442*sin(7.48*v)*Math.exp(-2.41*v)
   if(mesh==='ratchet02')obj(mesh,offset(m,[0,0,0],0,w))
   else obj(mesh,offset(m,[0,-sin(w)*.246,.246*cos(w)],.109*sin(t*1.331),swing,-.423*swing))
   continue
  }
  if(mesh==='watch02'){
   const slow=opt.flags?.heard02?.098:.41
   obj(mesh,offset(m,[0,0,0],slow*sin(t*1.937+.61+.083*sin(t*.724))-.078,.017*cos(t*1.934)))
   continue
  }
  if(mesh==='signalGlass'&&!up)continue
  if(mesh==='freight90Rig'){
   const {u,sway}=travel(opt.body?.m,id,opt.flags?.landed90)
   const p=wirePoint(freight90,u)
   const tilt=Math.atan(freight90.initialSlope+u/freight90.tension)
   const axle=offset(m,p,0,0,tilt)
   obj(mesh,axle)
   obj('trolleySling',offset(m,p,0,0,sway))
   for(const x of [-.189,.189])obj('trolleyWheel',offset(axle,[x,axleHeight,0],0,0,-u/wheelRadius))
   continue
  }
  if(mesh==='lensWheel'){obj(mesh,offset(m,[0,0,0],spindle(t))); continue}
  if(mesh==='stormLamp'){
   const j=Number(id.slice(10))
   const sway=Math.sin(t*2.321-j*.387),angle=.188*sway+.042*sin(3.766*t-j*.817)
   const side=.12-.14*sin(t*1.14-j*.193)
   const gone=opt.procession!=null&&j>0&&j>=opt.procession
   obj(gone?'outLamp':mesh,offset(m,[.593*sin(side),.315*(side*side+angle*angle),-.603*sin(angle)],angle*.71,angle,side))
   continue
  }
  if(id==='windClip'||id==='windClip2'){
   let m1=t+(id==='windClip2'?.783:0)
   const air=.438+.374*cos(.921*m1)+.156*sin(1.743*m1)
   obj(mesh,offset(m,[0,0,0],-.719*cos(m1*1.477),air*.18*cos(3.832*m1),.113*air*sin(5.104*m1)))
   continue
  }
  if(id==='isobeStep'||id==='tinyStool'){
   const west=id==='isobeStep', rolling=opt.cart?.side===(west?'west':'east')
   const q=rolling?clamp(opt.cart.t/cartTime):opt.flags?.[west?'westMoved':'eastMoved']?1:0
   const p=q*q*(3-2*q)
   const bob=sin(PI*q)
   obj(mesh,pose(cartPath(west,cartTime*q),west?-.236+1.743*p:-.47-.971*p-.231*sin(PI*p),.025*bob*sin(PI*19*p),.071*bob*sin(PI*10*p)))
   continue
  }
  if(id==='votive'){
   const k=Math.max(0,Math.min(1,(opt.looking||0)*.524))
   const dir=opt.flags?.boatAlone?-1:1
   const progress=k*k*(3-2*k)
   obj(mesh,offset(m,[dir*.519*progress+.026*sin(t*.789),.0034*sin(t*2.191),.066*cos(t*.771)],-.346*progress*dir,.032*sin(3.4*t),.029*cos(4*t)))
   continue
  }
  if(id.startsWith('crossMask')||id.startsWith('stall')){
   const far=id.startsWith('crossMask'),n=Number(id.slice(far?9:5))
   const k=opt.flags?.lanternSent?Math.max(0,Math.min(1,((opt.looking??4)-n*.063)*1.695)):0
   const angle=far?(PI+.253*(n-2.43)):-1.284
   obj(mesh,offset(m,[0,.019*sin(n+2*t)*k,far?.113*(1-2*k):.037*k],angle*k*k*(3-2*k),-.43*k,.326*sin(3*t+4*n)*k))
   continue
  }
  if(id==='movingPrint'){
   if(!opt.flags?.printed||opt.flags?.myPostcard)continue
   let row=opt.tray??0
   let k=opt.startPrint??0
   let height=sin(PI*k)
   let prev=row===0?0:row===1?0:row-2
   let next=max(0,row-1)
   obj(mesh,offset(m,[-(prev*(1-k)+next*k)*1.202,.011+.178*height,.081*height],sin(k*PI)*.267-.086,-.213*height,.317*height,1))
   continue
  }
  if(id.startsWith('airDry')){
   const n=Number(id.slice(6))
   const slant=.241*sin(t*1.857+n*.547)+.072*cos(t*3.086+n*2.131)
   const lost=opt.flags?.negativeTurn||opt.flags?.lightLeft
   const side=opt.chemTurn??(lost?1:0)
   const dry=mesh==='strip35'
   const swing=clamp(side*1.23-.211*((n*.447%1)))
   const k=swing*swing*(3-2*swing)
   const opened=k>=.47&&!dry
   obj(opened?(opt.flags?.lightLeft?'pin11':'pin2'):(!dry&&opt.flags?.lightLeft?'pin2':mesh),offset(m,[0,0,0],slant*.326+TAU*k,slant*(dry?.44:1),.044*sin(n+t*1.94)))
   continue
  }
  if(mesh==='fathersShoes'){
   const n=id==='sandalL'?1:-1
   const slide=opt.pair??(opt.flags?.dadShoes?1:0)
   const q=Math.min(1,Math.max(0,slide*1.74-(n>0?.74:0)))
   obj(mesh,offset(m,[-n*.064*q,.081*sin(q*PI),-.191*q],(n>0?.557:-.424)*(1-q)+PI*q,0,-.13*n*sin(q*PI),1.36))
   continue
  }
  if(id==='panel1'||id==='panel2'){
   const open=opt.fusuma??(opt.flags?.unlatched?1:0)
   const tap=opt.rap
   let shake=0
   if(tap){
    const beats=tap.face==='whiteBird'?[.88,1.11]:tap.face==='branch'?[.71,.97,1.27]:[.173,.227,.417]
    for(let b of beats){
     let age=tap.t-b
     if(age>0)shake+=Math.exp(-14*age)*sin(age*47)*(tap.face==='shoal'?.024:.009)
    }
   }
   obj(mesh,offset(m,[(id==='panel1'?-1:1)*.9204*open,0,shake]))
   continue
  }
  if(id.startsWith('glass')||id==='hisPhoto'&&opt.flags?.photograph)continue
  if(mesh==='rotor63'){obj(mesh,offset(m,[0,0,0],t*6.282+.737*sin(t*1.826)));continue}
  if(mesh==='signalArm'){obj(mesh,offset(m,[0,0,0],0,0,opt.flags?.bellCleared?-.561:.561));continue}
  if(mesh==='hanger'){
   let line=g.lines.find(row=>row.id===id)
   obj(mesh,offset(m,[0,0,0],0,barTilt(line,opt.body?.m)))
   continue
  }
  if(id==='wirePair'){talkThrough(obj,m,opt);continue}
  if(id.startsWith('classRing')){
   let i=Number(id.slice(9))
   const p=opt.paging||0
   let active=i===12?opt.raised:(!opt.flags?.secondAnswer||i!==(opt.quietDesk||0))&&(opt.flags?.pickedUp||p>i)
   let w=active?Math.min(1,(p>i?(p-i)*2:1)):0
   w=w*w*(3-2*w)
   obj(mesh,offset(m,[.022*w,.151*sin(w*PI)-.116*w,.238*w],-.419*w,.252*w,1.97*w))
  }else if(id==='pendant'){
   let t=opt.chain||0
   obj(mesh,offset(m,[0,0,0],0,-.19*sin(t*3.827)*Math.exp(-.286*t),.75*sin(t*3.827)*Math.exp(-.214*t)))
  }else if(id==='hook'){
   if(!up)obj(mesh,opt.cradle?offset(m,[0,opt.cradle,.0],0,0,opt.cradle*2):m)
   else if(!k)obj(mesh,offset(m,[-.05,-.107,.462],.323,.718,.017))
  }else if(id==='cord'){
   if(!up||mesh==='shortcord')obj(mesh,m)
   else obj('loose',m)
  }else if(id==='hatch'){
   if(!i&&open<.999)obj(mesh,offset(m,[0,open*2.48,0]))
  }else if(id==='step'){
   let p=opt.placed?g.points.placed:null
   obj(mesh,p?pose(p,.16):m)
  }else obj(mesh,m)
 }
 pistonShow(g,obj,opt)
 haul(g,obj,opt)
 puppetShow(g,obj,opt)
 carousel47(g,obj,opt)
 castDolls(g,obj,opt)
 if(!i&&!g.def.mini&&!g.def.arrival&&g.id!=='table58'&&g.id!=='night'&&!g.actors.some(q=>q.id==='hatch')&&open<.999)obj(g.isSea?'bulkhead':'shutter',pose([0,2.48*open,.021]))
 if(opt.boat&&g.id==='night'){
  let [x,z]=opt.boat
  obj('boat',pose([x,max(.003,w)+sin(t*3)*.004,z],-.516+sin(t*.7)*.09,.054*sin(t*1.88),.043*sin(t*2.03)))
 }
 for(let d of opt.divers||[])if(d.room===g.id)bellman(obj,d,t)
 for(let f of opt.feet||[])if(g.id===f[0]){
  let [_,x,z,n,r=0]=f
  obj('foot'+n,pose([x,k?.082:.002,z],r),{noShadow:true,noMirror:true})
 }
 estuary(g,obj,opt)
 pressureMotion(g,obj,t,w)
 rescueMotion(g,obj,t)
 guestMotion(g,obj,opt)
 coldPane(g,obj,opt)
 for(let part of g.actors)if(part.id.startsWith('glass')){
  let m=part.matrix
  if(part.id==='glassFar40'||part.id==='glassNear40'){
   m=mat4.clone(m)
   m[14]+=(part.id==='glassFar40'?1.237:2.459)*(opt.westSash??(opt.flags?.liftSash40?1:0))
  }
  obj(part.mesh,m,{translucent:true,noShadow:true,noMirror:true})
 }
 return a
}
