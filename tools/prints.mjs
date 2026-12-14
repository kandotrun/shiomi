import {createCanvas,loadImage} from '@napi-rs/canvas'
import {TAU,PI,cos,sin,rand,clamp,hypot,floor,abs} from '../src/core/math.ts'
import fs from 'node:fs'
import sharp from 'sharp'
const rng=rand(4005), N=512, manifest={}
let ctx,c
// Atlas layers are square, but the ink is laid out on the actual physical sheet.
// Every type run uses an isotropic point size and can shrink as a whole to fit.
const sheetRatios={
 father:1.5,child:1.5,sunset:1.5,diver:1.5,
 station:3.36,closed:2.451,calls:2,radio:2.6,access:2.6,power:2.6,lift:4.33,shift:3.347,archive:2.6,
 caution:3.52,kitchen:2.6,change:2.6,press:3.04,sea:2.6,east:2.6042,alert:2.6,save:2.6,reel:2.62,
 shaft:2.6042,crossing:2.028,phone:2.4027,shelter:2.6,danger:2.6,
 tapeSide0:2.08427,tapeSide1:2.08427,ledger:.736,machine:1.38,meter:1,bunny:1,clock:1
}
const optics={}
let aspect=1
const cr=(a,b,c,d=1)=>`rgba(${a},${b},${c},${d})`
const place=(x,y,a,fn,s=1)=>{ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(s,s);fn();ctx.restore()}
function bg(f){box(0,0,N,N,f)}
function box(x,y,w,h,f){ctx.fillStyle=f;ctx.fillRect(x,y,w,h)}
function line(x,y,u,v,w,f){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.strokeStyle=f;ctx.lineWidth=w;ctx.stroke()}
function oval(x,y,w,h,f,r=0){ctx.beginPath();ctx.ellipse(x,y,w,h,r,0,TAU);ctx.fillStyle=f;ctx.fill()}
function ring(x,y,r,w,f){ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.lineWidth=w;ctx.strokeStyle=f;ctx.stroke()}
const dot=(x,y,r,f)=>oval(x,y,r,r,f)
function type(t,x,y,size,f,weight=600,font='Noto Sans CJK JP',align='center',maxWidth=510){
 ctx.save()
 ctx.translate(x,y);ctx.scale(1/aspect,1)
 const setSize=h=>{ctx.font=weight+' '+h+'px "'+font+'"'}
 ctx.fillStyle=f;setSize(size)
 const natural=ctx.measureText(t).width
 if(natural>maxWidth*aspect)setSize(Math.floor(size*maxWidth*aspect*10/natural)/10)
 ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(t,0,0)
 ctx.restore()
}
const dir='assets/prints/'
fs.mkdirSync(dir,{recursive:true})
async function make(name,draw,size=384,q=91){
 if(name in manifest)throw Error(name)
 let i=manifest[name]=Object.keys(manifest).length
 aspect=sheetRatios[name]||1
 if(sheetRatios[name])optics[i]=aspect
 let hi=sheetRatios[name]?Math.max(2,Math.ceil(aspect)):1
 c=createCanvas(N*hi,N*hi);ctx=c.getContext('2d');ctx.scale(hi,hi)
 await draw()
 if(sheetRatios[name]){size=512;q=96}
 // Preserve RNG sequence during incremental authoring. Only skip the final
 // image compression for sheets that already exist and have not changed.
 if (process.env.PRINT_FROM && i<Number(process.env.PRINT_FROM) && fs.existsSync(dir+i+'.webp')) return
 await sharp(c.toBuffer('image/png')).resize(size,size).webp({quality:q,alphaQuality:85,effort:4}).toFile(dir+i+'.webp')
}
const album=await loadImage('art/family-album.png')
for(let i=0;i<4;i++){
 await make(['father','child','sunset','diver'][i],()=>ctx.drawImage(album,3+(i%2)*768,3+floor(i/2)*512,762,506,0,0,512,512),512)
 await sharp('art/family-album.png').extract({width:762,height:506,left:3+(i%2)*768,top:3+floor(i/2)*512}).webp({quality:94}).toFile('assets/images/album'+i+'.webp')
}
const tea='#332721',gold='#bd924f',burgundy='#912d1d',ivory='#ede3c5',cyan='#254d56',rust='#a3532b'
await make('dial',()=>{
 dot(256,256,254,ivory);ring(256,256,237,4,tea);ring(256,256,228,1,tea)
 type('汐 見 町',256,137,49,tea)
 line(55,187,457,187,4,tea);line(55,325,457,325,4,tea)
 type('４',256,245,117,tea,800,'Noto Serif CJK JP')
 type('内   線',256,377,52,burgundy);type('S-600',256,428,22,tea)
})
await make('exchange',()=>{
 dot(256,256,255,'#0e0c0c')
 for(let i=0;i<10;i++){
  let a=TAU*(i-1.6)/12
  dot(256+cos(a)*203,256+sin(a)*203,41,'#201f1d')
  type(i===0?'0':String(10-i),256+cos(a)*203,253+sin(a)*203,54,'#f8f2d8',700)
 }
})
await make('meter',()=>{
 bg('#fff2cd')
 for(let i=0;i<2;i++)for(let k=-20;k<=20;k++){
  let a=k*.044,r=305-i*50,l=k%5===0?32:17
  line(256+sin(a)*r,445-cos(a)*r,256+sin(a)*(r-l),445-cos(a)*(r-l),k%5===0?4:2,k>12?burgundy:tea)
  if(!i&&k%5===0)type(String(k+20),256+sin(a)*(r+44),445-cos(a)*(r+44),32,k>12?burgundy:tea)
 }
 type('VU',256,300,58,tea);type('汐見電気計器',256,360,20,tea)
 line(256,459,354,108,7,burgundy);dot(256,448,27,tea)
})
await make('ledger',()=>{
 bg('#e5d7b8')
 const names=['篠原','今井','岡村','相原','今井','高瀬','今井','今井','今井','高瀬','岡村','高瀬']
 type('放 送 業 務 日 誌',248,30,25,'#3a3b39')
 for(let i=0;i<20;i++)line(22,62+i*22,490,62+i*22,1,cyan)
 for(let x of [22,63,122,374,424,490])line(x,62,x,480,1.5,cyan)
 ;['月日','時間','放　送　内　容','扱者','確認印'].forEach((s,i)=>type(s,[42,93,244,398,455][i],72,11,cyan))
 for(let [j,s] of ['試験放送  01','風波のお知らせ','海水浴場ご案内','昼の町内放送','お知らせ　帰港','定時放送','終業点検','送信　規定値','内線　雑音','送気ポンプ停止','転送  4'].entries()){
  let y=95+j*22
  type('8/30',42,y,10,tea);type((8+j)+':0'+floor(rng(0,9)),93,y,12,tea)
  place(131,y,rng(-.029,.029),()=>type(s,0,0,rng(12,15),tea,500,'Noto Serif CJK JP','left'))
  type(names[j],398,y,13,tea)
  if(j<9)place(455,y,rng(-.5,.2),()=>{ring(0,0,11,1.6,burgundy);type(names[j],0,0,8,burgundy)})
 }
 for(let i=0;i<150;i++)dot(rng(0,N),rng(0,N),rng(1,7),'rgba(65,32,0,.05)')
})
await make('bunny',()=>{
 dot(256,256,256,'#f5cf8b');dot(256,256,232,'#d96b36');ring(256,256,214,6,ivory)
 for(let a=0;a<6.2;a+=TAU/16)dot(256+195*cos(a),256+195*sin(a),6,'#feda78')
 for(let i of [-1,1]){oval(256+i*55,173,39,100,ivory,i*.19);oval(256+i*55,160,22,64,'#da987b',i*.19)}
 oval(256,287,118,89,ivory)
 for(let i of [-1,1]){dot(256+i*48,274,11,tea);oval(256+i*72,308,20,9,'#ef8c74')}
 oval(256,296,12,9,tea);line(256,303,245,320,6,tea);line(256,302,269,320,6,tea)
 type('み　お',256,402,36,ivory)
})
await make('clock',()=>{
 dot(256,256,256,ivory)
 for(let j=0;j<60;j++){
  let a=TAU*j/60,l=j%5?235:215
  line(256+sin(a)*246,256-cos(a)*246,256+sin(a)*l,256-cos(a)*l,j%5?3:6,tea)
  if(j%5===0)type(String(j?j/5:12),256+sin(a)*182,255-cos(a)*182,52,tea,500)
 }
 type('S H I O M I',256,147,17,tea)
 for(let [a,l,r,c] of [[2.29*TAU/12,117,16,tea],[17*TAU/60,178,8,tea],[.1,219,4,burgundy]])line(256-sin(a)*30,256+cos(a)*30,256+sin(a)*l,256-cos(a)*l,r,c)
 dot(256,256,13,burgundy)
})
function floral(x,y,s,f){
 place(x,y,.03,()=>{
  for(let j=0;j<6;j++){
   let a=TAU*j/6
   oval(31*cos(a),31*sin(a),25,14,f,a)
  }
  dot(0,0,15,gold);dot(0,0,8,ivory)
 },s)
}
await make('flowers',()=>{
 bg('#f1d6af')
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  let x=i*128+64,y=j*128+64
  oval(x-38,y+28,23,8,'#82783f',-.46);oval(x+26,y-40,18,10,'#90945a',.62)
  floral(x,y,(i+j)%2?.5:.85,(i+j)%2?'#b67650':'#c45221')
  floral(x-48,y-46,.26,ivory)
 }
 for(let i=0;i<N;i+=3){line(0,i,N,i,.5,'#e6bb93');line(i,0,i,N,.65,'#cfa97b')}
})
await make('lace',()=>{
 for(let x=-64;x<N+100;x+=128)for(let y=-64;y<N+100;y+=128){
  for(let j=0;j<6;j++){
   let a=j*TAU/6
   ring(x+24*sin(a),y+24*cos(a),14,6,'#fff6dc')
  }
  ring(x,y,48,6,ivory);ring(x,y,12,6,ivory)
  for(let u of [-1,1])line(x-64,y-u*64,x+64,y+u*64,4,'#fcf7ed')
 }
 for(let i=0;i<N;i+=8){line(0,i,N,i,2,'#f3ecdb');line(i,0,i,N,2,'#f4e7d6')}
})
await make('vinyl',()=>{
 for(let x=0;x<512;x+=128)for(let y=0;y<512;y+=128){
  box(x,y,128,128,(x+y)%256?'#dbc59f':'#e3cea8')
  for(let i of [0,1,2]){let l=1+i*5;ctx.lineWidth=1.3;ctx.strokeStyle='#c0a582';ctx.strokeRect(x+l,y+l,128-2*l,128-2*l)}
  place(x+64,y+64,PI/4,()=>{box(-20,-20,40,40,'#c98f6c');floral(0,0,.3,'#e1b890')})
  for(let i of [-1,1])for(let j of [-1,1])dot(x+64+i*40,y+64+j*40,6,'#c99c70')
 }
 for(let j=0;j<9000;j++)dot(rng(0,N),rng(0,N),rng(.4,2),'rgba(113,76,47,.11)')
})
for(let foot of ['bare','boot'])await make(foot,()=>{
 let col='#201d19'
 if(foot==='bare'){
  oval(245,177,115,86,col,-.2);oval(315,263,49,135,col,.1)
  oval(252,401,79,84,col);oval(269,343,53,59,col)
  for(let i=0;i<5;i++)oval([154,224,284,332,372][i],[61,38,46,64,105][i],38-i*5,45-i*6,col,-.2)
 }else{
  oval(250,156,126,151,col,-.16);box(138,141,232,148,col)
  oval(250,414,105,85,col);box(146,340,208,85,col)
  for(let i=0;i<11;i++)for(let s of [-1,1])line(250,i*41+46,250+126*s,i*41-8,12,'#77716d')
  line(250,11,250,500,16,'#aba69b')
 }
 ctx.globalCompositeOperation='destination-out'
 for(let i=0;i<2900;i++)dot(rng(0,N),rng(0,N),rng(.4,4),cr(0,0,0,rng(.1,.8)))
 ctx.globalCompositeOperation='source-over'
 for(let i=0;i<130;i++)dot(rng(66,426),rng(35,N),rng(.8,5),col)
},256)
await make('leaf',()=>{
 oval(256,256,140,255,'#567333')
 for(let i=0;i<19;i++){let y=(i+1)*24;for(let s of [-1,1])line(256,y,256+s*115*sin(i*.16),y-30,4,'#84934b')}
 line(256,500,256,37,7,'#92a352')
},192)
await make('drip',()=>{
 for(let i=0;i<140;i++){
  let x=rng(0,N),y=rng(-36,55),w=rng(3,22),h=rng(65,505)
  let col=ctx.createLinearGradient(0,y,0,h)
  col.addColorStop(0,'#61341f');col.addColorStop(1,'#37261e00')
  oval(x,y+h*.45,w,h*.55,col)
 }
 for(let i=0;i<6500;i++)dot(rng(0,N),rng(0,N)**2/N,rng(.5,4),'#39170594')
},256)
await make('rust',()=>{
 for(let j=0;j<56;j++){
  let x=rng(10,502),y=rng(15,490)
  for(let i=0;i<40;i++){let a=rng(0,TAU);dot(x+sin(a)*rng(0,56),y+cos(a)*rng(0,24),rng(.5,9),i%2?'#974924cc':'#633822dd')}
 }
},256)
await make('damp',()=>{
 for(let i=0;i<16;i++){
  let x=rng(134,378),y=rng(146,365)
  oval(x,y,rng(40,138),rng(35,120),'#171c1cc4',rng(-.38,.38))
  for(let j=0;j<80;j++)dot(x+rng(-115,115),y+rng(-130,130),rng(1,9),'#1a1e208f')
 }
},256)
await make('grate',()=>{
 for(let i=0;i<=512;i+=64)for(let s of [-1,1]){
  for(let j=-512;j<513;j+=512)line(i+j,0,i+j+s*512,512,7,'#54504c')
 }
},128)
function sign(a,b,bgcolor=cyan,fg=ivory,alert=false){
 bg(bgcolor)
 ctx.lineWidth=6;ctx.strokeStyle=fg;ctx.save();ctx.scale(1/aspect,1);ctx.strokeRect(21,21,512*aspect-42,470);ctx.restore()
 type(a,256,182,184,fg,700,'Noto Sans CJK JP','center',438)
 line(48,320,464,320,5,fg)
 type(b,256,406,86,fg,500,'Noto Sans CJK JP','center',435)
 for(let x of [28,484])for(let y of [52,460])dot(x,y,8,tea)
 for(let i=0;i<190;i++)dot(rng(0,N),rng(0,N),rng(.6,4),cr(67,34,12,rng(.04,.5)))
}
const signs={
 station:['汐見海底放送局','S H I O M I   /   B 4'],
 closed:['撤去済','内　線　４',burgundy],calls:['内 線','0 1 2 3 4',tea],
 radio:['放送中','ON AIR',burgundy],access:['立入禁止','関係者以外',burgundy],
 power:['主電源','AC 100 V',tea],lift:['昇 降 機','L I F T　→'],shift:['当 直 室','NIGHT OFFICE'],archive:['録 音 庫','TAPE   ARCHIVE'],
 caution:['注　意','足元 段差あり','#cb913a',tea],kitchen:['高 瀬','た か せ',ivory,tea],change:['切　替','音声　／　送話',ivory,tea],
 press:['水 深 計','－４６ ｍ',tea],sea:['送気室','AIR SUPPLY'],east:['東 通 路','EAST   ROUTE'],
 alert:['浸　水','FLOOD',burgundy],save:['非常用','Emergency',burgundy],reel:['汐見町内放送','３８ cm / sec',ivory,tea]
}
Object.assign(signs,{
 shaft:['第四排水区','PUMP ROOM   04'],crossing:['避難通路','通行時　頭上注意','#d0a131',tea],phone:['非常電話','０４　場内専用',burgundy],
 shelter:['高 台 へ','津波避難路   ↑','#15604c'],danger:['足元注意','関係者以外立入禁止','#c99e49',tea]
})
for(let [k,v] of Object.entries(signs))await make(k,()=>sign(...v),256)
await make('stripe',()=>{
 bg('#d4a640')
 for(let i=-2;i<26;i++)line(i*43,0,i*43-42,N,23,'#1b2222')
 for(let j=0;j<3300;j++)dot(rng(0,N),rng(0,N),rng(.2,4),cr(85,67,63,rng(.14,.99)))
},256)
for(let [n,v] of [['towards','↑'],['rightward','→'],['leftward','←'],['drop','↓'],['machine','04']])await make(n,()=>{
 type(v,256,254,n==='machine'?391:443,'#ffdc8c',800,'Noto Sans CJK JP')
 for(let j=0;j<7500;j++){
  ctx.globalCompositeOperation='destination-out';dot(rng(0,N),rng(0,N),rng(.32,2.4),cr(3,17,8,rng(.17,1)))
 }
 ctx.globalCompositeOperation='source-over'
},256)
for(let i of [0,1]){
 await make('tapeSide'+i,()=>{
  bg('#ede5ca')
  for(let j=0;j<3;j++)box(0,459+j*15,512,11,['#343735','#b0532d','#b78137'][j])
  box(0,0,512,120,'#81291a');box(35,23,56,74,'#f1e7c6')
  type(i?'B':'A',63,56,48,tea)
  type('磁 気 録 音',155,61,36,ivory);type('C  –  6 0',426,57,46,ivory)
  box(10,191,492,201,'#2e2420')
  for(let j=0;j<7;j++)dot(rng(3,509),rng(15,504),rng(1,8),'#271c1522')
  line(15,183,502,183,2,'#b1a78c')
  place(254,155,i?.031:-.023,()=>type(i?'みお　  八月三十日':'湾内　  波　音',0,0,48,'#40342b',500,'Noto Serif CJK JP'))
  for(let j=0;j<25;j++)line(133+j*10,404,133+j*10,j%4===0?429:417,1,'#30241b')
  type('SHIOMI',56,424,17,tea);type('TYPE  1',455,422,16,tea)
 })
}
await make('fingerstop',()=>{
 dot(256,256,251,'#101113')
 ring(256,256,244,2,gold)
 for(let j=0;j<10;j++){
  let a=-.318-j*TAU/13.2
  let x=256+191*cos(a),y=256+191*sin(a)
  dot(x,y,35.5,'#ede2c2')
  type(String((j+1)%10),x,y-1,49,'#161513',700,'Noto Sans CJK JP')
 }
 type('600',291,448,22,ivory)
},512)
await make('watermark',()=>{
 let A=ctx.createRadialGradient(256,256,19,256,256,256)
 A.addColorStop(0,'#10100f');A.addColorStop(.48,'#30291e');A.addColorStop(.78,'#775e46');A.addColorStop(1,'#f7f0dc')
 bg(A)
},128)
await make('memoDial',()=>{
 dot(256,256,255,'#e6d9ad');ring(256,256,241,9,'#564930');ring(256,256,224,3,'#796747')
 type('汐   見   町',256,138,44,tea,500,'Noto Serif CJK JP')
 line(43,193,473,193,5,tea);line(43,324,473,324,3,tea)
 type('防 災 専 用',256,255,57,burgundy)
 type('構 内 交 換',256,380,33,tea)
 for(let j=0;j<1662;j++)dot(rng(0,N),rng(0,N),rng(.19,3),cr(95,59,13,rng(.015,.19)))
})
for(let [name,fraction,...v] of [["store",3.72,"磯 辺 商 店","菓子　文具　切手　電話取次所","#efe4c9","#9b3529"],["wharf",3.9,"汐 見 渡 船 場","次の便までお待ちください","#1c4653"],["school",3.7,"汐見町立汐見小学校","通 用 口","#403627"],["music",2.61,"音 楽 室","二　階","#e2d4ab","#332219"],["shipName",3.23,"潮 路 丸","し お じ ま る","#f5ecdc","#1e3027"],["closedShop",1.67,"準備中","磯辺商店","#7d1b13"],["relay",2.68,"中 継 線","岬 通 り","#7e2413"],["mic",3.72,"汐見町内放送室","録音中はお静かに","#2f523e"],["mud",2.139,"徐 行","海水　冠水","#f09b1d","#261811"],["sweets",3.119,"み か ん 水","おいしい冷たい","#bd3421"],["produce",3.1,"○ 港 青 果","汐見町特産","#062a1f"],["cigs",3.55,"た ば こ","ＴＯＢＡＣＣＯ","#a43729"],["pawn",3.1,"旭 電 器","照明　ラジオ　電池","#224566"],["storm",2.71,"避 難 所","屋 上　↑","#265038"],["boarding",3.1,"乗 船 口","左 側 通 行","#204659"],["cargo",2.59,"要 冷 蔵","取 扱 注 意","#f5e3be","#952515"]]){
 sheetRatios[name]=fraction
 await make(name,()=>sign(...v))
}
function speckle(n=727){
 for(let k=0;k<n;k++){
  let x=rng(0,512),y=rng(0,512),r=rng(.13,1.524)
  dot(x,y,r,cr(74,33,13,rng(.02,.41)))
 }
}
sheetRatios.ice=.764
await make('ice',()=>{
 bg('#fff2d4')
 type('氷',256,209,316,'#ba1d1b',900,'Noto Serif CJK JP')
 for(let row=0;row<8;row++)for(let i=0;i<600;i++)box(i,372+row*28+Math.sin(i*.04+row*.52)*13,1.1,24,row%2?'#fff6dc':'#195399')
 speckle()
})
sheetRatios.highStreet=.283
sheetRatios.photoShop=.283
for(let [id,name,c] of [['highStreet','磯辺商店','#bc2818'],['photoShop','岬写真館','#18516e']])await make(id,()=>{
 bg('#f2ddac')
 let i=0
 for(let k of name)type(k,256,73+119*i++,107,c,800,'Noto Serif CJK JP')
 speckle()
})
sheetRatios.boxLetter=1.5
await make('boxLetter',()=>{
 bg('#ba9861')
 for(let j=0;j<4;j++)line(42,263+j*45,463,263+j*45,3,'#a27249')
 ctx.strokeStyle=tea;ctx.lineWidth=6;ctx.strokeRect(60,99,385,131)
 type('磯 辺 商 店',252,163,83,tea,700)
 type('汐 見 町　岬 通 り 二 丁 目',267,316,44,tea)
 type('ご 不 在 連 絡 票',267,454,44,tea)
 speckle()
})
sheetRatios.palette=2.572
await make('palette',()=>{
 bg('#c43829')
 for(let i=0;i<5;i++)ring(67,99,52+i*17,10,ivory)
 type('汐見ラムネ',292,229,169,ivory,800,'Noto Serif CJK JP')
 type('ひやして おいしい　　湧 水 使 用',267,402,48,ivory)
 speckle()
})
sheetRatios.deliveryList=.707
await make('deliveryList',()=>{
 bg('#efe2c6')
 type('配 達 控',256,57,45,tea,600,'Noto Serif CJK JP')
 for(let i=0;i<9;i++)line(27,99+i*41,487,99+i*41,1.1,'#53514e')
 for(let i of [28,151,368,488])line(i,99,i,427,1.4,tea)
 let a=['お届け先','小学校','東 様','高瀬様','今井様','岬写真館','高 瀬']
 for(let i=0;i<a.length;i++){
  type(a[i],89,119+i*41,15,tea)
  type(['品  名','替えのリード','油差し','扇 風 機','電池（単三）','硝  子','折 り 紙'][i],244,119+i*41,16,tea)
  type(['品数','三','一','一','十二','五','黄'][i],423,119+i*41,15,burgundy)
 }
 type('磯　辺　商　店',251,464,23,tea)
 speckle()
})
sheetRatios.brochure=.69
await make('brochure',()=>{
 bg('#efe4c9')
 box(18,15,476,481,'#173d44')
 type('夏の渡船まつり',256,67,40,ivory,800,'Noto Serif CJK JP')
 for(let k=0;k<3;k++){
  let x=134+111*k,b=133+39*k
  for(let i=0;i<36;i++){
   let r=sin(i*63.1871)*18+58,h=cos(i*6.71)*56+55,a=i*2.638
   line(x+cos(a)*18,b+sin(a)*11,x+cos(a)*r,b+sin(a)*r*.7,2,['#df5e34','#ef9c47',ivory][k])
  }
 }
 for(let j=0;j<13;j++)line(48,327+j*5,468,327+j*5,4,j%3?'#497478':'#8aa38c')
 box(148,277,219,44,'#b13b26');box(119,288,271,11,ivory);box(182,254,136,34,ivory);box(242,231,24,33,'#9d2932')
 for(let j=0;j<5;j++)dot(193+j*27,266,8,tea)
 type('八月三十日　午後六時',256,423,29,ivory)
 type('汐 見 町　商 店 会',256,461,17,ivory)
 speckle()
})
for(let [name,fraction,...v] of [["tender",2.781,"汐見潜水班","貸　与　品　　七","#b18e61","#231a14"],["hatch46",2.046,"－４６","第 五 観 測 室","#dac199","#351810"],["pump14",2.54,"第 四 排 水 区","局 線　 一 四","#762418","#ebdbb9"]]){
 sheetRatios[name]=fraction
 await make(name,()=>sign(...v))
}
sheetRatios.canvasTag=2.644
await make('canvasTag',()=>{
 bg('#b4ad8a')
 for(let j=0;j<89;j++){
  let t=rng(0,512)
  line(t,0,t+13,512,rng(.14,2.141),'#7a6d5933')
 }
 type('高　瀬',256,249,271,'#201e19',700,'Noto Serif CJK JP')
 for(let j=0;j<50;j++){
  for(let y of [21,491])line(j*10.24,y,j*10.24+7,y,2,'#53473d')
 }
 speckle(1783)
})
await make('seal',()=>{
 let c='#dabd8d'
 ring(256,256,238,19,c);ring(256,256,207,5,c)
 type('七',256,248,274,c,700,'Noto Serif CJK JP')
 ctx.globalCompositeOperation='destination-out'
 for(let j=0;j<12000;j++)dot(rng(0,512),rng(0,512),rng(.32,2.411),cr(7,11,9,rng(.26,1)))
 ctx.globalCompositeOperation='source-over'
})
sheetRatios.pager=.697
await make('pager',()=>{
 bg('#c3b38e')
 type('空気供給記録',256,46,34,tea)
 type('八月三十日　支援担当',256,91,19,tea)
 for(let y=124;y<458;y+=33)line(35,y,477,y,1.2,tea)
 for(let x of [36,196,364,477])line(x,124,x,454,1.2,tea)
 for(let i=0;i<8;i++){
  type('０'+(2+(i>>2))+'時'+String(17+i*4%15)+'分',119,143+33*i,15,tea)
  if(i!==7)type(i%3?'正常':'低下',278,143+i*33,15,tea)
  if(i<6)type('高 瀬',418,143+i*33,16,burgundy)
 }
 speckle()
})

for(let [id,labels] of [['patchshop',['音 楽 室','乗 り 場','町 内 局','予　備']],['patchjack',['イ','ロ','ハ','ニ']]]){
 sheetRatios[id]=.298245614
 await make(id,()=>{
  bg('#28292c')
  for(let j=0;j<4;j++){
   let y=64+128*j
   box(6,y-27,500,54,'#858782');box(22,y-24,468,48,'#171916')
   box(27,y-22,458,44,j===3&&id=='patchshop'?'#b19872':'#e5d6b9')
   type(labels[j],256,y+.6,id==='patchjack'?35:29,j===3&&id=='patchshop'?burgundy:tea,600,'Noto Serif CJK JP','center',418)
   line(31,y-23,469,y-23,1.6,'#aaa')
  }
  speckle()
 })
}
sheetRatios.polecap=4.435
await make('polecap',()=>{
 bg('#2f3d37')
 box(8,18,495,474,'#d4c3a2');box(11,32,489,445,'#2f3d37')
 type('汐見電話取次所',256,208,203,'#ddd6b9',600,'Noto Serif CJK JP')
 type('切  替  盤　　　２ １ ８',256,377,72,'#e2ce9f',600)
 speckle()
})
sheetRatios.schedule=.735
await make('schedule',()=>{
 bg('#e7e1bf');box(32,27,440,44,'#51766e')
 type('夏 休 み　 電 話 教 室',254,49,27,'#fff7de',600)
 type('まいごになったら',256,118,34,'#791f16',600)
 for(let j=0;j<3;j++){
  line(52,211+j*64,457,211+j*64,1,'#9c8c76')
  type(['しろい でんわを さがす','じぶんの なまえを いう','むかえが くるまで まつ'][j],256,186+j*64,26,tea,500)
 }
 for(let j=0;j<4;j++){
  place(88+j*112,387,rng(-.33,.33),()=>{
   ctx.scale(1/aspect,1)
   ring(0,0,29,2.34,burgundy);type('★',0,1,40,burgundy,500,'Noto Sans CJK JP','center',45)
  })
 }
 type('汐 見 町　   防 災 係',256,461,18,tea)
 speckle()
})

const seaAlbum=await loadImage('art/lost-summer.png')
for(let i=0;i<4;i++){
 const name=['mother','captain','lesson','summer'][i]
 sheetRatios[name]=1.506
 await make(name,()=>ctx.drawImage(seaAlbum,4+(i%2)*768,4+floor(i/2)*512,760,504,0,0,512,512))
 await sharp('art/lost-summer.png').extract({width:760,height:504,left:4+(i%2)*768,top:4+floor(i/2)*512}).webp({quality:96}).toFile('assets/images/album'+(i+4)+'.webp')
}
sheetRatios.blackboard=3.85
await make('blackboard',()=>{
 bg('#263934')
 for(let y=0;y<10;y++)place(rng(60,450),rng(60,450),rng(-.61,.46),()=>{
  for(let i=0;i<70;i++)line(-42,rng(-22,22),rng(12,36),rng(-24,24),rng(1,4),cr(222,213,187,.016))
 })
 let w='#e1ddb9',b='#dd9e75',v='#afb8b1'
 type('八月三十日 （日）',430,51,31,v,450,'Noto Serif CJK JP')
 type('でんわの　れんしゅう',160,89,69,w,500,'Noto Serif CJK JP')
 line(47,141,267,141,3.4,b)
 for(let i=0;i<3;i++){
  type(['① は っ き り と お 名 前 を','② ど こ に い ま す か ？','③ ひ と り で す か ？'][i],151,201+i*94,45.5,w,500,'Noto Serif CJK JP')
 }
 for(let i=0;i<5;i++){
  line(294,287+31*i,477,287+31*i,2.3,v)
 }
 for(let [j,n] of [0,2,3,5].entries()){
  let x=331+j*36,y=333.5+n*15.5
  oval(x,y,5.67,16,w,.1)
  line(x+5,y,x+5,y-74,1.9,w)
 }
 type('オ ル ガ ン の 合 図 で',381,145,36,b,600,'Noto Serif CJK JP')
 type('「もしもし」と言いましょう',385,208,44,w,500,'Noto Serif CJK JP')
 speckle(3300)
})
sheetRatios.songbook=.685
await make('songbook',()=>{
 bg('#c7be92');let w='#374443'
 box(23,21,465,473,w);box(27,24,457,467,'#c7be92')
 type('う た の ほ ん',252,91,52,w,500,'Noto Serif CJK JP')
 for(let i=0;i<12;i++){
  let x=i*31+72
  type('♬',x,226+36*sin(i*.67),45+i%4*4,w,500,'Noto Serif CJK JP')
  line(x,355,x+20,327-68*sin(i*.437),3,w)
  oval(x+16,327-68*sin(i*.437),10,5,'#985140')
 }
 type('汐 見 小 学 校',252,434,23,w,500,'Noto Serif CJK JP')
 speckle()
})
sheetRatios.summerAd=.684
await make('summerAd',()=>{
 bg('#efe3b9');let blue='#1e3d4c',ochre='#c73e29',teal='#10686c'
 for(let i=0;i<7;i++)box(40+i*73,0,4,353,teal)
 dot(262,181,151,ochre)
 box(0,336,512,176,teal)
 for(let i=0;i<16;i++)oval(i*38,336-7*sin(i*2),29,13,teal,-.2)
 type('おかえり',248,118,56,'#f7eabc',700,'Noto Serif CJK JP')
 type('汐見の夏',252,196,87,'#fff4ce',700,'Noto Serif CJK JP')
 type('八 月　 夕 暮 れ 音 楽 会',252,291,29,blue,600)
 type('みんなの　うたを　うみへ',252,396,23,'#fff4ce')
 type('汐 見 町 立 汐 見 小 学 校',252,454,15,'#e0c981')
 speckle()
})
sheetRatios.tonic=.755
await make('tonic',()=>{
 bg('#dc4321')
 box(32,26,446,460,'#ffefd1')
 type('みかん水',256,79,46,'#272f2b',700,'Noto Serif CJK JP')
 for(let i of [-1,0,1])place(248+i*95,232+abs(i)*73,i*.19,()=>{
  dot(0,0,98,'#f68e2a')
  oval(38,-93,63,16,'#295239',-.35)
 })
 type('もう一本、島の夏。',256,441,32,'#ba3924')
 speckle()
})
sheetRatios.junior=.392
await make('junior',()=>{
 bg('#e9ddad')
 type('み せ の お て つ だ い',256,39,15,tea)
 for(let j=0;j<5;j++){
  let t=108+j*65
  box(41,t-9,426,20,'#d1c48a')
  type(['おつりをわたす','おみせをしめる','すみまでおそうじ','でんわにでる','はいたつ'][j],204,t,14.3,tea,600,'Noto Sans CJK JP','center',311)
  if(j!==4)type('★',404,t,27,burgundy)
 }
 type('いそべ　すず',243,462,21,tea,400,'Noto Serif CJK JP')
 speckle()
})
const guard=await loadImage('art/mukae-note.png')
sheetRatios.guard=1
await make('guard',()=>ctx.drawImage(guard,0,0,512,512))
sheetRatios.guide=.704
await make('guide',()=>{
 bg('#ebd4aa')
 box(12,8,488,494,'#123048')
 type('でんわのそばで',256,47,41,'#f9dea7',600)
 type('待ちましょう',256,108,48,'#ffd280',700)
 ctx.drawImage(guard,25,151,462,325)
 type('汐 見 町　　子 ど も 迎 え 係',256,490,12,'#f9d8a7',600)
})
await sharp('art/mukae-note.png').resize({width:819}).webp({quality:97}).toFile('assets/images/mukae.webp')
sheetRatios.mobile=3.115
await make('mobile',()=>{
 bg('#213147')
 box(8,20,496,466,'#f2dbb4');box(12,34,488,438,'#213147')
 type('開　　演　　中',256,191,208,'#eae5c4',700,'Noto Serif CJK JP')
 type('終 話 後 に お 通 り く だ さ い',256,388,71,'#ddb989')
})
sheetRatios.songHall=4.1064
await make('songHall',()=>{
 bg('#e6d8bb');box(6,18,500,476,'#32312e');box(9,30,494,452,'#e6d8bb')
 type('夕 暮 れ 音 楽 会',256,192,186,'#333936',600,'Noto Serif CJK JP')
 type('八 月 三 十 日　 汐 見 町 立 汐 見 小 学 校',256,376,61,'#30353b',600,'Noto Serif CJK JP')
})
for(let [name,fraction,...v] of [["kiln",3.231,"潮 路 丸","定 員　四 十 四 名","#25474c","#dfddbf"],["tally",3.13,"乗 船 札","一人一枚、お取りください","#293c48","#e2d8b8"],["boxOffice",3.397,"き っ ぷ う り ば","午前六時より","#d6c29a","#223b44"],["rescue",3.143,"救 助 船","後部からお乗りください","#8e2917","#f1eddd"],["lastLine",2.712,"最　終　便","きょうの運航はおしまいです","#222a37","#eaceaf"],["officeWindow",2.985,"信 号 室","無線・信号担当","#181c22","#eae1c9"],["portSide",2.839,"西 の り ば","Ｗ　 岬 町 方 面","#406772","#efe6c9"],["starboard",2.839,"東 の り ば","Ｅ　 診 療 所 前","#863922","#efe6c9"]]){
 sheetRatios[name]=fraction
 await make(name,()=>sign(...v))
}
sheetRatios.starPier=1.886
await make('starPier',()=>{
 bg('#c6cba9');let p='#30434a',r='#873726'
 for(let i=0;i<27;i++){
  line(387,i*19,387,i*19+6.5,1.023,p)
 }
 type('汐 見 渡 船',194,86,65,p,600,'Noto Serif CJK JP')
 line(18,139,362,139,3,p);line(18,349,362,349,2,p)
 type('陸 橋 下　→　東 岸',191,228,63,p,700,'Noto Serif CJK JP')
 type('当 日 限 り 有 効',189,309,36,p,600)
 type('こども　　　６０円',153,400,41,p)
 type('０４３',312,413,41,r)
 for(let j=0;j<3;j++)type(['乗','船','券'][j],446,155+j*89,65,p,600,'Noto Serif CJK JP')
 speckle(2366)
})
sheetRatios.timesOfDay=.706
await make('timesOfDay',()=>{
 bg('#ded5bb')
 box(21,24,470,61,'#1e3945')
 type('連 絡 渡 船　時 刻 表',256,53,28,'#eee4d2')
 for(let i=0;i<10;i++){
  let y=112+i*34.21
  type(['発','6','7','8','9','10','12','14','16','17'][i],101,y,24,i===9?'#a34833':'#162d3a')
  type(['東　　西　　岬','05　20　30','10　25　35','00　15　25','40　55　05','10　25　35','00　15　25','40　55　05','20　35　45','25　40　50'][i],318,y,22,'#162d3a')
  line(48,y+15,466,y+15,1.269,'#4c5849')
 }
 line(178,92,178,449,2,'#4c5849')
 type('風が強い日はお確かめください',262,473,19,'#89372d')
 speckle(4376)
})
sheetRatios.tags=.981
await make('tags',()=>{
 bg('#242e31')
 for(let h=0;h<6;h++)for(let w=0;w<8;w++){
  let n=8*h+w+1
  if(n>44)continue
  let x=w*62.81+36.9,y=21+h*85.05
  type(String(n).padStart(2,'0'),x,y,23,'#d9d0af',600)
  dot(x,y+28,6,'#626153')
 }
 speckle(5400)
})
sheetRatios.tideBoard=.755
await make('tideBoard',()=>{
 bg('#363930')
 type('風　向　日　誌',256,73,48,'#dfddc4',600,'Noto Serif CJK JP')
 for(let k=0;k<8;k++)line(55,137+41*k,457,137+41*k,1.35,'#aeae98')
 for(let i=0;i<6;i++){
  type([' 南 東',' 東 ',' 東 ',' 東 ',' 北 東',' 北 '][i],251,199+i*41,24,'#cac6ac')
  type(i+16+' 時',98,199+i*41,20,'#d1cfb7')
  type([3,6,9,5,9,16][i]+' 米',407,199+i*41,20,'#d1cfb7')
 }
 type('備 考　八 月 三 十 日',260,466,22,'#dfddc4')
 speckle(6781)
})
sheetRatios.lastTag=.927
await make('lastTag',()=>{
 type('44',251,239,288,'#782218',700,'Noto Serif CJK JP')
 type('潮 路 丸',255,422,51,'#311911')
})
sheetRatios.logPier=.743
await make('logPier',()=>{
 bg('#ded4ae')
 type('臨　時　運　航　日　誌',256,39,21,'#1b323a',600)
 for(let i=0;i<14;i++)line(32,79+i*29,479,79+i*29,1.511,'#405969')
 for(let i of [33,184,287,481])line(i,79,i,456,2,'#405969')
 for(let j=1;j<=12;j++){
  type('二 時 '+(12+j)+' 分',109,64+j*29,15,'#264350',500,'Noto Serif CJK JP')
  if(j===5)continue
  type(j<5?'待 機':'出 港',234,64+j*29,15,'#264350',500,'Noto Serif CJK JP')
  type(j<5?'連 絡 な し':'悪 天 候',367,64+j*29,15,'#264350',500,'Noto Serif CJK JP')
 }
 place(197,204,-.03,()=>line(5,0,239,0,9,'#715d42'))
 speckle(1897)
})
sheetRatios.fare=3.474
await make('fare',()=>{
 bg('#cacfae')
 const l='#243c36',r='#832413'
 for(let i=0;i<7;i++){
  let y=42+i*64
  for(let j=0;j<11;j++){
   type('汐',21+46.6*j,y,56,'#b9c6a378',500,'Noto Serif CJK JP')
  }
 }
 for(let x of [13,499])line(x,18,x,512,1.6,l)
 for(let y of [22,182,476])line(13,y,499,y===476?484:y,3,l)
 type('汐 見 渡 船　　小 児 往 復 乗 船 券',257,99,72,l,600,'Noto Serif CJK JP')
 type('か え り',69,278,63,r,700)
 type('￥６０',69,386,72,l)
 type('昭 和 六 十 二 年　八 月 三 十 日',243,243,46,l,500,'Noto Serif CJK JP')
 type('当 日 限 り　　途 中 下 船 可',244,347,49,l)
 type('１ ９ ８ ７　　汐 見 町 営',241,431,29,l)
 type('Ｎ° ０ ４ ４',437,237,42,r)
 place(436,367,-.03,()=>{
  ctx.scale(1/aspect,1)
  ring(0,0,88,7,'#a63027bd')
  ring(0,0,75,3,'#a63027da')
  ctx.scale(aspect,1)
  type('小 人',0,-7,46,'#a63027e0',700,'Noto Serif CJK JP')
 })
 for(let x of [126,369])line(x,193,x,464,.9,l)
 speckle(4587)
})
sheetRatios.foghorn=3.207
await make('foghorn',()=>sign('信　号　器','潮 路 丸　　昭 和 五 十 六 年','#372d1e','#debc7d'))
sheetRatios.aboard=2.113
await make('aboard',()=>sign('乗 船 券','一名につき一枚','#ded6bb','#202535'))
for(let n=0;n<2;n++){
 let a=n?'keikoEnd':'keiko'
 sheetRatios[a]=2.721
 await make(a,()=>{
  bg('#f7dea6')
  box(4,12,504,487,'#883025');box(8,23,496,465,'#f5d797')
  box(10,28,492,455,'#974335');box(11,31,490,449,'#f9dea0')
  type(n?'まいごに なったら':'し お み の　な つ',256,106,55,'#8c3328',700,'Noto Serif CJK JP')
  let word=n?'でんわのまえで':'かもめのおむかえ'
  ;[...word].forEach((ch,j)=>{
   let x=256+(j-(word.length-1)*.5)*56,y=258-21*cos(.72*j)
   type(ch,x+1.35,y+9,153,'#ccb280',900,'Noto Sans CJK JP')
   type(ch,x,y,153,(j+(n===1?1:0))%3===1?'#ac3021':'#153f51',900,'Noto Sans CJK JP')
  })
  type(n?'お　し　ま　い':'汐 見 町　・　汐 見 小 学 校',256,403,49,'#723420',700,'Noto Serif CJK JP')
  for(let k of [-1,1]){
   type('★',256+158*k,105,51,'#b97924',700)
   for(let v of [65,446]){ctx.save();ctx.translate(256+232*k,v);ctx.scale(1/aspect,1);dot(0,0,8,'#91402b');ctx.restore()}
  }
  speckle(1682)
 })
}
sheetRatios.sunThread=1
await make('sunThread',()=>{
 let c='#f6d275'
 type('★',254,231,452,c,600,'Noto Serif CJK JP')
 speckle(130)
})
sheetRatios.flagTick=1.471
await make('flagTick',()=>sign('いそべ','','#e6d09f','#154650'))
sheetRatios.kamome=3.73
await make('kamome',()=>sign('公 衆 で ん わ','','#875026','#f4dfbb'))
sheetRatios.isobe=3.41
await make('isobe',()=>sign('い そ べ の み せ','','#b43c2b','#f5e5c7'))
sheetRatios.aperture=1
await make('aperture',()=>{
 dot(256,256,251,'#275769')
 for(let j=0;j<10;j++){
  let a=.74+j*.488,q=256+181*cos(a),v=256+181*sin(a)
  dot(q,v,34,'#f1d995');dot(q-4,v+5,24,'#fff3da')
 }
 ring(256,256,106,5,'#d9bc78')
 type('★',256,249,162,'#efd190',600)
})
sheetRatios.tailLamp=2.163
await make('tailLamp',()=>sign('汐 見','し お み','#e7cf91','#47312a'))

for(let [name,fraction,...v] of [["redAir",3.74,"放 送 中","","#af2115","#ffebc7"],["cutting",2.87,"編　集　室","汐見町　防災無線","#203530","#f2daa7"],["canRed",2.15,"おむかえ","教育映画　16 mm","#a6311f","#f0dbc4"],["canBlue",2.183,"声　原　盤","廃　棄　分","#173748","#f1d993"],["backstage",3.147,"操　演　台","足 元 注 意","#1e2e32","#f0d584"],["tug",3.28,"舞 台 照 明","吊物操作　１","#76412f","#f2dda8"],["reform",2.602,"訂 正 願","受　付　済","#ded6bc","#8d221a"],["quiet",3.408,"しずかに","録 音 す る ま え に","#c7b282","#433333"],["blurGate",3.55,"家 に 帰 っ た 子","夏 の 指 導 用　　昭 和 六 十 三 年 度","#daceb2","#262227"]]){
 sheetRatios[name]=fraction
 await make(name,()=>sign(...v))
}

sheetRatios.splice=1.329
await make('splice',()=>{
 bg('#ded1b7')
 type('吹　込　記　録',256,64,47,'#42372d',700,'Noto Serif CJK JP')
 for(let j=0;j<9;j++)line(20,102+42*j,492,102+42*j,1.67,'#857b69')
 for(let j of [22,118,376,491])line(j,102,j,439,1,'#776a5d')
 for(let [k,t,u,m]of [[0,'時　間','内　　　　容','係'],[1,'00.00','部屋の音','今井'],[2,'00.05','時　報','今井'],[3,'00.12','もしもし','若林'],[4,'00.17','おうちだよ','本人'],[5,'00.22','転　換','今井'],[6,'00.26','針をあげる',''],[7,'','以　下　余　白','']]){
  let y=124+k*42
  type(t,68,y,24,'#43332a',500);type(u,248,y,26,'#433335',600);type(m,432,y,28,'#3a2924',500)
 }
 ctx.save();ctx.translate(422,296);ctx.rotate(.31)
 ring(0,0,38,6,'#a23123');type('替',0,-3,41,'#8c241c',700,'Noto Serif CJK JP');ctx.restore()
 type('昭和 六十三年 六月 一日　放送室',243,471,28,'#493634')
 speckle(3981)
})
sheetRatios.caret=4.48
await make('caret',()=>{
 bg('#2a2524')
 for(let j=0;j<51;j++){
  let x=25+j*9.248
  line(x,81,x,j%5===0?315:221,1.7,'#cdaf8b')
  if(j%5===0)type(j/5+'',x,381,108,'#edddbf',600)
 }
})

for(let [name,fraction,...v] of [["wetRoom",3.721,"潜水準備室","第 二 潜 水 班　　内線 １１","#13363b","#ede5c6"],["gown",3.107,"装具乾燥場","入 室 時　点 呼 厳 守","#78372a","#f7eaac"],["helmetBay",3.406,"頭　か　ぶ　と","洗 浄 ・ 防 錆 ・ 点 検","#ece5c4","#27231d"],["wetReturn",2.961,"返　納","送 気 係　保 管","#2a383a","#fff0dd"],["wetLure",2.016,"呼出し","３秒押す","#e2b257","#251617"],["takaCase",2.836,"高　瀬","特 二　／　十 六","#f2e3c3","#171820"],["strongLoss",3.829,"静かに歩け","音で合図が聞こえない","#721a0b","#e5dac2"]]){
 sheetRatios[name]=fraction
 await make(name,()=>sign(...v))
}
sheetRatios.helmetLog=.696
await make('helmetLog',()=>{
 bg('#dfd6bc');type('海底線　潜 水 当 番 表',256,44,21,tea,700)
 type('Ｓ ６２ 年　８月３１日　汐見海底局',256,78,12,tea,400)
 const lines=[28,114,274,364,483]
 for(let x of lines)line(x,111,x,418,1.33,tea)
 const list=[['札','氏　名','降下','浮上'],['八','岡　本','０１：１０','０１：２４'],['九','東','０１：１０','０１：２９'],['十六','高　瀬','０２：１９',''],['','','',''],['','','','']]
 for(let i=0;i<=list.length;i++){
  let y=110+i*51
  line(27,y,483,y,1.5,tea)
  if(!list[i])continue
  list[i].forEach((t,j)=>type(t,(lines[j]+lines[j+1])/2,y+25,i&&j===1?17:14,i===3?burgundy:tea,500,'Noto Serif CJK JP','center',lines[j+1]-8))
 }
 type('入室者は装具番号と氏名を記入のこと',242,455,13,tea)
 type('送気係は必ず対で確認する',229,482,12,burgundy)
 for(let x of [108,380])dot(x,10,4,'#897549')
})

for(let [i,title,bottom] of [
 [0,'岡　本','八　／　０８'],[1,'東','九　／　０９'],[2,'高　瀬','十六　／　１６'],
 [3,'古　川','三　／　０３'],[4,'米　田','五　／　０５'],[5,'小　島','七　／　０７']]){
 sheetRatios['dryTag'+i]=1.91
 await make('dryTag'+i,()=>{
  bg(i===2?'#e9d1a0':'#e9e0c2')
  for(let j=0;j<900;j++)dot(rng(0,512),rng(0,512),rng(.3,4),cr(79,39,10,rng(.02,.15)))
  type(title,256,201,191,'#2b2017',700,'Noto Serif CJK JP','center',432)
  line(60,332,451,332,4,burgundy)
  type(bottom,256,402,70,'#443123',600,'Noto Sans CJK JP')
 },256)
}
sheetRatios.lostDot=1
await make('lostDot',()=>{
 bg('#7e211c')
 ring(256,256,231,10,'#f7db9a')
 type('入水',256,246,161,ivory,600,'Noto Serif CJK JP')
},192)
sheetRatios.returnDry=1
await make('returnDry',()=>{
 bg('#eadcba');ring(256,256,234,9,'#35625a')
 type('帰着',256,247,162,'#294238',600,'Noto Serif CJK JP')
},192)

for(let [name,fraction,...v] of [["airMain",3.23,"送 気 室","第二系統　　内 線 16","#163c37","#eddfab"],["listen16",2.58,"検　聴","送気前　耳 で 確認","#f6e9c2","#2d312b"],["contra",3.11,"釣 合 台","通話 中　手 前 が 上 が る","#8a2814","#ffe4b5"],["airExit",2.4,"連 絡 路","保線区　内 線 28","#164b58","#faedc4"],["airStop",3.23,"圧力調整","第二号　送気機　／　手動","#371f1a","#f6e0bc"],["exhale",2.65,"開　放","緊急用　弁","#912615","#fbddab"]]){
 sheetRatios[name]=fraction
 await make(name,()=>sign(...v))
}

sheetRatios.tagDial=1
await make('tagDial',()=>{
 bg('#f9edcc');dot(256,256,244,'#e7d6a6')
 for(let i=0;i<3000;i++)dot(rng(0,N),rng(0,N),rng(.4,2.3),cr(83,25,13,rng(.02,.13)))
 ring(256,256,239,2,tea)
 for(let j=0;j<=40;j++){
  let a=(j-20)*.1021,c=j>=34?burgundy:'#281f13',u=j%5===0?175:194
  line(256+sin(a)*u,256-cos(a)*u,256+sin(a)*209,256-cos(a)*209,j%5?2:5,c)
  if(j%10===0)type(String(j/10),256+sin(a)*140,256-cos(a)*140,52,c,600)
 }
 type('送 気 圧',256,337,27,tea,500)
 type('SHIOMI',256,405,16,tea,600)
 for(let i of [-1,1]){dot(256+82*i,376,7,'#6f6246');line(251+82*i,380,261+82*i,372,2,tea)}
})
for(let [name,fraction,...v] of [["duct",3.51,"海底連絡路","北棟　　通話線 保線区","#283532","#f8e0ad"],["returnLine",2.92,"返 り 線","宿直棟まで　３１","#762215","#e8d7ba"],["observation",2.84,"観測窓","触 れ な い で","#daae39","#312622"],["oneWay",3.223,"点検通路","戻 る と き は 右 側 へ","#174344","#f2e4c4"],["boothTwo",2.088,"電話","お む か え","#832921","#f8dfb9"]]){
 sheetRatios[name]=fraction
 await make(name,()=>sign(...v))
}

for(let [name,fraction,...v] of [["restName",3.321,"宿直棟","仮 眠 室 ・ 炊 事 場","#e8d6a7","#282727"],["curfew",3.34,"消 灯 中","お静かに願います","#1c3436","#ffc893"],["galley",2.615,"炊事場","食器は元の場所へ","#762213","#f4e5bf"],["iceLabel",2.66,"冷 凍 庫","手をはさまぬよう","#487067","#eae4cc"],["onWatch",3.25,"当 直 日 誌","宿 直 棟　第 三 班","#812d14","#f3e4ca"]]){
 sheetRatios[name]=fraction
 await make(name,()=>sign(...v))
}
const restAlbum=await loadImage('art/peel.png')
for(let i=0;i<4;i++){
 const name=['cyclePath','palm','fairPair','stormShip'][i]
 sheetRatios[name]=1.506
 await make(name,()=>ctx.drawImage(restAlbum,4+(i%2)*768,4+floor(i/2)*512,760,504,0,0,512,512))
 await sharp('art/peel.png').extract({width:760,height:504,left:4+(i%2)*768,top:4+floor(i/2)*512}).webp({quality:96}).toFile('assets/images/album'+(i+8)+'.webp')
}
await make('plaid',()=>{
 bg('#944130')
 for(let j=0;j<2;j++){
  for(let k=-128;k<=512;k+=256){
   box(k,0,112,512,'#172123a8')
   box(k+9,0,7,512,'#c88854')
   box(k+48,0,19,512,'#242129a3')
   box(k+92,0,7,512,'#c88854')
   box(k+129,0,7,512,'#39201a44')
   box(k+168,0,27,512,'#ffd7ac55')
   box(k+179,0,4,512,'#fffad2ce')
  }
  ctx.translate(512,0);ctx.rotate(PI*.5)
 }
 for(let j=0;j<42000;j++){
  let x=rng(0,512),y=rng(0,512)
  line(x,y,x+1.5,y+1.5,1.44,rng(0,1)>.45?'#2f201216':'#fff2db23')
 }
},512,92)
for(let j=0;j<2;j++){
 let id=j?'frostA':'frostB'
 sheetRatios[id]=1
 await make(id,()=>{
  const accent=j?'#b83c16':'#255f6c'
  bg('#f1e0b7')
  for(let i=0;i<38;i++)place(256,256,TAU*i/38,()=>{
   box(-11,187,22,59,i%2?accent:'#f6c567')
  })
  ring(256,256,194,8,'#f6edcc')
  ring(256,256,177,3,accent)
  for(let i=0;i<3;i++){
   let x=151+105*i,y=344-19*(i%2)
   dot(x,y,43,'#d9781c')
   dot(x-8,y-1,36,'#ec942a')
   for(let a=0;a<10;a++)dot(x+rng(-21,21),y+rng(-23,17),1.4,'#a352229a')
   oval(x-15,y-36,23,7,'#31584c',.367)
   oval(x+6,y-32,7,3,'#818431')
  }
  type('し お み',256,109,22,accent,700)
  type('みかん氷',256,151,42,accent,900)
  place(256,230,j?-.091:.065,()=>{
   box(-162,-34,324,78,'#f6ebc9')
   line(-152,42,155,42,2,accent)
   type(j?'すず　上':'みお　下',0,4,56,'#192323',600,'Noto Serif CJK JP')
  })
  type('氷 菓',256,397,25,'#714022',500)
  speckle()
 })
}
for(let i=0;i<6;i++){
 const art='berth'+i
 sheetRatios[art]=1.82
 await make(art,()=>{
  bg('#504331');box(7,12,498,488,'#ede0b7');box(16,27,480,458,'#343c38')
  type('第  '+(i+1)+'  床',256,246,189,'#ead7aa',600,'Noto Serif CJK JP')
  type(['応　援','技　師','信　号','回　線','当　直','操　船'][i],256,383,57,'#d0b492',400)
  speckle()
 })
}

for(let [name,fraction,...v] of [["hoist",3.52,"潜水器 揚収塔","昭和四十二年　三月","#465351","#eadbc0"],["swing",2.62,"保守用 振り子","黄環を両手で保持","#ac6a29","#242524"],["towerPull",2.81,"引き揚げ","吊索　　陸 側","#762f27","#ffebc4"],["balance",2.61,"釣 合 錘","安全荷重　五百瓩","#2f5251","#fcdb9c"],["winchSignal",2.56,"西 号 鐘","一 打　 引 き 揚 げ","#252423","#f4d7b2"],["redHand",3,"手 繰 り","声を聞いてから返事を","#943a2b","#f6e4bc"],["hatchLoad",2.01,"人　員","点  検  口","#2b4543","#f7eabf"],["tally44",1.18,"44","汐見　救助船","#eecc89","#392d25"]]){
 sheetRatios[name]=fraction
 await make(name,()=>sign(...v))
}

for(let [name,fraction,...v] of [["weighing",3.48,"吊 荷 と 釣 合 錘","水平で赤線を合わせる","#3e4846","#ffedbb"],["loadSide",2.18,"籠","海 側","#762c23","#ffefcc"],["massSide",2.04,"錘","陸 側","#27444a","#f5f2df"],["mechKg",2.831,"巻 上 荷 重","かご自重を除く","#7c3125","#e9dbaf"],["markCorrect",2.56,"水平","解 錠","#382e25","#f3b756"]]){
 sheetRatios[name]=fraction
 await make(name,()=>sign(...v))
}
for(const [name,start] of [['kg0',0],['kg42',42],['kg105',105],['kgBare',null]]){
 sheetRatios[name]=1
 await make(name,()=>{
  bg('#f5e8bf')
  ring(256,256,223,1.6,tea)
  ring(256,256,201,2,tea)
  for(let i=0;i<=60;i++){
   let a=2.25*(i/30-1),h=i%5===0?29:11,ink=i>52?'#ac3027':tea
   line(256+198*sin(a),256-198*cos(a),256+(198-h)*sin(a),256-(198-h)*cos(a),i%5===0?5:2,ink)
   if(i%5===0)type(String(i*2),256+140*sin(a),256-140*cos(a),29,ink)
  }
  type('kg',256,185,31,tea)
  type('汐 見',256,320,23,tea)
  type('吊 荷 重 計',256,365,25,tea)
  type('自 重 補 正 済',256,406,17,tea)
  if(start!==null){
   let a=2.25*(start/60-1)
   line(256-17*sin(a),256+17*cos(a),256+195*sin(a),256-195*cos(a),6,burgundy)
   dot(256,256,19,tea)
  }
 },512)
}
for(const weight of [2,5,10,20,50]){
 sheetRatios['mass'+weight]=1.567
 await make('mass'+weight,()=>{
  bg('#e0c588')
  type(String(weight),256,172,241,'#302d28',700)
  type('kg',256,380,114,'#4a3729')
 })
}

for(let [name,fraction,...v] of [["photoCo",2.997,"岬 写 真 館","千鳥町　七一三","#353932","#d4c28f"],["wetPrint",3.21,"現　像　中","扉を開けないで","#5f1814","#f9dec0"],["underLamp",2.39,"露 光 計","岬写真館","#decfae","#1a2225"],["paperHall",2.74,"月 夜 の 船","千鳥町こども会","#272e35","#ecd6b3"]]){
 sheetRatios[name]=fraction
 await make(name,()=>sign(...v))
}
const shoal=await loadImage('art/shoal.png')
for(let i=0;i<4;i++){
 sheetRatios['fusuma'+i]=.5
 await make('fusuma'+i,()=>ctx.drawImage(shoal,i*443.5,0,443.5,887,0,0,512,512),512)
}
const ex=await loadImage('art/exposure.png')
for(let i=0;i<4;i++){
 const name=['redCart','phonePair','stamps','lastPier'][i]
 sheetRatios[name]=1.508
 await make(name,()=>ctx.drawImage(ex,4+(i%2)*768,4+Math.floor(i/2)*512,760,504,0,0,512,512))
 await sharp('art/exposure.png').extract({width:760,height:504,left:4+(i%2)*768,top:4+Math.floor(i/2)*512}).webp({quality:96}).toFile('assets/images/album'+(i+12)+'.webp')
}
await make('igusa',()=>{
 bg('#91895a')
 for(let x=0;x<512;x+=4){
  const hue=rng(-10,12)
  for(let y=-16;y<512;y+=32){
   const f=y+(x%8?0:16),h=hue+rng(-14,11)
   const shade=ctx.createLinearGradient(x,0,x+4,0)
   for(let [p,light] of [[0,-48],[.32,7],[.71,0],[1,-30]])shade.addColorStop(p,cr(197+h+light,183+h+light,124+.72*h+light))
   box(x,f,4,32,shade)
   oval(x+1.9,f+1,1.93,1.75,cr(50,35,12,.41))
   oval(x+1.7,f+4,1.25,2.95,cr(255,244,194,.25))
   line(x+1,f+6,x+1.3,f+24,.8,cr(255,218,141,.18))
   if(x%8===0)box(x,f,8,1.2,cr(101,64,52,.33))
  }
 }
},512,97)
await make('heri',()=>{
 bg('#233630')
 for(let x=-32;x<=544;x+=32)for(let y=-32;y<=544;y+=32){
  let v=y+x%64/2
  place(x,v,PI/4,()=>{
   for(let d of [11,15]){
    ctx.lineWidth=1.65;ctx.strokeStyle='#8e7648';ctx.strokeRect(-d*.5,-d*.5,d,d)
   }
   box(-2,-2,4,4,'#715a38')
  })
 }
},512,93)
await make('asanoha',()=>{
 bg('#28516a')
 const dx=128,dy=64
 for(let j=-1;j<=5;j++)for(let k=-2;k<=9;k++){
  const x=j*dx+(k%2)*dx/2,y=k*dy
  for(let i=0;i<6;i++){
   const a=i*TAU/6,b=a+TAU/6
   const x1=x+cos(a)*79,y1=y+sin(a)*74
   const u=(x1+x+cos(b)*79+x)/3,v=(y1+y+sin(b)*74+y)/3
   line(x,y,u,v,2,'#b2ad96')
   line(u,v,x1,y1,2,'#a1aaa0')
   line(x,y,x1,y1,1,'#7ba29e')
  }
  dot(x,y,4,'#d4b178')
 }
},512,94)
for(let [name,fraction,...v] of [["sink1",2.14,"現　像","第一槽","#cec09d","#262520"],["sink2",2.14,"停　止","第二槽","#c4b9a6","#2e2222"],["sink3",2.14,"定　着","第三槽","#e2d8bc","#542d1d"],["caseNo",2.06,"カメラ貸出","千 鳥 町","#1d2e31","#cea474"],["fLimit",4.15,"引き伸ばし機","岬写真館　暗室一号","#261f18","#dac89f"],["bdays",2.81,"記 念 写 真","入園　七五三　卒業","#975333","#f9ecbe"],["stairs",3.65,"裏口非常階段","建具の外側を通る","#165347","#f3ecd9"],["printDay",2.163,"八月三十日","磯辺 様　２４枚","#ddcb9c","#2c1a16"],["timerHat",4.52,"露光時間　　　秒","露光中　扉を閉めること","#d3cbad","#241a12"]]){
 sheetRatios[name]=fraction
 await make(name,()=>sign(...v))
}

sheetRatios.timeSeven=1
await make('timeSeven',()=>{
 dot(256,256,255,'#241f19')
 ring(256,256,252,4,gold);ring(256,256,228,2,gold)
 for(let j=-24;j<=24;j++){
  let a=j*.09817477,r=j%4===0?173:197
  line(256+sin(a)*215,256-cos(a)*215,256+sin(a)*r,256-cos(a)*r,j%4?2:5,ivory)
  if(j%4===0)type(String(6+j/4),256+sin(a)*136,256-cos(a)*136,37,ivory,500)
 }
 type("秒",256,391,41,gold)
},512)
for(let i=0;i<4;i++){
 const id='negative'+i
 sheetRatios[id]=1.517
 await make(id,()=>{
  bg('#291907')
  const tmp=createCanvas(512,512)
  const a=tmp.getContext('2d')
  a.drawImage(ex,4+(i%2)*768,4+Math.floor(i/2)*512,760,504,0,0,512,512)
  const px=a.getImageData(0,0,512,512)
  for(let j=0;j<px.data.length;j+=4){
   const t=237-(px.data[j+1]*.59+px.data[j]*.24+px.data[j+2]*.17)*.872
   px.data[j]=t;px.data[j+1]=.724*t;px.data[j+2]=.479*t
  }
  a.putImageData(px,0,0);ctx.drawImage(tmp,21,63,470,386)
  for(let j=0;j<10;j++)for(let k of [11,464])box(8+j*51,k,31,35,'#edd2a8')
 })
}
sheetRatios.contact=1.257
await make('contact',()=>{
 bg('#e3ddcb')
 for(let j=0;j<4;j++){
  const y=j*122+12
  box(8,y,496,117,'#100f0e')
  for(let k=0;k<3;k++){
   const i=(k+j*3)%4
   ctx.drawImage([album,restAlbum,ex,album][j],4+(i%2)*768,4+Math.floor(i/2)*512,760,504,16+k*163,y+17,150,85)
   for(let s=0;s<6;s++)for(let r of [3,105])box(16+k*163+s*27,y+r,16,9,'#e2d5be')
  }
 }
 ring(257,318,78,3,'#ae3521')
},512)

for(let [name,fraction,...v] of [["snapProm",2.97,"一日写真屋さん","貸出返却所","#472418","#e7cb94"],["fairSign",3.16,"汐見夏祭り","八月三十日　千鳥神社","#881e17","#f4e7b7"],["phoneFair",1.11,"公衆電話","五 五 八","#204f3e","#f7f0d8"]]){
 sheetRatios[name]=fraction
 await make(name,()=>sign(...v))
}

const lampAlbum=await loadImage('art/lantern-night.png')
for(let i=0;i<4;i++){
 const name=['emptyStool','lipstick','smallPrize','firework'][i]
 sheetRatios[name]=1.508
 await make(name,()=>ctx.drawImage(lampAlbum,5+(i%2)*768,5+Math.floor(i/2)*512,758,502,0,0,512,512),512)
 await sharp('art/lantern-night.png').extract({width:758,height:502,left:5+(i%2)*768,top:5+Math.floor(i/2)*512}).webp({quality:96}).toFile('assets/images/album'+(i+16)+'.webp')
}
sheetRatios.mtFuji=2.04
await make('mtFuji',()=>ctx.drawImage(lampAlbum,127,3,489,265,0,0,512,512),512)
sheetRatios.tabriz=1.46
await make('tabriz',()=>{
 bg('#5b2a21')
 const rectFrame=(x,y,w,h,v,c)=>{ctx.lineWidth=v;ctx.strokeStyle=c;ctx.strokeRect(x,y,w,h)}
 const speck=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 let gr=1973
 const rgrain=()=>((gr=Math.imul(gr,1664525)+1013904223)>>>0)/4294967296
 const palette=['#d6ae76','#734636','#493735','#ad644b','#283430','#cc8c61']
 for(let k=0;k<17;k++){
  const pad=k*4
  rectFrame(pad,pad,512-pad*2,512-pad*2,3,palette[(k+2)%6])
 }
 for(let i=0;i<14;i++)for(let j=0;j<14;j++){
  const x=18+i*36.62, y=18+j*36.62
  ctx.save();ctx.translate(x,y);ctx.rotate(.78539)
  for(let k=1;k<6;k++)rectFrame(-k*2,-k*2,k*4,k*4,2,palette[(k+(i+j)%3)%6])
  ctx.restore()
 }
 for(let n=0;n<28000;n++)speck(rgrain()*512,rgrain()*512,rgrain()*2,1,n%2?'#230f0d52':'#ffc56327')
},512)
for(let [name,fraction,...v] of [["prizeGame",3.32,"おさかなつり","三尾で景品とこうかん","#1c5969","#f4dea1"],["roadClosed",2.72,"この先　通行止","社務所へは左側の橋から","#1c322f","#f7dd9a"],["ticketFish",1.846,"つりけん","千鳥町こども会","#eebd61","#702917"],["sailFestival",2.478,"お船のり券","あしたのあさ　一人と一人","#e2dfc2","#364035"],["starNight",2.62,"夜　の　海","先頭は黄色い紙の舟","#1f2d44","#f4dfa7"],["boxFair",2.615,"磯辺商店","冷たいお飲み物","#195c4b","#f9dd97"],["leftPier",2.641,"渡　船　場","足もと注意","#30404d","#ebdbb4"],["festivalPhone",2.408,"公 衆 電 話","神社前　五五八","#0a4b42","#fbf7dc"],["ancientGate",2.11,"千 鳥 神 社","汐見町","#1b2120","#daa34d"],["yakata",2.26,"納　涼　船","十五分前までに乗船","#8a2419","#eacc9d"],["freeRing",2.492,"こどもせんちょう","一日一名　明日の一番船","#dfc156","#312828"],["seaWall",2.92,"海抜　二十四米","災害時は社務所へ","#405545","#fff9e4"]]){
 sheetRatios[name]=fraction
 await make(name,()=>sign(...v))
}

// Warm block-printed clerks' banners. Typeset in sign coordinates before
// normalizing the image so draping the cloth preserves each glyph's aspect.
const summerShop=[
 ['strawberry','りんご飴','#a61a13','#ffe49d','#4b1c18'],
 ['fishPool','さかなつり','#1b3849','#ffdb74','#461f19'],
 ['tuft','わたあめ','#eee1a7','#ba321e','#efe2ae'],
 ['watermelon','ラムネ','#04848a','#fff0bc','#15222f'],
 ['senbei','焼もろこし','#92160e','#fff2da','#521412'],
 ['citrusIce','みかん氷','#1a3f57','#ffb044','#752614'],
 ['luckyCard','くじびき','#df6224','#ffe4bc','#592121'],
 ['faceMask','おめん','#812323','#fff1ba','#562219']
]
for(const [id,caption,base,tone,shade] of summerShop){
 sheetRatios[id]=4.77
 await make(id,()=>{
  bg(base)
  box(0,21,512,7,tone);box(0,478,512,7,tone)
  for(let i=0;i<2;i++){
   for(let k=0;k<6;k++)place(i?466:46,246,k*PI/3,()=>oval(0,70,7,67,tone))
   oval(i?466:46,246,6,28,base)
  }
  let n=Array.from(caption)
  n.forEach((ch,i)=>{
   const x=256+(i-.5*(n.length-1))*336/n.length
   const y=244+sin(i*1.371)*19
   const h=342
   type(ch,x+1.366,y+10,h,shade,800,'Noto Serif CJK JP')
   type(ch,x,y,h,tone,800,'Noto Serif CJK JP')
  })
  for(let i=0;i<1671;i++)box(rng(0,512),rng(0,512),.42,rng(.18,1.7),i%2?'#29100339':'#ebd5a51f')
 })
}
for(let [id,text,bg0,fg] of [
 ['paperRed','祭','#ef4017','#311710'],['paperCream','祭','#ffe197','#9e2d15'],['paperGift','奉納','#fcdda5','#311d15']
]){
 sheetRatios[id]=1.93
 await make(id,()=>{
  bg(bg0)
  for(let j=0;j<2;j++){
   let x=128+256*j
   for(let i=-3;i<=3;i++)place(x+144,210,i*.66,()=>dot(.0,64,9,'#33120f32'))
   if(text.length===1)type(text,x,249,293,fg,800,'Noto Serif CJK JP')
   else {type('奉',x,168,154,fg,700,'Noto Serif CJK JP');type('納',x,323,154,fg,700,'Noto Serif CJK JP')}
  }
  for(let t=0;t<=33;t++)line(0,t*15.5,512,t*15.5,1.82,'#3d150c65')
  for(let i=0;i<5200;i++)box(rng(0,512),rng(0,512),rng(.4,1.25),rng(.5,2.03),i%2?'#3a110e54':'#ffefd02a')
 })
}
sheetRatios.hino=1
await make('hino',()=>{
 bg('#f4e0ad')
 type('氷',258,214,341,'#a7140c',800,'Noto Serif CJK JP')
 for(let j=1;j<=4;j++)for(let x=0;x<512;x+=2){
  let y=380+Math.sin(x*.0316+j*.417)*42+j*20
  box(x,y,2.17,117,j%2?'#165777':'#fbefc7')
 }
})
sheetRatios.fairStamp=1
await make('fairStamp',()=>{
 ctx.beginPath()
 for(let j=0;j<10;j++){
  const r=j%2?77:192,a=j*PI*.2
  ctx.lineTo(256+sin(a)*r,267-cos(a)*r)
 }
 ctx.closePath();ctx.fillStyle='#ffdf82';ctx.fill()
 ring(256,256,231,11,'#fff4c0')
})

for(let [name,fraction,...v] of [["westShop",2.979,"磯 辺 商 店","汐見　八〇四","#204738","#ffefbf"],["fishTreat",2.223,"おつかい券","駄菓子はひとり三つまで","#7d2714","#f6bd56"],["iceHouse",2.531,"冷たいラムネ","栓を開けます","#456165","#fff9cd"],["greenSpecial",3.052,"ただいま配達中","お急ぎの方は商店街の西口へ","#a65824","#f7f2d7"],["stockList",3.17,"明朝　朝いちばんで","渡船待合所　売店　氷　二袋","#d6c698","#3b251c"],["takaShelf",2.416,"たかせ みお","うさぎのぶん","#f1d396","#73311b"],["westDeck",3.065,"西　店の奥","踏み台を戸口から電話まで","#274743","#eee4be"],["eastDeck",3.065,"東　家の中","転がしたときの音に注意","#4f2e22","#ffe99c"],["rollW",2.696,"四角い台","磯辺商店","#c57638","#fff1c7"],["rollE",2.696,"丸い台","高瀬家","#4b6b78","#fff1c7"],["dolbyPrint",2.702,"帰宅の報告","八月三十一日","#362c20","#ffd584"],["clockFrame",2.533,"切る前に数える","いち　に　さん","#e0c697","#883c23"]]){
 sheetRatios[name]=fraction
 await make(name,()=>sign(...v))
}
const roomsAlbum=await loadImage('art/evenings.png')
for(let i=0;i<4;i++){
 const name=['candyShop','lemonStep','counterPhoto','yellowFold'][i]
 sheetRatios[name]=1.51
 await make(name,()=>ctx.drawImage(roomsAlbum,6+(i%2)*768,6+Math.floor(i/2)*512,756,500,0,0,512,512),512)
 await sharp('art/evenings.png').extract({width:756,height:500,left:6+(i%2)*768,top:6+Math.floor(i/2)*512}).webp({quality:96}).toFile('assets/images/album'+(i+20)+'.webp')
}
for(let [name,dye,trim,title,deco,sub] of [
 ['kissGold','#eabf43','#ae2815','こんぺいとう','★','おまけ｜ほしひとつ'],
 ['kissRose','#b92916','#fff2c7','いちごあめ','●','やまの くだもの'],
 ['kissSalt','#174553','#f5e8c9','塩キャラメル','◎','波の形の　ミルク味'],
 ['kissBean','#5d7856','#fef7dc','小豆かすてら','❀','ふっくら　ほくほく'],
 ['kissNight','#5d4340','#ffcb74','千鳥ミルク','♬','とりのこ　ココア'],
 ['kissCloud','#ffeeb2','#073d44','汐見サイダー','☀','瓶は　お店まで']
]){
 sheetRatios[name]=1.981
 await make(name,()=>{
  bg(dye)
  ctx.save();ctx.scale(.5048,1)
  ctx.strokeStyle=trim;ctx.lineWidth=5;ctx.strokeRect(16,16,980,480)
  for(let k of [-1,1])for(let n=0;n<14;n++){
   ctx.fillStyle=trim
   ctx.beginPath();ctx.arc(52+70*n,k<0?35:477,15,0,TAU);ctx.fill()
  }
  ctx.lineWidth=10
  ctx.translate(157,253)
  for(let j=0;j<10;j++){
   ctx.rotate(TAU*.1);ctx.beginPath();ctx.arc(103,0,18,0,TAU);ctx.stroke()
  }
  ctx.restore()
  type(deco,79,259,145,trim,700)
  type(title,311,222,137,trim,700,'Noto Serif CJK JP','center',326)
  type(sub,311,376,51,trim,500,'Noto Sans CJK JP','center',303)
 })
}
sheetRatios.summerDot=1
await make('summerDot',()=>{
 bg('#ebdbbb')
 for(let i=0;i<10;i++)for(let j=0;j<10;j++)
   dot(25.6+51.2*i,25.6+51.2*j,9,((i+j)%2)?'#803326':'#6a6851')
})
sheetRatios.creamPeony=1
await make('creamPeony',()=>{
 bg('#27506a')
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  ctx.save();ctx.translate(85+171*i,85+171*j);ctx.rotate(.33*i+.77*j)
  for(let r=0;r<6;r++){
   ctx.rotate(TAU/6)
   ctx.fillStyle=(i*j%2)?'#e1e3d0':'#d1a481'
   ctx.beginPath();ctx.ellipse(26,0,26,13,0,0,TAU);ctx.fill()
   dot(51,0,6,'#c7d7ba')
  }
  dot(0,0,12,'#f5ce3e')
  ctx.restore()
 }
})
sheetRatios.woodenHen=1.818
await make('woodenHen',()=>{
 bg('#d9ad57')
 ctx.save();ctx.scale(.55,1)
 ctx.translate(465,264)
 ctx.fillStyle='#e4d9b2'
 for(let a of [[46,12,192,116,.18],[-124,-31,83,83,.23],[-77,-126,91,32,-.777],[-24,-121,91,29,-.473],[213,-3,52,52,.23]]){
  ctx.beginPath();ctx.ellipse(...a,0,TAU);ctx.fill()
 }
 for(let n of [-1,1]){ctx.beginPath();ctx.ellipse(17+n*126,121,62,32,.061,0,TAU);ctx.fill()}
 ctx.restore()
 dot(177,205,12,'#6d3121')
})

sheetRatios.petition=.727
await make('petition',()=>{
 const fg='#332b22',rule='#86755d',ink='#544437'
 for(let i=0;i<15;i++)line(35,89+27*i,477,89+27*i,.43,'#ab9774')
 type('訂　正　の　お　願　い',254,61,24,fg,600,'Noto Serif CJK JP')
 type('汐見町役場　放送課　御中',172,106,14,ink,500,'Noto Serif CJK JP')
 type('八月三十日',419,106,13,ink,500,'Noto Serif CJK JP')
 line(35,80,477,80,.9,fg);line(35,84,477,84,.47,rule)
 for(let [n,t] of [
  '何回聞いても、これは',
  'うちの子じゃありません。',
  '',
  'うちに帰ってきたときの声は、',
  '私がいちばんよう知っています。',
  '',
  '放送で使うのを、',
  'もうやめてください。'
 ].entries()){
  ctx.save()
  ctx.translate(58,156+27*n)
  ctx.rotate(.011*sin(2.636*n+1))
  type(t,0,0,18.25,fg,500,'Noto Serif CJK JP','left',421)
  ctx.restore()
 }
 type('磯辺すずの母',372,406,18,fg,600,'Noto Serif CJK JP')
 type('放送課　受付欄',97,386,11,ink,500)
 for(let y of [393,475])line(44,y,151,y,1,rule)
 for(let x of [44,151])line(x,393,x,475,1,rule)
 for(let x of [19,25,483,489])line(x,23,x,492,.81,rule)
})
sheetRatios.returnSeal=1
await make('returnSeal',()=>{
 let ink='#831e17'
 for(let i=0;i<12;i++){
  ctx.save()
  let a=i%4,x=a*128+64,y=Math.floor(i/4)*128+64
  ctx.translate(x,y)
  ctx.rotate(.057*sin(i*5))
  ring(0,0,58,3,ink);ring(0,0,54.7,1,ink)
  for(let j of [-1,1])line(-54,j*15,54,j*15,1.45,ink)
  type('汐見町',0,-31,18,ink,700)
  type('受　付',0,32,18,ink,700)
  type((1988+i)+'.8.30',0,0,18.5,ink,800)
  ctx.globalCompositeOperation='destination-out'
  for(let k=0;k<126;k++)dot(rng(-60,60),rng(-59,59),rng(.113,1.315),'#fff')
  ctx.restore()
 }
})
sheetRatios.replyTag=2.38
await make('replyTag',()=>sign('処 理 済','汐見町　放送課','#a4875a','#3b2920'))
sheetRatios.dropBack=2.38
await make('dropBack',()=>sign('返 信 用','八月三十日','#ddd6b4','#712916'))

for(let [name,fraction,...v] of [["intakeName",4.85,"第 二 調 整 水 槽","汐見町　海水取入口　５２","#134653","#efe9cb"],["intakeClock",3.2,"計　時　室","潮位記録計 →","#2a302e","#eee3cc"],["floodStop",2.86,"増 水 注 意","ベル三回で退避","#92261d","#fff2c9"],["floatGate",3.43,"通 話 中","浮桟橋　上昇","#d5ae43","#302722"],["waterFall",3.5,"受 話 器 を 戻 す","水門閉鎖　排水","#203e41","#fce5b7"],["sluiceWest",3.22,"西 水 門","手動開閉　１号","#1a363a","#f3deb9"],["seaTrade",3.23,"海 側 通 路","非常電話　←","#eef2e8","#0c5155"],["tideHeight",2.53,"記 録 紙","水位・時刻","#ece3cc","#4f3828"],["referenceTime",3.1,"親　時　計","午前二時　十六分","#463338","#efdfc6"],["phoneIntake",2.9,"非 常 用","直通　６３","#72211c","#efede0"],["callingBoat",3.27,"水 門 詰 所","夜間呼出　押釦","#203b41","#d2d6c8"]]){
 sheetRatios[name]=fraction
 await make(name,()=>sign(...v))
}
sheetRatios.waterStaff=.186
await make('waterStaff',()=>{
 bg('#e4e2ca')
 const c='#1d2c2c',d='#9e2b1c'
 for(let j=0;j<40;j++){
  const n=j%10,y=503-j*12.64,f=j>=20?d:c
  let v=n%5===0?200:n%2===0?145:91
  line(49,y,v,y,1.86,f)
  line(472,y,491-v,y,1.36,f)
  if(n===0)type(String(j/10),256,y-23,42,f,800,'Noto Sans CJK JP','center',176)
 }
 line(256,5,256,503,.43,'#aa9944')
 line(45,4,45,508,1.4,c);line(474,5,474,507,1.4,c)
})
sheetRatios.recorder=.557
await make('recorder',()=>{
 bg('#d9c9ab')
 for(let i=0;i<45;i++)line(i*11.637,0,i*11.637,512,i%4?.427:.949,'#a16f55')
 for(let i=0;i<64;i++)line(0,i*8,512,i*8,i%8?.369:.861,'#a16f55')
 for(let i=0;i<8;i++)type('02 '+(14+i),71,13+64*i,13.7,'#735248',600,'Noto Sans CJK JP','left')
 let o=0,v=0
 for(let i=0;i<=256;i++){
  const y=i*2,x=224+22*sin(y*.11)+13*sin(y*.041)+rng(-5,5)+(y>192?176:0)+31*sin(y*.873)
  if(i)line(o,v,x,y,1.14,'#3d3944')
  o=x;v=y
 }
})
sheetRatios.auxFace=1
await make('auxFace',()=>{
 bg('#dcdabe')
 const c='#262c25'
 for(let i=0;i<60;i++){
  let a=i*Math.PI/30,r=i%5?213:189
  line(256+r*sin(a),256-r*cos(a),256+228*sin(a),256-228*cos(a),i%5?2:7,c)
  if(i%5===0)type(String(i===0?12:i/5),256+158*sin(a),256-158*cos(a),41,c,600)
 }
 type('汐見電気',256,214,18,c,500)
 type('１号',256,333,19,'#965235',400)
})


for(let j=0;j<3;j++){
 const name=['responseBell','traceTime','firstResponse'][j]
 const step=512/34
 sheetRatios[name]=.124/.748
 await make(name,()=>{
  bg(['#e3d1b4','#f7e9c9','#e8d5ae'][j])
  for(let h=0;h<26;h++){
   const x=h*20+5
   line(x,0,x,512,.74,h%5?'#dbc7a2':'#b39b78')
  }
  for(let i=-16;i<=16;i++){
   const sec=i*2+38,y=256+i*step
   line(0,y,512,y,sec%10===0?1.2:.48,sec%10===0?'#a38969':'#beac89')
   if(sec===28){
    box(0,y-1.635,512,3.27,'#171e21')
    if(j===1)type('試 報',256,y-6.25,8.05,'#272622',700)
   }
   for(const x of [19,493]){
    oval(x,y-step*.5,10.217,1.69,'#302a22')
   }
   if(j===1&&sec!==28&&sec!==26){
    type('16  '+String(sec).padStart(2,'0'),256,y-5.113,9.38,'#313232',700,'Noto Sans Mono CJK JP')
   }
  }
  if(j===0){
   const y=256-3*step
   for(let n=-16;n<16;n++){
    const a=256+n*step
    line(376,a,376,a+step,.54,'#633216')
   }
   for(let i=0;i<13;i++){
    let x=103+i*21
    line(x,y+2.871,x+12,y-2.582,.815,'#9b361b')
    line(x+12,y-2.582,x+21,y+2.871,.815,'#9b361b')
   }
   type('ベル',238,y-9.217,11.1,'#872918',700)
  }
  if(j===2){
   for(let q of [-2,0,3]){
    const y=256+step*q
    if(q===3){place(236,y,0,()=>{ctx.scale(1/aspect,1);ring(0,0,5.26,1.414,'#801f1b')})}
    else {
     ctx.beginPath()
     ctx.moveTo(236,y-6.052);ctx.lineTo(201,y+4.012);ctx.lineTo(271,y+4.012);ctx.closePath()
     ctx.fillStyle='#8d2517';ctx.fill()
    }
   }
  }
 })
}
for(let [j,k] of ['呼　出','時　刻','応　答'].entries()){
 sheetRatios['label52_'+j]=.108/.028
 await make('label52_'+j,()=>{bg('#ece7de');type(k,256,248,274,'#201d16',700)})
}


// The harbour office outsourced all of these to the same local sign painter.
const pierSigns=[
 ['radioHouse',3.57,'救 難 詰 所','汐見町　西水門　　六三番'],
 ['openWest',4.661,'西 桟 橋','↑　　臨時通路　　↑'],
 ['climb63',3.486,'通話中に渡る','浮函は受話器と連動します'],
 ['closeSea',3.341,'回 線 を 切 る','中継局　　転轍扉が上がります'],
 ['pierDown',2.74,'頭 上 注 意','床すれすれの錨鎖'],
 ['bellwest',2.544,'白 灯','高架信号所　　六三ノ二'],
 ['thirdPier',4.58,'照 明　　信 号','左 ・・ 赤　　　　　右 ・・ 緑'],
 ['nagiName',3.891,'明 凪 丸','汐　　見　　町'],
 ['quayFrom',3.383,'制 御 盤','船の位置を記録してから開扉'],
 ['radioReturn',3.024,'詰 所 ヘ','西係留所から　　通話で帰路へ'],
 ['wave58',3.337,'海 象 記 録','風圧　　　降水　　　潮位'],
 ['towWest',3.583,'待 合 室','西　　００４０　　　　←'],
 ['towEast',3.583,'診 療 所','→　　 東　　０４００'],
 ['seaLine',2.82,'通話中は待て','電話を切り　　通路を開放'],
 ['eastWinch',3.412,'六三番　通信','発信時刻　　行き先　　担当者']
]
for(let [j,[tag,ratio,l1,l2]] of pierSigns.entries()){
 const warning=[2,3,4,13].includes(j),w=warning?'#ffe1a2':'#f0e7d5',bgcol=warning?'#a43420':['#22404a','#204344','#454541','#5a4b38','#293346'][j%5]
 sheetRatios[tag]=ratio
 await make(tag,()=>{
  bg(bgcol)
  ctx.strokeStyle=w;ctx.lineWidth=4;ctx.strokeRect(8,19,496,474)
  box(23,324,466,5,w)
  type(l1,256,163,167,w,600,'Noto Sans CJK JP','center',472)
  type(l2,256,396,55,w,500,'Noto Sans CJK JP','center',476)
  for(let k of [-1,1]) for(let h of [-1,1]){
   oval(256+k*238,256+h*208,2.6,2.6*ratio,'#32261a')
   box(255+k*238,263+h*208,.7,7+13*rng(), '#3e2b1e8f')
  }
  for(let i=0;i<130;i++)box(rng(0,511),rng(0,511),rng(0,3),rng(0,7),i%2?'#e8e0c928':'#27201b46')
 })
}
sheetRatios.pierBook=.767
await make('pierBook',()=>{
 bg('#d0c4a6')
 const c='#4b4741'
 for(let i=0;i<17;i++)line(29,137+i*20,484,137+i*20,1.5,c)
 for(let x of [29,108,199,288,423,484])line(x,137,x,457,1.4,c)
 type('当 直 航 行 記 録',239,55,28,c,650)
 type('第 ５２ 号　　昭和 六十二 年 八 月 三十一 日',249,108,14,c,500)
 for(let [j,k] of ['時　刻','船　名','速　力','行き先','員数'].entries()) type(k,[70,151,241,353,449][j],146,10,c,600)
 for(let j=0;j<12;j++){
  const l=167+j*20
  type(j===11?'二・一六':'一・'+[6,10,14,22,25,29,32,35,43,48,55][j],68,l,10,'#313335',600)
  type([2,4,5,8,11].includes(j)?'明凪丸':'潮路丸',148,l,10,'#332728',500)
  type(['沖','倉庫','東','詰所','西','西','診療所','沖','東','収容所','桟橋',''][j],349,l,11,'#31373a',600)
 }
 ring(419,383,38,3,'#a7402a')
 type('救 難',419,383,13,'#a7402a',700)
})
sheetRatios.launchMap=1.451
await make('launchMap',()=>{
 bg('#e8dabc')
 const c='#292b25',sea='#6a9a96'
 box(26,92,456,371,sea)
 ctx.beginPath();ctx.moveTo(26,92);ctx.lineTo(26,331);ctx.lineTo(91,268);ctx.lineTo(101,183);ctx.lineTo(192,124);ctx.lineTo(302,127);ctx.lineTo(392,220);ctx.lineTo(436,370);ctx.lineTo(482,397);ctx.lineTo(482,92);ctx.closePath();ctx.fillStyle='#cec29f';ctx.fill()
 for(let j=1;j<11;j++)line(26,92+32*j,482,92+32*j,1,'#4b7779')
 for(let j=1;j<16;j++)line(26+j*29,92,26+j*29,463,1,'#4b7979')
 type('台風通過時　救助船連絡図',256,54,32,c,600)
 for(let [x,y] of [[142,207],[409,343]]){
  line(x,y,188,342,3,'#782817')
  box(x-5,y-7,10,14,c)
  oval(x,y,17,24,'#fbfae5c7')
  oval(x,y,5,7,'#97261e')
 }
 box(173,328,26,29,'#f0e6cc')
 type('分岐',187,342,14,c)
 type('西　待合室',95,151,25,c,600)
 type('東　診療所',403,157,24,c,600)
 type('40 秒',183,237,26,'#eddeae',700)
 type('４ 分',312,309,26,'#e9e0b1',700)
 type('西水門　２号灯標より',256,484,16,c)
})


sheetRatios.sailedTime=1
await make('sailedTime',()=>{
 dot(256,256,256,'#e8dbb8')
 ring(256,256,250,3,tea)
 for(let j=0;j<60;j++){
  let a=TAU*j/60,l=j%5?231:212
  line(256+sin(a)*244,256-cos(a)*244,256+sin(a)*l,256-cos(a)*l,j%5?2:6,tea)
  if(j%5===0)type(String(j?j/5:12),256+sin(a)*181,255-cos(a)*181,47,tea,600)
 }
 type('S H I O M I',256,143,17,tea)
 type('西 水 門',256,357,19,tea,600)
 for(let [a,l,r,c] of [[(2+1018/3600)*TAU/12,118,15,tea],[(16+58/60)*TAU/60,178,8,tea],[58*TAU/60,228,5,'#bf2612']])line(256-sin(a)*30,256+cos(a)*30,256+sin(a)*l,256-cos(a)*l,r,c)
 dot(256,256,15,burgundy)
 dot(256,256,6,'#ffcc57')
})

import {buoySites,stepAngle} from '../src/play/bearing.ts'
sheetRatios.navigable=1
await make('navigable',()=>{
 const pale='#dee5d1',land='#d2c091',water='#527f84',black='#172f33',red='#992914',jade='#155944'
 const r=rand(17971)
 bg('#a6c5b9')
 function coast(x,y,w,h,oct=1){
  const l=r(-1,3)
  for(let d=5;d>=0;d--){
   ctx.beginPath()
   for(let a=0;a<TAU+.03;a+=.019){
    const e=1+.123*sin(4*a+l)+.079*cos(7*a+1.3)+.093*cos(11*a+l)+.018*sin(23*a+4)+.013*cos(53*a)
    const X=x+cos(a)*(e*w+7*d),Y=y+sin(a)*(e*h+7*d)
    if(!a)ctx.moveTo(X,Y);else ctx.lineTo(X,Y)
   }
   ctx.lineWidth=d?.74:1.56;ctx.strokeStyle=d?'#5b898e8a':'#4c6352'
   ctx.fillStyle=d?'#c1d9c135':land
   ctx.fill();ctx.closePath();ctx.stroke()
  }
  for(let j=0;j<oct*67;j++){
   let a=r(0,TAU),d=r(0,.88),X=x+w*d*sin(a),Y=y+h*d*cos(a)
   line(X,Y,X+2.3,Y-1.9,.88,'#918157')
  }
 }
 coast(498,291,43,97);coast(14,22,246,38,3)
 coast(389,16,152,47,2);coast(9,467,109,117,4)
 coast(492,489,84,109,3);coast(325,531,152,105,4)
 coast(52,192,19,31);coast(415,107,18,9)
 coast(31,242,22,24);coast(252,313,11,16);coast(267,297,10,4)
 for(let a=1;a<=12;a++){
  const x=16+40*a
  line(x,0,x,512,.67,'#41605c65');line(0,x,512,x,.67,'#41605c65')
 }
 for(let j=0;j<66;j++){
  const x=r(94,406),y=r(74,382)
  type(''+Math.round(r(2,61)),x,y,7,'#183b414e',500)
 }
 for(let i=0;i<4;i++){
  line(11+i*4,11+i*4,501-i*4,11+i*4,i===1?2:.77,black)
  line(11+i*4,501-i*4,501-i*4,501-i*4,i===1?2:.77,black)
  line(11+i*4,11+i*4,11+i*4,501-i*4,i===1?2:.77,black)
  line(501-i*4,11+i*4,501-i*4,501-i*4,i===1?2:.77,black)
 }
 box(142,23,228,51,'#e4d9b6')
 line(142,74,370,74,2,black)
 type('汐 見 港　　救 難 海 図',256,46,18,black,700)
 const title=(n,x,y,f=black)=>{let w=11+n.length*20;box(x-w/2,y-14,w,28,'#ece1be');type(n,x,y,18,f,700)}
 for(let i=0;i<2;i++){
  const x=i?453:59,k=i?-1:1,a=stepAngle(i?5:3),col=i?jade:red
  const aim=(s,d)=>[x+k*d*sin(s),431-d*cos(s)]
  for(let n=0;n<=32;n++){
   const a=stepAngle(n/4)
   const [X,Y]=aim(a,85)
   const [X1,Y1]=aim(a,n%4?81:74)
   line(X,Y,X1,Y1,n%4?.95:2,col)
  }
  const [X,Y]=aim(a,i?169:180)
  coast(X,Y,16,13)
  dot(X,Y,8.5,pale);dot(X,Y,5.1,col);ring(X,Y,9.8,1.5,col)
  title(i?'松':'倉庫',X+44*k*-1,Y-12,col)
  title(i?'診療所':'詰所',x+6*k,473,col)
 }
 for(let {name,p} of buoySites){
  let x=p[0]*1000+256,y=p[1]*1000+256
  title(name,x,y-30)
  ring(x,y,13,1.73,black);dot(x,y,7,pale);dot(x,y,4.3,black)
 }
 for(let k of [-1,1])line(256,395,256+k*57,395,1.7,black)
 type('明 凪 丸',256,379,13,black)
 line(194,416,194,468,1.2,black);line(319,416,319,468,1.2,black)
 type('第５２号　別紙',256,446,14,black)
})

// Painted wayfinding from two different wings. Hand cut wood with an old
// two-ink teardrop mark. Only the paediatric suite has changed its name.
const wardForest='#21483e',wardWhite='#efe7cc',wardRed='#883621',wardTan='#5b3524'
function dropLeaf(x,y,s,c){
 place(x,y,0,()=>{
   ctx.fillStyle=c
   ctx.beginPath();ctx.moveTo(0,-.8);ctx.bezierCurveTo(.6,.21,.7,.49,0,.67);ctx.bezierCurveTo(-.7,.49,-.6,.21,0,-.8);ctx.fill()
   oval(.411,-.436,.372,.141,c,-.442)
   oval(-.327,-.407,.328,.131,c,.628)
 },s)
}
for(let [id,ratio,kanji,detail,bgColor,fontColor] of [
 ['health81',4.271,'汐 見 町 立 診 療 所','外 来　　・　　夜 間 受 付',wardForest,wardWhite],
 ['wait81',3.891,'待　　　合　　　室','診察券は窓口まで',wardWhite,wardForest],
 ['medicine81',3.862,'く　す　り','お名前をお呼びします',wardWhite,wardForest],
 ['window81',3.436,'夜 間　受 付','面会時間は午後七時までです',wardWhite,wardTan],
 ['pass81',3.138,'連 絡 通 路','↑　しいの実病棟',wardForest,wardWhite],
 ['warning81',2.943,'破 損 注 意','連絡通路　通話で昇降',wardRed,wardWhite],
 ['patient81',3.763,'しいの実病棟','小児科　　４０　〜　４３',wardWhite,wardRed],
 ['mast81',3.343,'引 き 渡 し','名札をお確かめください',wardForest,wardWhite],
 ['line81',3.773,'消　　　灯','午後九時以降はお静かに',wardTan,wardWhite],
 ['switch81',3.381,'館　内　放　送','短く二度　　応援ヲ求ム',wardTan,wardWhite],
 ['out81',3.214,'非　常　口','↑　　救助船乗り場',wardForest,wardWhite],
 ['desk81',3.587,'看 護 婦 詰 所','夜間はこちらへ',wardWhite,wardForest],
 ['wardCall',3.449,'八 一　直 通','高台　　社務所　七八',wardRed,wardWhite],
 ['porter81',3.233,'配 膳 昇 降 機','リフト　　足もと注意',wardForest,wardWhite],
 ['keys81',3.637,'面 会 者 の 方 へ','中のベルを押してください',wardRed,wardWhite],
 ['dorm81',3.381,'救 護 通 路','連絡通路は右手',wardTan,wardWhite],
 ['behind81',3.38,'母　子　室','↑　　この先',wardRed,wardWhite],
 ['pin81',3.559,'迎 え の 札','背の低い順にお願いします',wardTan,wardWhite],
 ['chair81',3.787,'　お　か　え　り','ま　た　あ　し　た',wardForest,wardWhite],
 ...[40,41,42,43].map(i=>['bed'+i,1.632,String(i),'し い の 実',wardWhite,i%2?wardTan:wardForest])
]){
 sheetRatios[id]=ratio
 await make(id,()=>{
  bg(bgColor)
  let f=fontColor
  for(let k of [0,1]){
   let w=8+4*k,h=18+17*k
   for(let i of [-1,1]){
    const a=256+i*(256-h),b=256+i*(256-w)
    line(w,a,512-w,a,k===0?4:1.4,f)
    line(b,h,b,512-h,k===0?4:1.4,f)
   }
  }
  if(ratio>3.2){
   ctx.save();ctx.scale(1/ratio,1);dropLeaf(53*ratio,233,122,f);ctx.restore()
   line(96,92,96,420,1.116,f)
  }
  const x=ratio>3.2?298:256
  type(kanji,x,185,ratio>2?162:211,f,600,'Noto Sans CJK JP','center',ratio>3.2?356:437)
  type(detail,x,369,ratio>2?82:68,f,600,'Noto Sans CJK JP','center',ratio>3.2?366:439)
 })
}
sheetRatios.sleepless=.7246
await make('sleepless',()=>{
 bg('#e2d7b2')
 const a=rand(841)
 const sea='#346b6f',dark='#473f38',fern='#5c7756',hot='#ae4f3c'
 for(let j=0;j<8;j++){
  let x=(j%4)*126
  oval(x+54,j>3?372:401,174,76,j>3?sea:fern,.032*sin(j))
 }
 for(let j=0;j<38;j++){
  const x=a(0,492),y=a(355,412)
  line(x,y,x+21,y+2,1.6,'#c8dbaf')
 }
 const eye=(x,y,r,ink)=>oval(x,y,1.28*r,r,ink)
 eye(88,165,29,hot)
 const bird=(x,y,s,col,coat)=>{
  place(x,y,0,()=>{
   oval(-8,14,89,32,col,-.33)
   oval(-87,28,53,16,col,.426)
   oval(-85,50,72,9,coat,-.19)
   for(let i=-3;i<=3;i++)oval(-33+i*10,5,11,63,coat,.24+.08*i)
   oval(42,-29,31,57,col,.468)
   oval(48,-66,34,27,col)
   oval(86,-61,29,6,'#bf862e',-.033)
   eye(61,-72,4,dark)
   oval(52,-35,39,6,hot,.557)
   oval(27,-24,33,6,hot,-.49)
   line(-26,29,-18,95,3,dark)
   line(12,23,2,77,3,dark)
   line(-18,96,-5,96,4,dark)
  },s)
 }
 bird(259,268,1.29,'#f5eccd','#d8d2b5')
 bird(407,318,.609,wardWhite,'#d3c9ad')
 type('おむかえのひとに',256,47,29,fern,700)
 type('あう　まえに',256,91,32,wardRed,700)
 type('なまえ と ばんごう',256,459,28,wardTan,700)
 type('汐見町立診療所　　保健室だより',256,491,13,wardTan)
})
sheetRatios.wetDetails=.73
await make('wetDetails',()=>{
 bg(wardWhite)
 const c='#4d594f',d='#34382d'
 type('入　院　患　者　表',256,43,29,d,700)
 type('八月三十日　夜勤　　　小児病棟・外来',256,82,16,c)
 for(let y=107;y<471;y+=25)line(34,y,478,y,1.36,c)
 for(let x of [34,106,279,348,478])line(x,107,x,457,1.127,c)
 for(let [n,text]of ['番号','お名前','性別','お迎え'].entries())type(text,[70,194,314,413][n],119,14,c)
 for(let [n,text] of ['住野　美幸','　和泉　　俊','草村　さよ','峰　千春','佐古　正司','五島　直子','　畑　健太','久保　武','若林　早紀','渡辺　勇','波多野　真白'].entries()){
  let y=144+25*n
  type(String(30+n),70,y,16,d)
  type(text,190,y,19,d,500)
  type([0,2,3,5,8,10].includes(n)?'女':'男',314,y,15,d)
  type(n===9?'外泊':n===6?'転院':'済',419,y,17,wardRed)
 }
 type('　　計　十一名　　外来病室閉鎖',256,486,16,c)
 ring(348,381,40,3,'#ae4332ab')
 type('照合',348,380,17,wardRed)
})



const labels81=[
 ['波多野　真白','入　院','先生と　手をつなぐ','ましろ　白いくつした'],
 ['水島　宏','医　師','小さい二人を両端に','かかりつけ　水島医院'],
 ['高瀬　春子','夜　勤','真白ちゃんの二人うしろ','最後に　点呼をお願いします'],
 ['た　　せ　　','夜間外来','おかあさんが　ひとつまえ','くつがないので　だっこ']
]
for(const [i,card]of labels81.entries())for(let f=0;f<2;f++){
 const name=['names81','listen81'][f]+i
 const edge=f?'#356b69':'#935435'
 sheetRatios[name]=4.716
 await make(name,()=>{
  bg(f?'#ebe0c1':'#eee5cd')
  let c=f?'#184341':'#432d27'
  for(let j=0;j<7;j++){
   let x=64*j+71
   line(x,32,x,461,1.1,'#88857031')
  }
  for(let j=0;j<24;j++)line(0,21*j,512,21*j,1.213,'#89797226')
  line(4,13,508,13,7,edge)
  line(3,497,509,497,8,edge)
  for(let k of [4,508])line(k,13,k,497,1.7,edge)
  if(!f){
   type('汐 見 町 立 診 療 所',98,108,60,edge,600,'Noto Sans CJK JP','center',162)
   line(18,174,488,174,4,edge)
   type(card[1],433,103,77,edge,600,'Noto Sans CJK JP','center',117)
   type(card[0],246,318,181,c,500,'Noto Serif CJK JP','center',369)
   if(i===3){
    for(let k of [183,352,392]){
     for(let j=0;j<8;j++){
      const x=k+7*sin(j*.66),y=298+27*cos(j*.64)
      oval(x,y,j*.617+7,j*4+39,'#61412e19',-.046*Math.abs(cos(j)))
     }
    }
   }
  }else{
   line(32,326,475,326,3.1,'#17757183')
   type(card[2],252,198,144,c,500,'Noto Sans CJK JP','center',471)
   type(card[3],252,398,77,edge,600,'Noto Sans CJK JP','center',418)
  }
 })
}
sheetRatios.pairs81=6.187
await make('pairs81',()=>{
 bg('#d9e1d0')
 for(let j of [11,501])line(0,j,512,j,11,wardForest)
 line(116,0,116,512,2,wardForest)
 type('当　直',59,259,126,wardForest,700,'Noto Sans CJK JP','center',104)
 type('乗 船 順　・　東 桟 橋',306,187,162,'#582e24',600,'Noto Sans CJK JP','center',361)
 type('札 の 裏 に 引 き 継 ぎ 事 項 を 書 く こ と',310,377,74,wardForest,600,'Noto Sans CJK JP','center',358)
})



// Four generations of ramification down to individually lit needle pairs.
// Black pines and cedar sprays use different leaf lengths and branch angles.
for(let a=0;a<3;a++) await make(['cryptomeria','stormPine','bambooLeaf'][a],()=>{
 const r=rand(7618+a),pine=a===1,blade=a===2
 ctx.lineCap='round'
 function limb(x,y,b,l,k,temp,ext){
  const steps = k===0? (blade?6:pine?17:27):k===1?9:14
  const bend=(r()-.44)*.69
  for(let i=0;i<steps;i++){
   const t=i/steps
   b+=bend/steps+(r()-.5)*.137
   let u=x+l*sin(b)/steps,v=y-l*cos(b)/steps
   const base=k>0?114:98
   let f=cr(base+136*temp,base+26+91*temp,base-23+85*temp)
   line(x,y,u,v,(k===2?11:k===1?5:2.21)*(1-.81*t),f)
   x=u;y=v
   if(k>0&&i>=(k===2?1:0)){
    for(let j=0;j<2;j++){
     const sign=j?1:-1
     if(r()>.923&&i>2)continue
     const len=(.69+.34*r())*ext*(k===2?.59-.37*t:.516-.28*t)
     const sub=pine?.36:.589
     limb(x,y,b+sign*(.484+r()*.599-sub*t),len,k-1,r()*.427+.18*t+.211*temp,k===2?max78(len,107):l)
    }
   }else if(k===0){
    for(let side of [-1,1]){
     const q=b+side*(.236+.512*r()+.39*(1-t)),d=(.54+.46*r())*(pine?35:blade?64:21)
     let lt=90+temp*112+42*r()+t*32
     let f=cr(lt,lt+13+r()*15,lt*.819)
     let width=(blade?7:pine?1.724:2.188)*(.74+r()*.331)
     line(x,y,x+sin(q)*d*.56,y-cos(q)*d*.56,width*1.16,f)
     line(x+sin(q)*d*.56,y-cos(q)*d*.56,x+sin(q+.083*side)*d,y-cos(q+.083*side)*d,width*.522,f)
    }
   }
  }
 }
 function max78(x,y){return x>y?x:y}
 ctx.translate(256,486)
 ctx.scale(.785,.826)
 limb(0,0,a===2?-.323:.047,428,2,.117,418)
},512,96)
const c78='#58291c',p78='#f0dfb0',green78='#26423c'
Object.assign(sheetRatios,{route78:3.2,routeTree78:1.74,shelter78:3.5,copper78:.389,clock78:2.75,noStone78:3.27,pineDoor78:2.11,entrance78:2.01,ink78:.739,press78:.711,box78:1.88,ring78:2.4,chair78:2.7})
function plaque78(name,s,sub='',color=green78,l=p78,fs=222){return make(name,()=>{
 bg(color);box(9,23,494,466,l);box(12,31,488,450,color)
 type(s,256,sub?198:256,sub?182:fs,l,700,'Noto Serif CJK JP','center',451)
 if(sub)type(sub,256,384,81,l,600,'Noto Sans CJK JP','center',448)
})}
await plaque78('route78','避 難 所　←','手すりが切れています',c78)
await plaque78('routeTree78','高 台 へ','うかい路　→')
await plaque78('shelter78','臨 時 避 難 所','汐見町役場　夜間受付',p78,c78)
await make('copper78',()=>{
 bg('#352722');box(12,6,488,500,'#c09561');box(24,12,464,488,'#503320')
 for(let i=0;i<3;i++)type('社務所'[i],256,107+151*i,129,'#ffdc91',700,'Noto Serif CJK JP')
})
await plaque78('clock78','調　査　中','八 月 三 十 一 日',p78,c78)
await plaque78('noStone78','足 も と 注 意','正 面 通 行 止',c78)
await plaque78('pineDoor78','社 務 所','海抜　二十四米',p78,green78)
await plaque78('entrance78','直通　七八','汐 見 町',c78)
for(let k=0;k<2;k++)await make(k?'press78':'ink78',()=>{
 bg(k?'#55667f':'#e1d4b8')
 let col=k?'#dbdfdc':'#70473a'
 type(k?'汐 見 町　写':'聞　取　票',256,42,39,col,600,'Noto Serif CJK JP')
 for(let j=0;j<16;j++)line(37,73+25*j,476,73+25*j,j===0||j===15?2:1.1,col)
 line(36,73,36,448,1.86,col);line(476,73,476,448,1.86,col)
 let pos=0
 for(let t of ['第　四十二　番','高 瀬　春 子','町立診療所','東　桟　橋','平成 十 一 年 複写']){
  type(t,50,86+pos*66.6,20,col,500,'Noto Serif CJK JP','left')
  pos+=1.5
 }
 ring(392,408,38,4,k?'#cae2fe':'#c9381d')
 type('済',392,411,36,k?'#cae2fe':'#c9381d',700)
})
await plaque78('box78','白 灯 台','九 〇 番　連 絡 用')
await plaque78('ring78','綱 を 引 く','渡り廊下　鐘の下',p78,c78)
await plaque78('chair78','毛布返却所','受付係にお返しください',p78,green78)





sheetRatios.shelterNumbers=1.4
await make('shelterNumbers',()=>{
 bg('#f3e8c7')
 const w=512/7
 for(let n=0;n<43;n++){
  const x=n%7*w,y=floor(n/7)*w,k=n===42?'#af351c':'#2e362e'
  box(x+4,y+5,w-8,w-10,k);box(x+5.5,y+7,w-11,w-14,'#f7e6ba')
  type(String(n+1).padStart(2,'0'),x+w*.5,y+w*.5,43,k,700,'Noto Serif CJK JP','center',w-21)
 }
})
sheetRatios.chairRelated=2.71
await plaque78('chairRelated','係 員 席')



const {evidence}=await import('../src/play/testimony.ts')
Object.assign(sheetRatios,{townProof:4.64,carbonProof:4.64,tab78:2.717})
await plaque78('townProof','町 の 報 告','九 月 三 日　放送係',green78,p78)
await plaque78('carbonProof','聞取票　本人控','第 四 十 二 番　高 瀬 春 子','#553626',p78)
await plaque78('tab78','書 類 照 合','内　部　用',p78,c78)
for(let i=0;i<6;i++)for(let k=0;k<3;k++){
 const id=['report78','trace78','read78'][k]+i,warm=k===2
 sheetRatios[id]=5.08
 await make(id,()=>{
  const r=rand(2768+36*i+k),col=k===0?'#392a23':warm?'#322b38':'#504c69'
  bg(k===0?'#dfd1ad':warm?'#fff2b6':'#38374b')
  if(k>0)for(let j=0;j<4300;j++)oval(r()*512,r()*512,r()*2.7,r()*8,'rgba(38,34,52,.071)')
  for(let a of [31,480])line(0,a,512,a,4.2,k===0?'#b29377':warm?'#d6a86e':'#343141')
  if(k===0){
   line(64,32,64,477,1.33,'#81624a')
   type(''+(i+1),33,255,163,'#914726',600,'Noto Serif CJK JP')
  }
  type(evidence[i][k===0?1:0],k===0?77:23,265,163,col,600,k===0?'Noto Serif CJK JP':'Noto Sans CJK JP','left',k===0?416:469)
 })
}
await make('pencil78',()=>{
 const r=rand(7381)
 for(let j=0;j<6;j++){
  ctx.beginPath()
  for(let k=0;k<=99;k++){
   let t=k/99,a=t*6.93+.177*j-.76
   ctx.lineTo(255+201*cos(a)+17*sin(a*2)+r()*12,269+184*sin(a)+18*cos(a*3.7)+r()*13)
  }
  ctx.lineWidth=6+r()*6;ctx.strokeStyle='rgba(193,27,8,.65)';ctx.stroke()
 }
},256)





const wash90='#e5dbb8',oil90='#254750',brown90='#663831',blue90='#294a66',cast90='#1d2525',wine90='#922e20'
const directory90=[
 ['keeper90',3.787,'汐 見 白 灯 台','職 員 通 用 口'],
 ['repaint90',2.96,'塗 替 工 事 中','塔内は立入禁止',wine90],
 ['yellow90',3.118,'← 灯 室','足 場 通 行 可',oil90],
 ['role90',2.481,'白灯台　九〇','直通',brown90],
 ['false90',2.727,'　信号所 →','霧笛　頭上注意',brown90],
 ['ear90',3.059,'霧　笛','吹鳴中　足元注意',wine90],
 ['rotor90',3.091,'風向観測所','足場係　呼出',blue90],
 ['under90',3.27,'頭 上 注 意','かがんで通れ',wine90],
 ['sight90',2.93,'望 遠 鏡','西桟橋　屋上',cast90],
 ['horizon90',2.816,'白 灯 台','灯火標高　三十二米',blue90],
 ['switch90',2.419,'灯 器 室','霧中信号　停止',cast90],
 ['finder90',2.493,'西 待 合 室','陸側　昇降口',oil90],
 ['launch90',2.911,'滑 車　→','荷送線　第一号',wine90],
 ['break90',3.16,'自 動 制 動','走って取っ手をつかむ',blue90],
 ['crate90',2.571,'汐見灯台','こわれもの',brown90],
 ['second90',2.593,'交換台　〇二','直　通',cast90],
 ['stop90',3.577,'　←　事 務 室','海面から十米'],
 ['up90',2.784,'灯 室　↑','足場　使用可',oil90],
 ['case90',2.519,'換　板','使用済　８月３１日',brown90],
 ['last90',3.05,'白灯台　荷受所','終　端',blue90],
 ['left90',3.134,'第二通路　→','局へお帰りの方へ'],
 ['caution90',3.423,'通行中はお静かに','借りている壁です',wine90],
 ['sail90',1.421,'海上用','回線器',oil90]
]
for(let [key,ar,title,sub,c0=oil90] of directory90){
 sheetRatios[key]=ar
 await make(key,()=>{
  bg(c0);box(7,17,498,478,wash90);box(10,24,492,465,c0)
  for(let x of [22,490])for(let y of [62,451])oval(x,y,3.33,8.71,'#432919')
  type(title,256,187,176,wash90,800,'Noto Sans CJK JP','center',447)
  box(36,305,440,2,wash90)
  type(sub,256,394,89,wash90,600,'Noto Serif CJK JP','center',437)
 })
}
for(let i=0;i<3;i++){
 const name=['shift90','choice90','wake90'][i];sheetRatios[name]=.704
 await make(name,()=>{
  bg(wash90)
  const m=[['見張り当直日誌','汐見白灯台　八月三十一日','霧が晴れるまで','下の詰所で待機','午前 二時 十九分','西の屋上、点灯','確認者　　　　'],['直通回線','本宅呼出　通話中','白　灯　台','九〇番　交換','呼出　午前二時','使用中　よびなおし','担当者　　　　'],['荷物受領書','自動制動　試験運転','発　白灯台','受　下の詰所','品名　靴　一足','中に　手紙','受領印　　　　']][i]
  type(m[0],256,61,52,cast90,600,'Noto Serif CJK JP','center',463)
  type(m[1],256,118,21,oil90)
  for(let j=0;j<8;j++)line(36,149+44*j,476,149+44*j,1,oil90)
  for(let j=2;j<m.length;j++)type(m[j],56,174+(j-2)*44,24,j===5?wine90:oil90,500,'Noto Serif CJK JP','left',394)
  ctx.save();ctx.translate(381,391);ctx.scale(1/aspect,1);ring(0,0,39,1.62,wine90);ring(0,0,32,1,wine90)
  ctx.restore()
  type(i===1?'保留':'汐見',381,391,22,wine90)
 })
}
sheetRatios.drum90=1
await make('drum90',()=>{
 bg('#dad6bb')
 for(let n=0;n<72;n++){
  const a=TAU*n/72,R=n%9?210:198,x=Math.sin(a),y=-Math.cos(a)
  line(256+R*x,256+R*y,256+223*x,256+223*y,n%9?1.26:3.18,'#222224')
 }
 for(let j=0;j<8;j++){
  const a=TAU*j/8
  type(['北','北東','東','南東','南','南西','西','北西'][j],256+157*Math.sin(a),256-157*Math.cos(a),j%2?24:42,j===0||j===6?wine90:cast90,700,'Noto Serif CJK JP')
 }
 type('風　向',256,299,38,cast90)
 ring(256,256,236,2,cast90)
 ring(256,256,229,2,cast90)
})



const secondWing=[
 ['quit90',2.821,'この先、貸出中','しゃがんで通れ',wine90],
 ['borrow90',2.727,'　返　却　口　','壁に指を挟まないこと',cast90],
 ['open90',2.813,'通話の壁','受話器をあげる',oil90],
 ['shut90',2.821,'休止の壁','受話器をおろす',brown90],
 ['underfoot90',2.337,'音を立てない','小さな方がお休みです',wine90],
 ['wakeUp90',3.711,'着替え・おむつ替え','使用中はお静かに',oil90],
 ['firstBay90',2.504,'１　磯 辺','自宅　店の奥',cast90],
 ['secondBay90',2.504,'２　高 瀬','当直宿舎',blue90],
 ['thirdBay90',2.504,'３　今 井','写真館　二階',wine90],
 ['endBay90',3.034,'　放送局へ　→','事務室　内線〇二',oil90],
 ['walk90',3.144,'　←　事務室','第二通路　臨時',blue90],
 ['pickup90',2.977,'壁 の 札','切 り 離 し 厳 禁',cast90]
]
for(let [key,ar,title,sub,color] of secondWing){
 sheetRatios[key]=ar
 await make(key,()=>{
  bg(color)
  box(6,18,500,478,wash90);box(10,28,492,459,color)
  for(let x of [21,491])for(let y of [67,445])oval(x,y,3.9,10.71,'#321807')
  type(title,256,182,156,wash90,800,'Noto Sans CJK JP','center',437)
  box(38,301,436,3,wash90)
  type(sub,256,391,83,wash90,600,'Noto Serif CJK JP','center',432)
  for(let j=0;j<141;j++)oval(rng()*512,rng()*512,2.3*rng(),1.3+rng()*4.3,cr(64,52,34,.104+.211*rng()))
 })
}
for(let n=0;n<3;n++){
 const name=['wallSuzu','wallMio','wallGuide'][n];sheetRatios[name]=.738
 await make(name,()=>{
  bg(['#daceac','#d8cea9','#ddcfaa'][n])
  const ink=cast90
  for(let i=0;i<2;i++){
   const x=14+4*i,y=12+3*i
   rect90(x,y,512-x*2,512-y*2,1,ink)
  }
  function rect90(x,y,w,h,l,c){
   line(x,y,x+w,y,l,c);line(x,y+h,x+w,y+h,l,c);line(x,y,x,y+h,l,c);line(x+w,y,x+w,y+h,l,c)
  }
  type(['貸　壁　票','貸　壁　票','連　絡　票'][n],256,57,37,ink,700,'Noto Serif CJK JP')
  type(['磯辺商店　奥六畳','当直宿舎　二〇三','第二通路　仮設中'][n],256,108,23,brown90)
  for(let i=0;i<7;i++){
    const y=144+43*i
    line(33,y,479,y,1,cr(39,66,74,.7))
  }
  const words=[['所有者　　　 磯辺','借りたもの','　壁、ものさし','　こどもの絵','返却日','　未定'],['所有者　　　 高瀬','借りたもの','　壁、ひも電話','　取り付けた画鋲','返却日','　早急に'],['受話器を上げると','青の壁が降りる。','赤の壁は通話を切る。','','寝ている方がいます。','　静かにお通り下さい。']][n]
  for(let j=0;j<words.length;j++)type(words[j],47,165+j*43,21,ink,500,'Noto Serif CJK JP','left',418)
  type('汐見町　放送課',77,451,14,oil90,600,'Noto Sans CJK JP','left',194)
  ctx.save();ctx.translate(395,421);ctx.rotate(-.063);ctx.scale(1/aspect,1)
  ring(0,0,42,1.71,wine90);ring(0,0,38,1,wine90);line(-37,-12,37,-12,1,wine90);line(-37,12,37,12,1,wine90)
  ctx.restore();type(n===2?'確認':'貸出',395,421,16,wine90)
 })
}
sheetRatios.grew90=.226
await make('grew90',()=>{
 bg('#cab282')
 for(let i=0;i<201;i++)line(512*rng(),0,512*rng(),512,1,cr(77,38,12,rng()*.038))
 for(let i=0;i<62;i++){
  let y=501-7.858*i
  line(10,y,i%10?i%5?37:66:115,y,.767,cast90)
  if(i%10===0)type(80+i+'',126,y,14,cast90,600,'Noto Sans CJK JP','left',131)
 }
 for(let [cm,name,paint] of [[97,'みお',oil90],[111,'すず',brown90],[122,'すず',oil90],[129,'すず',wine90]]){
  let y=501-(cm-80)*7.858
  line(18,y,482,y-.6,1.7,paint)
  type(name,323,y-12,15,paint,600,'Noto Serif CJK JP','center',236)
 }
})


await make('whiteWest',()=>{
 dot(256,256,254,'#e3dabc');ring(256,256,240,4,cyan);ring(256,256,229,1,tea)
 type('西待合室',256,134,54,cyan)
 line(55,187,457,187,4,cyan);line(55,325,457,325,4,cyan)
 type('００４０',256,251,89,tea,800,'Noto Serif CJK JP')
 type('白 電 話',256,379,49,burgundy);type('汐見町',256,429,26,tea)
})
sheetRatios.sevenCalls=1.968
await make('sevenCalls',()=>{
 bg('#efe3bf')
 for(let j=0;j<5;j++)line(19,j*97+31,493,j*97+31,2,'#7f878799')
 line(19,15,19,496,2,'#9a6546');line(493,15,493,496,2,'#9a6546')
 place(269,241,-.028,()=>{
  let gen=rand(439),r='#3e3438'
  for(let [j,letter] of [...'あと ７かい   '].entries())place(j*41-221,gen(-43,-24),gen(-.147,.153),()=>type(letter,0,0,gen(59,81),r,400))
  for(let [j,letter] of [...'かけられます'].entries())place(j*43-217,gen(51,73),gen(-.123,.173),()=>type(letter,0,0,gen(59,76),r,400))
  for(let i=0;i<5;i++){
   let a=i*TAU*2/5-PI*.5,b=a+TAU*2/5
   line(74+29*cos(a),59+51*sin(a),74+29*cos(b),59+51*sin(b),4,'#306752')
  }
 })
 for(let i=0;i<125;i++)dot(rng(0,512),rng(0,512),rng(.5,2.1),'#6d361914')
})

// Number 02, submerged municipal exchange. Each enamel sign is printed at
// its installed aspect. The burnished border rolls into a steel surround.
async function underTag(id,ar,main,line2,col='#174341',base='#f2e5bb'){
 sheetRatios[id]=ar
 await make(id,()=>{
  bg(col)
  const r=rand(7710+Object.keys(manifest).length)
  for(let s of [-1,1]){
   let q=256+s*(256-16/ar)
   line(q,15,q,497,5/ar,base)
   line(14/ar,256+s*240,512-14/ar,256+s*240,5,base)
   for(let v of [-1,1]){
    let a=256+s*(256-53/ar),b=256+v*199
    oval(a,b,11/ar,11,tea)
    oval(a,b-2,9/ar,7,'#b18c56')
    line(a-6/ar,b+3,a+6/ar,b-3,2,tea)
   }
  }
  type(main,256,line2?179:243,line2?175:278,base,600,'Noto Sans CJK JP','center',512-142/ar)
  if(line2){
   line(77/ar,314,512-77/ar,314,3,base)
   type(line2,256,383,91,base,400,'Noto Serif CJK JP','center',512-154/ar)
  }
  for(let j=0;j<1120;j++){
   let y=r(0,1)**4*118
   oval(r(0,512),r()<.5?512-y:y,r(.3,4)/ar,r(.7,2.7),'#42230c50')
  }
 })
}
await underTag('master02',4.315,'海 底 電 話 交 換 室','汐 見 町　　昭 和 三 十 七 年 竣 工')
await underTag('two02',2.4027,'交 換 室','０２')
await underTag('key02',2.78,'入 線','足場　通話中に上昇','#0b405d')
await underTag('back02',2.78,'返 線','足場　終話後に上昇','#802f1f')
await underTag('south02',3.98,'西待合室　００４０','迷子用回線　　係員を呼んでください','#6a3a24')
await underTag('chair02',2.04,'当直席','呼  出  中','#98291c')
await underTag('line02',3.09,'親　　子','二人待ち　接続盤')
await underTag('bank02',3.58,'回 線 を 止 め る','保守員通路　　↓　　非常引き手','#67472e')
await underTag('run02',3.114,'非 常 引 き 手','赤 い 紐 を 引 け','#832f1b')
await make('bowl02',()=>{
 dot(256,256,255,'#ece0bc');ring(256,256,243,3,tea)
 for(let i=0;i<90;i++)place(256,256,i*TAU/90,()=>line(0,-239,0,i%5?-222:-208,i%5?2:5,tea))
 for(let i=0;i<=6;i++)place(256,256,(i-3)*TAU/9,()=>type(String(i*10),0,-179,46,tea))
 type('待　機',256,159,31,burgundy);type('接 続 時 間',256,351,34,tea);type('秒',256,401,27,tea)
})
sheetRatios.tally02=1.182
await make('tally02',()=>{
 bg('#dccfa5')
 type('着    信    記    録',254,53,43,tea)
 for(let j=0;j<12;j++)line(18,91+j*35,497,91+j*35,1.6,cyan)
 for(let x of [18,92,223,381,497])line(x,91,x,476,1.73,cyan)
 for(let i=0;i<11;i++){
  let y=108+i*35
  type(i?'0'+(i+12):'台',53,y,21,tea)
  type(i?['','30','672','04','31','78','0040','0040','0040','0040','0040'][i]:'呼先',156,y,24,tea)
  type(i?'午前 2時'+(i<6?i+8:17)+'分':'時分',301,y,21,tea)
  type(!i?'備考':i<6?'取次':'通話中',436,y,21,i<6?tea:burgundy)
 }
})

for(let [n,str] of ['一','二','三','高瀬修一','磯辺商店','東船長','迎え係'].entries()){
 let id='telephoneRow'+n
 sheetRatios[id]=n<3?1.323:3.432
 await make(id,()=>{
  bg(n<3?'#243932':'#e7d8ae')
  let lineColor=n<3?'#f6e2bc':'#312e23'
  for(let j=0;j<97;j++)oval(rng(0,512),rng(0,512),rng(.3,3.2),rng(.3,2.14),'#67402736')
  type(str,256,253,n<3?291:234,lineColor,600,'Noto Serif CJK JP','center',465)
 })
}
await underTag('children02',4.6,'親 子 回 線','相 手 を た し か め て か ら','#733423')

await underTag('trunkWarn',4.098,'聴 話 器 を 外 す こ と','終業後はかならず預けること','#162e35')
await underTag('coatDuty',3.241,'高　瀬','汐見町　通　信　課','#c8bf97','#232628')
await underTag('trunkDoor',3.044,'保 守 員 通 路','↓　交換室　入口へ','#124158')
await underTag('trunkLock',3.499,'予 備　回 線','無断で使用しないこと','#8f4328')
await underTag('tapeLocker',3.171,'録　音　係','０３　　原 盤 保 管 庫','#543b2d')
await underTag('officeStrings',3.108,'座 席 を 離 れ る 際','着信は保留にしてください','#74352b')
// Objects in the film library, including the same laundry pin on two emulsion prints.
const firstShiftAlbum=await loadImage('art/first-shift.png')
for(let i=0;i<4;i++){
 const name=['sleeve03','case03','ferry03','shoes03'][i]
 sheetRatios[name]=1.512
 await make(name,()=>ctx.drawImage(firstShiftAlbum,6+(i%2)*768,6+Math.floor(i/2)*512,756,500,0,0,512,512),512)
 await sharp('art/first-shift.png').extract({width:756,height:500,left:6+(i%2)*768,top:6+Math.floor(i/2)*512}).webp({quality:96}).toFile('assets/images/album'+(i+24)+'.webp')
}
await underTag('keep03',4.235,'原 盤 保 管 庫','汐見町　電話放送局　　録音係','#45271f')
await underTag('record03',3.123,'返 却 口','青い缶を戻すところ','#144668')
await underTag('catalog03',3.841,'貸 出 目 録','使用票は元の場所へ','#40372c')
await underTag('lower03',4.991,'一　次　録　音','複製前　　取り扱いに注意','#285458')
await underTag('upper03',3.71,'放 送 済','防災教育映画　　原版','#77312a')
await underTag('splice03',3.1,'照 合 室','担当　今井 冴子','#4d322b')
await underTag('align03',3.393,'同 期 標 識','基準音を合わせる','#43332d')
await underTag('duty03',2.428,'保 管 庫','０３','#14475b')
await underTag('lamp03',2.977,'録 音 中','お静かに','#9d211c')
await underTag('booth03',5.094,'八 月 三 十 一 日','午前 二 時 十 七 分　西待合室・自動記録','#4d211e')
await underTag('week03',3.799,'非 常 用 階 段','巻き戻し中　閉鎖','#324e3c')
await underTag('drop03',3.441,'下 り 専 用','↓　返却口へ','#76351d')
await underTag('journey03',3.178,'渡 り 板','通話中に引き出す','#154863')
await underTag('rest03',3.511,'一 時 停 止','受話器を置くこと','#92341e')
for(let i=0;i<9;i++){
 const span=['昭和 三十七年','昭和 四十年','昭和 四十五年','昭和 五十年','昭和 五十五年','昭和 六十年','昭和 六十二年','平成 元年','平成 五年'][i]
 await underTag('tab03'+i,4.414,span,'汐 見　　保 存 音 源',i===6?'#9a3726':'#483628')
}
await underTag('arm03',4.362,'番 組　原 盤','検　聴　用　　禁帯出','#d6ba89','#41321e')
await underTag('invert03',2.823,'消 音 試 験','右を反転　　二つの針を合わせる','#382818')
await underTag('lowerLeft03',3.114,'左　　音 源','局内　放送と通話','#133c3e')
await underTag('lowerRight03',3.114,'右　　音 源','場内放送のみ','#5b271f')
await underTag('volume03',3.114,'右　音　量','しぼる　　　大','#24433a')
await underTag('minus03',1.884,'逆　相','右のみ','#723325')
await underTag('pair03',4.142,'原 音　　照 合','左右　同時再生','#0f3f3a')
await underTag('copy03',3.714,'試 聴 室','足元注意　　リールの裏側','#66412b')
await underTag('wing03',4.813,'放 送 記 録','昭和 六十二年　八月分','#2b453d')
await underTag('letter03',3.713,'西　待 合 室','白 電 話　　〇〇四〇','#1c4b61')
await underTag('line03',3.411,'終 端 ま で','再生中は扉を開けないこと','#962911')
await underTag('bracket03',3.821,'カ ウ ン タ ー','復帰ボタンを押す','#0a3d35')
await underTag('exit03',4.714,'返 却 口 へ','臨時渡り廊下　　下り専用','#5c3329')
await underTag('peg03',4.263,'左　右　照　合','汐見町　電話放送局　第 ０３ 号','#293c36')
sheetRatios.pairVU=1.982
await make('pairVU',()=>{
 bg('#f6deab')
 let co='#271b13'
 for(let i=0;i<=40;i++){
  const a=1.57*(i*.025-.5)
  const point=r=>[256+Math.sin(a)*r/1.982,530-Math.cos(a)*r]
  const [x,y]=point(423),[u,v]=point(i%5===0?359:392)
  line(x,y,u,v,i%5===0?6:2.3,i>=35?'#ac2714':co)
  if(i>0){let aa=a-1.57*.025;line(x,y,256+Math.sin(aa)*423/1.982,530-Math.cos(aa)*423,6.3,i>34?'#ac2714':co)}
  if(i%5===0)type(i/5+'',...point(476),61,co,600)
 }
 type('VU',256,271,82,co,600)
 type('Ｓ Ｈ Ｉ Ｏ Ｍ Ｉ',256,366,35,co,500)
},512,97)
sheetRatios.trim03=1
await make('trim03',()=>{
 bg('#23352d')
 for(let i=0;i<11;i++){
  const a=(i-5)*.409
  type(i+'',256+210*Math.sin(a),256-210*Math.cos(a),43,'#f8ead2',600)
 }
 type('右 音 量',256,466,55,'#f8ead2',500)
},384,95)
await underTag('down03',4.363,'テ ー プ に 注 意','合図で越える','#751b13')
await underTag('outside03',2.963,'外 周 路','開放中','#3d4939')
await underTag('inlet03',3.991,'受 話 口','片方ずつ　耳をあててください','#532d20')
await underTag('bell03',3.211,'呼 び 返 し','受話器を取ると中の声が聞こえます','#123d43')
await underTag('please03',5.232,'録 音 中 は お 静 か に','','#7c2018')
await underTag('time03',2.368,'五　秒','話す長さ','#7d281a')
await underTag('less03',3.815,'放 送 取 消 願','原稿の差し替えはこちら','#85401e')
await underTag('speaker03',3.318,'立 会 人','磯辺商店　　記録用','#26392a')
await underTag('glass03',5.061,'水 密 扉','緊急時以外の開放を禁じます','#6c3528')
await underTag('after03',3.934,'切 れ 端','漂流物　拾得場所を記入','#6a3a35')
await underTag('hold03',3.837,'合 図 の あ と で','原盤をそろえてから受話器を取る','#244239')
await underTag('delay03',2.824,'爆 音 注 意','録音灯の数を確かめること','#6f2615')
await underTag('slip03',3.843,'控　　室','電話番号の一覧は窓のそば','#223636')
await underTag('guest03',1.423,'実 習 生','今井　冴子','#e9dbc4','#34231c')
await underTag('wt03',3.731,'発 声 練 習','汐見町 電話放送局','#17343b')
await underTag('back03',4.442,'西 待 合 室　帰 宅 の 件','昭 和 六 十 二 年　九 月 一 日','#373730')
await underTag('redBook03',2.879,'放 送 原 稿','控　　昭和六十三年度','#8a261f')
await underTag('rewind03',4.712,'巻 き 戻 し','↓　　最下段で回線を切る','#385c67')
await underTag('lintel03',4.843,'電 話 放 送 局　試 聴 室','複製担当　　電話は声のかよう道です','#155255')
await underTag('forms03',3.613,'原 盤 使 用 票','検聴後も廃棄しないこと','#e6d3a1','#63422a')
await underTag('belt03',3.816,'原 盤 返 送 口','通話中のみ運転　　途中停止厳禁','#22524f')
await underTag('bridge03',3.487,'身 を 低 く','巻込み注意','#823e20')
await underTag('brake03',3.367,'停　　止','受話器を置いてください','#63251e')
await underTag('drive03',3.176,'低 速 試 運 転','返送用　　手動ブレーキ','#775026')
await underTag('home03',3.536,'返　却　口','階段より内線電話へ','#19534a')
await underTag('rollover03',3.783,'海 水 に つ け な い','貸出票は事務所まで','#753923')
await underTag('power03',3.164,'通 話 中','この先に空きはありません','#8c2621')
await underTag('spacing03',2.237,'間　隔','２.４ 米','#634938')
await underTag('safeDeck03',3.751,'作 業 員 限 り','点検時には必ず二名で作業のこと','#64531f')
await underTag('perWeek03',2.483,'火・水・金','午前七時　朝便','#4b5251')
await underTag('waiting40',4.311,'西　待　合　室','汐 見 町 営 渡 船','#194349','#eef4dd')
await underTag('boarding40',4.82,'の り ば','切符をお持ちください','#1c3d44','#f8f3de')
await underTag('answer40',3.96,'白 電 話','お迎えのお呼び出し　無料','#d6d3b2','#334538')
await underTag('bell40',2.833,'呼　出　中','足もとにご注意','#742517')
await underTag('cycle40',3.67,'陸 橋 通 行 止','迂回路はありません','#8a3928')
await underTag('rush40',3.498,'二 番 桟 橋','潮が引いたら渡れます','#234845')
await underTag('exit40',2.697,'点 検 口','外に階段があります','#285544')
await underTag('unseen40',3.23,'白 灯 台','非常時は海側の灯りを三回','#633427')
await underTag('side40',2.381,'手　洗','奥は清掃中','#d6d4b4','#315458')
await underTag('staff40',2.711,'乗 船 券','片道のみ・大人 百二十円','#6f3123','#e7d09d')
await underTag('reach40',2.168,'伝 言 板','係員まで','#304943')
sheetRatios.step40=.431
await make('step40',()=>{
 bg('#eac769')
 for(let i=0;i<5;i++){
  type('一人ずつね'[i],256,61+i*98,88,'#542b21',800)
 }
})
sheetRatios.waitHere40=1.374
await make('waitHere40',()=>{
 bg('#e7d8b3')
 for(let i=0;i<4;i++)line(17,191+i*86,499,191+i*86,2,'#596d5e85')
 type('まいごの　でんわ',256,72,66,'#24645d',800)
 for (const [i,s] of ['しろいでんわを　さがしましょう','おなまえを　おしえてね','むかえが　くるまで','でんわのまえで　まちましょう'].entries()){
  type(s,32,151+i*86,i===3?45:42,i===3?'#a23b23':'#38332f',600,'Noto Sans CJK JP','left',452)
 }
 type('汐見町　夏の電話教室',338,480,24,'#28655e')
},576)
sheetRatios.stub40=2.041
await make('stub40',()=>{
 bg('#e5c187')
 for(let j=0;j<88;j++)line(j*6,0,j*6-41,511,.89,'#cc6d471f')
 for(let j=1;j<518;j+=23)line(91,j,91,j+13,2,'#383024')
 for(let j=0;j<2;j++){
  box(8+j*484,13,3,478,'#793923');box(8,13+j*477,488,5,'#793923')
 }
 type('西',50,137,87,'#6f3320')
 type('東',50,344,87,'#6f3320')
 type('汐 見 町 営 渡 船',292,85,75,'#522c24',700,'Noto Serif CJK JP','center',341)
 type('西 港　→　東 港',292,223,113,'#1d2823',800,'Noto Serif CJK JP','center',354)
 type('小児　　　６０円',295,369,75,'#58291d',600,'Noto Serif CJK JP','center',348)
 type('００ ４０　　発売当日限り有効',290,452,35,'#30302c')
},448)
sheetRatios.paySlip40=2.697
await make('paySlip40',()=>{
 bg('#ead6a2')
 for(let i=0;i<24;i++)line(0,i*22,512,i*22,2,'#644b2922')
 for(let k of [6,497]){
  line(k,4,k,508,2,'#793528')
  line(5,k,498,k,5,'#793528')
 }
 type('汐見町営渡船　　一日船長',251,123,92,'#213432',800,'Noto Serif CJK JP','center',434)
 type('磯辺　すず',221,331,180,'#322818',600,'Noto Serif CJK JP','center',349)
 place(417,335,-.232,()=>{
  ctx.scale(1/aspect,1)
  ring(0,0,100,8,'#ad281dbd')
  ring(0,0,91,3,'#ad281dba')
  ctx.scale(aspect,1)
  type('出勤',0,0,72,'#ad281dcb')
 })
})
sheetRatios.pink40=2.42
await make('pink40',()=>{
 bg('#da7773')
 box(0,9,512,497,'#f6ac99')
 box(121,14,270,480,'#ef917f')
 for(let j=0;j<2;j++)for(let i=0;i<4;i++)for(let k=0;k<5;k++){
  oval(17+399*j+i*25,45+k*105,4,9,'#69262461')
 }
 type('でんわ',256,258,172,'#671924',700,'Noto Serif CJK JP','center',229)
})
sheetRatios.oneWay40=7.29
await make('oneWay40',()=>{
 bg('#762917')
 for(let i=0;i<2;i++){
  box(6,29+452*i,500,6,'#ead1a5')
 }
 type('きっぷのおかね　　六十円',256,248,236,'#fae4bc',600,'Noto Serif CJK JP','center',413)
})
await underTag('cage40',4.14,'救 難 呼 出 灯','汐見町　西渡船場　第七号','#715126','#fce6b9')
await underTag('open40',3.35,'← 開 け る','地上局直通　〇〇','#823626')
await underTag('captain40',2.84,'一 日 船 長','い そ べ　す ず','#f5d7aa','#6d341f')
await underTag('over40',2.209,'退 勤','おつかれさま','#a62f19','#fff2cc')
await underTag('locker40',4.41,'船 員 控 室','取り扱いは船長に限る','#284343','#d9cb94')
await underTag('line00',2.11,'〇 〇','地上局直通','#142621')
await underTag('ring40',3.448,'係 員 用 通 路','作業中はベルを鳴らすこと','#5c361e')
await underTag('cross40',3.787,'切 り 離 し','巻き取りに注意','#7c2623')
await underTag('line40sign',5.99,'汐 見 町 営 渡 船　西 陸 橋','定員十名　　通話中は立ち止まらないこと','#26474b')
await underTag('duck40',4.443,'頭 上 注 意','桁下　一米二〇','#752619')
await underTag('grab40',3.646,'吊　り　棒','手を離すな','#75451b')
await underTag('below40',3.439,'乗　換　口','停止位置で切り離す','#733322')
await underTag('others40',3.91,'地 上 連 絡 線','閉局後は必ず抜くこと','#2d4552')
await underTag('census40',2.66,'人　　員','連絡路　定員十名','#1d423c')
await underTag('back40',3.126,'東　詰','高台側出口','#2b3942')
await underTag('weir40',3.313,'作 業 床','通話中　昇降注意','#583f2d')
await underTag('key40',3.169,'引 き 綱','つないだまま渡ること','#114647')
for(let i=0;i<3;i++)await make('passenger40'+i,()=>{
 bg(i===2?'#941e15':'#d8d0ad')
 const dye=i===2?'#fff3d6':'#18241e'
 type(String(i),256,251,486,dye,800,'Noto Sans CJK JP','center',417)
 for(let j=0;j<14000;j++)dot(rng(0,N),rng(0,N),rng(.24,1.784),cr(34,18,13,rng(.036,.473)))
 for(let x of [9,483]){ctx.fillStyle='#322822';ctx.fillRect(x,225,21,59)}
 ctx.fillStyle='rgba(42,26,8,.56)';ctx.fillRect(0,254,512,5)
},256)
// The address at the entrance is repeated, exactly, on the door across the inlet.
await underTag('name00',2.274,'高 瀬','','#edd4ac','#321901')
await underTag('address00',2.784,'千 鳥 一 丁 目','汐見町　八番三号','#144659','#f4edc6')
await underTag('post00',3.91,'新 聞　 郵 便','','#733023')
await underTag('call00',2.403,'共 同 電 話','高瀬　呼出','#183e38')
await underTag('baths00',3.097,'浜の湯','入浴　成人二百円','#3c4b5a')
await underTag('store00',4.113,'靴 修 理　 か か と','靴とカバン　あかつき','#76524a')
await underTag('storefront00',3.446,'し お み 薬 局','夜間は裏の通用口へ','#2b4944')
sheetRatios.myKey00=2.222
await make('myKey00',()=>{
 bg('#edd9b8')
 let r=rand(4507)
 for(let i=0;i<1800;i++)dot(r(0,N),r(0,N),r(.4,3.2),'#9040221b')
 type('みお',242,255,329,'#191f3e',600,'Noto Serif CJK JP','center',423)
 for(let i=0;i<11;i++)line(r(0,500),490,r(0,500),r(451,485),3,'#51231e6a')
})

for(let [id,label,b,g] of [
 ['tub00','浜の湯','#174051','#f4e1bd'],
 ['tablet00','くすり','#f4edda','#a8462a'],
 ['glue00','靴修理','#67251d','#f4d594']
]){
 sheetRatios[id]=.337
 await make(id,()=>{
  bg(b)
  const rng=rand(8983)
  for(let i=0;i<440;i++)oval(rng(0,512),rng(0,512),rng(1,7),rng(1,4),'#2d190816')
  for(let i=0;i<label.length;i++)type(label[i],256,94+i*157,129,g,600,id==='tablet00'?'Noto Sans CJK JP':'Noto Serif CJK JP','center',476)
  for(let i=0;i<24;i++)line(rng(0,510),0,rng(0,510),512,1.74,'#4125051d')
 })
}
await underTag('phoneShop00',4.333,'電 話 加 入　取 次','新設 ・ 移転 ・ 修理','#284355')
await underTag('summerShop00',3.714,'冷やし中華','八月末まで','#674235')
await underTag('rent00',2.819,'空 室','磯辺商店まで','#d0be91','#52261a')
await underTag('clothes00',3.713,'屋 根 の 上','降りるときは手を離す','#523a2a')
await underTag('lineDown00',3.127,'電線に注意','ひとりずつお渡りください','#683d22')

// Pencil marks cut directly into the post, each at the height of the
// child that summer. There are no marks for Suzu after August 1987.
sheetRatios.growing00=.239
await make('growing00',()=>{
 const r=rand(23)
 for(let [h,s,c] of [
  [1.002,'みお　五つ','#331908'],
  [1.107,'みお　六つ','#23160d'],
  [1.229,'すずちゃん','#76211c'],
  [1.276,'四年生','#373332'],
  [1.423,'卒業おめでとう','#15191b'],
  [1.498,'十四才','#141c2d'],
  [1.572,'みお　十八','#291e1b']
 ]){
  const y=(1.619-h)*512/.719
  let a=r(-5,3)
  line(17,y,482,y+a,1.34,c)
  line(13,y-1,389,y+a-2,.67,c+'b4')
  place(226,y-11,r(-.036,.052),()=>type(s,0,0,16,c,500,'Noto Serif CJK JP','center',452))
  for(let i=0;i<88;i++)line(r(23,497),y+r(-2,0),r(16,471),y+r(-1,2),.33,c+'12')
 }
 type('ひとりで',284,480,11,'#512314')
})
sheetRatios.pane00=.834
await make('pane00',()=>{
 ctx.filter='blur(6px)'
 const r=rand(414)
 // A tiny upright hand against the inside of wet pebbled glass.
 const mark='#172331bc'
 oval(244,296,111,113,mark,.107)
 oval(223,383,73,67,mark,-.033)
 for(let [x,y,k,l] of [[133,171,-.281,84],[203,132,-.128,103],[282,114,.084,126],[360,161,.364,103],[397,277,.843,86]]){
   oval(x,y,24,l,mark,k)
   oval(x-l*.824*sin(k),y+l*.824*cos(k),29,l*.446,mark,k)
 }
 ctx.filter='none'
 ctx.globalCompositeOperation='destination-out'
 for(let i=0;i<1107;i++)oval(r(38,462),r(14,454),r(.1,2.8),r(1,6),'#ffffff78')
 ctx.globalCompositeOperation='source-over'
})
await underTag('bathTag00',2.641,'お ふ ろ','','#5f3f2c','#ebd59e')
await underTag('oneDay00',3.784,'汐見町診療所','夜 間 通 用 口　鍵','#2d4b4d','#f6edd7')

await underTag('hot41',3.026,'熱湯注意','はじめは水から','#efe1bb','#803013')
await underTag('mist41',2.25,'波 野','ミルク石鹸','#ead9aa','#993319')
await underTag('camellia41',1.327,'椿','シャンプー','#742e23','#f7d38b')
await underTag('moist41',1.327,'花','リンス','#317273','#e2e7cb')
await underTag('tap41',4.1,'汐見町診療所','創立十周年記念　第五病棟','#dcd697','#2a5056')
await underTag('tin41',3.017,'しゅういち','すいちゅう　みおの','#eee0bd','#3e2a21')
await underTag('hours41',3.243,'夜 勤 表','九 月　病 棟','#c9e1d8','#27362c')
await underTag('dial41',2.402,'高 瀬 方','内線　四一','#154651','#eee5c1')
await underTag('centre41',2.413,'母を呼ぶ','汐見町診療所','#6b2a2d','#e4deb4')
await underTag('lever41',2.91,'引いて抜く','排 水 栓','#a23e21','#fff9dd')
await underTag('mat41',3.092,'頭 上 注 意','くぐる','#9a5922','#fff8ce')
await underTag('warm41',3.691,'お ふ ろ の ふ た','お片付けは ふたりで','#bdd6c9','#1d4a4d')
await underTag('wet41',3.017,'通 話 中','声を聞かせて','#e4d997','#175256')
await underTag('mute41',3.017,'切ったあと','向こうで待ってる','#e4c595','#873022')
await underTag('reread41',2.37,'最 終 当 直','第四排水区','#183c46','#e0d29e')
await underTag('nightShift41',2.937,'九月の当直','高 瀬　春 子','#b2c7ac','#153d39')
await underTag('keyway41',2.622,'鎖 の 外 し 方','赤いつまみを　下の穴へ','#f4e2b7','#2c4c4e')
await underTag('two41',2.319,'ひ と り で','あけないで','#215659','#ffde9e')
await underTag('low41',4.311,'水 が 引 い て か ら','下の輪へ　一段ずつ降りる','#863f2d','#fff1c6')
await underTag('grate41',2.971,'第 四 排 水 区','逆流を認めたら　すぐ戻る','#153942','#fddaba')
await underTag('boot41',3.262,'内 線 １ ４','応答を待たずに回すこと','#eac774','#402d24')
// The digits hidden below the waterline. A worn vitreous enamel insert,
// dark blue downstrokes. Digit size follows the circular brass bezel.
for(let i=0;i<=9;i++){
 await make('disc41_'+i,()=>{
   bg('#ded1ab')
   const rng=rand(9018+i),c='#173744'
   for(let j=0;j<7100;j++){
     let x=rng()*512,y=rng()*512
     dot(x,y,rng()*2.77,cr(101,66,29,rng()*.097))
   }
   ring(256,256,224,4,c);ring(256,256,214,2,c)
   for(let n=0;n<60;n++){
     let a=n*TAU/60,l=n%5?205:196
     line(256+l*sin(a),256+l*cos(a),256+210*sin(a),256+210*cos(a),n%5?1.74:3.89,c)
   }
   type(String(i),256,239,318,c,900,'Noto Serif CJK JP','center',307)
   if(i===6||i===9)line(199,388,313,388,7,c)
   for(let j=0;j<284;j++){
     let x=rng()*512,y=rng()*512
     line(x,y,x+rng()*16,y-rng()*4,.67+rng()*1.94,cr(233,214,173,rng()*.497))
   }
 },512,94)
}
await underTag('out41',2.846,'せ ー の','と ぶ','#c58425','#112e32')
await underTag('hand41',3.31,'栓 を 抜 い た ら','おもちゃを　片づけましょう','#2c6673','#fff8df')
await underTag('clapper14',3.611,'０４　高 瀬 宅','相手が切ると　消えます','#29393e','#fde6c0')
await underTag('eyelet14',3.45,'局 内 試 験 用','発信　　地上局　　着信','#dfd3af','#44302a')
// Semi-dried salt follows the edges of the tread, with the instep left open.
for (const small of [0,1]) await make(small?'toe14':'salt14',()=>{
 const r=rand(1976+small)
 function puddle(x,y,w,h,b){
  oval(x,y,w,h,'#0c141ae4',b)
  oval(x,y,w*.912,h*.89,'#fcf0d3c8',b)
  oval(x+2,y+2,w*.83,h*.862,'#173842c2',b)
  for(let j=0;j<108;j++){
   let q=r(0,TAU),u=w*r(.85,1.08)*Math.cos(q),v=h*r(.91,1.02)*Math.sin(q)
   dot(x+Math.cos(b)*u-Math.sin(b)*v,y+Math.sin(b)*u+Math.cos(b)*v,r(.51,2.031),'#ffefcfbd')
  }
 }
 if(small){
  puddle(253,150,126,70,-.232)
  puddle(329,251,45,108,.19)
  puddle(268,402,81,94,.276)
  oval(301,333,49,75,'#435e5fa6',.372)
  for(let i=0;i<5;i++)puddle([142,222,284,337,382][i],[65,39,40,51,86][i],37-4*i,42-5*i,.34)
 }else{
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(157,441);ctx.bezierCurveTo(176,307,150,288,113,180);ctx.bezierCurveTo(82,28,209,-12,300,23)
  ctx.bezierCurveTo(414,68,393,143,374,225);ctx.bezierCurveTo(343,324,371,376,366,431)
  ctx.bezierCurveTo(344,538,171,508,157,441);ctx.closePath();ctx.clip()
  box(76,0,372,507,'#14221cbd')
  for(let i=0;i<2;i++){ctx.strokeStyle=i?'#fff9ddca':'#d1dbcf94';ctx.lineWidth=i?6:14;ctx.stroke()}
  for(let x=0;x<2;x++){
   let d=x===0?1:-1
   for(let j=0;j<14;j++){
    let y=33*j+13+(j>8?56:0)
    line(257+d*14,y+20,257+d*153,y-23,30,'#fbefceef')
    line(257+d*13,y+20,257+d*153,y-21,19,'#1a3544be')
    if(j%2)dot(257+d*72,y-1,9,'#0d1e1caf')
   }
  }
  ctx.globalCompositeOperation='destination-out'
  for(let j=0;j<2;j++)line(163+178*j,4,203+j*117,327,8,'#182321b4')
  box(128,308,149,45,'#1d2435df')
  ctx.restore()
 }
 ctx.globalCompositeOperation='destination-out'
 for(let i=0;i<6200;i++)dot(r(42,475),r(0,512),r(.4,4.51),cr(0,0,0,r(.16,.81)))
 ctx.globalCompositeOperation='source-over'
 for(let i=0;i<294;i++)dot(r(44,466),r(1,512),r(.67,3.72),r(0,1)>.261?'#162d368a':'#f3ffff8d')
},384)

await underTag('rung14',3.114,'西 側　吊 り 床','一人なら切る　二人ならつなぐ','#7a301e')
await underTag('lower14',3.481,'圧 力 試 験　１４','閉局後も親機が通話中のときは送出を継続','#1b4746')
await underTag('count14',2.474,'現 在 人 数','お一人ずつお乗りください','#2b443c')
await underTag('single14',2.841,'許 可 者 専 用','完全に開いてからお進みください','#743022')
await underTag('release14',3.523,'床 下 巡 視 路','立入時は呼びかけに返事をすること','#195136')
await underTag('aunt14',3.327,'高 瀬　様','お連れの方がお待ちです','#ecd5a9','#512a21')
await underTag('whistle14',3.021,'伝　声　管','使用後は栓を閉めてください','#5a231a')
await underTag('tap14',3.723,'応　答　試　験','足音が途切れたら　　一度たたく','#e7cf85','#411c13')
await underTag('beat14',3.442,'床 下 に 人 あ り','三回たたいて知らせる','#133433')
await underTag('pipeRight14',2.894,'放 送 口　→','最後の方は消灯のこと','#701d0d')
await underTag('gateDown14',3.442,'閉 局 の お 知 ら せ','引き継ぎは　午前六時','#eac595','#205250')
await underTag('barefoot14',3.311,'感　振　板','作業靴を脱いでください','#3a6162')
await underTag('trip14',3.24,'搬 送 装 置　東','通話が切れると停止します','#773518')
await underTag('speaker14',3.333,'５ ７ ２　 送 出','町内放送室につなぐ','#dfc995','#512017')
await underTag('releaseBrake14',3.275,'運　転','黒い釦を引く','#cdb56a','#412e21')
await underTag('gear14',3.102,'高 瀬 修 一','貸出装具　　返却口へ','#632519')
sheetRatios.morning572=1.386
await make('morning572',()=>{
 const r=rand(11189), black='#242928',red='#812419',serif='Noto Serif CJK JP'
 bg('#e4dfc9')
 for(let p=0;p<21866;p++)oval(r(0,512),r(0,512),r(.2,.97),r(.13,.579),p%2?'#75573920':'#faffff98')
 for(let i=0;i<2;i++){
  const x=10+i*250
  box(x,45,241,2,black);box(x,455,241,1,black)
  type('昭和６２年　８月３１日　　朝 刊',x+97,28,13,black,500,serif,'center',174)
  type(i?'一 面':'十 二 面',x+219,28,11,black,700,serif,'center',43)
  for(let j=0;j<5;j++){
   let top=55+j*80
   box(x,top-3,241,1,'#535143')
   for(let k=0;k<38;k++){
    if(i&&j<3&&k>16||!i&&j<2&&k<12||i===0&&j===3&&k>17)continue
    let h=r()>.15?14:Math.round(r(4,13))
    for(let u=0;u<h;u++){
     const px=x+k*6.311,py=top+u*5.31
     box(px+.531,py,r(2.24,3.374),r(3.57,4.579),cr(19,21,20,r(.31,.91)))
     line(px+.879,py+2.4,px+3.516,py+r(1.11,4),.71,'#d8d8dd')
    }
   }
  }
 }
 box(421,58,77,225,black)
 for(let [i,t] of [...'汐見新報'].entries()) type(t,460,86+i*55,48,'#fff5dd',900,serif)
 place(362,171,0,()=>{
  for(let [i,t] of [...'台風　今夜接近'].entries())type(t,32,-96+i*31,28,black,900,serif)
  for(let [i,t] of [...'海の便に影響も'].entries())type(t,7,-91+i*31,22,black,500)
 })
 box(12,56,69,147,black);box(15,59,63,141,'#e2e0ce')
 type('夏の',46,89,28,red,900,serif)
 type('朝市',46,125,34,black,900,serif)
 type('毎朝七時',47,174,17,black,700,serif)
 type('はじめての　おつかい',190,321,17,black,800,serif,'center',118)
 type('こども　写真コンクール',190,354,13,black,700)
 for(let x of [130,379])type('磯辺商店　　くじ引きは今日まで',x,476,18,black,600,serif,'center',233)
 for(let v of [1,-1]){
  for(let j=0;j<23;j++)box(256+j*v,.0,1,512,cr(34,17,2,.192/(1+j*.311)))
  for(let j=0;j<10;j++)box(0,246+j*v,512,1,cr(88,56,14,.134/(1+j*.251)))
 }
 for(let j=0;j<3121;j++)dot(r(0,512),r(0,512),r(.217,1.771),'#f1deaf68')
})
await underTag('oneOnly572',3.84,'立 会 い の 方 へ','ご入室は一名ずつお願いします','#ede2ce','#622019')
await underTag('lip572',3.169,'磯　辺　様','マイクの前でお待ちください','#eedcbc','#722323')
await underTag('edit572',4.819,'録 音 照 合 器','汐見放送局　　７型','#1e3b34')
await underTag('rehearse572',2.735,'稽　古','','#184760')
await underTag('broadcast572',2.735,'放　送','','#893721')
await underTag('pin572',3.4,'位 置 合 せ','','#e5d1a2','#2b2013')
sheetRatios.number572=7*.068/.025
await make('number572',()=>{
 bg('#d8b06d')
 for(let i=0;i<7;i++){
  type(String(i+1),(i+.5)*512/7,247,317,'#261807',600,'Noto Sans CJK JP','center',43)
  for(let j=0;j<10;j++){
   let x=(i+j/10)*512/7
   line(x,500,x,j===5?338:451,.571,'#2f2517')
  }
 }
})

await underTag('offshore46',4.256,'沖 の 放 送 柱','汐見町　防災行政無線　第一号','#233b45')
await underTag('call46',2.386,'０４６','沖の放送柱','#f4deac','#681d18')
await underTag('red46',2.73,'通　話','赤　入','#9d3422')
await underTag('sea46',2.73,'切　断','白　切','#f4ebd5','#163749')
await underTag('wind46',4.079,'電 線 巻 取 所','注意　　巻取りは二人で行うこと','#c78523','#2f1a0e')
await underTag('horn46',4.885,'こちらは汐見町です','放送の前に、必ず名のってください。','#eee3c6','#53281e')
await underTag('live46',3.076,'親　局','自動／手動','#16413e')
await underTag('ring46',3.243,'鳴　動　中','沖　１　号','#781e19')
await underTag('tower46',3.635,'海 上 中 継 所','海底線　昭和五十七年七月竣工','#ecddc4','#35403a')
await underTag('flat46',3.143,'０ ４ ６','親局　直通','#223b41')

// A green-phosphor storage tube. Photographed sweep, matched to the live trace of unit 46.
sheetRatios.scope46=1
await make('scope46',()=>{
 const light=ctx.createRadialGradient(245,238,9,232,250,269)
 light.addColorStop(0,'#28463c');light.addColorStop(.87,'#112a24');light.addColorStop(1,'#061519')
 bg(light)
 for(let j=-5;j<=5;j++){
  const p=256+j*44,c=j?'#2e5342':'#50715b'
  line(p,15,p,497,1.8,c);line(15,p,497,p,1.8,c)
  if(j)for(let k=-24;k<=24;k++){
   let q=256+k*8.8
   line(p-2,q,p+2,q,.94,'#6d8d71')
  }
 }
 for(let k=-25;k<=25;k++){
  let q=256+k*8.8,d=k%5===0?7:4
  line(q,256-d,q,256+d,1.8,'#83a979');line(256-d,q,256+d,q,1.8,'#83a979')
 }
 const d=rand(30939)
 for(let k=0;k<18401;k++)dot(512*d(),512*d(),d()*1.15,cr(183,245,204,d()*.088))
 const spike=(x,on,w)=>(x-on)*Math.exp(-Math.pow((x-on)/w,2))/w*2.3
 for(let j=0;j<2;j++){
  for(let i=0;i<5;i++){
   ctx.beginPath()
   for(let x=1;x<512;x+=.7){
    const t=x-j*44
    let a=spike(t,82,6)+spike(t,144,6)*.734+spike(t,304,5)*.514-spike(t,398,12)*.131
    let y=(j?320:192)+a*53+1.4*sin(t*.216)+.534*cos(t*.318)
    ctx.lineTo(x,y)
   }
   ctx.strokeStyle=(j?['#68874014','#9ce45136','#b8fd7148','#bcff9477','#ddffa9']:['#4adc9817','#47f09838','#57ff9848','#62ffa077','#c0ffbe'])[i]
   ctx.lineWidth=[19,11,7,4,2.841][i];ctx.stroke()
  }
 }
 oval(207,55,143,30,'#e3ffff08',-.17);oval(162,54,71,12,'#fedab820',-.242)
})
sheetRatios.scale46=1
await make('scale46',()=>{
 bg('#19201f')
 ring(256,256,235,2,'#797869')
 for(let j=-24;j<=24;j++){
  const a=PI*j/32
  place(256,256,a,()=>line(0,-219,0,j%4?-198:-181,j%4?2:6,j===0?'#fc7346':'#e7d7ad'))
  if(j%4===0)type(String(j+24),256+153*sin(a),256-153*cos(a),29,'#ffd9a1',500)
 }
 type('ミリ秒',256,429,25,'#ffd29b',500)
})
await underTag('return46',3.789,'遅 延 調 整 器','左　入　　中　送　　右　戻','#254041')
await underTag('receive46',3.937,'受信の記録','窓口でおたずねください','#b45a36')
await underTag('auto46',3.075,'自 動 放 送','毎朝　六時','#6c2b1f')
await underTag('check46',3.079,'返 り 試 験','同じ音になるまで','#274746')
await underTag('listen46',3.788,'町 内 一 斉','使用中は席を離れないこと','#eeeecc','#64301d')
sheetRatios.once46=1
await make('once46',()=>{
 dot(256,256,256,'#efdeb7')
 const aged=ctx.createRadialGradient(256,254,162,256,256,256)
 aged.addColorStop(0,'#ffdb8c00')
 aged.addColorStop(1,'#5c230763')
 dot(256,256,255,aged)
 for(let j=0;j<60;j++){
  const a=TAU*j/60,l=j%5?231:209
  line(256+sin(a)*244,256-cos(a)*244,256+sin(a)*l,256-cos(a)*l,j%5?3:7,tea)
  if(j%5===0)type(String(j?j/5:12),256+sin(a)*172,255-cos(a)*172,52,tea,500)
 }
 type('S H I O M I',256,148,19,tea)
 type('防　水',256,342,19,tea)
 for(const [a,l,r,c] of [[(5+58/60)*TAU/12,119,16,tea],[58*TAU/60,201,9,tea],[.104,219,4,burgundy]])line(256-sin(a)*30,256+cos(a)*30,256+sin(a)*l,256-cos(a)*l,r,c)
 dot(256,256,13,burgundy)
})
sheetRatios.find46=1
await make('find46',()=>{
 const light=ctx.createRadialGradient(249,229,33,256,256,269)
 light.addColorStop(0,'#1b3628');light.addColorStop(.69,'#102824');light.addColorStop(1,'#071415')
 bg(light)
 for(let i=-6;i<=6;i++){
  let x=256+i*35
  let y=256+i*34.5
  line(x,18,x,494,i?1.6:4.2,i?'#395448':'#ea985d')
  line(8,y,504,y,i%3?1.2:2.5,i%3?'#2c443c':'#50704a')
 }
 for(let i=-14;i<=14;i++){
  const m=i%2===0?8:4
  line(256-m,256+i*16,256+m,256+i*16,1.91,'#defc89')
 }
 for(const k of [1,-1])for(const j of [-1,0,1]){
  const x=266+16*k,y=256+j*104
  line(256-14,y,256+14,y,3,'#edf389')
 }
 const sr=rand(4491)
 for(let k=0;k<12491;k++)dot(sr()*512,sr()*512,sr()*.96,cr(177,235,172,sr()*.137))
 oval(207,49,132,36,'#e3ffff07',-.235);oval(161,37,71,14,'#f8ffe614',-.264)
})
await underTag('warn46',4.274,'試験音を出すとき','戸別受信機を切ること','#c57e28','#362d22')
await underTag('paired46',5.961,'汐 見 町　 組 合 放 送','時差補正装置　沖一号 ― 四六型','#21423e')
await underTag('shop46',3.063,'町内叫出','喚　起','#c1b295','#391d13')
await underTag('bus46',4.818,'通　話　中','時報後も通話を優先します','#633225')
await underTag('unitIn46',2.533,'１　入','入力','#e5d2a6','#292720')
await underTag('unitOut46',2.533,'２　送','送信','#e5d2a6','#292720')
await underTag('unitBack46',2.533,'３　戻','返り','#e5d2a6','#292720')

// A shallow painted set for the clockwork theatre. Two cards meet behind
// the bell tower to keep the mountains sharp when viewed at arm's length.
for(let side=0;side<2;side++){
 const id='bayDrop'+side
 sheetRatios[id]=1.192
 await make(id,()=>{
 const r=rand(75464)
 const grade=ctx.createLinearGradient(0,0,0,507)
 for(let [s,v] of [[0,'#122636'],[.36,'#386471'],[.52,'#e9b97f'],[.62,'#da895b'],[.94,'#483e4d']])grade.addColorStop(s,v)
 bg(grade)
 ctx.save()
 ctx.translate(-512*side,0)
 for(let i=0;i<350;i++){
   const x=r(0,1024),y=r(1,287)
   if(y<166)oval(x,y,r(.5,1.4),r(.6,1.75),'#e2d0af94')
   if(i%8===0)oval(x,y,r(20,110),r(.5,5),'#ffbba33d')
 }
 oval(691,221,46,55,'#fae4ac')
 for(let i=0;i<45;i++){
  const x=r(487,937),y=r(149,241)
  oval(x,y,r(26,89),r(.38,5.7),i%3===1?'#f8d09853':'#62436924')
 }
 for(let s=0;s<3;s++){
   let rows=[]
   for(let x=-2;x<=1028;x+=2){
     const y=268+23*s-43*cos(x*.022+2.438*s)-24*sin(.041*x)+8*sin(.13*x+3*s)-62*cos((x-312)*.006)*cos(s*1.77)+r(-5,5)
     rows.push([x,y])
   }
   ctx.beginPath();ctx.moveTo(0,418);for(const [x,y]of rows)ctx.lineTo(x,y);ctx.lineTo(1024,418);ctx.fillStyle=['#967b77','#47606a','#1b3f48'][s];ctx.fill()
   for(let [x,y] of rows)oval(x,y+1,r(2,4),r(2,7),s===0?'#927974':s===1?'#4a646e':'#1c3f46')
 }
 for(let j=0;j<201;j++){
   const x=r(-7,1025),y=r(303,367)+11*sin(x*.022),w=r(7,26),h=r(8,28)
   box(x,y,w,h,j%3?'#724f43':'#986553');box(x-2,y-2,w+4,6,'#14383e')
   if(j%4)box(x+3,y+7,w*.43,6,j%3?'#ffdda1':'#ef9956')
 }
 box(0,367,1024,165,'#315462')
 for(let j=0;j<763;j++){
  const x=r(-16,1024),y=r(367,522)
  oval(x,y,r(.85,26),r(.3,1.74),j%2?'#b5d1be67':'#101d419d')
  if(j%9===0)oval(691+r(-56,56),y,r(4,45),r(.5,2.1),'#ffd29493')
 }
 for(let j=0;j<17;j++){
  const x=r(163,935),y=r(64,171)
  ctx.beginPath();ctx.moveTo(x-10,y-6);ctx.quadraticCurveTo(x-2,y-6,x,y);ctx.quadraticCurveTo(x+8,y-5,x+14,y-3);ctx.strokeStyle='#fff4dcac';ctx.lineWidth=2.1;ctx.stroke()
 }
 for(let j=0;j<16347;j++)oval(r(0,1025),r(0,513),r(.4,2.78),r(.3,1.23),j%3?'#1b120c19':'#e8b89934')
 ctx.restore()
 })
}
await underTag('chime47',4.25,'からくり時計','おむかえの　かもめさん','#94322a','#fff0c4')
await underTag('store47',3.273,'磯 辺 商 店','お菓子 ・ 切符','#0d4653','#f2dc94')
await underTag('manual47',2.97,'放送中は切替禁止','昭和六十三年　汐見町','#2f4641')
await underTag('white47',2.231,'私　話','押すと送信','#e4d6ad','#4a2422')
await underTag('wind47',2.233,'ぜんまい','止まるまで','#f7bb5b','#2f362e')
sheetRatios.aim47=1
await make('aim47',()=>{
 bg('#623021')
 ring(256,256,223,21,'#ecc67b')
 ring(256,256,200,6,'#c6a15d')
 type('西',256,234,231,'#f8df9d',800,'Noto Serif CJK JP')
 type('白電話',256,369,46,'#f8df9d',700)
})
await underTag('top48',3.59,'時 報 試 験','予鈴三回　正鈴一回','#5e2825','#f8e4ac')
await underTag('steps48',3.186,'踏 板 式','二人で乗らないこと','#f4c740','#312922')
await underTag('signal48',3.912,'通 話 優 先','応答すると正鈴が上がります','#204639')
await underTag('gong48',2.811,'正　鈴','第二桟橋','#af2c1a')
for(let k=1;k<=3;k++)await underTag('tap48_'+k,3.037,'予　鈴　'+['一','二','三'][k-1],'時報連動　沖一号','#22414b')
await underTag('hoist48',3.514,'上 部 作 業 台','索道　１４ 番','#173e4d')
await underTag('hold48',3.141,'運 転 中','両手でつかまること','#d39e23','#381e14')
await underTag('up49',3.19,'上り専用','連絡索　第十四号','#8c2f16')
await underTag('start49',3.414,'始　動','棒をつかんでください','#dcab2c','#29271c')
await underTag('max49',3.665,'定員　一名','一回につき　七十キロまで','#193837','#f8e4b3')
await underTag('arrive49',4.138,'受 渡 し 口','足もとにご注意ください','#33514f')
await underTag('fly49',3.071,'作 業 中','洗濯物を干さないこと','#eed68c','#673521')
await underTag('cord50',3.55,'一 斉 放 送','確認のときは下のひもを引く','#902c1e')
await underTag('down50',3.892,'頭 上 注 意','放送中は姿勢を低く','#f0b746','#342519')
await underTag('piano50',3.61,'音　楽　室','汐見小学校　映写係','#225254')
await underTag('dry50',3.62,'四 年 一 組','八月三十日　日直','#ddd5ac','#37392c')
await underTag('stop50',3.781,'非常停止','下に引く','#a74121','#f1efc3')
await underTag('motor51',3.76,'映 写 二 号','通話中だけ送ります','#1c4648','#f6efd4')
await underTag('shop51',3.64,'磯 辺 商 店','パン　たばこ　飲みもの','#49816e','#faebc0')
await underTag('use51',3.62,'映 写 台','ここの印に合わせる','#7b331f','#f0e4d1')
await underTag('school51',2.41,'３１５','音楽室','#254c54','#f8f1e2')
await underTag('fragile51',3.488,'火 気 厳 禁','上映中、幕には触れないこと','#9b231b')
await underTag('classChair51',3.352,'汐 見 小','備品　一九七九','#d9dcbb','#3d4033')
await underTag('bread51',3.012,'硝　子　瓶','割れ物につき天地無用','#a24b32','#f3e3ce')

await underTag('rear52',3.99,'映 画 鑑 賞 会','教室から椅子を持ってくること','#19392b')
await underTag('aisle52',3.61,'見 学 席','磯 辺　　高 瀬','#fff1c3','#452510')
await underTag('memo52',3.329,'映 写 一 号','汐見町視聴覚資料室','#553024')
await underTag('tea52',2.432,'緑のラムネ','一本 三十円','#1f6d54')
await underTag('stage52',2.337,'家 庭','正 面　③','#d0b87f','#5c291d')
await underTag('nofilm52',3.055,'上映中','しずかに開けてください','#8b2223')
await underTag('picture52',3.237,'かもめのおむかえ','第二巻　　十六ミリ','#1c4356')

await underTag('six55',4.132,'汐 見 町 役 場','蓄電池室　　屋上　　放送係','#203d50')
await underTag('dial55',2.386,'０６００','朝の放送','#ffe29c','#711d11')
await underTag('jump55',3.717,'仮 設 通 路','通話中に限り　上段へ','#29443d')
await underTag('stop55',2.948,'こ こ で 切 る','合図のあと　下へ','#fbebb0','#8a3027')
await underTag('bypass55',3.531,'音 声 返 り','町　内　　四十四か所','#2e3741')
await underTag('roof55',4.51,'有 線 放 送 室','汐見町役場　　西分室','#36413c')
await underTag('warning55',3.218,'放　送　中','マイクの前では静かに','#ffdbad','#6b1414')
await underTag('before55',3.183,'あさのたいそう','朝六時　みんなでラジオを聞こう','#9d462b')
await underTag('ticker55',3.411,'試 験 放 送','もどり　　親機　　支線','#21414c')
await underTag('street55',3.52,'音 の 商 店 街','汐見本通　　波止場口','#314b5b')
await underTag('hair55',2.871,'し お か ぜ','理容　美顔　　予約優先','#406d69')
await underTag('coop55',4.131,'金 物 と 家 庭 用 品','やかん　　雨具　　ガラス替え　　井上商会','#803620')
await underTag('route55',3.298,'本　　局','連絡通路　　この先','#192c40')
await underTag('shop55',2.995,'磯 辺 商 店','日用雑貨　　学用品　　配達します','#973125')
await underTag('western56',3.785,'有 線 放 送 室','西分室　　通話中は送出を継続','#1e352f')
await underTag('mailbox56',3.366,'未 回 答','磯辺商店　　九月一日','#d5bd89','#682017')
await underTag('answer56',3.182,'訂 正 願','西待合室　帰宅の件','#f5e3c1','#272529')
await underTag('air56',3.04,'放　送　中','第 一 副 調 整 室','#e71d14','#ffdbb8')
await underTag('off56',3.04,'放　送　中','第 一 副 調 整 室','#411316','#976362')
await underTag('onward56',2.944,'返　り','送出先　町内全域','#243038')
await underTag('first56',2.384,'当 直','１　内','#ded9c2','#322b2e')
await underTag('guest56',2.384,'来 客','２　外','#e4ce9b','#451919')
await underTag('copy56',2.384,'原 盤','３　録音','#e1dbbf','#312f2d')
await underTag('loop56',2.384,'保 留','４　反復','#dbd1c0','#242630')
await underTag('town56',2.036,'町 へ','送 出','#64201a')
await underTag('none56',2.036,'切','停 止','#242b25')
await underTag('ear56',2.036,'耳 へ','試 聴','#103348')
await underTag('start56',2.723,'手 動','押している間だけ','#ecbc63','#4f0e08')
await underTag('clock56',3.624,'時 計 動 力','手を触れないでください','#38191a')
await underTag('studio56',3.32,'当　直','朝　六 時 ま で','#244841')
await underTag('shoes56',2.721,'七 月・八 月','緊 急 当 番 表','#ffde99','#5d2922')

// Each numeral is a separate, round glazed badge behind a real finger hole.
// Cracks and pressure marks continue across the centre disc.
function dialEnamel(s){
 const r=rand(5712+s)
 for(let j=0;j<1240;j++){
   const a=TAU*r(),l=Math.sqrt(r())*244
   dot(256+Math.cos(a)*l,256+Math.sin(a)*l,.25+1.692*r(),cr(79,36,14,.124*r()))
 }
 for(let j=0;j<3;j++){
   let a=TAU*r(),x=255+244*Math.cos(a),y=254+244*Math.sin(a)
   for(let k=0;k<6;k++){let z=a+r()*1.805-.903,l=17*r(),sx=x-Math.cos(z)*l,sy=y-Math.sin(z)*l;line(x,y,sx,sy,.87,cr(97,53,27,.447));x=sx;y=sy}
 }
}
for(let d=0;d<=9;d++){
 await make('num57_'+d,()=>{
 const ink=d===0||d===4?'#a01c12':'#232125'
 dot(256,256,250,'#d29b5f');dot(256,256,240,'#f4e4bd')
 ring(256,256,218,4,'#8a4b28')
 type(String(d),256,235,299,ink,600,'Noto Sans')
 type(['零','一','二','三','四','五','六','七','八','九'][d],256,392,62,ink,600,'Noto Serif CJK JP')
 dialEnamel(d)
 },384,97)
}
await make('house57',()=>{
 const ink='#312312'
 dot(256,256,250,'#ecd3a1')
 for(const n of [242,237,215])ring(256,256,n,n===237?3:1.4,ink)
 type('汐 見　自 動 式',256,101,28,ink,600,'Noto Serif CJK JP')
 for(let q=0;q<2;q++)line(65,179+q*144,447,179+q*144,2,ink)
 type('加入者番号',256,154,36,ink,500)
 type('0 4',256,230,162,'#912414',600,'Noto Sans')
 type('高瀬　修一',256,366,47,ink,500,'Noto Serif CJK JP')
 type('一九八七・八',256,419,21,ink,500)
 dialEnamel(19)
},512,97)
await underTag('rise57',3.181,'通 話 中','赤い桟橋を使うこと','#81231b')
await underTag('rest57',3.181,'休　止','白い桟橋を使うこと','#efe2c8','#18292b')
await underTag('dial57',3.223,'高 瀬 方　０４','交換手を呼ぶときは ０ 番へ','#172b38')
await underTag('turn57',3.955,'指をはなしてください','ダイヤルを戻す力が弱くなっています','#dfb35c','#452415')
await underTag('hush57',2.255,'私 用 電 話','記録用紙を節約すること','#deb979','#371f10')
await underTag('assume57',3.137,'運 転 休 止','保守中　あげないでください','#ad221a')
await underTag('flat57',2.358,'た か せ','４３号　　２階 東','#c8bc99','#21302f')
await underTag('key57',3.367,'西 分 室　当 直 用','使用後は元の位置に戻すこと','#173c39')


// The height register is split in two because the children read the bottom
// of the jamb. Paper has yellowed by different amounts on either side.
async function measure58(id,runs,seed){
 sheetRatios[id]=0.318
 await make(id,()=>{
  const r=rand(seed)
  bg('#e3c48b')
  for(let j=0;j<960;j++){
    const p=r()*512
    line(p,-4,p+5*r(),519,r()*2.2,cr(127,64,5,.19*r()))
  }
  for(let j=0;j<116;j++){
    const x=53*r(),y=512*r()
    line(0,y,7+x,y-.9+2*r(),.42+r(),cr(66,27,12,.35*r()))
  }
  const brown='#38221d'
  for(let [y,name,n] of runs){
    let m=143+r()*95
    line(5,y,m,y-1,1.59,brown)
    line(6,y-1,m-34,y-2,.65,brown)
    const z=41+18*r()
    line(12,y-2,z,y-8,1.54,brown)
    line(12,y,z,y+4,1.32,brown)
    type(name,352,y,23,brown,500,'Noto Serif CJK JP','center',262)
    if(n)type(n,161,y+15,12,'#6e3820',500,'Noto Sans','center',231)
  }
  if(id==='name58'){
   type('澪',164,50,32,'#33382f',500,'Noto Serif CJK JP')
   line(53,71,217,73,1.64,'#252a21')
  }
 },512,96)
}
await measure58('growth58',[[71,'修一',''],[206,'春子',''],[386,'みお 目標','']],581)
await measure58('child58',[[90,'六つ','62. 8. 30'],[134,'六つ','62. 5. 5'],[258,'五つ','61. 5. 5'],[397,'四つ','60. 5. 5']],582)
sheetRatios.fly58=1.483
await make('fly58',()=>{
 const r=rand(1210)
 bg('#e2d9b5')
 for(let i=0;i<21;i++)line(0,i*25,512,i*25,1.1,'#9ca6a3')
 for(let x of [21,485])line(x,0,x,512,1.21,'#ba7269')
 for(let i=0;i<586;i++)dot(r()*512,r()*512,r()*1.811,cr(121,73,4,r()*.12))
 type('肩車　　失格',249,121,58,'#263542',500,'Noto Serif CJK JP')
 type('踏み台　　失格',272,243,56,'#263542',500,'Noto Serif CJK JP')
 type('くつ下は　よろしい',246,375,51,'#653226',500,'Noto Serif CJK JP')
 ring(443,427,29,3,'#ac352c')
 type('父',443,427,27,'#ac352c')
},512,96)
sheetRatios.today58=.658
await make('today58',()=>{
 bg('#f6e9d7')
 box(0,0,512,77,'#26444b')
 type('平成十一年　葉月',256,43,28,'#faead5')
 type('八　月',256,134,49,'#252634')
 type('31',254,278,239,'#1d2533',600,'Noto Sans')
 type('火　曜　日',256,423,33,'#15202d')
 line(16,457,496,457,1.6,'#db8771')
 type('汐 見 船 具 店',256,482,20,'#92342a')
},512,96)
await underTag('flat58',2.88,'高　瀬','東　４３','#263c43')
await underTag('meter58',3.425,'公 社 社 宅','海底電話　汐見分室','#3a4a46')
await underTag('stairs58',1.61,'２ 階','東 棟','#345345')
await underTag('cans58',2.34,'水 道','検針票入','#1d4d61')
await underTag('milk58',1.773,'磯辺牛乳','空びんをお願いします','#8c3023')


// Graphite, added by the younger hand when the two heights coincide.
await measure58('name58',[[71,'修一',''],[206,'春子',''],[386,'みお 目標','']],581)

const homePrint60=await loadImage('art/return-trip.png')
for(let i=0;i<4;i++){
 const left=5+(i%2)*768,top=5+Math.floor(i/2)*512,width=758,height=502
 await make(['helmet60','birthday60','years60','parents60'][i],()=>ctx.drawImage(homePrint60,left,top,width,height,0,0,512,512),512)
 await sharp('art/return-trip.png').extract({width,height,left,top}).webp({quality:96}).toFile('assets/images/album'+(i+28)+'.webp')
}

const black60='#241e14',brown60='#674e35',scarlet60='#972219',green60='#38504a',brush60='Yomogi',pen60='Klee One'
for (const [key,caption] of [['noteM60','みおが　とった'],['noteF60','朝ごはん'],['noteA60','みお　十九歳'],['noteB60','みお　四十四歳']]){
 sheetRatios[key]=4.8
 await make(key,()=>{
  place(255,256,-.077,()=>type(caption,0,12,316,black60,600,brush60))
 })
}
sheetRatios.charge60=.72
await make('charge60',()=>{
 bg('#f2e9d8')
 for(let i=0;i<59;i++)line(18+i*8,21,18+i*8,492,.33,i%5?'#ebe3d5':'#e7ded1')
 const font='Noto Serif CJK JP'
 const sm=(w,x,y,size=16)=>type(w,x,y,size,green60,600,font)
 const hand=(w,x,y,size=23)=>type(w,x,y,size,black60,600,pen60)
 sm('汐見町　防災課',86,29,12);sm('第一号様式',431,29,12)
 sm('記 録 訂 正 願',256,75,27)
 line(141,94,376,94,1,green60)
 hand('平成十一年　九月一日',357,119,16)
 sm('汐見町長　　殿',106,147)
 for(const y of [173,209,248,356,396,452])line(24,y,488,y,1.6,green60)
 for(const x of [24,128,488])line(x,173,x,452,x===128?1:1.6,green60)
 ;['対象者','確認日','訂正箇所','関　係','申立人'].forEach((word,i)=>sm(word,75,[190,229,300,376,423][i],14))
 hand('高瀬　澪',231,190)
 hand('八月三十一日　午前六時十四分',307,230,16)
 hand('これは　うちの子じゃない',300,275,18)
 hand('探してください',246,321,24)
 hand('母',173,376,22)
 sm('汐見町　防災課　原本と一緒に保存すること',211,478,12)
})
sheetRatios.written60=3
await make('written60',()=>{
 place(249,237,-.018,()=>type('高瀬　澪',0,6,334,black60,600,pen60))
})
sheetRatios.stamp60=1
await make('stamp60',()=>{
 ring(256,256,227,13,scarlet60);ring(256,256,202,3,scarlet60)
 type('汐 見 町',256,140,76,scarlet60,600)
 type('防 災 課',256,370,76,scarlet60)
 line(62,196,450,196,8,scarlet60)
 line(62,311,450,311,8,scarlet60)
 type('11.9.1',256,249,92,scarlet60)
 ctx.globalCompositeOperation='destination-out'
 for(let j=0;j<4171;j++)dot((17191*j)%507,269+267*Math.sin(134*j),.7+j%11*.134,'rgba(0,0,0,.75)')
})
sheetRatios.index60=2.63
await make('index60',()=>{
 bg('#ebddb8')
 box(0,42,512,15,scarlet60);box(0,447,512,18,scarlet60)
 type('訂正願　取下げ',256,245,127,scarlet60,800,'Noto Serif CJK JP')
})



const milk61='#d4c691', ink61='#38443e', persimmon61='#943925'
function petals61(x,y,r,top=false,fill=green60){
 ctx.save();ctx.translate(x,y);ctx.scale(1/aspect,1);ctx.beginPath()
 for(let i=0;i<10;i++){
  const a=i*TAU/10,v=(i%2?.443:1)*r
  ctx.lineTo(Math.sin(a)*v,-Math.cos(a)*v)
 }
 ctx.closePath()
 ctx.fillStyle=fill;ctx.fill()
 if(!top){
  ctx.globalCompositeOperation='destination-out'
  box(-r,-r*1.143,r*2,r*.568,'black')
 }
 ctx.restore()
}
function washed61(n=4974){
 ctx.save()
 ctx.globalCompositeOperation='destination-out'
 for(let j=0;j<n;j++)oval((17079*j)%509,256+257*Math.sin(13.6712*j),.16+1.28*(j%6===0),.17+j%4*.165,'rgba(0,0,0,.26)',.022*Math.sin(j))
 ctx.restore()
}
sheetRatios.milkRoll61=1.492
await make('milkRoll61',()=>{
 const ink='#772616'
 dot(256,244,6,ink)
 ctx.save();ctx.translate(256,161);ctx.scale(1/aspect,1)
 ctx.beginPath();ctx.arc(0,0,124,0,Math.PI,true);ctx.closePath();ctx.fillStyle=persimmon61;ctx.fill()
 ctx.restore()
 for(let i=0;i<8;i++)line(121+4*i,169+6*i,391-1.7*i,169+6*i,5,persimmon61)
 type('磯 辺 牛 乳',256,298,122,ink,800)
 type('毎朝お届けします',256,426,48,ink,600,pen60)
 washed61(17363)
})
sheetRatios.handhold61=3.58
await make('handhold61',()=>{
 bg('#cc9f57')
 for(let i of [18,477])line(12,i,500,i,9,ink61)
 type('もちあげる',261,239,230,ink61,600,brush60)
 for(let i of [51,461]){line(i,411,i,109,19,ink61);for(let k of [-1,1])line(i,102,i+k*21,226,17,ink61)}
 washed61()
})
sheetRatios.cutStar61=1
await make('cutStar61',()=>{petals61(255,271,236);washed61(8641)})
sheetRatios.fixedStar61=1
await make('fixedStar61',()=>{
 petals61(255,271,236)
 line(213,167,263,46,13,black60)
 line(263,46,296,181,12,black60)
 washed61(7937)
})
await underTag('hours61',2.61,'電話の取次ぎ','八月三十一日まで','#265143')
await underTag('bakery61',1.863,'食 パ ン','今朝、焼きました','#b5492e')
await underTag('morning61',2.203,'営 業 中','磯辺商店　二一八','#bc4227')
await underTag('rollers61',3.376,'汐見シャッター','修 理　　三 〇 六 番','#736249')
sheetRatios.chit61=1.426
await make('chit61',()=>{
 bg('#e1d2b5')
 type('磯辺商店　　配達控',256,48,40,ink61)
 for(let i=0;i<6;i++)line(23,79+i*70,486,79+i*70,2,'#638371')
 line(146,79,146,429,2,ink61)
 for(let [i,q] of ['お届け先','お品物','数量','お代','配達係'].entries())type(q,86,113+i*70,27,ink61)
 for(let [i,q] of ['高瀬　様','折り紙　黄色','七枚分','月給から','いそべ　すず'].entries())type(q,292,110+i*70,44,black60,500,pen60)
 petals61(454,386,55)
 type('いつもありがとうございます',256,467,25,persimmon61)
})
sheetRatios.today61=1
await make('today61',()=>{
 type('高瀬  様',241,82,102,black60,600,pen60)
 line(21,152,466,152,3,ink61)
 type('折り紙',121,226,63,ink61,600,pen60)
 type('七枚',346,219,82,black60,600,pen60)
 type('お届け済み',251,379,86,persimmon61,700,brush60)
 washed61()
})
sheetRatios.docket61=.695
await make('docket61',()=>{
 bg('#d8ab6b')
 type('月 給 袋',255,104,61,ink61,600)
 line(36,151,476,151,3,ink61)
 type('いそべ すず',227,224,39,black60,600,pen60)
 line(72,274,436,274,1.72,ink61);type('様',437,240,25,ink61)
 type('九月分',253,333,31,persimmon61,600,pen60)
 type('磯 辺 商 店',244,443,28,ink61)
})
sheetRatios.label61=2.96
await make('label61',()=>{
 bg('#eddbb2');line(18,312,495,312,7,green60)
 type('磯辺すず  様',211,157,178,black60,500,pen60)
 type('きっぷ一枚　お預かり',341,408,73,green60,600)
 petals61(437,151,88)
})
sheetRatios.sun61=.923
await make('sun61',()=>{
 bg('#ece8ca')
 type('あしたの日直',255,52,48,ink61,600,brush60)
 line(23,95,488,95,3,green60)
 type('今井さん',241,175,65,black60,600,brush60)
 type('みおちゃん',244,280,65,black60,600,brush60)
 type('六時半に　店の前',234,411,43,persimmon61,600,brush60)
 petals61(443,461,42)
})

sheetRatios.soda61=1.176
await make('soda61',()=>{
 bg('#e6dbaf')
 line(0,7,512,7,13,'#813819');line(0,506,512,506,13,'#813819')
 for(let i=0;i<3;i++){
  dot(131+i*123,128,75,'#cf701b')
  oval(119+i*123,56,31,11,green60,.39)
  oval(156+i*123,57,24,9,green60,-.45)
  dot(98+i*123,105,8,'#ebe099')
 }
 type('みかん水',256,283,124,'#984616',900)
 type('汐見の夏',264,423,53,green60,500,pen60)
})
sheetRatios.heel61=1.923
await make('heel61',()=>{
 bg('#ece5c4')
 line(0,62,505,62,11,ink61)
 line(0,449,505,449,11,ink61)
 type('汐見小学校　夕暮れ音楽会',237,138,61,ink61)
 type('半券一枚で、みかん水一本',251,286,71,persimmon61,600,pen60)
 type('磯辺商店　　昭和六十二年',322,405,41,ink61)
})


const shopPrint61=await loadImage('art/shopkeepers.png')
for(let i=0;i<4;i++){
 const left=6+(i%2)*768,top=6+Math.floor(i/2)*512,width=756,height=500
 await make(['practice61','suzu61','sodaGirl61','ride61'][i],()=>ctx.drawImage(shopPrint61,left,top,width,height,0,0,512,512),512)
 await sharp('art/shopkeepers.png').extract({width,height,left,top}).webp({quality:96}).toFile('assets/images/album'+(i+32)+'.webp')
}



sheetRatios.takase61=.447
await make('takase61',()=>{
 for(let [i,q] of ['高','瀬'].entries()){
   type(q,262,138+i*231,201,'#debb84',700,pen60)
   type(q,258,135+i*231,201,'#1d1712',700,pen60)
 }
 washed61(1707)
},512)
sheetRatios.foot61=1.054
await make('foot61',()=>{
 let rng=genFor61(4675)
 function dab(x,y,rx,ry,opacity){
   ctx.save();ctx.translate(x,y);ctx.scale(rx,ry)
   const k=ctx.createRadialGradient(0,0,0,0,0,1)
   k.addColorStop(0,'rgba(28,21,15,'+opacity+')')
   k.addColorStop(.41,'rgba(31,24,19,'+opacity*.964+')')
   k.addColorStop(.82,'rgba(39,32,25,'+opacity*.215+')')
   k.addColorStop(1,'rgba(36,22,17,0)')
   ctx.fillStyle=k;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 for(let k=0;k<7;k++)dab(251+k,298+k,247-k*6,200-k*5,.183)
 function genFor61(n){return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)}
 for(let k=0;k<164;k++)dab(243+rng()*314-157,144+rng()*264,2+9*rng(),1+12*rng(),.124)
})

fs.writeFileSync('src/place/type.ts','// Generated by tools/prints.mjs\nexport const P='+JSON.stringify(manifest)+'\nexport const physical='+JSON.stringify(optics)+'\n')
console.log(manifest)
