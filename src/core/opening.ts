export type OpeningPack = {
  file: string
  integrity: string
  entries: [key: string, size: number][]
}
type Chunk = { get: Promise<Blob | null>; start: number; end: number }
type Target = typeof globalThis & { __shiomiSheets?: Map<string, Chunk> }
type Load = (key: string, opts: RequestInit) => Promise<Response>
export function openPictures(groups: OpeningPack[], get: Load = fetch, host: Target = globalThis) {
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
        const res = await get(file, { signal: controller.signal, integrity, cache: 'force-cache', credentials: 'omit' })
        if (!res.ok) return null
        const data = await res.blob()
        if (!data.size || data.size !== end) return null
        return data
      } catch {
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
export async function originalPicture(key: string, src: () => string, make = () => new Image()) {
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
  return from(src())
}
