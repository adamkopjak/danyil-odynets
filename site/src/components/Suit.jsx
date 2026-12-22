import { useEffect, useState } from 'react'

// A drawing of the race suit. The partner's name or logo is printed on the belly and the left thigh.
const NECK_L = 'M236 62 C214 78 184 90 150 98'
const BODY = `${NECK_L} C104 116 78 196 60 302 C84 318 114 328 144 330 C152 294 160 262 168 232 C178 322 202 402 198 474 C194 536 168 592 160 652 C154 712 156 772 164 822 C204 836 252 838 286 828 C288 762 294 704 300 670 C306 704 312 762 314 828 C348 838 396 836 436 822 C444 772 446 712 440 652 C432 592 406 536 402 474 C398 402 422 322 432 232 C440 262 448 294 456 330 C486 328 516 318 540 302 C522 196 496 116 450 98 C416 90 386 78 364 62 C348 98 322 114 300 114 C278 114 252 98 236 62 Z`
const SLEEVES = [
  `${NECK_L} C104 116 78 196 60 302 C84 318 114 328 144 330 C152 294 160 262 168 232 C178 170 206 112 246 82 Z`,
  'M364 62 C386 78 416 90 450 98 C496 116 522 196 540 302 C516 318 486 328 456 330 C448 294 440 262 432 232 C422 170 394 112 354 82 Z',
]
const PANELS = [
  'M168 232 C196 318 226 400 222 478 C218 552 190 616 184 690 C181 740 184 790 190 829 C180 827 171 825 164 822 C156 772 154 712 160 652 C168 592 194 536 198 474 C202 402 178 322 168 232 Z',
  'M432 232 C404 318 374 400 378 478 C382 552 410 616 416 690 C419 740 416 790 410 829 C420 827 429 825 436 822 C444 772 446 712 440 652 C432 592 406 536 402 474 C398 402 422 322 432 232 Z',
]

const DISPLAY = 'Flow'
let canvas
function textWidth(text) {
  canvas ||= document.createElement('canvas').getContext('2d')
  canvas.font = `600 100px ${DISPLAY}`
  return canvas.measureText(text).width / 100
}
const fit = (text, width, max) => Math.min(max, width / Math.max(textWidth(text), 0.1))

// Long company names go on two lines, split where both lines stay as large as possible.
function setName(text, width, max) {
  const one = { rows: [text], size: fit(text, width, max) }
  const words = text.split(/\s+/)
  if (words.length < 2 || one.size > max * 0.55) return one
  const two = words.slice(1).map((_, i) => {
    const rows = [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')]
    return { rows, size: Math.min(...rows.map((row) => fit(row, width, max * 0.55))) }
  }).sort((a, b) => b.size - a.size)[0]
  return two.size > one.size ? two : one
}
const baseline = ({ rows, size }, middle, i) => middle + (i - (rows.length - 1) / 2) * size * 1.06 + size * 0.355

export default function Suit({ name, logo, slot, label }) {
  const [, redraw] = useState(0)
  useEffect(() => { document.fonts?.load(`600 100px ${DISPLAY}`).then(() => redraw(1)) }, [])

  const printed = name.trim()
  const text = printed || slot
  const belly = setName(text, printed ? 146 : 132, printed ? 58 : 36)
  const thigh = setName(text, 74, 26)

  return (
    <svg className="suit" viewBox="48 40 504 806" role="img" aria-label={printed ? `${label}: ${printed}` : label}>
      <defs>
        <linearGradient id="suit-front" gradientUnits="userSpaceOnUse" x1="0" y1="60" x2="0" y2="840">
          <stop offset=".13" stopColor="#FFD000" />
          <stop offset=".3" stopColor="#fff" />
          <stop offset=".5" stopColor="#fff" />
          <stop offset=".68" stopColor="#0B50CF" />
        </linearGradient>
        <linearGradient id="suit-edge" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".2" />
          <stop offset=".3" stopColor="#000" stopOpacity="0" />
          <stop offset=".72" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".16" />
        </linearGradient>
        <filter id="suit-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7" /></filter>
        <clipPath id="suit-clip"><path d={BODY} /></clipPath>
      </defs>

      <path d="M236 62 C262 46 338 46 364 62 C348 98 322 114 300 114 C278 114 252 98 236 62 Z" fill="#a88600" />
      <path d={BODY} fill="url(#suit-front)" />
      {PANELS.map((d) => <path key={d} d={d} fill="#083fa8" />)}
      {SLEEVES.map((d) => <path key={d} d={d} fill="#FFD000" />)}
      {SLEEVES.map((d) => <path key={d} d={d} fill="url(#suit-edge)" />)}

      <g clipPath="url(#suit-clip)">
        {/* soft folds */}
        <g fill="none" strokeLinecap="round" strokeWidth="16" filter="url(#suit-soft)">
          <path d="M172 262 C196 300 210 330 220 372" stroke="#000" strokeOpacity=".13" /><path d="M428 262 C404 300 390 330 380 372" stroke="#000" strokeOpacity=".13" />
          <path d="M300 676 C284 706 274 742 272 800" stroke="#000" strokeOpacity=".24" /><path d="M300 676 C316 706 326 742 328 800" stroke="#000" strokeOpacity=".24" />
          <path d="M232 640 C226 690 223 730 223 770" stroke="#fff" strokeOpacity=".1" /><path d="M368 640 C374 690 377 730 377 770" stroke="#fff" strokeOpacity=".1" />
        </g>
        {/* leg grippers */}
        <path d="M150 798 C200 813 254 815 300 804 C346 815 400 813 450 798 V860 H150 Z" fill="#07368f" />
        <g fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="1.3">
          <path d="M150 806 C200 821 254 823 300 812 C346 823 400 821 450 806" />
          <path d="M150 813 C200 828 254 830 300 819 C346 830 400 828 450 813" />
        </g>
        <path d="M206 612 C242 540 358 540 394 612" fill="none" stroke="#000" strokeOpacity=".16" strokeWidth="1.8" />
        <g fill="none" stroke="#000" strokeOpacity=".22" strokeWidth="1.6">
          <path d="M64 284 C90 300 118 310 149 312" /><path d="M536 284 C510 300 482 310 451 312" />
        </g>
      </g>

      <path d={BODY} fill="none" stroke="#000" strokeOpacity=".3" strokeWidth="1.6" />
      {/* seams, collar, zip */}
      <g fill="none" stroke="#000" strokeOpacity=".3" strokeWidth="1.8">
        <path d="M246 82 C206 112 178 170 168 232" /><path d="M354 82 C394 112 422 170 432 232" />
      </g>
      <g fill="none" stroke="#fff" strokeWidth="2.4">
        <path d="M168 232 C196 318 226 400 222 478 C218 552 190 616 184 690 C181 740 184 768 187 802" />
        <path d="M432 232 C404 318 374 400 378 478 C382 552 410 616 416 690 C419 740 416 768 413 802" />
      </g>
      <path d="M236 62 C252 98 278 114 300 114 C322 114 348 98 364 62" fill="none" stroke="#fff" strokeWidth="9" />
      <path d="M300 118 V268" stroke="#000" strokeOpacity=".45" strokeWidth="2.2" />
      <rect x="296" y="120" width="8" height="18" rx="3" fill="#6d7078" />

      <g fontFamily={DISPLAY} fontWeight="600" letterSpacing="-.02em" textAnchor="middle">
        <text x="300" y="326" fontSize="37">ODYNETS</text>
        <text x="300" y="372" fontSize="37">UKR</text>

        {logo ? (
          <>
            <image href={logo.url} x="227" y="402" width="146" height="66" preserveAspectRatio="xMidYMid meet" style={{ mixBlendMode: 'multiply' }} />
            {/* a JPEG brings its own white box, which only works on the white chest */}
            {!logo.hasBackground && <image href={logo.url} x="330" y="704" width="74" height="38" preserveAspectRatio="xMidYMid meet" transform="rotate(-4 367 723)" />}
          </>
        ) : (
          <>
            {!printed && <rect x="222" y="404" width="156" height="56" rx="28" fill="#fff" fillOpacity=".8" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeDasharray="7 7" />}
            {belly.rows.map((row, i) => <text key={i} x="300" y={baseline(belly, 433, i)} fontSize={belly.size}>{row}</text>)}
            {printed && <g fill="#FFD000" transform="rotate(-4 367 726)">{thigh.rows.map((row, i) => <text key={i} x="367" y={baseline(thigh, 726, i)} fontSize={thigh.size}>{row}</text>)}</g>}
          </>
        )}
      </g>
    </svg>
  )
}
