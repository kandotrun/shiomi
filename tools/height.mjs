// Convert the displacement measurements from the same CC0 captures as
// tools/materials.mjs into single-channel, centred height maps. Use luminance
// directly, preserving a little headroom for coherent shallow erosion.
import { unzipSync } from 'fflate'
import sharp from 'sharp'
import fs from 'node:fs'
fs.mkdirSync('assets/relief', { recursive: true })
for (const { index: i, name } of JSON.parse(fs.readFileSync('art/sources.json'))) {
  const [h] = Object.values(
    unzipSync(fs.readFileSync('.work/cc/' + name + '_1K-JPG.zip'), { filter: (f) => /_Displacement.jpg$/.test(f.name) })
  )
  if (!h) throw Error(name + ' displacement missing')
  const raw = await sharp(h).resize(512, 512, { kernel: 'lanczos3' }).greyscale().raw().toBuffer()
  let mean = 0,
    std = 0
  for (const n of raw) mean += n
  mean /= raw.length
  for (const n of raw) std += (n - mean) ** 2
  const scale = 41 / Math.max(3, Math.sqrt(std / raw.length))
  for (let j = 0; j < raw.length; j++) raw[j] = Math.round(128 + 125 * Math.tanh(((raw[j] - mean) * scale) / 125))
  await sharp(raw, { raw: { width: 512, height: 512, channels: 1 } })
    .webp({ quality: 93, effort: 4 })
    .toFile('assets/relief/' + i + '.webp')
}
