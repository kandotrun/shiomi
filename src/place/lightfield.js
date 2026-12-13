// Rectilinear volumes. Centres are kept in walkable space, not inside hull plating.
// The two sides of the call have separate fields; projection is in the room's coordinates.
export const lobes=5,probeSide=192
const beds=[
 [-2.89,1.56,3.663,-6.24,0,.0,.04,3.41,6.36],
 [2.19,1.49,3.617,0,0,.0,6.24,3.4,6.36],
 [-3.934,1.671,12.754,-6.24,.0,6.37,-1.3,3.4,18.09],
 [.182,1.543,10.691,-2.71,.0,6.37,2.44,3.4,18.09],
 [2.427,1.241,13.593,1.321,.0,12.18,5.945,3.42,15.931],
 [4.565,1.443,10.116,2.21,.0,6.37,6.19,3.46,13.65],
 [-.143,1.446,20.177,-6.242,.0,18.09,6.24,3.41,23.642],
]
export const fields={bunks:beds}
export function volumes(stage){return stage.def.probes||fields[stage.id]||[]}
