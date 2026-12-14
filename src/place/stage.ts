import { Mesh, M, lamp, tint, solid, trace } from '../graphics/mesh.ts'
import {
  mat,
  mat4,
  dir,
  pt,
  linear,
  mul,
  rand,
  X,
  Y,
  Z,
  zero,
  PI,
  TAU,
  half,
  min,
  max,
  abs,
  sin,
  cos,
  atan2,
  norm,
  ceil
} from '../core/math.ts'
import type { V2, V3, V4, Color, Scale } from '../core/math.ts'
export type LightProbe = [number, number, number, number, number, number, number, number, number]
export interface SetDesign {
  build: (g: Stage) => void
  density?: number
  width?: number
  seed?: number
  arrival?: V2
  amb?: V3
  fog?: V4
  wind?: V2
  water?: number
  headroom?: number
  route?: { kill: number }
  spill?: V3
  probes?: LightProbe[]
  sky?: V4
  rain?: V4
  mini?: boolean
  sea?: boolean
  macro?: boolean
  ocean?: boolean
  drift?: boolean
  precise?: boolean
  reflections?: boolean
  outdoor?: boolean
}
// 'soft' blocks the player's body, but is transparent to interaction rays.
export type Barrier = 'soft' | 'solid' | 'climb' | 'traverse' | 'vault' | 'stair' | 'rail' | 'glass'
export type Footing = 'rim' | 'wood' | 'wet' | 'hard' | 'vinyl'
export type Surface = { x: number; z: number; w: number; d: number; y: number; tag: Footing; slope?: number }
export type Block = {
  x: number
  z: number
  w: number
  d: number
  h: number
  y: number
  c: number
  s: number
  type: Barrier
}
export type Lamp = { p: V3; c: V3; r: V3; specular: number; sun: number }
export type Beam = { a: V3; b: V3; w: number; h: number; c: V3; ripple: number; until: string; film?: boolean }
export type Flare = { p: V3; c: V3; r: number; style: number; until?: string }
export type Usable = { id: string; p: V3; r: number; reach: number; flags: number; view?: { centre: V3; radius: V3 } }
export type Safe = { p: V3; target: V3; r: number; name: string }
export type Coaching = { p: V3; w: number; d: number; hint: string; test: string; floorY?: number }
export type Piece = { id: string; mesh: string; matrix: Float32Array; p: V3 }
export type Phase = { test: string; mesh: string; surfaces: Surface[]; blocks: Block[]; matrix: Float32Array; drop: V3 }
export type Region = { id: string; x: number; z: number; w: number; d: number }
export type Gloss = { count: number; centres: number[]; lo: number[]; hi: number[]; maps: WebGLTexture[] }
// Materials share measured texels but can be dyed or worn in different ways.
export const ink = M(0, 0x26282b, 0.36, 0.37, 0.34),
  rubber = M(8, 0x282624, 0.34, 0.64),
  gun = M(0, 0xd6cfba, 0.48, 0.42, 0.7),
  brass = M(1, 0xcf9756, 0.26, 0.32, 0.71),
  chrome = M(1, 0xeff6fd, 0.24, 0.2, 0.81),
  fuse = M(6, 0x80786d, 0.51, 0.51, 0.51),
  rust = M(4, 0xd2afa1, 0.6, 0.64, 0.38),
  zinc = M(3, 0xc7dbc5, 0.85, 0.44, 0.49),
  copper = M(0, [1.48, 0.96, 0.67], 0.3, 0.35, 0.69),
  coal = M(1, 0x393b3f, 0.45, 0.22, 0.25),
  red = M(2, 0xca3824, 0.48, 0.43, 0.15),
  cream = M(10, [1.019, 0.994, 0.884], 1.01, 0.39, 0.167),
  ivory = M(1, 0xf7e8bc, 0.52, 0.31, 0.15),
  fire = M(2, 0xfdd772, 0.6, 0.34, 0.12),
  chalk = M(12, 0xfefdf1, 1.8, 0.66),
  enamel = M(1, [1.19, 1.16, 1.04], 0.27, 0.26, 0.1),
  wood = M(13, 0xe6c797, 1, 0.48),
  bark = M(13, 0x956f46, 0.82, 0.52),
  walnut = M(14, [1.4, 1.55, 1.74], 0.86, 0.36),
  green = M(5, 0x98959e, 1.98, 0.36, 0.43),
  marine = M(2, 0x5b817e, 2.02, 0.4, 0.33),
  hull = M(3, 0x9da19d, 2.4, 0.45, 0.51),
  rail = M(5, 0xd9be86, 0.9, 0.46, 0.4),
  paper = M(18, [1.15, 1.28, 1.55], 0.65, 0.6),
  cloth = M(17, 0xf7e6c9, 0.35, 0.75),
  blue = M(2, 0x3b5f81, 1.2, 0.43, 0.26),
  bakelite = M(1, 0x202123, 0.32, 0.14, 0.12),
  ochre = M(18, [1.21, 1.09, 0.53], 0.44, 0.55),
  tide = M(7, 0x8d9a9a, 1.18, 0.24, 0.5, 0, 1)
export const glass = M(1, 0x405152, 0.84, 0.16, 0.74)
export class Stage extends Mesh {
  lines: import('../play/line.ts').FallLine[] = []
  lineset(id: string, at: V3, dir: number, length = 5.48, rest = -0.351, end = 0.417, width = 0.691, across = false) {
    this.lines.push({ id, at, dir, length, rest, end, width, across })
    this.actor(id, 'hanger', ...at, across ? Math.PI / 2 : 0)
  }
  screens: import('../graphics/screens.ts').Screen[] = []
  screen(axis: 0 | 1 | 2, x: number, y: number, z: number, w: number, h: number) {
    this.screens.push({ axis, at: this.at(x, y, z), halfA: w * 0.5, halfB: h * 0.5 })
  }
  readonly id: string
  readonly def: SetDesign
  readonly rng: ReturnType<typeof rand>
  readonly layoutOnly: boolean
  readonly isSea: boolean
  readonly ambient: V3
  readonly fog: V4
  water: number
  hazeLights: Beam[]
  lights: Lamp[]
  glows: Flare[]
  colliders: Block[]
  things: Usable[]
  actors: Piece[]
  points: Record<string, V3>
  regions: Region[]
  phases: Phase[]
  walk: Surface[]
  checks: Safe[]
  coaching: Coaching[]
  readonly outdoor: boolean
  readonly route: { kill: number } | null
  readonly reflections: boolean
  field: Gloss = { count: 0, centres: [], lo: [], hi: [], maps: [] }
  constructor(id: string, definition: SetDesign, layoutOnly = false) {
    super(layoutOnly ? 0 : definition.density || 32)
    this.id = id
    this.def = definition
    this.physicalUV = definition.precise !== false
    this.rng = rand(definition.seed || 1975)
    this.layoutOnly = layoutOnly
    this.isSea = !!definition.sea
    this.ambient = definition.amb || (this.isSea ? [0.032, 0.056, 0.065] : [0.11, 0.087, 0.078])
    this.fog = definition.fog || (this.isSea ? [0.016, 0.054, 0.062, 0.035] : [0.163, 0.097, 0.052, 0.021])
    this.water = definition.water ?? (this.isSea ? 0.017 : -100)
    this.hazeLights = []
    this.lights = []
    this.glows = []
    this.colliders = []
    this.things = []
    this.actors = []
    this.points = {}
    this.regions = []
    this.phases = []
    this.walk = []
    this.checks = []
    this.coaching = []
    this.outdoor = !!definition.outdoor
    this.route = definition.route || null
    this.reflections = definition.reflections !== false
  }
  light(x: number, y: number, z: number, color: Color, power = 1, r: Scale = 0.1, specular = 1, sun = 0) {
    this.lights.push({
      p: sun ? norm(dir(this.matrix, x, y, z)) : this.at(x, y, z),
      c: mul(linear(color), power),
      r: typeof r === 'number' ? [r, r, r] : r,
      specular,
      sun
    })
    return this
  }
  shaft(a: V3, b: V3, w: number, h: number, c: Color, amount = 0.1, ripple = 0.0, until = '', film = false) {
    // Visible cones of dust. End the beam at its real receiver within the room.
    this.hazeLights.push({ a: this.at(...a), b: this.at(...b), c: mul(linear(c), amount), w, h, ripple, until, film })
    return this
  }
  glow(x: number, y: number, z: number, c: Color, r = 0.16, power = 0.5, style = 0, until?: string) {
    this.glows.push({ p: this.at(x, y, z), c: mul(linear(c), power), r, style, until })
    return this
  }
  block(x: number, z: number, w: number, d: number, h = 3, y = 0, type: Barrier = 'solid') {
    let M = this.matrix,
      [a, b, c] = this.at(x, y, z),
      r = atan2(M[8], M[10]),
      A = M[0] ** 2 + M[2] ** 2,
      B = M[8] ** 2 + M[10] ** 2
    this.colliders.push({
      x: a,
      z: c,
      w: w * Math.sqrt(A) * 0.5,
      d: d * Math.sqrt(B) * 0.5,
      h: h + b,
      y: b,
      c: cos(r),
      s: sin(r),
      type
    })
    return this
  }
  // Allowed floor rectangles keep the user on built surfaces; steps overlap in height.
  floor(x: number, z: number, w: number, d: number, y = 0, tag: Footing = 'hard') {
    const a = this.at(x, 0, z),
      M = this.matrix
    this.walk.push({
      x: a[0],
      z: a[2],
      w: 0.5 * (abs(M[0]) * w + abs(M[8]) * d),
      d: 0.5 * (abs(M[2]) * w + abs(M[10]) * d),
      y: y + a[1],
      tag
    })
    return this
  }
  safe(x: number, y: number, z: number, lookX: number, lookY: number, lookZ: number, r = 1.11, name = '') {
    this.checks.push({ p: this.at(x, y, z), target: this.at(lookX, lookY, lookZ), r, name })
    return this
  }
  lesson(x: number, z: number, w: number, d: number, hint: string, test = '', height?: number) {
    this.coaching.push({
      p: this.at(x, 0, z),
      w: w / 2,
      d: d / 2,
      hint,
      test,
      floorY: height == null ? undefined : this.at(x, height, z)[1]
    })
    return this
  }
  pin(id: string, x: number, y: number, z: number) {
    this.points[id] = this.at(x, y, z)
    return this
  }
  item(id: string, x: number, y: number, z: number, r = 0.2, reach = 1.9, flags = 0) {
    this.things.push({ id, p: this.at(x, y, z), r, reach, flags })
    return this.pin(id, x, y, z)
  }
  // Small mechanisms have just one inspection side. Aiming through the
  // back of their enclosure would hide the moving parts during the closeup.
  inspect(id: string, centre: V3, radius: V3) {
    const thing = this.things.find((q) => q.id === id)
    if (!thing) throw new Error('Unplaced inspection ' + id)
    thing.view = { centre, radius }
    return this
  }
  // A layer may also remove a route (a lifted bridge or a closed fire door).
  phase(
    test: string,
    mesh: string,
    point: V3,
    yaw: number,
    shape: ((g: this) => void) | null = null,
    drop: V3 = [0, -6, 0],
    size: Scale = 1
  ) {
    const n = this.walk.length,
      i = this.colliders.length
    this.push(...point, yaw, 0, 0, size)
    if (shape) shape(this)
    const surfaces = this.walk.splice(n),
      blocks = this.colliders.splice(i)
    this.phases.push({ test, mesh, surfaces, blocks, matrix: new Float32Array(this.matrix), drop })
    return this.pop()
  }
  // Instanced pieces: state drivers live in play/production, artists define object space here.
  actor(id: string, mesh: string, x: number, y: number, z: number, ry = 0, rx = 0, rz = 0, size: Scale = 1) {
    this.actors.push({
      id,
      mesh,
      matrix: new Float32Array(this.push(x, y, z, ry, rx, rz, size).matrix),
      p: this.at(0, 0, 0)
    })
    return this.pop()
  }
  tag(id: string, x: number, z: number, w: number, d: number) {
    let [a, _, c] = this.at(x, 0, z)
    this.regions.push({ id, x: a, z: c, w: w / 2, d: d / 2 })
    return this
  }
  override grid(...args: Parameters<Mesh['grid']>): this {
    return this.layoutOnly ? this : super.grid(...args)
  }
}
export function makeSet(id: string, def: SetDesign, layout = false) {
  let s = new Stage(id, def, layout)
  def.build(s)
  if (!layout) s.pack(def.width || 1536)
  return s
}
