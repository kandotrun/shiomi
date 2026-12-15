import type { Page } from 'playwright'

// Keep the emulation and capture commands on the same CDP session. A full-size
// clip can still restore the host window's content height after the first shot.
export async function frameReader(page: Page, width: number, height: number, quick: boolean, quality: number) {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    screenWidth: width,
    screenHeight: height,
    deviceScaleFactor: 1,
    mobile: false
  })
  return async () => {
    const shot = await cdp.send('Page.captureScreenshot', {
      format: 'jpeg',
      quality,
      fromSurface: true,
      captureBeyondViewport: false,
      optimizeForSpeed: quick
    })
    // ffmpeg scales the JPEG to the delivery size. Check the actual play area
    // before handing off each frame so a resized stage cannot pass unnoticed.
    const [w, h, x, y, sw, sh, scale] = await page.evaluate(() => {
      const stage = document.getElementById('stage')!.getBoundingClientRect()
      return [innerWidth, innerHeight, stage.x, stage.y, stage.width, stage.height, devicePixelRatio]
    })
    if (w !== width || h !== height || x !== 0 || y !== 0 || sw !== width || sh !== height || scale !== 1)
      throw Error(`Expected ${width}x${height} at 1x, got ${w}x${h} at ${scale}x with stage ${sw}x${sh} at ${x},${y}`)
    return shot.data
  }
}
