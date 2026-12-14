// Write the picture in independent reels. Only a closed, verified reel is
// published. Recover a stopped shoot by setting FIRST to the next frame and
// playing the same inputs from the title screen with readback disabled.
import fs from 'node:fs'
import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { createHash } from 'node:crypto'

// System RAM is only a rough hint, particularly on shared-memory GPUs.
export function captureDetail(preference, bytes) {
  const quality = preference ?? (bytes <= 16 * 2 ** 30 ? 'normal' : 'ultra')
  if (!['low', 'normal', 'high', 'ultra'].includes(quality)) throw Error('Unknown MOVIE_QUALITY')
  const hd = quality === 'ultra' || quality === 'high'
  return { quality, geometry: quality === 'ultra' ? 'epic' : hd ? 'fine' : 'compact', hd }
}

export function pictures(out, first, speed, w, h, env) {
  const size = Number(env.REEL || 0)
  if (!Number.isSafeInteger(size) || size < 0 || size > 3600) throw Error('Invalid reel size')
  if (size && !env.PICTURE) throw Error('Set PICTURE=1 for a split recording')
  const span = size * speed
  let stream,
    encoding,
    pipeError,
    written = 0,
    start = first,
    output
  if (span) fs.mkdirSync(out + 'picture', { recursive: true })
  function open() {
    output = span ? out + 'picture/' + String(start).padStart(9, '0') : out + 'picture'
    if (span && (fs.existsSync(output + '.mp4') || fs.existsSync(output + '.json')))
      throw Error('Reel already completed ' + start)
    stream = spawn(
      'ffmpeg',
      [
        '-v',
        'error',
        '-nostdin',
        '-y',
        '-f',
        'image2pipe',
        '-framerate',
        String(speed),
        '-vcodec',
        'mjpeg',
        '-i',
        '-',
        '-an',
        '-c:v',
        'libx264',
        '-preset',
        env.PRESET || 'fast',
        '-crf',
        env.CRF || '17',
        '-threads',
        '7',
        '-vf',
        'scale=w=' +
          w +
          ':h=' +
          h +
          ':in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
        '-colorspace',
        'bt709',
        '-color_trc',
        'bt709',
        '-color_primaries',
        'bt709',
        '-g',
        String(2 * speed),
        // A 1000 Hz movie clock rounds the final edit list even when every
        // packet has the right duration. Use a multiple of 24, 30 and 60.
        '-movie_timescale',
        '60000',
        output + '.tmp.mp4'
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] }
    )
    stream.stdin.on('error', (e) => (pipeError = e))
    encoding = once(stream, 'close').catch((e) => {
      pipeError = e
      return [-1]
    })
  }
  async function close() {
    if (!stream) return
    stream.stdin.end()
    const [code] = await encoding
    stream = null
    if (code !== 0 || pipeError) throw pipeError || Error('Video export ' + code)
    const file = output + '.tmp.mp4'
    const info = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-of', 'json', '-show_streams', file])).streams[0]
    if (
      info.codec_name !== 'h264' ||
      info.width !== w ||
      info.height !== h ||
      Number(info.nb_frames) !== written ||
      Math.abs(info.duration - written / speed) > 0.0001
    )
      throw Error('Frame mismatch ' + output)
    if (span) {
      const hash = createHash('sha256')
      for await (const buf of fs.createReadStream(file)) hash.update(buf)
      const meta = {
        start,
        end: start + written,
        FPS: speed,
        width: w,
        height: h,
        bytes: fs.statSync(file).size,
        sha256: hash.digest('hex')
      }
      fs.writeFileSync(output + '.tmp.json', JSON.stringify(meta) + '\n')
      fs.renameSync(file, output + '.mp4')
      fs.renameSync(output + '.tmp.json', output + '.json')
      console.log('reel', start, start + written, meta.bytes, meta.sha256)
    } else fs.renameSync(file, output + '.mp4')
    start += written
    written = 0
  }
  return {
    async push(frame, buf) {
      if (start + written !== frame) throw Error('Discontinuous capture at frame ' + frame)
      if (!stream) open()
      if (pipeError) throw pipeError
      if (!stream.stdin.write(buf)) await once(stream.stdin, 'drain')
      written++
      if (written === span) await close()
    },
    close,
    cancel() {
      if (stream && stream.exitCode === null) stream.kill('SIGINT')
    }
  }
}
