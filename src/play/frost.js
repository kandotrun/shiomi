// Coverage of the handwritten strip only. The player need not clean the whole thing.
export function rub(u,i,x,y){
 const touched=u.rubs||=[[],[]],marks=u.marks||=[[],[]],h=marks[i]
 if(touched[i].length>1320)return false
 touched[i].push([x,y])
 for(let a=0;a<13;a++)for(let b=0;b<4;b++){
  let key=4*a+b
  if(!h[key]&&Math.hypot((a-6)*.039+.5-x,(b-1.5)*.039+.463-y)<.126)h[key]=true
 }
 if(h.filter(Boolean).length>=44)u.values[i]=1
 u.reply=u.values[0]?(u.values[1]?'「みお　下」「すず　上」\nとけた霜が指を伝う。':'「みお　下」　もう一つは？'):u.values[1]?'「すず　上」　もう一つは？':'何か書いてある。もう少しこすろう。'
 return true
}
export function cleanIce(u,i){
 for(let j=0;j<4;j++)for(let k=0;k<15;k++)rub(u,i,.137+.052*k,.182+j*.178)
}

