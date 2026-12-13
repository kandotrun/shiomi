// The aide reformulated every sentence. Test the facts, not equality of
// strings. Columns share a baseline, but only one carbon line is legible.
export const evidence = [
  ['四十二番で乗りました。', '乗船は四十一人のあと。', false],
  ['娘は抱いていました。', '娘は自分で歩いて乗った。', true],
  ['夜が明ける前でした。', 'あたりはまだ暗かった。', false],
  ['あの声は、うちの子です。', '磯辺すずの声と証言。', true],
  ['録音は二度聞きました。', '二回、録音を再生した。', false],
  ['放送を止めてください。', '放送を承諾した。', true]
] as const
// 0 = carriage, 1 = inspection mask, 2 = pencil mask.
export const errors = evidence.reduce((a, v, i) => a + (v[2] ? 1 << i : 0), 0)
export function findings(v: number[]) {
  if (v[1] !== 63) return 'まだ透かしていない行がある。'
  if (v[2] === errors) return ''
  if (v[2] & ~errors) return '言い方が変わっても、同じことを伝えている行がある。'
  return 'まだ直すところがある。声を誰のものだと言っているか、確かめて。'
}
export const carbon = {
  type: 'carbon',
  title: '母の控え',
  at: '高台の社務所　聞き取り机',
  clue: '左は町の報告。右は母が書いた複写紙の控え。\n\n明かりを一行ずつ送り、意味が変わった行に赤鉛筆でしるしをつける。',
  help: [
    'ＡとＤで明かりを動かせる。文の言い換えはそのままでいい。違うことを書かれた行だけ、数字で丸をつけよう。',
    '四十一人の次は四十二番。二、四、六の行は、抱いていた子、声の主、放送の許可が変わっている。全行に光を当ててから、この三つに丸を。'
  ],
  options: ['一行目', '二行目', '三行目', '四行目', '五行目', '六行目', '上の行を読む', '下の行を読む'],
  keys: '123456AD',
  init: [0, 1, 0],
  solution: [7, 1, 7, 7, 3, 7, 7, 5],
  check: (v: number[]) => !findings(v),
  fail: findings,
  button: '訂正を申し出る',
  fx: 'shiftPaper'
}
type Worksheet = { values: number[]; reply: string; at: number; trail?: number[][] }
export function highlight(u: Worksheet, key: number, undo: boolean) {
  const v = u.values,
    trail = (u.trail ||= [])
  if (undo) {
    const old = trail.pop()
    if (!old) return
    v.splice(0, v.length, ...old)
    u.reply = 'ひとつ前に戻した。'
    u.at++
    return { sound: 'paper' }
  }
  if (!Number.isInteger(key) || key < 0 || key > 7) return
  if (key < 6 && !(v[1] & (1 << key))) {
    u.reply = 'この行に明かりを当てて、母の書いた文字を確かめたい。'
    return { sound: 'clackLow' }
  }
  trail.push(v.slice())
  if (trail.length > 96) trail.shift()
  if (key > 5) {
    v[0] = (v[0] + (key === 6 ? 5 : 1)) % 6
    const j = v[0]
    v[1] |= 1 << j
    const [original, summary] = evidence[j]
    u.reply = j + 1 + '行目\n町　「' + summary + '」\n母　「' + original + '」'
    u.at++
    return { sound: 'relay', pan: 0.26 }
  }
  const bit = 1 << key
  v[2] ^= bit
  u.reply = key + 1 + '行目の' + (v[2] & bit ? '数字に丸をつけた。' : 'しるしを消した。')
  u.at++
  return { sound: v[2] & bit ? 'shiftPaper' : 'paper', pan: -0.27 }
}
