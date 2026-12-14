// The same speaker plate ("the receiver", "child") can conceal several people.
// Keep casting separate from captions. All voice takes ship as offline assets.
// The missing child's tape and the six-year-old's reply must not be conflated.
export const memories = new Set(
  `
  whyKnow homeAnswer promise homeWhen didHe launch toward
  goodSuzu stop2 spareLung iceBottom
  upAFrame growingTall momGreen askForPermission festivalWish shushForMan nightGreen
  suzusDaddy momFaked promiseCarrier weightInMe runToPapa tuggingSleeve
  mio03 noHome00 littleShoe02 howMany40
  oneUp41 fold41 somebody41 keepLooking41 count41 ninety41
  underHere41 sayIt41 cheater41 tinyBeach41 spilt41 whereIsIt41
  seeTwo14 otherOne14 littleFoot14 couldSee14
  heardMe572 whatMio572 answerPress46 numberMe46
  childRice49 whatTime49 gotIt49 bathA bathC bathE bathG bathI bathK bathN bathO bathQ
  count02 oneLieA oneLieC oneLieE oneLieG knock blind here
`
    .trim()
    .split(/\s+/)
)
const publicAddress = new Set(['lowHello46', 'really46', 'heardTown49', 'foundYou59'])
export function roleOf(cue) {
  if (cue.voice === 'f') return 'father'
  if (memories.has(cue.key) || /^(幼い|六歳の)澪$/.test(cue.who)) return 'memory'
  if ((cue.voice === 'n' && cue.who === '澪') || publicAddress.has(cue.key)) return 'daughter'
  return null
}
export function casting(plays) {
  const roles = {}
  function visit(v) {
    if (!v || typeof v !== 'object') return
    if (v.op === 'say' && v.key) {
      const role = roleOf(v)
      if (role) {
        if (roles[v.key] && roles[v.key] !== role) throw Error('Ambiguous performance ' + v.key)
        roles[v.key] = role
      }
    }
    for (const item of Object.values(v)) visit(item)
  }
  visit(plays)
  for (const id of memories) if (!roles[id]) throw Error('Unknown childhood cue ' + id)
  return roles
}
