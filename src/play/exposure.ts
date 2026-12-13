// Numbers are frame, focus rack, seconds. The backlight only affects the
// print, so operators can learn from an underexposed test without a reload.
import { P } from '../place/type.ts'
export const negatives = [
  { id: P.redCart, name: 'うさぎの踏み台', focus: 3, seconds: 6 },
  { id: P.phonePair, name: '子どもと電話', focus: 2, seconds: 4 },
  { id: P.stamps, name: 'お店の人と子ども', focus: 4, seconds: 3 },
  { id: P.lastPier, name: '海に続く階段', focus: 5, seconds: 9 }
] as const
export function gradient(v: readonly number[]) {
  const frame = negatives[v[0]]
  return { blur: Math.abs(frame.focus - v[1]), stops: v[2] - frame.seconds }
}
export function proof(v: readonly number[], frame: number) {
  const { blur, stops } = gradient(v)
  if (!blur && v[0] !== frame) return '写っているのは' + negatives[v[0]].name + '。探しているものがない。'
  if (blur >= 2) return 'ふちが大きくにじんでいる。先にピントを合わせよう。'
  if (blur) return 'まだ細い線が二重に見える。'
  if (stops < 0) return '白っぽい。もう少し長く、光を当てたい。'
  if (stops > 0) return '暗いところが真っ黒だ。露光を短くしよう。'
  return ''
}
export function developer(u: { values: number[]; reply: string; track?: number[][] }, n: number, undo = false) {
  const v = u.values
  u.track ??= []
  if (undo) {
    if (!u.track.length) return
    v.splice(0, v.length, ...u.track.pop()!)
  } else {
    if (!Number.isInteger(n) || n < 0 || n >= 8) return
    if (u.track.length > 50) u.track.shift()
    u.track.push([...v])
    if (n < 4) v[0] = n
    else if (n < 6) v[1] = Math.max(1, Math.min(6, v[1] + (n === 4 ? -1 : 1)))
    else v[2] = Math.max(1, Math.min(12, v[2] + (n === 6 ? -1 : 1)))
  }
  const { blur, stops } = gradient(v)
  const clarity = blur > 1 ? 'ピントが外れている。' : blur ? 'わずかにぼやけている。' : 'くっきり見える。'
  const range = stops > 0 ? '黒いところがつぶれた。' : stops < 0 ? '少し白い。' : '影のふちまで見える。'
  u.reply = (blur < 2 ? negatives[v[0]].name + '。' : '') + clarity + (blur <= 1 ? range : '')
  return { sound: n < 4 ? 'folio' : n < 6 ? 'clackLow' : 'clock', pan: n < 4 ? (n - 1.5) * 0.186 : n < 6 ? -0.3 : 0.3 }
}
export function enlarge(frame: 0 | 3) {
  const chair = frame === 0
  return {
    type: 'enlarge',
    title: chair ? '一枚目の注文' : '灯りの残った場所',
    at: '岬写真館　引き伸ばし機',
    clue: chair
      ? '大きくなったら使わなくなるもの。\n\nすずが最初に撮った一枚を選び、ピントと露光時間を合わせる。'
      : '店を出たあとに撮った一枚。\n\n夜の渡船場で光っていたものを、白いふちまで見えるように焼き付けよう。',
    help: [
      '上のネガを選ぶ。左のつまみでピントを合わせてから、右の時計で濃さを調整する。',
      chair ? '左端。ピントを３、露光時間を６秒にすると、丸い車輪まで写る。' : '右端の一枚。ピントは５、露光時間は９秒。'
    ],
    options: negatives.map((n) => n.name),
    keys: '1234ADJL',
    init: [chair ? 1 : 2, 1, 2],
    solution: chair ? [0, 5, 5, 7, 7, 7, 7] : [3, 5, 5, 5, 5, 7, 7, 7, 7, 7, 7, 7],
    button: '焼き付ける',
    fx: 'clackLow',
    check: (v: number[]) => !proof(v, frame),
    fail: (v: number[]) => proof(v, frame)
  }
}
