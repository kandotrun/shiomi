// Monitor ≠ muted. Leave the source tape in Imai's cans, never in either
// destination that could replay it to the town. Values track physical stops.
export const channel56 = ['当直', '来客', '原盤', '保留'] as const
export const channelX56 = (index: number) => -0.288 + 0.192 * index
export const rowY56 = (n: number) => (n - 1) * 0.112 - 0.039
export const eye56 = 1.327,
  span56 = 1.152,
  depth56 = 1.392
const names = ['耳へ', '切', '町へ']
export const slot56 = (n: number) => names[n]
export const target56 = [2, 2, 0, 1]
export const xButton56 = (n: number) => 50 + (channelX56(n) * 100 * depth56) / (depth56 - 0.036) / span56
export const yButton56 = (n: number) => 50 - (rowY56(n) * 100 * depth56) / (depth56 - 0.036) / span56
function problem(v: readonly number[]) {
  if (v[2] === 2) return 'いまのままだと、すずさんの声として、六歳の私の声が流れてしまう。'
  if (v[3] !== 1) return '「保留」がまだつながっている。迎えに行きます、が繰り返される。'
  if (v[2] !== 0) return '今井さんの耳だけに原盤を返す。放送する声と比べられるように。'
  if (v[0] !== 2) return '「当直」はガラスの向こう。今井さんの声が町に届かない。'
  if (v[1] !== 2) return '「来客」は私。今の私の声を町に流す。'
  return '町に届くのは、今井さんと私の声だけ。'
}
export const liveDesk56 = {
  type: 'faders',
  at: '有線放送室　　西分室',
  title: '放送切替卓',
  clue: '当直と来客のマイクを町に流す。原盤は今井さんの耳だけに。保留は切る。\n\nレバーの寄せ先をクリックするか、１〜４を押して切り替える。',
  keys: '1234',
  options: [...channel56],
  help: [
    '上が町内放送、真ん中が切、下は当直のヘッドホン。数字キーで順番に切り替わる。',
    '左から上、上、下、真ん中。最初の位置からなら、１を１回、２を２回、３と４を１回ずつ押す。'
  ],
  init: [1, 0, 2, 0],
  solution: [0, 1, 1, 2, 3],
  check: (v: readonly number[]) => v.length === 4 && target56.every((t, k) => t === v[k]),
  fail: problem,
  button: '送出を確かめる'
}
type Desk56 = { values: number[]; reply: string; undo56?: number[][] }
export function console56(u: Desk56, cmd: string, index: number, to: number) {
  const steps = (u.undo56 ??= [])
  if (cmd === 'undo') {
    const v = steps.pop()
    if (v) u.values = v
  } else {
    if (!Number.isInteger(index) || index < 0 || index > 3) return
    if (cmd === 'key') to = (u.values[index] + 1) % 3
    if (!Number.isInteger(to) || to < 0 || to > 2) return
    if (to !== u.values[index]) {
      if (steps.length === 64) steps.shift()
      steps.push(u.values.slice())
      u.values[index] = to
    }
  }
  u.reply = channel56.map((title, i) => title + '　' + names[u.values[i]]).join('　　 ')
  return {
    sound: u.values[index] === 2 ? 'clackHigh' : u.values[index] === 1 ? 'hook' : 'clackLow',
    pan: (index - 1.5) * 0.254
  }
}
