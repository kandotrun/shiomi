// Local files have opaque origins. Serving the artwork out of the offline
// pack keeps canvas pixels readable for the WebGL texture arrays, whether
// opened directly from file:// or served from a local HTTP server.
type Artwork = typeof globalThis & { __shiomiWebp?: Record<string, string>; __shiomiAudio?: Record<string, string> }
// UVs in the room mesh address exact pixels in its baked lighting. Old tabs
// must continue to request their own atlas after a new room goes live.
declare const __LIGHT_KEYS__: Readonly<Record<string, string>>
const lighting: Readonly<Record<string, string>> = typeof __LIGHT_KEYS__ === 'undefined' ? {} : __LIGHT_KEYS__

export function isOffline(host: Artwork = globalThis): boolean {
  return Boolean(host.__shiomiWebp || host.__shiomiAudio)
}

export function artwork(key: string, host: Artwork = globalThis) {
  const local = host.__shiomiWebp?.[key]
  return local ? 'data:image/webp;base64,' + local : './assets/' + (lighting[key] ?? key) + '.webp'
}
