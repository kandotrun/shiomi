// Paper advance on the two clockwork drums. Steps are two seconds each.
// The central clock tape is the sole time reference.
export const firstOnLine = {
  type: 'chart',
  title: '最初の応答',
  at: '調整水槽　当直記録',
  clue: '中央の時計に合わせて、左右の紙を送る。\n\n試報の太線がそろったら、呼出のベルに最初に応じた人を選ぶ。丸は高瀬。三角は今井。',
  help: [
    '太い黒線は同じ時刻の試報。記録は上から下へ読む。紙の端の破れ方は気にしなくていい。',
    '最初の位置から、左の紙をＡで二つ上へ、右の紙をＦで三つ下へ。ベルの直後に三角が二つ続く。'
  ],
  keys: 'ASDF12',
  options: ['左を上へ', '左を下へ', '右を上へ', '右を下へ', '高瀬　○', '今井　△'],
  init: [0, 0, -1],
  target: [2, -3, 1],
  solution: [0, 0, 3, 3, 3, 5],
  button: '記録を再生する',
  fx: 'paperTrack',
  fail: (v: number[]) =>
    v[0] !== 2 || v[1] !== -3
      ? '試報の線が途切れている。左右を時計の線に合わせよう。'
      : v[2] < 0
        ? '符号を押したのは誰だろう。'
        : '丸がついたときには、もう通話が始まっている。'
}
export type SheetState = { values: number[]; at: number; reply: string; trail?: number[][] }
export function feed(s: SheetState, key: number, undo: boolean) {
  const v = s.values
  const trail = (s.trail ||= [])
  if (undo) {
    const prev = trail.pop()
    if (!prev) return
    v.splice(0, 3, ...prev)
  } else {
    if (key < 0 || key >= 6 || !Number.isInteger(key)) return
    const i = key >> 1
    const to = i === 2 ? key - 4 : v[i] + (key % 2 === 0 ? 1 : -1)
    if (to === v[i]) return
    if (Math.abs(to) > 4) {
      s.reply = '端まで来た。'
      return { sound: 'paperWrong' }
    }
    trail.push(v.slice())
    if (trail.length > 96) trail.shift()
    v[i] = to
  }
  s.at++
  // An audio-independent reading of the two strips, also available without
  // relying on the width of the small print in the centre dial.
  if (v[0] === 2 && v[1] === -3) s.reply = '二時十六分　三十二秒にベル。三十四秒と三十八秒に三角。四十四秒に丸。'
  else {
    const offset = (delta: number) => (delta === 0 ? '同じ高さ' : Math.abs(delta) + '目盛り' + (delta < 0 ? '下' : '上'))
    s.reply = '試報の線　　左は' + offset(v[0] - 2) + '　　右は' + offset(v[1] + 3)
  }
  return { sound: key >= 4 && !undo ? 'clackLow' : 'shiftPaper', pan: key < 2 ? -0.25 : key < 4 ? 0.25 : 0 }
}
