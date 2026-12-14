// Across the worker boundary we transfer only the already sorted draw plan
// and a single vertex stream. The CPU-side topology and chart list can die
// in the worker, independent of the browser's animation thread.
import type { Geometry } from './mesh.ts'
import { localize, sources } from './pages.ts'
import { volumes } from '../place/lightfield.ts'
import { probeCells } from './probecells.ts'
import { Stage, type SetDesign } from '../place/stage.ts'
import { levels, measureSorted, plan, reflectionPlan, type Level, type Plan } from './refinement.ts'
export type Layout = Pick<
  Stage,
  | 'id'
  | 'size'
  | 'lights'
  | 'hazeLights'
  | 'screens'
  | 'glows'
  | 'actors'
  | 'points'
  | 'regions'
  | 'lines'
  | 'phases'
  | 'water'
>
export type Product = {
  plates: number[]
  layout: Layout
  vertices: Float32Array<ArrayBuffer>
  support: Plan
  bounce?: Plan
  detail?: Plan
  candidates?: Uint8Array<ArrayBuffer>
}
export type Request = { index: number; id: string } & ({ part: true; level?: never } | { part?: false; level: Level })
export type Task = Omit<Request, 'index' | 'level' | 'part'> & ({ part: true } | { level: Level })
export type Reply = { index: number; product?: Product; shape?: Geometry; error?: string }
export function prepare(g: Stage, level: Level): Product {
  const { id, size, lights, hazeLights, screens, glows, actors, points, regions, lines, phases, water } = g
  const field = volumes(g)
  const candidates = field.length >= 4 ? probeCells(field) : undefined
  const rows = measureSorted(g)
  const support = plan(g, rows, 'compact')
  const vertices = g.finish().buf as Float32Array<ArrayBuffer>
  let detail: Plan | undefined
  if (!g.def.macro && !g.def.mini && level !== 'compact' && levels.includes(level)) {
    detail = plan(g, rows, level)
  }
  return {
    plates: localize(vertices, sources(id)),
    layout: { id, size, lights, hazeLights, screens, glows, actors, points, regions, lines, phases, water },
    vertices,
    candidates,
    support,
    bounce: reflectionPlan(g, rows),
    detail
  }
}
export function transfer(product: Product) {
  const { vertices, support, detail } = product
  const views: ArrayBufferView<ArrayBuffer>[] = [vertices, support.coarse, support.payload]
  if (product.candidates) views.push(product.candidates)
  if (product.bounce) views.push(product.bounce.coarse, product.bounce.payload)
  if (detail) views.push(detail.coarse, detail.payload)
  return [...new Set(views.map((v) => v.buffer))]
}
export function revive(def: SetDesign, product: Product) {
  return Object.assign(new Stage(product.layout.id, def), product.layout)
}
declare const __FORGE_FILE__: string | undefined
export class Factory {
  private worker?: Worker
  private counter = 0
  private disabled = false
  private queue = new Map<number, { ok: (answer: Reply) => void; fail: (error: Error) => void }>()
  private connect() {
    if (this.disabled || typeof Worker === 'undefined' || typeof location === 'undefined' || location.protocol === 'file:')
      return
    if (!this.worker) {
      const url = typeof __FORGE_FILE__ === 'string' ? __FORGE_FILE__ : './.forge.js'
      const worker = new Worker(url, { type: 'module', name: 'Shiomi geometry' })
      this.worker = worker
      worker.onerror = (e) => {
        if (this.worker !== worker) return
        e.preventDefault()
        this.disabled = true
        this.dispose()
      }
      worker.onmessage = ({ data }: MessageEvent<Reply>) => {
        const q = this.queue.get(data.index)
        if (!q) return
        this.queue.delete(data.index)
        q.ok(data)
      }
    }
    return this.worker
  }
  private pending(query: Task): Promise<Reply> | undefined {
    const worker = this.connect()
    if (!worker) return
    const index = ++this.counter
    return new Promise<Reply>((ok, fail) => {
      this.queue.set(index, { ok, fail })
      try {
        worker.postMessage({ ...query, index })
      } catch (error) {
        this.queue.delete(index)
        fail(error)
      }
    })
  }
  async build(id: string, level: Level, recipe: () => Stage): Promise<Product> {
    try {
      const request = this.pending({ id, level })
      if (request) {
        const { product, error } = await request
        if (!product) throw Error(error || 'Cannot prepare room')
        return product
      }
    } catch (error) {
      console.warn('Preparing ' + id + ' locally', error)
    }
    return prepare(recipe(), level)
  }
  async sculpt(id: string, recipe: (name: string) => Geometry): Promise<Geometry> {
    try {
      const request = this.pending({ id, part: true })
      if (request) {
        const { shape, error } = await request
        if (!shape) throw Error(error || 'Cannot prepare actor')
        return shape
      }
    } catch (error) {
      console.warn('Preparing ' + id + ' locally', error)
    }
    // On an offline file URL let paint proceed between local meshes.
    await new Promise<void>((resolve) => setTimeout(resolve, 0))
    return recipe(id)
  }
  dispose() {
    this.worker?.terminate()
    this.worker = undefined
    for (const q of this.queue.values()) q.fail(Error('Geometry worker unavailable'))
    this.queue.clear()
  }
}
