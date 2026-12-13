import { stage } from '../place/index.js'
import { prepare, transfer, type Request, type Reply } from './factory.ts'
interface Port {
  postMessage: (answer: Reply, list?: ArrayBuffer[]) => void
  onmessage: (query: MessageEvent<Request>) => void
}
const port = globalThis as unknown as Port
port.onmessage = ({ data: { index, id, level } }) => {
  try {
    const product = prepare(stage(id), level)
    port.postMessage({ index, product }, transfer(product))
  } catch (error) {
    port.postMessage({ index, error: String(error) })
  }
}
