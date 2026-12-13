// Shared harbour layout: signed distances at the faces of the walls and at
// the piles also seed ballistic spray and the individual breaker recordings.
export const fairway = { out: 5.12, back: -6.28, water: -1.372, ship: [-0.75, 26.31] as const }
const up = fairway.out,
  down = fairway.back
export const spanPiles = [
  [up, 0.644, 18.151, 3.862, 6.731],
  [up, 0.846, 24.426, 3.414, 3.632],
  [up, 0.877, 36.31, 3.336, 3.983],
  [down, 0.619, 36.467, 3.086, 4.046],
  [down, 0.422, 29.813, 3.275, 4.159],
  [down, 0.113, 17.882, 3.148, 4.042]
] as const
export const windPosts: ReadonlyArray<readonly [number, number, number]> = spanPiles.flatMap(([x, , z, w, d]) =>
  [-1, 1].flatMap((m) => [-1, 1].map((n) => [x + m * (w / 2 - 0.063), z + n * (d / 2 - 0.197), 0.123] as const))
)
export const surgeAmplitude = 1.273
export const shipShift = (time: number) => {
  // Side-on drift restrained by a spring and two crossed mooring lines.
  const heave = 0.102 * Math.sin(0.526 * time - 0.32)
  const surge = 0.135 * Math.cos(0.814 * time - 0.714)
  return [fairway.ship[0] + heave, fairway.ship[1] + surge] as const
}
