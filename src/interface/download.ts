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
async function part(p: Part, signal: AbortSignal) {
  if (!/^save\/[0-9a-f]{64}\.part$/.test(p.path) || p.path !== 'save/' + p.sha + '.part') throw Error('catalog')
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(p.path, { signal, cache: i ? 'reload' : 'default' })
      if (!r.ok) throw Error('part')
      const b = await r.arrayBuffer()
      if (p.bytes !== b.byteLength || (await sha256(b)) !== p.sha) throw Error('mismatch')
      return new Blob([b])
    } catch (e) {
      if (i === 2 || signal.aborted) throw e
    }
  }
  throw Error('unreachable')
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
    const r = await fetch('./save/catalog.json', { cache: 'no-store' })
    if (!r.ok) throw Error('catalog')
    const c: Catalog = await r.json()
    const total = c.parts.reduce((n, p) => n + p.bytes, 0)
    if (!/^[a-zA-Z0-9._-]+$/.test(c.version) || c.parts.length < 1 || total <= 0 || total > 1024 ** 3) throw Error('size')
    let current = 0,
      taken = 0
    const files: Blob[] = []
    async function stream() {
      while (current < c.parts.length) {
        const i = current++
        const p = c.parts[i]!
        files[i] = await part(p, controller.signal)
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
