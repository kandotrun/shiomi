// Opt-in browser check. Set GAME_CHROME to test the actual recording browser.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import sharp from 'sharp'
import { frameReader } from '../tools/journey/viewport.ts'

const browser = await chromium.launch({ executablePath: process.env.GAME_CHROME || undefined })
try {
  for (const quick of [true, false]) {
    const page = await browser.newPage({ viewport: { width: 800, height: 600 }, deviceScaleFactor: 2 })
    const read = await frameReader(page, 1920, 1080, quick, 97)
    await page.setContent(`<style>
      html,body { margin:0; overflow:hidden; background:black }
      #stage { position:absolute; inset:0; background:#043 }
      footer { position:absolute; bottom:0; width:100%; height:28px; background:white }
    </style><main id="stage"><footer></footer></main>`)
    // Let the new document paint before sampling the compositor.
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    for (let i = 0; i < 4; i++) {
      const jpeg = Buffer.from(await read(), 'base64')
      const { data, info } = await sharp(jpeg).greyscale().raw().toBuffer({ resolveWithObject: true })
      assert.deepEqual([info.width, info.height], [1920, 1080])
      assert.ok(
        data.subarray(-1920 * 8).every((v) => v > 245),
        'Lost the bottom of the stage'
      )
    }
    await page.evaluate(() => (document.getElementById('stage').style.bottom = '87px'))
    await assert.rejects(read, /stage 1920x993/)
    await page.evaluate(() => (document.getElementById('stage').style.bottom = ''))
    await page.setViewportSize({ width: 1920, height: 993 })
    await assert.rejects(read, /got 1920x993/)
    await page.close()
  }
  console.log('Full-height frames, fast and standard JPEG, and a shrunken stage verified')
} finally {
  await browser.close()
}
