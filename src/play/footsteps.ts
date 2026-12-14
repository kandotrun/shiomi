// Seven steps. The optical tracks, the needle movement and the monitor
// use the same attacks. Times are seconds, measured from the perforation.
export type Impact = readonly [at: number, height: number, timbre: 'heel' | 'toe' | 'scuff' | 'skin']
const sweetSpot: readonly (readonly Impact[])[] = [
  [
    [0.039, 0.86, 'heel'],
    [0.132, 0.42, 'toe']
  ],
  [
    [0.121, 0.41, 'scuff'],
    [0.296, 0.74, 'heel']
  ],
  [[0.169, 0.89, 'toe']],
  [
    [0.021, 0.7, 'heel'],
    [0.085, 0.566, 'scuff'],
    [0.239, 0.321, 'toe']
  ],
  [
    [0.037, 0.95, 'heel'],
    [0.134, 0.61, 'toe']
  ],
  [
    [0.038, 0.343, 'scuff'],
    [0.202, 0.363, 'scuff'],
    [0.321, 0.777, 'toe']
  ],
  [
    [0.054, 0.923, 'heel'],
    [0.181, 0.658, 'toe'],
    [0.282, 0.21, 'scuff']
  ]
]
export const wetStep = 4
export const deck572 = (n: number) => ((n % 7) + 7) % 7
export const matching572 = (mark: number, wind: number) => deck572(mark + 2 - wind)
export function track572(n: number, final = false): readonly Impact[] {
  const taps = sweetSpot[deck572(n)]
  if (final && n === wetStep) return [...taps, [0.318, 0.771, 'skin']]
  return taps
}
export function ink572(t: number, row: readonly Impact[]) {
  let peak = 0
  for (const [at, height, type] of row) {
    const d = t - at
    const fade = type === 'scuff' ? 0.092 : type === 'skin' ? 0.054 : 0.031
    peak += height * Math.exp(d < 0 ? d / 0.0052 : -d / fade)
  }
  return peak
}
export function located572(v: readonly number[]) {
  return v.length === 3 && v[0] === wetStep && matching572(wetStep, v[1]) === wetStep && v[2] === wetStep
}
const note572 = [
  'かかとの後に、つま先。',
  'ずってから、強く踏む。',
  'つま先が一度。',
  'かかと、こすれて、つま先。',
  'かかとの後に、つま先。',
  '二度ずってから、つま先。',
  'かかと、つま先、こする音。'
]
export const footsteps572 = {
  type: 'overdub',
  at: '町内放送室　　編集机',
  title: '七歩の廊下',
  clue: '上は映画、下は稽古の足音。下の帯を送って、七つのうち六つを揃える。\n\n違う一つに赤枠を合わせ、上下を聴き比べてから、口紅で印をつける。',
  keys: 'ADJLS',
  options: ['枠を左へ', '枠を右へ', '帯を左へ', '帯を右へ', '上下を聴く'],
  help: [
    '真ん中に大きな山が一つだけある音を探す。下の帯を送って、上の３番に重ねよう。',
    '最初からならＬで下の帯を右に二つ。Ｄで赤枠を５番に合わせ、Ｓで聴く。上の音の最後にだけ、小さな山がある。'
  ],
  init: [0, 0, -1],
  solution: [3, 3, 1, 1, 1, 1, 4],
  check: located572,
  fail: (v: readonly number[]) =>
    matching572(0, v[1]) !== 0
      ? 'まだ上下の山が揃っていない。稽古の帯を送ろう。'
      : v[0] !== wetStep
        ? 'ここは同じ足音。映画のほうに、余計な音が混じる場所がある。'
        : '先に、枠の中の音を聴き比べる。',
  button: '口紅で印をつける'
}
type Follower = { values: number[]; trail?: number[][]; reply: string; at: number }
export function selectStep572(u: Follower, key: number, undo = false) {
  const history = (u.trail ??= [])
  if (undo) {
    const prev = history.pop()
    if (prev) u.values = prev
    return { sound: 'clackLow' }
  }
  const v = u.values
  if (!Number.isInteger(key) || key < 0 || key >= 5) return
  if (key === 4) {
    const n = v[0],
      k = matching572(n, v[1])
    u.at++
    v[2] = n
    u.reply = '放送　' + note572[n] + (n === wetStep ? 'そのあと、小さく、ぺたっ。' : '') + '\n稽古　' + note572[k]
    return { sound: 'pair572-' + n + '-' + k }
  }
  if ((key === 0 && v[0] === 0) || (key === 1 && v[0] === 6)) {
    u.reply = '枠はここまで。'
    return { sound: 'clackLow' }
  }
  history.push(v.slice())
  if (history.length > 96) history.shift()
  const column = key < 2
  v[column ? 0 : 1] += key % 2 === 0 ? -1 : 1
  v[2] = -1
  u.reply = column ? v[0] + 1 + '番の音。' : '稽古の帯を' + (key === 2 ? '左' : '右') + 'へ一つ。'
  return { sound: column ? 'clackHigh' : 'tape' }
}
