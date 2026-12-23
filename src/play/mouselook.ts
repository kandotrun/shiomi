// Pointer lock is asynchronous. A document can lose its activation while
// a movie is running, or release the mouse before a scene has even loaded.
// Never wait on permission to deliver motion within the canvas.
export const radiansPerPixel = 0.00251
export const limits = { low: 0.1, high: 3, step: 0.01 } as const
export function gain(raw: unknown) {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 1
  return Math.round(Math.min(limits.high, Math.max(limits.low, raw)) * 100) / 100
}
export function adjust(value: number, code: string) {
  if (code === 'Digit0' || code === 'Numpad0') return 1
  if (code === 'Comma' || code === 'NumpadSubtract') return gain(value - 0.05)
  if (code === 'Period' || code === 'NumpadAdd') return gain(value + 0.05)
  return undefined
}
export class MouseLook {
  private enabled = false
  private requesting = false
  private generation = 0
  private leaving = false
  private exitGeneration = 0
  private ownLock = false
  private readonly canvas: HTMLCanvasElement
  private readonly onEscape: () => void
  constructor(canvas: HTMLCanvasElement, onEscape: () => void) {
    this.canvas = canvas
    this.onEscape = onEscape
    document.addEventListener('pointerlockchange', () => this.change())
    document.addEventListener('pointerlockerror', () => {
      this.requesting = false
    })
  }
  get fixed() {
    return document.pointerLockElement === this.canvas
  }
  // Never re-capture just because the user moved back from another tab.
  start(gesture = false) {
    const already = this.enabled
    this.enabled = true
    this.canvas.classList.add('looking')
    if (already && !gesture) return
    this.acquire()
  }
  stop() {
    this.enabled = false
    this.canvas.classList.remove('looking')
    if (!this.fixed || this.leaving || !document.exitPointerLock) return
    this.leaving = true
    const ticket = ++this.exitGeneration
    try {
      const pending = document.exitPointerLock() as unknown as Promise<void> | undefined
      if (pending && typeof pending.then === 'function') {
        pending.then(undefined, () => {
          if (ticket === this.exitGeneration) this.leaving = false
        })
      }
    } catch {
      this.leaving = false
    }
  }
  private acquire() {
    if (
      this.fixed ||
      this.leaving ||
      this.requesting ||
      !this.enabled ||
      document.hidden ||
      !document.hasFocus() ||
      !this.canvas.requestPointerLock
    )
      return
    this.requesting = true
    // Older implementations return void. A settled Promise (rejected or resolved
    // without locking) can also be the only completion signal. A late settlement
    // must not cancel a newer attempt.
    const ticket = ++this.generation
    try {
      const pending = this.canvas.requestPointerLock() as unknown as Promise<void> | undefined
      if (pending && typeof pending.then === 'function') {
        const clear = () => {
          if (ticket === this.generation) this.requesting = false
        }
        pending.then(clear, clear)
      }
    } catch {
      this.requesting = false
    }
  }
  private change() {
    this.requesting = false
    if (this.fixed) {
      this.ownLock = true
      if (!this.enabled) this.stop()
      return
    }
    const user = this.ownLock && !this.leaving && this.enabled
    this.ownLock = false
    if (this.leaving) {
      this.leaving = false
      this.exitGeneration++
    }
    if (user) {
      this.stop()
      this.onEscape()
    } else if (this.enabled) this.acquire()
  }
  accepts(target: EventTarget | null) {
    return this.enabled && !this.leaving && (this.fixed || target === this.canvas) && document.hasFocus()
  }
}
