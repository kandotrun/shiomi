// Slots are physical seats in the boat. Each wristband keeps its orientation
// while two people trade places. Positions are indexed by name, not by seat.
export const tagNames = ['波多野真白', '水島先生', '高瀬春子', '夜間外来の子']
export const instructions = [
  '先生と手をつなぐ。ましろ。白いくつした。',
  '小さい二人を両端に。',
  '真白ちゃんの二人うしろ。',
  'おかあさんがひとつまえ。くつがないので、だっこ。'
]
export function reason(v: number[]) {
  const [patient, doctor, mother, child] = v
  if (Math.abs(patient - doctor) !== 1) return '先生の手が真白ちゃんに届かない。'
  if (Math.abs(patient - child) !== 3) return '小さい二人は、四十番と四十三番に一人ずつ。'
  if (mother !== patient + 2) return '春子のメモと順番が合わない。'
  if (child !== mother + 1) return '合羽の子が、母親のすぐ後ろにいない。'
  return ''
}
export const passengers = {
  type: 'wrist',
  title: '最後の四人',
  at: '看護婦詰所　小児病棟',
  clue: '腕の名札を、船に乗った順に並べる。\n\n同じ札を二度押すと裏が読める。別の札を押すと、二人の場所が入れ替わる。',
  help: [
    '札を裏返して、引き継ぎを書いたメモを読もう。小さい二人は真白と、夜間外来に来た子。',
    '真白の二つ後ろに春子、その一つ後ろに夜間外来の子。真白の手は先生が引いている。四十番から真白、先生、春子、外来の子の順。'
  ],
  options: ['四十番', '四十一番', '四十二番', '四十三番'],
  keys: '1234',
  // Four positions, turn counters used to animate each face, active band.
  init: [1, 3, 0, 2, 0, 0, 0, 0, -1],
  solution: [0, 0, 2, 2, 1, 1, 3, 3, 0, 1, 1, 3, 2, 3],
  check: (v: number[]) => reason(v) === '',
  fail: reason,
  button: '乗船順を読み上げる',
  fx: 'relay'
}
type Order = { values: number[]; reply: string; at: number; trail?: number[][] }
export function orderQueue(u: Order, key: number, undo: boolean) {
  const v = u.values,
    trail = (u.trail ||= [])
  if (undo) {
    const a = trail.pop()
    if (!a) return
    v.splice(0, v.length, ...a)
    u.reply = 'ひとつ戻した。'
    u.at++
    return { sound: 'paper' }
  }
  if (!Number.isInteger(key) || key < 0 || key > 3) return
  const i = v.slice(0, 4).indexOf(key),
    a = v[8]
  if (i === -1) return
  trail.push(v.slice())
  if (trail.length > 64) trail.shift()
  let sound = 'clackLow'
  if (a === -1) {
    v[8] = i
    u.reply = tagNames[i] + 'を持ち上げた。もう一度押すと裏返せる。'
  } else if (i === a) {
    v[8] = -1
    const rear = ++v[4 + i] % 2
    u.reply = tagNames[i] + '　' + (rear ? '裏書き\n' + instructions[i] : '名前を上にして置いた。')
    sound = 'paper'
  } else {
    v[i] = v[a]
    v[a] = key
    v[8] = -1
    u.reply = tagNames[a] + 'と' + tagNames[i] + 'を入れ替えた。'
    sound = 'shiftPaper'
  }
  u.at++
  return { sound, pan: (key - 1.5) * 0.071 }
}
