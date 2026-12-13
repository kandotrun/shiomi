// Across the worker boundary we transfer only the already sorted draw plan
// and a single vertex stream. The CPU-side topology and chart list can die
// in the worker, independent of the browser's animation thread.
import { localize, sources } from './pages.ts'
import { volumes } from '../place/lightfield.ts'
import { probeCells } from './probecells.ts'
import { Stage, type SetDesign } from '../place/stage.ts'
import { levels, measureSorted, plan, type Level, type Plan } from './refinement.ts'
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
  detail?: Plan
  candidates?: Uint8Array<ArrayBuffer>
}
export type Request = { index: number; id: string; level: Level }
export type Reply = { index: number; product?: Product; error?: string }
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
    detail
  }
}
export function transfer(product: Product) {
  const { vertices, support, detail } = product
  const views: ArrayBufferView<ArrayBuffer>[] = [vertices, support.coarse, support.payload]
  if (product.candidates) views.push(product.candidates)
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
  private queue = new Map<number, { ok: (product: Product) => void; fail: (error: Error) => void }>()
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
        if (data.product) q.ok(data.product)
        else q.fail(new Error(data.error || 'Cannot prepare room'))
      }
    }
    return this.worker
  }
  async build(id: string, level: Level, recipe: () => Stage): Promise<Product> {
    try {
      const worker = this.connect()
      if (worker) {
        const index = ++this.counter
        return await new Promise<Product>((ok, fail) => {
          this.queue.set(index, { ok, fail })
          try {
            worker.postMessage({ id, level, index } satisfies Request)
          } catch (error) {
            this.queue.delete(index)
            throw error
          }
        })
      }
    } catch (error) {
      console.warn('Preparing ' + id + ' locally', error)
    }
    return prepare(recipe(), level)
  }
  dispose() {
    this.worker?.terminate()
    this.worker = undefined
    for (const q of this.queue.values()) q.fail(Error('Geometry worker unavailable'))
    this.queue.clear()
  }
}
