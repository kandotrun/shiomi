// Each shoe plugs into exactly one jack. Lifting a cord to listen does
// not break its last call; assignment, displacement and undo are atomic.
export const trunkLabels = ['高瀬修一', '磯辺商店', '東船長', '迎え係']
export const messages = [
  ['fan02', '親父。あの扇風機、船から外しとくぞ。箱はまだあるんか。'],
  ['paper02', 'お母さん、紙のお金、お給料から引いとって。黄色いの、一枚ね。'],
  ['count02', '今日はみおが、みっつ数えるけえ、そっちが先に切って。']
] as const
export const children = {
  type: 'children',
  title: '子どもの声',
  at: '海底電話交換室　親子回線',
  clue: '左の三つを押すと、親にかけたときの声が聞こえる。\n\nひとつずつ、声の主が話しかけた相手につなぎ直す。余った穴には、線を差さない。',
  help: [
    '左で声を聞き、続けて右の相手を選ぶ。親子のうち、どちらも大人の組がある。',
    '１は扇風機を積んだ船の親子。２はお給料で紙を買った子。３は三つ数える遊び。順にＤ、Ｓ、Ａ。'
  ],
  keys: '123ASDF',
  options: ['一番の声', '二番の声', '三番の声', ...trunkLabels],
  init: [-1, -1, -1, -1],
  solution: [0, 5, 1, 4, 2, 3],
  target: [2, 1, 0, -1],
  check: (v: number[]) => v[0] === 2 && v[1] === 1 && v[2] === 0,
  button: '回線を開く',
  fx: 'relay',
  fail: (v: number[]) =>
    v.slice(0, 3).some((k) => k < 0)
      ? 'プラグが余っている。左の声を一つずつつなごう。'
      : v.slice(0, 3).includes(3)
        ? '迎え係は、どの子の親でもない。'
        : '呼び出しが戻ってきた。相手が違うみたいだ。'
}
interface State {
  values: number[]
  trail?: number[][]
  reply: string
  at: number
}
export function reconnect(s: State, k: number, undo = false) {
  const v = s.values,
    h = (s.trail ??= [])
  if (undo) {
    const before = h.pop()
    if (before) {
      v.splice(0, 4, ...before)
      s.reply = 'ひとつ前の配線に戻した。'
    }
    return { sound: 'hook' }
  }
  if (k < 0 || k > 6 || !Number.isInteger(k)) return
  if (k <= 2) {
    v[3] = k
    s.at += 1
    s.reply = '「' + messages[k][1] + '」'
    return { sound: 'pickup', voice: messages[k][0], pan: -0.286 }
  }
  const src = v[3],
    dest = k - 3
  if (src < 0) {
    s.reply = '左で声を選んでから、右の相手を押す。'
    return { sound: 'error' }
  }
  const prev = v.indexOf(dest)
  if (v[src] !== dest) {
    h.push(v.slice())
    if (h.length > 42) h.shift()
    if (prev >= 0 && prev < 3) v[prev] = -1
    v[src] = dest
  }
  v[3] = -1
  s.reply =
    '「' +
    ['一', '二', '三'][src] +
    '」の声を' +
    trunkLabels[dest] +
    'につないだ。' +
    (prev !== src && prev >= 0 && prev < 3 ? '前の線が外れた。' : '')
  return { sound: 'clackLow', pan: 0.274 }
}
