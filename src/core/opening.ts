export type OpeningPack = {
  file: string
  integrity: string
  entries: [key: string, size: number][]
}
type Chunk = { get: Promise<Blob | null>; start: number; end: number }
type Target = typeof globalThis & { __shiomiSheets?: Map<string, Chunk> }
type Load = (key: string, opts: RequestInit) => Promise<Response>
type Wait = (ms: number) => Promise<void>
const delay: Wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
export function openPictures(groups: OpeningPack[], get: Load = fetch, host: Target = globalThis, wait: Wait = delay) {
  const bank = new Map<string, Chunk>()
  host.__shiomiSheets = bank
  for (const { file, integrity, entries } of groups) {
    let end = 0
    const request = (async () => {
      // Never make a slow or dropped aggregate response block the regular
      // image path. On abort keep the original files as a working fallback.
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 12000)
      try {
        // A new index can reach an edge slightly ahead of its textures. One
        // shared retry per bundle avoids a fanout into hundreds of requests.
        for (const retry of [false, true]) {
          if (controller.signal.aborted) break
          if (retry) await wait(530)
          try {
            const res = await get(file, {
              signal: controller.signal,
              integrity,
              cache: retry ? 'reload' : 'force-cache',
              credentials: 'omit'
            })
            if (!res.ok) continue
            const data = await res.blob()
            if (data.size && data.size === end) return data
          } catch {
            if (controller.signal.aborted) break
          }
        }
        return null
      } finally {
        clearTimeout(timeout)
      }
    })()
    for (const [key, size] of entries) {
      const start = end
      end += size
      bank.set(key, { start, end, get: request })
    }
  }
}
export async function piece(key: string, host: Target = globalThis) {
  const chunk = host.__shiomiSheets?.get(key)
  if (!chunk) return
  const data = await chunk.get
  if (data) return data.slice(chunk.start, chunk.end, 'image/webp')
}
export async function originalPicture(key: string, src: () => string, make = () => new Image(), wait: Wait = delay) {
  const bytes = await piece(key)
  function from(path: string) {
    return new Promise<HTMLImageElement>((resolve, reject) => {
      const i = make()
      i.onload = () => resolve(i)
      i.onerror = () => reject(Error('画像を読み込めません　' + key))
      i.src = path
    })
  }
  if (bytes) {
    const url = URL.createObjectURL(bytes)
    try {
      return await from(url)
    } catch {
      /* decoders can still retry the source */
    } finally {
      URL.revokeObjectURL(url)
    }
  }
  const path = src()
  // Embedded artwork is already here, so retrying its decoder is pointless.
  if (!path.startsWith('./assets/')) return from(path)
  for (const ms of [0, 710, 2100, 4700]) {
    if (ms) await wait(ms)
    try {
      return await from(ms ? path + '?retry=' + ms : path)
    } catch (error) {
      if (ms === 4700) throw error
    }
  }
  throw Error('画像を読み込めません　' + key)
}
