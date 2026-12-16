// This tiny guard is in the HTML, before any external scripts. It must be
// independent of the deployment hash: the first script itself can be missing
// on a cold edge. Do not reload a player's tab or replay code already run.
const retrying = new WeakSet<Element>()
const delays = [640, 1950, 4900, 9600]
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
type Entry = HTMLScriptElement | HTMLLinkElement

function replaceFailure(node: Entry, address: URL, i: number) {
  // Only failed *resource* loads arrive here. A JS exception has window as
  // the event target and must never result in a second game being created.
  const candidate = node instanceof HTMLScriptElement ? document.createElement('script') : document.createElement('link')
  retrying.add(candidate)
  address.searchParams.set('retry', String(i + 1))
  return new Promise<boolean>((resolve) => {
    candidate.onload = () => resolve(true)
    candidate.onerror = () => {
      candidate.remove()
      resolve(false)
    }
    if (candidate instanceof HTMLScriptElement) candidate.src = address.href
    else {
      candidate.rel = 'stylesheet'
      candidate.href = address.href
    }
    document.head.appendChild(candidate)
  })
}

async function reconnect(node: Entry, url: URL) {
  for (const [i, ms] of delays.entries()) {
    await wait(ms)
    if (!node.isConnected) return
    if (await replaceFailure(node, url, i)) return
  }
  const loading = document.getElementById('loading')
  const stylesheet = node instanceof HTMLLinkElement
  if (document.getElementById('redial') || (!stylesheet && (!loading || loading.hidden || loading.className))) return
  // A permanently missing style sheet leaves the game menu invisible or
  // unpositioned even when the renderer booted. Keep this recovery control
  // usable without any of our regular CSS or fonts.
  const panel = stylesheet ? document.createElement('section') : loading!
  if (stylesheet) {
    panel.style.cssText =
      'position:fixed;inset:0;z-index:1000;background:#080f10;color:#efe7d7;display:grid;place-content:center;gap:20px;text-align:center'
    document.body.appendChild(panel)
  }
  if (stylesheet) panel.id = 'redial'
  const heading = document.createElement('h2')
  heading.textContent = '回線が途切れました'
  const button = document.createElement('button')
  button.textContent = 'もう一度読み込む'
  button.className = 'solid'
  button.onclick = () => location.reload()
  panel.setAttribute('role', 'alert')
  panel.className = 'error'
  panel.replaceChildren(heading, button)
}

function missed(event: Event) {
  const node = event.target
  if (!(node instanceof HTMLScriptElement || node instanceof HTMLLinkElement) || retrying.has(node)) return
  const url = new URL(node instanceof HTMLScriptElement ? node.src : node.href, location.href)
  const base = new URL('./', location.href).pathname
  const rel = url.pathname.startsWith(base) ? url.pathname.slice(base.length) : ''
  if (
    url.origin !== location.origin ||
    !/^(?:bin\/(?:connect|line)\.[0-9a-f]{14}\.js|ui\/pc\/line\.[0-9a-f]{14}\.css)$/.test(rel)
  )
    return
  retrying.add(node)
  void reconnect(node, url)
}
window.addEventListener('error', missed, true)
