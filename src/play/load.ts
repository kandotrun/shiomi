export const weights = [2, 5, 10, 20, 50] as const
export const payload = 42
export function unbalanced(values: readonly number[]) {
  return weights.reduce<number>((left, w, n) => left - values[n]! * w, payload)
}
export function moveCounterpoise(p: { values: number[]; history?: number[]; reply: string }, n: number, undo = false) {
  p.history ??= []
  if (undo) {
    if (!p.history.length) return
    n = p.history.pop()!
  } else if (Number.isInteger(n) && n >= 0 && n < weights.length) p.history.push(n)
  else return
  const a = p.values[n]! + (undo ? -1 : 1)
  p.values[n] = a === 2 ? -1 : a === -2 ? 1 : a
  const delta = unbalanced(p.values)
  p.reply =
    (p.values[n] === 0
      ? weights[n] + 'キロを外した。'
      : weights[n] + 'キロを' + (a === 1 || a === -2 ? '陸' : '海') + '側に。') +
    (!delta ? '　針が赤い線で止まった。' : '　' + (delta > 0 ? '海' : '陸') + '側が' + Math.abs(delta) + 'キロ重い。')
  return { sound: !delta ? 'clackHigh' : p.values[n] === 0 ? 'hook' : 'clackLow', pan: (n - 2) * 0.192 }
}
