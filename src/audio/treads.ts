import type { Footing } from '../place/stage.ts'

// treads.mp3 is a mono sound sheet. Each row is four left/right pairs.
// The heel starts ~15ms into each half-second cell. Leave the quiet tail
// on every take to accommodate decoder priming and small pitch changes.
export const cell = 0.5
export const pairs = 4
export const floors = ['sole', 'steel', 'oak', 'mat', 'tide', 'child', 'deck'] as const
export type Row = (typeof floors)[number]
export type Contact = {
  offset: number
  rate: number
  gain: number
  pan: number
  verb: number
}
const levels: Record<Row, number> = {
  sole: 0.696,
  steel: 0.89,
  oak: 0.604,
  mat: 0.476,
  tide: 0.68,
  child: 0.464,
  deck: 0.76
}
const room: Record<Row, number> = {
  sole: 0.365,
  steel: 0.49,
  oak: 0.261,
  mat: 0.203,
  tide: 0.32,
  child: 0.244,
  deck: 0.185
}

export function floorSound(floor: Footing, child: boolean, flooded: boolean, inPort: boolean): Row {
  if (floor === 'wet' || flooded) return inPort ? 'deck' : 'tide'
  if (child) return 'child'
  if (inPort && (floor === 'rim' || floor === 'wood')) return 'deck'
  if (floor === 'rim') return 'steel'
  if (floor === 'wood') return 'oak'
  if (floor === 'vinyl') return 'mat'
  return 'sole'
}

// Keep gait audio independent from the motion solver, camera, puzzle tap
// counter and pursuit logic. Cover more ground per footfall at higher speed.
export class Shoes {
  private since = 1
  private fraction = 0.61
  private idle = 1
  private left = false
  private seed = 48913
  private last = [-1, -1]
  private unit() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0
    return this.seed / 4294967296
  }
  private strike(floor: Row, amount: number, rate: number, landing = false): Contact {
    const side = Number(this.left)
    this.left = !this.left
    const pair = (this.last[side] + 1 + Math.floor(this.unit() * (pairs - 1))) % pairs
    this.last[side] = pair
    this.since = 0
    const swing = (side ? 1 : -1) * (0.065 + this.unit() * 0.052)
    return {
      offset: cell * (floors.indexOf(floor) * 2 * pairs + 2 * pair + side),
      gain: levels[floor] * amount * (0.94 + 0.112 * this.unit()),
      pan: landing ? swing * 0.28 : swing,
      rate: rate * (0.966 + 0.069 * this.unit()),
      verb: room[floor]
    }
  }
  land(floor: Row, impact: number) {
    this.fraction = 0
    this.idle = 0
    return this.strike(floor, Math.min(1.33, 0.672 + impact * 0.74), 0.921, true)
  }
  walk(dt: number, travel: number, floor: Row, child: boolean, duck: boolean): Contact | null {
    // No backlog while airborne, reading or standing against a wall.
    if (!(dt > 0 && Number.isFinite(dt))) return null
    this.since += dt
    if (!(travel > 0 && Number.isFinite(travel))) {
      this.idle += dt
      if (this.idle > 0.316) this.fraction = 0.61
      return null
    }
    this.idle = 0
    const speed = Math.min(travel / dt, 7.2)
    const length = child ? 0.496 : duck ? 0.685 : Math.min(1.68, 0.556 + 0.181 * speed)
    this.fraction += travel / length
    if (this.fraction < 1 || this.since < 0.218) return null
    this.fraction %= 1
    const fast = Math.min(1, Math.max(0, (speed - 1.75) * 0.281))
    return this.strike(floor, duck ? 0.224 : child ? 0.571 : 0.496 + fast * 0.116, 0.982 + fast * 0.086)
  }
}
