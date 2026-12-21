import assert from 'node:assert/strict'
import fs from 'node:fs'
import { firstState, afford, respond, done, move, flag, restore, serial } from '../src/play/director.js'
import { isOffline, artwork } from '../src/core/edition.ts'
import { trialAcceptsActivate } from '../src/play/trials.js'
import * as slots from '../src/play/save.js'
import { Sound } from '../src/audio/mix.js'
import { showLine } from '../src/interface/hud.js'
import { Cinema } from '../src/cinema/screen.js'
import { Panels } from '../src/interface/panels.js'
import { slotsPage, title, more } from '../src/interface/menu.js'
import { displayTime } from '../src/interface/common.js'

// Minimal localStorage + DOM stubs for headless Node unit tests
function makeStorage() {
  const m = new Map()
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
    clear: () => m.clear(),
    _map: m
  }
}

function makeMockAudioContext(state = 'running') {
  const sources = []
  const oscillators = []
  const gains = []
  const makeParam = (init = 0) => ({
    value: init,
    cancelScheduledValues() {},
    setValueAtTime(v) {
      assert(Number.isFinite(v), 'setValueAtTime received non-finite ' + v)
      this.value = v
    },
    linearRampToValueAtTime(v) {
      assert(Number.isFinite(v), 'linearRampToValueAtTime received non-finite ' + v)
      this.value = v
    },
    exponentialRampToValueAtTime(v) {
      assert(Number.isFinite(v), 'exponentialRampToValueAtTime received non-finite ' + v)
      this.value = v
    },
    setTargetAtTime(v, start, tc) {
      assert(Number.isFinite(v) && Number.isFinite(start) && Number.isFinite(tc), `setTargetAtTime non-finite (${v}, ${start}, ${tc})`)
      this.value = v
    }
  })
  const ctx = {
    state,
    currentTime: 10,
    sampleRate: 44100,
    destination: {},
    suspended: false,
    resume: () => {
      ctx.suspended = false
      ctx.state = 'running'
      return Promise.resolve()
    },
    suspend: () => {
      ctx.suspended = true
      ctx.state = 'suspended'
      return Promise.resolve()
    },
    createGain() {
      const g = { gain: makeParam(1), connect() {} }
      gains.push(g)
      return g
    },
    createBiquadFilter() {
      return { type: 'lowpass', frequency: makeParam(1000), Q: makeParam(1), gain: makeParam(0), connect() {} }
    },
    createDelay() {
      return { delayTime: makeParam(0), connect() {} }
    },
    createStereoPanner() {
      return { pan: makeParam(0), connect() {} }
    },
    createDynamicsCompressor() {
      return { threshold: makeParam(0), knee: makeParam(0), ratio: makeParam(1), attack: makeParam(0), release: makeParam(0), connect() {} }
    },
    createConvolver() {
      return { buffer: null, connect() {} }
    },
    createBuffer(ch, len) {
      const arr = new Float32Array(len)
      return { duration: len / 44100, getChannelData: () => arr }
    },
    createBufferSource() {
      const src = {
        buffer: null,
        loop: false,
        playbackRate: makeParam(1),
        started: false,
        stopped: false,
        stopAt: null,
        connect() {},
        start() {
          src.started = true
        },
        stop(at = ctx.currentTime) {
          src.stopped = true
          src.stopAt = at
        }
      }
      sources.push(src)
      return src
    },
    createOscillator() {
      const osc = {
        type: 'sine',
        frequency: makeParam(440),
        started: false,
        stopped: false,
        connect() {},
        start() {
          osc.started = true
        },
        stop() {
          osc.stopped = true
        }
      }
      oscillators.push(osc)
      return osc
    },
    async decodeAudioData() {
      return { duration: 2.5 }
    },
    _sources: sources,
    _oscillators: oscillators,
    _gains: gains
  }
  return ctx
}

// ============================================================================
// #1. Re-reading an already-read note must never crash (shadowing + !doc guard)
// ============================================================================
{
  const s = firstState()
  s.q = []
  const r = s.room
  const noteObj = { op: 'note', id: 'testNote1', title: 'メモ', head: '見出し', body: '本文', style: 'paper' }
  s.book.unshift({ ...noteObj, chapter: 1 })
  s.touched[r + '.memoProp'] = 'testNote1'
  const a = afford(s, r, 'memoProp')
  assert.equal(a?.label, 'もう一度読む')
  assert.equal(a?.ref, 'testNote1')
  assert.equal(respond(s, r, 'memoProp'), true)
  assert.equal(s.q.length, 1)
  assert.equal(s.q[0].op, 'note')
  assert.equal(s.q[0].id, 'testNote1')
  assert.equal(s.q[0].revisit, true)
  assert.equal(s.q[0].title, 'メモ')

  // Guard: if touched points to missing book entry, respond returns false safely
  s.q = []
  s.touched[r + '.ghost'] = 'missingNote'
  assert.equal(afford(s, r, 'ghost'), undefined)
  assert.equal(respond(s, r, 'ghost'), false)
  assert.equal(s.q.length, 0)
}

// ============================================================================
// #3. Offline ZIP embedded artwork & audio must work over both http: and file:
// ============================================================================
{
  const prevLoc = globalThis.location
  const prevFetch = globalThis.fetch
  let fetched = 0
  globalThis.fetch = async () => {
    fetched++
    throw Error('fetch should not be called when offline bundle is embedded')
  }
  try {
    globalThis.__shiomiWebp = { 'surfaces/1': 'UklGRg==' }
    globalThis.__shiomiAudio = { 'lines/one': 'SUQz' }

    for (const protocol of ['http:', 'https:', 'file:']) {
      globalThis.location = { protocol, href: protocol === 'file:' ? 'file:///shiomi/index.html' : 'http://127.0.0.1:8080/' }
      assert.equal(isOffline(), true)
      assert.equal(artwork('surfaces/1'), 'data:image/webp;base64,UklGRg==')
      const snd = new Sound()
      snd.ctx = makeMockAudioContext('running')
      const buf = await snd.getFile('lines/one')
      assert.equal(buf.duration, 2.5)
    }
    assert.equal(fetched, 0)

    delete globalThis.__shiomiWebp
    delete globalThis.__shiomiAudio
    globalThis.location = { protocol: 'http:', href: 'http://127.0.0.1:8080/' }
    assert.equal(isOffline(), false)
    assert.equal(artwork('surfaces/1'), './assets/surfaces/1.webp')
  } finally {
    delete globalThis.__shiomiWebp
    delete globalThis.__shiomiAudio
    globalThis.location = prevLoc
    globalThis.fetch = prevFetch
  }
}

// ============================================================================
// #4. Q-key timing trials must NOT end on activate() (left click / E / Enter)
// ============================================================================
{
  const qTrials = [
    'homecoming59', 'carryVoice', 'gangway572', 'marionette47', 'onRecord',
    'still51', 'stalled51', 'listen14', 'turn14', 'pace572',
    'count', 'nightLine', 'giftAir', 'lastShip', 'lineup', 'feet', 'pair54'
  ]
  for (const kind of qTrials) {
    assert.equal(trialAcceptsActivate(kind), false, `Q-trial ${kind} must reject activate()`)
  }
  assert.equal(trialAcceptsActivate('rollers61'), true, 'rollers61 must allow E auto-assist')

  // Panels.hook() calls stopTrial for Q-trials, but ignores rollers61
  let stopped = 0
  const fakePanel = Object.create(Panels.prototype)
  fakePanel.pages = []
  fakePanel.s = firstState()
  fakePanel.busy = false
  fakePanel.modal = false
  fakePanel.ended = false
  fakePanel.cinema = { active: false }
  fakePanel.stopTrial = () => { stopped++ }

  fakePanel.current = { op: 'trial', id: 'carryVoice' }
  fakePanel.trial = { kind: 'carryVoice' }
  fakePanel.hook()
  assert.equal(stopped, 1)

  fakePanel.current = { op: 'trial', id: 'rollers61' }
  fakePanel.trial = { kind: 'rollers61' }
  fakePanel.hook()
  assert.equal(stopped, 1)
}

// ============================================================================
// #5 & #6. Save export/import round-trip + corrupted localStorage sanitization
// ============================================================================
{
  const prevLS = globalThis.localStorage
  const prevLoc = globalThis.location
  globalThis.localStorage = makeStorage()
  globalThis.location = { protocol: 'https:', href: 'https://shiomi.2-38.com/' }
  slots.resetStore()

  try {
    // Seed corrupt data
    localStorage.setItem('shiomi:deep:v4:options', JSON.stringify({
      volume: 'bad', voices: null, score: Infinity, effects: -5,
      look: 'NaN', quality: 'bogus', geometry: 123, cap: '999', mute: 'yes', subtitles: 0
    }))
    localStorage.setItem('shiomi:deep:v4:films', '{}')
    localStorage.setItem('shiomi:deep:v4:endings', '"not-an-array"')
    localStorage.setItem('shiomi:deep:v4:manual1', '{}')
    localStorage.setItem('shiomi:deep:v4:auto', JSON.stringify({ chapter: 99, payload: '{broken' }))
    localStorage.setItem('shiomi:deep:v4:chapter1', 'null')

    // Sanitized options are all finite & valid
    const o = slots.options()
    assert.equal(o.volume, 0.78)
    assert.equal(o.voices, 1)
    assert.equal(o.score, 0.64)
    assert.equal(o.effects, 0)
    assert.equal(o.look, 1)
    assert.equal(o.quality, 'auto')
    assert.equal(o.geometry, 'auto')
    assert.equal(o.cap, 'native')
    assert.equal(o.mute, false)
    assert.equal(o.subtitles, true)

    // Sound.set must not throw on non-finite values
    const snd = new Sound()
    snd.ctx = makeMockAudioContext('running')
    snd.master = snd.ctx.createGain()
    snd.voice = snd.ctx.createGain()
    snd.fx = snd.ctx.createGain()
    snd.score = snd.ctx.createGain()
    snd.set({ volume: 'bad', voices: NaN, score: Infinity, effects: undefined, mute: 'yes' })
    assert(Number.isFinite(snd.options.volume))

    // films non-array must not throw on unlocked() / unlock()
    assert.deepEqual(slots.unlocked(), [])
    assert.equal(slots.unlock('opening'), true)
    assert.deepEqual(slots.unlocked(), ['opening'])

    // Corrupt save slots are ignored cleanly (no undefined / NaN / Invalid Date in UI)
    assert.equal(slots.slot('manual1'), null)
    assert.equal(slots.slot('auto'), null)
    assert.deepEqual(slots.chaptersMade(), [])
    assert.deepEqual(slots.gallery(), [])
    assert.equal(displayTime(NaN), '00:00:00')
    assert.equal(displayTime(-10), '00:00:00')
    const html = slotsPage(false, false)
    assert(!html.includes('undefined'), 'slotsPage must not render undefined')
    assert(!html.includes('NaN'), 'slotsPage must not render NaN')
    assert(!html.includes('Invalid Date'), 'slotsPage must not render Invalid Date')
    assert(html.includes('記録を書き出す'))
    assert(html.includes('記録を読み込む'))
    assert(more().includes('記録を読み込む'))

    // Export / Import round-trip
    localStorage.clear()
    slots.resetStore()
    const st = firstState()
    st.time = 1234
    flag(st, 'adult')
    move(st, { room: 'studio', point: [0, 0, 1.5] })
    slots.save(st, 'auto')
    slots.save(st, 'manual1')
    slots.remember(st, 'dawn')
    slots.unlock('opening')
    const snap = slots.snapshotData()
    assert.equal(snap.type, 'shiomi-tide')
    assert.equal(snap.v, 4)

    // Wipe storage and import
    localStorage.clear()
    slots.resetStore()
    assert.equal(slots.slot('manual1'), null)
    const res = slots.importData(JSON.stringify(snap))
    assert.equal(res.ok, true)
    assert.equal(res.count, 2)
    assert.equal(res.endings, 1)
    assert.equal(res.films, 1)
    const restored = slots.load('manual1')
    assert.equal(restored.room, 'studio')
    assert.equal(restored.time, 1234)
    assert.deepEqual(slots.unlocked(), ['opening'])
    assert.equal(slots.gallery()[0].id, 'dawn')

    // Reject corrupt / invalid imports without clobbering valid saves
    for (const bad of [
      '{not json',
      'null',
      '[]',
      JSON.stringify({ type: 'other', v: 4, auto: snap.auto }),
      JSON.stringify({ type: 'shiomi-tide', v: 99, auto: snap.auto }),
      JSON.stringify({ type: 'shiomi-tide', v: 4 }),
      JSON.stringify({ type: 'shiomi-tide', v: 4, manual1: {} }),
      JSON.stringify({ type: 'shiomi-tide', v: 4, films: {} }),
      JSON.stringify({ type: 'shiomi-tide', v: 4, endings: [{ id: 123, t: 'bad' }] })
    ]) {
      const r = slots.importData(bad)
      assert.equal(r.ok, false, 'Expected import failure for ' + bad)
    }
    // Deduplicate duplicate ending IDs (keeping last entry) and clamp legacy negative times to 0
    const dupRes = slots.importData(
      JSON.stringify({
        type: 'shiomi-tide',
        v: 4,
        endings: [
          { id: 'dawn', t: 100 },
          { id: 'dawn', t: 250 },
          { id: 'dusk', t: -5 }
        ]
      })
    )
    assert.equal(dupRes.ok, true)
    assert.equal(dupRes.endings, 2)
    assert.deepEqual(
      slots.gallery().map((e) => [e.id, e.t]),
      [
        ['dawn', 250],
        ['dusk', 0]
      ]
    )
    // Existing manual1 is intact after all failed imports
    assert.equal(slots.load('manual1').room, 'studio')
  } finally {
    globalThis.localStorage = prevLS
    globalThis.location = prevLoc
    slots.resetStore()
  }
}

// ============================================================================
// #7. Voice hiss noise nodes stop & clean up on skip/pause + pause stops trial/puzzle voice
// ============================================================================
{
  const snd = new Sound()
  const ctx = makeMockAudioContext('running')
  snd.ctx = ctx
  snd.master = ctx.createGain()
  snd.voice = ctx.createGain()
  snd.fx = ctx.createGain()
  snd.bed = ctx.createGain()
  snd.score = ctx.createGain()
  snd.room = ctx.createConvolver()
  snd.white = ctx.createBuffer(1, 44100 * 5)
  snd.getFile = async () => ({ duration: 3.0 })

  for (const filter of ['call', 'deep', 'tape', 'mast']) {
    await snd.speak('one', filter)
    assert(snd.v, `voice active for ${filter}`)
    assert.equal(snd.v.extras.length, 1, `hiss noise tracked for ${filter}`)
    const voiceNode = snd.v.node
    const hissNode = snd.v.extras[0].node
    assert.equal(hissNode.started, true)
    assert.equal(hissNode.stopped, true) // scheduled natural stop
    const prevStopAt = hissNode.stopAt
    snd.stopVoice()
    assert.equal(snd.v, null)
    assert(voiceNode.stopAt <= ctx.currentTime + 0.11, 'voice stopped promptly')
    assert(hissNode.stopAt < prevStopAt && hissNode.stopAt <= ctx.currentTime + 0.11, `hiss stopped promptly for ${filter}`)
  }

  // Rapid skip-spam: second speak stops first hiss before starting second
  await snd.speak('one', 'call')
  const firstHiss = snd.v.extras[0].node
  await snd.speak('two', 'tape')
  assert(firstHiss.stopAt <= ctx.currentTime + 0.11, 'previous hiss stopped on rapid skip')
  snd.stopVoice()

  // Panels.menu('pause') stops voice during trial & puzzle, not just say
  let stopCount = 0
  const p = Object.create(Panels.prototype)
  p.pages = []
  p.s = firstState()
  p.busy = false
  p.ended = false
  p.input = { reset() {}, release() {}, touch: false }
  p.audio = { stopVoice() { stopCount++ } }
  p.view = () => {}

  p.current = { op: 'trial', id: 'marionette47' }
  p.menu('pause')
  assert.equal(stopCount, 1)
  p.pages = []
  p.current = { op: 'puzzle', id: 'subtract' }
  p.menu('pause')
  assert.equal(stopCount, 2)
}

// ============================================================================
// #8. Captions forced when AudioContext suspended in Cinema or volume === 0 in HUD
// ============================================================================
{
  // HUD volume === 0 forces subtitles even when o.subtitles is false
  const prevDoc = globalThis.document
  let rendered = ''
  const fakeCaption = {
    replaceChildren() { rendered = '' },
    set innerHTML(v) { rendered = v }
  }
  globalThis.document = { getElementById: (id) => (id === 'caption' ? fakeCaption : null) }
  try {
    showLine({ text: '聞こえますか', key: 'one', who: '父' }, { subtitles: false, mute: false, volume: 0, voices: 1 })
    assert(rendered.includes('聞こえますか'), 'volume === 0 must force captions')

    showLine({ text: '聞こえますか', key: 'one', who: '父' }, { subtitles: false, mute: false, volume: 0.78, voices: 1 })
    assert.equal(rendered, '', 'audible voice with subtitles off hides caption')
  } finally {
    globalThis.document = prevDoc
  }

  // Cinema startAudio sets forceCaptions when AudioContext is suspended
  const cin = Object.create(Cinema.prototype)
  cin.elapsed = 0
  cin.track = [{ duration: 10 }, { duration: 10 }, { duration: 10 }]
  cin.forceCaptions = false
  cin.g = { audio: { ctx: makeMockAudioContext('suspended') } }
  cin.startAudio()
  assert.equal(cin.sync, false)
  assert.equal(cin.forceCaptions, true)

  // Cinema clock sets forceCaptions if AudioContext drops out of running
  cin.sync = true
  cin.forceCaptions = false
  cin.stopAudio = () => {}
  cin.clock()
  assert.equal(cin.sync, false)
  assert.equal(cin.forceCaptions, true)
}

// ============================================================================
// #9. Silent room -> Pause -> Cinema replay must NOT start 'depths'
// ============================================================================
{
  const prevLS = globalThis.localStorage
  globalThis.localStorage = makeStorage()
  slots.resetStore()
  try {
    const calls = []
    const makeCin = (inGame, prevMusic) => {
      const c = Object.create(Cinema.prototype)
      c.film = { id: 'opening' }
      c.replay = true
      c.previousMusic = prevMusic
      c.clear = () => {}
      c.g = {
        s: inGame ? firstState() : null,
        audio: { playMusic: (track) => calls.push(track) },
        view: () => {}
      }
      return c
    }

    makeCin(true, null).finish()
    assert.equal(calls.at(-1), null, 'Silent in-game room must stay silent after reel replay')

    makeCin(true, 'kitchen').finish()
    assert.equal(calls.at(-1), 'kitchen', 'In-game room with music restores its music')

    makeCin(false, null).finish()
    assert.equal(calls.at(-1), 'depths', 'Title screen restores depths theme')
  } finally {
    globalThis.localStorage = prevLS
    slots.resetStore()
  }
}

// ============================================================================
// #10. render.js disposes this.quay and this.history when unused
// ============================================================================
{
  const renderSrc = fs.readFileSync('src/graphics/render.js', 'utf8')
  assert(renderSrc.includes('else if(this.quay){') && renderSrc.includes('this.quay.dispose();this.quay=null'))
  assert(renderSrc.includes('else if(this.history.length){') && renderSrc.includes('for(let b of this.history)b.dispose()'))
}

// ============================================================================
// #11. Custom SFX 'bang' / 'pencil' / 'case' + reconnect.ts subpath & mobile fallback
// ============================================================================
{
  const snd = new Sound()
  const ctx = makeMockAudioContext('running')
  snd.ctx = ctx
  snd.fx = ctx.createGain()
  snd.room = ctx.createConvolver()
  snd.white = ctx.createBuffer(1, 44100 * 5)

  const beforeOsc = ctx._oscillators.length
  const beforeSrc = ctx._sources.length
  snd.play('bang')
  assert(ctx._oscillators.length >= beforeOsc + 3, 'bang plays custom metallic tones')
  assert(ctx._sources.length >= beforeSrc + 2, 'bang plays custom noise hits')

  const beforePencilSrc = ctx._sources.length
  snd.play('pencil')
  assert(ctx._sources.length >= beforePencilSrc + 2, 'pencil plays custom graphite scratch')

  // reconnect.ts subpath & mobile guard checks
  const reconSrc = fs.readFileSync('src/core/reconnect.ts', 'utf8')
  assert(reconSrc.includes("new URL('./', location.href).pathname"), 'reconnect.ts resolves relative to base subpath')
  assert(
    reconSrc.includes('(!stylesheet && (!loading || loading.hidden || loading.className))'),
    'reconnect.ts allows stylesheet recovery when #loading is absent (mobile)'
  )
}

// ============================================================================
// #12. Save restore rejects prototype keys, self-links, and malformed state containers
// ============================================================================
{
  const prevLS = globalThis.localStorage
  globalThis.localStorage = makeStorage()
  slots.resetStore()
  try {
    const base = firstState()
    const valid = JSON.parse(serial(base))
    const malformed = [
      { ...valid, chapter: 0 },
      { ...valid, chapter: 'toString' },
      { ...valid, chapter: 1.5 },
      { ...valid, room: 'constructor' },
      { ...valid, link: 'valueOf' },
      { ...valid, link: valid.room },
      { ...valid, link: '' },
      { ...valid, player: [] },
      { ...valid, player: { x: 0, y: 1.5, z: 1 } },
      { ...valid, player: { ...valid.player, x: NaN } },
      { ...valid, flags: null },
      { ...valid, contacts: 'home' },
      { ...valid, q: [null] },
      { ...valid, q: [{}] },
      { ...valid, q: [{ op: 'unknownOp' }] },
      { ...valid, q: [{ op: 'know' }] },
      { ...valid, q: [{ op: 'know', ids: 'home' }] },
      { ...valid, q: [{ op: 'mark', ids: [123] }] },
      { ...valid, q: [{ op: 'done' }] },
      { ...valid, q: [{ op: 'if', test: 'adult', yes: 'bad', no: [] }] },
      { ...valid, q: [{ op: 'if', test: 'adult', yes: [{ op: 'know' }], no: [] }] },
      { ...valid, q: [{ op: 'option', title: 't', text: 'x', choices: [] }] },
      { ...valid, q: [{ op: 'option', title: 't', text: 'x', choices: [['A', [{ op: 'know' }]]] }] },
      { ...valid, q: [{ op: 'move', room: 'constructor' }] },
      { ...valid, q: [{ op: 'door', to: 'toString' }] },
      { ...valid, q: [{ op: 'next', number: 0 }] },
      { ...valid, q: [{ op: 'focus', where: 'toString.p', len: 1 }] },
      { ...valid, q: [{ op: 'slate', time: NaN }] },
      { ...valid, q: [{ op: 'event', id: 'bait', data: null }] },
      { ...valid, q: [{ op: 'event', id: 'face', data: 'toString.p' }] },
    ]
    for (const bad of malformed) {
      assert.throws(() => restore(bad), /読み込めません/, 'restore must reject malformed save ' + JSON.stringify(bad.chapter ?? bad.room ?? bad.link))
    }
    const protoImport = slots.importData(JSON.stringify({
      type: 'shiomi-tide',
      v: 4,
      manual1: { payload: JSON.stringify({ v: 4, chapter: 'toString', room: 'constructor', player: {}, q: [] }), room: 'toString' }
    }))
    assert.equal(protoImport.ok, false)
    assert.equal(protoImport.reason, 'corrupt')
    assert.equal(slots.slot('manual1'), null)

    // Valid payload with prototype-key outer record.room falls back safely to state.room
    const safeImport = slots.importData(JSON.stringify({
      type: 'shiomi-tide',
      v: 4,
      manual1: { payload: serial(base), room: 'toString' }
    }))
    assert.equal(safeImport.ok, true)
    assert.equal(slots.slot('manual1').room, base.room)

    // Unreadable occupied slot is still recognized as occupied (not empty) and reported on export
    localStorage.setItem('shiomi:deep:v4:manual2', JSON.stringify({
      chapter: 1,
      room: 'home',
      payload: JSON.stringify({ ...valid, q: [{ op: 'know' }] })
    }))
    assert.equal(slots.slot('manual2'), null)
    assert.equal(slots.occupied('manual2'), true)
    assert.equal(slots.occupied('manual3'), false)
    assert.deepEqual(slots.unreadableSlots(), ['manual2'])
    assert(slotsPage(true, true).includes('読み込めない記録'))
  } finally {
    globalThis.localStorage = prevLS
    slots.resetStore()
  }
}

console.log('All regression tests passed (#1, #3, #4, #5, #6, #7, #8, #9, #10, #11, #12)')
