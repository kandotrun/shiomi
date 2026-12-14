// Local files have opaque origins. Serving the artwork out of the offline
// pack keeps canvas pixels readable for the WebGL texture arrays.
type Artwork = typeof globalThis & { __shiomiWebp?: Record<string, string> }
export function artwork(key: string) {
  const local =
    typeof location !== 'undefined' && location.protocol === 'file:' && (globalThis as Artwork).__shiomiWebp?.[key]
  return local ? 'data:image/webp;base64,' + local : './assets/' + key + '.webp'
}
