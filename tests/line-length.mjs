// Use the production routing code (including the rotary mechanism). Only
// the output windows, the bell and advancing the queue have stand-ins here.
import { strict as a } from 'node:assert'
import { Panels } from '../src/interface/panels.js'
import { places, roomLine } from '../src/story/places.js'
const elements = { digits: {}, reply: {} }
globalThis.document = { getElementById: (id) => elements[id] }
const panel = Object.assign(new Panels(), {
  pages: [],
  current: { op: 'dial', to: 'waiting' },
  tool: { numbers: '' },
  lens: { t: 0 },
  options: {},
  audio: { play() {} },
  s: { room: 'archive', contacts: Object.keys(places), player: { z: 1 } },
  advance({ to }) {
    this.chosen = to
  }
})
const digits = (s) => {
  for (const num of s) panel.dialAction('digit', { num })
}
digits('00')
a.equal(elements.digits.textContent, '00')
a(!panel.chosen)
panel.dialAction('transmit')
a(!panel.chosen)
a.equal(panel.tool.numbers, '')
digits('0048')
a.equal(elements.digits.textContent, '0048')
panel.dialAction('delDigit')
digits('0')
a.equal(elements.digits.textContent, '0040')
panel.dialAction('transmit')
a.equal(panel.chosen, 'waiting')
panel.current = { op: 'bookcall' }
for (let id of Object.keys(places).filter((x) => x !== 'archive')) {
  panel.chosen = null
  panel.tool = { numbers: '' }
  digits(roomLine(id))
  a.equal(elements.digits.textContent, roomLine(id))
  panel.dialAction('transmit')
  a.equal(panel.chosen, id)
  panel.chosen = null
  panel.dialAction('ring', { id })
  a.equal(panel.chosen, id)
}
delete globalThis.document
console.log('All registered phone numbers, 00 vs 0040, retry, erase and redial OK')
