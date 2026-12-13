// Optional real browser regression. Uses the game's own MP3s in an
// OfflineAudioContext. No open ports, microphones or uploads.
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { build } from 'esbuild'
import { chromium } from 'playwright'
const src = (
  await build({ entryPoints: ['src/audio/mix.js'], bundle: true, write: false, globalName: 'Tide', format: 'iife' })
).outputFiles[0].text
const base64 = (k) => readFileSync('assets/sounds/lines/' + k + '.mp3').toString('base64')
const browser = await chromium.launch({ args: ['--no-sandbox'] })
try {
  const page = await browser.newPage()
  await page.addScriptTag({ content: src })
  const out = await page.evaluate(
    async (files) => {
      async function mix(which, muted) {
        const a = new Tide.Sound(),
          ctx = (a.ctx = new OfflineAudioContext(2, 44100 * 6, 44100))
        a.voice = ctx.destination
        a.getFile = async (id) => {
          const key = id.split('/').pop()
          if (key === muted) return ctx.createBuffer(1, 44100 * 6, 44100)
          return ctx.decodeAudioData(Uint8Array.from(atob(files[key]), (x) => x.charCodeAt(0)).buffer)
        }
        await a.monitorDeck(which)
        const out = await ctx.startRendering()
        return out.getChannelData(0)
      }
      const rms = (a) => Math.sqrt(a.reduce((x, y) => x + y * y, 0) / a.length)
      const full = [2, 7, 0, 3],
        match = [2, 7, 1, 3],
        near = [2, 6, 1, 3]
      const [common, removed, one, child, actual] = await Promise.all([
        mix(full, 'wetCheeks03'),
        mix(match, 'wetCheeks03'),
        mix(near, 'wetCheeks03'),
        mix(match, 'psaAfter'),
        mix(match)
      ])
      return {
        common: rms(common),
        removed: rms(removed),
        one: rms(one),
        child: rms(child),
        actual: rms(actual),
        residue: rms(child.map((x, i) => actual[i] - x))
      }
    },
    { psaAfter: base64('psaAfter'), wetCheeks03: base64('wetCheeks03') }
  )
  console.log(out)
  assert(out.common > 0.01 && out.child > 0.01)
  assert(out.one > 1e-5 && out.one < out.common * 0.11)
  assert(out.removed === 0 && out.residue === 0)
} finally {
  await browser.close()
}
