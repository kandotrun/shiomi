// Two back bearings on an old alidade. X points east, z points south.
// The crossing and both leading marks are calculated from the map scale.
export const pivot = 0.197
export const bank = 0.175
export const stepAngle = (value: number) => ((10 + value * 6) * Math.PI) / 180
export function crossingPoint(a: number, b: number) {
  const m = Math.tan(stepAngle(a)),
    n = Math.tan(stepAngle(b))
  const d = (pivot * 2) / (m + n)
  return [m * d - pivot, bank - d] as const
}
export const buoySites = [
  { name: '小波', p: crossingPoint(1, 8) },
  { name: '千鳥', p: crossingPoint(3, 5) },
  { name: '沖の瀬', p: crossingPoint(7, 3) }
]
export const bearings = {
  type: 'bearing',
  title: '最後の船位',
  at: '白灯　信号所',
  clue: '詰所からは倉庫越しに、診療所からは松越しに船を見た。\n\n二本の糸をそれぞれの目印に合わせ、船がいた浮標を選ぶ。',
  help: [
    '左の赤い糸を倉庫の丸印に。右の緑の糸を松の丸印に。糸の交点に救助船がいる。',
    '最初の位置から、左はＡを三回、右はＤを四回。二本が千鳥の印で交わる。２で千鳥を選ぼう。'
  ],
  options: ['赤を左へ', '赤を右へ', '緑を左へ', '緑を右へ', ...buoySites.map((a) => a.name)],
  keys: 'ASDF123',
  init: [6, 1, -1],
  target: [3, 5, 1],
  solution: [0, 0, 0, 2, 2, 2, 2, 5],
  button: '船の位置を記す',
  fx: 'clackHigh',
  fail: (v: number[]) =>
    v[0] !== 3
      ? '赤い糸が倉庫の印から外れている。'
      : v[1] !== 5
        ? '緑の糸が松の印から外れている。'
        : v[2] < 0
          ? '糸の交わった所にある浮標を選ぼう。'
          : '浮標の名前をもう一度確かめよう。'
}
type Sighting = { values: number[]; at: number; reply: string; trail?: number[][] }
export function alidade(u: Sighting, key: number, undo: boolean) {
  const v = u.values,
    trail = (u.trail ||= [])
  if (undo) {
    const prev = trail.pop()
    if (!prev) return
    v.splice(0, v.length, ...prev)
  } else {
    if (!Number.isInteger(key) || key < 0 || key > 6) return
    const i = Math.min(2, key >> 1)
    const x = i === 2 ? key - 4 : v[i] + (key === 0 || key === 3 ? -1 : 1)
    if (x === v[i]) return
    if (x < 0 || x > 8) {
      u.reply = 'これより先へは回せない。'
      return { sound: 'clackLow' }
    }
    trail.push(v.slice())
    if (trail.length > 60) trail.shift()
    v[i] = x
  }
  u.at++
  const [x, z] = crossingPoint(v[0], v[1])
  const buoy = buoySites.find(({ p }) => Math.hypot(x - p[0], z - p[1]) < 0.01)
  const mark = (v: number, o: string) =>
    v ? o + 'の' + (v > 0 ? '右' : '左') + 'に' + Math.abs(v) + '目盛り' : o + 'の中心'
  u.reply = mark(v[0] - 3, '倉庫') + '　　' + mark(5 - v[1], '松') + (buoy ? '\n交点は「' + buoy.name + '」' : '')
  return { sound: undo ? 'clackLow' : key < 4 ? 'relay' : 'clackHigh', pan: key < 2 ? -0.31 : key < 4 ? 0.31 : 0 }
}
