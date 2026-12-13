import { PI, sin, smooth } from '../core/math.ts'
// The diver does a familiar thing with the buckle of the little seat.
// Hand targets are in the local frame of the suit.
export function mending(t: number) {
  const turn = smooth(3.835, 5.113, t),
    stop = 1 - smooth(3.612, 4.104, t)
  const needle = 0.5 + 0.5 * sin(7.13 * t)
  const tug = stop * needle * needle
  return {
    room: 'shore',
    p: [-3.342, 0.018, 1.982],
    yaw: PI + 0.116,
    sink: 0.077,
    slump: 0.058,
    lean: 0.341 - 0.148 * turn,
    turn: -1.192 * turn - 0.026,
    twist: -0.346 * turn,
    nod: 0.312 - 0.527 * turn + 0.066 * stop * needle,
    tilt: 0.083 - 0.191 * turn,
    foot: { 1: [0.134, 0.12, 0.025], '-1': [-0.211, 0.117, 0.119] },
    reach: { 1: 1, '-1': 1 },
    hands: { 1: [0.174 + 0.04 * tug, 1.034 + 0.159 * tug, 0.28 - 0.03 * tug], '-1': [-0.139, 0.957 + 0.009 * tug, 0.323] }
  }
}
