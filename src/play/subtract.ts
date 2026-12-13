// The education film is a common signal, the off-mic girl is not.
// One gain per input. The left reference is fixed, right is calibrated in steps.
// Polarity is independent of channel selection and survives a solo audition.
export const referenceLevel = 7
export function levels(v: readonly number[]) {
  const [bus, trim, invert] = v
  const l = bus === 0 || bus === 2 ? referenceLevel : 0
  const r = bus === 1 || bus === 2 ? trim : 0
  const sum = l + (invert ? -r : r)
  return { l, r, sum, clear: bus === 2 && sum === 0 }
}
export const subtract = {
  type: 'nulling',
  at: '原盤保管庫　第一試聴卓',
  title: '片方ずつ',
  clue: '左と右を片方ずつ聴く。両方に入っている町の放送を消すと、左にだけ入った音が残る。\n\n右を逆相にして、左右の針が同じ目盛りを指すように音量を調整する。',
  help: [
    '１と２で片方ずつ、３で同時に聴く。Ｆで右の音の波を上下逆にする。音が同じ大きさなら、山と谷が打ち消し合う。',
    '１、２、３と押し、Ｆで右を逆相に。Ｄで右を７まで上げる。上げすぎたらＡで戻す。'
  ],
  keys: '123ADF',
  options: ['左だけ', '右だけ', '両方', '小さく', '大きく', '右を反転'],
  init: [-1, 3, 0, 0],
  solution: [0, 1, 2, 5, 4, 4, 4, 4],
  check: (v: number[]) => levels(v).clear && v[3] === 3,
  button: '残った声を聴く',
  fx: 'click',
  fail: (v: number[]) =>
    v[3] !== 3
      ? '左右それぞれを聴いてから。' + (v[3] === 1 ? '右がまだ。' : '左がまだ。')
      : v[0] !== 2
        ? '両方の音を混ぜる。'
        : !v[2]
          ? '同じ音が大きくなった。右を反転してみよう。'
          : v[1] > referenceLevel
            ? '右の針の振れが大きい。'
            : '左の針の振れが大きい。'
}
type State = { values: number[]; trail?: number[][]; at: number; reply: string }
export function monitor(u: State, k: number, back = false) {
  const h = (u.trail ||= [])
  const v = u.values
  const again = k < 3 && !back
  if (back) {
    const old = h.pop()
    if (!old) return
    v.splice(0, v.length, ...old)
  } else {
    if (!Number.isInteger(k) || k < 0 || k > 5) return
    if ((k === 3 && v[1] === 0) || (k === 4 && v[1] === 10)) return
    if (h.length >= 80) h.shift()
    h.push(v.slice())
    if (k < 3) {
      v[0] = k
      if (k !== 2) v[3] |= 1 << k
    } else if (k === 5) v[2] = 1 - v[2]
    else v[1] += k === 3 ? -1 : 1
  }
  u.at++
  const { sum, clear } = levels(v)
  u.reply =
    v[0] < 0
      ? '再生する音を選ぶ。'
      : clear
        ? '町の放送が消えた。「お姉さん、泣きよるん？」'
        : sum === 0
          ? '針は振れない。'
          : v[0] === 0
            ? '「ところが、女の子は……」　後ろでもう一人、誰かが話す。'
            : v[0] === 1
              ? '「ところが、女の子は……」　今井さんの声だけだ。'
              : v[2] && Math.abs(sum) < 3
                ? '「お姉さん……」　低く町の放送が残る。'
                : '「ところが、女の子は、またひとりで、外に出てしまったのです」'
  return { monitor: v.slice(), seek: again || clear, sound: k === 5 ? 'relay' : 'click' }
}
