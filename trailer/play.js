const film = document.querySelector('video')
const start = document.querySelector('.start')
const statusLine = document.querySelector('[role=status]')
const captions = document.querySelector('.tracks')
const buttons = captions.querySelectorAll('button')
const tracks = film.textTracks

// Mirror changes made in the native player, including full-screen controls.
function syncCaptions() {
  const selected = Array.from(tracks).find(track => track.mode === 'showing')
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button.value === (selected?.language ?? '')))
  }
}
for (const button of buttons) {
  button.addEventListener('click', () => {
    for (const track of tracks) track.mode = track.language === button.value ? 'showing' : 'disabled'
    syncCaptions()
  })
}
tracks.addEventListener('change', syncCaptions)
syncCaptions()
captions.hidden = false

function showControls() {
  film.controls = true
  if (document.activeElement === start) film.focus({ preventScroll: true })
  start.hidden = true
}
// A browser can dispatch "play" and immediately block autoplay. Leave the
// poster button usable until the video is actually advancing.
const clearBusy = () => start.removeAttribute('aria-busy')
film.addEventListener('pause', clearBusy)
film.addEventListener('playing', () => {
  clearBusy()
  showControls()
  statusLine.hidden = true
})
function showError() {
  clearBusy()
  showControls()
  statusLine.hidden = false
}

const hls = film.querySelector('source[type="application/vnd.apple.mpegurl"]')
const mp4 = film.querySelector('source[type="video/mp4"]')
const file = document.querySelector('a[download]').href
const mime = 'video/mp4; codecs="avc1.64002a, mp4a.40.2"'
let mode = 'idle'
let request

// The static host returns 200 for byte ranges. Streaming the fragmented MP4
// in a single request keeps fast seeks local, including on desktop Chromium.
async function streamMp4(stream) {
  const track = stream.addSourceBuffer(mime)
  // Without a finite duration, a fragmented MP4 looks like a live broadcast
  // until the last byte arrives. Keep the scrubber available from the start.
  stream.duration = 36
  const response = await fetch(file, { signal: request.signal })
  if (!response.ok) throw new Error('MP4 unavailable')
  await response.body.pipeTo(new WritableStream({
    async write(bytes) {
      // WebKit can reject a single large append, even for a short trailer.
      const step = 256 * 1024
      for (let offset = 0; offset < bytes.length; offset += step) {
        await new Promise((resolve, reject) => {
          track.onupdateend = resolve
          track.onerror = reject
          track.appendBuffer(bytes.subarray(offset, offset + step))
        })
      }
    }
  }))
  stream.endOfStream()
}

// Try each source at most once. Devices without MediaSource (e.g. iPhone)
// can play the same fragments as native HLS. Save-Data goes straight to 720p.
function nextSource() {
  if (mode === 'local') return showError()
  const resumeAt = film.currentTime
  const resume = mode === 'idle' || !film.paused || !!film.error
  const conserve = navigator.connection?.saveData
  request?.abort()
  if (!conserve && mode === 'idle' && window.WritableStream && window.MediaSource?.isTypeSupported(mime)) {
    mode = 'stream'
    request = new AbortController()
    const stream = new MediaSource()
    const url = URL.createObjectURL(stream)
    stream.addEventListener('sourceopen', () => {
      URL.revokeObjectURL(url)
      if (mode !== 'stream') return
      streamMp4(stream).catch(() => {
        if (mode === 'stream') nextSource()
      })
    }, { once: true })
    film.src = url
  } else if (!conserve && mode !== 'hls' && hls && film.canPlayType(hls.type)) {
    mode = 'hls'
    film.src = hls.src
  } else {
    mode = 'local'
    film.src = mp4.src
  }
  if (resumeAt > 0) film.currentTime = resumeAt
  if (resume) play()
}

film.addEventListener('error', () => {
  if (mode !== 'idle' && film.error) nextSource()
})

async function play() {
  if (mode === 'idle') return nextSource()
  start.setAttribute('aria-busy', 'true')
  const source = mode
  try {
    await film.play()
  } catch (error) {
    if (source !== mode) return
    // Following the link from GitHub may still require a tap on the poster.
    if (error.name === 'NotAllowedError') return clearBusy()
    if (error.name === 'AbortError') return
    if (!film.error && error.name === 'NotSupportedError') return nextSource()
    if (!film.error) showError()
  }
}

film.controls = false
start.hidden = false
start.addEventListener('click', play)
if (location.hash === '#play') play()
