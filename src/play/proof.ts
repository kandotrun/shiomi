// Proofs at the two kitchens. Keep everything legible without colour, motion or sound.
// Numbering for the stamps is clockwise, starting at 12 o'clock.
export const notches = [
  [0, 0],
  [0, 2],
  [0, 3]
] as const
export function starMark(which: number, turn: number) {
  const [short, dot] = notches[which]
  return which === 0 ? '欠けていない星' : places[(short + turn) % 5] + 'の角が短い。点は' + places[(dot + turn) % 5] + '。'
}
const places = ['上', '右上', '右下', '左下', '左上']
export const starPrint = {
  type: 'stamp',
  title: 'お母さんの星',
  at: '磯辺商店　レジの横',
  clue: '左はすずが押した印。右は試し紙。\n\n三つのはんこから一つ選び、見本と同じ星を押す。欠けた角は左下、小さな点は右上。',
  help: [
    'はんこを選ぶと、試し紙に印が出る。角だけで決まらない。少し離れたところにもインキがついている。',
    '右端のはんこを選び、Ａで左に二つ回す。'
  ],
  keys: '123AD',
  options: ['左', 'まん中', '右', '左へ回す', '右へ回す'],
  init: [-1, 0],
  target: [2, 3],
  solution: [2, 3, 3],
  button: '配達票に押す',
  fx: 'stamp',
  fail: (v: number[]) =>
    v[0] < 0
      ? 'どのはんこだろう。'
      : v[0] === 0
        ? 'これだと五つとも同じ長さになる。'
        : v[1] !== 3
          ? '欠けているのは左下の角。'
          : '小さな点が反対側にある。'
}
interface State {
  values: number[]
  at: number
  reply: string
  turn?: number
  trail?: number[][]
}
export function impress(s: State, i: number, undo: boolean) {
  let v = s.values
  s.trail ||= []
  s.turn ??= 0
  if (undo) {
    const old = s.trail.pop()
    if (!old) return
    ;[v[0], v[1], s.turn] = old
  } else {
    if (i < 0 || i > 4 || (v[0] < 0 && i >= 3)) {
      s.reply = '先にはんこを一つ手に取る。'
      return { sound: 'paperWrong' }
    }
    s.trail.push([v[0], v[1], s.turn])
    if (i <= 2) {
      v[0] = i
      v[1] = s.turn = 0
    } else {
      s.turn += i === 3 ? -1 : 1
      v[1] = ((s.turn % 5) + 5) % 5
    }
  }
  s.at++
  s.reply = v[0] < 0 ? '' : starMark(v[0], v[1])
  return { sound: undo ? 'paper' : 'stamp', pan: (v[0] - 1) * 0.163 }
}
// Seconds from the beginning of each roll. Captures and paper graphs share one clock.
export const bumps = [
  [0.067, 0.171, 0.284, 0.478, 0.588, 0.707, 0.829, 0.946, 1.072, 1.238, 1.413, 1.667],
  [0.062, 0.178, 0.284, 0.385, 0.476, 0.557, 0.637, 0.715, 0.798, 0.889, 0.997, 1.119, 1.255, 1.437, 1.663]
] as const
export const bellAt = [0.439, 0.847, 1.731] as const
export const stride = 0.0813
export const cutGap = 3
export const sourceCheck = {
  type: 'phase',
  title: '電話に出るまで',
  at: '高瀬家　当直用の録音機',
  clue: '上の紙は、町が流した「帰宅の報告」。下は二つの台所の録音。\n\n踏み台を選び、下の紙を動かして、音の山を重ねる。',
  help: [
    'きれいに重なるのは、鈴が三度鳴るほう。初めの音と、いちばん最後の音も見比べよう。',
    '２で丸い台を選んでから、Ｄで右へ三目盛り進める。'
  ],
  keys: '123ADF',
  options: ['四角い台', '丸い台', '帰宅の報告', '左', '右', '聴き比べる'],
  init: [-1, 0],
  solution: [2, 1, 4, 4, 4, 5],
  button: '継ぎ目を確かめる',
  fx: 'clock',
  check: (v: number[]) => v[0] === 1 && v[1] === cutGap,
  fail: (v: number[]) =>
    v[0] < 0
      ? 'まず台所の録音を一つ選ぶ。'
      : v[0] === 0
        ? '何度合わせても、鈴の音だけ残る。'
        : v[1] > cutGap
          ? '下の紙をもう少しだけ左へ。'
          : '下の紙をもう少しだけ右へ。'
}
export function compare(s: State, key: number, undo: boolean) {
  const v = s.values
  s.trail ||= []
  if (undo) {
    const old = s.trail.pop()
    if (!old) return
    ;[v[0], v[1]] = old
    s.at++
    return { sound: 'paper' }
  }
  if (key === 2) {
    s.at++
    s.reply = '帰宅の報告　　小さな鈴が三度。最後は、踏み台が止まったあと。'
    return { sound: 'paperTrack', pan: -0.107 }
  }
  if (key < 0 || key > 5) return
  if (v[0] < 0 && key >= 3) {
    s.reply = 'まずはどちらかの台を選んでみよう。'
    return { sound: 'paperWrong' }
  }
  if (key !== 5) s.trail.push([...v])
  s.at++
  if (key < 2) {
    v[0] = key
    s.reply = key ? '高瀬家　　鈴が三度。三度目は止まったあと。' : '磯辺商店　　がた、がた。片側だけ、音が抜ける。'
    return { sound: key ? 'recordE' : 'recordW', pan: key ? 0.214 : -0.29 }
  }
  if (key !== 5) v[1] = Math.max(-4, Math.min(5, v[1] + (key === 3 ? -1 : 1)))
  const d = v[1] - cutGap
  const note = key === 5 ? '左耳が報告、右耳が台所。' : ''
  s.reply =
    note +
    (d === 0
      ? v[0]
        ? '車輪も鈴も、ぴったり重なった。'
        : '車輪の音が途中でずれる。鈴も聞こえない。'
      : '下の初めの音が' + Math.abs(d) + '目盛り' + (d < 0 ? '早い。' : '遅い。'))
  return { sound: key === 5 ? 'hearBoth' + v[0] + (v[1] + 4) : 'shiftPaper' }
}

// The microphone, camera and rolling chair follow the same path. The yellow
// stool has to pass in front of the table, clear of its four legs and seats.
export const cartTime = 1.741
export function cartPath(west: boolean, t: number): [number, number, number] {
  const q = Math.min(1, Math.max(0, t / cartTime))
  const p = q * q * (3 - 2 * q)
  const bounce = Math.sin(Math.PI * q) * Math.abs(Math.sin(p * Math.PI * 9))
  return west
    ? [-0.311 - 2.007 * p, 0.002 + 0.008 * bounce, 1.217 + 1.135 * p]
    : [0.151 + 1.791 * p, 0.081 + 0.003 * bounce, 1.296 + 1.131 * p - 0.665 * Math.sin(Math.PI * p)]
}
