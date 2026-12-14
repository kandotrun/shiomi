import { createCanvas } from '@napi-rs/canvas'
import sharp from 'sharp'
import { rand } from '../src/core/math.ts'
const w = 1452,
  h = 704,
  canvas = createCanvas(w, h),
  ctx = canvas.getContext('2d')
const r = rand(294707)
const c = ctx
c.save()
c.beginPath()
c.moveTo(13, 7)
for (let i = 17; i <= w - 17; i += 3) c.lineTo(i, 6 + 3 * r() + 1.19 * Math.cos(i * 0.035))
for (let i = 14; i <= h - 14; i += 2) c.lineTo(w - 8 + r() * 3, i)
for (let i = w - 15; i >= 15; i -= 2) c.lineTo(i, h - 6 - r() * 4)
for (let i = h - 13; i >= 10; i -= 4) c.lineTo(6 + 6 * r(), i)
c.closePath()
c.clip()
const fill = (color, x, y, a, b) => {
  c.fillStyle = color
  c.fillRect(x, y, a, b)
}
const g = c.createLinearGradient(0, 23, 70, h)
;['#d3a749', '#eed690', '#f6de8d', '#e7c268', '#ebcd81', '#d4a24a'].forEach((q, i) =>
  g.addColorStop([0, 0.086, 0.48, 0.575, 0.93, 1][i], q)
)
fill(g, 0, 0, w, h)
for (let i = 0; i < 38200; i++) fill(i % 3 ? '#6c320514' : '#fff8dc44', r() * w, r() * h, r() * 5 + 0.6, r() * 1.6 + 0.32)
for (let i = 0; i < 43; i++) {
  const x = r() * w,
    y = r() * h,
    m = 9 + 56 * r()
  const color = c.createRadialGradient(x, y, 0, x, y, m)
  color.addColorStop(0, '#80401713')
  color.addColorStop(1, '#69411400')
  fill(color, x - m, y - m, 2 * m, 2 * m)
}
const burgundy = '#884226',
  blue = '#253042',
  pale = '#9b682a',
  green = '#166452'
const stroke = (color, k) => {
  c.strokeStyle = color
  c.lineWidth = k
  c.stroke()
}
const rect = (x, y, b, d, col, k = 2) => {
  c.beginPath()
  c.rect(x, y, b, d)
  stroke(col, k)
}
const bar = (y, a, b, k, col) => fill(col, a, y, b - a, k)
const circle = (x, y, h, k = 4, col = green) => {
  c.beginPath()
  c.arc(x, y, h, 0, Math.PI * 2)
  stroke(col, k)
}
function text(s, x, y, size, col = blue, weight = 550, face = 'Noto Serif CJK JP', rotation = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(rotation)
  c.fillStyle = col
  c.font = weight + ' ' + size + 'px "' + face + '"'
  c.textBaseline = 'middle'
  c.textAlign = 'center'
  c.fillText(s, 0, 0)
  c.restore()
}
function hand(s, x, y, size) {
  for (const [i, letter] of [...s].entries()) {
    if (letter === 'ま') {
      reverse(x + size * i, y, size)
      continue
    }
    if (letter !== '　')
      text(
        letter,
        x + size * i,
        y + (r() - 0.5) * 6,
        size * (0.849 + r() * 0.096),
        blue,
        520,
        'Noto Serif CJK JP',
        (r() - 0.5) * 0.082
      )
  }
}
function reverse(x, y, size) {
  c.save()
  c.translate(x, y)
  c.rotate(-0.047)
  c.scale(-size / 72, size / 72)
  c.lineCap = 'round'
  for (const d of [0, 0.611, 1.703]) {
    c.translate(0.22, 0.51)
    c.beginPath()
    c.moveTo(-29, -17)
    c.bezierCurveTo(-25, -14, 5, -16, 29, -20)
    c.moveTo(-21, -3)
    c.bezierCurveTo(-6, -1, 9, -3, 22, -8)
    c.moveTo(-3, -35)
    c.bezierCurveTo(-1, -36, 1, -26, 0, -6)
    c.bezierCurveTo(1, 14, 8, 30, -11, 32)
    c.bezierCurveTo(-33, 31, -32, 12, -13, 11)
    c.bezierCurveTo(-4, 11, 12, 13, 30, 25)
    stroke(d === 0 ? '#145a41' : d === 0.611 ? '#113d3161' : '#98b89184', d === 0 ? 6.81 : 2.712)
  }
  c.restore()
}
rect(46, 47, 1361, 608, burgundy, 3.6)
rect(55, 56, 1343, 590, burgundy, 1.1)
bar(172, 56, 1108, 1.8, burgundy)
bar(366, 56, 1108, 1.8, burgundy)
for (let j = 1; j < 11; j++) bar(181 + j * 16, 77, 1081, 1, '#b8732322')
for (let i = 0; i < 5; i++) bar(104 + i * 7, 104, 352, 1.16, burgundy)
for (let i = 0; i < 5; i++) bar(104 + i * 7, 811, 1065, 1.16, burgundy)
text('かもめのおむかえ', 582, 113, 49, burgundy, 770)
hand('いそべ　すず　さま', 189, 268, 91)
hand('いちど　そとへ　でても', 161, 444, 64)
hand('また　はいれるよ。', 164, 548, 64)
bar(488, 100, 946, 1.4, pale)
bar(595, 100, 947, 1.4, pale)
text('№  ０ ４ ４', 1256, 104, 32, burgundy, 657)
c.save()
c.translate(1257, 287)
c.rotate(-0.024)
for (let i = 0; i < 3; i++) text('きっぷ'[i], 0, (i - 1) * 79, 71, blue, 700)
c.restore()
function stamp(x, y, radius, a) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.globalAlpha = 0.8
  circle(0, 0, radius, 4)
  circle(0, 0, radius - 9, 2)
  c.beginPath()
  for (const i of [0, 2, 4, 1, 3, 0]) {
    const t = (i * Math.PI * 2) / 5
    c.lineTo(Math.sin(t) * radius * 0.68, -Math.cos(t) * radius * 0.68)
  }
  stroke(green, 4.7)
  c.restore()
}
stamp(1232, 527, 69, -0.223)
stamp(1304, 546, 49, 0.31)
stamp(967, 564, 61, 0.081)
for (const [x, off] of [
  [725, 4],
  [521, 1.3],
  [1107, 3]
]) {
  const fold = c.createLinearGradient(x - 22, 0, x + 17, 0)
  for (const [p, k] of [
    [0, '#65421900'],
    [0.531, '#93521921'],
    [0.556, '#fff8ca99'],
    [0.678, '#fbebb852'],
    [1, '#efd07900']
  ])
    fold.addColorStop(p, k)
  c.save()
  c.translate(-off / 2, 0)
  c.transform(1, 0, off / h, 1, 0, 0)
  fill(fold, x - 22, 0, 39, h)
  c.restore()
}
c.globalCompositeOperation = 'destination-out'
for (let y = 0; y <= 704; y += 18) fill('#000', 1108 + r(), y, 3.4, 9.1)
for (const x of [0, w]) {
  c.beginPath()
  c.arc(x, 351, 38, 0, Math.PI * 2)
  c.fill()
}
c.restore()
await sharp(c.canvas.toBuffer('image/png')).webp({ quality: 96, alphaQuality: 100 }).toFile('assets/images/ticket52.webp')
