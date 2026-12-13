// Columns run left to right. The paper fish are visible and named so this
// puzzle also works in monochrome and with reduced movement.
export const school = [
  [2, 1],
  [0, 0],
  [1, 0],
  [0, 1],
  [2, 2],
  [2, 3],
  [1, 1],
  [0, 2],
  [2, 0],
  [1, 0],
  [0, 1],
  [2, 1],
  [0, 2],
  [1, 2],
  [0, 1]
] as const
const marks = ['丸', '一本線', '二本線', '指輪']
const colors = ['赤', '青', '黄色']
export const catches = [1, 13, 5]
export const paperName = (i: number) => colors[school[i][0]] + 'の' + marks[school[i][1]]
export const pond = {
  type: 'pond',
  title: '一日船長',
  at: 'おさかなつり　子どもの部',
  clue: 'すずの勝ち方を、手が覚えてる。\n\n「あかい丸。あおい二本線。さいごは、おじちゃんのだいじなもの」',
  help: [
    '磁石を動かして魚の背中を見る。釣りたい魚を選んでＦ。',
    '一番上の左から二匹目。一番下の右から二匹目。真ん中の列の左端。'
  ],
  options: school.map((_, i) => paperName(i)),
  keys: 'ADWSF',
  init: [2, 1, 0],
  solution: [0, 2, 4, 1, 1, 3, 3, 4, 0, 0, 0, 2, 4],
  button: '景品を受け取る',
  fx: 'ding',
  check: (v: number[]) => v[2] === 3,
  fail: (v: number[]) => 'あと' + (3 - v[2]) + '匹で、船長になれる。'
}
interface PondState {
  values: number[]
  reply: string
  at: number
  bite?: { index: number; catch: number; ok: boolean }
}
export function fish(u: PondState, n: number, undo = false) {
  const v = u.values
  if (undo) {
    delete u.bite
    if (v[2] === 0) return
    const j = catches[--v[2]]
    v[0] = j % 5
    v[1] = Math.floor(j / 5)
    u.reply = '一匹、池に戻した。'
    return { sound: 'drip' }
  }
  if (n < 0 || n >= 5 || !Number.isInteger(n)) return
  if (v[2] === 3) {
    u.reply = '三匹そろった。景品をもらおう。'
    return
  }
  if (n < 4) {
    const j = n >> 1,
      range = j ? 3 : 5
    v[j] = (v[j] + range + (n % 2 ? 1 : -1)) % range
    delete u.bite
  }
  const index = v[0] + 5 * v[1],
    pan = (v[0] - 2) * 0.243
  if (catches.slice(0, v[2]).includes(index)) {
    u.reply = 'もう釣ったところだ。'
    return { sound: 'drip', pan }
  }
  const name = paperName(index)
  if (n !== 4) {
    u.reply = name + '。'
    return { sound: 'clock', pan }
  }
  const ok = catches[v[2]] === index
  u.bite = { index, catch: v[2], ok }
  u.at++
  if (ok) {
    u.reply = ['一匹目。赤い丸。', '二匹目。青い線が二本。', '指輪がくっついた。三匹そろった。'][v[2]++]
  } else u.reply = name + '。糸がゆれて、池に落ちた。'
  return { sound: ok ? 'fishOut' : 'fishIn', pan }
}
