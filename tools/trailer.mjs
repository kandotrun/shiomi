import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'

// Generate streaming segments from the full HD download at build time.
// Some static hosts ignore Range, so HLS needs separate files for seeking.
export function trailerFiles(root) {
  const read = (name) => readFileSync(join(root, 'trailer', name))
  const film = read('shiomi.mp4')
  const files = new Map([['shiomi.mp4', film]])
  for (const name of ['index.html', 'play.js', 'poster.jpg', 'compact.mp4', 'ja.vtt', 'en.vtt']) files.set(name, read(name))

  // A built tree already has a regular, segment-per-file VOD playlist.
  const index = read('index.m3u8').toString('utf8')
  const ranged = index.includes('#EXT-X-BYTERANGE:')
  let offset = 0, part = 0
  const slice = (name, size, start) => {
    assert.equal(Number(start), offset, 'gap in trailer')
    const end = offset + Number(size)
    assert(end > offset && end <= film.length, 'bad trailer fragment')
    files.set(name, film.subarray(offset, end))
    offset = end
    return name
  }
  if (ranged) {
    const playlist = index
      .replace(/^#EXT-X-MAP:URI="shiomi\.mp4",BYTERANGE="(\d+)@(\d+)"$/m, (_, size, start) =>
        '#EXT-X-MAP:URI="' + slice('init.mp4', size, start) + '"')
      .replace(/^#EXT-X-BYTERANGE:(\d+)@(\d+)\nshiomi\.mp4$/gm, (_, size, start) =>
        slice('part-' + part++ + '.m4s', size, start))
    assert.equal(offset, film.length, 'incomplete trailer index')
    assert(files.has('init.mp4') && part && !playlist.includes('BYTERANGE'))
    files.set('index.m3u8', Buffer.from(playlist))
  } else {
    files.set('index.m3u8', Buffer.from(index))
    files.set('init.mp4', read('init.mp4'))
    for (const name of index.match(/^part-\d+\.m4s$/gm) ?? []) files.set(name, read(name))
  }
  return files
}
