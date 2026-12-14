// At this point in the first call the girl still has control of the line.
// The audible stop at the exchange is the first of the two hooks to close.
export const ready14 = 15.387
export const fatherCut = 6.254
type Flags = { childFirst?: boolean; sameTime?: boolean; listened?: boolean; floatUp41?: boolean; stayLow41?: boolean }
export type OldCall = Flags & { cutTime14?: number }
export function filmMemory(state?: { flags?: Flags; ambient?: { firstHook14?: number } } | null): OldCall {
  return { ...state?.flags, cutTime14: state?.ambient?.firstHook14 }
}
export function handset14(f: OldCall = {}) {
  const legacy = f.childFirst ? 1.673 : f.listened ? 6.059 : 4.804
  const d = Number.isFinite(f.cutTime14) ? f.cutTime14! : legacy
  return ready14 + Math.min(fatherCut, Math.max(0.259, d))
}
export function insert14(clock: number, elapsed: number) {
  return { wait: Math.max(0, clock - elapsed), skip: Math.max(0, elapsed - clock) }
}
