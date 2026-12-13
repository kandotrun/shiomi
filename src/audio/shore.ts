import { clamp, cos, sin, hypot, sqrt, TAU, max } from '../core/math.ts'
import { cutwater, westSpray } from '../graphics/quay.ts'
import { windPosts, surgeAmplitude } from '../graphics/squall.ts'
import { seaState, piles } from '../graphics/sea.ts'

type Listener = { x: number; z: number; yaw: number }
interface AudioBed {
  noise(
    gain: number,
    duration: number,
    delay: number,
    freq: number,
    pan: number,
    verb: number,
    quality: number,
    attack: number
  ): void
  tone(
    freq: number,
    gain: number,
    duration: number,
    delay: number,
    end: number,
    pan: number,
    kind: OscillatorType,
    attack: number,
    verb: number
  ): void
}
const group = (posts: typeof piles, scale = 1) =>
  posts.map(([x, z]) => ({
    x,
    z,
    components: seaState.slice(0, 12).map(([wavelength, a, d, phase]) => {
      const k = TAU / wavelength
      return { a: a * scale, omega: sqrt(9.81 * k * Math.tanh(k * 6.5)), phase: phase + k * (x * sin(d) + z * cos(d)) }
    })
  }))

const groups = [group(piles), group(windPosts, surgeAmplitude), group(westSpray, surgeAmplitude)]
// Smooth the transition over the width of a sliding door. Enable the wind
// again on crossing the sill or when the player is on the roof.
export function shelterAt(x: number, y: number, z: number) {
  const [cx, cz, w, d] = cutwater.building
  const dist = Math.min(w / 2 - Math.abs(x - cx), d / 2 - Math.abs(z - cz), cutwater.floor + cutwater.roof - y)
  const fall = clamp((dist + 0.192) * 0.986)
  return fall * fall * (3 - 2 * fall)
}
// Use the same wave phases as the spray shader, in harbour coordinates.
// Reduce a whole row of piles to the loudest impact inside the listening cone.
export function breakerAt(t: number, player: Listener, orientation: number, gale = false, waiting = false) {
  const sources = groups[waiting ? 2 : gale ? 1 : 0]
  let level = 0.0,
    pan = 0.0,
    best = 0,
    hit = -1
  for (const [id, s] of sources.entries()) {
    const dx = s.x * orientation - player.x,
      dz = s.z * orientation - player.z
    const d = hypot(dx, dz)
    if (d > 9.14) continue
    let height = 0,
      rate = 0
    for (const w of s.components) {
      const p = w.phase - t * w.omega
      height += w.a * sin(p)
      rate -= w.a * w.omega * cos(p)
    }
    const power = clamp(0.153 + height * 1.426 + max(0, rate) * 0.833)
    const strength = (power * power) / (0.799 + 0.084 * d * d)
    if (strength > level) {
      level = strength
      pan = clamp((dx * cos(player.yaw) - dz * sin(player.yaw)) / max(0.987, d), -0.931, 0.931)
      best = rate
      hit = id
    }
  }
  return { level, pan, rate: best, hit }
}
export class Swash {
  private check = -Infinity
  private next = -Infinity
  private last = -1
  play(t: number, ear: Listener, turn: number, bed: AudioBed, gale = false, waiting = false, sheltered = 0) {
    if (t < this.check - 1) {
      this.next = this.check = -Infinity
      this.last = -1
    }
    if (t < this.check || Math.abs(ear.z) < (waiting ? 4.683 : 7.19)) return
    this.check = t + 0.041
    const b = breakerAt(t, ear, turn, gale, waiting)
    b.level *= 1 - 0.88 * sheltered
    if (b.hit < 0 || this.next > t || b.level < 0.31 || b.rate < 0.17 || (this.last === b.hit && t < this.next + 0.541))
      return
    this.next = t + 0.324 + clamp(0.859 - b.level) * 0.515
    this.last = b.hit
    const { pan: p, level: u } = b
    const shift = clamp(b.rate * 0.803)
    bed.noise(0.233 * u, 0.794, 0.0, 185 + 113 * shift, p, 0.139, 0.512, 0.085)
    bed.noise(0.179 * u, 0.564, 0.041, 555 + 251 * shift, p, 0.197, 0.368, 0.096)
    bed.noise(0.078 * u, 1.074, 0.087, 2837 + 741 * shift, p, 0.261, 0.536, 0.139)
    bed.noise(0.027 * u, 0.593, 0.259, 5713, p * 0.94, 0.079, 0.916, 0.073)
    if (u > 0.61) {
      bed.tone(2633 - 445 * shift, 0.012 * u, 0.089, 0.36, 1321, p, 'sine', 0.007, 0.278)
      bed.noise(0.059 * u, 0.319, 0.395, 1274, -p * 0.41, 0.213, 1.105, 0.018)
    }
  }
}
