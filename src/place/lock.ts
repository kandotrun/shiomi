// Camera for the latch is level with the two fish when the shafts align.
// The two leaves are staggered in depth, so a camera a little above the
// line would make a correct answer look like a near miss.
import { type Mesh, M } from '../graphics/mesh.ts'
import { type Stage, brass, gun } from './stage.ts'
import { type mat4, pose, half, PI, sin, smooth, clamp } from '../core/math.ts'
import { catchGlass } from './genkan.ts'
import { roomKey, nameTag } from './latch.ts'
import { P } from './type.ts'
import { lift00, lifts } from '../play/copyHand.ts'
export const latchEye = 1.123,
  latchZ = 1.871,
  latchField = 0.692
export function twoFish(g: Stage) {
  g.push().detail(40)
  g.box(0, 1.09, 0.761, 3.413, 2.319, 0.181, M(13, 0x845733, 0.819, 0.467), 0.01)
  g.light(-0.326, 1.539, 1.463, 0xffd89c, 0.869, [0.173, 0.109, 0.196])
  g.light(0.442, 0.862, 1.427, 0xdaeeff, 0.271, 0.169)
  g.light(-0.067, 1.196, 1.812, 0xffffe4, 0.082, 0.171)
  g.pop()
}
function blade(g: Mesh, old: boolean) {
  g.push(0, 0, 0, half + 0.164)
  roomKey(g, old, false)
  g.pop()
}
function tag(g: Mesh, old: boolean) {
  g.push(0, 0, 0.002, -0.034, half, 0)
  g.push(0, 0, 0, -0.232)
  nameTag(g, old)
  g.pop().pop()
}
function fingers(g: Mesh) {
  g.print(0, 0, 0, 0.117, 0.149, M(32 + P.pane00, 0xffffff, 1, 0.773, 0.012, 0.081, 53))
}
export const latchParts = {
  rightLeaf00: (g: Mesh) => catchGlass(g, 1),
  keySide00: (g: Mesh) => blade(g, true),
  keyFace00: (g: Mesh) => blade(g, false),
  redTag00: (g: Mesh) => tag(g, true),
  yellowTag00: (g: Mesh) => tag(g, false),
  handPane00: fingers
}
type Put = (id: string, m: mat4) => void
type Hand = { macro?: { values: number[]; oldKey?: boolean } }
export function openingMotion(g: Stage, put: Put, opt: Hand) {
  if (g.id !== 'catch00' || !opt.macro) return
  const { values: v, oldKey } = opt.macro
  const [a, b] = lifts(v)
  const left = a * lift00,
    right = b * lift00
  put('rightLeaf00', pose([0.536, right, 1]))
  put('leftLeaf00', pose([-0.536, left, 1.117]))
  // One impression on the far side of the panel, appearing in the path
  // of the player's previous lift. The held key and enamel tag can swing
  // independently; gravity keeps the tag pointed at the ground.
  for (let i = 0; i < 2; i++) {
    const f = clamp(v[i + 2] || 0)
    if (f > 0.009)
      put(
        'handPane00',
        pose(
          [i ? 0.216 : -0.198, 1.203 + (i ? right : left) - 0.061 * (1 - f), i ? 1.02 : 1.137],
          0,
          0,
          i ? -0.271 : 0.222,
          [f * f, f, 1]
        )
      )
  }
  const twist = (a - b) * 0.142
  put(oldKey ? 'keySide00' : 'keyFace00', pose([-0.039, 0.974 + left, 1.286], 0, 0, half + twist))
  put(
    oldKey ? 'redTag00' : 'yellowTag00',
    pose([-0.039, 0.974 + left, 1.296], 0, 0, half + 0.792 + 0.231 * sin((a + b) * 1.471))
  )
}
