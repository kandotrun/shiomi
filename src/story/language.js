// Small, serializable stage directions let the story survive a tab closing on any line.
export const cast={
 f:'父',m:'母',r:'東',s:'今井',n:'澪',k:'子ども',j:'放送係',x:'受話器',a:'町内放送',w:'若林',h:'水の音',v:'記録',
}
export function say(key,who,text,voice=who,instruction='',reading='',filter='call'){
 return {op:'say',key,who:cast[who]||who,text,voice,instruction,reading,filter}
}
export const tell=(text,who='澪',where='')=>({op:'say',who,text,where})
export const cue=(text,sound='')=>({op:'say',who:'',text,sound,effect:true})
export const note=(id,title,source,text,style='memo',illustration='')=>({op:'note',id,title,source,text,style,illustration})
export const take=(id,title,text)=>({op:'take',id,title,text})
export const mark=(...ids)=>({op:'mark',ids})
export const door=(to,how='normal')=>({op:'door',to,how})
export const cut=(how='normal')=>door('',how)
export const entry=(room,point,look,child=false)=>({op:'move',room,point,look,child})
export const know=(...ids)=>({op:'know',ids})
export const event=(id,data)=>({op:'event',id,data})
export const hazard=(id,data={})=>({op:'hazard',id,data})
export const freeze=(title,place,text='',time=4)=>({op:'slate',title,place,text,time})
export const option=(title,text,choices)=>({op:'option',title,text,choices})
export const iff=(test,yes,no=[])=>({op:'if',test,yes,no})
export const play=(id)=>({op:'puzzle',id})
export const next=(number)=>({op:'next',number})
export const finish=id=>({op:'end',id})
export const call=(to,question='')=>({op:'dial',to,question})
export const show=(where,len=1.5,beat='',fov=58)=>({op:'focus',where,len,beat,fov})
export const trial=(id)=>({op:'trial',id})
export const sound=(id,part='')=>({op:'sound',id,part})
export function job(id,need,at,action,goal,advice,program,opt={}){
 return {id,need,at:at.split(' '),action,goal,advice:advice.split('|'),program,...opt}
}
export function sidejob(id,need,at,action,program,until=''){
 return job(id,need,at,action,'','',program,{optional:true,until})
}
// Conditions use space as AND, a|b as OR and ! for a false flag. No scripting language in saves.
export function has(flags,condition){
 if(!condition)return true
 return condition.split(' ').every(one=>one.split('|').some(part=>part.charAt(0)==='!'?!flags[part.slice(1)]:!!flags[part]))
}
export function vocal(script){
 let collected={}
 function visit(v){
  if(!v||typeof v!=='object')return
  if(v.op==='say'&&v.key){
   const entry=[v.key,v.voice,v.reading||v.text.replaceAll('澪','みお').replaceAll('汐見','しおみ').replaceAll('\n',''),v.instruction]
   if(collected[v.key]&&JSON.stringify(collected[v.key])!==JSON.stringify(entry))throw Error('Duplicate voice line '+v.key)
   collected[v.key]=entry
  }
  for(let t of Object.values(v))visit(t)
 }
 visit(script)
 return Object.values(collected)
}
export const film=id=>({op:'film',id})
