import { type V3, lookAt, clamp, mix } from '../core/math.ts'

// Coordinates are shared by the surveyor's brass stops, the West Pier and
// its rotating lens. A dial stop is an angular interval, not a screen pixel.
export const northEye: V3 = [-9.231, 21.71, 27.477]
export const pierWall: V3 = [-21.364, -3.137, 46.819]
export const pierBearing = Math.PI - 0.04
export function westPosition(x: number, y: number, z: number): V3 {
  const c = Math.cos(pierBearing),
    s = Math.sin(pierBearing)
  return [pierWall[0] + x * c + z * s, pierWall[1] + y, pierWall[2] + z * c - x * s]
}
export const holdBulb = westPosition(-1.814, 4.807, 0.749)
export const firstStep = westPosition(3.819, 0.523, 1.678)
const [lampX, lampY] = lookAt(northEye, holdBulb)
const [footX, footY] = lookAt(northEye, firstStep)
export function spyRay(x: number, y: number): [number, number] {
  return [mix(lampX, footX, (x - 2) / 7), mix(lampY, footY, (y - 1) / 2)]
}
export const scopeRecord = (v: number[]) => (v[0] === 2 && v[1] === 1 ? 1 : v[0] === 9 && v[1] === 3 ? 2 : 0)
export const spyglass = {
  type: 'spy',
  title: '屋上の明かり',
  at: '白灯台　見張り台',
  clue: '屋上の明かりに十字を重ねて、Ｆで記録する。\n\nＱで保留を切る。明かりがどうなったか、同じ場所を記録する。\n\n最後に、階段の一段目をよく見ること。',
  help: [
    '十字は真ん中。ＡとＤで左右に、ＷとＳで上下に動く。ずれたら、Ｆで近くの目印を確かめよう。',
    '横二、縦一でＦ。次にＱで保留を切り、そこでもう一度Ｆ。右の階段の下にある黄色いものも記録する。',
    '階段の一段目は横九、縦三。保留を切ったままＦを押し、「見張り簿を閉じる」を選ぶ。'
  ],
  options: ['左', '右', '上', '下', '記録', '保留の線'],
  keys: 'ADWSFQ',
  init: [4, 3, 1, 0, 0], // bearing, declination, patch cord, log, loupe
  target: [9, 3, 0, 7, 1],
  solution: [0, 0, 2, 2, 4, 5, 4, 1, 1, 1, 1, 1, 1, 1, 3, 3, 4],
  check: (v: number[]) => v[3] === 7 && !v[2],
  fail: (v: number[]) =>
    !(v[3] & 1)
      ? '保留にして、屋上の明かりを確かめよう。'
      : v[2]
        ? 'Ｑで保留を切ろう。'
        : !(v[3] & 2)
          ? '屋上の同じ場所をもう一度。'
          : 'まだ、階段を見ていない。',
  button: '見張り簿を閉じる',
  fx: 'clackHigh'
}
interface Reading {
  values: number[]
  reply: string
}
export function sight(u: Reading, key: number) {
  const v = u.values
  if (key < 0 || key > 5 || !Number.isInteger(key)) return
  if (key <= 3) {
    const i = key >> 1,
      n = clamp(v[i] + (key % 2 ? 1 : -1), 0, i === 0 ? 11 : 6)
    v[4] = 0
    if (n === v[i]) {
      u.reply = 'これ以上は回らない。'
      return { sound: 'hook' }
    }
    v[i] = n
    if (scopeRecord(v) === 1) u.reply = v[2] ? '屋上。灯りが一つ。' : '明かりのあった場所。'
    else if (scopeRecord(v) === 2) u.reply = '階段の端、雨の中に黄色いもの。'
    return { sound: key % 2 ? 'clackHigh' : 'clackLow', pan: i ? 0 : key ? 0.313 : -0.313 }
  }
  if (key === 5) {
    v[2] = 1 - v[2]
    u.reply = v[2] ? '保留の線を戻した。\nまた同じ声がする。' : '保留を切った。\n雨音の向こうで、かすかに鈴が鳴る。'
    return { sound: v[2] ? 'pickup' : 'hook' }
  }
  const at = scopeRecord(v)
  if (at === 1) {
    v[4] = 1
    if (v[2]) {
      v[3] |= 1
      u.reply = '二時十九分。ランプは点いたまま。\n下に白い受話器の印。'
    } else if (v[3] & 1) {
      v[3] |= 2
      u.reply = '消えた。\n子どもが振っていた明かりじゃない。'
    } else u.reply = '何も点いていない。Ｑで保留の線を戻してみよう。'
  } else if (at === 2) {
    v[4] = 1
    u.reply = '子ども用の黄色い長靴が、片方。\nつま先が、待合室のほうを向いている。'
    if ((v[3] & 3) === 3 && !v[2]) v[3] |= 4
    else u.reply = '階段はここ。先に、屋上の明かりを記録しよう。'
  } else {
    v[4] = 0
    const steps = (v[3] & 3) === 3
    const x = (steps ? 9 : 2) - v[0],
      y = (steps ? 3 : 1) - v[1]
    u.reply =
      (steps ? '一段目' : 'ランプ') +
      'は、もう少し' +
      (x > 0 ? '右' : x < 0 ? '左' : '') +
      (y > 0 ? '下' : y < 0 ? '上' : '') +
      '。'
    return { sound: 'relay' }
  }
  return { sound: 'paper' }
}
