type Part = { path: string; bytes: number; sha: string }
type Catalog = { version: string; parts: Part[] }
let saving = false
const display = (text: string) => {
  const label = document.getElementById('saveGameStatus')
  if (label) label.textContent = text
}
const mb = (n: number) => (n / 1e6).toFixed(1)
const sha256 = async (b: ArrayBuffer) =>
  Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', b)), (c) => c.toString(16).padStart(2, '0')).join('')
// During a rollout a new catalog can arrive before the last ZIP part on
// this edge. Keep prior chunks, wait for propagation and verify each retry.
// Never assemble pieces from two different catalogs.
const backoff = [0, 640, 2200, 5500, 10800, 18200] as const
const pause = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason)
      return
    }
    const onAbort = () => {
      clearTimeout(timer)
      reject(signal!.reason)
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    signal?.addEventListener('abort', onAbort, { once: true })
  })
async function transfer<T>(
  path: string,
  signal: AbortSignal,
  decode: (r: Response) => Promise<T>,
  wait: (ms: number, signal: AbortSignal) => Promise<void> = pause
) {
  let last: unknown
  for (const [i, delay] of backoff.entries()) {
    if (i) {
      signal.throwIfAborted()
      display('もう一度つないでいます。')
      await wait(delay, signal)
    }
    signal.throwIfAborted()
    const request = new AbortController()
    const interrupt = () => request.abort()
    const timer = setTimeout(interrupt, 45000)
    signal.addEventListener('abort', interrupt, { once: true })
    try {
      const cache = path.endsWith('.json') ? 'no-store' : i ? 'reload' : 'default'
      const res = await fetch(path, { signal: request.signal, cache })
      if (!res.ok) {
        void res.body?.cancel().catch(() => {})
        throw Error('status ' + res.status)
      }
      return await decode(res)
    } catch (e) {
      last = e
    } finally {
      signal.removeEventListener('abort', interrupt)
      clearTimeout(timer)
    }
  }
  throw last
}
function checkPart(p: Part) {
  if (
    !Number.isSafeInteger(p.bytes) ||
    p.bytes <= 0 ||
    p.bytes > 25 * 1024 ** 2 ||
    !/^[0-9a-f]{64}$/.test(p.sha) ||
    p.path !== 'save/' + p.sha + '.part'
  )
    throw Error('catalog')
}
export function downloadPart(
  p: Part,
  signal: AbortSignal,
  wait: (ms: number, signal: AbortSignal) => Promise<void> = pause
) {
  checkPart(p)
  return transfer(
    p.path,
    signal,
    async (r) => {
      const b = await r.arrayBuffer()
      if (p.bytes !== b.byteLength || (await sha256(b)) !== p.sha) throw Error('mismatch')
      return new Blob([b])
    },
    wait
  )
}
export async function download(button?: HTMLButtonElement) {
  if (saving) {
    display('保存の準備中です。')
    return
  }
  const controller = new AbortController()
  saving = true
  if (button) button.disabled = true
  display('保存に必要な容量を確認しています。')
  try {
    const c = await transfer<Catalog>('./save/catalog.json', controller.signal, (r) => r.json())
    if (!Array.isArray(c.parts) || c.parts.length > 2048 || typeof c.version !== 'string') throw Error('catalog')
    c.parts.forEach(checkPart)
    const total = c.parts.reduce((n, p) => n + p.bytes, 0)
    if (!/^[a-zA-Z0-9._-]+$/.test(c.version) || c.parts.length < 1 || total <= 0 || total > 1024 ** 3) throw Error('size')
    let current = 0,
      taken = 0
    const files: Blob[] = []
    async function stream() {
      while (current < c.parts.length) {
        const i = current++
        const p = c.parts[i]!
        files[i] = await downloadPart(p, controller.signal)
        taken += p.bytes
        display('保存版を読み込んでいます　' + mb(taken) + ' / ' + mb(total) + ' MB')
      }
    }
    await Promise.all([stream(), stream(), stream()])
    const file = URL.createObjectURL(new Blob(files, { type: 'application/zip' }))
    const a = document.createElement('a')
    a.href = file
    a.download = 'shiomi-' + c.version + '.zip'
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(file), 90000)
    display('ZIPを解凍して、中の index.html を開いてください。')
  } catch (e) {
    controller.abort()
    display('保存版を取得できませんでした。通信を確認して、もう一度お試しください。')
  } finally {
    saving = false
    if (button) button.disabled = false
  }
}
