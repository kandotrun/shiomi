// Record controller input, never set coordinates while playing a route.
import {relayDelay} from '../src/play/splice46.ts'
import {connect} from '../src/play/director.js'
import {tester} from './move.mjs'
import {strict as assert} from 'node:assert'
const routes={}
export function walk(id,steps,cp,starting=0){
 routes[id+(!starting?'':'_'+starting)]=(fps=60,assist=false)=>{
  const a=tester(id,starting,fps,assist),{s,P,result,go,aim,once,pause,hop}=a
  const use=(axis,sign,target,spec={})=>go(p=>(p[axis]-target)*sign>=0,spec)
  function exec(code){
   for(const row of code){
    if(Array.isArray(row)){aim(...row);continue}
    const [op,ch]=row,spd=ch==='+'?1:-1
    if(op===':')s.flags[row.slice(1)]=true
    else if(op==='_')delete s.flags[row.slice(1)]
    else if(op==='#'){connect(s,s.link?null:row.slice(1)||'home');pause(.068)}
    else if(op==='x'||op==='z')use(op,spd,Number(row.slice(2)),row.includes('d')?{duck:true}:{})
    else if(op==='j')hop()
    else if(op==='k'){
      hop(false)
      const delay=Number(row.slice(1))||.141
      for(let i=1;i<Math.ceil((delay+relayDelay)*fps);i++)once({hold:true})
      connect(s,s.link?null:'studio')
      go(p=>p.legs.grounded,{hold:true})
    }
    else if(op==='w')pause(Number(row.slice(1))||.231)
    else if(op==='c')once({slide:true,duck:true})
    else if(op==='d')use(ch,row[2]==='+'?1:-1,Number(row.slice(3)),{duck:true})
    else if(op==='a')aim(...JSON.parse('['+row.slice(1)+']'))
    else if(op==='p')pause(Number(row.slice(1))||.721)
    else throw Error(row)
   }
  }
  exec(steps.trim().split(/\s+/))
  if(s.safe?.[id]!==cp)throw Error('expected cp'+cp+' '+JSON.stringify(result()))
  return a
 }
}
walk('post',`
a0,10 z+9.38 w a5.39,10.2 x+2.62 j x+4.82 w
a5.34,22 z+11.88 j z+16.48 j z+19.26 j z+26.41 j z+28.88 w
a-9.25,29.434 x-3.33 j x--.059 c dx--2.179 x--3.41 j x--8.31 w
a-8.818,10.41 z-27.28 j z-22.23 j z-19.327 j z-15.451 j z-10.72 w
`,10)
// Both doors sit on the seam between the music room and the gym.
// Walk out unassisted. The raised return path requires crouching at the lintel.
for(const [name,x,start,end] of [['exit',3.36,10.54,13.17],['return',-4.09,13.17,10.54]]){
 routes['school_'+name]=(fps=60,assist=false)=>{
  const a=tester('school',0,fps,assist)
  Object.assign(a.s.flags,{playedChime:true,pickedUp:name==='return'})
  Object.assign(a.P,{x,y:name==='return'?2.792:1.574,z:start})
  a.aim(x,end)
  a.go(p=>Math.sign(end-start)*(p.z-end)>=0,{run:false,duck:name==='return'},3)
  assert.ok(!a.s.loss)
  return a
 }
}
walk('school',`
:playedChime #post a3.362,38 z+14.002 j z+20.583 j z+25.203 j z+27.081 j z+29.507 w
# a3.11,37 z+31.829 j z+36.013 w a-4.206,36.455 x--3.651 w
:pickedUp #post a-4.091,13.562 z-34.703 j z-27.861 j z-21.181 j z-17.349 c dz-15.127 z-10.804 w.75
`,8,1)
walk('harbor',`
:embark a5.153,15.535 z+14.721 j z+21.482 j z+26.603 j z+30.003 j z+34.173 w a-6,34.545 x-4.217 j x-.55 w
:piloted #post a-5.892,34.543 x--5.487 w a-5.826,12 z-33.489 c dz-30.41 z-28.156 j z-21.973 j z-15.817 j z-8.548 w
`,3,2)
walk('studio',`
:lightsOn a4.814,17 z+6.15 j z+9.373 j z+11.971 j z+14.669 c dz+16.18 z+16.854 w
a-0.71,16.883 x-4.262 j x-1.031 w
:flown a0.23,21 z+18.92 w a-5.121,18.17 x--4.196 w
:cuedReturn #school a-4.817,7 z-18.832 j z-12.488 j z-10.127 j z-5.797 w
`,6,1)
walk('air',`
:tested #bell a4.936,17 z+5.785 j z+11.091 j z+15.490 w
# a4.936,30 z+16.945 j z+22.259 j z+26.373 w
a-4.936,26.514 x-2.646 j x--1.37 w
:stopped a-4.936,26.514 x--4.476 w
a-4.936,16 z-25.148 j z-19.926 j z-15.804 w
#bell a-4.956,4 z-14.497 j z-9.066 j z-4.783 w
`,7,1)
walk('duct',`
:alarms a1.721,3 z-41.834 j z-35.852 c dz-33.78 z-31.663 w
#air a1.719,4 z-28.813 j z-23.337 j z-17.273 j z-12.886 j z-4.625 w
`,5,3)
walk('gantry',`
a5.03,12 z+11.197 j z+17.073 j z+28.731 j z+31.548 w
:winchRaised a-5.03,32.06 x-3.538 j x--.773 j x--4.51 w
a-5.03,14 z-26.026 j z-14.18 j z-7.923 w
`,8,1)
walk('festival',`
#clinic a4.78,24 z+11.596 j z+17.816 j z+21.393 j z+25.986 w
a-5.72,26.342 x-4.127 j x--4.513 w
a-4.78,34.885 z+27.398 c dz+29.022 z+30.081 j z+34.598 w
a0,35.063 x+-.31 w a0,44 z+42.523 w
`,6,1)
walk('festival',`
:lanternSent a0,35.51 z-35.61 w a-4.791,35.011 x--4.412 w a-4.771,14 z-33.544 j z-29.497 c dz-28.012 z-20.428 j z-14.521 j z-11.071 w a0,10.843 x+-.401 w a0,1 z-1.613 w
`,0,6)
walk('intake',`
:ringLevel #summer a5.647,5.57 x+5.34 w
a5.647,18 z+6.221 j z+12.217 j z+17.263 w
# a5.647,34 z+19.192 j z+24.78 j z+29.667 j z+32.166 j z+42.917 j z+45.793 w
:readLevel a-5.847,46.889 x--5.017 w
:releasedWater a-5.67,20 z-44.685 j z-40.009 c dz-38.186 z-37.053 j z-31.448 w
#summer a-5.648,17 z-29.521 j z-23.141 j z-17.651 w
# a-5.65,5 z-16.329 j z-9.977 j z-5.657 w
`,9)
walk('pier',`
:launchLine a5.12,6.319 z+5.69 w a5.12,6.019 x+4.825 w
#intake a5.12,18.214 z+7.081 j z+12.677 j z+16.711 c dz+19.088 w
# a5.12,40 z+21.048 j z+25.851 j z+37.287 j z+40.779 w
:atMast :bellCleared a-6.28,42.061 x--5.741 w
:poleDropped a-6.28,17.881 z-35.011 j z-30.779 j z-28.272 j z-17.381 w
#intake a-6.28,6 z-16.249 j z-10.34 j z-5.483 w
`,10)
walk('ward',`
:wardOn a0,6.661 z+5.168 w a4.428,5.628 x+4.05 w a4.428,12.381 z+11.323 w
#pier a4.426,21 z+12.548 j z+17.994 j z+21.972 j z+25.165 j z+30.411 j z+34.938 w
a4.428,54.147 z+53.282 w a-4.428,53.77 x--4.01 w
:wardReturn a-4.428,34.21 z-42.345 c dz-39.724 z-34.111 w
# a-4.428,24 z-33.132 j z-27.377 j z-15.741 j z-10.923 w
`,9)
walk('refuge',`
:over78 a0,10 z+10.187 w #ward z+11.213 j z+16.339 j z+19.658 w
:dance78 a6.002,19.87 x+1.578 j x+5.583 w a6.002,28.437 z+22.931 c dz+24.739 z+28.068 w
a-3.558,28.437 x-5.348 j x--3.266 w # a-3.558,40.449 z+31.39 j z+36.496 j z+39.991 w
a0,40.435 x+-.428 w a0,55 z+41.623 j z+46.481 j z+56.123 w
`,9)
walk('refuge',`
:return78 a0,50.971 z-51.282 w a-10.82,50.904 x--10.392 w
a-10.82,30 z-45.447 j z-38.684 j z-30.846 j z-27.342 j z-24.933 w
#ward a-10.82,9.315 z-24.059 j z-17.653 j z-9.71 w
a-4.793,9.328 x--9.738 j x--5.23 w a-4.611,4.351 z-5.13 w a3.71,4.474 x+2.691 w
`,15,9)
walk('tower',`
:entered90 #refuge a0,19 z+7.189 j z+12.118 j z+18.632 w
a8,19 x+7.573 w a8,35 z+28.238 j z+34.524 w
# a-8,35 x-6.898 j x-2.153 j x--7.568 w
a-8,19 z-32.936 c dz-30.743 z-28.217 j z-19.542 w
`,10)
walk('tower',`
:entered90 :readWind #refuge a8,19 x+-2.956 j x+1.61 j x+4.421 j x+7.562 w
a8,35 z+26.938 j z+34.574 w
a-7.246,35 x-7.371 j x--3.912 j x--6.781 w a-7.212,27 z-27.311 w
`,17,10)
walk('tower',`
:entered90 :readWind :putItOut90
a-3.793,27 x+-4.175 w a-2.682,29.846 z+29.271 w a0,30.831 x+-.577 w
a2.702,29.752 x+2.293 w a3.86,27 z-27.44 w a10.239,27 x+9.119 j x+54.318 w
`,22,17)
walk('tower',`
:entered90 :readWind :putItOut90 :landed90 :answeredCoat :borrow90
a54.817,1.677 z-21.6 w #refuge z-12.443 w # z-2.257 w
:walkQuiet90 a45,1.677 x-52.39 j x-48.496 j x-46.436 w
:stepLight90 a9.77,1.677 #refuge dx-42.4 dx-37.64 x-35.704 w
# dx-31.741 dx-27.329 dx-25.073 x-22.736 w
#refuge dx-18.68 dx-14.124 dx-11.72 x-10.591 w
:homeward90 # a6.44,1.485 x-6.927 w a3.24,1.554 x-3.661 w
`,30,22)
walk('deep',`
:threaded02 #tower a0,22 z+8.423 j z+14.257 j z+18.749 w
# a0,31 z+20.31 j z+25.884 j z+30.277 w
a0,42 z+31.981 c dz+33.941 z+34.951 j z+39.656 w
`,5)
walk('deep',`
:threaded02 :heard02 a-8.413,39.424 x--8.18 w
#tower a-8.413,21.747 z-37.921 j z-31.48 j z-27.22 w
# :released02 a-8.413,9.75 z-25.755 c dz-23.713 z-22.586 w
#tower z-21.576 j z-15.509 j z-11.156 w
# a-8.413,2.271 z-9.679 j z-4.31 w
`,10,5)
walk('archive',`
 :sleeved03 #deep a0,23.348 z+7.991 j z+13.37 j z+19.051 j z+22.791 w.361 # :wound03 a14.757,23.557 x+2.971 j x+7.371 j x+11.714 j x+14.317 w
 a14.757,33.111 z+27.114 j z+29.223 j z+32.092 w
 a10.777,34.861 x-13.882 j x-10.917 w
 a0,35.151 x-9.647 j x-6.00 w
`,5)
walk('archive',`
 :sleeved03 :wound03 :aligned03 :windowBack03
 a-6.714,35.533 x--6.43 w
 a-10.374,35.579 x--6.829 j x--10.149 w
 a-14.377,33.181 x--11.387 j x--14.106 w
 #deep a-14.377,15.393 z-28.432 c dz-25.524 z-20.651 j z-15.691 w
 # a-10.337,13.134 x+-13.791 j x+-10.631 w
 a-7.117,9.896 x+-9.623 j z-10.317 w
 a-3.821,8.989 x+-7.94 j x+-4.253 w
 a-2.51,4.71 z-8.694 j z-3.289 w
 a0,1.84 z-1.973 w
`,0,6)
walk('waiting',`
:onWharf40 #archive a0,24 z+6.413 j z+11.387 j z+14.728 w
# a0,27 z+16.776 j z+21.846 j z+25.463 w
a5.384,27.891 x+4.931 w.39 a5.433,32.471 z+32.347 w.321
`,4)
walk('waiting',`
:hangUp40 :found40 :sold40 :liftSash40 a-0.16,31.524 x-1.952 w.274 a-3.144,31.46 x--1.201 j w.416
a-2.929,36.664 z+34.481 w.312 a4.217,34.708 x+1.772 w.223 a4.145,31.872 x+2.854 w.316
`,6,4)
walk('waiting',`
:liftSash40 :service40 #archive a7.824,33.631 x+7.411 w.36
a7.818,0 z-32.164 j z-27.906 c dz-26.161 z-24.757 j z-15.867 w
:yardLand40 :recount40 # a4.771,16.488 x-5.671 w.31 a5.211,0 z-15.537 j z-9.918 j z-5.343 w
`,9,6)
walk('shore',`
:wash00 #night a0,18 z+5.693 j z+10.351 j z+15.644 j z+19.042 w
`,2)
walk('shore',`
:wash00 :peg00 a1.439,26.703 z+21.579 j z+26.148 j z+30.877 w
`,3,2)
walk('shore',`
:openHouse00 :peg00 a0.43,32.741 z+33.751 w.351 a0.42,36.913 z+36.081 w
`,4,3)
walk('basin',`
:fromMother41 #ward a0,13.4 z+2.573 j c dz+7.544 z+8.198 j z+12.138 w.45
:turnSeat41 # a-2.96,23.223 z+14.951 j z+20.073 j z+22.823 w
`,2)
walk('shaft',`
:westGate14 a0,5.02 z+4.491 w a-4.272,5.023 x--3.377 w a-4.212,9.611 z+5.587 j z+8.839 w
`,8,7)
walk('shaft',`
:westGate14 :weight14 a-3.449,14.366 z+10.984 j z+15.252 j z+18.676 w
`,9,8)
walk('shaft',`
:westGate14 :weight14 :dripping14 a-1.332,20.912 z+20.704 w.289 a-1.381,26.517 z+21.894 c dz+23.74 z+25.754 w
`,10,9)
walk('shaft',`
:westGate14 :weight14 :dripping14 :steelEar14 :stopAbove14 a2.871,26.228 x+2.524 w a2.917,22.221 z-25.172 w
`,11,10)
walk('shaft',`
:westGate14 :weight14 :dripping14 :steelEar14 :stopAbove14 :dash14 #studio a2.77,4.641 z-22.412 j z-16.13 j z-11.561 c dz-9.878 z-8.214 j z-5.131 w
`,12,11)
walk('choir',`
a-0.591,8.301 z+4.174 j a0.991,12.644 z+8.755 j a2.073,17.819 z+13.38 j z+17.018 w
`,2)
walk('choir',`
a-0.57,40.418 z+37.022 j a0.73,44.38 z+41.006 j z+43.968 w
`,4,3)
walk('choir',`
:taut46 #studio a1.455,22.844 z+19.232 j a-0.344,27.043 z+23.511 k a-1.867,31.17 z+27.641 k a-2.15,35.79 z+31.85 j z+35.34 w
`,3,2)
walk('aloft',`
#lantern a3.353,6.433 z+6.117 w a3.35,12.78 z+8.614 j z+14.088 j z+17.981 w # w.8
`,2)
walk('aloft',`
:land55 a1.651,25.5 z+21.144 j z+24.243 c dz+26.554 a-1.69,31.23 z+27.57 j z+31.018 w
`,3,2)
walk('aloft',`
:land55 a-3.031,36.21 z+32.18 j a-1.18,42.33 z+37.44 j z+41.698 w
`,4,3)
walk('lastline',`
#home a0,12.66 z+8.152 j w a-2.638,18.64 z+14.285 j w
`,2)
walk('lastline',`
:four57 a-5.591,24.69 z+20.274 j w a-6.079,30.714 z+26.36 j w
a-6.012,33 dz+32.219 w a-2.957,37.332 z+33.04 j w
`,3,2)
walk('lastline',`
:zero57 #home a0.117,43.41 z+38.99 j a2.776,49.351 z+45.031 j a2.443,56.012 z+51.234 j w # w1.582
`,4,3)
walk('lastline',`
:zero57 :drop57 a0,63.579 z+58.664 j w
`,5,4)
// end routes
export {routes}
if(process.argv[1]?.endsWith('/routes.mjs')){
 let fails=0
 for(let [id,test] of Object.entries(routes)){
  if(process.argv.length>2&&!process.argv.includes(id))continue
  for(let k of (process.env.ONCE?[60]:[60,90,144,30,24,15,10]))for(let choice of (process.env.ONCE?[false]:[false,true])){
   try{let a=test(k,choice);console.log(id,k,choice,a.result().where,k===60&&!choice?a.result().log:'ok')}
   catch(e){console.log(id,k,choice,e.message.slice(process.env.ONCE?0:-137));fails++}
  }
 }
 if(fails)process.exitCode=1
}
