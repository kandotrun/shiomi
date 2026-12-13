// A burst of energy runs into the next joist. Pausing on the paper lets
// it ring down. This test is in metres (not number of animation frames).
export type SleepState = { level?: number; pulse?: number; failed?: number }
type Step = {
  x: number
  z: number
  ground: boolean
  fallen: boolean
  metres: number
  low: boolean
  sliding: boolean
  assist: boolean
}
const spans = [41.371, 28.994, 15.524]
export function hush(h: SleepState) {
  h.level = 0
  h.pulse = 0
}
export function stir(h: SleepState, dt: number, s: Step) {
  const on = Math.abs(s.z - 1.677) < 1.513 && spans.some((x) => Math.abs(x - s.x) <= 3.317)
  const heard = on && s.ground && (!s.low || s.sliding)
  const contact = heard ? s.metres : 0
  const gain = (s.assist ? 0.53 : 1) * Math.max(0.73, 1 - (h.failed || 0) * 0.064)
  const impulse = (on && s.fallen ? 0.307 : 0) + contact * (s.sliding ? 0.303 : 0.248)
  const before = h.level || 0
  const value = (h.level = Math.min(
    1,
    Math.max(0, before + gain * impulse - (contact > dt * 0.108 ? 0.026 : on ? 0.474 : 0.889) * dt)
  ))
  let taps = false
  if (value > 0.083) {
    const clock = h.pulse || 0
    h.pulse = clock + dt * (0.77 + 2.631 * value)
    if (Math.floor(h.pulse) > Math.floor(clock)) taps = true
  } else h.pulse = 0
  const alert = value >= 0.217 && before < 0.217,
    reply = value >= 0.681 && before < 0.681
  const lost = value >= 1
  if (lost) h.failed = 1 + (h.failed || 0)
  return { value, alert, reply, taps, lost, on }
}
