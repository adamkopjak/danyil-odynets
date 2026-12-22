import { useEffect, useRef } from 'react'
import { start } from './air'

export default function Air() {
  const canvas = useRef(null)
  useEffect(() => start(canvas.current), [])
  return (
    <>
      <canvas className="air" ref={canvas} aria-hidden="true" />
      <i className="air-ruler" aria-hidden="true" />
    </>
  )
}
