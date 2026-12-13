import { strict as a } from 'node:assert'
import {
  beltX,
  lowZ,
  highZ,
  low,
  high,
  pitch,
  length,
  loop,
  drive,
  linkLength,
  chain,
  floorHeight,
  onConveyor,
  numLinks,
  drumR
} from '../src/play/returnBelt.ts'
import { layout, walkAt } from '../src/play/space.js'
import { floorAt, runMotion } from '../src/play/runner.js'
import { fresh, connect } from '../src/play/director.js'
import { longestLine, roomLine } from '../src/story/places.js'
import { routes } from './routes.mjs'
const diff = (x, y, tol = 0.0001) => a(Math.abs(x - y) < tol, x + ' not near ' + y)
const distance = (p, q) => Math.hypot(...p.map((v, i) => v - q[i]))
diff(distance(chain(0).p, high), 0)
diff(distance(chain(length).p, low), 0)
diff(distance(chain(-0.001).p, chain(loop - 0.001).p), 0)
diff(linkLength * numLinks, loop)
for (let u = 0; u <= loop; u += 0.0137) {
  const f = chain(u),
    g = chain(u + 0.00001)
  diff(distance(f.p, g.p), 0.00001, 1e-8)
  diff((g.p[1] - f.p[1]) / 0.00001, Math.sin(f.angle), 0.001)
  diff((g.p[2] - f.p[2]) / 0.00001, -Math.cos(f.angle), 0.001)
}
const stage = layout('archive')
for (let z = lowZ; z < highZ; z += 0.021) {
  const f = floorAt(stage, beltX, z, Infinity, 0)
  diff(floorHeight(z), f.y)
  diff(walkAt(stage, beltX, z).y, f.y)
  a(onConveyor(beltX, z, f.y))
  a(!onConveyor(beltX, z, f.y + 0.317))
}
const complete = []
for (const rate of [10, 15, 20, 24, 30, 48, 60, 90, 120, 144]) {
  for (const assist of [true, false]) {
    const t = { offset: 0, speed: 0 }
    let displacement = 0
    for (let i = 0; i < rate * 6; i++) displacement += drive(t, i < rate * 5, false, 1 / rate)
    diff(t.speed, 0)
    diff(t.offset * Math.cos(pitch), displacement)
    complete.push(t.offset)
    const run = routes.archive_6(rate, assist)
    a.equal(run.result().n, 0)
    a(run.result().log.some((x) => x.startsWith('slide')))
    a(run.result().log.includes('cp7') && run.result().log.includes('cp8'))
    const s = fresh()
    s.room = 'archive'
    s.flags.windowBack03 = true
    const z = 24.162
    s.player = { x: beltX, z, y: floorHeight(z) + 1.574, yaw: 0, pitch: 0, child: false }
    connect(s, 'deep')
    let steps = 0
    for (let i = 0; i < rate; i++) steps += runMotion(s, 1 / rate, {}, 1, 1, assist).steps
    diff(steps, 0)
    diff(z - s.player.z, s.ambient.belt03.offset * Math.cos(pitch))
    diff(s.player.legs.base, floorHeight(s.player.z))
    connect(s, null)
    for (let i = 0; i < rate; i++) runMotion(s, 1 / rate, {}, 0, 1, assist)
    diff(s.ambient.belt03.speed, 0)
    const stopped = s.player.z
    for (let i = 0; i < rate; i++) runMotion(s, 1 / rate, {}, 0, 1, assist)
    diff(stopped, s.player.z)
    a(!s.loss)
  }
}
diff(Math.min(...complete), Math.max(...complete))
a.equal(roomLine('waiting'), '0040')
a(longestLine >= 4)
console.log('Return route: 20 timings, 92 pin joints, motor travel, passive riding, feet and braking OK')
