// Build a local-only rehearsal or capture. The public game has no controller.
import { build } from 'esbuild'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('../..', import.meta.url)))
const dry = process.argv.includes('--dry'),
  dir = dry ? '.work/walk-check' : '.work/walk'
fs.mkdirSync(dir, { recursive: true })
const fast = {
  name: 'omit-draw-in-input-test',
  setup(b) {
    b.onLoad({ filter: /\/graphics\/lens\.js$/ }, async ({ path }) => {
      const lens = fs.readFileSync(path, 'utf8')
      const out = lens.replace(
        'new Renderer(canvas,{quality:this.setting()})',
        `{
    rooms:new Map(),hd:true,
    async init(){},async highDetail(){return true},resize(){},draw(){},prune(){},optician(){},instance(){},
    async load(id){const record={id};this.rooms.set(id,record);return record}
   }`
      )
      if (out === lens) throw Error('Test renderer not set')
      return { contents: out, loader: 'js' }
    })
  }
}
if (!process.argv.includes('--route') || !fs.existsSync(dir + '/.game.js')) {
  for (const [name, file] of [
    ['.game.js', 'src/main.js'],
    ['.forge.js', 'src/graphics/forge.ts']
  ]) {
    await build({
      entryPoints: [file],
      outfile: dir + '/' + name,
      platform: 'browser',
      format: 'esm',
      bundle: true,
      define: { __TEST__: 'true', __CAST__: 'true' },
      plugins: dry ? [fast] : []
    })
  }
}
await build({
  entryPoints: ['tools/journey/record.mjs'],
  outfile: dir + '/run.mjs',
  bundle: true,
  platform: 'node',
  external: ['playwright'],
  format: 'esm',
  define: { __DRY__: String(dry) }
})
