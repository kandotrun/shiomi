// The camera is steered exclusively through the canvas' relative mouse events.
// Use the game's fallback when recording away from a physical desktop. No pointer grab.
export function clock() {
  const raf = window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame = (fn) => (fn === window.game?.frame ? 0 : raf(fn))
  Object.defineProperty(HTMLCanvasElement.prototype, 'requestPointerLock', { value: undefined })
}

export async function boot({
  seq,
  detail,
  dry,
  show,
  until,
  speed,
  seconds,
  resume,
  log,
  scale,
  sound,
  rate,
  preroll,
  pickups = [],
  stillFrames = []
}) {
  await document.fonts.ready
  const g = window.game
  const world = document.getElementById('world')
  const realTime = performance.now.bind(performance)
  let tick = 0,
    frame = 0,
    i = 0,
    state = {},
    old,
    finished = false
  let overlay = null,
    mark = null
  let changes = [],
    history = [],
    passed = [],
    story = [],
    captions = [],
    shots = []
  let keys = new Set(),
    stamps = new WeakMap()
  const atoms = () => g.s?.player
  const pt = () => {
    const p = atoms()
    return p ? [p.x, p.y, p.z, p.yaw, p.pitch].map((v) => +v.toFixed(4)) : []
  }
  const clock = () => tick / 60
  const elapsed = () => +clock().toFixed(3)
  const fmt = () =>
    [
      i,
      g.s?.room,
      g.s?.link,
      pt().join(' '),
      g.current?.op,
      g.current?.id || g.current?.key,
      g.hud.sel?.id || '',
      g.s?.threat?.reason || ''
    ].join(' ')
  const pending = new Set()
  const settle = async () => {
    if (!pending.size && !g.busy && !g.waitVoice && !(g.cinema.active && !g.cinema.ready)) return
    const start = realTime()
    do {
      if (g.stopped || realTime() - start > 119000) throw Error('Failed to load ' + fmt())
      if (pending.size) await Promise.all([...pending])
      else await new Promise((r) => setTimeout(r, 3))
    } while (pending.size || g.busy || g.waitVoice || (g.cinema.active && !g.cinema.ready))
  }
  // Slow frames must never omit a syllable. Schedule sounds against the
  // same simulation clock as the inputs, independent of GPU readback speed.
  const oc = (window.mix = new OfflineAudioContext(2, Math.ceil(rate * (sound ? seconds + 1 : 1)), rate))
  // Feed a minute at a time. Nodes whose last sample was consumed are now
  // reclaimable. Unrendered events at the boundary stay in the same audio graph.
  let renderJob,
    untilAudio = 0
  window.stepMix = async (last = false) => {
    if (!sound) return
    const at = clock() - 0.184
    if (!last && at - untilAudio < 21.3) return
    const halt = last ? null : oc.suspend(at)
    if (last && g.audio.master) g.audio.level(g.audio.master, 0, 0.052)
    if (!renderJob) renderJob = oc.startRendering()
    else await oc.resume()
    if (halt)
      await Promise.race([
        halt,
        renderJob.then(() => {
          throw Error('Offline mix ended too early')
        })
      ])
    else window.output = await renderJob
    untilAudio = at
  }
  const r = g.lens.renderer
  if (!dry && (preroll || pickups.length || stillFrames.length)) {
    const draw = r.draw.bind(r)
    let next = 0
    // A stills pass may simulate hundreds of ticks before yielding. Submit
    // only the 12 warm-up frames and the requested image, so the GPU isn't
    // buried under discarded draws. The movie still renders every frame.
    r.draw = (...args) => {
      if (stillFrames.length) {
        while (next < stillFrames.length && frame > stillFrames[next]) next++
        if (next === stillFrames.length || frame < stillFrames[next] - 12) return
      } else if (pickups.length) {
        // Keep playing every input between takes. Warm the temporal history
        // immediately before each retained window, without reading it back.
        while (next < pickups.length && frame >= pickups[next].end) next++
        if (next === pickups.length || frame < pickups[next].start - 24) return
      } else if (frame < preroll - 12) return
      draw(...args)
    }
  }
  const audio = new Proxy(oc, {
    get(c, k) {
      if (k === 'currentTime') return clock()
      if (k === 'state') return 'running'
      if (k === 'resume' || k === 'suspend') return () => Promise.resolve()
      if (k === 'createBufferSource' || k === 'createOscillator') {
        return () => {
          const node = c[k](),
            start = node.start.bind(node),
            stop = node.stop.bind(node)
          node.start = (at, ...rest) => start(Math.max(at || 0, clock()), ...rest)
          node.stop = (at) => stop(Math.max(at || 0, clock()))
          return node
        }
      }
      const f = c[k]
      return typeof f === 'function' ? f.bind(c) : f
    }
  })
  window.AudioContext = class {
    constructor() {
      return audio
    }
  }
  for (let [obj, name] of [
    [g.audio, 'prepareFootfalls'],
    [g.audio, 'speak'],
    [g.audio, 'playMusic'],
    [g.audio, 'slice'],
    [g.audio, 'monitorDeck'],
    [g.lens, 'examine'],
    [g.cinema, 'begin']
  ]) {
    let fn = obj[name].bind(obj)
    obj[name] = (...args) => {
      const r = fn(...args)
      if (typeof r?.then === 'function') {
        pending.add(r)
        r.finally(() => pending.delete(r))
      }
      return r
    }
  }
  if (scale) window.__scale = scale
  g.options.quality = detail.quality
  g.options.geometry = detail.geometry
  g.options.volume = 0.88
  g.options.performance = false
  g.options.showKeys = true
  if (detail.hd) await g.lens.renderer.highDetail()
  if (resume) {
    if (!dry) throw Error('no rehearsal state allowed')
    i = seq.findIndex((c) => c[0] === 'mark' && c[1] === resume.name) + 1
    if (!i) throw Error('No matching rehearsal marker')
    g.begin(resume.record)
    await settle()
    g.lens.t = resume.t
    tick = resume.tick
  }
  g.lens.render(0.001, true)
  const radians = 0.00251
  const key = (code, down) =>
    (document.activeElement || document.body).dispatchEvent(
      new KeyboardEvent(down ? 'keydown' : 'keyup', { key: code, code, bubbles: true, cancelable: true })
    )
  const press = (c) => {
    key(c, true)
    key(c, false)
  }
  const hold = (wanted) => {
    for (const k of keys)
      if (!wanted.has(k)) {
        key(k, false)
        keys.delete(k)
      }
    for (const k of wanted)
      if (!keys.has(k) || (!g.blocked && !g.input.keys[k])) {
        key(k, true)
        keys.add(k)
      }
  }
  const diff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b))
  const smooth = (t) => t * t * (3 - 2 * t)
  const ease = (t) => t * t * t * (10 + t * (-15 + 6 * t))
  const look = (yaw, pitch) => {
    const p = atoms()
    const movementX = -Math.round(diff(yaw, p.yaw) / radians),
      movementY = -Math.round((pitch - p.pitch) / radians)
    if (movementX || movementY) world.dispatchEvent(new MouseEvent('mousemove', { movementX, movementY, bubbles: true }))
  }
  const note = (...args) => log && console.log('>', elapsed(), ...args)
  const check = (b, err) => {
    if (!b) throw Error(err)
  }
  const frameCount = (v) => Math.max(1, Math.round(v * 60))
  const spot = () =>
    [...document.querySelectorAll('button:not([disabled])')]
      .filter((e) => e.checkVisibility() && !e.closest('[inert]'))
      .map((e) => [e.innerText.slice(0, 50), { ...e.dataset }])
      .slice(0, 26)
  const cursor = document.createElement('div')
  cursor.style.cssText =
    'position:fixed;left:0;top:0;width:1.12vw;z-index:1000;pointer-events:none;filter:drop-shadow(0 1px 1px #0009);display:none'
  cursor.innerHTML =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 24"><path fill="#151819" stroke="white" stroke-width="1.3" d="M2 2V20L7 15L10 22L13.6 20.4L10 13.7H17Z"/></svg>'
  document.body.append(cursor)
  let cursorPos = [innerWidth * 0.61, innerHeight * 0.736]
  const click = (cmd, n) => {
    const [, selector, seconds = 0.602] = cmd
    if (!n) {
      const el = [...document.querySelectorAll(selector)].find((e) => e.checkVisibility() && !e.closest('[inert]'))
      check(el, 'Invisible action ' + selector)
      el.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      state.button = el
      state.from = cursorPos
    }
    const { button: el, from } = state
    const rect = el.getBoundingClientRect()
    const u = Math.min(1, (n + 1) / frameCount(seconds)),
      t = ease(Math.min(1, u * 1.276))
    const dist = Math.hypot(rect.left + rect.width * 0.537 - from[0], rect.top + rect.height * 0.482 - from[1])
    cursorPos = [
      from[0] * (1 - t) + t * (rect.left + rect.width * 0.537) + Math.sin(t * Math.PI) * dist * 0.029,
      from[1] * (1 - t) + t * (rect.top + rect.height * 0.482) - Math.sin(t * Math.PI) * dist * 0.088
    ]
    cursor.style.display = 'block'
    cursor.style.transform =
      'translate(' + cursorPos[0] + 'px,' + cursorPos[1] + 'px) scale(' + (u > 0.877 ? 0.89 : 1) + ')'
    if (!state.hover && u > 0.59) {
      el.dispatchEvent(new PointerEvent('pointerover', { pointerType: 'mouse', bubbles: true }))
      el.focus({ preventScroll: true })
      state.hover = true
    }
    if (u < 1) return false
    check(!el.disabled, 'Disabled action ' + selector)
    el.click()
    return true
  }
  function direct() {
    const p = atoms(),
      s = g.s
    if (!seq[i]) {
      finished = true
      return
    }
    const cmd = seq[i],
      [op, x, y, z, d, a] = cmd
    if (state.start == null) {
      state = { start: tick, ry: p?.yaw, rx: p?.pitch }
      const entry = [elapsed(), i, cmd, pt(), g.hud.sel?.id, g.current?.op, g.current?.key || g.current?.id]
      history.push(entry)
      note(i, cmd.join(' '), fmt())
    }
    const n = tick - state.start
    check(n < 60 * (op === 'waitFor' ? 189 : Math.max(Number(x) || 0, 18) + 22), 'Action timed out')
    check(!s?.loss || op === 'fail', 'Unexpected fall / intercept')
    const drive = (move = {}) => {
      const set = new Set()
      if (move.run) set.add('ShiftLeft')
      if (move.duck) set.add('KeyC')
      if (move.hold) set.add('Space')
      if (move.z) set.add(move.z > 0 ? 'KeyW' : 'KeyS')
      if (move.x) set.add(move.x > 0 ? 'KeyD' : 'KeyA')
      hold(set)
    }
    const N = frameCount(x)
    const complete = n + 1 >= N
    if (!['go', 'walk', 'jump', 'flat', 'to', 'turn'].includes(op)) drive()
    switch (op) {
      // Keep a genuine misstep and its full respawn. Nothing here requests
      // a death, rewinds the film or restores a save.
      case 'fail':
        if (s.loss) {
          state.caught = true
          drive()
          return false
        }
        if (state.caught) return true
        drive(y)
        check(!complete, 'Expected missed escape before next attempt')
        return false
      case 'mark':
        mark = { name: x, id: i }
        if (dry && s) {
          check(!g.current && !g.busy && !s.q.length, 'Only rest between commands')
          Object.assign(mark, { t: g.lens.t, tick, record: structuredClone(s) })
        }
        if (until === x) finished = true
        passed.push([x, elapsed(), s?.steps || 0, s?.meters || 0])
        return true
      case 'click':
        return click(cmd, n)
      case 'wait':
        return complete
      case 'key':
        press(x)
        return true
      case 'use':
        check(!g.current && g.hud.sel?.id === x, 'Expected prompt ' + x + ' found ' + g.hud.sel?.id)
        press('KeyE')
        return true
      case 'flag':
        check(s.flags[x], 'Missing flag ' + x)
        return true
      case 'waitFor':
        if (x === 'farewell') return g.ended && g.screen === 'farewell' && s.ending === y
        if (x === 'free') {
          if (g.current && ['puzzle', 'trial', 'note', 'option', 'dial', 'bookcall', 'take'].includes(g.current.op))
            throw Error('Need input during ' + g.current.op)
          return !g.current && !g.busy && !g.paused && !s.q.length && !g.cinema.active
        }
        return (
          g.current?.op === x &&
          (!y || y === (g.current.key || g.current.id)) &&
          (g.duration || g.trial?.t || 0) >= (z ?? 0)
        )
      case 'seek': {
        const el = document.querySelector(y || 'input[data-seek]')
        check(el, 'Missing range')
        const rect = el.getBoundingClientRect()
        if (!n) {
          state.value = Number(el.value)
          state.from = cursorPos
        }
        const u = (n + 1) / N,
          m = smooth(Math.min(1, u * 3.6)),
          k = ease(Math.min(1, Math.max(0, (u - 0.31) / 0.69)))
        const val = state.value + k * (z - state.value)
        const shift = (val - Number(el.min)) / (Number(el.max) - Number(el.min))
        cursorPos = [
          state.from[0] * (1 - m) + m * (rect.left + 7 + (rect.width - 14) * shift),
          state.from[1] * (1 - m) + m * (rect.top + rect.height * 0.49)
        ]
        cursor.style.display = 'block'
        cursor.style.transform = 'translate(' + cursorPos[0] + 'px,' + cursorPos[1] + 'px)'
        if (u > 0.31) {
          const old = el.value
          el.value = String(val)
          if (old !== el.value) el.dispatchEvent(new Event('input', { bubbles: true }))
        }
        return complete
      }
      case 'to':
      case 'flat':
      case 'turn': {
        drive(a)
        const u = Math.min(1, (n + 1) / N)
        const yaw = op === 'turn' ? y : Math.atan2(p.x - y, p.z - (op === 'flat' ? z : d))
        const pitch = op === 'flat' ? d : op === 'turn' ? z : Math.atan2(z - p.y, Math.hypot(p.x - y, p.z - d))
        const k = diff(yaw, state.ry)
        const flick = Math.sin((i + 4) * 113.33)
        const jitter = u * (1 - u) * flick
        const arc = Math.min(1.44, Math.abs(k))
        // A fast primary turn blends into a small, slower correction. Horizontal
        // and vertical hand movement are deliberately out of phase.
        const m = 0.61 * ease(Math.min(1, u * 1.264)) + 0.39 * smooth(u)
        look(
          state.ry + k * m + arc * 0.058 * jitter,
          state.rx + (pitch - state.rx) * (0.81 * m + 0.19 * smooth(u)) + arc * 0.112 * jitter
        )
        return complete
      }
      case 'walk':
        drive(y)
        return complete
      case 'go':
        drive({ run: true, z: 1, ...d })
        return (p[x] - y) * z >= 0
      case 'jump':
        drive({ run: true, z: 1, hold: true, ...y })
        if (x && n === frameCount(x)) press('KeyQ')
        return n > 0 && p.legs?.grounded && !p.legs.grip
      default:
        throw Error('Unsupported command ' + op)
    }
  }
  const syncCSS = () => {
    if (dry) return
    if (!g.paused && !g.modal && !g.ended && g.screen !== 'main') cursor.style.display = 'none'
    for (const a of document.getAnimations()) {
      if (a.playState === 'finished') continue
      const t = clock()
      if (!stamps.has(a)) {
        stamps.set(a, t)
        a.pause()
      }
      a.currentTime = (t - stamps.get(a)) * 1000
    }
  }
  // Record actual subtitle visibility on the 60 Hz clock. The same spoken
  // line can be credited to different speakers, even within a single scene.
  let visible = null
  function traceCaption() {
    const movie = g.cinema
    const line = g.current
    if (movie.active && movie.ready && movie.lastWords) {
      if (!visible || visible.film !== movie.film.id || visible.text !== movie.lastWords) {
        visible = { start: tick, film: movie.film.id, at: movie.elapsed, text: movie.lastWords }
        captions.push(visible)
      }
    } else if (line?.op === 'say' && line.text) {
      if (!visible || line !== old) {
        visible = { start: tick, text: line.text, who: line.who || '', key: line.key || '' }
        captions.push(visible)
      }
    } else visible = null
    if (visible) visible.end = tick + 1
  }
  window.cue = async (count) => {
    let nFrames = 0
    try {
      while (nFrames < count && !finished && !mark) {
        const steps = Math.round(((frame + 1) * 60) / speed) - tick + (resume?.tick || 0)
        for (let j = 0; j < steps && !finished; j++) {
          const done = direct()
          if (finished) break
          if (pending.size || g.busy || g.waitVoice) await settle()
          if (g.cinema.active) g.cinema.update(1 / 60)
          else if (g.ended) g.tickEnd(1 / 60)
          else if (g.s && !g.paused && !g.busy) g.play(1 / 60, 1 / 60)
          if (pending.size || g.busy || g.waitVoice) await settle()
          check(!g.stopped, 'Game stopped')
          if (g.s && !g.ended && !g.paused && !g.current && !g.cinema.active && !g.busy)
            check(!g.black, 'Control returned to the player under a blackout')
          traceCaption()
          if (g.current !== old) {
            const q = g.current
            const word = [elapsed(), q?.op || '', q?.id || q?.key || q?.text || '', g.s?.room, g.s?.active]
            story.push(word)
            note(...word)
            old = q
          }
          if (done) {
            state = {}
            i++
          }
          tick++
        }
        if (g.cinema.active) g.cinema.paint()
        else g.lens.render(steps / 60, true)
        if (!dry && frame >= preroll - 120) syncCSS()
        if (g.s?.steps !== changes.at(-1)?.[0]) changes.push([g.s?.steps, elapsed(), g.s?.room])
        frame++
        nFrames++
      }
      let checkpoint = mark
      mark = null
      return { frames: nFrames, mark: checkpoint, done: finished, state: fmt() }
    } catch (e) {
      const s = g.s
      const report = {
        message: String(e.message),
        time: elapsed(),
        name: seq[i],
        state: fmt(),
        scope: g.hud.sel?.label,
        keys: [...keys],
        loss: s?.loss,
        trial: g.trial?.kind,
        active: s?.active,
        buttons: spot()
      }
      return {
        error: report,
        trace: { report, history: history.slice(-12), story: story.slice(-12), tool: g.tool, at: atoms(), time: s?.time }
      }
    }
  }
  window.verifyWalk = () => ({
    state: fmt(),
    last: passed.at(-1),
    passed,
    story,
    captions,
    history,
    changes,
    seconds: elapsed(),
    ending: g.s?.ending
  })
}
