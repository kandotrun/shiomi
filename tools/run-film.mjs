// Offline capture at a fixed cadence. Use the actual collision and grip solver
// with prerecorded control inputs. Smooth the aim across the four turns.
import {chromium} from 'playwright'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import {shaftTest} from '../tests/move.mjs'
import {timing} from '../src/audio/timing.js'
import {clamp,lookAt,mix,PI,abs,smooth,floor,sin,cos} from '../src/core/math.js'
const out=process.env.CUT||'.work/flight/',fps=30,rate=44100,W=Number(process.env.W)||1152,H=W*9/16
const {record,P,g}=shaftTest(60)
const bv=await chromium.launch({args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const page=await bv.newPage({viewport:{width:W,height:H}})
const events=[],push=(...a)=>events.push(a)
const views=[]
function gaze(t,keys){
 let n=1
 while(n<keys.length-1&&t>keys[n][0])n++
 return mix(keys[n-1][1],keys[n][1],smooth(keys[n-1][0],keys[n][0],t))
}
let stride=0,run=0,amp=0,last=0,swing=1
const dt=1/60
const defaults={temporal:true,a:'shaft',b:null,exposure:.881,feet:[],boat:null}
for(let j=0;j<record.length;j++){
 let [t,p,m]=record[j],q=p.legs
 for(let a of m.effects){
  if(a.type==='anchor')continue
  if(a.type==='land')push(t,q.last||'boot',0,a.strength+.19)
  else push(t,a.type)
 }
 if(t-last>4.66||!j){last=t;push(t+.012,'ring',-.17,.66)}
 let speed=smooth(.02,.083,m.distance)
 amp=mix(amp,m.steps>.005?1:0,1-Math.exp(-dt*9))
 run=mix(run,amp*speed,1-Math.exp(-dt*8))
 let prev=floor(stride);stride+=m.steps/.79
 if(floor(stride)>prev){push(t,m.ground,.147*swing,.641);swing*=-1}
 let bank=q.lean*.61+sin(stride*PI+.373)*.0065*amp
 let bob=sin(stride*PI)*.018*amp,nod=-.221*q.land-.029*q.hand+.0027*cos(stride*2*PI)*amp
 let yaw=0,n=0
 for(let i=-11;i<20;i++){
  let w=1+cos(PI*(i-4)/16)
  yaw+=w*record[clamp(j+i,0,record.length-1)][1].yaw;n+=w
 }
 yaw=yaw/n+sin(t*1.517)*.016
 if(j>=339&&j<=401)yaw=mix(yaw,mix(-1.626,.201,smooth(343,391,j)),smooth(339,351,j)*(1-smooth(393,401,j)))
 if(j>=496&&j<=562)yaw=mix(yaw,mix(1.463,-.499,smooth(500,547,j)),smooth(496,504,j)*(1-smooth(548,562,j)))
 let pitch=gaze(j,[[0,-.178],[35,-.29],[69,-.227],[89,-.326],[112,-.117],[141,-.103],[168,-.561],[189,-.08],[216,-.025],[242,-.371],[280,-.359],[316,-.343],[354,-.426],[391,-.202],[431,-.332],[469,-.377],[506,-.438],[568,-.329],[613,-.189],[675,-.477]])
 views.push({...defaults,x:p.x+cos(yaw)*bob,z:p.z-sin(yaw)*bob,y:p.y+.018*amp*sin(stride*PI*2+.84),ry:yaw,rx:pitch+nod,fov:64+3.47*run+1.82*smooth(0,.321,q.slide),roll:bank,body:{stride,m:q,run},time:t})
}
const pickup=views.length/60,turn=.31+timing.closeNow,opening=turn+.769
const [yaw1,pitch1]=lookAt([P.x,P.y,P.z],[0,1.179,-.32])
const first=views.at(-1)
push(pickup,'pickup');push(pickup+.22,'line.closeNow');push(pickup+turn,'relay')
push(pickup+opening,'connected');push(pickup+opening,'hinge',.02,.761)
push(pickup+opening+1.055,'pot');push(pickup+opening+1.105,'line.closePast')
let finish=opening+1.36+timing.closePast
push(pickup+finish,'boot',.49,1.41);push(pickup+finish+.32,'splash')
for(let j=0;j<60*(finish+1.37);j++){
 let t=j/60,d=smooth(turn,turn+.72,t)
 views.push({...defaults,open:smooth(opening+.13,opening+1.045,t),b:t>=opening?'home':null,x:P.x,z:P.z,y:P.y+.009*sin(t*2.13),ry:mix(first.ry,yaw1,d)-.011*sin(t),rx:mix(first.rx,pitch1,d),fov:mix(first.fov,62,d),time:pickup+t,alpha:1-smooth(finish+.04,finish+.675,t)})
}
const secs=views.length/60
fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(out+'poses.json',JSON.stringify(views))
if(process.env.POSES){await bv.close();process.exit(0)}
console.log('duration',secs,'fps',fps,'events',events.length)
try{
 await page.goto('http://127.0.0.1:46791/studio.html?hd')
 page.on('pageerror',e=>console.log(e.message))
 await page.waitForFunction(()=>window.ready,null,{timeout:60000})
 const bits=await page.evaluate(options=>window.soundtrack(options),{events,secs,rate,track:'signal'})
 if(!process.env.FIX)fs.writeFileSync(out+'snd.pcm',Buffer.from(bits,'base64'))
 let frames=Math.ceil(secs*fps)
 for(let i=0;i<frames;i++){
  if(process.env.FIX&&!(i>=169&&i<209||i>=248&&i<287))continue
  const path=out+String(i).padStart(5,0)+'.jpg'
  if(fs.existsSync(path)&&!process.env.FORCE)continue
  let o=views[Math.floor(i*60/fps)]
  let result=await page.evaluate(o=>window.shot(o),o)
  if(result.error)throw Error(result.error)
  fs.writeFileSync(path,Buffer.from(result.data,'base64'))
  if(i%40===0)console.log(i+'/'+frames,'elapsed per frame',result.ms)
 }
 if(!process.env.FIX)execFileSync('ffmpeg',['-loglevel','error','-y','-framerate',''+fps,'-i',out+'%05d.jpg','-f','s16le','-ar',''+rate,'-ac','2','-i',out+'snd.pcm','-c:v','libx264','-preset','medium','-crf','17','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','faststart','releases/shiomi-run.mp4'])
}finally{await bv.close()}
