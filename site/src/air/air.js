// The page is one long piece of his race suit: yellow, white, blue, without a single hard edge.
// Thin streamlines run through it like smoke in a wind tunnel. They part around him and around the photos.
// Drawn by the graphics chip (shader.js), so scrolling stays light.
// Sections say what they need in the markup:
//   data-air="yellow 0, white .5, blue 1"   colours at a share of the section's height ("120vh" also works)
//   data-air-tall, data-air-low              the same for upright screens and for phones held sideways, if they need other values
//   data-wind="1"                            how visible the streamlines are there
//   data-quiet                               text: the lines fade out behind it
import { BOTTOM, COLUMNS, LEVEL, TOP, VORTICES } from './silhouette'
import { FRAGMENT, VERTEX } from './shader'

const clamp = (n, a, b) => Math.min(b, Math.max(a, n))
const ease = (n) => n * n * (3 - 2 * n)

// ---- colour, mixed in OKLab so yellow, white and blue melt cleanly ----
const lin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const gam = (c) => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)
function toLab([r, g, b]) {
  r = lin(r); g = lin(g); b = lin(b)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]
}
function toRgb([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((c) => gam(clamp(c, 0, 1)))
}
const TONES = {
  yellow: { lab: toLab([255, 208, 0]), line: [255, 255, 255, 0.72] },
  white: { lab: toLab([255, 255, 255]), line: [11, 80, 207, 0.2] },
  blue: { lab: toLab([11, 80, 207]), line: [255, 255, 255, 0.36] },
}

// ---- airflow around his silhouette, as one small texture ----
// Each cell holds how far that spot is from the height its streamline comes from, in body heights.
const FIELD = { x0: -1.8, x1: 1.8, nx: 289, y0: -0.8, y1: 1.9, ny: 163 }
function solve() {
  const { x0, x1, nx, y0, y1, ny } = FIELD
  const field = new Float32Array(nx * ny)
  for (let i = 0; i < nx; i += 1) {
    const x = x0 + ((i + 0.5) / nx) * (x1 - x0)
    const c = Math.round((x - COLUMNS.from) / COLUMNS.step)
    const top = TOP[c] ?? null
    const side = ease(clamp((1.75 - Math.abs(x)) / 0.55, 0, 1))
    for (let j = 0; j < ny; j += 1) {
      const y = y0 + ((j + 0.5) / ny) * (y1 - y0)
      let v = y
      if (top !== null && y >= top && y <= BOTTOM[c]) v = LEVEL
      else {
        for (const [vx, vy, k] of VORTICES) v += k * 0.5 * Math.log((x - vx) ** 2 + (y - vy) ** 2 + 1e-6)
        if (top !== null) v = y < top ? Math.min(v, LEVEL) : Math.max(v, LEVEL)
      }
      field[j * nx + i] = (v - y) * side * ease(clamp((y - y0) / 0.3, 0, 1)) * ease(clamp((1.55 - y) / 0.7, 0, 1))
    }
  }
  return field
}

// ---- state ----
let canvas, gl, at, plain
let W = 0, H = 0, dpr = 1
let stops = [], winds = [], texts = [], man = null
let frame = 0, born = 0, solved = 0, last = 0, dirty = true, calm = false, scrolled = -1
// Sharpness of the picture. Slow computers get fewer pixels, very slow ones no lines, so the page always scrolls smoothly.
const STEPS = [1.5, 1, 0.7, 0.5]
let step = 0, lines = true, pace = 16, before = 0, counted = 0, settled = false, beat = 0, drew = false, awake = 0
export const air = {
  shapes: [], // ellipses the air flows around right now, in screen pixels: { x, y, a, b }
  quiet: [], // boxes with text on a pinned screen, in screen pixels: { x, y, a, b } like the shapes. The lines fade out behind them.
  rough: null, // { top, bottom, value } roughness of the air inside a part of the page, 1 is choppy, 0 is smooth
}

export function measure() {
  if (!canvas) return
  W = canvas.clientWidth; H = canvas.clientHeight
  const screen = canvas.nextElementSibling?.offsetHeight || window.innerHeight // the same 100svh the sections use
  dpr = Math.min(window.devicePixelRatio || 1, STEPS[step])
  const cw = gl ? Math.round(W * dpr) : plain.width, ch = gl ? Math.round(H * dpr) : plain.height
  if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch }
  const y0 = window.scrollY
  stops = []
  document.querySelectorAll('[data-air]').forEach((el) => {
    const box = el.getBoundingClientRect()
    const plan = (W < H && el.dataset.airTall) || (screen < 500 && W > H && el.dataset.airLow) || el.dataset.air
    plan.split(',').forEach((part) => {
      const [name, where] = part.trim().split(/\s+/)
      stops.push([box.top + y0 + (where.endsWith('vh') ? (parseFloat(where) / 100) * screen : parseFloat(where) * box.height), TONES[name]])
    })
  })
  stops.sort((a, b) => a[0] - b[0])
  winds = [...document.querySelectorAll('[data-wind]')].map((el) => { const b = el.getBoundingClientRect(); return [b.top + y0, b.bottom + y0, Number(el.dataset.wind)] })
  texts = [...document.querySelectorAll('[data-quiet]')].map((el) => { const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + y0 + b.height / 2, a: b.width / 2, b: b.height / 2 } })
  const figure = document.querySelector('[data-shape="man"]')
  if (figure) { const b = figure.getBoundingClientRect(); man = { x: b.left + b.width / 2, y: b.top + y0, h: b.height } }
  dirty = true
}

function tone(y) {
  if (!stops.length) return TONES.white
  let i = 0
  while (i < stops.length && stops[i][0] <= y) i += 1
  if (i === 0) return stops[0][1]
  if (i === stops.length) return stops[i - 1][1]
  const [ya, a] = stops[i - 1], [yb, b] = stops[i]
  if (a === b) return a
  const k = ease((y - ya) / Math.max(1, yb - ya))
  return { lab: a.lab.map((v, n) => v + (b.lab[n] - v) * k), line: a.line.map((v, n) => v + (b.line[n] - v) * k) }
}
const windAt = (y) => {
  let s = 0
  for (const [a, b, v] of winds) s = Math.max(s, v * ease(clamp(Math.min(y - a + H * 0.12, b + H * 0.12 - y) / (H * 0.24), 0, 1)))
  return s
}
/** 0 where the page needs white text, 1 where it needs black text. */
export const inkAt = (pageY) => ease(clamp((tone(pageY).lab[0] - 0.66) / 0.16, 0, 1))

// ---- drawing ----
const N = 512
const lut = new Uint8Array(N * 2 * 4) // first row: page colour, second row: line colour with its strength
function fillLut(from, span) {
  for (let n = 0; n < N; n += 1) {
    const y = from + ((n + 0.5) / N) * span
    const { lab, line } = tone(y)
    const c = toRgb(lab)
    const k = n * 4, m = (N + n) * 4
    lut[k] = c[0]; lut[k + 1] = c[1]; lut[k + 2] = c[2]; lut[k + 3] = 255
    lut[m] = line[0]; lut[m + 1] = line[1]; lut[m + 2] = line[2]; lut[m + 3] = lines ? line[3] * windAt(y) * 255 : 0
  }
}

function setup() {
  const make = (type, source) => { const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s }
  const program = gl.createProgram()
  gl.attachShader(program, make(gl.VERTEX_SHADER, VERTEX))
  gl.attachShader(program, make(gl.FRAGMENT_SHADER, FRAGMENT))
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  at = Object.fromEntries(['uRes', 'uDpr', 'uScroll', 'uTime', 'uGap', 'uTone', 'uRange', 'uMan', 'uManBox', 'uField', 'uShapes', 'uQuiet', 'uRough', 'uSettle', 'uStreak'].map((n) => [n, gl.getUniformLocation(program, n)]))
  const texture = (unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
  }
  texture(0); texture(1)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, 1, 1, 0, gl.RED, gl.FLOAT, new Float32Array(1))
  gl.uniform1i(at.uTone, 0)
  gl.uniform1i(at.uMan, 1)
  gl.uniform4f(at.uField, FIELD.x0, FIELD.x1, FIELD.y0, FIELD.y1)
}

const SOFT = 90 // how far around text the lines take to come back, in pixels
const shapes = new Float32Array(3 * 4), quiet = new Float32Array(10 * 4)
function draw(now) {
  const top = window.scrollY
  const from = top - H * 0.6, span = H * 2.2
  if (!gl) { drawPlain(top); return }
  gl.viewport(0, 0, canvas.width, canvas.height)
  if (top !== scrolled || dirty) {
    fillLut(from, span)
    gl.activeTexture(gl.TEXTURE0)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, 2, 0, gl.RGBA, gl.UNSIGNED_BYTE, lut)
  }
  gl.uniform2f(at.uRes, W, H)
  gl.uniform1f(at.uDpr, dpr)
  gl.uniform1f(at.uScroll, top)
  gl.uniform1f(at.uTime, calm ? 40 : ((now - born) / 1000 + 40) % 4000)
  gl.uniform1f(at.uGap, clamp(H / 25, 24, 40))
  gl.uniform2f(at.uRange, from, span)
  const near = man && solved && top < man.y + man.h * 1.9
  gl.uniform4f(at.uManBox, near ? man.x : 0, near ? man.y : 0, near ? man.h : 1, near ? (calm ? 1 : ease(clamp((now - solved) / 1100, 0, 1))) : 0)
  gl.uniform1f(at.uSettle, calm ? 0 : Math.exp(-(now - born) / 800))
  gl.uniform1f(at.uStreak, calm ? 0 : 1)
  const r = air.rough
  gl.uniform3f(at.uRough, r ? r.top : 0, r ? r.bottom : 0, r ? r.value : 0)
  shapes.fill(0)
  air.shapes.slice(0, 3).forEach((s, i) => shapes.set([s.x, s.y, s.a, s.b], i * 4))
  gl.uniform4fv(at.uShapes, shapes)
  quiet.fill(0)
  let n = 0
  for (const q of air.quiet) if (n < 10) quiet.set([q.x, q.y, q.a, q.b], 4 * n++)
  for (const q of texts) if (n < 10 && q.y - top + q.b > -SOFT && q.y - top - q.b < H + SOFT) quiet.set([q.x, q.y - top, q.a, q.b], 4 * n++)
  gl.uniform4fv(at.uQuiet, quiet)
  gl.drawArrays(gl.TRIANGLES, 0, 3)
}

// Without WebGL the page keeps its melting colours, just without the lines.
function drawPlain(top) {
  const { width: w, height: h, ctx, image } = plain
  for (let j = 0; j < h; j += 1) {
    const [r, g, b] = toRgb(tone(top + (j / (h - 1)) * H).lab)
    for (let i = 0; i < w; i += 1) image.data.set([r, g, b, 255], (j * w + i) * 4)
  }
  ctx.putImageData(image, 0, 0)
}

function keepUp(gap) {
  if (settled || gap > 250) return // longer gaps mean the tab was in the background
  pace += (gap - pace) * 0.06
  counted += 1
  if (counted < 45 || pace < 27) return
  if (before && pace > before * 0.9 && pace < 40) { step = 0; settled = true } // the screen itself runs slowly (battery saver), so fewer pixels change nothing
  else if (step < STEPS.length - 1) { do step += 1; while (step < STEPS.length - 1 && STEPS[step] >= (window.devicePixelRatio || 1)) }
  else { lines = false; settled = true }
  before = pace
  pace = 16
  counted = 0
  measure()
}

function still(top) { // nothing to animate when the screen is one plain colour without wind
  if (!lines) return true
  for (let n = 0; n <= 8; n += 1) if (windAt(top + (n / 8) * H) > 0.01) return false
  const a = tone(top - H * 0.1).lab, b = tone(top + H * 1.1).lab, c = tone(top + H * 0.5).lab
  return Math.abs(a[0] - b[0]) + Math.abs(a[2] - b[2]) + Math.abs(a[0] - c[0]) + Math.abs(a[2] - c[2]) < 0.004
}
function loop(now) {
  frame = requestAnimationFrame(loop)
  if (drew && now - born > 1500) keepUp(now - beat)
  beat = now
  drew = false
  const top = window.scrollY
  if (top !== scrolled || dirty) awake = now + 400 // a few more pictures after every change, because Safari sometimes drops the last one
  // 60 pictures a second are plenty while nobody scrolls, also on faster screens
  else if (now - last < 15 || (now > awake && (calm || !gl || still(top)))) return
  draw(now)
  drew = Boolean(gl)
  last = now
  scrolled = top
  dirty = false
}

export function start(el) {
  canvas = el
  const query = window.matchMedia('(prefers-reduced-motion: reduce)')
  const setCalm = () => { calm = query.matches; dirty = true }
  setCalm()
  try {
    const options = { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' }
    gl = canvas.getContext('webgl2', { ...options, failIfMajorPerformanceCaveat: true })
    if (!gl) { gl = canvas.getContext('webgl2', options); step = STEPS.length - 1 } // no graphics chip, so start with few pixels
    if (gl) setup()
  } catch (error) { console.warn('Airflow is off:', error.message); gl = null; canvas.replaceWith(canvas = canvas.cloneNode()) }
  if (!gl) { const ctx = canvas.getContext('2d'); plain = { width: 8, height: 160, ctx, image: ctx.createImageData(8, 160) } }

  const lost = (e) => { e.preventDefault(); cancelAnimationFrame(frame) }
  const back = () => { setup(); fly(); dirty = true; frame = requestAnimationFrame(loop) }
  const fly = () => {
    if (!gl) return
    const field = solve()
    gl.activeTexture(gl.TEXTURE1)
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, FIELD.nx, FIELD.ny, 0, gl.RED, gl.FLOAT, field)
    solved = performance.now()
    dirty = true
  }
  canvas.addEventListener('webglcontextlost', lost)
  canvas.addEventListener('webglcontextrestored', back)
  query.addEventListener('change', setCalm)
  const watch = new ResizeObserver(measure)
  watch.observe(document.body)
  window.addEventListener('resize', measure)
  document.fonts?.ready.then(measure)
  measure()
  born = performance.now()
  frame = requestAnimationFrame((now) => { loop(now); setTimeout(fly, 30) }) // colours first, then the air finds its way around him
  return () => {
    cancelAnimationFrame(frame)
    watch.disconnect()
    window.removeEventListener('resize', measure)
    query.removeEventListener('change', setCalm)
    canvas.removeEventListener('webglcontextlost', lost)
    canvas.removeEventListener('webglcontextrestored', back)
    solved = 0; scrolled = -1
  }
}
