import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import prettier from 'prettier'
import { chapters } from '../src/story/index.js'
import { pulses } from '../src/story/pulses.js'

const GLOBALS = new Set([
  'globalThis', 'window', 'self', 'document', 'location', 'navigator', 'history', 'screen', 'performance',
  'console', 'fetch', 'Headers', 'Request', 'Response', 'URL', 'URLSearchParams', 'Blob', 'File', 'FileReader',
  'FormData', 'Image', 'Audio', 'AudioContext', 'webkitAudioContext', 'OfflineAudioContext', 'Worker',
  'Event', 'CustomEvent', 'EventTarget', 'HTMLElement', 'HTMLScriptElement', 'HTMLLinkElement', 'HTMLCanvasElement',
  'AbortController', 'AbortSignal', 'MutationObserver', 'ResizeObserver', 'IntersectionObserver',
  'localStorage', 'sessionStorage', 'matchMedia', 'getComputedStyle', 'CSS', 'devicePixelRatio',
  'innerWidth', 'innerHeight', 'outerWidth', 'outerHeight', 'scrollX', 'scrollY',
  'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame',
  'queueMicrotask', 'structuredClone', 'atob', 'btoa', 'TextEncoder', 'TextDecoder', 'crypto', 'SubtleCrypto',
  'WebGL2RenderingContext', 'ImageBitmap', 'createImageBitmap', 'OffscreenCanvas',
  'Object', 'Array', 'Function', 'Boolean', 'Number', 'String', 'Symbol', 'BigInt', 'Math', 'Date', 'RegExp',
  'Error', 'TypeError', 'RangeError', 'SyntaxError', 'ReferenceError', 'URIError', 'EvalError', 'DOMException',
  'Map', 'Set', 'WeakMap', 'WeakSet', 'Promise', 'Proxy', 'Reflect', 'JSON', 'Intl',
  'ArrayBuffer', 'SharedArrayBuffer', 'DataView', 'Int8Array', 'Uint8Array', 'Uint8ClampedArray',
  'Int16Array', 'Uint16Array', 'Int32Array', 'Uint32Array', 'Float32Array', 'Float64Array', 'BigInt64Array', 'BigUint64Array',
  'Infinity', 'NaN', 'undefined', 'isFinite', 'isNaN', 'parseInt', 'parseFloat',
  'encodeURI', 'decodeURI', 'encodeURIComponent', 'decodeURIComponent',
  'arguments', 'process', 'Buffer',
  '__TEST__', '__CAST__', '__FORGE_FILE__', '__LIGHT_KEYS__', '__START_PICTURES__'
])

function listJs(dir) {
  const out = []
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) out.push(...listJs(p))
    else if (e.name.endsWith('.js')) out.push(p)
  }
  return out.sort()
}

function collectPatternNames(node, target) {
  if (!node) return
  switch (node.type) {
    case 'Identifier':
      target.add(node.name)
      break
    case 'AssignmentPattern':
      collectPatternNames(node.left, target)
      break
    case 'RestElement':
      collectPatternNames(node.argument, target)
      break
    case 'ArrayPattern':
      for (const el of node.elements) collectPatternNames(el, target)
      break
    case 'ObjectPattern':
      for (const prop of node.properties) {
        if (prop.type === 'RestElement') collectPatternNames(prop.argument, target)
        else collectPatternNames(prop.value, target)
      }
      break
  }
}

function hoistBlockDecls(stmts, scope) {
  for (const stmt of stmts || []) {
    if (!stmt) continue
    if (stmt.type === 'ImportDeclaration') {
      for (const spec of stmt.specifiers) scope.add(spec.local.name)
    } else if (stmt.type === 'FunctionDeclaration' && stmt.id) {
      scope.add(stmt.id.name)
    } else if (stmt.type === 'ClassDeclaration' && stmt.id) {
      scope.add(stmt.id.name)
    } else if (stmt.type === 'VariableDeclaration') {
      for (const decl of stmt.declarations) collectPatternNames(decl.id, scope)
    } else if (stmt.type === 'ExportNamedDeclaration' && stmt.declaration) {
      hoistBlockDecls([stmt.declaration], scope)
    } else if (stmt.type === 'ExportDefaultDeclaration' && stmt.declaration) {
      if ((stmt.declaration.type === 'FunctionDeclaration' || stmt.declaration.type === 'ClassDeclaration') && stmt.declaration.id) {
        scope.add(stmt.declaration.id.name)
      }
    }
  }
}

function hoistVars(node, scope) {
  if (!node || typeof node !== 'object') return
  if (Array.isArray(node)) { for (const n of node) hoistVars(n, scope); return }
  if (node.type === 'FunctionDeclaration' || node.type === 'FunctionExpression' || node.type === 'ArrowFunctionExpression' || node.type === 'ClassMethod' || node.type === 'ObjectMethod') return
  if (node.type === 'VariableDeclaration' && node.kind === 'var') {
    for (const d of node.declarations) collectPatternNames(d.id, scope)
  }
  for (const [k, v] of Object.entries(node)) {
    if (k === 'loc' || k === 'start' || k === 'end' || k === 'extra' || k === 'comments') continue
    if (v && typeof v === 'object') hoistVars(v, scope)
  }
}

function isDeclared(scopes, name) {
  for (let i = scopes.length - 1; i >= 0; i--) if (scopes[i].has(name)) return true
  return GLOBALS.has(name)
}

const errors = []
const files = listJs('src')

for (const file of files) {
  const text = fs.readFileSync(file, 'utf8')
  const { ast } = await prettier.__debug.parse(text, { parser: 'babel' })
  const lineOf = (n) => n?.loc?.start?.line ?? 0

  function inspectShadowedSelfCompare(node, name) {
    if (!node || typeof node !== 'object') return
    if (Array.isArray(node)) { for (const n of node) inspectShadowedSelfCompare(n, name); return }
    if (
      node.type === 'BinaryExpression' &&
      (node.operator === '===' || node.operator === '==' || node.operator === '!==' || node.operator === '!=') &&
      node.left?.type === 'MemberExpression' &&
      node.right?.type === 'MemberExpression' &&
      !node.left.computed &&
      !node.right.computed &&
      node.left.object?.type === 'Identifier' &&
      node.right.object?.type === 'Identifier' &&
      node.left.object.name === name &&
      node.right.object.name === name &&
      node.left.property?.name !== node.right.property?.name
    ) {
      errors.push(`${file}:${lineOf(node)} suspicious shadowed parameter '${name}' compared against its own properties (${name}.${node.left.property.name} ${node.operator} ${name}.${node.right.property.name})`)
    }
    for (const [k, v] of Object.entries(node)) {
      if (k === 'loc' || k === 'start' || k === 'end' || k === 'extra' || k === 'comments') continue
      if (v && typeof v === 'object') inspectShadowedSelfCompare(v, name)
    }
  }

  function walk(node, scopes) {
    if (!node || typeof node !== 'object') return
    if (Array.isArray(node)) { for (const n of node) walk(n, scopes); return }

    switch (node.type) {
      case 'File':
        walk(node.program, scopes)
        return
      case 'Program': {
        const s = new Set()
        hoistBlockDecls(node.body, s)
        hoistVars(node.body, s)
        walk(node.body, [...scopes, s])
        return
      }
      case 'BlockStatement': {
        const s = new Set()
        hoistBlockDecls(node.body, s)
        walk(node.body, [...scopes, s])
        return
      }
      case 'SwitchStatement': {
        walk(node.discriminant, scopes)
        const seen = new Set()
        const s = new Set()
        for (const c of node.cases) {
          if (c.test?.type === 'StringLiteral') {
            if (seen.has(c.test.value)) errors.push(`${file}:${lineOf(c)} duplicate switch case '${c.test.value}'`)
            seen.add(c.test.value)
          }
          hoistBlockDecls(c.consequent, s)
        }
        const next = [...scopes, s]
        for (const c of node.cases) {
          if (c.test) walk(c.test, next)
          walk(c.consequent, next)
        }
        return
      }
      case 'FunctionDeclaration':
      case 'FunctionExpression':
      case 'ArrowFunctionExpression':
      case 'ObjectMethod':
      case 'ClassMethod': {
        const outer = new Set()
        for (const sc of scopes) for (const k of sc) outer.add(k)
        const params = new Set()
        for (const p of node.params || []) collectPatternNames(p, params)
        if (node.type === 'ArrowFunctionExpression' || node.type === 'FunctionExpression') {
          for (const name of params) {
            if (outer.has(name)) inspectShadowedSelfCompare(node.body, name)
          }
        }
        const s = new Set(params)
        if (node.id?.type === 'Identifier') s.add(node.id.name)
        if (node.body?.type === 'BlockStatement') {
          hoistBlockDecls(node.body.body, s)
          hoistVars(node.body.body, s)
        }
        const next = [...scopes, s]
        if ((node.type === 'ObjectMethod' || node.type === 'ClassMethod') && node.computed) walk(node.key, scopes)
        for (const p of node.params || []) walkPatternDefaults(p, next)
        if (node.body?.type === 'BlockStatement') walk(node.body.body, next)
        else walk(node.body, next)
        return
      }
      case 'ForStatement': {
        const s = new Set()
        if (node.init?.type === 'VariableDeclaration') {
          for (const d of node.init.declarations) collectPatternNames(d.id, s)
        }
        const next = [...scopes, s]
        walk(node.init, next)
        walk(node.test, next)
        walk(node.update, next)
        walk(node.body, next)
        return
      }
      case 'ForInStatement':
      case 'ForOfStatement': {
        const s = new Set()
        if (node.left?.type === 'VariableDeclaration') {
          for (const d of node.left.declarations) collectPatternNames(d.id, s)
        }
        const next = [...scopes, s]
        walk(node.right, scopes)
        if (node.left?.type !== 'VariableDeclaration') walk(node.left, next)
        walk(node.body, next)
        return
      }
      case 'CatchClause': {
        const s = new Set()
        if (node.param) collectPatternNames(node.param, s)
        walk(node.body, [...scopes, s])
        return
      }
      case 'ClassDeclaration':
      case 'ClassExpression': {
        const s = new Set()
        if (node.id) s.add(node.id.name)
        const next = [...scopes, s]
        if (node.superClass) walk(node.superClass, scopes)
        walk(node.body, next)
        return
      }
      case 'VariableDeclarator':
        walkPatternDefaults(node.id, scopes)
        if (node.init) walk(node.init, scopes)
        return
      case 'ImportDeclaration':
        return
      case 'ExportNamedDeclaration':
        if (node.declaration) walk(node.declaration, scopes)
        else if (!node.source) {
          for (const spec of node.specifiers) walk(spec.local, scopes)
        }
        return
      case 'ExportAllDeclaration':
        return
      case 'MemberExpression':
      case 'OptionalMemberExpression':
        walk(node.object, scopes)
        if (node.computed) walk(node.property, scopes)
        return
      case 'ObjectProperty':
        if (node.computed) walk(node.key, scopes)
        walk(node.value, scopes)
        return
      case 'ClassProperty':
        if (node.computed) walk(node.key, scopes)
        if (node.value) walk(node.value, scopes)
        return
      case 'LabeledStatement':
        walk(node.body, scopes)
        return
      case 'BreakStatement':
      case 'ContinueStatement':
        return
      case 'UnaryExpression':
        if (node.operator === 'typeof' && node.argument?.type === 'Identifier') return
        walk(node.argument, scopes)
        return
      case 'Identifier':
        if (!isDeclared(scopes, node.name)) {
          errors.push(`${file}:${lineOf(node)} undefined identifier '${node.name}'`)
        }
        return
    }

    for (const [k, v] of Object.entries(node)) {
      if (k === 'loc' || k === 'start' || k === 'end' || k === 'extra' || k === 'comments') continue
      if (v && typeof v === 'object') walk(v, scopes)
    }
  }

  function walkPatternDefaults(node, scopes) {
    if (!node) return
    if (node.type === 'AssignmentPattern') {
      walkPatternDefaults(node.left, scopes)
      walk(node.right, scopes)
    } else if (node.type === 'RestElement') {
      walkPatternDefaults(node.argument, scopes)
    } else if (node.type === 'ArrayPattern') {
      for (const el of node.elements) walkPatternDefaults(el, scopes)
    } else if (node.type === 'ObjectPattern') {
      for (const prop of node.properties) {
        if (prop.type === 'RestElement') walkPatternDefaults(prop.argument, scopes)
        else {
          if (prop.computed) walk(prop.key, scopes)
          walkPatternDefaults(prop.value, scopes)
        }
      }
    }
  }

  walk(ast, [])
}

// Verify all story SFX IDs and code audio.play() IDs are explicitly defined in mix.js,
// and no early-return if(id === 'x') shadows a switch case 'x'.
{
  const mixText = fs.readFileSync('src/audio/mix.js', 'utf8')
  const { ast } = await prettier.__debug.parse(mixText, { parser: 'babel' })
  const earlyIds = new Set()
  const switchIds = new Set()
  const prefixIds = new Set()
  const includedIds = new Set()

  function collectTestStrings(expr) {
    if (!expr || typeof expr !== 'object') return
    if (expr.type === 'BinaryExpression' && expr.operator === '===' && expr.left?.name === 'id' && expr.right?.type === 'StringLiteral') {
      earlyIds.add(expr.right.value)
    }
    if (
      expr.type === 'CallExpression' &&
      expr.callee?.type === 'MemberExpression' &&
      expr.callee.object?.name === 'id' &&
      expr.callee.property?.name === 'startsWith' &&
      expr.arguments?.[0]?.type === 'StringLiteral'
    ) {
      prefixIds.add(expr.arguments[0].value)
    }
    if (
      expr.type === 'CallExpression' &&
      expr.callee?.type === 'MemberExpression' &&
      expr.callee.object?.type === 'ArrayExpression' &&
      expr.callee.property?.name === 'includes' &&
      expr.arguments?.[0]?.name === 'id'
    ) {
      for (const el of expr.callee.object.elements) if (el?.type === 'StringLiteral') includedIds.add(el.value)
    }
    for (const [k, v] of Object.entries(expr)) {
      if (k === 'loc' || k === 'start' || k === 'end' || k === 'extra' || k === 'comments') continue
      if (v && typeof v === 'object') collectTestStrings(v)
    }
  }

  function findPlay(node) {
    if (!node || typeof node !== 'object') return
    if (Array.isArray(node)) { for (const n of node) findPlay(n); return }
    if (node.type === 'ClassMethod' && node.key?.name === 'play') {
      for (const stmt of node.body.body) {
        if (stmt.type === 'IfStatement') collectTestStrings(stmt.test)
        else if (stmt.type === 'SwitchStatement') {
          for (const c of stmt.cases) {
            if (c.test?.type === 'StringLiteral') switchIds.add(c.test.value)
          }
        }
      }
      return
    }
    for (const [k, v] of Object.entries(node)) {
      if (k === 'loc' || k === 'start' || k === 'end' || k === 'extra' || k === 'comments') continue
      if (v && typeof v === 'object') findPlay(v)
    }
  }
  findPlay(ast)

  for (const id of earlyIds) {
    if (switchIds.has(id)) errors.push(`src/audio/mix.js duplicate SFX '${id}' in both early-if and switch case`)
  }

  const hasSfx = (id) =>
    earlyIds.has(id) ||
    switchIds.has(id) ||
    includedIds.has(id) ||
    [...prefixIds].some((p) => id.startsWith(p))

  const storySfx = new Set()
  const walkObj = (x) => {
    if (!x || typeof x !== 'object') return
    if (Array.isArray(x)) { x.forEach(walkObj); return }
    if (typeof x.sound === 'string' && x.sound) storySfx.add(x.sound)
    if (typeof x.beat === 'string' && x.beat) storySfx.add(x.beat)
    if (x.op === 'sound' && typeof x.id === 'string' && x.id) storySfx.add(x.id)
    for (const v of Object.values(x)) walkObj(v)
  }
  walkObj(chapters)
  walkObj(pulses)

  for (const id of [...storySfx].sort()) {
    if (!hasSfx(id)) errors.push(`Story SFX '${id}' is not defined in src/audio/mix.js`)
  }
  assert(storySfx.size > 100, 'Expected >100 story SFX IDs')
}

// Every shader that hashes a 2D point uses the same constants.
{
  const hash = /fract\(\w+\.xyx\*vec3\(([^)]+)\)\);\s*(\w+)\+=dot\(\2,\2\.yzx\+([\d.]+)\)/g
  let count = 0
  for (const name of fs.readdirSync('src/graphics').sort()) {
    const text = fs.readFileSync(path.join('src/graphics', name), 'utf8')
    for (const [, scale, , offset] of text.matchAll(hash)) {
      count++
      if (scale !== '.1031,.1030,.0973' || offset !== '33.33')
        errors.push(`src/graphics/${name} shader hash uses vec3(${scale}) and ${offset}`)
    }
  }
  assert(count > 0, 'Expected a shader hash in src/graphics')
}

if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log(`Static check passed: ${files.length} JS files, 0 undefined refs, 0 shadowed comparisons, all story SFX defined`)
