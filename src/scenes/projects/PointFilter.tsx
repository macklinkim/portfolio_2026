import { useCallback, useEffect, useRef, useState } from 'react'
import { animate, useInView } from 'motion/react'
import { useMotionMode } from '../../motion/motionMode'

const COUNT = 6000
const noise = (n: number) => Math.abs((Math.sin(n * 12.9898) * 43758.5453) % 1)
/** 예시 데이터: 가로는 기온, 세로는 전력 사용량. 덥거나 추울수록 많이 쓴다. */
const points = Array.from({ length: COUNT }, (_, i) => {
  const x = noise(i + 1)
  const spread = (noise(i * 3 + 7) + noise(i * 7 + 3) - 1) * 0.22
  const y = 0.14 + (x - 0.45) ** 2 * 2.1 + spread + noise(i * 5) * 0.08
  return { x, y: Math.min(Math.max(y, 0.01), 0.99) }
})

export function PointFilter() {
  const live = useMotionMode() === 'full'
  const canvas = useRef<HTMLCanvasElement>(null)
  const sweep = useRef<ReturnType<typeof animate>>(null)
  const seen = useInView(canvas, { once: true, amount: 0.6 })
  const [least, setLeast] = useState(30)
  const [ms, setMs] = useState(0)
  const kept = points.filter((p) => p.y * 100 >= least).length

  const draw = useCallback(() => {
    const el = canvas.current!
    const g = el.getContext('2d')!
    const began = performance.now()
    const { width, height } = el
    const size = Math.max(width / 420, 1.5)
    g.clearRect(0, 0, width, height)
    for (const [keep, color] of [
      [false, '#3b3729'],
      [true, '#ffb21a'],
    ] as const) {
      g.fillStyle = color
      for (const p of points) if (p.y * 100 >= least === keep) g.fillRect(p.x * width, (1 - p.y) * height, size, size)
    }
    g.fillStyle = '#f2ebda'
    g.fillRect(0, (1 - least / 100) * height, width, Math.max(size / 2, 1))
    setMs(performance.now() - began)
  }, [least])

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

  useEffect(() => {
    if (!live || !seen) return
    sweep.current = animate(0, [0, 70, 30], {
      duration: 2.6,
      ease: 'easeInOut',
      onUpdate: (n) => setLeast(Math.round(n)),
    })
    return () => sweep.current?.stop()
  }, [live, seen])

  return (
    <div>
      <canvas ref={canvas} aria-hidden="true" className="aspect-[1.9] w-full rounded-md bg-panel" />
      <label className="mt-5 flex items-center gap-5">
        <span className="shrink-0">사용량</span>
        <input
          type="range"
          min={0}
          max={100}
          value={least}
          onChange={(e) => {
            sweep.current?.stop()
            setLeast(Number(e.target.value))
          }}
          aria-valuetext={`${least} 이상, ${kept.toLocaleString('ko-KR')}개`}
          className="slider"
        />
        <span className="w-[5.5em] shrink-0 text-right font-mono">{least} 이상</span>
      </label>
      <p className="mt-4 text-[0.9375rem] break-keep text-dust">
        점 {COUNT.toLocaleString('ko-KR')}개 중 {kept.toLocaleString('ko-KR')}개. 이 화면에서 다시 그리는 데{' '}
        {ms < 1 ? '1ms 미만' : `${Math.round(ms)}ms`}. 예시 데이터입니다.
      </p>
    </div>
  )
}
