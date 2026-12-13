// The native probe uses the exact GLSL submitted to WebGL. Keep all changes
// to platform conventions outside of game/material code.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
const uniforms = /\buniform\s+(?:(?:lowp|mediump|highp)\s+)?(\w+)\s+([^;]+);/g
const tool = (name) => (process.env.MSL_TOOLS ? path.join(process.env.MSL_TOOLS, name) : name)
function run(name, args) {
  try {
    return execFileSync(tool(name), args, { encoding: 'utf8', maxBuffer: 4194304 })
  } catch (e) {
    console.log(e.stdout?.slice(0, 1200))
    throw e
  }
}
export function compile(src, stage, dir) {
  const vert = stage === 'vert'
  const textures = []
  const fields = []
  let body = src
    .replace(/^#version[^\n]+/, '')
    .replace(/\bprecision\s+\w+\s+\w+\s*;/g, '')
    .replace(uniforms, (_, type, names) => {
      let samplers = ''
      for (const name of names.split(',').map((x) => x.trim())) {
        if (type.startsWith('sampler')) {
          let index = textures.length
          textures.push({ name, type, index })
          samplers += 'layout(set=0,binding=' + index + ') uniform ' + type + ' ' + name + ';\n'
        } else fields.push(type + ' ' + name + ';')
      }
      return samplers
    })
  const header =
    '#version 450\n' +
    (fields.length ? 'layout(std140,set=0,binding=0) uniform Params {\n' + fields.join('\n') + '\n};\n' : '')
  body = body.replaceAll('gl_VertexID', 'gl_VertexIndex').replaceAll('gl_InstanceID', 'gl_InstanceIndex')
  if (vert) {
    body = body.replace(/void\s+main\s*\(\s*\)/, 'void runVertex()')
    // GL framebuffer row 0 is the bottom. Keep render-to-texture data in
    // GL order throughout, invert once for the final image inspection.
    body += '\nvoid main(){runVertex();gl_Position.y=-gl_Position.y;gl_Position.z=(gl_Position.z+gl_Position.w)*.5;}'
  }
  const key = createHash('sha256')
    .update('v3' + header + body)
    .digest('hex')
    .slice(0, 16)
  const file = path.join(dir, key + '.' + stage)
  if (fs.existsSync(file + '.json')) return JSON.parse(fs.readFileSync(file + '.json'))
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(file, header + body)
  run('glslangValidator', ['-V', '--auto-map-locations', '-o', file + '.spv', file])
  const reflect = JSON.parse(run('spirv-cross', [file + '.spv', '--reflect']))
  let code = run('spirv-cross', [file + '.spv', '--msl', '--msl-version', '23000', '--msl-decoration-binding'])
  // GL also permits reading a depth component with a normal sampler.
  code = code
    .replace(/texture2d<float> (dmap|depthImage|sceneDepth)\b/g, (_, v) => 'depth2d<float> ' + v)
    .replace(/\b((?:dmap|depthImage|sceneDepth)\.(?:sample|read)\([^;]*?\))\.x/g, (_, v) => v)
  const m = code.match(/(?:vertex|fragment) \w+ (\w+)\((.*)\)/)
  if (!m) throw Error('No Metal entry point in ' + file)
  const slots = textures.filter(({ index }) => m[2].includes('[[texture(' + index + ')]]'))
  const ubo = reflect.ubos?.[0]
  const bytes = ubo ? (ubo.block_size + 15) & ~15 : 0
  let layout = ubo ? reflect.types[ubo.type].members : []
  const inputs = vert ? reflect.inputs?.map((x) => x.location) || [] : []
  const result = { entry: m[1], bytes, slots, layout, inputs, code }
  fs.writeFileSync(file + '.metal', code)
  fs.writeFileSync(file + '.json', JSON.stringify(result))
  return result
}
