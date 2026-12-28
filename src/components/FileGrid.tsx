import { useCallback, useEffect, useImperativeHandle, useRef, type Ref } from 'react'

export type FileGridHandle = { draw: (progress: number) => void }

const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(' ')})`
const IDLE = [58, 54, 41]
const SIGNAL = [255, 178, 26]
const CLEAR = [95, 191, 154]

/** 파일 하나가 칸 하나. 검사 신호가 왼쪽에서 오른쪽으로 지나간다. */
export function FileGrid({ ref, count }: { ref: Ref<FileGridHandle>; count: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const progress = useRef(1)

  const draw = useCallback((next = progress.current) => {
    progress.current = next
    const el = canvas.current!
    const g = el.getContext('2d')!
    const { width, height } = el
    const cols = width > height * 1.6 ? 80 : 50
    const rows = count / cols
    const stepX = width / cols
    const stepY = height / rows
    g.clearRect(0, 0, width, height)
    for (let i = 0; i < count; i++) {
      const col = Math.floor(i / rows)
      const row = i % rows
      // 칸마다 조금씩 어긋나게 해 신호의 앞쪽이 고르지 않게 보인다
      const jitter = (Math.sin(i * 12.9898) * 43758.5453) % 1
      const passed = next * 1.22 - col / cols - 0.05 - Math.abs(jitter) * 0.08
      const t = Math.min(Math.max(passed / 0.03, 0), 1)
      const settle = Math.min(Math.max((passed - 0.03) / 0.05, 0), 1)
      g.fillStyle = settle > 0 ? mix(SIGNAL, CLEAR, settle) : mix(IDLE, SIGNAL, t)
      // 신호가 지나는 순간 칸이 뒤집힌다
      const flip = passed > 0 && settle < 1 ? Math.abs(Math.cos((t + settle) * Math.PI)) : 1
      const h = stepY * 0.66 * Math.max(flip, 0.15)
      g.fillRect(col * stepX, row * stepY + (stepY * 0.66 - h) / 2, stepX * 0.7, h)
    }
  }, [count])

  useImperativeHandle(ref, () => ({ draw }), [draw])

  useEffect(() => {
    const el = canvas.current!
    const fit = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio, 2)
      el.width = el.clientWidth * dpr
      el.height = el.clientHeight * dpr
      draw()
    })
    fit.observe(el)
    return () => fit.disconnect()
  }, [draw])

  return <canvas ref={canvas} aria-hidden="true" className="mt-6 aspect-square w-full sm:aspect-[2.4]" />
}
