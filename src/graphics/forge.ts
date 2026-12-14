import { propGeometry } from './props.ts'
import { stage } from '../place/index.js'
import { prepare, transfer, type Request, type Reply } from './factory.ts'
interface Port {
  postMessage: (answer: Reply, list?: ArrayBuffer[]) => void
  onmessage: (query: MessageEvent<Request>) => void
}
const port = globalThis as unknown as Port
port.onmessage = ({ data }) => {
  const { index, id } = data
  try {
    if (data.part) {
      const shape = propGeometry(id)
      port.postMessage({ index, shape }, [shape.buf.buffer as ArrayBuffer, shape.indices.buffer as ArrayBuffer])
      return
    }
    const product = prepare(stage(id), data.level)
    port.postMessage({ index, product }, transfer(product))
  } catch (error) {
    port.postMessage({ index, error: String(error) })
  }
}
