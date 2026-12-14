// Record the rhythm of the avatar. No microphone or audio samples are captured.
export type Arrival572 = 'quiet572' | 'paperPace572' | 'twoFloors572'
export type Print = {
  x: number
  z: number
  yaw: number
  h: number
  at: number
  pan: number
  weight: number
  paper: boolean
  land: boolean
}
export type Rehearsal572 = {
  t: number
  move: boolean
  look: boolean
  begin: number | null
  replay: number | null
  length: number
  prints: Print[]
  read: number
  line: Arrival572
}
export function blank572(): Rehearsal572 {
  return {
    t: 0,
    move: true,
    look: true,
    begin: null,
    replay: null,
    length: 0,
    prints: [],
    read: 0,
    line: 'quiet572'
  }
}
export function onPaper572(x: number, z: number) {
  return Math.abs(x) <= 1.247 && z >= 0.312 && z <= 1.232
}
export function tap572(q: Rehearsal572, x: number, z: number, weight: number, land = false, yaw = 0, height = 0) {
  if (q.replay !== null || q.prints.length >= 48) return
  const at = q.t - (q.begin ??= q.t)
  const last = q.prints.at(-1)
  if (at > 5 || (last && at - last.at < 0.084)) return
  const paper = onPaper572(x, z)
  const pan = Math.max(-0.691, Math.min(0.691, (x + 0.73) * 0.178))
  q.prints.push({ x, z, yaw, h: height, at, pan, weight: Math.min(1, Math.max(0.26, weight)), paper, land })
  if (paper) q.line = 'paperPace572'
  else if (q.line === 'quiet572') q.line = 'twoFloors572'
}
export function stopRed572(q: Rehearsal572) {
  if (q.replay !== null) return false
  q.move = false
  q.look = false
  q.length = Math.max(0.412, Math.min(5, q.t - (q.begin ?? q.t)))
  q.replay = q.t + 1.108
  return true
}
export function readFeet572(q: Rehearsal572, now: number, emit: (p: Print) => void) {
  if (q.replay === null) return false
  const playhead = now - q.replay
  while (q.read < q.prints.length && q.prints[q.read].at <= playhead) {
    emit(q.prints[q.read])
    q.read++
  }
  return playhead >= q.length + 0.533
}
export function meter572(q: Rehearsal572) {
  if (q.replay !== null) {
    if (q.t < q.replay) return '巻き戻し'
    return '上の放送室　　' + q.read + ' 歩'
  }
  if (q.begin === null) return '歩き出すと、五秒だけ録れる。　新聞のところまで。'
  const left = 5 - Math.floor((q.t - q.begin) * 5) / 5
  return '録音中　　' + q.prints.length + ' 歩　　あと ' + Math.max(0, left).toFixed(1) + ' 秒'
}

// The first print well outside the standing capsule gives a stable reverse
// angle. Aim down the travelled path; don't follow a player's final pivot.
export function watchFeet572(q: Pick<Rehearsal572, 'prints'>, x: number, z: number): [number, number, number] {
  for (const p of q.prints) {
    const dx = p.x - x,
      dz = p.z - z,
      dist = Math.hypot(dx, dz)
    if (dist >= 0.57) {
      const back = Math.min(1, 1.379 / dist)
      return [x + dx * back, 0.021 + p.h, z + dz * back]
    }
  }
  return Math.abs(x) + Math.abs(z - 1.4) < 0.8 ? [-1.89, 0.474, 2.881] : [0, 0.031, 1.4]
}
