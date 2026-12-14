// Compare the actual fragment program's clipped lengths to ray marching.
// Run separately on a Chromium installation with WebGL 2.
import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'
import { objectFS } from '../src/graphics/glsl.ts'
const source =
  objectFS.slice(objectFS.indexOf('void cutAir('), objectFS.indexOf('float ripple=abs(F.w);')) +
  'return vec3(span.y-span.x); }'
const browser = await chromium.launch(
  process.env.GAME_CHROME ? { executablePath: process.env.GAME_CHROME } : { args: ['--enable-unsafe-swiftshader'] }
)
try {
  const p = await browser.newPage()
  const proof = await p.evaluate((source) => {
    const w = 256,
      h = 16
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const gl = canvas.getContext('webgl2', { antialias: false, depth: false })
    const program = gl.createProgram()
    function shader(type, code) {
      const v = gl.createShader(type)
      gl.shaderSource(v, code)
      gl.compileShader(v)
      if (!gl.getShaderParameter(v, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(v))
      gl.attachShader(program, v)
    }
    shader(
      gl.VERTEX_SHADER,
      '#version 300 es\nvoid main(){vec2 c=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(c,0.,1.);}'
    )
    shader(
      gl.FRAGMENT_SHADER,
      '#version 300 es\nprecision highp float;precision highp int;uniform highp sampler2D rays;out highp uvec4 pix;\n' +
        source +
        'void main(){ivec2 s=ivec2(gl_FragCoord.xy);s.x*=3;vec4 a=texelFetch(rays,s,0),b=texelFetch(rays,s+ivec2(1,0),0),c=texelFetch(rays,s+ivec2(2,0),0);vec3 f=glowPath(a.xyz,normalize(b.xyz),a.w,vec4(0.,0.,0.,c.x),vec4(0.,0.,c.y,c.z),vec4(0.,0.,0.,b.w));uint v=floatBitsToUint(f.x);pix=uvec4(v,v>>8,v>>16,v>>24)&255u;}'
    )
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    const fb = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
    const texture = () => {
      const e = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, e)
      for (let par of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, par, gl.NEAREST)
      return e
    }
    const len = texture()
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8UI, w, h)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, len, 0)
    texture()
    let seed = 18407
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const rays = new Float32Array(w * h * 12)
    for (let i = 0; i < w * h; i++) {
      const a = 0.01 + rand() ** 2 * 1.6,
        L = 1 + rand() * 11,
        b = 0.02 + rand() * 3
      const z = L * (rand() * 2 - 0.5),
        x = (rand() - 0.5) * 7,
        y = (rand() - 0.5) * 5
      const dz = L * rand() - z
      const axis = (i >> 1) % 10
      const v =
        axis === 0
          ? [1, 0, 0]
          : axis === 1
            ? [0, 0, dz > 0 ? 1 : -1]
            : axis === 2
              ? [((b - a) / L) * Math.sqrt(1.26), 0, 1]
              : [-x + rand() - 0.5, -y + rand() - 0.5, dz]
      rays.set([x, y, z, 0.2 + rand() * 19, ...v, i % 2 ? 1 : -1, a, L, b, 0], i * 12)
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w * 3, h, 0, gl.RGBA, gl.FLOAT, rays)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    const pix = new Float32Array(w * h)
    gl.readPixels(0, 0, w, h, gl.RGBA_INTEGER, gl.UNSIGNED_BYTE, new Uint8Array(pix.buffer))
    if (gl.getError()) throw Error('webgl')
    let hits = [0, 0],
      worst = 0
    for (let i = 0; i < w * h; i++) {
      const [x, y, z, d, u, v, t, sign, a, L, b] = rays.subarray(i * 12)
      const samples = 3072,
        stride = d / samples,
        norm = Math.hypot(u, v, t)
      let n = 0
      for (let k = 0; k < samples; k++) {
        const q = ((k + 0.5) * stride) / norm
        let h = (z + q * t) / L
        if (h < 0 || h > 1) continue
        const r = a + (b - a) * h,
          X = x + q * u,
          Y = y + q * v
        if (sign < 0 ? Math.abs(X) < r && Math.abs(Y) < r * 0.75 : X * X + Y * Y < 1.26 * r * r) n++
      }
      if (n) hits[i % 2]++
      const err = Math.abs(pix[i] - n * stride)
      if (!(err <= stride + 0.0011))
        throw Error(JSON.stringify([i, pix[i], n * stride, stride, [...rays.subarray(i * 12, i * 12 + 11)]]))
      worst = Math.max(worst, err)
    }
    return { count: w * h, hits, worst }
  }, source)
  assert(proof.hits.every((n) => n > 600))
  console.log('WebGL finite shafts', proof)
} finally {
  await browser.close()
}
