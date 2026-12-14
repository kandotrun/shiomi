// Points along the far bank, in order of arrival relative to the nearest window.
// The main speaker is handled by Sound. Each neighbour is its own performance.
export const townVoices = ['backStreet46', 'hillside46', 'terrace46'] as const
type Pane = readonly [number, number, number, number, number, number]
// take, distance after first arrival (m), pan, gain, high cut (Hz), rate
export const panes: readonly Pane[] = [
  [1, 5, -0.53, 0.381, 3920, 1.056],
  [2, 14, 0.609, 0.316, 3560, 1.012],
  [3, 26, -0.283, 0.221, 3093, 0.977],
  [1, 38, 0.801, 0.173, 2254, 0.986],
  [0, 47, -0.83, 0.169, 2183, 1.079],
  [2, 64, -0.49, 0.145, 1861, 0.957],
  [3, 83, 0.43, 0.113, 1563, 1.091],
  [1, 104, -0.18, 0.081, 1416, 1.018]
]
const lonePane: readonly Pane[] = [
  [0, 22, -0.541, 0.162, 2901, 1.0],
  [0, 79, 0.173, 0.122, 1879, 1.0],
  [0, 112, -0.47, 0.061, 1473, 1.0]
]
export function acrossBay(
  c: AudioContext,
  amp: AudioNode,
  takes: readonly (AudioBuffer | null)[],
  solo: boolean,
  start: number
) {
  const group: AudioBufferSourceNode[] = []
  for (const [i, distance, lr, level, cut, rate] of solo ? lonePane : panes) {
    const take = takes[i]
    if (!take) continue
    const n = c.createBufferSource()
    n.buffer = take
    n.playbackRate.value = rate
    const wall = c.createBiquadFilter(),
      air = c.createBiquadFilter(),
      p = c.createStereoPanner(),
      a = c.createGain()
    wall.type = 'highpass'
    wall.frequency.value = 134 + distance * 0.62
    wall.Q.value = 0.62
    air.type = 'lowpass'
    air.frequency.value = cut
    air.Q.value = 0.51
    p.pan.value = lr
    a.gain.value = level
    n.connect(wall).connect(air).connect(p).connect(a).connect(amp)
    n.start(start + distance / 343)
    group.push(n)
  }
  return group
}
