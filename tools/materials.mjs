// Preserve all measured texels for the high-detail tier. Normal maps need
// lossless RGB, otherwise chroma subsampling destroys the tangent directions.
import fs from 'node:fs'
import sharp from 'sharp'
import {unzipSync} from 'fflate'
const dir='assets/materials/'
fs.mkdirSync(dir,{recursive:true})
for(const {index:i,name} of JSON.parse(fs.readFileSync('art/sources.json'))){
 const target=dir+i+'.webp',nt=dir+i+'n.webp'
 if(fs.existsSync(target)&&fs.existsSync(nt))continue
 const images=Object.entries(unzipSync(new Uint8Array(fs.readFileSync('.work/cc/'+name+'_1K-JPG.zip')),{filter:f=>/\.jpg$/i.test(f.name)}))
 function input(s){return sharp(Buffer.from(images.find(([p])=>p.endsWith('_'+s+'.jpg'))[1])).resize(1024,1024).removeAlpha().toColorspace('srgb')}
 await input('Color').webp({quality:96,smartSubsample:true,effort:5}).toFile(target)
 let n=await input('NormalGL').raw().toBuffer(),r=await input('Roughness').greyscale().raw().toBuffer()
 // Remove the photographed JPEG residuals without changing the average direction.
 for(let j=0;j<r.length;j++){
  for(let k=0;k<2;k++){
   let s=n[j*3+k]-128,u=Math.abs(s)
   n[j*3+k]=128+Math.round(s/(u>48?2:u>11?3:4))*(u>48?2:u>11?3:4)
   if(n[j*3+k]===0&&s>0)n[j*3+k]=255
  }
  n[3*j+2]=Math.min(255,Math.round(r[j]/4)*4)
 }
 await sharp(n,{raw:{width:1024,height:1024,channels:3}}).webp({effort:4,lossless:true}).toFile(nt)
 console.log(name,fs.statSync(target).size,fs.statSync(nt).size)
}
