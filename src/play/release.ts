// Child latch on the overflow valve. One captive pin on three tracks.
// Angles count from the top, clockwise. Don't normalise the animated angle:
// otherwise the handle takes the long route across twelve o'clock.
export const notch41 = (n: number) => ((n % 12) + 12) % 12
export const bars41 = [
  [4, 8],
  [1, 6, 9],
  [2, 7]
]
export const gates41 = [
  [2, 8, 10],
  [1, 5, 9]
]
export const groove41 = [0.063, 0.123, 0.181]
export const gateWidth41 = 0.0223
export function receiver41(n: number, level: number) {
  if (level < 2 && gates41[level].includes(notch41(n))) return level + 1
  if (level > 0 && gates41[level - 1].includes(notch41(n))) return level - 1
  return level
}
export const endOfSlot41 = (v: readonly number[]) => v.length === 2 && v[1] === 2 && notch41(v[0]) === 6
export const release41 = {
  type: 'eyelet',
  at: '蛇口の下　鎖止め',
  title: 'こども錠',
  clue: '赤いつまみを溝に沿って動かす。\nいちばん下の三角印まで来たら、鎖を手前に引く。\n\n二本の溝がつながっているところでは、隣の溝に移れる。',
  keys: 'ASD',
  options: ['左に回す', '隣の溝へ', '右に回す'],
  help: [
    '金色の柵は越えられない。出口から逆にたどると、最後に通るのは、右下の切れ目だ。',
    '最初の位置から右へ二つ。隣の溝へ移る。さらに右へ三つ回して、もう一度隣の溝へ。最後に右へひとつ。'
  ],
  init: [0, 0],
  solution: [2, 2, 1, 2, 2, 2, 1, 2],
  check: endOfSlot41,
  fail: (v: readonly number[]) =>
    v[1] === 2 ? 'もうひと息。赤いつまみを、下の三角印まで。' : '引っかかっている。外の溝へ出さないと鎖は抜けない。',
  button: '鎖を引く'
}
type Trace = { values: number[]; reply: string; trail?: number[][] }
export function runSlot41(u: Trace, code: number, undo = false) {
  const v = u.values,
    h = (u.trail ??= [])
  let [n, level] = v
  if (!Number.isSafeInteger(n) || !Number.isInteger(level) || !bars41[level]) return
  if (undo) {
    let last = h.pop()
    if (!last) return
    n = last[0]
    level = last[1]
  } else {
    if (!Number.isInteger(code) || code < 0 || code > 2) return
    if (code === 1) {
      level = receiver41(n, level)
      if (level === v[1]) {
        u.reply = 'ここでは隣の溝に移れない。'
        return { sound: 'clackLow', pan: 0 }
      }
    } else {
      if (bars41[level].includes(notch41(n + (code === 0 ? -1 : 0)))) {
        u.reply = 'カチッ。金色の柵に当たった。'
        return { sound: 'clackLow', pan: (code - 1) * 0.24 }
      }
      n += code - 1
    }
    if (h.length >= 64) h.shift()
    h.push(v.slice())
  }
  v.splice(0, 2, n, level)
  const done = endOfSlot41(v)
  const other = receiver41(n, level)
  u.reply = done
    ? '鎖が少し浮いた。今なら、抜ける。'
    : other > level
      ? 'ここからひとつ外に出られそうだ。'
      : other < level
        ? 'ここならひとつ内に入れる。'
        : ['内側の溝', '真ん中の溝', '外側の溝'][level] + '、' + (notch41(n) || 12) + '時の位置。'
  return { sound: done ? 'clackHigh' : code === 1 ? 'pull' : 'click', pan: Math.sin((n * Math.PI) / 6) * 0.31 }
}
