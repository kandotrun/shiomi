// Exercise the production worker with the same transfer/hydration path
// as a module worker in the browser. A visitor can still start from a
// local extracted copy without workers.
import { strict as a } from 'node:assert'
import { Worker, parentPort } from 'node:worker_threads'
import { once } from 'node:events'
import { propGeometry, warmProps } from '../src/graphics/props.ts'
import { Factory } from '../src/graphics/factory.ts'
import { stride } from '../src/graphics/mesh.ts'

if (parentPort) {
  globalThis.postMessage = (packet, transfer) => parentPort.postMessage(packet, transfer)
  await import('../src/graphics/forge.ts')
  parentPort.on('message', (data) => onmessage({ data }))
} else {
  const worker = new Worker(new URL(import.meta.url))
  const cold = new Factory()
  let tris = 0
  try {
    let index = 0
    for (const id of warmProps) {
      worker.postMessage({ part: true, id, index: ++index })
      const [{ index: serial, shape, error }] = await once(worker, 'message')
      a.equal(serial, index)
      a(!error, error)
      a(shape.buf.every(Number.isFinite), id)
      a(shape.indices.every((t) => t < shape.buf.length / stride))
      a(shape.indices.length > 10000)
      const local = await cold.sculpt(id, propGeometry)
      a.deepEqual(shape.buf, local.buf)
      a.deepEqual(shape.indices, local.indices)
      tris += local.indices.length / 3
    }
    worker.postMessage({ id: 'bad-handle', part: true, index: ++index })
    const [answer] = await once(worker, 'message')
    a.match(answer.error, /Undefined mesh/)
    worker.postMessage({ index: ++index, id: 'home', level: 'compact' })
    const [room] = await once(worker, 'message')
    a.equal(room.product?.layout.id, 'home')
  } finally {
    await worker.terminate()
    cold.dispose()
  }
  console.log(warmProps.length, 'worker meshes,', tris, 'triangles identical via direct load')
}
