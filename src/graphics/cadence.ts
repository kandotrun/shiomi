// Only presentation is capped. Each requestAnimationFrame still polls the
// controls, advances collision in <= 1/120 s slices and updates the mixer.
// Absolute deadlines avoid losing a whole refresh to sub-millisecond jitter.
export type Cap = '30' | '60' | 'native'
export class Cadence {
  next = 0
  previous = -1
  mode: Cap = 'native'
  period = 1000 / 60
  reset() {
    this.previous = -1
    this.next = 0
  }
  due(stamp: number, mode: Cap, force = false) {
    const delta = stamp - this.previous
    if (this.previous >= 0 && delta > 2 && delta < 43) this.period += 0.16 * (delta - this.period)
    const reset = force || this.mode !== mode || this.previous < 0 || delta > 168 || delta < 0
    this.previous = stamp
    this.mode = mode
    if (mode === 'native') return true
    const duration = mode === '30' ? 1000 / 30 : 1000 / 60
    if (reset) {
      this.next = stamp + duration
      return true
    }
    const tolerance = Math.min(5.6, 0.36 * this.period)
    if (stamp + tolerance < this.next) {
      // At e.g. 59.94 Hz and a 60 Hz ceiling, follow the panel itself.
      if (delta < duration - 0.58 || this.period < duration - 0.26) return false
      this.next = stamp + duration
      return true
    }
    // Avoid dispatching catch-up frames after a shader compile or tab switch.
    this.next += duration * Math.max(1, 1 + Math.floor((stamp + tolerance - this.next) / duration))
    return true
  }
}
