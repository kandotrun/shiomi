// Record the renderer itself. This is an offline build tool, not an app
// which embeds a browser. All WebGL command translation happens before
// timing, on the same scene, shaders, lights, pass order and mesh planner.
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import sharp from 'sharp'
import { Renderer, camera } from '../../src/graphics/render.js'
import { lookAt, PI } from '../../src/core/math.ts'
import { compile } from './compile.mjs'
export const defaults = [
  [5.14, 1.59, 10.1, 5.114, 1.19, 17.8],
  [5.125, 1.6, 13.21, 7.184, -1.17, 18.011],
  [5.168, 2.659, 16.74, 5.171, 0.014, 20.331],
  [5.269, 1.481, 19.237, 3.061, -0.951, 19.81],
  [5.26, 1.586, 21.661, 5.28, 0.101, 26.731],
  [5.161, 2.51, 23.731, 5.268, 1, 27.61]
]
const args = JSON.parse(process.env.SCENE || '{}')
const {
  a = 'harbor',
  b = null,
  width = 1920,
  height = (width * 9) / 16,
  n = 64,
  frames = 16,
  points = defaults,
  fov = 65,
  opts = { geometry: 'epic', flags: { embark: true } }
} = args
const root = process.env.TRACE || '.work/metal'
const resourceDir = path.join(root, 'data')
fs.mkdirSync(resourceDir, { recursive: true })
function store(bytes) {
  const name = createHash('sha256').update(bytes).digest('hex').slice(0, 24) + '.bin'
  const dest = path.join(resourceDir, name)
  if (!fs.existsSync(dest)) fs.writeFileSync(dest, bytes)
  return 'data/' + name
}
globalThis.Image = class {
  set src(file) {
    this.path = file
    sharp(file)
      .metadata()
      .then(
        ({ width, height }) => {
          this.width = width
          this.height = height
          this.onload()
        },
        (err) => this.onerror(err)
      )
  }
}
globalThis.document = {
  createElement() {
    return {
      getContext() {
        return this
      },
      drawImage(img, x, y, width, height) {
        this.picture = { path: img.path, crop: { left: x, top: y, width, height } }
      }
    }
  }
}
const out = {
  width,
  height,
  area: a,
  geometry: opts.geometry,
  frames: [],
  programs: [],
  textures: [],
  buffers: [],
  arrays: [],
  warm: frames,
  count: n
}
let next = 0
const programTable = [],
  textureTable = []
const states = new Set(),
  mapTex = [],
  bind = (t) => unit + ':' + t
let unit = 0,
  vb,
  pass,
  sequence,
  framebuffer = null,
  shader,
  depth = true,
  zfar = 1,
  src = 0,
  dst = 0,
  clear = [0, 0, 0, 0],
  clearing = false
const canvas = { width, height, getContext: () => gl }
const empty = { attributes: [] }
let vao = empty
function uniforms(src) {
  return [...src.matchAll(/\buniform\s+(?:(?:lowp|mediump|highp)\s+)?(\w+)\s+([^;]+);/g)].flatMap((m) =>
    m[2].split(',').map((k) => k.trim().split('[')[0])
  )
}
function vertexState(v) {
  if (v.id != null) return v.id
  const attributes = v.attributes.flatMap((a, loc) => (a ? [{ ...a, loc, buffer: a.buffer.id }] : []))
  v.id = out.arrays.length
  out.arrays.push({ attributes, index: v.elements?.id ?? -1 })
  return v.id
}
function values(stage) {
  const bytes = Buffer.alloc(stage.bytes)
  for (const { name, type, offset, array_stride } of stage.layout) {
    const data = shader.values[name]
    const count = type === 'mat4' ? 16 : type.endsWith('4') ? 4 : type.endsWith('3') ? 3 : type.endsWith('2') ? 2 : 1
    if (!data) continue
    for (let j = 0; j < data.length; j++) {
      const p = offset + (array_stride || count * 4) * Math.floor(j / count) + 4 * (j % count)
      if (type === 'int') bytes.writeInt32LE(data[j], p)
      else bytes.writeFloatLE(data[j], p)
    }
  }
  return bytes.toString('base64')
}
function reads(stage) {
  return stage.slots.map(({ name, type, index }) => {
    const loc = shader.values[name]?.[0] || 0
    let id = mapTex[loc + ':' + (type === 'sampler2DArray' ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D)]?.id
    if (id == null) throw Error('Unbound ' + name + ' at ' + loc)
    return [index, id]
  })
}
function draw(count, instances, format, offset) {
  if (!sequence) return
  if (!pass) {
    pass = {
      colors: framebuffer?.colors.map((t) => t.id) ?? [-1],
      z: framebuffer?.depth?.id ?? -1,
      clear: clearing ? clear : null,
      batches: []
    }
    sequence.push(pass)
    clearing = false
  }
  const program = programTable[shader.id]
  let batch = pass.batches.at(-1)
  if (!batch || batch.rev !== next) {
    batch = {
      rev: next,
      program: shader.id,
      vs: values(program.vs),
      fs: values(program.fs),
      vsTex: reads(program.vs),
      fsTex: reads(program.fs),
      blend: states.has(gl.BLEND) ? [src, dst] : null,
      depth: states.has(gl.DEPTH_TEST) ? (depth ? 2 : 1) : 0,
      zfar,
      draws: []
    }
    pass.batches.push(batch)
  }
  batch.draws.push([vertexState(vao), count, instances, format, offset])
}
const noop = () => {}
const api = {
  NO_ERROR: 0,
  TEXTURE0: 0,
  TEXTURE8: 8,
  COLOR_BUFFER_BIT: 1,
  DEPTH_BUFFER_BIT: 2,
  getParameter() {
    return 16
  },
  getExtension(k) {
    return { TEXTURE_MAX_ANISOTROPY_EXT: 'anisotropy', MAX_TEXTURE_MAX_ANISOTROPY_EXT: 'anisotropyMaximum' }
  },
  createProgram() {
    return { sources: {}, values: {} }
  },
  createShader(stage) {
    return { stage }
  },
  shaderSource(s, text) {
    s.text = text
  },
  compileShader: noop,
  deleteShader: noop,
  attachShader(p, s) {
    p.sources[s.stage] = s.text
  },
  getShaderParameter() {
    return true
  },
  linkProgram(p) {
    let dir = path.join(root, 'compile')
    const vs = compile(p.sources.VERTEX_SHADER, 'vert', dir),
      fs = compile(p.sources.FRAGMENT_SHADER, 'frag', dir)
    p.id = programTable.length
    programTable.push({ vs, fs })
    p.names = [...new Set(Object.values(p.sources).flatMap(uniforms))]
    out.programs.push([vs, fs].map(({ entry, inputs, code }) => ({ entry, inputs, code })))
  },
  getProgramParameter(p, key) {
    return key === gl.ACTIVE_UNIFORMS ? p.names.length : true
  },
  getActiveUniform(p, i) {
    return { name: p.names[i] }
  },
  getUniformLocation(p, name) {
    return name
  },
  useProgram(p) {
    shader = p
    next++
  },
  createVertexArray() {
    return { attributes: [] }
  },
  bindVertexArray(a) {
    vao = a || empty
  },
  createBuffer() {
    return {}
  },
  bindBuffer(target, buf) {
    if (target === gl.ARRAY_BUFFER) vb = buf
    else vao.elements = buf
  },
  bufferData(target, data, usage) {
    const t = target === gl.ARRAY_BUFFER ? vb : vao.elements
    let view = Buffer.from(data.buffer, data.byteOffset, data.byteLength)
    t.id = out.buffers.length
    if (usage === gl.STREAM_DRAW) {
      vao.id = null
      out.buffers.push({ inline: view.toString('base64') })
    } else out.buffers.push({ file: store(view) })
  },
  vertexAttribPointer(k, size, type, normalized, stride, base) {
    vao.attributes[k] = { size, stride, base, buffer: vb, rate: 0 }
  },
  enableVertexAttribArray: noop,
  vertexAttribDivisor(i, rate) {
    vao.attributes[i].rate = rate
  },
  createTexture() {
    const id = textureTable.length,
      t = { id, layers: [], params: {} }
    textureTable.push(t)
    return t
  },
  activeTexture(i) {
    unit = i
  },
  bindTexture(target, t) {
    mapTex[bind(target)] = t
    next++
  },
  texStorage2D(t, mips, fmt, w, h) {
    Object.assign(mapTex[bind(t)], { fmt, mips, w, h, d: 1 })
  },
  texStorage3D(t, mips, fmt, w, h, d) {
    Object.assign(mapTex[bind(t)], { fmt, mips, w, h, d })
  },
  texImage2D(t, l, fmt, a, b, img, format, type, pixels) {
    let tx = mapTex[bind(t)]
    if (pixels) {
      Object.assign(tx, { fmt: 'RGBA8', mips: 1, w: a, h: b, d: 1, image: store(pixels) })
      return
    }
    Object.assign(tx, { fmt: 'RGBA8', mips: 1, w: img.width, h: img.height, d: 1 })
    tx.layers[0] = { path: img.path }
  },
  texSubImage3D(t, l, x, y, i, w, h, depth, fmt, type, img) {
    mapTex[bind(t)].layers[i] = img.picture || { path: img.path }
  },
  texParameteri(t, k, v) {
    mapTex[bind(t)].params[k] = v
  },
  texParameterf(t, k, v) {
    mapTex[bind(t)].params[k] = v
  },
  generateMipmap(t) {
    let tx = mapTex[bind(t)]
    tx.mips = 1 + Math.floor(Math.log2(Math.max(tx.w, tx.h)))
  },
  createFramebuffer() {
    return { colors: [] }
  },
  framebufferTexture2D(f, c, t, tex) {
    if (c === gl.DEPTH_ATTACHMENT) framebuffer.depth = tex
    else framebuffer.colors[c === gl.COLOR_ATTACHMENT0 ? 0 : 1] = tex
  },
  checkFramebufferStatus() {
    return gl.FRAMEBUFFER_COMPLETE
  },
  bindFramebuffer(t, f) {
    if (framebuffer !== f) pass = null
    framebuffer = f
  },
  drawArrays(t, start, length) {
    draw(length, 1, 0, start)
  },
  drawArraysInstanced(t, start, length, k) {
    draw(length, k, 0, start)
  },
  drawElements(t, length, kind, base) {
    draw(length, 1, kind === gl.UNSIGNED_INT ? 4 : 2, base)
  },
  drawElementsInstanced(t, length, kind, base, k) {
    draw(length, k, kind === gl.UNSIGNED_INT ? 4 : 2, base)
  },
  depthMask(m) {
    depth = m
    next++
  },
  depthRange(a, b) {
    if (a !== 0) throw Error('Depth range')
    zfar = b
    next++
  },
  enable(k) {
    states.add(k)
    next++
  },
  disable(k) {
    states.delete(k)
    next++
  },
  clearColor(...c) {
    clear = c
  },
  clear() {
    pass = null
    clearing = true
  },
  blendFunc(s, d) {
    src = s
    dst = d
    next++
  },
  getError() {
    return 0
  },
  viewport: noop,
  deleteBuffer: noop,
  deleteVertexArray: noop,
  deleteTexture(t) {
    if (t) t.dead = true
  },
  deleteFramebuffer: noop,
  clearDepth: noop,
  depthFunc: noop,
  flush: noop,
  readBuffer: noop,
  drawBuffers: noop
}
const gl = new Proxy(api, {
  get(obj, key) {
    if (key in obj) return obj[key]
    if (key.startsWith('uniform'))
      return (name, ...x) => {
        if (!name) return
        shader.values[name] = key.endsWith('v') ? Array.from(x.at(-1)) : x
        next++
      }
    if (key === key.toUpperCase()) return key
    throw Error('Unsupported ' + key)
  }
})
const r = new Renderer(canvas, { quality: opts.quality ?? 0 })
r.geometry = opts.geometry
await r.init(() => {}, true)
const [A, B] = await Promise.all([r.load(a), b ? r.load(b) : null])
r.resize(width, height, opts.quality ?? 0)
for (let i = -frames; i < n; i++) {
  sequence = []
  pass = null
  const o = { time: 1 + i / 60, open: b ? 1 : 0, temporal: true, ...opts }
  let u = Math.max(0, i / n) * (points.length - 1),
    k = Math.min(points.length - 2, Math.floor(u)),
    f = u - k
  let pose = points[k].map((v, j) => v + (points[k + 1][j] - v) * f)
  let pos = pose.slice(0, 3),
    [ry, rx] = lookAt(pos, pose.slice(3, 6))
  pos[1] += Math.sin(i * 0.253) * 0.026
  r.draw(camera(pos, ry, rx, (fov * PI) / 180, width / height), A, B, o)
  out.frames.push({ visible: r.stats.submitted, total: r.stats.total, passes: sequence })
}
for (const t of textureTable) {
  const { layers, dead, ...desc } = t
  if (dead) {
    out.textures.push(null)
    continue
  }
  if (layers.length) {
    const data = Buffer.alloc(t.w * t.h * 4 * t.d)
    if (layers.length !== t.d) throw Error('Missing layer')
    let at = 0
    async function decode() {
      while (at < layers.length) {
        const index = at++,
          l = layers[index]
        let pipe = sharp(l.path)
        if (l.crop) pipe = pipe.extract(l.crop)
        let buf = await pipe.resize(t.w, t.h, { fit: 'fill' }).ensureAlpha().raw().toBuffer()
        if (buf.length !== t.w * t.h * 4) throw Error(l.path)
        buf.copy(data, index * t.w * t.h * 4)
      }
    }
    await Promise.all(Array.from({ length: 5 }, decode))
    desc.image = store(data)
  }
  out.textures.push(desc)
}
const manifest = JSON.stringify(out)
fs.writeFileSync(path.join(root, process.argv[2] || 'record.json'), manifest)
const first = out.frames[frames]
console.log(
  out.geometry,
  first.total,
  first.visible,
  first.passes.length,
  'passes',
  out.arrays.length,
  'layouts',
  out.buffers.length,
  'buffers',
  Math.round(manifest.length / 1e6) + ' MB trace'
)
