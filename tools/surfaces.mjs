// Tileable CC0 surfaces from ambientCG. The game ships compact albedo and tangent-space data.
import fs from 'node:fs'
import {execFileSync as run} from 'node:child_process'
import sharp from 'sharp'
import {unzipSync} from 'fflate'
const sets='Metal063 Metal055A Metal041B Metal021 Metal022 PaintedMetal006 MetalPlates013 DiamondPlate009 Concrete030 Concrete036 PaintedPlaster006 PaintedPlaster016 Plaster007 Wood058 Wood066 WoodFloor040 Tiles141 Fabric061 Paper005 Plastic001 Asphalt033 PaintedBricks004 MetalWalkway014 Rock030'.split(' ')
const dir='.work/cc/'
fs.mkdirSync(dir,{recursive:true})
const list=[]
for(let [i,name] of sets.entries()){
 const file=name+'_1K-JPG.zip',local=dir+file
 const target='assets/surfaces/'+i+'.webp'
 if(!fs.existsSync(local))run('curl',['--retry','3','-fsSL','--max-time','105','https://ambientcg.com/get?file='+file,'-o',local])
 const maps=Object.entries(unzipSync(new Uint8Array(fs.readFileSync(local)),{filter:f=>/\.jpg$/i.test(f.name)}))
 function data(tag){let bytes=maps.find(([p])=>p.endsWith('_'+tag+'.jpg'))?.[1];return bytes&&Buffer.from(bytes)}
 let color=data('Color'),normal=data('NormalGL'),rough=data('Roughness')
 if(!(color&&normal&&rough)){console.log('not found',name,maps.map(j=>j[0]));break}
 let res=512
 let rgb=await sharp(color).resize(res,res).removeAlpha().toColourspace('srgb').raw().toBuffer()
 let n=await sharp(normal).resize(res,res).removeAlpha().toColourspace('srgb').raw().toBuffer()
 let r=await sharp(rough).resize(res,res).greyscale().raw().toBuffer()
 let avg=[0,0,0]
 for(let j=0;j<r.length;j++){n[3*j+2]=r[j];for(let c=0;c<3;c++)avg[c]+=rgb[j*3+c]}
 let raw={width:res,height:res*2,channels:3}
 await sharp(Buffer.concat([rgb,n]),{raw}).webp({quality:89,smartSubsample:true,effort:5}).toFile(target)
 list.push({index:i,name,source:'https://ambientcg.com/view?id='+name,license:'CC0-1.0',mean:avg.map(v=>Math.round(v/r.length))})
 console.log(i,name,fs.statSync(target).size,list.at(-1).mean)
 fs.writeFileSync('art/sources.json',JSON.stringify(list,null,2))
}

