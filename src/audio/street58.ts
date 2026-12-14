import { TAU, rand, sin, smooth } from '../core/math.ts'

// Small sounds below the window, heard again on the other side of the door.
// The brass bell has two tongues, one sticking. Its motif survives a phone
// line. The whistle of a worn brake in the earlier scenes uses another cue.
function bicycle(data: Float32Array, hz: number) {
  const r = rand(15779)
  for (const [p, a, b] of [
    [0, 0.864, 1],
    [0.064, 0.347, 0.995],
    [0.394, 1, 1],
    [0.485, 0.223, 0.995]
  ]) {
    const start = Math.floor(p * hz)
    for (const [f, v, k] of [
      [1283, 0.065, 6.23],
      [1294, 0.051, 5.96],
      [2048, 0.043, 7.31],
      [3484, 0.023, 13.49],
      [4432, 0.019, 16.98],
      [6148, 0.01, 28]
    ]) {
      const w = TAU * f * b
      for (let i = start; i < data.length; i++) {
        const t = (i - start) / hz
        data[i] += a * v * Math.exp(-t * k) * sin(t * w) * smooth(0, 0.001, t)
      }
    }
    for (let i = start; i < start + 0.051 * hz; i++) {
      const t = (i - start) / hz
      data[i] += a * Math.exp(-t * 100) * (0.063 * r(-1, 1) + 0.12 * sin(TAU * 563 * t))
    }
  }
}

// A dog across the lane responds to the bell. The two barks have their own
// pitch excursions and loose folds. Feed a little of each across the houses
// as a separate reflection before the kitchen reverb.
function yard(data: Float32Array, hz: number) {
  const r = rand(23289)
  for (const [at, amp, d, f] of [
    [0.084, 1, 0.286, 343],
    [0.557, 0.683, 0.227, 320]
  ]) {
    let phase = 0,
      rough = 0,
      last = 0
    const start = Math.floor(at * hz)
    for (let i = 0; i < d * hz; i++) {
      const t = i / hz,
        u = t / d
      rough += (r(-1, 1) - rough) * 0.088
      phase +=
        (TAU *
          f *
          (0.676 + 0.531 * smooth(0, 0.19, u) - 0.663 * smooth(0.21, 0.87, u) + 0.196 * rough + 0.072 * sin(214 * t))) /
        hz
      const jitter = 1 + 0.31 * sin(phase * 0.489) + 0.201 * sin(phase * 0.266) + rough * 0.31
      const mouth = 0.7 * smooth(0.021, 0.144, u) - 0.72 * smooth(0.157, 0.723, u)
      const peak =
        0.41 * sin(phase) +
        (0.46 + 0.273 * mouth) * sin(2 * phase) +
        (0.189 + 0.42 * mouth) * sin(3 * phase) +
        (0.124 + 0.244 * mouth) * sin(4 * phase) +
        0.067 * sin(5 * phase)
      const env = smooth(0, 0.064, u) * (0.76 + 0.24 * smooth(0.026, 0.158, u)) * (1 - smooth(0.197, 0.91, u))
      last += 0.258 * (0.11 * amp * jitter * ((0.524 * peak + 0.937 * rough) * env + 0.049 * rough * (1 - u)) - last)
      const j = i + start
      data[j] += last
      data[j + Math.floor(0.109 * hz)] += last * 0.231
      data[j + Math.floor(0.153 * hz)] += last * 0.095
    }
  }
}
export function street58(c: BaseAudioContext, id: 'handlebar58' | 'yard58', dest: AudioNode) {
  const b = c.createBuffer(1, Math.ceil(1.459 * c.sampleRate), c.sampleRate)
  ;(id === 'handlebar58' ? bicycle : yard)(b.getChannelData(0), b.sampleRate)
  const s = c.createBufferSource()
  s.buffer = b
  s.connect(dest)
  s.start()
}
