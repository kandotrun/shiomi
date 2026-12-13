import {has} from '../story/language.js'
import {smooth,clamp} from '../core/math.js'
// A live line restores surfaces that were still there when the call was made.
// The graphics pass and the kinematic solver evaluate the same truth table.
export function phaseSet(test,flags={},open=false){
 const active=has({...flags,linked:!!open},test)
 return active
}
export function phaseTravel(test,flags={},open=0){
 let start=phaseSet(test,flags,false),end=phaseSet(test,flags,true)
 if(start===end)return +start
 return smooth(.017,.866,end?open:1-open)
}
export function bindPhases(g,flags={},linked=false){
 if(!g?.phases?.length)return
 let prev=g._mask||''
 let layers=g.phases,mask=''
 for(let chunk of layers)mask+=phaseSet(chunk.test,flags,linked)?'1':'0'
 if(mask===prev)return
 g._walkBase??=g.walk
 g._colliderBase??=g.colliders
 g._mask=mask
 g.walk=g._walkBase.slice();g.colliders=g._colliderBase.slice()
 for(let j=0;j<mask.length;j++)if(mask[j]==='1'){
  g.walk.push(...layers[j].surfaces)
  g.colliders.push(...layers[j].blocks)
 }
}
export function edgeState(g,id,flags={},linked=false){
 return g.phases?.some(l=>l.mesh===id&&phaseSet(l.test,flags,linked))
}
