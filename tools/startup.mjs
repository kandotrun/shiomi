// Cold, empty-profile browser. Retain separate samples. Print allocations
// are counted by observing texture creation, not by querying process RSS.
import { mac } from './mac.mjs'
import { strict as assert } from 'node:assert'
const { base, browser } = await mac(46791, 46892)
try {
  const runs = []
  for (let repeat = 0; repeat < Number(process.env.REPEAT || 5); repeat++) {
    const p = await browser.newPage({ viewport: { width: 1920, height: 1080 }, locale: 'ja-JP' })
    p.on('pageerror', (e) => console.log('error', e.message))
    await p.addInitScript(() => {
      window.footprints = []
      performance.setResourceTimingBufferSize(2500)
      const original = WebGL2RenderingContext.prototype.texStorage3D
      WebGL2RenderingContext.prototype.texStorage3D = function (t, levels, format, w, h, layers) {
        if (format === this.RGBA8 && layers !== 24) window.footprints.push({ w, h, layers, levels })
        return original.apply(this, arguments)
      }
    })
    await p.goto(base, { waitUntil: 'domcontentloaded' })
    await p.waitForFunction(() => window.game?.lens.ready, null, { timeout: 90000 })
    const sample = await p.evaluate(() => {
      const readyMs = Math.round(performance.now())
      const gl = window.game.lens.renderer.gl
      const requests = performance.getEntriesByType('resource').filter((e) => e.name.includes('/assets/prints/'))
      let bytes = 0
      for (let { w, h, layers, levels } of window.footprints) {
        for (let i = 0; i < levels; i++) {
          bytes += 4 * w * h * layers
          w = Math.max(1, w >> 1)
          h = Math.max(1, h >> 1)
        }
      }
      return {
        readyMs,
        error: gl.getError(),
        urls: new Set(requests.map((x) => x.name)).size,
        requests: requests.length,
        wire: requests.reduce((s, x) => s + x.encodedBodySize, 0),
        layers: window.footprints.map((x) => x.layers),
        printKiB: Math.round(bytes / 1024)
      }
    })
    assert.equal(sample.error, 0)
    runs.push(sample)
    await p.close()
  }
  console.log(
    JSON.stringify({ runs, median: runs.map((x) => x.readyMs).sort((a, b) => a - b)[Math.floor(runs.length * 0.5)] })
  )
} finally {
  await browser.close()
}
