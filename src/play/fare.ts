// Each physical coin has its own track. The adhesive on the fifth one
// identifies the reserve. It isn't an eighth coin and can't be replaced.
export const plaster = 4
export const coins = [0, 1, 2, 3, 4, 5, 6] as const
export const fareField = 0.312
export const purseY = 0.602
export const fareHeight = 0.0217
export const ticketX = (id: number) => (id - 3) * 0.037
export const pocketZ = (id: number) => 1.0594 + [0.0006, -0.0014, 0.003, -0.002, 0.0001, 0.0004, -0.0025][id]
export const dishZ = 0.9677
const tally = (v: readonly number[]) => v.reduce((n, m) => n + (m === 1 ? 1 : 0), 0)
export const fare = {
  type: 'fare',
  at: '西待合室　切符売り場',
  title: 'こども一枚',
  clue: '十円玉が七枚。小児の片道きっぷを買って、あとの一枚で家に電話する。\n\nお母さんが印をつけたお金は、使わずにとっておく約束だ。',
  help: [
    '上のお皿が切符代。十円玉を押すとお皿に移せる。もう一度押すと手元に戻る。',
    'ピンクの絆創膏は、電話のぶん。５番を残して六枚を皿にのせたら、改札ばさみを握る。'
  ],
  keys: '1234567',
  options: coins.map((i) => i + 1 + '枚目の十円玉' + (i === plaster ? '、ピンクの絆創膏が貼ってある' : '')),
  init: coins.map(() => 0),
  solution: coins.filter((i) => i !== plaster),
  check: (v: number[]) => v.length === coins.length && coins.every((i) => v[i] === (i === plaster ? 0 : 1)),
  button: '改札ばさみを握る',
  fx: 'paper',
  fail: (v: number[]) => {
    const n = tally(v)
    if (n === 7) return '全部払ったら、おうちに電話ができない。'
    if (n < 6) return '子どもは六十円。あと' + (6 - n) * 10 + '円、足りない。'
    return '「それは使わんのよ」　ピンクの絆創膏の端っこに、お母さんの爪のあと。'
  }
}
type Purse = { values: number[]; trail?: number[][]; at: number; reply: string }
export function passCoin(u: Purse, id: number, back = false) {
  const h = (u.trail ||= []),
    v = u.values
  if (back) {
    const old = h.pop()
    if (!old) return
    id = old.findIndex((x, i) => v[i] !== x)
    if (id < 0) return
    v.splice(0, v.length, ...old)
  } else {
    if (!Number.isInteger(id) || id < 0 || id >= coins.length) return
    if (h.length >= 56) h.shift()
    h.push(v.slice())
    v[id] = 1 - v[id]
  }
  ++u.at
  const n = tally(v)
  u.reply =
    n === 7
      ? '「みかんのアイスも買えるねえ」'
      : id === plaster
        ? v[id]
          ? 'ピンクの絆創膏。お母さんの字で「でんわ」。'
          : '絆創膏のついた一枚を、ぎゅっと握る。'
        : fare.check(v)
          ? '切符と、家にかけるぶん。これでひとりで帰れる。'
          : n === 6
            ? '一枚、残った。どれでもいいんだっけ。'
            : n === 0
              ? '七枚、手元に戻ってきた。'
              : ''
  return { sound: v[id] ? 'returnDish' : 'returnPalm', pan: (id - 3) * 0.169 }
}
