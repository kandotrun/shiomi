// The same flat actor atlas serves blocking, cinematics and first person.
import { Mesh, type Geometry } from './mesh.ts'
import { localize } from './pages.ts'
import { moving } from '../place/props.ts'
import { parts } from './scene.js'

// Surface nets and detailed castings are the only props with nontrivial
// cold creation times. Keep small objects lazy to avoid pinning them.
export const warmProps = ['cup', 'clamp', 'reach', 'carry', 'guestHand'] as const
export function propGeometry(id: string): Geometry {
  if (!Object.hasOwn(parts, id)) throw Error('Undefined mesh: ' + id)
  const builder = (parts as Record<string, (g: Mesh) => void>)[id]
  const g = new Mesh(0)
  builder(g)
  if (g.stack.length) throw Error('Unbalanced prop: ' + id)
  const data = g.finish()
  localize(data.buf, moving, true)
  return data
}
