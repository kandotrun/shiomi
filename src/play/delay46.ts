// Three stations tap successive points in one analogue delay. Each step
// adds four milliseconds downstream. A test bell plays back at 1/12 speed.
const stops = [8, 2, 5] as const
export const names46 = ['入', '送', '戻'] as const
export const marks46 = ['上', '中', '下'] as const
export const mid46 = (row: number) => 0.249 * (row - 1)
export const scale46 = (v: number) => ((6 - v) * Math.PI) / 8
export const potY = -0.101,
  dialDepth = 0.051,
  viewY = 1.34,
  viewDepth = 1.268,
  field46 = 1.086
export function hotspot46(row: number) {
  const factor = (100 * viewDepth) / (viewDepth - dialDepth) / field46
  return [50 + mid46(row) * factor, 50 - potY * factor] as const
}
export function phase46(v: readonly number[]) {
  let shift = 0
  return stops.map((target, i) => (shift += v[i] - target))
}
export const dotX46 = (shift: number) => Math.tanh(shift * 0.193) * 0.0714
export const dotY46 = (row: number) => 0.113 + (1 - row) * 0.0413
export const testAt46 = (shift: number) => 0.799 + shift * 0.048
export const tuned46 = (v: readonly number[]) => v.length === 5 && phase46(v).every((t) => t === 0)
export const checked46 = (v: readonly number[]) => tuned46(v) && v[4] === 1
function firstWrong46(v: readonly number[]) {
  const p = phase46(v),
    n = p.findIndex((k) => k !== 0)
  if (n < 0) return '山が三つ、縦に揃った。Ｆで試験音を鳴らす。'
  return (
    marks46[n] +
    'の山が' +
    (p[n] < 0 ? '左にある。「' + names46[n] + '」のつまみを右に。' : '右にある。「' + names46[n] + '」のつまみを左に。')
  )
}
const rowRead46 = (v: readonly number[]) =>
  phase46(v)
    .map((k, i) => marks46[i] + '　' + (k === 0 ? '中央' : (k < 0 ? '左 ' : '右 ') + Math.abs(k)))
    .join('　　 ')
const rowChange = (n: number) => (n === 0 ? '上から三つとも動く。' : n === 1 ? '中と下が一緒に動く。' : '下だけが動く。')
export const echo46 = {
  type: 'delay',
  at: '沖の放送柱　　親局',
  title: '返り試験',
  clue: '三つの音が町に一緒に届くように、波の山を中央の縦線に合わせる。\n\n左のつまみから順に回す。揃ったら、Ｆで音を確かめる。',
  keys: '123ADF',
  options: ['入を選ぶ', '送を選ぶ', '戻を選ぶ', '左に回す', '右に回す', '試験音を鳴らす'],
  help: [
    '左のつまみで全部が動く。真ん中で中と下、右で下だけ。１、２、３でつまみを選び、Ａで左、Ｄで右に回す。',
    '初めの位置から、左を右に４回。真ん中を左に６回。右を左に３回。数字が３２、８、２０になったらＦで確認。'
  ],
  init: [4, 8, 8, 0, 0],
  solution: [0, 4, 4, 4, 4, 1, 3, 3, 3, 3, 3, 3, 2, 3, 3, 3, 5],
  check: checked46,
  fail: (v: readonly number[]) => firstWrong46(v),
  button: 'マイクを開く'
}
type Feed46 = { values: number[]; undo46?: number[][]; reply: string; at: number }
export function feed46(u: Feed46, cmd: 'key' | 'undo' | 'turn', i: number, d = 0) {
  const h = (u.undo46 ??= [])
  const v = u.values
  if (cmd === 'undo') {
    const prev = h.pop()
    if (prev) {
      u.values = prev
      u.reply = rowRead46(prev)
    }
    return { sound: 'clackLow' }
  }
  if (!Number.isInteger(i) || i < 0 || i > (cmd === 'turn' ? 2 : 5)) return
  if (cmd === 'key' && i === 5) {
    u.at++
    v[4] = 1
    u.reply = tuned46(v) ? '一度だけ、鐘が鳴った。\nそのあとで、誰かが息を吸った。' : firstWrong46(v)
    return { sound: 'test46-' + v.slice(0, 3).join('-') }
  }
  if (cmd === 'key' && i < 3) {
    v[3] = i
    u.reply = '「' + names46[i] + '」　' + rowChange(i) + '\n' + rowRead46(v)
    return { sound: 'clackLow', pan: (i - 1) * 0.27 }
  }
  const n = cmd === 'turn' ? i : v[3]
  const step = cmd === 'turn' ? d : i === 3 ? -1 : 1
  if (Math.abs(step) !== 1 || !Number.isInteger(n) || n < 0 || n > 2) return
  if (v[n] + step < 0 || v[n] + step > 12) {
    v[3] = n
    u.reply = 'つまみは、ここまで。\n' + rowRead46(v)
    return { sound: 'clackLow' }
  }
  h.push(v.slice())
  if (h.length > 96) h.shift()
  v[3] = n
  v[4] = 0
  v[n] += step
  u.reply = '「' + names46[n] + '」　' + 4 * v[n] + 'ミリ秒。' + rowChange(n) + '\n' + rowRead46(v)
  if (tuned46(v)) u.reply = firstWrong46(v)
  return { sound: step > 0 ? 'clackHigh' : 'clackLow', pan: (n - 1) * 0.27 }
}
