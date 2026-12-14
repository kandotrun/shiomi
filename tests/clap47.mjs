import assert from 'node:assert/strict'
import { layout, canStand, findTargets } from '../src/play/space.js'
import { carousel47, sole47 } from '../src/place/clockCase47.ts'
import { timing } from '../src/audio/timing.js'
import { norm, sub, pt, mat4, mat, pose } from '../src/core/math.ts'
import { tickTrial, startTrial, endTrial } from '../src/play/trials.js'
import {
  clockwork47,
  clapResult47,
  scoreTime47,
  windUp47,
  advanceTo47,
  firstRed47,
  lastRed47,
  voiceAt47,
  stop47,
  return47,
  cabinetOrigin,
  cabYaw,
  stageFloor
} from '../src/play/clap47.ts'
const game = layout('choir')
const near = (x, y, d = 0.0001) => assert(Math.abs(x - y) < d, [x, y].join(' / '))
const caption = {
  innerHTML: '',
  replaceChildren() {
    this.innerHTML = ''
  }
}
globalThis.document = {
  getElementById(k) {
    assert.equal(k, 'caption')
    return caption
  }
}
assert(voiceAt47 + timing.psaAfter <= return47)
assert(return47 + timing.psaNoreturn < stop47)
for (const t of [firstRed47, lastRed47]) {
  const q = windUp47()
  q.t = t - 0.001
  const a = clapResult47(q)
  q.t = t
  const b = clapResult47(q)
  assert.deepEqual([a, b], t === firstRed47 ? ['firstClap47', 'called47'] : ['called47', 'lastClap47'])
}
let frames = 0
const visits = [
  [1.071, 'firstClap47'],
  [2.461, 'called47'],
  [6.41, 'lastClap47'],
  [null, 'noClap47']
]
for (let assist of [true, false])
  for (let hz of [9, 12, 15, 20, 24, 25, 29, 30, 45, 48, 59, 60, 75, 90, 96, 120, 144, 165, 240]) {
    for (const [press, expected] of visits) {
      let result = null,
        calls = [],
        effects = [],
        waiting = false,
        pressed = false,
        heard = false
      const g = {
        s: {
          time: 0,
          player: { x: 1.43, z: 45.4, y: 2.315, yaw: -1.57, pitch: 0 },
          chapter: 6,
          log: [],
          room: 'choir',
          ambient: {}
        },
        options: { noMotion: hz === 25, assist, subtitles: true },
        lens: { fov: 63 },
        advance(a) {
          assert.equal(result, null)
          result = a
        },
        audio: {
          play(id) {
            effects.push(id)
          },
          speak(k) {
            calls.push(k)
          },
          preload() {},
          stopVoice() {}
        }
      }
      startTrial(g, { id: 'marionette47' })
      let q = g.trial
      let before = -1
      for (let i = 0; i < 19 * hz && !result; i++) {
        g.s.time += 1 / hz
        tickTrial(g, 1 / hz)
        const at = scoreTime47(q)
        assert(at >= before - 1e-6)
        before = at
        if (q.red) heard = true
        if (!pressed && press !== null && q.t >= press) {
          endTrial(g)
          pressed = true
          const cut = q.cutAt
          endTrial(g)
          assert.equal(q.cutAt, cut)
          assert.equal(caption.innerHTML, '')
        }
        assert(Number.isFinite(g.lens.fov))
        assert(Number.isFinite(g.s.player.yaw))
        frames++
      }
      const outcome = press === 6.41 && assist ? 'called47' : expected
      assert.deepEqual(result, { outcome, ids: [outcome] })
      assert.equal(g.s.ambient.clock47.result, outcome)
      assert.equal(effects.filter((e) => e === 'clap47').length, press === null ? 0 : 1)
      const lines = g.s.log.map((a) => a.text)
      if (outcome === 'firstClap47') {
        assert.equal(lines.length, 0)
        assert.equal(calls.length, 0)
      }
      if (press === 2.461) {
        assert.deepEqual(lines, ['ところが。'])
        assert(heard)
      }
      if (press === null) {
        assert.equal(calls.join('/'), 'psaAfter/psaNoreturn')
        assert(lines[0].endsWith('帰ってきませんでした。'))
      }
    }
  }
const inverse = mat4.invert(mat(), pose(cabinetOrigin, cabYaw))
let poses = 0
for (const [to, result] of visits) {
  const t = to ?? stop47
  for (let total = 0.01; total < t + 3.23; total += 0.0143) {
    const state = { at: Math.min(t, total), after: total < t ? -1 : total - t, result: total < t ? undefined : result }
    let low = Infinity,
      boots = 0,
      hingeX,
      headX,
      toeX
    carousel47(
      game,
      (id, m, o) => {
        assert(m.every(Number.isFinite))
        const local = mat4.multiply(mat(), inverse, m)
        if (id === 'boot') {
          low = Math.min(low, sole47(local))
          toeX = local[12]
          boots++
          assert(o?.occluder[3] > 0)
        }
        if (id === 'gate47') {
          hingeX = pt(local, 0.281, 0, 0)[0]
          near(hingeX, 0.972)
          if (local[14] > 0.166) assert(local[12] - headX > 0.119, 'clears the opening door')
        }
        if (id === 'kidFace') headX = local[12]
      },
      { clock47: state }
    )
    assert.equal(boots, 2)
    assert(toeX !== undefined && hingeX !== undefined)
    near(low, stageFloor + clockwork47(state.at, state.after, state.result).hop)
    poses++
  }
}
const item = game.things.find((t) => t.id === 'box47')
let sightlines = 0
for (let x = 0.49; x < 3.041; x += 0.079)
  for (let z = 43.571; z < 47.15; z += 0.069) {
    if (!canStand(game, x, z)) continue
    const eye = [x, 2.315, z],
      player = { x, y: eye[1], z }
    const found = findTargets({ room: 'choir', player, flags: { tune46: true } }, eye, norm(sub(item.p, eye)), (r, k) =>
      k === 'box47' ? {} : null
    )
    if (!found) continue
    for (let i = 0; i <= 21; i++) {
      const [u, v] = advanceTo47(x, z, i / 21)
      assert(canStand(game, u, v), [x, z, i, u, v].join(' '))
      sightlines++
    }
  }
assert(sightlines > 12000)
console.log(
  frames + ' frames, ' + poses + ' clock poses and ' + sightlines + ' approaches; four versions of the call verified.'
)
