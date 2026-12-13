// The child at the other side of the glass always repeats the last
// contact, one action late. No timing window or sound cue is required.
export const lift00 = 0.018
export const opening00 = {
  type: 'latch',
  at: '高瀬家　玄関の引き戸',
  title: 'まねっこ',
  clue: '引き戸が傾いている。二匹の魚の目が同じ高さにくれば、鍵が回る。\n\n右手は鍵を持ったまま。空いている手は、あとひとつ。',
  keys: 'ASD',
  options: ['赤い金魚を持ち上げる', '手を離す', '青い金魚を持ち上げる'],
  help: [
    'すりガラスの向こうで、小さい手が、ひとつ前の私と同じところを持ってくれる。力は私の半分だ。',
    '青い魚を持ち上げてから、すぐに赤い魚に持ち替える。青い魚をあの子に任せたまま、鍵を回そう。'
  ],
  init: [0, 0, 0, 0],
  solution: [2, 0],
  check: (v: readonly number[]) => alignedEyes(v),
  fail: (v: readonly number[]) => {
    const [left, right] = lifts(v)
    if (right === 0 && left === 0) return 'まわらない。赤い魚は、青い魚よりちょっと下だ。'
    if (right === 0 && left === 1) return '私が手を離したのに、赤い魚が上がったままだ。'
    if (left === 0 || right === 0) return '片方だけ持ち上げても、戸が重い。向こうから手伝ってもらえたら。'
    return '青いほうが高い。私が持つ側を替えてみよう。'
  },
  button: '鍵を回す'
}
export function lifts(v: readonly number[]) {
  return [2 * v[0] + v[2], 2 * v[1] + v[3]] as const
}
export function alignedEyes(v: readonly number[]) {
  if (v.length !== 4 || v.some((x) => x !== 0 && x !== 1)) return false
  if (v[0] + v[1] !== 1 || v[2] + v[3] !== 1) return false
  const [l, r] = lifts(v)
  return l === r + 1
}
type Trace = { values: number[]; reply: string; trail?: number[][] }
export function echoHand(u: Trace, n: number, undo = false) {
  const v = u.values,
    h = (u.trail ??= [])
  if (undo) {
    const prev = h.pop()
    if (!prev) return
    v.splice(0, 4, ...prev)
  } else {
    if (!Number.isInteger(n) || n < 0 || n > 2) return
    if (h.length >= 32) h.shift()
    h.push(v.slice())
    v.splice(0, 4, +(n === 0), +(n === 2), v[0], v[1])
  }
  const [l, r] = lifts(v)
  u.reply = alignedEyes(v)
    ? '二匹の目が、まっすぐに並んだ。'
    : (v[0] && v[2]) || (v[1] && v[3])
      ? 'ガラス一枚をはさんで、小さな手がぴたりと重なった。'
      : l === 1 || r === 1
        ? '私がさっき持っていたところに、向こうから手が伸びてきた。'
        : l >= 2
          ? '赤い魚が、青い魚を追い越した。'
          : r >= 2
            ? '青い魚が、もっと高くなった。'
            : '戸が静かに落ちる。'
  return { sound: l + r === 0 ? 'clackLow' : l > r ? 'clackHigh' : 'click', pan: 0.161 * (r - l) }
}
