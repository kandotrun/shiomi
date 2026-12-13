// The receiving valve stays warm after the line opens. The clock belongs to this
// receiver and survives cutting the line or reloading a checkpoint. It costs one
// exchange of words, never the clue needed by someone taking the safer route.
export type Receiver = { id: 'forty'; seconds?: number; struck?: boolean }
export const life = 40
export function radioTime(state: Receiver, dt: number, z: number, connected: boolean) {
  const before = state.seconds ?? 0
  const strike = !state.struck && z > 23.512 && z < 35.08
  if (strike) state.struck = true
  const ticking = before > 0 || connected || z > 7.715
  const next = ticking ? Math.min(life, before + Math.max(0, dt)) : 0
  const t = Math.abs(next - Math.round(next)) < 1e-9 ? Math.round(next) : next
  state.seconds = t
  return {
    left: Math.ceil(life - t),
    begin: t > 0 && !before,
    strike,
    passed: t >= life,
    lose: t >= life && before < life,
    pip: before > 0 && t < life && Math.floor(t) !== Math.floor(before) && (t >= 35 || Math.floor(t) % 10 === 0)
  }
}
