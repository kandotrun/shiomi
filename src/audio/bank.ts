/**
 * Decoded stereo music is significantly larger than its download. Bound it
 * by decoded PCM, keep in-flight decodes shared, and let playing sources hold
 * their own references. Cinematic stems only live until their cut finishes.
 */
export type Decoded = Pick<AudioBuffer, 'length' | 'numberOfChannels'>
type Entry<T> = { pending: Promise<T | null>; bytes: number; done: boolean }
export class AudioBank<T extends Decoded = AudioBuffer> {
  private readonly entries = new Map<string, Entry<T>>()
  private volume = 0
  readonly budget: number
  readonly maxFiles: number
  constructor(budget = 64 * 1024 * 1024, maxFiles = 28) {
    this.budget = budget
    this.maxFiles = maxFiles
  }
  get bytes() {
    return this.volume
  }
  get size() {
    return this.entries.size
  }
  has(key: string) {
    return this.entries.has(key)
  }
  delete(key: string) {
    const old = this.entries.get(key)
    if (!old) return false
    this.volume -= old.bytes
    return this.entries.delete(key)
  }
  request(key: string, loader: () => Promise<T>): Promise<T | null> {
    const current = this.entries.get(key)
    if (current) {
      this.entries.delete(key)
      this.entries.set(key, current)
      return current.pending
    }
    const entry: Entry<T> = {
      done: false,
      bytes: 0,
      pending: Promise.resolve()
        .then(loader)
        .then((sample) => {
          // A cinema can end or an episode can be replaced during decode.
          if (this.entries.get(key) === entry) {
            entry.done = true
            entry.bytes = sample.length * sample.numberOfChannels * Float32Array.BYTES_PER_ELEMENT
            this.volume += entry.bytes
            this.trim()
          }
          return sample
        })
        .catch(() => {
          if (this.entries.get(key) === entry) this.delete(key)
          return null
        })
    }
    this.entries.set(key, entry)
    return entry.pending
  }
  private trim() {
    // Active WebAudio nodes are never stopped by cache eviction.
    for (const [id, row] of this.entries) {
      if (this.volume <= this.budget && this.entries.size <= this.maxFiles) return
      if (row.done) this.delete(id)
    }
  }
}
