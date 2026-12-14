import { smooth, clamp, cos, sin, mix, type V3 } from '../core/math.ts'

// The first lift binds the left runner. Take the weight off the worn
// tooth and let Saeko reset it. There is no input deadline or fail state.
export type Phase61 = 'reach' | 'first' | 'caught' | 'loose' | 'again' | 'rising' | 'released' | 'open'
export type Lift61 = {
  phase: Phase61
  time: number
  age: number
  height: number
  speed: number
  assist: boolean
  snag: number
  nod: number
}
export type Cue61 = 'grab' | 'rattle' | 'snag61' | 'slack' | 'nod61' | 'clack' | 'ratchet' | 'stop'
export const newLift61 = (assist: boolean, snag: number, nod: number): Lift61 => ({
  phase: 'reach',
  time: 0,
  age: 0,
  height: 0,
  speed: 0,
  assist,
  snag,
  nod
})
export const catch61 = 0.371
export const payOut = 0.322
export const letGo = 0.818
function enter(q: Lift61, phase: Phase61) {
  q.phase = phase
  q.age = 0
  q.speed = 0
}
export function wind61(q: Lift61, seconds: number, press: boolean) {
  const sound: Cue61[] = []
  // Limit both rise per substep and hitch recovery. A hidden tab cannot
  // lift an unattended door all the way in one callback.
  let remain = clamp(seconds, 0, 0.536)
  while (remain > 1e-7) {
    const dt = Math.min(remain, 1 / 180)
    remain -= dt
    q.age += dt
    q.time += dt
    switch (q.phase) {
      case 'reach':
        if (q.age >= 0.751) {
          sound.push('grab')
          enter(q, 'first')
        }
        break
      case 'first':
      case 'rising': {
        const second = q.phase === 'rising'
        const drive = q.assist || press
        const h = q.height,
          bound = second ? letGo : catch61
        const rising = (second ? 0.196 : 0.146) * (1 + 0.043 * cos(h * 138))
        q.speed = mix(q.speed, drive ? rising : 0, 1 - Math.exp(-dt * (drive ? 8.536 : 17.462)))
        q.height = Math.min(bound, h + dt * q.speed)
        if (Math.floor(h * 23) < Math.floor(q.height * 23)) sound.push(second ? 'ratchet' : 'rattle')
        if (q.height >= bound) {
          if (second) {
            enter(q, 'released')
            sound.push('clack')
          } else {
            enter(q, 'caught')
            sound.push('snag61')
          }
        }
        break
      }
      case 'caught':
        q.height = catch61 - 0.0038 * Math.exp(-9 * q.age) * sin(33 * q.age)
        if (q.age >= q.snag + 0.155 && (!press || q.assist)) {
          enter(q, 'loose')
          sound.push('slack')
        }
        break
      case 'loose':
        q.height = mix(catch61, payOut, smooth(0, 0.422, q.age)) + 0.0022 * sin(43 * q.age) * smooth(0.496, 0.307, q.age)
        if (q.age > 0.574) {
          enter(q, 'again')
          sound.push('nod61')
        }
        break
      case 'again':
        if (q.age >= q.nod - 0.249) enter(q, 'rising')
        break
      case 'released':
        q.height = mix(letGo, 1, smooth(-0.146, 0.749, q.age))
        if (q.age >= 0.749) {
          enter(q, 'open')
          sound.push('stop')
        }
        break
      case 'open':
        break
    }
  }
  return sound
}
// E is a one-shot alternative to holding W. The partner starts counting
// before the second pull is armed; accept a tap during her cue as well.
export function help61(q: Lift61) {
  q.assist = true
}
export function caption61(q: Lift61, held: boolean) {
  if (q.assist) return ''
  if (q.phase === 'caught' && q.age > 1.075 && held) return 'Ｗ を離して、戸をゆるめる'
  if (q.phase === 'again' && q.age > q.nod * 0.51) return 'もう一度、Ｗ を押し続ける　　Ｅ で自動'
  if ((q.phase === 'first' || q.phase === 'rising') && !held && q.speed < 0.024 && q.age > 0.119) {
    return q.age > 9 ? 'Ｗ を押し続ける　　Ｅ で自動' : 'Ｗ を押し続けて、二人で上げる'
  }
  return ''
}
export function lifting61(q: Lift61, steady = false) {
  const h = q.height
  const rise = smooth(0.039, 0.612, h)
  const crouch = smooth(-0.186, 0.751, q.time)
  const twist = steady ? 0 : smooth(0.173, 0.338, h) * smooth(0.476, 0.38, h)
  const release = q.phase === 'open' ? 1 : q.phase === 'released' ? smooth(0.037, 0.568, q.age) : 0
  const rock = steady ? 0 : Math.min(1, Math.abs(q.speed) * 7) * sin(143 * h) * 0.0034
  const reach = crouch * (1 - release)
  const y = 0.146 + h * 2.307
  const eye: V3 = [
    0.549 - 0.254 * twist + 0.069 * rise,
    0.642 + (1 - crouch) * 0.623 + rise * 0.966 + rock,
    8.848 + 0.055 * twist + 0.153 * release + (1 - crouch) * 0.168
  ]
  const point: V3 = [0.497 - 0.627 * twist, mix(y + 0.035, 1.882, release), 8.193 - 0.45 * release]
  const fov = 69 + 2.315 * twist
  return { eye, point, fov, roll: steady ? 0 : 0.014 * sin(q.time * 0.721) - 0.064 * twist + rock, reach, release }
}
