// Black-paper profiles for the clear leader of the school film. The key
// drawings stand 1000 units tall, soles on the same registration line.
// The two soles change support through a heel strike and a trailing toe.
// In the last exposure her free hand is offered to the live third shadow.
import sharp from 'sharp'

const { sin, cos, PI, max, min, hypot, sqrt } = Math
const fmt = (n) => +n.toFixed(3)
const lerp = (a, b, u) => a + (b - a) * u
const path = (d) => '<path d="' + d + '"/>'
const group = (t, d) => '<g transform="' + t + '">' + d + '</g>'
const place = (x, y, d, r = 0) => group('translate(' + fmt(x) + ' ' + fmt(y) + ') rotate(' + fmt(r) + ')', d)
const stroke = (d, w) => '<path d="' + d + '" stroke="white" stroke-width="' + w + '" stroke-linecap="round" fill="none"/>'
const joint = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>'
const eye = (x, y) => '<circle fill="black" cx="' + x + '" cy="' + y + '" r="2.3"/>'
const tangent = ([x, y], [u, v], a, b) => {
  const d = hypot(u - x, v - y),
    p = (y - v) / d,
    q = (u - x) / d
  return (
    path(
      'M' +
        [x + p * a, y + q * a] +
        'L' +
        [u + p * b, v + q * b] +
        'L' +
        [u - p * b, v - q * b] +
        'L' +
        [x - p * a, y - q * a] +
        'Z'
    ) +
    joint(x, y, a) +
    joint(u, v, b)
  )
}
const bend = ([x, y], [u, v], l, r, side) => {
  const a = u - x,
    b = v - y,
    d = hypot(a, b),
    mid = min(l, (d * d + l * l - r * r) / (2 * d))
  const h = sqrt(max(0, l * l - mid * mid)) * side
  return [x + (a * mid + b * h) / d, y + (b * mid - a * h) / d]
}
function stride(i) {
  const n = i / 10,
    f = n < 0.5 ? 2 * n : 2 * n - 1
  const airborne = n >= 0.5
  const u = airborne ? 0.5 - 0.5 * cos(f * PI) : 1 - f
  return {
    x: lerp(-128, 124, u),
    y: 961 - (airborne ? (62 + 46 * (1 - f)) * sin(f * PI) : 0),
    angle: airborne ? lerp(42, -17, f) : lerp(-11, 11, f) + 26 * max(0, f - 0.64),
    sweep: 105 * cos(n * PI * 2 + 0.142),
    hem: 13 * sin(n * PI * 2 - 0.21)
  }
}
const grownHead =
  path(
    'M-51 73 C-75 25 -34 -8 1 1 C52 -3 69 32 64 54 Q71 64 68 69 L78 82 Q81 86 69 88 L69 94 L72 96 L69 99 L66 100 Q71 103 67 108 L65 118 Q60 126 36 121 L35 143 L-23 154 L-22 114 Q-69 123 -74 80 L-58 98 Q-60 89 -51 73Z M-53 48 C-78 33 -105 61 -89 84 Q-67 107 -45 82Z M-80 51 L-91 40 L-74 48 L-72 35 L-61 49 L-47 46 L-55 69Z M-33 88 L-37 144 L-28 132 L-29 157 L-9 132Z'
  ) +
  stroke('M-43 46Q-89 31 -95 62 M39 11 Q69 16 72 47 M-41 74Q-52 103 -45 131', 3) +
  eye(57, 66)
const youngHead =
  path(
    'M-70 80 C-77 23 -20 -7 11 1 C82 2 83 46 87 86 L79 84 L74 65 L74 86 L67 87 L66 97 L76 107 L76 111 L69 113 L71 118 L67 123 L70 128 L66 142 Q61 153 31 148 L31 178 L-32 175 L-31 143 Q-86 170 -101 138 Q-66 150 -75 106Z M-61 79 L-97 60 L-92 90 L-125 102 L-84 104 L-67 130 L-58 102Z'
  ) +
  stroke('M-32 8 Q-71 0 -82 60 M50 12 Q92 35 93 70', 2.3) +
  eye(58, 95)
function leg(a, child, bob, move, n) {
  const rest = n ? 35 : -31
  const ankle = [lerp(rest, a.x, move), lerp(965, a.y, move)]
  const hip = [n ? -13 : 13, (child ? 534 : 493) + bob]
  const limb = child ? 222 : 244
  const knee = bend(hip, ankle, limb, limb, 1)
  const calf = [lerp(knee[0], ankle[0], 0.418), lerp(knee[1], ankle[1], 0.418)]
  return (
    tangent(hip, knee, 65, 30) +
    tangent(knee, calf, 28, 32) +
    tangent(calf, ankle, 32, 18) +
    (child ? place(calf[0], calf[1], path('M-37 -9 L32 -13 L34 12 L-34 16 Z')) : '') +
    place(
      ...ankle,
      path(
        child
          ? 'M-22 -26 L16 -27 Q39 3 78 4 Q106 9 90 31 Q43 37 -29 33 L-30 3Z'
          : 'M-21 -26 L14 -14 Q29 -3 71 0 Q103 1 91 25 Q58 34 36 27 L5 21 L3 34 L-28 33 L-31 0Z'
      ),
      move * a.angle
    )
  )
}
const bag =
  path(
    'M-70 66 Q-51 56 -51 62 L8 66 L53 53 L71 90 L67 213 L-69 220 L-76 137Z M-58 70 L-59 38 L-31 38 L-24 68Z M-43 50 L-49 26 L-40 38 L-29 9 L-34 46 L-20 23 L-21 40 L-11 30 L-24 50Z'
  ) + stroke('M-24 76 Q-25 -35 0 -3 Q24 -10 28 77 M-2 3 Q39 -23 52 91', 6)
function arm(child, n, a, bob, move, reach, open) {
  const shoulder = [n ? 18 : -10, (child ? 204 : 182) + bob]
  const dx = 31 + (n ? -1 : 1) * a.sweep * move
  const wrap = n ? reach : open
  const x = n ? lerp(dx, 204, wrap) : lerp(child ? dx : -101 + move * a.hem, -197, open)
  const y = lerp((child ? 551 : 565) + bob - Math.abs(dx - 31) * 0.146, n ? (child ? 359 : 516) : 460, wrap)
  const palm = [x, y],
    elbow = bend(shoulder, palm, child ? 187 : 208, child ? 162 : 194, n || !open ? -1 : 1)
  return (
    tangent(shoulder, elbow, 36, 24) +
    tangent(elbow, palm, 23, 12) +
    tangent(shoulder, [lerp(shoulder[0], elbow[0], 0.61), lerp(shoulder[1], elbow[1], 0.61)], 44, child ? 52 : 39) +
    place(
      x,
      y,
      path('M-14 -5 Q-24 17 -14 45 L-9 50 L-8 23 L-4 57 L3 62 L6 51 L10 61 L15 54 L14 23 L26 33 L31 28 L20 5 L11 -6Z'),
      lerp(-4, n ? (child ? -111 : -66) : 74, wrap)
    ) +
    (!child && !n ? place(x, y + 33, bag, -6 - 8 * move * sin(a.hem * 0.07)) : '')
  )
}
// The operator bends a little toward her friend. Hold the other half
// of her ticket in the free hand.
const operator54 =
  path(
    'M-77 86 Q-88 4 -7 3 Q52 0 70 57 L79 103 L67 82 L70 95 L61 89 L62 103 L76 116 L65 121 L70 128 L64 129 L66 138 L62 142 Q58 153 37 143 L25 174 Q67 200 70 238 L107 382 L111 396 L118 405 L114 414 L166 526 L172 535 L171 550 L196 571 L196 593 L175 597 L154 569 L149 552 L139 554 L75 437 L72 415 L56 362 L64 434 L80 473 L72 487 Q99 562 66 722 L68 806 L47 941 L54 950 Q117 973 99 994 L5 994 L-1 956 L-22 957 L-48 984 L-75 995 L-96 988 L-81 912 L-72 829 L-65 757 L-84 690 Q-115 579 -85 513 L-77 467 L-91 458 L-80 358 L-106 414 L-143 499 L-164 538 L-159 557 L-172 580 L-195 571 L-194 547 L-178 522 L-184 512 L-136 378 L-112 246 L-105 216 L-69 187 L-101 211 L-87 189 L-117 202 Q-90 174 -93 128 L-101 148 Q-105 103 -77 86Z M-180 561 L-131 585 L-162 652 L-209 635 Z'
  ) +
  stroke('M-43 12 Q-89 9 -89 85 Q-82 113 -104 132 M-80 145 Q-88 188 -127 200', 3.8) +
  '<path fill="black" d="M-28 685 L-15 842 L-23 941 L-39 946 L-31 873 L-37 781Z"/>'
function cutout(frame, child) {
  if (!child && frame === 15) return operator54
  const move = frame < 10 ? 1 : 0,
    reach = max(0, min(1, (frame - 10) / 4)),
    open = +(child && frame === 15)
  const a = stride(frame % 10),
    b = stride((frame + 5) % 10)
  const bob = move * (8 * cos(frame * PI * 0.4) - 7) + reach * (child ? -5 : 5)
  const nod = child ? -13 * reach + open * 8 : 5 + 14 * reach
  const lean = child ? 3 + 6 * reach : 5 + 10 * reach
  const ribbon = child
    ? place(
        -78,
        102,
        path('M-6 -15 Q-60 3 -50 86 Q-54 123 -78 124 Q-62 132 -45 122 L-46 134 Q-5 113 -19 72 Q-37 1 13 2Z'),
        19 * move * sin(frame * 0.628 - 0.3) + 4
      )
    : ''
  const head = place(21 + lean, child ? 11 : 8, (child ? youngHead : grownHead) + ribbon, nod)
  const upper = path(
    child
      ? 'M-49 163 Q12 148 70 181 Q84 203 76 263 L75 417 L-94 439 Q-83 293 -97 219 Q-95 181 -49 163Z M55 153 L74 161 L90 198 L64 192Z'
      : 'M-33 149 Q-52 168 -57 204 L-71 296 L-70 376 L-82 445 L90 432 L94 255 Q79 216 83 186 L62 134 L16 111 L-21 119 L-65 149Z M57 143 L76 129 L86 199 L57 176Z'
  )
  const back = (child ? -161 : -145) + a.hem * move
  const skirt = path(
    'M-79 389 L76 381 Q111 426 105 523 Q113 602 ' +
      (130 + move * a.sweep * 0.32) +
      ' ' +
      (child ? 640 : 754) +
      ' Q77 ' +
      (child ? 671 : 780) +
      ' ' +
      back +
      ' ' +
      (child ? 633 : 749) +
      ' Q-98 561 -79 389 Z M-72 344 L-112 329 L-101 368 L-119 393 L-75 382 L-136 480 L-113 469 L-89 417 Z'
  )
  const body = place(0, bob, skirt + place(0, 408, place(0, -408, upper + head), -lean * 0.43))
  return (
    leg(a, child, bob, move, 0) +
    leg(b, child, bob, move, 1) +
    arm(child, 0, a, bob, move, reach, open) +
    body +
    arm(child, 1, a, bob, move, reach, open)
  )
}
export async function profiles54() {
  const buffer = Buffer.alloc(2048 * 2048)
  for (let n = 0; n < 32; n++) {
    const drawing = place(112, 33, group('scale(.45)', cutout(n % 16, n >= 16)))
    const image = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="768" height="1536" viewBox="0 0 256 512"><rect width="256" height="512" fill="black"/><g fill="white">' +
        drawing +
        '</g></svg>'
    )
    const data = await sharp(image).resize(256, 512).removeAlpha().greyscale().raw().toBuffer()
    for (let y = 0; y < 512; y++)
      data.copy(buffer, (Math.floor(n / 8) * 512 + y) * 2048 + (n % 8) * 256, y * 256, (y + 1) * 256)
  }
  return sharp(buffer, { raw: { width: 2048, height: 2048, channels: 1 } })
    .png()
    .toBuffer()
}
